// expose.cpp — the official script data-out sink (the VAR replacement).
//
// A script surfaces output via xi::expose::send("lane", Record{values + images})
// (see <xi/xi_expose.hpp>). The channel id rides under the reserved key "$channel";
// the host stamps "$seq" (= wire run_id) for ordering. This sink:
//   - keeps the latest record per channel (raw values + owned images) for pull;
//   - for SUBSCRIBED channels only, JPEG-encodes each image through the HOST cache
//     (host->compress_image — encoded once globally) and PUSHES the whole record
//     as ONE atomic binary frame (host->emit_binary). No subscriber → no encode,
//     no push (subscription gating, tracked here in the plugin per the dumb-pipe
//     core). Subscriptions are PER CONNECTION: the host stamps every WS exchange with
//     "$conn" and sends "$conn_closed" when a client leaves, so a frame goes only to
//     the connections watching its channel (xi.emit@3 emit_binary_owned_to).
//
// FRAME FORMAT (plugin -> WS; clients + webui mirror this):
//   [0..3] magic 'XEX1' | [4..] a minimal msgpack map:
//     { v:1, channel:<str>, seq:<uint>, json:<str>, images:[ {key:<str>, jpeg:<bin>} ] }
//   `json` is the record's values serialized to a JSON string (display order =
//   key order); each image is JPEG (lossy, 8-bit). msgpack is hand-rolled below
//   (fixed shape, no dependency) but is valid msgpack wire format.
#include <xi/xi_abi.hpp>
#include <xi/xi_b64.hpp>            // the shared base64 leaf (pull-path frame_b64)
#include <xi/xi_expose_gate.hpp>    // the subscription generation word (Step Map D5)
#include <xi/xi_json.hpp>
#include <xi/xi_pack_contract.hpp>  // reserved keys: xi::pack_contract::kChannel/kSeq

#include "xex1_encode.hpp"    // the XEX1 msgpack encoder (shared with the fixture test)
#include "xex1_pack_dump.hpp"  // encode_pack_v3 — the generic pack->v3 walk (shared with record_save)
#include "xex1_wire_preview.hpp"  // encode_pack_v3_wire — expose's WS-SEND-only preview walk (E2)

#include <cstdint>
#include <cstdio>
#include <iterator>
#include <map>
#include <mutex>
#include <set>
#include <string>
#include <utility>
#include <memory>
#include <new>
#include <vector>

#ifdef _WIN32
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>   // HeapAlloc(GetProcessHeap()): the gate word outlives this DLL
#else
#include <cstdlib>
#endif

namespace {

// One-line forwarder to the shared SDK base64 leaf (xi/xi_b64.hpp) — the
// local name is kept for the frame_b64 call site.
inline std::string b64(const uint8_t* p, size_t n) { return xi::b64_encode(p, n); }

// Step Map show channels ("xi.show:<path>"): per-step image previews a viewer
// subscribes while it looks at that step. They are never retained without a
// subscriber, and their retained frame is EVICTED on unsubscribe (D6) — a
// viewer that walks 70 iterations must not leave 70 MB-sized frames behind.
constexpr const char kShowPrefix[] = "xi.show:";
inline bool is_show_channel(const std::string& ch) {
    return ch.compare(0, sizeof(kShowPrefix) - 1, kShowPrefix) == 0;
}

// The gate word is allocated from the PROCESS heap and never freed, so a
// script that cached its address can always read it — after this instance is
// destroyed and after this DLL is unloaded (xi_expose_gate.hpp LIFETIME).
inline xi::ExposeGateWord* alloc_gate_word() {
#ifdef _WIN32
    void* mem = ::HeapAlloc(::GetProcessHeap(), HEAP_ZERO_MEMORY, sizeof(xi::ExposeGateWord));
#else
    // TODO(linux): glibc malloc is process-wide, so the word survives dlclose.
    void* mem = std::calloc(1, sizeof(xi::ExposeGateWord));
#endif
    if (!mem) return nullptr;
    auto* w = new (mem) xi::ExposeGateWord{};
    w->dead.store(0, std::memory_order_relaxed);
    w->gen.store(1, std::memory_order_relaxed);
    w->magic = xi::kExposeGateMagic;
    return w;
}

}  // namespace

class ExposeSink : public xi::Plugin {
public:
    // E2: resolve the xi.cap@1 consumer funnel once per instance (cached, and
    // re-resolve tolerant below). PRESENT + preview knob on => outgoing v3 WS
    // frames carry a full-resolution compressed `preview` entry INSTEAD of raw
    // pixels; ABSENT (or degraded) => today's raw path, untouched (fail-OPEN to
    // raw, never to nothing).
    ExposeSink(const xi_host_api* host, const std::string& name)
        : xi::Plugin(host, name) {
        if (host && host->get_interface) {
            cap_ = static_cast<const xi_cap_v1*>(host->get_interface("xi.cap", 1));
            provider_ = static_cast<const xi_cap_provider_v1*>(
                host->get_interface("xi.cap.provider", 1));
        }
        if (provider_)   // spec 31: the live-UI transport ingestion (byte-blind)
            ui_sink_registered_ =
                (provider_->register_capability("xi.ui.sink", &h_ui_sink, this) == XI_CAP_REG_OK);
        gate_ = alloc_gate_word();
    }

    ~ExposeSink() override {
        if (provider_ && ui_sink_registered_)
            provider_->unregister_capability("xi.ui.sink", this);
        // Tell every script that cached the gate word: this instance is gone,
        // re-acquire (the word itself stays readable forever).
        if (gate_) {
            gate_->dead.store(1, std::memory_order_release);
            gate_->gen.fetch_add(1, std::memory_order_release);
        }
    }

