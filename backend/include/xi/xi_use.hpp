#pragma once
//
// xi_use.hpp — script-side proxy to access backend-managed instances.
//
// Scripts call xi::use("cam0") to get a proxy object that routes
// process() and exchange() calls back to the backend's InstanceRegistry
// via C ABI thunks. The backend owns the instance — scripts never
// create or destroy them.
//
// Usage:
//
//   XI_INSPECT_ENTRY(t, frame) {
//       auto& det = xi::use("det0");
//       // Frames arrive by PUSH — read the current trigger's pack, don't pull:
//       if (auto f = t.pack()) {
//           auto r = det.process(f);        // drive det0's xi.pack@1 door
//           auto n = r.get_i64("blob_count");   // nullopt on a fault pack too
//           if (!n)           xi::ng(9, std::string(r.fault_reason().value_or("no blob_count")).c_str());
//           else if (*n <= 3) xi::ok(1);
//           else              xi::ng(1, "too many blobs");
//       }
//   }
//

#include "xi_abi.h"
#include "xi_clock.hpp"
#include "xi_pack_contract.hpp"  // reserved $-keys + fault/provenance helpers (U1, doc 15)
#include "xi_image.hpp"
#include "xi_image_blob_io.hpp"     // xi::ImageBlobView + read_image_blob (xi/image consumer)
#include "xi_script.hpp"   // XI_SCRIPT_EXPORT (A4 entry export macro)
#include "xi_kept_reply.hpp"   // fetch_kept_reply (ABI v13 exchange)

#include <chrono>
#include <cstdio>
#include <cstring>
#include <memory>
#include <mutex>
#include <optional>
#include <span>
#include <string>
#include <string_view>
#include <unordered_map>
#include <vector>

// ─── A4: explicit-trigger entry (parameterize the entry signature) ──────────
//
// The legacy entry `xi_inspect_entry(int64_t frame)` reads the current trigger from
// an AMBIENT thread_local (via the g_trigger_*_fn_ thunks). That seam is the
// root of Problem A (core_fix_plan-2026-07 §1): a worker thread that calls
// current_trigger() reads a nullptr thread_local and silently gets nothing.
//
// The A4 cure passes the trigger EXPLICITLY. The host fills this C-ABI,
// SELF-CONTAINED view and hands it to the new entry
// `xi_inspect_entry_tv(const xi_trigger_view*, int)`. Everything the script
// needs (image handles + meta doc + host_api to resolve them) is in the struct
// — no thunk, no thread_local — so the xi::Trigger built from it is valid on
// ANY thread and safe to capture by value into xi::async / xi::parallel_for.
//
// Defined at global scope (C-ABI, like xi_host_api / xi_record_image), so both
// the backend (which fills it) and the script (which consumes it) name it the
// same. The `images` array + `meta_doc` are BORROWED for the duration of the
// entry call: the host holds the underlying pool/doc refs; the SDK Trigger
// addref's/retain's its own before the call returns.
struct xi_trigger_view_image {
    const char*     key;     // source name (or "<source>/<image>" for multi-frame)
    xi_image_handle handle;  // borrowed host pool ref (SDK addref's its own)
};

struct xi_trigger_view {
    int32_t                       is_active;      // 0 ⇒ no trigger (plain cmd:run / timer)
    int32_t                       _pad0;
    xi_trigger_id                 id;
    int64_t                       timestamp_us;
    int64_t                       dequeued_at_us;
    const xi_trigger_view_image*  images;         // borrowed, valid for the call only
    int32_t                       image_count;
    int32_t                       _pad1;
    const char*                   leader_source;  // may be null/empty
    void*                         meta_doc;       // RESERVED — was the Record meta yyjson_mut_doc*;
                                                  // the Record/doc meta plane was removed at THE CUT
                                                  // (v12). Kept as an inert slot for struct stability;
                                                  // metadata now rides the pack ($-keys / entries).
    // polaris2 wave-2 (docs/new_gen/08 Wave 2, step 4): the OPTIONAL v3 Pack this
    // event carries on the dual-carry dispatch path — the SAME xi_pack_handle
    // TriggerEvent::pack holds. XI_PACK_NULL for every Record-era event. Borrowed
    // for the call (the dispatch's ref keeps it alive); the SDK Trigger takes its
    // OWN ref (get_interface("xi.pack",1)->retain) so t.pack() stays valid after.
    xi_pack_handle               pack;          // XI_PACK_NULL ⇒ no pack on this event
    const xi_host_api*            host;           // pool + doc access; null ⇒ inactive
    // A4 explicit per-run context (retiring the ambient run_id/frame_path TLS):
    // the run's arrival id and the optional cmd:run frame_path, filled by the host
    // beside the rest of the view. Carried onto Trigger::Data so t.run_id() /
    // t.frame_path() are SELF-CONTAINED — valid on any thread, no ambient thunk.
    // run_id 0 / frame_path null ⇒ absent (the free-function xi::run_id() /
    // xi::current_frame_path() read the always-installed host RunContext instead,
    // which also covers the plain cmd:run / timer-tick runs that carry no Trigger).
    int64_t                      run_id;         // 0 ⇒ none
    const char*                  frame_path;     // borrowed for the call; SDK copies
};

// Defined in xi_script_support.hpp (force-included by the compiler)
// THE CUT (v12): g_use_process_fn_ (the Record use()->process bridge) was removed
// with the xi::Record data plane; xi::use(name).process(ScriptPack) via
// g_use_pack_process_fn_ is the sole use()->process path.
extern void* g_use_exchange_fn_;
// polaris2 Gate P2 (docs/new_gen/10): xi::use(...).process(ScriptPack) — the
// host callback that drives a plugin's xi.pack@1 pack door. Null on an older
// host (no pack chaining): the ScriptPack overload then returns an empty pack.
extern void* g_use_pack_process_fn_;
extern void* g_result_attach_fn_;
extern void* g_use_host_api_;   // xi_host_api* into BACKEND's ImagePool
extern void* g_trigger_info_fn_;
extern void* g_trigger_image_fn_;
extern void* g_trigger_sources_fn_;
extern void* g_trigger_leader_fn_;
// polaris2 gate P2 (expose-from-script): host thunk for xi::use(sink).push(pack).
// Set via the OPTIONAL export xi_script_set_use_push_pack_callback; null on an
// older host ⇒ push() returns false (degrades like every other optional callback).
extern void* g_use_push_pack_fn_;

