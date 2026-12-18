#pragma once
//
// xi_cabi_adapter.hpp — the primitives for loading and wrapping a SINGLE
// C-ABI plugin: the ABI-version gate (plugin_abi_compatible), the loaded-plugin
// descriptor (PluginInfo: manifest fields + DLL handle + factory pointers), and
// the adapter (CAbiInstanceAdapter) that presents a C-ABI plugin instance as an
// xi::InstanceBase. Extracted from xi_plugin_manager.hpp so the per-plugin
// loading layer is separable from PluginManager (discovery / project lifecycle).
//
// No PluginManager / project-model dependency here — strictly the DLL + instance
// wrapping layer.
//

#include "xi_native_deps.hpp"      // NativeDep (plugin.json "native_deps")
#include "xi_dynlib.hpp"          // HMODULE/LoadLibrary/GetProcAddress/FreeLibrary (win32 or dlopen shim)

#include "xi_abi.h"
#include "xi_assets.hpp"          // $asset references: checked and pinned around set_def/prepare
#include "xi_cap_guard.hpp"       // capability plane: data-plane mark (doc 14 pilot)
#include "xi_fault_policy.hpp"    // OnFault (per-instance post-fault policy, item 14)
#include "xi_health.hpp"        // FaultStreak (P2a)
#include "xi_image_pool.hpp"
#include "xi_instance.hpp"
#include "xi_machine_override.hpp"  // the machine_only keys a rebuilt instance keeps
#include "xi_seh.hpp"           // seh_exception: a plugin's hardware fault, rethrown here
#include "xi_workflow_table.hpp"  // P2b-1 use-trace index
#include "xi_kept_reply.hpp"      // fetch_kept_reply (ABI v13 exchange)

#include <atomic>
#include <condition_variable>
#include <shared_mutex>
#include <stdexcept>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <iterator>
#include <mutex>
#include <optional>
#include <string>
#include <vector>

namespace xi {

// ---- faults caught inside a plugin export (xi_plugin_take_fault, optional) --------
// Ask on the thread of the failed call. Throws what the trampoline caught: a hardware
// fault as seh_exception (so it takes the same road as one that passed through a
// plugin built /EHsc), a C++ exception as std::runtime_error. Returns when the export
// simply returned its failure value, or the plugin is too old to say.
inline void raise_plugin_fault(xi_plugin_take_fault_fn take) {
    if (!take) return;
    uint32_t code = 0;
    char what[240] = {};
    switch (take(&code, what, (int)sizeof(what))) {
    case XI_PLUGIN_FAULT_HARDWARE: throw seh_exception(code);
    case XI_PLUGIN_FAULT_THREW:    throw std::runtime_error(what);
    default: return;
    }
}
// Same as text, for calls whose failure is handled in place ("" = no fault). Restores
// the stack guard page after an overflow.
inline std::string take_plugin_fault_text(xi_plugin_take_fault_fn take) {
    std::string out;
    unsigned int code = 0;
    try { raise_plugin_fault(take); }
    catch (const seh_exception& e) {
        char b[96];
        std::snprintf(b, sizeof(b), "crashed: 0x%08X (%s)", e.code, e.what());
        out = b;
        code = e.code;
    } catch (const std::exception& e) { out = std::string("threw: ") + e.what(); }
    if (code) recover_seh_stack_or_die(code, "plugin call");   // outside the catch: the stack is unwound here
    return out;
}
inline std::string take_plugin_fault_text(HMODULE dll) {
    return take_plugin_fault_text(reinterpret_cast<xi_plugin_take_fault_fn>(GetProcAddress(dll, "xi_plugin_take_fault")));
}

// Plugin ABI compatibility check — the ABI VERSION gate, run at load (caller
// FreeLibrary + skip + record the warning on a false return). Reads
// xi_plugin_abi_version(): a plugin requesting a newer ABI than the host
// provides is refused, as is one OLDER than XI_ABI_MIN_COMPAT (built against a
// pre-layout-break xi_host_api — see the macro in xi_abi.h). A pre-versioning
// plugin (no export) is treated as v1, so it too falls below the floor and is
// refused.
//
// [ABI v12 — THE CUT] The former γ-4 yyjson-LAYOUT gate is GONE: a v12 plugin
// has no yyjson doc path (the Record doc-pointer dispatch was deleted; the data
// plane is the xi.pack@1 door), so there is nothing to gate on. The
// `json_fallback_opt_in` parameter is retained for ABI/call-site stability but
// no longer consulted. A plugin loads iff its ABI version passes min-compat and
// it publishes what it needs (the required-capability handshake below).
inline bool plugin_abi_compatible(HMODULE dll, const std::string& plugin_name,
                                  bool json_fallback_opt_in,
                                  std::string* err_msg = nullptr) {
    (void)json_fallback_opt_in;   // THE CUT: no yyjson-layout gate remains
    using AbiVerFn = int (*)();
    auto fn = reinterpret_cast<AbiVerFn>(GetProcAddress(dll, "xi_plugin_abi_version"));
    int v = fn ? fn() : 1;
    if (v > XI_ABI_VERSION) {
        if (err_msg) *err_msg = "plugin '" + plugin_name + "' requires ABI v"
                              + std::to_string(v) + " but host is v"
                              + std::to_string(XI_ABI_VERSION);
        return false;
    }
    if (v < XI_ABI_MIN_COMPAT) {
        if (err_msg) *err_msg = "plugin '" + plugin_name + "' was built against ABI v"
                              + std::to_string(v) + ", older than the host's minimum v"
                              + std::to_string(XI_ABI_MIN_COMPAT) + " (a breaking "
                                "xi_host_api layout change since then would corrupt "
                                "memory) — rebuild it against the current ABI v"
                              + std::to_string(XI_ABI_VERSION);
        return false;
    }
    return true;
}

// One {iface, min} entry of a plugin.json `requires[]` / `optional[]` array —
// the LV2-style capability handshake (core_fix_plan.md §11 LV2 row / §12 Phase
// 3). `iface` is a capability id resolved through the host's get_interface door
// (e.g. "xi.imaging"); `min` is the lowest interface version the plugin accepts.
// A REQUIRED entry the host can't satisfy (no such id, or only an older version)
// refuses the load with a reason; an OPTIONAL entry never gates — the plugin
// null-checks it at runtime (mirrors LV2_Feature required vs optional).
struct IfaceReq {
    std::string iface;
    uint32_t    min = 1;
};

struct PluginInfo {
    std::string name;
    std::string description;
    std::string dll_name;
    std::string factory_symbol;
    bool        has_ui = false;
    // doc 37: the pluginlets this plugin opts into — plugin.json `"pluginlets": [...]`.
    // ONE declaration, three consumers: the C++ build (CMake xi_wire_pluginlets),
    // the webui build (the xi-pluginlet-ui vite plugin), and the RUNTIME — the host
    // surfaces this list so a UI can auto-mount each plet's half (e.g. the controls
    // plet's $schema panel) without the plugin shipping any bespoke UI.
    std::vector<std::string> pluginlets;
    // `reentrant`: the plugin declares its process()/exchange()/get_def()/
    // set_def() are safe to call CONCURRENTLY on the same instance. When false
    // (the default) the host serializes calls per instance with a mutex, so a
    // parallel dispatch pool (parallelism.dispatch_threads > 1) is safe by
    // default — only plugins that opt in get true per-instance parallelism.
    // See docs/guides/write-a-script.md (parallelism) + docs/guides/write-a-plugin.md.
    bool        reentrant = false;
    // [ABI v12 — THE CUT] Vestigial. Parsed from plugin.json `"json_fallback"`
    // for manifest back-compat, but NO LONGER CONSULTED: the yyjson-layout load
    // gate it opted out of was deleted with the Record doc path (a v12 plugin's
    // data plane is the xi.pack@1 door — no yyjson doc crosses the ABI). Kept as
    // a field so an older manifest carrying the key still parses cleanly.
    bool        json_fallback = false;
    // Build mode (plugin.json `"build"`): `"source"` (default) = the backend
    // compiles the plugin's .cpp with cl.exe in-place (PluginDev flags). `"cmake"`
    // (alias `"prebuilt": true`) = the plugin owns its build (its own CMakeLists
    // for external libs / CUDA); the backend never invokes cl.exe on it and just
    // loads the prebuilt `build/<name>.dll`. `xInsp2: Rebuild Plugins` runs cmake
    // on cmake-mode plugins, then hot-reloads whichever DLLs actually changed.
    // See docs/guides/write-a-plugin.md (External libraries & CUDA).
    bool        prebuilt = false;
    // Ordered output sink (plugin.json `"sink": true` or `"role": "sink"`). A
    // script's xi::use(<this instance>).push(pack) is then NOT run inline during
    // inspect — the host STAGES it and flushes after the inspect inside the emit
    // gate: in FRAME order with one worker or result_order "arrival". Fire-and-
    // forget: the reply is only looked at for a fault. See run_one_inspection / docs/reference/c-abi.md.
    bool        is_sink = false;
    // Multi-client WS seats (docs/reference/ws-protocol.md "Seats"). `readonly_commands`
    // (plugin.json `"readonly_commands": ["list_channels", ...]`) names the exchange
    // `command`s that an OBSERVER seat may send through exchange_instance: commands that
    // change no shared project / instance / inspection state (a command that only edits
    // the caller's own per-connection view state, like expose's subscribe, qualifies).
    // Any other exchange from an observer is refused by the core. `conn_events`
    // (`"conn_events": true`) opts the plugin into the connection-close notice: when a WS
    // connection closes the core sends every live instance of the plugin
    // exchange({"command":"$conn_closed","conn":<id>}) so it can drop per-connection state.
    std::vector<std::string> readonly_commands;
    bool        conn_events = false;
    // plugin.json `"machine_only": ["auto_enable", ...]`: def keys that belong to the
    // deployment. The core ignores them in the project layer (instance.json, recipes),
    // refuses a project-layer set that changes one, and accepts them in the machine layer.
    // The sticky ones (below) are always among them.
    std::vector<std::string> machine_only;
    // plugin.json `"manifest": {"sticky": ["switched_off", ...]}`: def keys whose mark the host
    // keeps for as long as it runs (xi_machine_override.hpp "sticky keys").
    std::vector<std::string> sticky;
    // plugin.json `"manifest": {"runtime": ["count", ...]}`: what get_def() says about the running
    // object (a counter, a position), not configuration. Never a sign that a def was not taken.
    std::vector<std::string> runtime;
    // Informational lib-plugin marker (plugin.json `"lib": true`, doc 14): a
    // capability provider with NO data plane — never wired as a pipeline input/
    // output. Parsed for documentation + as a sanity signal; the autoload gate
    // below is the operative flag.
    bool        is_lib = false;
    // V3 machine-level autoload (plugin.json `"autoload": true`, doc 14/19 V3).
    // A `lib` capability provider marked autoload is instantiated ONCE at service
    // boot under a stable MACHINE owner (PluginManager::machine_instances_), so
    // its capabilities are registered WITHOUT any project declaring a per-instance
    // (E1 second cause, doc 06 §6). Machine-scoped: it persists across project
    // open/close. A project instance of the same plugin still takes precedence —
    // it evicts the machine provider before its own factory runs (no double-
    // register), and the machine provider is reinstated when the project provider
    // goes away. Only meaningful together with `lib` (a data-plane plugin has no
    // capabilities to autoload).
    bool        autoload = false;
    std::string folder_path;   // absolute path to plugin folder
    std::string ui_path;       // absolute path to ui/ folder (if has_ui)
    HMODULE     handle = nullptr;
    // On-disk write-time of the DLL we loaded — the change-gate for
    // reload_changed: a rebuild only hot-swaps when a source is newer than this.
    uint64_t    loaded_dll_mtime = 0;