    // polaris2 wave-2 (docs/new_gen/08 Wave 2 step 3): the xi.pack@1 pack-in/
    // pack-out door — THE data plane (v12: the Record process path is deleted).
    // expose is a SINK — it consumes a sealed pack and its real output is the
    // emit_binary side-effect; this door returns a small ack pack {channel, seen}.
    // It walks the input pack GENERICALLY (count()+key_at()+tag_at()+typed reads
    // — zero producer knowledge; the r2 constraint made real).
    //
    // The framework-internal reserved keys ($channel/$seq) are lifted to the wire
    // frame's top-level fields; every OTHER entry is dumped by tag: scalars/str
    // pass through, image entries get the JPEG preview treatment (v1) or are
    // inlined as raw bin (v3), and nested msgpack rides verbatim (v3). Which wire
    // version is produced is the `frame_wire_v3` config. [v12 THE CUT: the DEFAULT
    // flipped to v3 (the durable tagged-msgpack wire). XEX1-v1 encode stays
    // selectable via frame_wire_v3:false for ONE release, then is deleted —
    // doc 06 §6.2, app-team accepted.]
    // TODO(dated 2026-07-12, one-release death row): delete build_v1_from_pack_
    // + the frame_wire_v3:false escape (and the v1 legs of xex1_encode.hpp's
    // consumers) in the FIRST release after v12 ships. If this line is older
    // than the current release, the grace window is over — cut it.
    void process(xi::PackIn& in, xi::PackOut& out) override {
        const std::string channel(in.str(xi::pack_contract::kChannel).value_or("default"));
        const uint64_t    seq = (uint64_t)in.i64_or(xi::pack_contract::kSeq, 0);

        bool v3;
        { std::lock_guard<std::mutex> lk(mu_); v3 = wire_v3_; }

        // Walk the borrowed input pack WITHOUT our mutex (it is immutable +
        // host-owned); take the lock only to publish the result + read state.
        // The v3 path routes through the WS-wire builder, which substitutes a
        // compressed preview for raw pixels when the imgcodec capability is live
        // (E2); it falls open to the SHARED raw encode_pack_v3 otherwise.
        std::vector<uint8_t> frame = v3 ? build_wire_v3_from_pack_(in, channel, seq)
                                        : build_v1_from_pack_(in, channel, seq);

        // MOVE the frame into a shared retained buffer: store + broadcast use the
        // SAME bytes (a raw 5MP/20MP preview is 15-60 MB — the old store-copy was
        // a full extra memcpy per frame on the hot path, bench5mp). The shared_ptr
        // lets the broadcast run OUTSIDE the lock while eviction stays safe.
        auto shared = std::make_shared<const std::vector<uint8_t>>(std::move(frame));
        long long seen = 0; bool subscribed;
        Targets targets;
        {
            std::lock_guard<std::mutex> lk(mu_);
            subscribed = subscribed_.count(channel) != 0;
            if (subscribed) targets = targets_locked_(channel);
            if (subscribed || !is_show_channel(channel)) {   // show frames: only while watched
                Channel& ch = store_channel_(channel);
                ch.seq         = seq;
                ch.frame_bytes = shared;   // keep the latest encoded frame for pull
                seen = ++ch.seen;
            }
        }
        // Zero-copy broadcast (xi.emit@2 / perf/ws-lean): hand the host a SHARE of
        // the encoded frame instead of a copy — the host sends straight from these
        // bytes and drops its share after. The store above holds its own share for
        // pull, so both survive. (Falls back to a copy on a host without xi.emit@2.)
        if (subscribed) emit_to_(targets, shared);

        out.str("channel", channel).i64("seen", (int64_t)seen);
    }

    // xi.ui.sink@1 (spec 31): egress hands us a pre-encoded UI frame. We are a
    // byte-BLIND store-and-broadcast — no encode/policy here.
    //   pack in : str "$channel" (required), optional bin "frame" (pre-encoded
    //             XEX1 wire bytes). Frame absent = a cheap subscription PROBE.
    //   pack out: i64 "subscribed" (1/0), i64 "seen".
    // With a frame + a subscriber -> emit_binary (broadcast; client filters by
    // channel), drop-not-queue at the host WS pipe (the slow-consumer machinery).
    xi_pack_handle ui_sink_(xi_pack_handle in) {
        const xi_pack_v1* pk = pack_iface();
        if (!pk || in == XI_PACK_NULL) return XI_PACK_NULL;
        int32_t probe = 0;
        if (pk->get_bool && pk->get_bool(in, "$probe", &probe) && probe) {
            xi_pack_builder b = pk->builder_new();
            pk->builder_add_str(b, "$versions", "1", 1);
            return pk->builder_seal(b);
        }
        const char* cp = nullptr; int32_t cn = 0;
        std::string channel = (pk->get_str(in, xi::pack_contract::kChannel, &cp, &cn) && cp)
                              ? std::string(cp, cn > 0 ? (size_t)cn : 0) : std::string("default");
        const void* fp = nullptr; int32_t fn = 0;
        const bool has_frame = pk->get_bin(in, "frame", &fp, &fn) && fp && fn > 0;

        long long seen = 0; bool subscribed;
        std::map<std::string, std::string> controls;
        Targets targets;
        std::shared_ptr<const std::vector<uint8_t>> stored;   // the one retained copy, shared with the send
        {
            std::lock_guard<std::mutex> lk(mu_);
            subscribed = subscribed_.count(channel) != 0;
            if (subscribed) {
                controls = merged_controls_locked_(channel);
                targets  = targets_locked_(channel);
            }
            if (has_frame && (subscribed || !is_show_channel(channel))) {
                Channel& ch = store_channel_(channel);
                ch.frame_bytes = std::make_shared<const std::vector<uint8_t>>(
                    (const uint8_t*)fp, (const uint8_t*)fp + fn);
                seen = ++ch.seen;
                stored = ch.frame_bytes;
            }
        }
        if (has_frame && subscribed && stored) emit_to_(targets, stored);   // byte-blind, to the watchers

        xi_pack_builder b = pk->builder_new();
        pk->builder_add_i64(b, "subscribed", subscribed ? 1 : 0);
        pk->builder_add_i64(b, "seen", (int64_t)seen);
        // Upstream control relay (doc 37): hand back EVERY control the browser has
        // set for this channel, each as its own str entry under its own key. A
        // pluginlet reads the key it owns and ignores the rest — live-view reads
        // "viewport" and crops to it; absent => the producer ships the full frame
        // (clean degrade). Adding a new control key needs no change here.
        for (const auto& [k, v] : controls)
            if (!k.empty() && !v.empty())
                pk->builder_add_str(b, k.c_str(), v.c_str(), (int32_t)v.size());
        return pk->builder_seal(b);
    }
    static xi_pack_handle h_ui_sink(void* self, xi_pack_handle in) {
        try { return static_cast<ExposeSink*>(self)->ui_sink_(in); }
        catch (...) { return XI_PACK_NULL; }
    }