namespace xi {

// Clock access is the canonical xi::wall_us() / xi::mono_us() (xi_clock.hpp).
// wall_us is the same system_clock the host uses to stamp
// TriggerEvent::timestamp_us / dequeued_at_us, so script-side subtraction
// across the host/script boundary is meaningful. (The now_us/steady_now_us
// compat aliases were deleted — no in-tree caller remained.)

// One formatter for the 128-bit trigger id: 32-char lowercase hex ("hi" then
// "lo", each zero-padded to 16). Shared by Trigger/TriggerSnapshot::id_string
// and the host's trigger_id_hex (service_result.cpp), which adds its own
// null-id → empty-string wire rule on top.
inline std::string trigger_id_hex128(uint64_t hi, uint64_t lo) {
    char buf[40];
    std::snprintf(buf, sizeof(buf), "%016llx%016llx",
                  (unsigned long long)hi, (unsigned long long)lo);
    return std::string(buf);
}

// Function pointer types for the callbacks
// THE CUT (v12): UseProcessFn (the Record use()->process bridge, keyed on
// xi_record_out/xi_record_image + the borrowed yyjson doc) was removed with the
// xi::Record data plane. The pack sibling UsePackProcessFn (below) is the sole
// use()->process callback.
// exchange: >= 0 reply length; an XI_USE_* code (xi_abi.h: ENOENT, ECRASHED,
// EQUARANTINED, EHELD); below XI_USE_MIN_CODE, -(size) of a reply the host kept
// (fetch it with cmd == NULL, xi_kept_reply.hpp).
using UseExchangeFn = int (*)(const char* name, const char* cmd,
                              char* rsp, int rsplen);
using UseGrabFn     = xi_image_handle (*)(const char* name, int timeout_ms);
// polaris2 Gate P2: drive the named instance's xi.pack@1 pack door with a
// sealed input pack. `in` is BORROWED for the call (the script keeps its ref);
// on success (return 0) `*out` is a NEW sealed pack handle the CALLER OWNS
// (host pack registry — release through xi_pack_v1) or XI_PACK_NULL if the
// plugin's door returned nothing (a hard internal failure; a mere CONTRACT
// failure is a normal sealed pack carrying "$fault", see xi_pack_proc_v1).
// Negative returns are XI_USE_* (xi_abi.h): -1 no such instance; -2 the door
// crashed (SEH) or threw; -3 instance quarantined (on_fault=refuse);
// -4 the plugin publishes no xi.pack@1 door (a Record-only plugin);
// -5 the target is a declared ORDERED SINK (process-on-sink is a static
// misuse — feed sinks via use(name).push(pack); U3, docs/new_gen/17);
// -7 the instance is held: a commit failed half way, or dispatch is stopping.
using UsePackProcessFn = int (*)(const char* name, xi_pack_handle in,
                                 xi_pack_handle* out);
// polaris2 gate P2 (expose-from-script): push a SEALED pack to a named
// instance's xi.pack@1 door, fire-and-forget (the ack pack is dropped host-
// side, mirroring how a staged sink's reply Record is dropped). The handle is
// BORROWED for the call — the host retains its own ref before returning, so
// the script's ScriptPack ref (t.pack()'s keepalive) is the only one the SDK
// side manages. Returns: 0 staged/delivered; -1 no such instance; -2 the door
// crashed; -3 instance quarantined; -4 instance has no xi.pack@1 door;
// -6 off the dispatch thread; -7 held (a commit failed half way, or dispatch is
// stopping); -8 the door answered with a fault or XI_PACK_NULL: it did not take
// the pack. (XI_USE_* in xi_abi.h.)
using UsePushPackFn = int (*)(const char* name, xi_pack_handle pack);

// Trigger callbacks (host-side wires these in via xi_script_set_trigger_callbacks)
struct CurrentTriggerInfo {
    xi_trigger_id id;
    int64_t       timestamp_us;     // emit timestamp (host->emit_trigger ts)
    int32_t       is_active;        // 0 if no trigger is currently being dispatched
    int32_t       _pad = 0;         // align dequeued_at_us to 8 bytes
    int64_t       dequeued_at_us;   // moment dispatcher worker popped this event
                                    // off g_ev_queue (same clock as timestamp_us).
                                    // queue_wait_us = dequeued_at_us - timestamp_us
                                    // inspect_us    = wall_us()      - dequeued_at_us
};
using TriggerInfoFn    = void (*)(CurrentTriggerInfo* out);
using TriggerImageFn   = xi_image_handle (*)(const char* source);
using TriggerSourcesFn = int32_t (*)(char* buf, int32_t buflen);
// Returns the policy leader's source name (or empty string when the
// trigger has no leader, e.g. policy=any). Same buf-or-needed convention
// as TriggerSourcesFn: positive return = bytes written, negative return
// = -needed_bytes (caller resizes and retries), 0 = no leader.
using TriggerLeaderFn  = int32_t (*)(char* buf, int32_t buflen);
// THE CUT (v12): TriggerMetaFn (the yyjson meta-doc fetch behind t.meta()) was
// removed with the Record meta plane. Event metadata now rides the pack (t.pack()
// entries / $-keys), read through the xi.pack@1 door.

// ─── EXPERIMENTAL: the wave-2 Pack pilot surface (t.pack()) ─────────────────
//
// A SCRIPT-SIDE, borrowed, read-only view of the v3 Pack (xi_pack.hpp) that a
// pack-mode source emitted on the xi.pack@1 data plane. This is a WAVE-2 PILOT
// surface — minimal, opaque-handle-backed, and SUBJECT TO CHANGE: the final
// script Pack API is a wave-3+ decision (docs/new_gen/08 Wave 2, step 4).
//
// WHY OPAQUE, NOT the Pack container directly: a script is a
// separate JIT-compiled DLL. The Pack container (xi_pack.hpp) owns a slab +
// pool handles minted host-side, and every inline singleton (PackRegistry) is
// PER-DLL — so the script cannot touch the container's C++ layout. It reads the
// pack through the process-stable xi_pack_v1 vtable it resolves from the host
// (get_interface("xi.pack", 1)): spans in / spans out, keyed by string. The
// 522ns compile-time-offset slot read is a SAME-DLL property (the pure-door
// finding, docs/new_gen/08); across the door a consumer reads by key string.
//
//   XI_INSPECT_ENTRY(t, frame) {
//       auto f = t.pack();                       // borrowed; empty if no pack
//       if (f) {
//           int64_t seq = f.get_i64("seq").value_or(-1);
//           if (auto img = f.image_blob("frame")) xi::ok(1);   // verdict on it
//       }
//   }
//
// LIFETIME: the returned ScriptPack holds its OWN ref on the pack handle (the
// Trigger took it via retain() when it was built from the view). Copies are cheap
// (a shared_ptr bump) and keep the pack + its pool buffers alive — safe to hold
// past the dispatch and to capture BY VALUE into xi::async / xi::parallel_for,
// exactly like an xi::Image or a TriggerSnapshot. ABSENT pack (a timer tick,
// or no pack plane on the host) ⇒ an empty ScriptPack: bool-false, all
// getters std::nullopt — fail-loud in the script's hands, never a crash. A FAULT
// pack is bool-false as well, but valid(), and fault_reason() says why.

// A borrowed image entry read out of a pack: descriptor + a zero-copy view over
// the pool buffer's pixels. Valid for the life of the owning ScriptPack.
struct ScriptPackImage {
    int32_t width    = 0;
    int32_t height   = 0;
    int32_t channels = 0;
    std::span<const uint8_t> pixels;
};

// A borrowed self-describing blob read out of a pack (xi.pack@4, spec 30): the
// descriptor map bytes + the 64B-aligned payload span, both zero-copy over the
// pool buffer. Valid for the life of the owning ScriptPack. Decode `desc` with
// xi::mp::Reader — its "t" key names the type ("xi/image", "toolbox/type").
struct ScriptPackBlob {
    std::span<const uint8_t> desc;      // canonical msgpack descriptor map
    std::span<const uint8_t> payload;   // 64B-aligned payload bytes
};

template <class Schema> class ScriptTypedPack;

class ScriptPack {
public:
    ScriptPack() = default;
    ScriptPack(xi_pack_handle h, const xi_pack_v1* fi,
                std::shared_ptr<const void> keepalive)
        : h_(h), fi_(fi), keep_(std::move(keepalive)) {}