    // Optional. If `plugin.json` has a top-level `manifest` object, its
    // raw JSON text lands here. The backend doesn't validate or reshape
    // it — clients (AI agents, doc tools) parse the content themselves.
    // Convention (free-form): `params` / `inputs` / `outputs` / `exchange`
    // arrays describing what the plugin tunes, consumes, produces, and
    // accepts via exchange_instance. See docs/reference/c-abi.md.
    std::string manifest_json;
    // Optional plugin.json fields, serialized once for all metadata replies.
    struct Declarations {
        std::string json_fields;
        std::vector<std::string> provided_caps, required_caps;
        bool has_contributes = false;
        // Load-time diagnostics only: the shared native DLLs the plugin expects,
        // and the top-level keys the host does not know (each with its hint).
        std::vector<NativeDep> native_deps;
        std::vector<std::string> unknown_keys;
        std::vector<std::string> retired_keys;   // kRetiredManifestKeys present (v13 warns)
    } declarations;

    // LV2-style capability handshake (core_fix_plan.md §11/§12 Phase 3). Parsed
    // from plugin.json's optional `"requires":[{"iface","min"}]` (gated at load)
    // and `"optional":[...]` (NOT gated — runtime null-check). Empty for the vast
    // majority of plugins, which depend only on the always-present legacy surface.
    std::vector<IfaceReq> required_ifaces;
    std::vector<IfaceReq> optional_ifaces;

    // Post-fault policy DEFAULT (plugin.json `"on_fault"`: "reuse" | "reinit" |
    // "refuse"). item 14 — what happens to an instance whose process() faults and
    // is caught. `reuse` (the default) keeps today's behavior. A per-instance
    // instance.json `"on_fault"` overrides this. See xi_fault_policy.hpp.
    OnFault default_on_fault = OnFault::Reuse;

    // New C ABI factory: void* (host_api, name)
    using CFactoryFn = void* (*)(const xi_host_api* host, const char* name);
    CFactoryFn c_factory = nullptr;
};

// Does the host publish capability `id` at some version >= `min` through its
// get_interface door? The door answers an EXACT (id, version); a published
// (id, vN) is frozen forever and additive, so a bounded upward probe from `min`
// honours the LV2 ">= min" semantics (and tolerates an interface that was born
// above the requested min). No host / no door → not published (refuse).
inline bool host_publishes_iface(const xi_host_api* host,
                                 const std::string& id, uint32_t min) {
    if (!host || !host->get_interface || id.empty()) return false;
    // 256-wide window: trivial at load time, bounded, and far beyond any
    // plausible live interface-version count.
    for (uint32_t v = min; v < min + 256u; ++v)
        if (host->get_interface(id.c_str(), v) != nullptr) return true;
    return false;
}

// LV2-style required/optional capability handshake, run at load right after the
// ABI gate (core_fix_plan.md §11 LV2 row / §12 Phase 3). Every REQUIRED
// {iface,min} must be published by the host's get_interface door at a version
// >= min; a missing or too-old required interface is a CLEAN REFUSE with a
// reason, surfaced through the same err_msg channel as plugin_abi_compatible (so
// the loader's existing refuse-with-reason path carries it). OPTIONAL interfaces
// are NEVER gated here — the plugin null-checks them at runtime via
// get_interface. Returns true (load) when every required capability is present.
inline bool plugin_caps_compatible(const PluginInfo& pi, const xi_host_api* host,
                                   const std::string& plugin_name,
                                   std::string* err_msg = nullptr) {
    for (const auto& r : pi.required_ifaces) {
        if (!host_publishes_iface(host, r.iface, r.min)) {
            if (err_msg) *err_msg =
                "plugin '" + plugin_name + "' requires capability '" + r.iface
                + "@" + std::to_string(r.min) + "' but the host does not publish it "
                  "(missing capability, or only an older version than requested) — "
                  "rebuild against a host that provides '" + r.iface + "@"
                + std::to_string(r.min) + "', or drop it from the plugin.json "
                  "\"requires\" list if the capability is in fact optional";
            return false;
        }
    }
    return true;
}

// ===========================================================================
// G3.2 — debug-build lifecycle×thread contract enforcement (core_fix_plan-2026-07
// §18 G3.2). The G3.1 contract (docs/guides/write-a-plugin.md § "Plugin lifecycle
// & threading contract") is machine-checked here, but ONLY in Debug: the whole
// apparatus lives behind `#ifndef NDEBUG` and compiles to nothing in Release.
//
// What is *actually* illegal (and not otherwise prevented) is narrow. The
// `CallScope` admission gate already SERIALIZES cross-thread config-vs-process on
// a non-reentrant instance — a `set_def` arriving on the control thread while a
// dispatch worker runs `process` simply BLOCKS; it is legal and safe (proven by
// tests/test_set_def_race.cpp). The one transition the gate cannot make safe is a
// SAME-THREAD re-entry into a non-reentrant instance's gated export — e.g. a
// plugin's `process()` body re-entering the host to call `set_def()` / `commit()`
// / `process()` on its OWN instance. `CallScope` (cap=1) would then wait on a slot
// this very thread holds → a silent DEADLOCK. This guard converts that hang into a
// loud, catchable contract violation. It is exactly the plan's two named cases:
//   • "set_def() during process() on a non-reentrant instance" — process→set_def
//   • "process() before commit() (out-of-order lifecycle)"     — process→commit /
//     process→process re-entry, an out-of-order nested lifecycle call.
// A `reentrant=true` instance lifts the gate and owns its locking, so re-entry is
// NOT flagged there.
#ifndef NDEBUG
// Swappable violation sink. Default aborts (like assert); tests install a recorder
// so an illegal transition can be verified without killing the process.
using LifecycleViolationFn = void (*)(const char* what, const char* detail);
inline LifecycleViolationFn& lifecycle_violation_handler() {
    static LifecycleViolationFn fn = nullptr;   // null → default abort
    return fn;
}
inline void raise_lifecycle_violation(const char* what, const char* detail) {
    if (LifecycleViolationFn h = lifecycle_violation_handler()) { h(what, detail); return; }
    std::fprintf(stderr,
        "[xinsp2] FATAL: plugin lifecycle contract violation: %s (%s)\n"
        "  a non-reentrant instance was re-entered on the same thread; see "
        "docs/guides/write-a-plugin.md \"Plugin lifecycle & threading contract\"\n",
        what, detail);
    std::abort();
}
#endif // NDEBUG

// Run `fn`, log any fault or throw of the plugin, report false then (defined below).
template <class Fn> bool quiet_plugin_call(const InstanceBase& inst, const char* what, Fn&& fn);

// Adapter: wraps a C ABI plugin instance as an InstanceBase
class CAbiInstanceAdapter : public InstanceBase {
public:
    CAbiInstanceAdapter(std::string name, std::string plugin_name,
                        HMODULE dll, void* inst, bool reentrant = false,
                        int max_concurrency = 0, bool is_sink = false)
        : module_(dll, dll ? reinterpret_cast<const void*>(GetProcAddress(dll, "xi_plugin_destroy")) : nullptr),
          name_(std::move(name)), plugin_name_(std::move(plugin_name)),
          dll_(dll), inst_(inst), reentrant_(reentrant), is_sink_(is_sink),
          owner_id_(ImagePool::alloc_owner_id()),
          trace_idx_(xi::wf::TraceIndex::instance().index_of(name_)) {
        max_concurrency_ = (max_concurrency > 0 ? max_concurrency : 0);
        // Resolve function pointers
        exchange_fn_ = reinterpret_cast<xi_plugin_exchange_fn>(GetProcAddress(dll_, "xi_plugin_exchange"));
        get_def_fn_  = reinterpret_cast<xi_plugin_get_def_fn>(GetProcAddress(dll_, "xi_plugin_get_def"));
        set_def_fn_  = reinterpret_cast<xi_plugin_set_def_fn>(GetProcAddress(dll_, "xi_plugin_set_def"));
        destroy_fn_  = reinterpret_cast<xi_plugin_destroy_fn>(GetProcAddress(dll_, "xi_plugin_destroy"));
        // ABI v7 (optional — present only if the plugin opted in with
        // XI_PLUGIN_STAGED). Their presence IS the opt-in signal: a plugin that
        // exports prepare promises it touches only its staging slot, so we may
        // call it ungated (concurrent with process). Absent → gated set_def / no-op.
        prepare_fn_  = reinterpret_cast<xi_plugin_prepare_fn>(GetProcAddress(dll_, "xi_plugin_prepare"));
        commit_fn_   = reinterpret_cast<xi_plugin_commit_fn>(GetProcAddress(dll_, "xi_plugin_commit"));
        take_fault_fn_ = reinterpret_cast<xi_plugin_take_fault_fn>(GetProcAddress(dll_, "xi_plugin_take_fault"));
        // prepare/commit are a CONTRACT PAIR — XI_PLUGIN_STAGED exports both, and the
        // staged path is only coherent when both are present: prepare() stages into the
        // background slot and commit() swaps it live. A plugin that exports exactly ONE
        // tears its config either way: commit-only → prepare falls to the gated
        // InstanceBase::prepare (immediate-live), then commit() swaps a never-prepared
        // staging slot over live (torn/reverted config, yet commit_group still ok:true);
        // prepare-only → commit() no-ops, so staged config silently never goes live.
        // Fail loud AND make it safe: null BOTH so the instance degrades to the coherent
        // gated InstanceBase::prepare(=set_def)/commit(=no-op) path — an immediate-live
        // swap with no torn double-slot — instead of the half-wired staged path.
        if ((prepare_fn_ != nullptr) != (commit_fn_ != nullptr)) {
            static std::atomic<bool> warned{false};
            if (!warned.exchange(true)) {
                std::fprintf(stderr,
                    "[xinsp2] plugin '%s' exports only %s of the xi_plugin_prepare/"
                    "xi_plugin_commit pair — CONTRACT VIOLATION; disabling the staged "
                    "config path for it (falling back to the gated set_def path). "
                    "Export BOTH (XI_PLUGIN_STAGED) or NEITHER.\n",
                    plugin_name_.c_str(),
                    prepare_fn_ ? "xi_plugin_prepare" : "xi_plugin_commit");
            }
            prepare_fn_ = nullptr;
            commit_fn_  = nullptr;
        }
        // polaris2 wave-2 (synthesis §3 pure-door dry run): the plugin's OWN
        // capability door — the symmetric mirror of host->get_interface, resolved
        // via GetProcAddress like prepare/commit (ABI-additive). Probe it once for
        // the pack process capability. A plugin that answers xi.pack@1 speaks
        // pack-in/pack-out; NULL = it publishes no data-plane door.
        plugin_get_iface_fn_ = reinterpret_cast<xi_plugin_get_interface_fn>(
            GetProcAddress(dll_, "xi_plugin_get_interface"));
        if (plugin_get_iface_fn_)
            frame_proc_ = static_cast<const xi_pack_proc_v1*>(
                plugin_get_iface_fn_("xi.pack", 1));
    }