    std::string exchange(const std::string& cmd) override {
        auto p = xi::Json::parse(cmd);
        const std::string c = p["command"].as_string();
        std::lock_guard<std::mutex> lk(mu_);

        // Subscriptions are REF-COUNTED by (connection, owner) (one viewer = one owner
        // key on one WS connection):
        //   {command:"subscribe"|"unsubscribe", channels:[...], owner?}
        //   {command:"unsubscribe", owner}   (no channels) -> every channel that owner
        //                                      holds on THIS connection
        // The host stamps every exchange that came from a WS client with "$conn" (the
        // connection id; absent = a script-side / headless caller, the anonymous conn 0)
        // and sends {command:"$conn_closed", conn} when a client goes away, so a viewer
        // that dies without unsubscribing can never hold the gate open: its connection
        // closing drops every subscription it owned (no "new session clears old"
        // heuristic any more — two live clients are independent). A channel is subscribed
        // while ANY (conn, owner) holds it, so one viewer leaving never cuts another;
        // frames are pushed only to the connections that hold the channel.
        // Reply: {ok, subscribed:[channels], owners:{ch:n}}.
        if (c == "subscribe" || c == "unsubscribe") {
            const bool sub = (c == "subscribe");
            const std::string owner = p["owner"].as_string();
            const Owner me{conn_of_(p), owner};
            auto drop = [&](const std::string& name) {
                auto it = owners_.find(name);
                if (it == owners_.end() || !it->second.erase(me)) return;
                // This connection no longer watches the channel -> its control state goes too.
                bool conn_still_owns = false;
                for (auto& o : it->second) conn_still_owns = conn_still_owns || o.first == me.first;
                if (!conn_still_owns)
                    if (auto cit = controls_.find(name); cit != controls_.end()) cit->second.erase(me.first);
                if (it->second.empty()) { unsub_channel_(name); owners_.erase(it); }
            };
            if (!sub && !owner.empty() && !p["channels"].is_array()) {
                std::vector<std::string> held;
                for (auto& [name, os] : owners_) if (os.count(me)) held.push_back(name);
                for (auto& name : held) drop(name);
            }
            p["channels"].for_each([&](const char*, const xi::Json& v) {
                const std::string name = v.as_string();
                if (name.empty()) return;
                if (sub) {
                    owners_[name].insert(me);
                    if (subscribed_.insert(name).second) bump_gen_();
                } else {
                    drop(name);
                }
            });
            auto arr = xi::Json::array();
            auto refs = xi::Json::object();
            for (auto& s : subscribed_) {
                arr.push(s);
                auto it = owners_.find(s);
                refs.set(s.c_str(), (int64_t)(it == owners_.end() ? 0 : it->second.size()));
            }
            return xi::Json::object().set("ok", true).set("subscribed", arr)
                .set("owners", refs).dump();
        }
        // A WS connection closed (host notice, plugin.json "conn_events"): drop everything
        // it owned — its subscriptions (a channel that loses its last owner unsubscribes
        // and bumps the gate) and its control state. {command:"$conn_closed", conn}.
        if (c == "$conn_closed") {
            const uint64_t conn = (uint64_t)p["conn"].as_double(0);
            int dropped = 0;
            for (auto it = owners_.begin(); it != owners_.end(); ) {
                for (auto o = it->second.begin(); o != it->second.end(); )
                    if (o->first == conn) { o = it->second.erase(o); ++dropped; } else ++o;
                if (it->second.empty()) { unsub_channel_(it->first); it = owners_.erase(it); }
                else ++it;
            }
            for (auto& [ch, per_conn] : controls_) per_conn.erase(conn);
            return xi::Json::object().set("ok", true).set("dropped", dropped).dump();
        }
        // GENERIC upstream control relay (doc 37): a UI widget reports some control
        // state for a channel; we store the latest per (channel, key) and hand it
        // back in the xi.ui.sink probe reply, so the PRODUCER's pluginlet can react
        // (live-view crops to "viewport"; another plet could set its own key).
        // Byte-blind — we never interpret a key or a value. Only stored for a
        // SUBSCRIBED channel (nobody watching ⇒ the control is meaningless), which
        // bounds controls_ to subscribed_ and needs no separate cap.
        //
        //   {command:"control", channel, key, value}          generic
        //   {command:"viewport", channel, x, y, w, h}         sugar for key="viewport"
        //
        // The `viewport` form is kept because live-view's widget speaks it and it
        // is the ergonomic shape for a rect; it now writes the SAME store as any
        // other key. A new pluginlet uses `control` and needs NO change here.
        if (c == "control" || c == "viewport") {
            const std::string channel = p["channel"].as_string("default");
            std::string key, value;
            if (c == "viewport") {
                char csv[64];
                std::snprintf(csv, sizeof(csv), "%d,%d,%d,%d",
                              (int)p["x"].as_int(0), (int)p["y"].as_int(0),
                              (int)p["w"].as_int(0), (int)p["h"].as_int(0));
                key = "viewport"; value = csv;
            } else {
                key = p["key"].as_string();
                // A value may be a string or a number; both land as a string (the
                // relay is byte-blind, the owning plet parses it).
                if (p["value"].is_string())      value = p["value"].as_string();
                else if (p["value"].is_number()) value = std::to_string(p["value"].as_double());
                else if (p["value"].is_bool())   value = p["value"].as_bool() ? "1" : "0";
                if (key.empty())
                    return xi::Json::object().set("ok", false).set("channel", channel)
                        .set("reason", "missing key").dump();
            }
            if (subscribed_.count(channel)) {
                // Per connection: two viewers of one channel each keep their own control
                // (e.g. their own viewport); the producer is handed the newest per key.
                controls_[channel][conn_of_(p)][key] = {++ctl_stamp_, value};
                return xi::Json::object().set("ok", true).set("channel", channel)
                    .set("key", key).set("value", value).dump();
            }
            return xi::Json::object().set("ok", false).set("channel", channel)
                .set("reason", "not subscribed").dump();
        }
        // Subscription QUERY for script-side producers that want to skip
        // BUILDING a pack nobody watches. `gen` = the gate word's generation at
        // the time of this answer (bumps on every subscribe-set change). A
        // script asks this only when the gate word's gen moved (see "gate").
        //   {command:"subscribed", channel?}  → {ok, gen, channel, subscribed:<bool>, owners}
        //   {command:"subscribed", prefix?}   → {ok, gen, subscribed:[...]} (all, or
        //                                        only the channels starting with prefix)
        if (c == "subscribed") {
            ++queries_;
            const std::string channel = p["channel"].as_string();
            auto o = xi::Json::object();
            o.set("ok", true).set("gen", (int64_t)gen_());
            if (!channel.empty()) {
                auto it = owners_.find(channel);
                return o.set("channel", channel).set("subscribed", subscribed_.count(channel) != 0)
                    .set("owners", (int64_t)(it == owners_.end() ? 0 : it->second.size())).dump();
            }
            const std::string prefix = p["prefix"].as_string();
            auto arr = xi::Json::array();
            for (auto& s : subscribed_)
                if (prefix.empty() || s.compare(0, prefix.size(), prefix) == 0) arr.push(s);
            return o.set("subscribed", arr).dump();
        }
        // The GATE WORD handout (Step Map D5, xi_expose_gate.hpp): the address
        // of this instance's never-freed generation word. A script asks once,
        // then reads `gen` (one atomic load) per run and calls "subscribed"
        // only when it changed — no exchange per probe.
        //   {command:"gate"} → {ok, word:"<hex address>", magic, gen}
        if (c == "gate") {
            if (!gate_)
                return xi::Json::object().set("ok", false).set("reason", "no gate word").dump();
            ++gate_handouts_;
            char addr[32];
            std::snprintf(addr, sizeof(addr), "%llx",
                          (unsigned long long)reinterpret_cast<uintptr_t>(gate_));
            return xi::Json::object().set("ok", true).set("word", std::string(addr))
                .set("magic", (int64_t)xi::kExposeGateMagic).set("gen", (int64_t)gen_()).dump();
        }
        // Counters for tests / diagnostics: how often scripts re-queried the
        // subscribed set and fetched the gate word.
        //   {command:"gate_stats"} → {gen, queries, gate_handouts, retained_show}
        if (c == "gate_stats") {
            int64_t show = 0;
            for (auto& [name, ch] : channels_) if (is_show_channel(name) && ch.frame_bytes) ++show;
            return xi::Json::object().set("gen", (int64_t)gen_()).set("queries", queries_)
                .set("gate_handouts", gate_handouts_).set("retained_show", show).dump();
        }
        // DIAGNOSTICS push (Step Map crash path, xi_step.hpp): a script that is
        // unwinding a crashed run sends its step trace here through
        // xi::use(sink).exchange(). Its staged push()es are dropped with the
        // crashed run (the host's crashed-run invariant), but exchange() runs
        // INLINE, so this frame reaches subscribers at once — crash loops
        // included — without any core or ABI change. Subscription-gated (no
        // subscriber → no encode, no push) and NOT stored for pull: the pull
        // "latest" stays the last good run's frame.
        //   {command:"publish_diag", channel, seq, values:{key: str|number|bool}}
        //   → {ok:true, channel, pushed:<bool>}
        if (c == "publish_diag") {
            const std::string channel = p["channel"].as_string();
            if (channel.empty())
                return xi::Json::object().set("ok", false).set("reason", "missing channel").dump();
            if (!subscribed_.count(channel))
                return xi::Json::object().set("ok", true).set("channel", channel)
                    .set("pushed", false).dump();
            const xi_pack_v1* pk = pack_iface();
            if (!pk) return xi::Json::object().set("ok", false).set("reason", "no pack door").dump();
            xi_pack_builder b = pk->builder_new();
            pk->builder_add_str(b, xi::pack_contract::kChannel, channel.c_str(), (int32_t)channel.size());
            const int64_t seq = (int64_t)p["seq"].as_double(0);
            pk->builder_add_i64(b, xi::pack_contract::kSeq, seq);
            p["values"].for_each([&](const char* k, const xi::Json& v) {
                if (!k || !*k || k[0] == '$') return;           // reserved keys stay ours
                if (v.is_string()) {
                    const std::string sv = v.as_string();
                    pk->builder_add_str(b, k, sv.c_str(), (int32_t)sv.size());
                } else if (v.is_number()) {
                    pk->builder_add_f64(b, k, v.as_double());
                } else if (v.is_bool() && pk->builder_add_bool) {
                    pk->builder_add_bool(b, k, v.as_bool() ? 1 : 0);
                }
            });
            xi_pack_handle h = pk->builder_seal(b);
            if (h == XI_PACK_NULL)
                return xi::Json::object().set("ok", false).set("reason", "seal failed").dump();
            // Encode via the SAME v1/v3 wire choice as the pack door (no images
            // here, so the preview path never runs). mu_ is held: the builders
            // below only take mu_ themselves on the v3 preview path, which an
            // image-free pack never reaches — call the raw dumps directly.
            std::vector<uint8_t> frame;
            {
                xi::PackIn in(pk, h);
                frame = wire_v3_ ? build_v3_from_pack_(in, channel, (uint64_t)seq)
                                 : build_v1_from_pack_(in, channel, (uint64_t)seq);
            }
            pk->release(h);
            emit_to_(targets_locked_(channel),
                     std::make_shared<const std::vector<uint8_t>>(std::move(frame)));
            return xi::Json::object().set("ok", true).set("channel", channel)
                .set("pushed", true).dump();
        }
        // What the producer would be handed for `channel` right now (the merged control
        // view, see merged_controls_locked_) — read-only, for diagnostics / tests.
        //   {command:"controls", channel} -> {ok, channel, controls:{key:value}}
        if (c == "controls") {
            const std::string channel = p["channel"].as_string("default");
            auto o = xi::Json::object();
            for (auto& [k, v] : merged_controls_locked_(channel)) o.set(k.c_str(), v);
            return xi::Json::object().set("ok", true).set("channel", channel)
                .set("controls", o).dump();
        }
        if (c == "list_channels") {
            auto chans = xi::Json::object();
            for (auto& [name, ch] : channels_)
                chans.set(name.c_str(), xi::Json::object()
                    .set("seen", (int64_t)ch.seen)
                    .set("subscribed", subscribed_.count(name) != 0));
            return xi::Json::object().set("count", (int)channels_.size())
                .set("channels", chans).dump();
        }
        if (c == "get" || c == "get_latest") {  // pull latest: the SAME frame, base64'd
            const std::string channel = p["channel"].as_string("default");
            auto it = channels_.find(channel);
            if (it == channels_.end())
                return xi::Json::object().set("found", false).set("channel", channel).dump();
            // A channel fed through the pack door holds its encoded XEX1 frame
            // bytes — the sole data plane in v12 (the Record rebuild is gone).
            const auto& fb = it->second.frame_bytes;
            if (!fb)
                return xi::Json::object().set("found", false).set("channel", channel).dump();
            return xi::Json::object().set("found", true).set("channel", channel)
                .set("seq", (int64_t)it->second.seq)
                .set("frame_b64", b64(fb->data(), fb->size())).dump();
        }
        if (c == "clear") channels_.clear();
        return xi::Json::object().set("count", (int)channels_.size()).dump();
    }