    // valid(): there is a pack — a live handle AND the host's pack vtable. A fault pack
    // is one, with its reason: use this to forward a pack whatever it is.
    bool valid() const { return fi_ && h_ != XI_PACK_NULL; }
    // `if (pack)`: there is one to work with, so present and NOT a fault.
    explicit operator bool() const { return valid() && !is_fault(); }

    // Number of keyed entries (0 on an empty pack).
    int32_t count() const { return (valid() && fi_->count) ? fi_->count(h_) : 0; }

    // ---- typed borrowed reads (std::nullopt on absent key / type mismatch) ----
    std::optional<int64_t> get_i64(const char* key) const {
        int64_t v = 0;
        return (valid() && fi_->get_i64 && fi_->get_i64(h_, key, &v) == 1)
                   ? std::optional<int64_t>(v) : std::nullopt;
    }
    std::optional<double> get_f64(const char* key) const {
        double v = 0;
        return (valid() && fi_->get_f64 && fi_->get_f64(h_, key, &v) == 1)
                   ? std::optional<double>(v) : std::nullopt;
    }
    std::optional<bool> get_bool(const char* key) const {
        int32_t v = 0;
        return (valid() && fi_->get_bool && fi_->get_bool(h_, key, &v) == 1)
                   ? std::optional<bool>(v != 0) : std::nullopt;
    }
    std::optional<std::string_view> get_str(const char* key) const {
        const char* p = nullptr; int32_t n = 0;
        return (valid() && fi_->get_str && fi_->get_str(h_, key, &p, &n) == 1)
                   ? std::optional<std::string_view>(std::string_view(p ? p : "", n > 0 ? (size_t)n : 0))
                   : std::nullopt;
    }
    std::optional<std::span<const uint8_t>> get_bin(const char* key) const {
        const void* p = nullptr; int32_t n = 0;
        return (valid() && fi_->get_bin && fi_->get_bin(h_, key, &p, &n) == 1)
                   ? std::optional<std::span<const uint8_t>>(
                         std::span<const uint8_t>(static_cast<const uint8_t*>(p), n > 0 ? (size_t)n : 0))
                   : std::nullopt;
    }
    std::optional<ScriptPackImage> get_image(const char* key) const {
        ImageBlobView im;
        if (!valid() || !read_u8_image(pack4_(), h_, key, im)) return std::nullopt;
        return ScriptPackImage{im.width, im.height, im.channels, im.payload};
    }
    // Opaque nested msgpack pass-through (arrays/maps a producer emitted).
    std::optional<std::span<const uint8_t>> get_mp(const char* key) const {
        const void* p = nullptr; int32_t n = 0;
        return (valid() && fi_->get_mp && fi_->get_mp(h_, key, &p, &n) == 1)
                   ? std::optional<std::span<const uint8_t>>(
                         std::span<const uint8_t>(static_cast<const uint8_t*>(p), n > 0 ? (size_t)n : 0))
                   : std::nullopt;
    }

    // XI_PACK_TAG_* of a key, or -1 if absent (the raw ABI tag — the script
    // consumes the opaque door, so it speaks int tags, not the C++ PackTag enum).
    int32_t tag_of(const char* key) const {
        return (valid() && fi_->tag_of) ? fi_->tag_of(h_, key) : -1;
    }

    // ---- xi.pack@4 reads (self-describing blobs, spec 30). Resolved through
    // the host's "xi.pack"@4 door per call (cheap strcmp resolver); std::nullopt
    // on a host with no blob plane — the same absent-pack fail-loud discipline as
    // every getter above. Decode the descriptor with xi::mp::Reader ("t" names
    // the type); get_image above is the xi/image-convention accessor over @4.
    std::optional<ScriptPackBlob> get_blob(const char* key) const {
        const xi_pack_v4* f4 = pack4_();
        if (!valid() || !f4 || !f4->get_blob) return std::nullopt;
        const void* d = nullptr; int32_t dl = 0;
        const void* p = nullptr; int64_t pl = 0;
        if (f4->get_blob(h_, key, &d, &dl, &p, &pl) != 1) return std::nullopt;
        return ScriptPackBlob{
            std::span<const uint8_t>(static_cast<const uint8_t*>(d), dl > 0 ? (size_t)dl : 0),
            std::span<const uint8_t>(static_cast<const uint8_t*>(p), pl > 0 ? (size_t)pl : 0) };
    }
    // Convenience consumer accessor for an `xi/image` self-describing blob (spec
    // 30): parse the descriptor's {w,h,c,dt} + payload into an ImageBlobView in
    // ONE fail-loud call (nullopt on absent key, non-blob entry, "t" != "xi/image",
    // or a malformed/undersized descriptor). Carries the real dtype (get_image
    // above is the u8-assuming xi/image accessor over @4). Wrap it as
    // a cv::Mat with xi::as_cv_read(ImageBlobView) from <xi/xi_cv.hpp>.
    std::optional<ImageBlobView> image_blob(const char* key) const {
        auto b = get_blob(key);
        if (!b) return std::nullopt;
        return read_image_blob(b->desc, b->payload);
    }

    // ---- U1 pack-plane error path + provenance (docs/new_gen/15) ------------
    // The pack mirror of Record::is_na()/na_reason() + src(): a fault is a
    // NORMAL sealed pack carrying "$fault" (reason code) — check it before
    // reading results, exactly as the Record path checks is_na(). $src is the
    // immediate producer (the door instance / the funnel hop that minted this
    // pack); $prov is the '/'-joined hop chain, oldest→newest.
    //
    //   auto r = xi::use("det0").process(f);
    //   if (r.is_fault())
    //       xi::ng(1, std::string(*r.fault_reason()).c_str());   // poison, no results
    bool is_fault() const { return pack_contract::is_fault(fi_, valid() ? h_ : XI_PACK_NULL); }
    std::optional<std::string_view> fault_reason() const { return get_str(pack_contract::kFault); }
    std::optional<std::string_view> fault_key()    const { return get_str(pack_contract::kFaultKey); }
    std::optional<std::string_view> fault_detail() const { return get_str(pack_contract::kFaultDetail); }
    std::optional<std::string_view> src()  const { return get_str(pack_contract::kSrc); }
    std::optional<std::string_view> prov() const { return get_str(pack_contract::kProv); }

    // Generic producer-agnostic walk: fn(std::string_view key, int32_t tag) for
    // every entry in insertion order — the same enumeration `expose`/record_save
    // do host-side, exposed to a script that wants to dump an unknown pack.
    template <class Fn>
    void for_each(Fn&& fn) const {
        if (!valid() || !fi_->count || !fi_->key_at || !fi_->tag_at) return;
        int32_t n = fi_->count(h_);
        for (int32_t i = 0; i < n; ++i) {
            int32_t len = 0;
            const char* k = fi_->key_at(h_, i, &len);
            fn(std::string_view(k ? k : "", len > 0 ? (size_t)len : 0), fi_->tag_at(h_, i));
        }
    }