    ~CAbiInstanceAdapter() override {
        xi::wf::TraceIndex::instance().release(trace_idx_);   // P2b-1: drop this holder of the name's index
        // xi.control@1 / xi.events@1: no host callback may run in (or reach) the
        // plugin object from here on. A callback wedged past the bound is still
        // executing in it: leak the object and pin the DLL rather than unmap
        // running code.
        if (!ImagePool::close_client(owner_id_)) {
            std::fprintf(stderr,
                "[xinsp2] ERROR: '%s' destroyed while one of its host callbacks is wedged; "
                "leaking the instance and keeping the '%s' DLL loaded\n",
                name_.c_str(), plugin_name_.c_str());
            module_.leak();   // what it opened through xi.asset@1 stays pinned: it may still read it
            for (auto* h : {&live_assets_, &staged_assets_}) new assets::Hold(std::move(*h));
            ImagePool::forget_health_token(owner_id_);
            ImagePool::sweep_caps_for(owner_id_);
            return;
        }
        if (destroy_fn_ && inst_) {
            // OwnerGuard so the plugin dtor's own releases (image handles AND
            // pack refs — cache-style retaining plugins release their ring
            // here) are attributed to this instance, exactly like every other
            // entry point. The sweeps below then reclaim only what the plugin
            // genuinely forgot.
            ImagePool::OwnerGuard g(owner_id_);
            destroy_fn_(inst_);
            if (auto why = take_plugin_fault_text(take_fault_fn_); !why.empty())
                std::fprintf(stderr, "[xinsp2] '%s' destructor %s\n", name_.c_str(), why.c_str());
        }
        // Capability-plane sweep (doc 14 pilot; slot bridge — null until
        // install_cap_plane): drop any capability registrations this instance
        // still provides, so a lib plugin that forgot to unregister on destroy
        // can never leave a dangling handler/self in the registry. Runs AFTER
        // destroy_fn_ (a well-behaved plugin's own unregister has already
        // emptied its bucket). Safe during static destruction: the cap
        // registry singleton is intentionally leaked (xi_cap_abi.hpp).
        // xi.health@1: this instance's token goes stale (after destroy_fn_, so a
        // plugin thread joined there cannot re-bind it).
        ImagePool::forget_health_token(owner_id_);
        assets::Plane::instance().forget(owner_id_);
        int cswept = ImagePool::sweep_caps_for(owner_id_);
        if (cswept > 0) {
            std::fprintf(stderr,
                "[xinsp2] '%s' destroyed; swept %d leaked capability registration(s)\n",
                name_.c_str(), cswept);
        }
        // Sweep any image handles the plugin allocated and forgot to
        // release. Without this, plugin crashes / careless authors leak
        // ImagePool entries forever. Safe even when this adapter is destroyed
        // during STATIC destruction (a never-closed project reaching
        // ~PluginManager): the ImagePool singleton is intentionally leaked, so
        // it is always alive here. Note this means the pack sweep below also
        // ALWAYS runs — a caller-owned pack a plugin produced is protected by
        // the ownership handoff (run_pack_door / the cap funnel retag its
        // output ref untagged), so the sweep reclaims only genuine leaks.
        int swept = ImagePool::instance().release_all_for(owner_id_);
        if (swept > 0) {
            std::fprintf(stderr,
                "[xinsp2] '%s' destroyed; swept %d leaked image handle(s)\n",
                name_.c_str(), swept);
        }
        // Pack-plane analogue (via the slot bridge — null until the pack ABI is
        // installed): reclaim sealed-pack refs this instance retained and forgot
        // to release, so a careless pack-retaining plugin can't silently leak
        // packs in the registry until static teardown.
        int fswept = ImagePool::sweep_packs_for(owner_id_);
        if (fswept > 0) {
            std::fprintf(stderr,
                "[xinsp2] '%s' destroyed; swept %d leaked pack ref(s)\n",
                name_.c_str(), fswept);
        }
    }

    ImagePoolOwnerId owner_id() const { return owner_id_; }
    HMODULE module() const { return dll_; }   // the plugin DLL this object runs
    // Replace the auto-allocated id with one the caller pre-allocated
    // (used by open_project / create_instance to tag handles the
    // plugin's ctor allocates BEFORE the adapter exists). The
    // sweep-on-destroy still sees the right bucket either way.
    // Adopting also binds the id as this instance's xi.health@1 token (cold
    // path, once per adapter; the dtor forgets it).
    void adopt_owner_id(ImagePoolOwnerId id) {
        if (owner_id_ != id) ImagePool::forget_health_token(owner_id_);
        owner_id_ = id;
        assets::Plane::instance().bind(id);          // xi.asset@1
        ImagePool::bind_health_token(id, name_.c_str());
        ImagePool::bind_client(id, name_.c_str());   // xi.control@1 / xi.events@1
    }

    const std::string& name() const override { return name_; }
    const std::string& plugin_name() const override { return plugin_name_; }

    // get_def() for a caller that must tell "no def" from "the def could not be read":
    // a get_def() that fails makes the export return 0 bytes, never a JSON text. Throws
    // when the plugin recorded the fault (xi_plugin_take_fault); nullopt is a plugin built
    // with older headers.
    std::optional<std::string> read_def() const {
        if (!get_def_fn_ || !inst_) return "{}";
        auto d = get_def_raw_();
        if (d.empty()) return std::nullopt;
        return d;
    }

    // OwnerGuard wraps every plugin entry-point call so any image
    // handles the plugin allocates via host_api->image_create get
    // tagged with this instance's owner_id. The destructor's
    // release_all_for then knows what to sweep.
    std::string get_def() const override { return read_def().value_or("{}"); }
    std::string get_def_raw_() const {
#ifndef NDEBUG
        LcGate lc(this, "get_def"); if (!lc.ok()) return "{}";
#endif
        ImagePool::OwnerGuard g(owner_id_);
        CallScope cs(this);
        return get_def_call_();
    }
    std::string get_def_call_() const {   // the caller holds the CallScope
        return refused_.load(std::memory_order_acquire) ? refused_def() : get_def_text_();
    }
    std::string get_def_text_() const {
        std::vector<char> buf(4096);
        int n = get_def_fn_(inst_, buf.data(), (int)buf.size());
        // ABI: callee returns -(exact content size). Alloc n+1: content + the trailing NUL the export writes.
        if (n < 0) { buf.resize((size_t)(-(int64_t)n) + 1); n = get_def_fn_(inst_, buf.data(), (int)buf.size()); }
        if (n <= 0) raise_plugin_fault(take_fault_fn_);
        return (n > 0) ? std::string(buf.data(), (size_t)n) : std::string();
    }