    std::string get_def() const override {
        std::lock_guard<std::mutex> lk(mu_);
        auto names = xi::Json::array();
        for (auto& [name, ch] : channels_) { (void)ch; names.push(name); }
        return xi::Json::object().set("count", (int)channels_.size())
            .set("channels", names)
            .set("frame_wire_v3", wire_v3_)
            // E2 preview knobs + live state (read-only introspection).
            .set("preview_compress", preview_compress_)
            .set("preview_quality", (int)preview_quality_)
            .set("preview_degraded", degraded_).dump();
    }
    // Config: opt the pack-in door into the canonical XEX1-v3 wire dump
    // (default off — v1 stays the default wire per the plan's governance). The
    // Record path is unaffected; this flag only picks the pack-door encoder.
    // E2: `preview_compress` (default ON) gates the compressed-preview
    // substitution on the v3 WS-send path; `preview_quality` (1..100) sets the
    // JPEG quality. Turning the knob OFF (or having no imgcodec provider) leaves
    // the raw v3 wire exactly as before.
    bool set_def(const std::string& json) override {
        auto p = xi::Json::parse(json);
        if (!p.valid()) return true;   // tolerant: absent/blank def is a no-op
        std::lock_guard<std::mutex> lk(mu_);
        if (p["frame_wire_v3"].valid()) wire_v3_ = p["frame_wire_v3"].as_bool(wire_v3_);
        if (p["preview_compress"].valid())
            preview_compress_ = p["preview_compress"].as_bool(preview_compress_);
        if (p["preview_quality"].valid()) {
            int q = (int)p["preview_quality"].as_double(preview_quality_);
            preview_quality_ = q < 1 ? 1 : (q > 100 ? 100 : q);
        }
        return true;
    }

private:
    struct Channel {
        uint64_t                          seq  = 0;
        long long                         seen = 0;
        uint64_t                          touched = 0;   // monotonic last-write order (bounded eviction)
        // Latest encoded frame, SHARED between the store (pull) and the in-flight
        // broadcast: store+send are one buffer, no per-frame copy (bench5mp).
        std::shared_ptr<const std::vector<uint8_t>> frame_bytes;
    };