    // The declared-keyset TYPED view: get_i64<Schema::kSeq>() resolves the slot to
    // its key string at COMPILE TIME (Schema::keys[slot]) and reads it by string
    // through the door. Schema is any struct with a constexpr `keys` array —
    // that is ALL ScriptTypedPack requires (e.g. the generated _keys structs).
    template <class Schema>
    ScriptTypedPack<Schema> typed() const { return ScriptTypedPack<Schema>(*this); }

    // Escape hatch for callers that want the raw door (e.g. to forward the handle).
    xi_pack_handle    handle() const { return h_; }
    const xi_pack_v1* iface()  const { return fi_; }

private:
    // The xi.pack@4 blob supplement, resolved fresh from the injected host table
    // on each blob read (NOT cached in a static: pre-injection the table is null,
    // and a once-cached null would wrongly stick for the process life).
    static const xi_pack_v4* pack4_() {
        auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
        return (host && host->get_interface)
                   ? static_cast<const xi_pack_v4*>(host->get_interface("xi.pack", 4))
                   : nullptr;
    }

    xi_pack_handle             h_    = XI_PACK_NULL;
    const xi_pack_v1*          fi_   = nullptr;
    std::shared_ptr<const void> keep_;   // holds the Trigger's pack ref alive
};

// Attach a sealed pack to this run's result event, so an in-process subscriber
// (xi.events@1, e.g. an image saver) gets it together with the run_result. The host
// keeps it for a bounded window only (production-ready-core.md §4.2c): a subscriber
// that wants to keep it retains it while handling the event. The last attach of a run
// wins; an empty pack detaches. Not calling it costs nothing. False = not attached
// (off a run, a detached spawn_worker, or a host without the feature). In a workflow
// that was called (xi::workflow().call) it has no effect: return the pack instead.
inline bool result_attach(const ScriptPack& pack) {
    auto fn = reinterpret_cast<int32_t (*)(xi_pack_handle)>(g_result_attach_fn_);
    return fn && fn(pack.handle()) == 1;
}

// ScriptTypedPack<Schema> — a schema-keyed convenience over ScriptPack. Reads
// are STILL by key string through the door (the cross-DLL reality); the schema
// only fixes key spelling at compile time and turns a bad slot into a compile
// error. `keys` may hold const char* or std::string_view; both convert to the
// std::string we pass as a NUL-terminated key (a pilot surface — not the hot
// path, so correctness over the micro-cost of the copy).
template <class Schema>
class ScriptTypedPack {
public:
    explicit ScriptTypedPack(ScriptPack f) : f_(std::move(f)) {}
    bool valid() const { return f_.valid(); }
    explicit operator bool() const { return bool(f_); }   // not for a fault pack
    const ScriptPack& pack() const { return f_; }

    template <int Slot> std::optional<int64_t> get_i64() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        return f_.get_i64(std::string(Schema::keys[Slot]).c_str());
    }
    template <int Slot> std::optional<double> get_f64() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        return f_.get_f64(std::string(Schema::keys[Slot]).c_str());
    }
    template <int Slot> std::optional<bool> get_bool() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        return f_.get_bool(std::string(Schema::keys[Slot]).c_str());
    }
    template <int Slot> std::optional<std::string_view> get_str() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        return f_.get_str(std::string(Schema::keys[Slot]).c_str());
    }
    template <int Slot> std::optional<ScriptPackImage> get_image() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        auto im = image_blob<Slot>();
        if (!im || im->dt != "u8") return std::nullopt;
        return ScriptPackImage{im->width, im->height, im->channels, im->payload};
    }
    // Typed xi/image view including the element dtype.
    template <int Slot> std::optional<ImageBlobView> image_blob() const {
        static_assert(Slot >= 0 && Slot < (int)Schema::keys.size(), "slot not declared in schema");
        return f_.image_blob(std::string(Schema::keys[Slot]).c_str());
    }

private:
    ScriptPack f_;
};

// xi::Trigger — read-only view of the current inspection event.
//
//   void xi_inspect_entry(int64_t frame) {
//       auto t = xi::current_trigger();
//       if (t.is_active()) {
//           auto img = t.image("cam_left");          // correlated frames
//           auto right = t.image("cam_right");
//           VAR(tid, t.id_string());
//       }
//   }
//
class Trigger {
public:
    // A4: self-contained backing for an EXPLICIT (view-constructed) Trigger.
    // Held by shared_ptr so Trigger copies are cheap and every copy keeps the
    // images (pool refs) + meta (frozen doc ref) alive — safe to capture into a
    // parallel body by value. Null on a default-constructed (ambient) Trigger,
    // in which case the accessors fall back to the thread_local thunks (legacy
    // current_trigger() path).
    struct Data {
        std::unordered_map<std::string, Image> images;
        CurrentTriggerInfo                     info{};
        std::string                            leader;
        bool                                   active = false;
        // polaris2 wave-2 Pack pilot: an OWNED ref on the event's pack handle
        // (retained from the view). Released here on the LAST Data ref, so every
        // ScriptPack the script kept — even one captured into a worker — stays
        // valid until it (and this Data) drop. XI_PACK_NULL ⇒ no pack carried.
        xi_pack_handle    pack       = XI_PACK_NULL;
        const xi_pack_v1* pack_iface = nullptr;
        // A4 explicit per-run context, copied by value from the view — so a
        // Trigger copy captured into a worker reads the run's id/frame_path with
        // zero ambient state.
        long long         run_id     = 0;
        std::string       frame_path;
        ~Data() {
            if (pack != XI_PACK_NULL && pack_iface && pack_iface->release)
                pack_iface->release(pack);
        }
    };

    Trigger() = default;

    // A4: build an explicit, self-contained Trigger from a host-filled view.
    // Addref's each image + retains the meta doc into its OWN refs, so the
    // resulting Trigger (and every copy) stays valid on any thread and past the
    // end of the originating dispatch — no thread_local, no thunk.
    explicit Trigger(const xi_trigger_view* v) {
        if (!v || !v->host) return;
        // An inactive view still carries the run: run_id, frame_path and (a workflow
        // called from an untriggered run) the input pack.
        auto d = std::make_shared<Data>();
        d->active                = v->is_active != 0;
        d->info.id               = v->id;
        d->info.timestamp_us     = v->timestamp_us;
        d->info.dequeued_at_us   = v->dequeued_at_us;
        d->info.is_active        = d->active ? 1 : 0;
        d->run_id                = (long long)v->run_id;
        if (v->frame_path) d->frame_path = v->frame_path;
        if (v->leader_source) d->leader = v->leader_source;
        for (int i = 0; i < v->image_count; ++i) {
            xi_image_handle h = v->images ? v->images[i].handle : XI_IMAGE_NULL;
            if (h == XI_IMAGE_NULL || !v->images[i].key) continue;
            Image img = Image::adopt_pool_handle(v->host, h);   // addref → our own ref
            if (!img.empty()) d->images.emplace(v->images[i].key, std::move(img));
        }
        // THE CUT (v12): the Record meta plane (v->meta_doc retain + adopt_shared)
        // was removed. Event metadata now rides the pack — see t.pack() below.
        // polaris2 wave-2 Pack pilot: if the event carried a pack, resolve the
        // host's xi.pack@1 vtable and take our OWN ref on the handle (the view's
        // ref is only borrowed for this call). Data's dtor releases it. Mirrors the
        // image/meta addref-our-own discipline so t.pack() survives the dispatch.
        if (v->pack != XI_PACK_NULL && v->host->get_interface) {
            const auto* fi = static_cast<const xi_pack_v1*>(
                v->host->get_interface("xi.pack", 1));
            if (fi && fi->retain && fi->release) {
                fi->retain(v->pack);
                d->pack        = v->pack;
                d->pack_iface = fi;
            }
        }
        data_ = std::move(d);
    }