    bool set_def(const std::string& def) override {
        if (!set_def_fn_ || !inst_) return false;
#ifndef NDEBUG
        LcGate lc(this, "set_def"); if (!lc.ok()) return false;
#endif
        const std::string j = over_refused_(def);
        assets::Hold hold;
        if (!hold_assets_(j, hold)) return false;
        ImagePool::OwnerGuard g(owner_id_);
        CallScope cs(this);
        def_rev_.fetch_add(1, std::memory_order_acq_rel);   // a def staged before is obsolete
        if (set_def_fn_(inst_, j.c_str()) == 0) return confirm_(j, hold, /*told=*/true);
        raise_plugin_fault(take_fault_fn_);
        return false;
    }

    // ---- assets a def names (xi_assets.hpp) ----------------------------------
    // Why the last set_def()/prepare() did not reach the plugin ("" = it did, or it was
    // refused by the plugin itself): an `$asset` reference without its bytes. The plugin
    // keeps the def it has.
    std::string asset_error() const { std::lock_guard<std::mutex> lk(def_mu_); return asset_error_; }
    // Why the def that the plugin reports is not the committed one ("" = it is): the plugin took
    // it, and it names an asset whose bytes cannot be kept, or the readback shows the plugin's
    // defaults. A recovery goes back to the def before it.
    std::string unconfirmed() const { std::lock_guard<std::mutex> lk(def_mu_); return unconfirmed_; }
    // For the control thread, which tells health: true once after it changed.
    bool take_unconfirmed_news() { return unconfirmed_news_.exchange(false, std::memory_order_acq_rel); }
    std::string unconfirmed_told;   // control thread only: what health was told

    // The def of a NEW object could not be applied: an asset of it is not there, or the plugin
    // did not take it. It must not run with the plugin's defaults: it is quarantined, and
    // get_def() keeps saying that def (so a save does not replace it) until one is accepted.
    void refuse_until_set(const std::string& def, const std::string& why) {
        { std::lock_guard<std::mutex> lk(def_mu_); refused_def_ = def; refused_why_ = why; }
        refused_.store(true, std::memory_order_release);
        quarantined_.store(true, std::memory_order_release);
    }
    // A def that comes in meanwhile may be a part of one: it goes on top of the configured def.
    bool refused() const { return refused_.load(std::memory_order_acquire); }
    std::string refused_why() const { std::lock_guard<std::mutex> lk(def_mu_); return refused() ? refused_why_ : std::string(); }

    std::string exchange(const std::string& cmd_json) override { return exchange_(cmd_json, nullptr); }
    // The def right before and after one exchange, read while nothing else can enter the
    // instance: no reinit fits between the command and the snapshot. A changed def is the
    // one a later reinit restores. nullopt = get_def() failed.
    struct DefSpan { std::optional<std::string> before, after; };
    std::string exchange(const std::string& cmd_json, DefSpan& span) { return exchange_(cmd_json, &span); }
    // From a script, which may move the switch of the instance. The host hears of it before
    // anybody else can enter the instance, so it never takes a delivery made after that for one
    // of before. `wake`: see note_switch_used().
    std::string exchange_from_script(const std::string& cmd_json, bool& wake) { return exchange_(cmd_json, nullptr, &wake); }
    std::string exchange_(const std::string& cmd_json, DefSpan* span, bool* wake = nullptr) {
        if (!exchange_fn_ || !inst_) return "{}";
#ifndef NDEBUG
        LcGate lc(this, "exchange"); if (!lc.ok()) return "{}";
#endif
        ImagePool::OwnerGuard g(owner_id_);
        CallScope cs(this);
        struct Moved {   // also when it crashes
            CAbiInstanceAdapter* a; bool* wake;
            ~Moved() { if (wake && !a->sticky_.empty()) *wake = a->note_switch_used(); }
        } moved{this, wake};
        // B6 (burr audit): per-thread scratch instead of a fresh 64 KiB vector
        // per call — steady-state exchange() calls stop allocating (grow-only,
        // never shrunk). RE-ENTRANCY VERDICT: safe. exchange() is entered only
        // host-side (WS cmd_exchange_instance_, the script's use_exchange_cb,
        // project save/load) — xi_host_api publishes NO door through which a
        // plugin's exchange handler could re-enter another instance's
        // exchange() on the same thread (the cap funnel invokes provider
        // handlers directly, never via the adapter), so the scratch cannot be
        // clobbered under our own stack frame. If such a door is ever added,
        // this needs a TLS depth counter falling back to a local vector.
        if (span) span->before = def_in_call_();
        // Something is staged and this command is not tracked (a script's): did it move the
        // live def? Then the staged def is obsolete; one that cannot be read counts as moved.
        // Only while a prepare waits for its commit (cold), never on the plain path.
        const bool watch = !span && prepared_.load(std::memory_order_acquire);
        std::optional<std::string> watched;
        if (watch) watched = def_in_call_();
        thread_local std::vector<char> buf;
        if (buf.size() < detail::kExchangeInitialCap) buf.resize(detail::kExchangeInitialCap);
        int n = exchange_fn_(inst_, cmd_json.c_str(), buf.data(), (int)buf.size());
        // ABI v13: -(exact content size) = the plugin KEPT the reply; fetch it with cmd == NULL
        // (the command is not run a second time). Alloc n+1: content + the trailing NUL.
        if (n < 0)
            n = detail::fetch_kept_reply(buf, n, detail::kKeptReplyHeadroom,
                [&](char* b, int len) { return exchange_fn_(inst_, nullptr, b, len); },
                [&] { exchange_fn_(inst_, nullptr, nullptr, 0); });
        if (n <= 0) raise_plugin_fault(take_fault_fn_);   // an empty reply may hide a caught crash
        if (watch) {
            const auto now = def_in_call_();
            if (!watched || !now || *watched != *now) def_rev_.fetch_add(1, std::memory_order_acq_rel);
        }
        if (span) {
            span->after = def_in_call_();
            if (span->before && span->after && *span->before != *span->after) {
                def_rev_.fetch_add(1, std::memory_order_acq_rel);   // a def staged before is obsolete
                (void)keep_committed_(*span->after, {});
            }
        }
        return (n > 0) ? std::string(buf.data(), (size_t)n) : "{}";
    }

    // polaris2 wave-2: does this plugin publish the xi.pack@1 pack-in/pack-out
    // door (resolved once at construction via xi_plugin_get_interface)?
    bool has_pack_door() const { return frame_proc_ && frame_proc_->process; }

    // Drive the plugin's pack door under the SAME per-instance discipline as
    // process() (OwnerGuard image-leak tagging + CallScope serialization for a
    // non-reentrant instance). `in` is a sealed host pack handle (borrowed); the
    // return is a NEW sealed pack handle the caller owns (host pack registry).
    // XI_PACK_NULL when the plugin has no door. Caller owns the SEH boundary,
    // exactly as with process().
    // `taken`: the call is a delivery, and taken(out) says whether the plugin took the pack. The
    // answer is kept (not_taking) before the next call can enter, so the last delivery has the
    // last word. A reentrant instance has no such order: there the last one to end has it.
    template <class Taken = std::nullptr_t>
    xi_pack_handle run_pack_door(xi_pack_handle in, Taken taken = nullptr) {
        if (!has_pack_door() || !inst_) return XI_PACK_NULL;
#ifndef NDEBUG
        LcGate lc(this, "process"); if (!lc.ok()) return XI_PACK_NULL;
#endif
        ImagePool::OwnerGuard og(owner_id_);
        CallScope cs(this);
        constexpr bool kDelivery = !std::is_same_v<Taken, std::nullptr_t>;
        struct Answer {   // a crash = not taken
            CAbiInstanceAdapter* a; bool taken = false;
            ~Answer() {
                if constexpr (kDelivery) { if (taken) a->forget_undelivered(); else a->note_not_taken(a->object()); }
            }
        } answer{this};
        DataPlaneMark dp;   // capability plane: no registration from inside a door
        xi_pack_handle out = frame_proc_->process(inst_, in);
        // Ownership handoff — the same fix as the capability funnel
        // (xi_pack_abi.hpp): the door sealed its output under
        // OwnerGuard(owner_id_), stamping THIS producing instance as creator,
        // but the seal ref is handed to the CALLER, who owns it. Left tagged,
        // this instance's teardown sweep (dtor → sweep_packs_for) would reclaim
        // the handed-off ref and free the caller's live pack. Clear the creator
        // tag while the OwnerGuard/CallScope pin is still held — rc unchanged
        // (PackRegistry::untag). Every door caller (use_pack_process_cb, the
        // runner, tests) routes through here, so this is the one central spot.
        if (out != XI_PACK_NULL)
            ImagePool::untag_pack_ref(out, owner_id_);
        else
            raise_plugin_fault(take_fault_fn_);   // a NULL output may hide a caught crash
        if constexpr (kDelivery) answer.taken = out != XI_PACK_NULL && taken(out);
        return out;
    }