    // Bounded latest-wins store (caller holds mu_): stamp the channel's write
    // order and, when a NEW channel pushes the map over the cap, evict the
    // least-recently-touched OTHER channel — so a producer churning distinct
    // $channel names (or a UI channel set) can't grow channels_ (and its retained
    // MB frames) without bound (doc 28/31 finding F-B). std::map nodes are stable,
    // so erasing a different node keeps the returned reference valid.
    Channel& store_channel_(const std::string& channel) {
        Channel& ch = channels_[channel];
        ch.touched = ++touch_ctr_;
        if (channels_.size() > kMaxChannels) {
            auto victim = channels_.end();
            for (auto it = channels_.begin(); it != channels_.end(); ++it)
                if (it->first != channel &&
                    (victim == channels_.end() || it->second.touched < victim->second.touched))
                    victim = it;
            if (victim != channels_.end()) channels_.erase(victim);
        }
        return ch;
    }

    // --- pack-door encoders (the generic walk; docs/new_gen/08 Wave 2) --------

    // XEX1-v3 RAW: the canonical frame dump via the ONE shared implementation in
    // xex1_pack_dump.hpp — so expose's raw wire frame and record_save's on-disk
    // file are BYTE-IDENTICAL for the same pack (doc 10 gate P3). record_save
    // ALWAYS emits this; expose emits it when preview is off / unavailable /
    // degraded (fail-open to raw).
    std::vector<uint8_t> build_v3_from_pack_(const xi::PackIn& in,
                                              const std::string& channel,
                                              uint64_t seq) const {
        return xi::xex1::encode_pack_v3(in, channel, seq);
    }