    bool is_active() const {
        if (data_) return data_->active;
        auto info_fn = reinterpret_cast<TriggerInfoFn>(g_trigger_info_fn_);
        if (!info_fn) return false;
        CurrentTriggerInfo info{};
        info_fn(&info);
        if (!info.is_active) return false;
        info_ = info;
        loaded_ = true;
        return true;
    }

    xi_trigger_id id() const          { if (data_) return data_->info.id;           ensure(); return info_.id; }
    int64_t       timestamp_us() const { if (data_) return data_->info.timestamp_us; ensure(); return info_.timestamp_us; }

    // Microseconds (system_clock, same base as timestamp_us) when the
    // dispatcher worker pulled this event off the internal queue. Useful
    // for separating "time spent waiting in queue" from "time spent in
    // process()":
    //
    //   double queue_wait_us = (double)(t.dequeued_at_us() - t.timestamp_us());
    //   double inspect_us    = (double)(xi::wall_us()       - t.dequeued_at_us());
    //
    // 0 if the host hasn't stamped one (e.g. single-shot cmd:run path
    // before this field was introduced, or synthetic timer ticks with
    // no trigger). Always check is_active() first.
    int64_t       dequeued_at_us() const { if (data_) return data_->info.dequeued_at_us; ensure(); return info_.dequeued_at_us; }

    // A4 explicit per-run context, self-contained on the Trigger (no ambient
    // thunk): the run's arrival id + the optional cmd:run frame_path. Non-zero /
    // non-empty only on a view-constructed (explicit-entry) Trigger; a
    // default/ambient Trigger returns 0 / "" (use the free functions
    // xi::run_id() / xi::current_frame_path() on those paths). Safe to read from
    // a captured copy on any thread.
    long long   run_id() const     { return data_ ? data_->run_id : 0; }
    std::string frame_path() const { return data_ ? data_->frame_path : std::string{}; }

    std::string id_string() const {
        if (data_) return trigger_id_hex128(data_->info.id.hi, data_->info.id.lo);
        ensure();
        return trigger_id_hex128(info_.id.hi, info_.id.lo);
    }

    // Returns the named source's image as a zero-copy view over the
    // host pool handle. `fn` returned a fresh ref (refcount=1);
    // adopt_pool_handle addrefs (=2); we release once (=1) — the
    // remaining ref is owned by the returned Image's shared_ptr deleter.
    // Sources with multiple frames-per-trigger use the key
    // "<source>/<image_name>"; for the common single-frame case the
    // key is just the source name.
    Image image(const std::string& source) const {
        if (data_) {
            auto it = data_->images.find(source);
            if (it != data_->images.end()) return it->second;
            if (data_->images.size() == 1) return data_->images.begin()->second;  // sole-image fallback
            return {};
        }
        auto fn = reinterpret_cast<TriggerImageFn>(g_trigger_image_fn_);
        auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
        if (!fn || !host) return {};
        xi_image_handle h = fn(source.c_str());
        if (h == XI_IMAGE_NULL) return {};
        Image img = Image::adopt_pool_handle(host, h);
        host->image_release(h);
        return img;
    }

    // Source names present in this trigger (\n-separated single allocation).
    //
    // Two-pass against the host: first call with a small stack buffer; if
    // the host returns a negative value (= -needed_bytes), retry once with
    // a heap buffer of the requested size. Avoids both an unconditional
    // heap allocation (common case is <100 bytes) and silent truncation
    // for projects with many or long source names.
    std::vector<std::string> sources() const {
        if (data_) {
            std::vector<std::string> out;
            if (!data_->images.empty()) {
                out.reserve(data_->images.size());
                for (auto& [k, v] : data_->images) out.push_back(k);
                return out;
            }
            // Pack path (H1): the image map is empty (the frame rides the pack),
            // so report the pack's source identity — the emitting instance
            // (leader) and the pack's $src stamp — instead of silently nothing.
            // Gated on a pack being present ⇒ a bare Record trigger is unchanged.
            if (auto p = pack(); p.valid()) {                // a fault pack has a source too
                if (!data_->leader.empty()) out.push_back(data_->leader);
                if (auto s = p.src(); s && !s->empty() &&
                    (out.empty() || out.front() != *s))
                    out.emplace_back(*s);
            }
            return out;
        }
        auto fn = reinterpret_cast<TriggerSourcesFn>(g_trigger_sources_fn_);
        if (!fn) return {};
        char stack_buf[512];
        int32_t n = fn(stack_buf, sizeof(stack_buf));
        std::vector<std::string> out;
        std::string s;
        if (n > 0) {
            s.assign(stack_buf, (size_t)n);
        } else if (n < 0) {
            int32_t needed = -n;
            std::vector<char> heap((size_t)needed + 1);
            int32_t n2 = fn(heap.data(), (int32_t)heap.size());
            if (n2 <= 0) return out;
            s.assign(heap.data(), (size_t)n2);
        } else {
            return out;
        }
        size_t start = 0;
        while (start < s.size()) {
            size_t end = s.find('\n', start);
            if (end == std::string::npos) end = s.size();
            if (end > start) out.emplace_back(s.substr(start, end - start));
            start = end + 1;
        }
        return out;
    }

    // The emitting instance's name — the source that emit_record'd this
    // event. Falls back to the first sources() entry when the host has no
    // leader callback (older backends) or returns empty.
    std::string primary_source() const {
        if (data_) {
            if (!data_->leader.empty()) return data_->leader;
            auto srcs = sources();
            return srcs.empty() ? std::string{} : srcs.front();
        }
        auto fn = reinterpret_cast<TriggerLeaderFn>(g_trigger_leader_fn_);
        if (fn) {
            char stack_buf[256];
            int32_t n = fn(stack_buf, sizeof(stack_buf));
            if (n > 0) return std::string(stack_buf, (size_t)n);
            if (n < 0) {
                int32_t needed = -n;
                std::vector<char> heap((size_t)needed + 1);
                int32_t n2 = fn(heap.data(), (int32_t)heap.size());
                if (n2 > 0) return std::string(heap.data(), (size_t)n2);
            }
        }
        // Fallback: first source name (matches policy=any semantics).
        auto srcs = sources();
        return srcs.empty() ? std::string{} : srcs.front();
    }