    // Frame-perfect config swap (ABI v7). prepare loads the new config's heavy
    // assets into the plugin's background staging slot; it runs UNGATED — NO
    // CallScope — so it proceeds concurrent with process() and never stalls the
    // pipeline. That is sound ONLY because a plugin that exports xi_plugin_prepare
    // (via XI_PLUGIN_STAGED) contracts to touch staging ONLY. A plugin without
    // the export falls back to the base prepare ≡ set_def, which IS gated (safe).
    //
    // HAZARD (doc 25 RT3-B1): this ungated entry reads inst_ with NO cap_gate_, so it
    // would race reinit()'s destroy_fn_(old) → UAF. That combo (staged-prepare +
    // on_fault=reinit) is DEFUSED at load — set_on_fault downgrades reinit→reuse for a
    // prepare-exporting (or reentrant) instance — so reinit() never runs here. If that
    // guard is ever lifted, prepare() MUST take shared_lock(cap_gate_) + re-read inst_.
    // True when prepare() stages off the live slot (XI_PLUGIN_STAGED); false = the
    // tier-1 fallback where prepare() is an immediate set_def.
    bool staged() const { return prepare_fn_ != nullptr && commit_fn_ != nullptr; }

    bool prepare(const std::string& d, const std::string& folder) override {
        if (!prepare_fn_ || !inst_) return InstanceBase::prepare(d, folder);
        const std::string def = over_refused_(d);
        // A replacement makes the earlier prepare ineligible at once, also when its assets
        // turn out missing below (the service drops its record at the same point).
        prepared_.store(false, std::memory_order_release);
        assets::Hold hold;
        if (!hold_assets_(def, hold)) return false;
        ImagePool::OwnerGuard g(owner_id_);
        // To tell at commit whether the live def moved meanwhile. No plugin call here:
        // prepare runs ungated, next to process().
        const uint64_t rev = def_rev_.load(std::memory_order_acquire);
        // A replacement prepare may overwrite the plugin's slot before it fails: what was
        // staged before is not eligible any more from here on.
        prepared_.store(false, std::memory_order_release);
        const bool ok = prepare_fn_(inst_, def.c_str(), folder.c_str()) == 0;
        if (ok) {   // nothing is live yet: the committed def stays what it is
            std::lock_guard<std::mutex> lk(def_mu_);
            rev_at_prepare_ = rev;
            staged_def_ = def;
            std::swap(staged_assets_, hold);   // the old pins go: the slot holds this def now
            prepared_.store(true, std::memory_order_release);
            return true;
        }
        // Failed half way, maybe: the slot can name the old def's assets or the new ones. Keep
        // both pinned until the plugin acknowledges a drop; report the prepare's own fault.
        uint32_t code = 0;
        char what[240] = {};
        const int kind = take_fault_fn_ ? take_fault_fn_(&code, what, (int)sizeof what) : XI_PLUGIN_FAULT_NONE;
        {
            std::lock_guard<std::mutex> lk(def_mu_);
            for (auto& p : hold) staged_assets_.push_back(std::move(p));
            if (staged_def_.empty()) staged_def_ = def;   // something is (maybe) staged
        }
        drop_after_failure_("prepare");
        if (kind == XI_PLUGIN_FAULT_HARDWARE) throw seh_exception(code);
        if (kind == XI_PLUGIN_FAULT_THREW) throw std::runtime_error(what);
        return false;
    }

    // After a failed prepare/commit: ask the plugin to drop its staging. Guarded: a fault in
    // the drop is logged and never replaces the caller's fault; a stack overflow is
    // recovered before anything else runs. Pins go only on an acknowledged drop.
    void drop_after_failure_(const char* after) {
        bool dropped = false;
        unsigned seh = 0;
        try {
            dropped = prepare_fn_(inst_, nullptr, nullptr) == 0;
            if (!dropped) {
                if (const auto t = take_plugin_fault_text(take_fault_fn_); !t.empty())
                    std::fprintf(stderr, "[xinsp2] '%s': dropping the staged def after a failed %s: %s\n",
                                 name_.c_str(), after, t.c_str());
            }
        } catch (const seh_exception& e) {
            seh = e.code;
        } catch (const std::exception& e) {
            std::fprintf(stderr, "[xinsp2] '%s': dropping the staged def after a failed %s threw: %s\n",
                         name_.c_str(), after, e.what());
        } catch (...) {}
        if (seh) {
            std::fprintf(stderr, "[xinsp2] '%s': dropping the staged def after a failed %s crashed: 0x%08X\n",
                         name_.c_str(), after, seh);
            recover_seh_stack_or_die(seh, "staged drop");   // outside the catch: the stack is unwound
        }
        if (dropped) drop_staged_state_();
    }

    // commit swaps staging → live. Gated (CallScope): a lone commit while the
    // pipeline runs is serialized vs process() for a non-reentrant plugin; under
    // a host commit_group the dispatch is already drained, so it's uncontended.
    // No export → no-op (a plugin with no double-slot already swapped in set_def).
    // Nothing successfully prepared since the last commit/drop → no-op as well: the
    // plugin's commit hook is never called for a def the host did not stage.
    void commit() override {
        if (!commit_fn_ || !inst_) return;
        // Consumed before the hook: whatever happens below, this prepare is spent.
        if (!prepared_.exchange(false, std::memory_order_acq_rel)) return;
#ifndef NDEBUG
        LcGate lc(this, "commit"); if (!lc.ok()) return;
#endif
        ImagePool::OwnerGuard g(owner_id_);
        CallScope cs(this);
        // Did the live def move after the prepare (a set_def, a def-changing exchange, also
        // one a script sent)? Then the staged def is obsolete: drop it, never commit it.
        // Checked here, after the drain, independent of the config history.
        uint64_t rev0;
        { std::lock_guard<std::mutex> lk(def_mu_); rev0 = rev_at_prepare_; }
        if (def_rev_.load(std::memory_order_acquire) != rev0) {
            drop_after_failure_("commit");
            throw std::runtime_error("nothing was committed: the live def changed after the prepare; prepare again");
        }
        int rc = -1;
        unsigned seh = 0;
        std::exception_ptr primary;   // the commit's own fault stays the one reported
        try { rc = commit_fn_(inst_); }
        catch (const seh_exception& e) { seh = e.code; primary = std::current_exception(); }   // a /EHsc plugin
        catch (...) { primary = std::current_exception(); }
        if (seh) recover_seh_stack_or_die(seh, "commit");   // before any other plugin call
        if (rc != 0 || primary) {   // v13: commit returns a status
            uint32_t code = 0;
            char what[240] = {};
            const int kind = primary || !take_fault_fn_ ? XI_PLUGIN_FAULT_NONE
                                                        : take_fault_fn_(&code, what, (int)sizeof what);
            // The plugin may still hold the def it failed to commit: tell it to drop it.
            // Its assets stay pinned until it says it did; it is never committed later.
            drop_after_failure_("commit");
            if (primary) std::rethrow_exception(primary);
            if (kind == XI_PLUGIN_FAULT_HARDWARE) throw seh_exception(code);
            if (kind == XI_PLUGIN_FAULT_THREW) throw std::runtime_error(what);
            throw std::runtime_error(holds_staged() ? "commit() failed and the plugin did not drop the staged def"
                                                    : "commit() failed: the staged def is not live");
        }
        assets::Hold h;
        std::string def;
        { std::lock_guard<std::mutex> lk(def_mu_); std::swap(h, staged_assets_); std::swap(def, staged_def_); }
        (void)confirm_(def, h, /*told=*/false);   // refused() and unconfirmed() say what came of it
    }

    // ABI v13: tell the plugin to forget what prepare() staged (prepare(inst, NULL, NULL)).
    // Ungated like prepare(): it touches the staging slot only.
    // The pins go only when the plugin acknowledges (returns 0); either way the def is
    // never committed (prepared_ falls).
    void drop_staged() {
        if (!prepare_fn_ || !inst_) return;
        ImagePool::OwnerGuard g(owner_id_);
        prepared_.store(false, std::memory_order_release);
        if (prepare_fn_(inst_, nullptr, nullptr) != 0) {
            raise_plugin_fault(take_fault_fn_);
            throw std::runtime_error("the plugin did not drop its staged def");
        }
        drop_staged_state_();
    }
    // Is a staged def (and its asset pins) still held? Tests / diagnostics.
    bool holds_staged() const { std::lock_guard<std::mutex> lk(def_mu_); return !staged_def_.empty(); }
    void drop_staged_state_() {
        assets::Hold h;
        { std::lock_guard<std::mutex> lk(def_mu_); std::swap(h, staged_assets_); staged_def_.clear(); }
        prepared_.store(false, std::memory_order_release);
    }

    void* raw_instance() const { return inst_; }
    // What the plugin runs, as it said itself right after it took its last def ("" = none yet):
    // the one def a recovery goes back to. See confirm_().
    std::string committed_def() const { std::lock_guard<std::mutex> lk(def_mu_); return committed_def_; }
    // What the plugin reports before it got any def: the value a key has that is in no def.
    const std::string& default_def() const { return default_def_; }
    const std::vector<std::string>& sticky() const { return sticky_; }
    // The last accepted def as far as it may be given to a NEW object when the old one can
    // no longer be asked. The machine_only keys hold live state too (an operator switched an
    // output off): without knowing it they are left out, and the output is off.
    std::string fallback_def() const {
        return override_::overlay(override_::without_keys(committed_def(), machine_only_), override_::all_marked(sticky_));
    }
    bool reentrant() const { return reentrant_; }
    bool is_sink()   const { return is_sink_; }   // ordered output sink (see PluginInfo::is_sink)