    // E2 — the WS-SEND v3 builder. When the imgcodec capability is live and the
    // preview knob is on, each IMAGE entry carries a full-resolution compressed
    // `preview` beside its (now-empty) raw px (xex1_wire_preview.hpp). This is
    // the ONLY place the substitution happens; record_save's shared raw dump is
    // never touched, so the record->replay byte identity is preserved.
    //
    // Availability + degraded mode (contract fact 3): the imgcodec provider ships
    // on_fault:"refuse", so ONE hard fault quarantines it and every later cap
    // call returns -3 forever. So a codec-wide failure flips this instance into a
    // PERSISTENT degraded state (raw + one status line + one log per transition)
    // and stops calling the cap every frame; it re-probes only occasionally
    // (throttled) via the cheap available() gate + a spaced retry. A per-image
    // contract $fault (e.g. a wrong-channel image) is NOT codec-wide: that image
    // alone falls to raw, the codec stays healthy.
    std::vector<uint8_t> build_wire_v3_from_pack_(const xi::PackIn& in,
                                                  const std::string& channel,
                                                  uint64_t seq) {
        bool try_preview;
        int  quality;
        const xi_cap_v1* cap;
        {
            std::lock_guard<std::mutex> lk(mu_);
            // Re-resolve tolerant: a host that gained the cap plane after our
            // construction still gets picked up (cheap, process-stable pointer).
            if (!cap_ && host() && host()->get_interface)
                cap_ = static_cast<const xi_cap_v1*>(host()->get_interface("xi.cap", 1));
            cap     = cap_;
            quality = preview_quality_;

            const bool avail =
                preview_compress_ && cap && cap->available("xi.jpeg.encode");
            if (!preview_compress_) {
                try_preview = false;                       // knob off -> raw
            } else if (!avail) {
                // No provider registered -> persistent raw (the fallback leg).
                set_degraded_locked_(true, "no xi.jpeg.encode provider");
                try_preview = false;
            } else if (degraded_) {
                // Codec registered but we're degraded: retry only every N frames
                // (no per-frame fault storm against a quarantined provider).
                try_preview = (++reprobe_ctr_ >= kReprobeEvery);
                if (try_preview) reprobe_ctr_ = 0;
            } else {
                try_preview = true;                        // healthy
            }
        }

        if (!try_preview)
            return build_v3_from_pack_(in, channel, seq);  // shared raw dump

        // The host xi.pack@1 builder for the encode-request packs (cached).
        const xi_pack_v1* pk = pack_iface();
        bool codec_down = false, raw_fallback = false;
        std::vector<uint8_t> frame = xi::xex1::encode_pack_v3_wire(
            in, channel, seq,
            [pk, cap, quality](const uint8_t* px, int w, int h, int c, int& q,
                               std::vector<uint8_t>& jpeg) {
                return encode_one_(pk, cap, quality, px, w, h, c, q, jpeg);
            },
            &codec_down, &raw_fallback);

        {
            std::lock_guard<std::mutex> lk(mu_);
            if (codec_down)      set_degraded_locked_(true,  "codec faulted");
            else if (degraded_)  set_degraded_locked_(false, "codec recovered");
        }
        (void)raw_fallback;   // per-image contract faults are benign (raw leg)
        return frame;
    }

    // Flip degraded state; emit exactly ONE status line + ONE stderr log per
    // transition (never per frame). Caller holds mu_.
    void set_degraded_locked_(bool degraded, const char* reason) {
        if (degraded == degraded_) return;
        degraded_ = degraded;
        reprobe_ctr_ = 0;
        if (degraded) {
            status(std::string("expose: jpeg preview OFF (raw fallback) - ") + reason);
            std::fprintf(stderr,
                "[expose:%s] preview degraded -> raw (%s)\n", name().c_str(), reason);
        } else {
            status("expose: jpeg preview ON");
            std::fprintf(stderr,
                "[expose:%s] preview recovered (%s)\n", name().c_str(), reason);
        }
    }

    // Encode ONE image through xi.jpeg.encode. Returns the fail-open verdict the
    // wire walk acts on. Triggers a RAW fallback on ALL THREE documented signals
    // (contract fact 2): negative funnel rc (-> CodecDown, a codec-wide signal),
    // a `$fault` in the (rc==0) result pack, or a zero-length jpeg bin.
    static xi::xex1::PreviewOutcome encode_one_(
            const xi_pack_v1* pk, const xi_cap_v1* cap, int quality,
            const uint8_t* px, int w, int h, int c,
            int& q_out, std::vector<uint8_t>& jpeg_out) {
        using xi::xex1::PreviewOutcome;
        if (!pk || !cap) return PreviewOutcome::CodecDown;
        q_out = quality;
        xi_pack_builder b = pk->builder_new();
        pk->builder_add_image(b, "image", w, h, c, px);
        pk->builder_add_i64(b, "quality", (int64_t)quality);
        pk->builder_add_i64(b, "$v", 1);
        xi_pack_handle req = pk->builder_seal(b);
        xi_pack_handle rsp = XI_PACK_NULL;
        const int32_t rc = cap->call("xi.jpeg.encode", req, &rsp);
        pk->release(req);
        if (rc < 0) {                       // -1/-2/-3/-4/-5: codec-wide down
            if (rsp != XI_PACK_NULL) pk->release(rsp);
            return PreviewOutcome::CodecDown;
        }
        if (rsp == XI_PACK_NULL)            // rc 0 but no answer -> bad input
            return PreviewOutcome::RawFallback;
        const char* fp = nullptr; int32_t fn = 0;
        const bool faulted = pk->get_str(rsp, "$fault", &fp, &fn) && fp;   // contract fault
        const void* jp = nullptr; int32_t jn = 0;
        const bool has_jpeg = pk->get_bin(rsp, "jpeg", &jp, &jn) && jp && jn > 0;
        if (faulted || !has_jpeg) {
            pk->release(rsp);
            return PreviewOutcome::RawFallback;
        }
        jpeg_out.assign(static_cast<const uint8_t*>(jp),
                        static_cast<const uint8_t*>(jp) + jn);
        pk->release(rsp);
        return PreviewOutcome::Compressed;
    }