    // EXPERIMENTAL (wave-2 Pack pilot, docs/new_gen/08 Wave 2): the v3 Pack this
    // event carried on the dual-carry dispatch path, as a borrowed read-only view
    // (see ScriptPack above). Empty ScriptPack — bool-false, all getters nullopt
    // — when the event carried no pack (a Record-era event, the common case), when
    // the host publishes no xi.pack@1 plane, or on the legacy ambient (non-view)
    // entry: the pilot rides the explicit XI_INSPECT_ENTRY(t, frame) path. Never a
    // crash — the absent-pack contract mirrors t.image()'s empty-Image behaviour.
    ScriptPack pack() const {
        if (data_ && data_->pack != XI_PACK_NULL && data_->pack_iface)
            return ScriptPack(data_->pack, data_->pack_iface, data_);
        return {};
    }

    // True if `name` appears in this trigger's source list. Cheap routing
    // affordance for multi-source scripts that switch on source identity
    // without re-implementing string compare or hashing in the hot path.
    //
    // Record path: the source is a key in the Record-plane image map.
    // Pack path (H1): that map is EMPTY (the frame rides the pack), so keying
    // off it alone always answered false for a pack-plane trigger — forcing
    // multi-source pack scripts to route via t.primary_source() instead. The
    // honest source identity of a pack trigger is the emitting instance
    // (leader_source, what primary_source() returns) plus the pack's own
    // producer stamp ($src). We consult those ONLY when a pack is actually
    // carried, so a Record-plane trigger (pack == NULL) is byte-unchanged.
    bool has_source(const char* name) const {
        if (!name) return false;
        if (data_) {
            if (data_->images.find(name) != data_->images.end()) return true;
            if (auto p = pack(); p.valid()) {            // pack path only
                if (!data_->leader.empty() && data_->leader == name) return true;
                if (auto s = p.src(); s && *s == name) return true;
            }
            return false;
        }
        for (auto& s : sources()) if (s == name) return true;
        return false;
    }

private:
    void ensure() const {
        if (loaded_) return;
        auto info_fn = reinterpret_cast<TriggerInfoFn>(g_trigger_info_fn_);
        if (!info_fn) return;
        info_fn(&info_);
        loaded_ = true;
    }
    // Explicit (A4) backing — non-null ⇒ view-constructed, thread-safe, no thunk.
    std::shared_ptr<const Data> data_;
    mutable CurrentTriggerInfo info_{};
    mutable bool               loaded_ = false;
};

// Per-call helper. Cheap to construct — internal info is fetched lazily.
inline Trigger current_trigger() { return Trigger{}; }

// xi::TriggerSnapshot — a by-value, thread-safe copy of the current trigger's
// images + meta, captured ON THE INSPECT THREAD for safe use inside parallel
// regions (xi::async / xi::parallel_for / raw #pragma omp).
//
// current_trigger() reads thread_local host state through the trigger thunks and
// is ONLY valid on the inspect thread (Invariant 6.1). A worker thread that calls
// it gets a loud, named error (A1) — or, on an older host, a silent empty result.
// The blessed fix is to snapshot on the inspect thread and capture the snapshot
// BY VALUE into the parallel body:
//
//   auto snap = xi::trigger_snapshot();                              // inspect thread
//   xi::parallel_for(n, [snap](int i){ work(snap.image("gray")); }); // any thread, safe
//
// Each image is held as a pool-backed xi::Image whose shared_ptr keeps one pool
// ref alive for the life of the snapshot (and every copy) — so the pixels stay
// valid across the whole region regardless of when the inspect's own trigger refs
// are dropped. Accessors touch NO thread_local; copies are cheap (shared_ptr +
// frozen-Record refcount bumps) and safe to read concurrently from many threads.
class TriggerSnapshot {
public:
    bool is_active() const { return active_; }

    // Named source's image (empty Image if absent). Mirrors the host thunk's
    // single-image fallback: a one-image trigger resolves by ANY key.
    Image image(const std::string& source) const {
        auto it = images_.find(source);
        if (it != images_.end()) return it->second;
        if (images_.size() == 1)  return images_.begin()->second;
        return {};
    }

    std::vector<std::string> sources() const {
        std::vector<std::string> out;
        out.reserve(images_.size());
        for (auto& [k, v] : images_) out.push_back(k);
        return out;
    }
    bool has_source(const char* name) const {
        return name && images_.find(name) != images_.end();
    }

    // THE CUT (v12): TriggerSnapshot::meta() was removed with the Record meta
    // plane. Snapshot the pack instead if you need event metadata off-thread.

    xi_trigger_id id() const           { return info_.id; }
    int64_t       timestamp_us() const { return info_.timestamp_us; }
    int64_t       dequeued_at_us() const { return info_.dequeued_at_us; }
    std::string   id_string() const { return trigger_id_hex128(info_.id.hi, info_.id.lo); }

private:
    friend TriggerSnapshot trigger_snapshot();
    std::unordered_map<std::string, Image> images_;
    CurrentTriggerInfo                     info_{};
    bool                                   active_ = false;
};

// Capture the current trigger's images into a by-value snapshot. MUST be
// called on the inspect thread (where the trigger is ambient); the result is then
// safe to capture into any worker thread. Returns an inactive snapshot when no
// trigger is in flight (plain cmd:run / timer tick).
inline TriggerSnapshot trigger_snapshot() {
    TriggerSnapshot s;
    Trigger t;
    if (!t.is_active()) return s;            // reads thread_local — inspect thread only
    s.active_                = true;
    s.info_.id              = t.id();
    s.info_.timestamp_us    = t.timestamp_us();
    s.info_.dequeued_at_us  = t.dequeued_at_us();
    s.info_.is_active       = 1;
    for (auto& src : t.sources()) {
        Image img = t.image(src);            // addref'd pool view, held by the snapshot
        if (!img.empty()) s.images_.emplace(src, std::move(img));
    }
    return s;
}

// Proxy object returned by xi::use()
//
// The once-per-key warn discipline shared by the three warn_use_* surfaces
// below: a miss/misuse used to be silent (an empty result, no log), so a typo'd
// name or a wrong-door call looked like "found nothing". Log it ONCE per key
// through host->log so it's discoverable without flooding the per-frame path.
//
// Round-3 S3 (same class as last round's E1/E2 check-then-build fixes): the
// first consolidation built key AND message strings on EVERY call before
// probing the once-map — on a per-frame misuse path (a typo'd use() inside
// inspect()) that was several heap allocs per frame, forever, just to decide
// "already warned". Restructure: probe first with a cheaply-built key
// (prefix+name, one small concat); the message only materializes via the
// builder lambda on the FIRST pass for that key.
template <class MsgBuilder>
inline void warn_once_(const xi_host_api* host, const char* prefix,
                       const char* name, MsgBuilder&& build_msg) {
    if (!host || !host->log) return;
    static std::mutex mu;
    static std::unordered_map<std::string, bool> warned;
    std::string key = std::string(prefix) + (name ? name : "");
    {
        std::lock_guard<std::mutex> lk(mu);
        if (!warned.emplace(std::move(key), true).second) return;   // warned this key already
    }
    host->log(3, build_msg().c_str());
}

// A miss on xi::use("name") — process/exchange returns -1 when no instance by
// that name is registered (typo, or instance not created yet).
inline void warn_use_miss_(const xi_host_api* host, const char* name) {
    warn_once_(host, "miss/", name, [&]() -> std::string {
        std::string n = name ? name : "";
        return "xi::use(\"" + n + "\"): no such instance — process/exchange "
               "fails (typo, or instance not created yet?)";
    });
}