    // ---- item 14: post-fault policy + quarantine surface --------------------
    // The mechanical primitives the service-layer fault boundary (use_process_
    // inline_) drives; the health-overlay + escalation POLICY lives there, this
    // adapter just carries the per-instance state and provides the safe in-place
    // rebuild. Kept here because the per-instance CallScope gate — the natural
    // serialization point — already lives on the adapter.
    OnFault on_fault() const { return on_fault_; }
    // RT3-B1/B2 (doc 25) COMBO GUARD: on_fault=reinit destroys the old inst_ under
    // the EXCLUSIVE cap_gate_, but that gate is taken ONLY by the capability funnel.
    // Two data-plane readers it never covers turn reinit into a use-after-free during
    // fault recovery: (1) the UNGATED prepare() staging entry (a plugin exporting
    // xi_plugin_prepare), and (2) any entry on a REENTRANT instance (CallScope is a
    // no-op when effective_cap_()==0). These are dangerous config COMBINATIONS that
    // nothing in-tree uses. Rather than make the race safe (a shared_lock in prepare()
    // vs reinit()'s exclusive gate — real work + deadlock-review risk), DEFUSE the
    // combo at load: refuse reinit for such an instance, fall back to the already-
    // documented safe policy (reuse), and warn loudly. If the combo is ever a real
    // need, fix the race and lift this guard — never silently run the UAF path.
    void set_on_fault(OnFault p) {
        if (p == OnFault::Reinit && (reentrant_ || prepare_fn_)) {
            std::fprintf(stderr,
                "[xinsp2] WARN instance '%s' (plugin '%s'): on_fault=reinit is UNSAFE with %s "
                "— reinit's destroy races the %s (doc 25 RT3-B1/B2, a use-after-free). "
                "Downgrading on_fault to 'reuse'.\n",
                name_.c_str(), plugin_name_.c_str(),
                reentrant_ ? "a reentrant plugin" : "staged-prepare (xi_plugin_prepare)",
                reentrant_ ? "reentrant data plane" : "the ungated prepare() path");
            p = OnFault::Reuse;
        }
        on_fault_ = p;
    }

    // P2a opt-in inferred outage (instance.json "health":{"fault_streak":N}).
    // Hot path: callers branch on fault_streak_n() (a plain cached int); only
    // when it is non-zero do they probe the reply and bump the counter. Returns
    // +1 when this reply crossed into the streak (latch), -1 when a non-fault
    // reply ended a latched streak, 0 otherwise.
    void set_fault_streak(int n) { fault_streak_.n = n > 0 ? n : 0; }
    int  fault_streak_n() const { return fault_streak_.n; }
    // P2b-1 use-trace: this instance's dense index (xi_workflow_table.hpp).
    uint32_t trace_idx() const { return trace_idx_; }
    xi::wf::UntracedUse& untraced() const { return untraced_; }   // uses outside any run (xi_wf_gate.hpp)
    int  note_reply_fault(bool fault) { return fault_streak_.note(fault); }
    const FaultStreak& fault_streak() const { return fault_streak_; }

    // The refuse fail-fast gate: a single relaxed atomic load, cheap enough to
    // sit on the (non-fault) hot path. True ⇒ the instance is quarantined and
    // process()/exchange() must fail fast without entering plugin code.
    bool quarantined() const { return quarantined_.load(std::memory_order_acquire); }
    void set_quarantined(bool q) { quarantined_.store(q || refused(), std::memory_order_release); }   // refused: until a def is accepted

    // on_fault=reinit: requested by the fault boundary on a caught fault, and pending until
    // the rebuild is over. A rebuild loads whatever the def names (a model, a template), so
    // a host with a control thread never does it on a frame: it sets `may_rebuild_here`,
    // rebuilds from that thread, and whoever else comes meanwhile is turned away and counted.
    bool reinit_pending() const { return reinit_.load(std::memory_order_acquire) != kNone; }
    void request_reinit() { reinit_.store(kRequested, std::memory_order_release); control_due.store(true, std::memory_order_release); }
    static inline std::atomic<bool (*)()> may_rebuild_here{nullptr};   // null: every thread may
    // Something waits for the control thread: a rebuild, or a switch a script may have moved.
    static inline std::atomic<bool> control_due{false};
    // True: nobody said so since the control thread looked last, so it must be woken.
    bool note_switch_used() {
        const bool first = !switch_used_.exchange(true, std::memory_order_acq_rel);
        control_due.store(true, std::memory_order_release);
        return first;
    }
    bool switch_used() const { return switch_used_.load(std::memory_order_acquire); }
    bool take_switch_used() { return switch_used_.exchange(false, std::memory_order_acq_rel); }
    static bool rebuild_here() { auto f = may_rebuild_here.load(std::memory_order_acquire); return !f || f(); }
    void note_turned_away() { turned_away_.fetch_add(1, std::memory_order_relaxed); }
    uint64_t turned_away() const { return turned_away_.load(std::memory_order_relaxed); }
    // Which plugin object lives here: 1, and one more after every rebuild.
    uint64_t object() const { return object_.load(std::memory_order_acquire); }
    // Packs a script pushed to this instance that it did not take.
    void note_undelivered() { undelivered_.fetch_add(1, std::memory_order_relaxed); }
    // `object` did not take the last pack pushed to it: what the old object did not take says
    // nothing about the one after a rebuild. From run_pack_door(), or for a pack that did not
    // get into the plugin, then with object() from before the attempt.
    void note_not_taken(uint64_t object) {
        not_taking_.store(object << 32 | (misses_.fetch_add(1, std::memory_order_relaxed) + 1), std::memory_order_release);
        delivery_due.store(true, std::memory_order_release);
    }
    // It took one. One relaxed load when all is well.
    void forget_undelivered() { if (not_taking_.load(std::memory_order_relaxed)) not_taking_.store(0, std::memory_order_relaxed); }
    // The last pack pushed to it was not taken: which miss that was, else 0.
    uint64_t not_taking() const {
        const uint64_t m = not_taking_.load(std::memory_order_acquire);
        return m >> 32 == (object() & 0xFFFFFFFFu) ? m : 0;
    }
    // Forget this miss, not one that came since.
    void excuse(uint64_t miss) { not_taking_.compare_exchange_strong(miss, 0, std::memory_order_acq_rel); }
    static inline std::atomic<bool> delivery_due{false};   // some instance is not_taking() since health looked last
    uint64_t undelivered() const { return undelivered_.load(std::memory_order_relaxed); }

    // H5: exactly one of several callers that see the request gets true and does the rebuild
    // with its escalation accounting: one fault, one rebuild.
    bool consume_reinit_pending() {
        int want = kRequested;
        return reinit_.compare_exchange_strong(want, kRunning, std::memory_order_acq_rel);
    }

    // Arm the in-place rebuild with the DLL factory + host so reinit() can
    // reconstruct this instance's plugin object. Called by the PM at each
    // (re)construction site (it owns the factory pointer). If never armed, an
    // on_fault=reinit degrades to reuse (documented) — a safe fallback.
    // `machine_only`: the plugin.json keys whose LIVE value a rebuild keeps.
    void arm_reinit(PluginInfo::CFactoryFn factory, const xi_host_api* host, std::vector<std::string> machine_only = {},
                    std::vector<std::string> sticky = {}, const std::vector<std::string>& runtime = {}) {
        reinit_factory_ = factory; reinit_host_ = host;
        machine_only_ = std::move(machine_only);
        sticky_ = std::move(sticky);
        not_config_ = sticky_;
        not_config_.insert(not_config_.end(), runtime.begin(), runtime.end());
        (void)quiet_plugin_call(*this, "get_def()", [&] { default_def_ = read_def().value_or("{}"); return true; });
    }

    // A1/A2 (redteam doc 21) — the reinit gate. The capability funnel runs the
    // provider handler under NO CallScope (providers contract to be thread-safe),
    // so reinit()'s destroy_fn_(old) could free inst_ under a concurrent cap
    // handler — the shared_ptr pin protects the ADAPTER, not inst_. A cap call
    // takes the SHARED side of this gate around its handler run (and re-resolves
    // the live handler/self under it); reinit takes the EXCLUSIVE side around the
    // destroy of the old inst_, so the destroy waits out every in-flight handler
    // and no handler ever runs against a freed inst_. Reader-writer, not a plain
    // mutex, so concurrent HEAVY cap calls (doc 14 sizing) still run in parallel;
    // the exclusive lock is taken only on the rare fault/reinit path.
    std::shared_mutex& cap_reinit_gate() const { return cap_gate_; }

    // Consecutive-rebuild-failure accounting (escalation to refuse after
    // kReinitEscalateAfter). Touched only on the rare fault/reinit path, but from a
    // dispatch worker (bump) and the control thread (reset via re-enable), so atomic.
    int  note_reinit_fail() { return reinit_fails_.fetch_add(1, std::memory_order_relaxed) + 1; }
    void reset_reinit_fails() { reinit_fails_.store(0, std::memory_order_relaxed); }

    // Rebuild this instance from its last committed config, DROPPING the in-flight
    // persistent state a caught fault may have corrupted. Reuses the same
    // create → set_def steps as the PM reload path (make_adapter_guarded_), but in
    // place on THIS adapter so the shared_ptr other workers hold stays valid, and
    // SERIALIZED by CallScope so no process()/exchange() runs concurrently on this
    // instance. Returns true on a clean rebuild; false leaves the OLD instance
    // live (corrupt but runnable), mirroring recompile's restore-against-old.
    // Clears the reinit-pending bit regardless.
    // Did the last reinit() restore the committed def (set_def accepted it)?
    bool last_restore_ok() const { return restore_ok_; }