    // XEX1-v1 from a pack: the legacy display shape (same bytes existing clients
    // decode). Scalar/str entries collect into the json values object; image
    // entries get the JPEG preview treatment (host cache). bin/mp entries have no
    // v1 (display) representation and are v3-only — dropped here.
    std::vector<uint8_t> build_v1_from_pack_(const xi::PackIn& in,
                                              const std::string& channel,
                                              uint64_t seq) const {
        auto vals = xi::Json::object();
        std::vector<xi::xex1::EncImage> images;
        const int n = in.count();
        for (int i = 0; i < n; ++i) {
            auto keyv = in.key_at(i);
            if (!keyv) continue;
            std::string key(*keyv);
            if (xi::pack_contract::is_lifted(key)) continue;  // $channel/$seq ride the frame header
            switch (in.tag_at(i)) {
                case XI_PACK_TAG_I64:
                    vals.set(key.c_str(), (int64_t)in.i64_or(key.c_str(), 0)); break;
                case XI_PACK_TAG_F64:
                    vals.set(key.c_str(), in.f64(key.c_str()).value_or(0.0)); break;
                case XI_PACK_TAG_BOOL:
                    vals.set(key.c_str(), in.boolean(key.c_str()).value_or(false)); break;
                case XI_PACK_TAG_STR:
                    vals.set(key.c_str(), std::string(in.str(key.c_str()).value_or(""))); break;
                case XI_PACK_TAG_BLOB: {
                    // xi/image blobs (spec 30) get the legacy v1 JPEG treatment;
                    // in.image() parses an xi/image blob via the @1 adapter and
                    // returns nullopt for any other blob type (no v1 display form).
                    auto im = in.image(key.c_str());
                    if (!im || !im->pixels) break;
                    std::vector<uint8_t> jpeg = compress_px_(
                        static_cast<const uint8_t*>(im->pixels), im->width, im->height, im->channels);
                    if (!jpeg.empty()) images.push_back({key, std::move(jpeg)});
                    break;
                }
                default: break;  // non-image blobs / bin / mp: no v1 display form
            }
        }
        return xi::xex1::encode_frame(channel, seq, vals.dump(), images);
    }

    // JPEG-encode via the host cache, through the SDK xi::Plugin::compress()
    // wrapper: identical images are encoded once globally, and we don't link a
    // codec ourselves. compress() resolves the frozen xi.preview@1 interface
    // (ABI v10 capability segregation) once and caches it, falling back to the
    // legacy host->compress_image field on a pre-v10 host — same host encoder,
    // same bytes, same -needed/0 return convention.
    // JPEG-through-host-cache path, from raw pixel bytes (the pack-door
    // walk holds a borrowed pool span, not an xi::Image).
    std::vector<uint8_t> compress_px_(const uint8_t* px, int w, int h, int c) const {
        if (!px || w <= 0 || h <= 0 || c <= 0) return {};
        std::vector<uint8_t> jpeg(64 * 1024);
        int n = compress(px, w, h, c, 85, jpeg.data(), (int)jpeg.size());
        if (n < 0) {  // buffer too small — resize to needed and retry
            jpeg.resize((size_t)(-n));
            n = compress(px, w, h, c, 85, jpeg.data(), (int)jpeg.size());
        }
        if (n <= 0) return {};
        jpeg.resize((size_t)n);
        return jpeg;
    }

    mutable std::mutex              mu_;
    std::map<std::string, Channel>  channels_;
    uint64_t                        touch_ctr_ = 0;      // monotonic write order for bounded eviction
    static constexpr size_t         kMaxChannels = 256;  // cap on retained channels (F-B)
    std::set<std::string>           subscribed_;    // channels with >= 1 owner (hot-path lookup)
    // The subscription generation lives in the never-freed gate word (scripts
    // read it lock-free, xi_expose_gate.hpp). Bumped AFTER subscribed_ changed
    // (caller holds mu_). A null word (process heap exhausted) keeps 0.
    xi::ExposeGateWord*             gate_ = nullptr;
    int64_t                         queries_ = 0;         // "subscribed" queries answered
    int64_t                         gate_handouts_ = 0;   // "gate" replies
    void     bump_gen_() { if (gate_) gate_->gen.fetch_add(1, std::memory_order_release); }
    uint64_t gen_() const { return gate_ ? gate_->gen.load(std::memory_order_acquire) : 0; }
    // channel -> {(conn, owner)}: the ref-count behind subscribed_ (see the subscribe
    // exchange). conn 0 = a caller with no WS connection (script-side / headless);
    // owner "" = anonymous viewer on that connection.
    using Owner = std::pair<uint64_t, std::string>;
    std::map<std::string, std::set<Owner>> owners_;
    // The connection that sent an exchange: the host-stamped "$conn" (0 when absent).
    static uint64_t conn_of_(const xi::Json& p) { return (uint64_t)p["$conn"].as_double(0); }