// polaris2 Gate P2: pack-door miss — the instance EXISTS but publishes no
// xi.pack@1 door, so use(name).process(ScriptPack) can only return a fault pack.
inline void warn_use_no_pack_door_(const xi_host_api* host, const char* name) {
    warn_once_(host, "no_pack_door/", name, [&]() -> std::string {
        std::string n = name ? name : "";
        return "xi::use(\"" + n + "\").process(pack): instance has no "
               "xi.pack@1 door — returns a fault pack (the target plugin "
               "publishes no pack door; it cannot be driven on the data plane)";
    });
}

// U3 (docs/new_gen/17): process(pack) on a DECLARED ORDERED SINK (-5).
// process() is request-reply; a sink is fed fire-and-forget via push() (staged
// + flushed in frame order). Rejected fail-loud instead of staged: a staged
// call's reply cannot exist until the post-inspect flush.
inline void warn_use_sink_target_(const xi_host_api* host, const char* name) {
    warn_once_(host, "sink_target/", name, [&]() -> std::string {
        std::string n = name ? name : "";
        return "xi::use(\"" + n + "\").process(pack): target is a declared "
               "ordered sink — process() is request-reply and is rejected on "
               "sinks (returns a fault pack); feed the sink with "
               "xi::use(\"" + n + "\").push(pack) instead "
               "(staged, delivered after the inspect; docs/new_gen/17)";
    });
}

class UseProxy {
public:
    explicit UseProxy(const std::string& name) : name_(name) {}

    // polaris2 Gate P2 (docs/new_gen/10): chain a Pack into this instance's
    // xi.pack@1 pack door. THE CUT (v12): this is the SOLE use()->process path
    // (the Record overload was removed); pack currency in and out:
    //
    //   XI_INSPECT_ENTRY(t, frame) {
    //       auto f = t.pack();                              // pack-mode source
    //       if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }
    //       auto r = xi::use("det0").process(f);            // drive the door
    //       if (!r) { xi::ng(9, std::string(r.fault_reason().value_or("no answer")).c_str()); return; }
    //       auto blobs = r.get_i64("blob_count");           // nullopt = it did not say
    //       if (!blobs) { xi::ng(9, "no blob_count"); return; }
    //   }
    //
    // INPUT: any live ScriptPack — the trigger's own pack (t.pack(), the
    // chaining case above) or a script-built one. Borrowed for the call; the
    // caller's ref is untouched. An EMPTY input returns an empty pack without
    // entering the plugin (absence propagates, never crashes). A FAULT input
    // (is_fault()) short-circuits HOST-SIDE (use_pack_process_cb, doc 15): the
    // plugin never runs and the result is a NEW fault pack carrying the
    // original reason with this instance appended to the $prov chain — the
    // pack-plane fail-loud short-circuit (the pack analogue of the retired
    // Record NA propagation).
    //
    // OUTPUT: a ScriptPack that OWNS the door's result handle — the keepalive
    // releases it on the last copy, so (like t.pack()) it is safe to hold past
    // the dispatch and capture by value into xi::async / xi::parallel_for.
    //
    // FAILS CLOSED: whatever kept the instance from answering comes back as a
    // FAULT pack: `if (!r)` is true, is_fault() too. "$fault" is one of the instance_* reasons of
    // xi_pack_contract.hpp, "$fault_key" and "$src" the instance name: no such
    // instance, crashed, out of service, being rebuilt, no pack door, a declared
    // sink (feed it with push()), a door that failed hard. Two answers without data
    // are not faults:
    //   * an EMPTY input gives an EMPTY pack (!valid()): nothing was asked;
    //   * a door that ran and wrote nothing gives a valid pack WITHOUT entries.
    // So read what the verdict needs as required: a missing value is NG, never OK.
    ScriptPack process(const ScriptPack& input) {
        auto fn    = reinterpret_cast<UsePackProcessFn>(g_use_pack_process_fn_);
        auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
        if (!input.valid()) return {};            // absence propagates
        const xi_pack_v1* fi = input.iface();     // process-stable host singleton, never null here
        if (!fn || !host) return no_result_(fi, input.handle(), kNoHost_);
        xi_pack_handle out = XI_PACK_NULL;
        int rc = fn(name_.c_str(), input.handle(), &out);
        // `out` from a torn call is never trusted.
        if (rc < 0 || out == XI_PACK_NULL) return no_result_(fi, input.handle(), rc < 0 ? rc : 0);
        return own_(fi, out);
    }

    std::string exchange(const std::string& cmd) {
        auto exchange_fn = reinterpret_cast<UseExchangeFn>(g_use_exchange_fn_);
        auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
        if (!exchange_fn) return "{}";
        // Per-thread scratch, reused (and kept at its high-water size) instead of
        // a fresh 64KB allocation every call. Same non-nesting safety as
        // process(): exchange_fn is a plugin and can't re-enter xi::use().
        static thread_local std::vector<char> buf;
        if (buf.size() < detail::kExchangeInitialCap) buf.resize(detail::kExchangeInitialCap);
        int n = exchange_fn(name_.c_str(), cmd.c_str(), buf.data(), (int)buf.size());
        if (n == XI_USE_ENOENT) { warn_use_miss_(host, name_.c_str()); return "{}"; }  // no such instance
        // An XI_USE_* code (crashed, out of service, held) answers "{}"; it is never a
        // size (xi_kept_reply.hpp). Below that, -size = the host kept the reply: take
        // it with cmd == NULL (the command is not run again).
        if (n < 0 && n >= XI_USE_MIN_CODE) return "{}";
        if (n < 0)
            n = detail::fetch_kept_reply(buf, n, detail::kKeptReplyHeadroom,
                [&](char* b, int len) { return exchange_fn(name_.c_str(), nullptr, b, len); },
                [&] { exchange_fn(name_.c_str(), nullptr, nullptr, 0); });
        return (n > 0) ? std::string(buf.data(), (size_t)n) : "{}";
    }

    // NOTE: the pull-style `grab(timeout_ms)` was removed in a v11 API cleanup.
    // It contradicted the push-only source model: sources push frames via
    // emit_record into the trigger bus, and scripts read the CURRENT trigger
    // (xi::current_trigger().image("src") / the XI_INSPECT_ENTRY view) rather
    // than pulling a frame from an instance. The SDK-side landing pad
    // (g_use_grab_fn_) is now gone too; the host passes nullptr into the
    // retained grab_fn ABI slot (xi_script_set_use_callbacks), which is
    // discarded until that slot is formally cut.