    bool reinit() {
        struct Running {   // a fault that comes meanwhile asks for another one
            std::atomic<int>& s;
            explicit Running(std::atomic<int>& v) : s(v) { s.store(kRunning, std::memory_order_release); }
            ~Running() { int now = kRunning; s.compare_exchange_strong(now, kNone, std::memory_order_acq_rel); }
        } running{reinit_};
        if (!reinit_factory_ || !reinit_host_) return false;   // not armed → reuse
        CallScope cs(this);                 // serialize vs process/exchange/set_def
        // xi.control@1 / xi.events@1: the old object's token goes stale and its
        // callbacks end before it is replaced; a wedged callback = no rebuild. The
        // instance gets a fresh token (also when the factory fails) on return.
        struct Rebind {
            const CAbiInstanceAdapter* a;
            ~Rebind() { if (a) ImagePool::bind_client(a->owner_id_, a->name_.c_str()); }
            void now() { ImagePool::bind_client(a->owner_id_, a->name_.c_str()); a = nullptr; }
        } rebind{this};
        if (!ImagePool::close_client(owner_id_)) return false;
        // The config comes from the committed def (the old object may be corrupt), but
        // the machine_only keys from the old object: they say what an operator switched off
        // since, by whatever command. Read in this CallScope, so no command can slip in.
        std::string restore = refused() ? refused_def() : committed_def();
        if (!machine_only_.empty()) {
            const std::string live = def_in_call_().value_or(override_::all_marked(sticky_));
            restore = override_::with_keys_of(restore.empty() ? "{}" : restore, live, machine_only_);
        }
        // Capability plane (doc 14 pilot): the registry's handler/self pointers
        // belong to the CORRUPTED instance this rebuild replaces — sweep them
        // BEFORE the factory runs so nothing dangles, and so the fresh ctor's
        // re-registrations (same owner id) land in a clean bucket. If the
        // factory fails below, the old instance stays live but UNREGISTERED —
        // honest: a faulted lib whose rebuild failed stops serving (and the
        // escalation path quarantines it after kReinitEscalateAfter failures).
        ImagePool::sweep_caps_for(owner_id_);
        assets::Plane::instance().bind(owner_id_);   // a fresh xi.asset@1 token; the old object's goes stale
        void* fresh = nullptr;
        {
            ImagePool::OwnerGuard og(owner_id_);   // tag the ctor's images to us
            try { fresh = reinit_factory_(reinit_host_, name_.c_str()); }
            catch (...) { fresh = nullptr; }       // SEH-translated ctor fault, or throw
        }
        if (!fresh) {                              // keep the old instance live
            if (auto why = take_plugin_fault_text(take_fault_fn_); !why.empty())
                std::fprintf(stderr, "[xinsp2] reinit '%s': constructor %s\n", name_.c_str(), why.c_str());
            return false;
        }
        void* old = inst_;
        inst_ = fresh;                             // swap BEFORE destroying old
        object_.fetch_add(1, std::memory_order_acq_rel);
        // A1/A2 (redteam doc 21): the cap funnel runs the provider handler with
        // no CallScope, so a concurrent cap handler may still be executing against
        // `old`. Take the EXCLUSIVE side of the reinit gate before destroying it —
        // this blocks until every in-flight cap handler (each holding the SHARED
        // side and re-resolving the live handler under it) has drained, so the
        // destroy can never free inst_ out from under a running handler.
        // SCOPE (doc 25 RT3-B1/B2): this exclusive gate covers ONLY the capability
        // funnel's SHARED-side readers. It does NOT cover the ungated prepare() entry
        // or a reentrant instance's data plane (CallScope is a no-op there) — those
        // would still race this destroy. They are DEFUSED at load (set_on_fault
        // downgrades reinit→reuse for a prepare-exporting/reentrant instance), so
        // reinit() is unreachable for them; do not rely on this gate to cover them.
        {
            std::unique_lock<std::shared_mutex> gate(cap_gate_);
            // Finding ②: attribute the old instance's dtor releases (image
            // handles AND pack refs) to THIS instance's owner, exactly like the
            // adapter dtor path (~:314). Without it the old plugin's pack-ref
            // release runs off-guard as release_as(pack, 0): the creator tag is
            // cleared only on owner match, so it stays live and lies — a later
            // owner sweep then over-releases the creator's seal ref while a
            // consumer still holds the pack → UAF. reinit() is the one
            // adapter-mutating path that runs without lane quiesce, so this is
            // where the unguarded destroy bites.
            ImagePool::OwnerGuard g(owner_id_);
            if (destroy_fn_ && old) { try { destroy_fn_(old); } catch (...) {} }
            (void)take_plugin_fault_text(take_fault_fn_);   // never left for a later call to find
        }
        rebind.now();
        // Restore the last committed config onto the fresh instance. (We do NOT
        // sweep the old instance's leaked pool images here — both share owner_id_,
        // so a sweep would also free the fresh ctor's images; the rare residual is
        // reclaimed when the adapter is finally destroyed.)
        // Not taken: the instance is out of service with that def, like at an open.
        restore_ok_ = true;
        if (set_def_fn_ && !restore.empty()) {
            ImagePool::OwnerGuard og(owner_id_);
            assets::Hold hold;
            std::string why;
            if (!hold_assets_(restore, hold)) { restore_ok_ = false; why = asset_error(); }
            else {
                try { restore_ok_ = set_def_fn_(inst_, restore.c_str()) == 0; } catch (...) { restore_ok_ = false; }
                if (!restore_ok_) {
                    why = take_plugin_fault_text(take_fault_fn_);
                    why = "the plugin did not take its def back after a fault" + (why.empty() ? why : ": set_def " + why);
                }
            }
            if (restore_ok_ && !confirm_(restore, hold, /*told=*/true)) {
                restore_ok_ = false;
                why = refused() ? refused_why() : unconfirmed();
            }
            if (!restore_ok_) refuse_until_set(restore, why);
        }
        return true;
    }

private:
    std::string refused_def() const { std::lock_guard<std::mutex> lk(def_mu_); return refused_def_; }
    std::string over_refused_(const std::string& def) const {
        return refused() ? override_::overlay(refused_def(), def) : def;
    }
    // Check and pin every asset `def` names. False: asset_error() says why. No asset, no cost.
    bool hold_assets_(const std::string& def, assets::Hold& out) {
        std::string err;
        const bool ok = assets::store().hold(def, out, err);
        std::lock_guard<std::mutex> lk(def_mu_);
        asset_error_ = ok ? std::string() : err.empty() ? "an asset is not available" : err;
        return ok;
    }
    // THE rule for what a recovery restores: the def the plugin says it runs, read back in the
    // call that put it in place, with every asset that def names pinned. Never what
    // was sent (it may be a part of a def) and never what is only prepared. A plugin that
    // reports nothing has the sum of what it took.
    // False: it is not committed (unconfirmed() says why). A refused instance stays refused then.
    bool confirm_(const std::string& taken, const assets::Hold& fresh, bool told) {
        auto now = reported_();
        if (refused() && !override_::shows(taken, now.value_or("{}"), default_def_, not_config_, told)) {
            const std::string why = "the plugin did not take the def: it reports its defaults";
            { std::lock_guard<std::mutex> lk(def_mu_); refused_why_ = why; }
            set_unconfirmed_(why);
            return false;
        }
        if (!now || override_::is_empty_object(*now)) { const auto had = committed_def(); now = had.empty() ? taken : override_::overlay(had, taken); }
        if (!keep_committed_(*now, fresh)) {
            std::lock_guard<std::mutex> lk(def_mu_);
            refused_why_ = unconfirmed_;
            return false;
        }
        if (refused_.exchange(false, std::memory_order_acq_rel)) set_quarantined(false);
        return true;
    }
    // `fresh`: pins the caller has. Those and the live ones are not looked up again. All or
    // nothing: a def with an asset that cannot be kept is not one to go back to.
    bool keep_committed_(const std::string& def, const assets::Hold& fresh) {
        assets::Hold hold;
        for (auto& r : assets::refs_of(def)) {
            const auto has = [&](const assets::Hold& h) { return std::any_of(h.begin(), h.end(), [&](auto& p) { return p.sha256() == r.sha256; }); };
            bool held = has(fresh);
            if (!held) { std::lock_guard<std::mutex> lk(def_mu_); held = has(live_assets_); }
            std::string err;
            if (held) hold.push_back(assets::store().pin(r.sha256));
            else if (auto p = assets::store().acquire(r, err)) hold.push_back(std::move(*p));   // it taught itself one
            else {
                set_unconfirmed_("the plugin runs a def that cannot be kept: " + err + "; after a fault it gets the one before it");
                return false;
            }
        }
        set_unconfirmed_({});
        std::lock_guard<std::mutex> lk(def_mu_);
        committed_def_ = def;
        std::swap(live_assets_, hold);   // the old ones go after the new ones are in place
        return true;
    }
    void set_unconfirmed_(const std::string& why) {
        {
            std::lock_guard<std::mutex> lk(def_mu_);
            if (why == unconfirmed_) return;
            unconfirmed_ = why;
        }
        unconfirmed_news_.store(true, std::memory_order_release);
        control_due.store(true, std::memory_order_release);
        if (!why.empty()) std::fprintf(stderr, "[xinsp2] ERROR: '%s': %s\n", name_.c_str(), why.c_str());
    }
    // get_def() for a caller inside the CallScope: nullopt (and logged) when it fails.
    std::optional<std::string> def_in_call_() const {
        if (refused_.load(std::memory_order_acquire)) return refused_def();
        return reported_();
    }
    // What the plugin itself says, also while the instance is refused.
    std::optional<std::string> reported_() const {
        if (!get_def_fn_ || !inst_) return "{}";
        std::string d;
        if (!quiet_plugin_call(*this, "get_def()", [&] { d = get_def_text_(); return true; }) || d.empty()) return std::nullopt;
        return d;
    }