    // Who a frame for `channel` goes to (caller holds mu_): the connections that
    // subscribed it. `broadcast` when some owner has no connection (a script-side
    // subscriber — it cannot be addressed, so send to all and let the client filter,
    // exactly the pre-seat behaviour).
    struct Targets { std::vector<uint64_t> conns; bool broadcast = false; };
    Targets targets_locked_(const std::string& channel) const {
        Targets t;
        auto it = owners_.find(channel);
        if (it == owners_.end()) return t;
        for (auto& o : it->second) {
            if (o.first == 0) { t.broadcast = true; continue; }
            if (t.conns.empty() || t.conns.back() != o.first)   // set is ordered by conn
                t.conns.push_back(o.first);
        }
        return t;
    }
    void emit_to_(const Targets& t, std::shared_ptr<const std::vector<uint8_t>> frame) const {
        if (t.broadcast)            emit_binary_owned(std::move(frame));
        else if (!t.conns.empty())  emit_binary_owned_to(std::move(frame), t.conns);
    }
    // A channel lost its last owner: leave the subscribed set, drop its controls,
    // and EVICT a show channel's retained frame (D6: nobody watches that step).
    void unsub_channel_(const std::string& name) {
        if (subscribed_.erase(name)) bump_gen_();
        controls_.erase(name);
        if (is_show_channel(name)) channels_.erase(name);
    }
    // Upstream CONTROL relay (doc 37): channel -> {key -> value}, the browser's
    // latest control state for that channel, handed back verbatim in the
    // xi.ui.sink probe reply so the PRODUCER can react (crop to a viewport, change
    // a histogram's bins, …). Byte-blind: expose never interprets a key or value.
    //
    // GENERIC on purpose. This started as a hard-coded `viewport` field, which
    // meant every new pluginlet wanting upstream control had to edit expose —
    // breaking doc 37's additive invariant. Now `viewport` is just one key like
    // any other, so a new plet needs NO change here (see additive invariant).
    // Bounded by subscribed_ (stored only while subscribed; erased on unsubscribe).
    // Stored PER CONNECTION (a viewer's viewport is its own), each value stamped so the
    // probe reply can hand the producer the newest across connections (merged_controls_locked_).
    struct Ctl { uint64_t stamp = 0; std::string value; };
    std::map<std::string, std::map<uint64_t, std::map<std::string, Ctl>>> controls_;
    uint64_t ctl_stamp_ = 0;
    // The channel's controls as the PRODUCER sees them (caller holds mu_). Two viewers
    // can disagree, so the merge is explicit:
    //  * "viewport" ("x,y,w,h"): the UNION BOUNDING BOX of every subscribing connection's
    //    viewport — the producer must ship enough pixels for all of them. If ANY
    //    subscriber has no (valid, w/h > 0) viewport — it wants the full frame, or it is
    //    an addressless script-side subscriber that gets a broadcast — the key is
    //    omitted (full frame). A frame is one buffer sent to all subscribers, so each
    //    viewer crops client-side from the union.
    //  * every other key: the most recently set value across the live connections
    //    (byte-blind: expose does not know what the key means).
    std::map<std::string, std::string> merged_controls_locked_(const std::string& channel) const {
        std::map<std::string, std::string> out;
        auto it = controls_.find(channel);
        if (it != controls_.end()) {
            std::map<std::string, uint64_t> newest;
            for (auto& [conn, kv] : it->second)
                for (auto& [k, c] : kv)
                    if (k != "viewport" && c.stamp > newest[k]) { newest[k] = c.stamp; out[k] = c.value; }
        }
        // viewport union over the channel's subscribing connections
        auto ow = owners_.find(channel);
        if (ow == owners_.end() || ow->second.empty()) return out;
        long x0 = 0, y0 = 0, x1 = 0, y1 = 0; bool all = true, first = true;
        uint64_t prev_conn = ~0ull;
        for (auto& o : ow->second) {
            if (o.first == prev_conn) continue;            // set is ordered by conn
            prev_conn = o.first;
            long x, y, w, h; bool ok = false;
            if (it != controls_.end()) {
                auto c = it->second.find(o.first);
                if (c != it->second.end()) {
                    auto v = c->second.find("viewport");
                    ok = v != c->second.end() &&
                         std::sscanf(v->second.value.c_str(), "%ld,%ld,%ld,%ld", &x, &y, &w, &h) == 4 &&
                         w > 0 && h > 0;
                }
            }
            if (!ok) { all = false; break; }
            if (first) { x0 = x; y0 = y; x1 = x + w; y1 = y + h; first = false; }
            else { x0 = std::min(x0, x); y0 = std::min(y0, y); x1 = std::max(x1, x + w); y1 = std::max(y1, y + h); }
        }
        if (all && !first) {
            char csv[96];
            std::snprintf(csv, sizeof(csv), "%ld,%ld,%ld,%ld", x0, y0, x1 - x0, y1 - y0);
            out["viewport"] = csv;
        }
        return out;
    }
    bool                            wire_v3_ = true;    // v12 default: XEX1-v3 (v1 opt-out for one release)

    // --- xi.ui.sink@1 provider (spec 31): the egress -> transport ingestion ---
    // A data-plane plugin may ALSO provide a cap (cap-plane-consistent). This
    // makes expose a byte-BLIND store-and-broadcast for the live-UI plane: the
    // xi.ui.egress plugin owns ALL policy (encode/dedup/dispatch) and hands us
    // pre-encoded frame bytes we never inspect. One provider per process; a
    // second expose instance just runs as a normal sink (ETAKEN tolerated).
    const xi_cap_provider_v1* provider_ = nullptr;
    bool                      ui_sink_registered_ = false;

    // --- E2 preview state (all guarded by mu_) --------------------------------
    const xi_cap_v1*  cap_ = nullptr;      // xi.jpeg.encode funnel (resolved in ctor)
    bool              preview_compress_ = true;   // knob: substitute compressed preview (default ON)
    int               preview_quality_  = 85;     // JPEG quality for previews
    bool              degraded_ = false;   // persistent raw-fallback mode (codec down/absent)
    int               reprobe_ctr_ = 0;    // throttle for re-probing a degraded codec
    static constexpr int kReprobeEvery = 30;  // frames between degraded re-probes
};

XI_PLUGIN_IMPL(ExposeSink)
// polaris2 wave-2: publish the xi.pack@1 pack-in/pack-out door so the host
// learns expose consumes packs (the generic sink — it walks any sealed pack
// without producer knowledge). The Record process() path is untouched.
XI_PLUGIN_PACK_DOOR(ExposeSink)