    // ─── polaris2 gate P2: expose-from-script (push a sealed Pack to a sink) ──
    //
    // Push a pack the script holds (t.pack(), or any ScriptPack) to this
    // instance's xi.pack@1 pack door WITHOUT an intervening plugin:
    //
    //   XI_INSPECT_ENTRY(t, frame) {
    //       if (auto f = t.pack(); f.valid()) xi::use("expose").push(f);   // a fault goes on too
    //   }
    //
    // ZERO-COPY + AS-IS: the sealed pack handle crosses the seam untouched — no
    // re-encode, no re-key, no host stamping ($seq is NOT injected: a sealed
    // pack is immutable, and the whole design point is that expose's XEX1-v2
    // dump of this pack is byte-identical to a direct host-side dump). Routing
    // ($channel) and ordering ($seq) therefore come from the pack's OWN entries;
    // a pack without them lands on expose's "default" channel with seq 0.
    // U3 contract (docs/new_gen/17): producer-stamped entries are THE in-band
    // identity mechanism — stamp the host arrival id yourself before seal
    // (b.add_i64("$seq", (int64_t)xi::run_id())) to get the Record-era
    // host-stamped semantics; the staged flush guarantees DELIVERY ORDER
    // (frame order under result_order:"arrival") independently of any entry.
    //
    // FIRE-AND-FORGET: a declared sink target is staged by the host and flushed
    // after the inspect, in frame order when the lane has one worker or
    // result_order:"arrival". The ack pack is dropped host-side. A delivery that
    // then fails does not change the verdict: the host names the target in
    // `undelivered` of this run's run_result.
    // A non-sink pack-door target is driven inline. Pack-out chaining (reading
    // the door's reply) is NOT this API — that is the use()->door chaining
    // surface, deliberately separate.
    //
    // LIFETIME: `p` is borrowed for the call. The host retains its own ref on
    // the handle before returning (kept until the staged flush releases it), so
    // the script may drop its ScriptPack immediately after push() returns.
    //
    // Returns true iff the push was accepted (staged, or delivered inline);
    // false on an older host (no callback), an empty pack, a missing instance /
    // missing pack door, a quarantined instance, an inline door that crashed or
    // answered with a fault, or an
    // OFF-DISPATCH-THREAD call (-6, J4). push() STAGES into the dispatch thread's
    // frame-ordered sink queue, so it is valid ONLY on the inspect/dispatch thread;
    // calling it from a xi::async / xi::parallel_for body is a fail-loud programming
    // error (rejected host-side with a once-per-sink-name log — the WRITE analogue of
    // the current_trigger() off-thread guard). Capture the pack and push AFTER the
    // parallel region instead.
    bool push(const ScriptPack& p) {
        auto push_fn = reinterpret_cast<UsePushPackFn>(g_use_push_pack_fn_);
        if (!push_fn || !p.valid()) return false;
        int rc = push_fn(name_.c_str(), p.handle());
        if (rc == XI_USE_ENOENT)   // XI_USE_ENODOOR (live instance, no pack door) is NOT a name miss
            warn_use_miss_(reinterpret_cast<const xi_host_api*>(g_use_host_api_),
                           name_.c_str());
        // -6 (off-thread) is logged host-side where the dispatch-thread markers live.
        return rc >= 0;
    }

    const std::string& name() const { return name_; }

private:
    static constexpr int kNoHost_ = -100;

    static ScriptPack own_(const xi_pack_v1* fi, xi_pack_handle h) {
        if (h == XI_PACK_NULL) return {};
        return ScriptPack(h, fi, std::shared_ptr<const void>(
            static_cast<const void*>(fi),         // any non-null tag; deleter is the point
            [fi, h](const void*) { fi->release(h); }));
    }

    // The fault pack of a process() that got no result. `rc` is the host's code (see
    // use_pack_process_cb); 0 = the door ran and returned XI_PACK_NULL.
    ScriptPack no_result_(const xi_pack_v1* fi, xi_pack_handle in, int rc) const {
        namespace pc = pack_contract;
        auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
        const char *why = pc::kInstanceFailed, *detail = "its pack door failed without a reason";
        switch (rc) {
        case XI_USE_ENOENT: why = pc::kInstanceMissing;      detail = "no instance of this name"; break;
        case XI_USE_ECRASHED: why = pc::kInstanceCrashed;      detail = "process() crashed or threw"; break;
        case XI_USE_EQUARANTINED: why = pc::kInstanceQuarantined;  detail = "out of service until its config is set again"; break;
        case XI_USE_ENODOOR: why = pc::kInstanceNoPackDoor;   detail = "the plugin publishes no xi.pack@1 door"; break;
        case XI_USE_ESINK: why = pc::kInstanceIsSink;       detail = "an output: feed it with push(), not process()"; break;
        case XI_USE_EHELD: why = pc::kInstanceCommitFailed; detail = "a config commit failed half way, or dispatch is stopping"; break;
        case kNoHost_: why = pc::kInstanceNoHost; detail = "this host does not wire process()"; break;
        default: break;
        }
        // -2 / -3 are logged host-side, where the fault policy runs.
        if (rc == XI_USE_ENOENT) warn_use_miss_(host, name_.c_str());
        else if (rc == XI_USE_ENODOOR) warn_use_no_pack_door_(host, name_.c_str());
        else if (rc == XI_USE_ESINK) warn_use_sink_target_(host, name_.c_str());
        return own_(fi, pc::propagate_fault(fi, in, name_.c_str(), why, detail));
    }

    std::string name_;
};

// Thread-safe cache of proxies — one per name, lazily created
inline UseProxy& use(const std::string& name) {
    static std::unordered_map<std::string, UseProxy> proxies;
    static std::mutex mu;
    std::lock_guard<std::mutex> lk(mu);
    auto it = proxies.find(name);
    if (it == proxies.end()) {
        it = proxies.emplace(name, UseProxy(name)).first;
    }
    return it->second;
}

} // namespace xi

// ─── A4 entry macro ─────────────────────────────────────────────────────────
//
// The blessed way for a script to opt into the EXPLICIT-trigger entry. Write:
//
//   #include <xi/xi.hpp>
//   #include <xi/xi_use.hpp>
//
//   XI_INSPECT_ENTRY(t, frame) {
//       if (t.is_active()) {
//           auto snap = t;                                   // cheap copy, self-contained
//           xi::parallel_for(n, [snap](int i){ work(snap.image("cam")); });  // safe on any thread
//       }
//   }
//
// This expands to the exported C entry `xi_inspect_entry_tv(const xi_trigger_view*, int64_t)` (v13: int64)
// that the host resolves in preference to the legacy `xi_inspect_entry(int64_t)`.
// The host fills the view and passes it explicitly; the macro builds a
// self-contained xi::Trigger from it and hands it to the user body by const ref.
// There is NO ambient thread_local seam on this path — `t` is valid on any
// thread and safe to capture by value into parallel regions.
//
// Legacy scripts that keep `void xi_inspect_entry(int64_t frame)` are unaffected and
// continue to run through the ambient path (compat: the host falls back to the
// old symbol when the new one is absent).
#define XI_INSPECT_ENTRY(tvar, fvar)                                            \
    static void xi_inspect_entry_impl_(const ::xi::Trigger&, int64_t);         \
    XI_SCRIPT_EXPORT void xi_inspect_entry_tv(const ::xi_trigger_view* xi_tv_, \
                                              int64_t xi_frame_) {             \
        ::xi::Trigger tvar##_obj_(xi_tv_);                                     \
        xi_inspect_entry_impl_(tvar##_obj_, xi_frame_);                        \
    }                                                                          \
    static void xi_inspect_entry_impl_(const ::xi::Trigger& tvar, int64_t fvar)