    // Effective concurrency cap across process/exchange/get_def/set_def:
    //   non-reentrant      -> 1   (serialized; safety — ignores max_concurrency_)
    //   reentrant + cap    -> max_concurrency_ (>=1)
    //   reentrant + no cap -> 0   (unlimited)
    int effective_cap_() const { return reentrant_ ? max_concurrency_ : 1; }

    // RAII admission control: blocks until fewer than `cap` calls are in flight
    // on this instance, counts itself in, releases on scope exit. cap==0
    // (unlimited) is a no-op. One counter across all entry points so a config
    // change (exchange/set_def) can't race an in-flight process(). Replaces the
    // old binary mutex — count-1 reproduces the non-reentrant serialization.
    struct CallScope {
        const CAbiInstanceAdapter* a_;
        bool engaged_;
        explicit CallScope(const CAbiInstanceAdapter* a) : a_(a) {
            int cap = a_->effective_cap_();
            engaged_ = (cap != 0);
            if (!engaged_) return;
            std::unique_lock<std::mutex> lk(a_->cc_mu_);
            a_->cc_cv_.wait(lk, [&] { return a_->cur_calls_ < cap; });
            ++a_->cur_calls_;
        }
        ~CallScope() {
            if (!engaged_) return;
            { std::lock_guard<std::mutex> lk(a_->cc_mu_); --a_->cur_calls_; }
            a_->cc_cv_.notify_one();
        }
        CallScope(const CallScope&) = delete;
        CallScope& operator=(const CallScope&) = delete;
    };

#ifndef NDEBUG
    // G3.2 debug lifecycle guard. Per-thread stack of the instances this thread is
    // currently inside a GATED export on. A gated entry that finds THIS instance
    // already on THIS thread's stack (and the instance is non-reentrant) is the
    // deadlock-inducing same-thread re-entry the contract forbids. thread_local ⇒
    // no locks, and cross-thread concurrency (legal, gate-serialized) never
    // appears on another thread's stack, so it is correctly NOT flagged.
    static std::vector<const void*>& lc_tls_stack_() {
        thread_local std::vector<const void*> s;
        return s;
    }
    // Returns true if the gated entry is legal (caller proceeds into CallScope and
    // must pair it with lc_leave_()). Returns false after raising a violation —
    // the caller must BAIL immediately, never entering CallScope (which would
    // deadlock on the slot this thread already holds).
    bool lc_enter_(const char* who) const {
        if (!reentrant_) {
            for (const void* p : lc_tls_stack_())
                if (p == this) { raise_lifecycle_violation("non-reentrant re-entry", who);
                                 return false; }
        }
        lc_tls_stack_().push_back(this);
        return true;
    }
    void lc_leave_() const {
        auto& s = lc_tls_stack_();
        for (auto it = s.rbegin(); it != s.rend(); ++it)
            if (*it == this) { s.erase(std::next(it).base()); return; }
    }
    // RAII: on legal entry pushes/pops the thread's gated stack; `ok()` is false
    // when the entry was an illegal re-entry (violation already raised).
    struct LcGate {
        const CAbiInstanceAdapter* a_; bool ok_;
        LcGate(const CAbiInstanceAdapter* a, const char* who) : a_(a), ok_(a->lc_enter_(who)) {}
        ~LcGate() { if (ok_) a_->lc_leave_(); }
        bool ok() const { return ok_; }
        LcGate(const LcGate&) = delete; LcGate& operator=(const LcGate&) = delete;
    };
#endif // NDEBUG

    // First member = destroyed last. A capability call pins this adapter (shared_ptr),
    // so it can outlive the loader's own FreeLibrary: the plugin's code stays mapped
    // until the last such call has returned and xi_plugin_destroy has run.
    ModuleRef                       module_;
    mutable std::mutex              cc_mu_;
    mutable std::condition_variable cc_cv_;
    mutable int                     cur_calls_ = 0;
    bool reentrant_ = false;
    bool is_sink_   = false;
    int  max_concurrency_ = 0;     // 0 = unlimited (reentrant only)
    std::string name_;
    std::string plugin_name_;
    HMODULE dll_;
    void* inst_;
    xi_plugin_exchange_fn exchange_fn_ = nullptr;
    xi_plugin_get_def_fn  get_def_fn_ = nullptr;
    xi_plugin_set_def_fn  set_def_fn_ = nullptr;
    xi_plugin_destroy_fn  destroy_fn_ = nullptr;
    xi_plugin_prepare_fn  prepare_fn_ = nullptr;   // ABI v7, optional
    xi_plugin_commit_fn   commit_fn_  = nullptr;   // ABI v7, optional
    xi_plugin_take_fault_fn take_fault_fn_ = nullptr; // optional: what a failed export caught
    xi_plugin_get_interface_fn plugin_get_iface_fn_ = nullptr;  // wave-2, optional
    const xi_pack_proc_v1*    frame_proc_          = nullptr;  // xi.pack@1 door (null = absent)
    ImagePoolOwnerId      owner_id_ = 0;
    uint32_t              trace_idx_ = 0xFFFFFFFFu;   // P2b-1 use-trace index (after owner_id_: init order)

    mutable xi::wf::UntracedUse untraced_;

    // ---- item 14: post-fault policy state -----------------------------------
    OnFault                on_fault_ = OnFault::Reuse;   // effective policy (from PM)
    std::atomic<bool>      quarantined_{false};          // refuse gate (hot path)
    FaultStreak            fault_streak_;                // P2a opt-in (n == 0 = off; read per process())
    enum : int { kNone, kRequested, kRunning };
    std::atomic<int>       reinit_{kNone};               // deferred rebuild
    std::atomic<bool>      switch_used_{false};
    std::atomic<uint64_t>  turned_away_{0};              // calls refused while it was pending
    std::atomic<uint64_t>  undelivered_{0};
    std::atomic<uint64_t>  object_{1};
    std::atomic<uint64_t>  not_taking_{0};               // object << 32 | miss: it did not take its last pack
    std::atomic<uint32_t>  misses_{0};
    std::atomic<int>       reinit_fails_{0};             // consecutive rebuild failures
    PluginInfo::CFactoryFn reinit_factory_ = nullptr;    // armed by the PM
    const xi_host_api*     reinit_host_ = nullptr;       // armed by the PM
    bool                   restore_ok_ = true;                // last reinit() restored committed_def_
    mutable std::mutex     def_mu_;                      // the defs and holds below
    std::string            committed_def_, staged_def_;
    std::string            asset_error_, refused_def_, refused_why_, unconfirmed_;
    std::atomic<bool>      unconfirmed_news_{false};
    std::string            default_def_ = "{}";          // set once, by arm_reinit()
    assets::Hold           live_assets_, staged_assets_;
    std::atomic<bool>      refused_{false};              // see refuse_until_set()
    std::atomic<bool>      prepared_{false};             // a prepare() waits for its commit()
    std::atomic<uint64_t>  def_rev_{0};                  // bumped when the live def changes outside a commit
    uint64_t               rev_at_prepare_ = 0;          // def_mu_: def_rev_ when the staged def was prepared
    std::vector<std::string> machine_only_, sticky_, not_config_;     // armed by the PM
    // A1/A2 reinit gate: cap calls take it SHARED, reinit's destroy takes it
    // EXCLUSIVE (see cap_reinit_gate()).
    mutable std::shared_mutex cap_gate_;
};

// For the load / reload paths, which must go on when one plugin faults: log, restore
// the stack guard page, and report false.
template <class Fn>
bool quiet_plugin_call(const InstanceBase& inst, const char* what, Fn&& fn) {
    unsigned int code = 0;
    try { return fn(); }
    catch (const seh_exception& e) {
        std::fprintf(stderr, "[xinsp2] '%s' %s crashed: 0x%08X (%s)\n", inst.name().c_str(), what, e.code, e.what());
        code = e.code;
    } catch (const std::exception& e) {
        std::fprintf(stderr, "[xinsp2] '%s' %s threw: %s\n", inst.name().c_str(), what, e.what());
    } catch (...) {
        std::fprintf(stderr, "[xinsp2] '%s' %s threw a non-std exception\n", inst.name().c_str(), what);
    }
    if (code) recover_seh_stack_or_die(code, what);   // outside the catch: the stack is unwound here
    return false;
}
inline bool set_def_quiet(InstanceBase& inst, const std::string& def) {
    return quiet_plugin_call(inst, "set_def()", [&] { return inst.set_def(def); });
}
inline bool get_def_quiet(const InstanceBase& inst, std::string& out) {
    return quiet_plugin_call(inst, "get_def()", [&] { out = inst.get_def(); return true; });
}
// The def to carry across a rebuild: the live one, or the last accepted one when the
// plugin cannot report it.
inline std::string def_to_carry(const InstanceBase& inst) {
    std::string d;
    if (!get_def_quiet(inst, d))
        if (auto* a = dynamic_cast<const CAbiInstanceAdapter*>(&inst)) d = a->fallback_def();
    return d;
}

// Is `owner` the plugin instance registered under `name` now? False for one that was
// removed or whose project was closed, also while a capability call still pins it.
inline bool is_live_instance(const char* name, ImagePoolOwnerId owner) {
    auto inst = InstanceRegistry::instance().find(name);
    auto* a = dynamic_cast<CAbiInstanceAdapter*>(inst.get());
    return a && a->owner_id() == owner;
}

} // namespace xi
