#pragma once
//
// xi_script_loader.hpp — LoadLibrary the compiled user script and hold
// resolved function pointers for the entry and thunks.
//

#include "xi_dynlib.hpp"   // HMODULE/LoadLibrary/GetProcAddress/FreeLibrary (win32 or dlopen shim)

#include "xi_image_pool.hpp"
#include "xi_seh.hpp"        // xi::install_seh_translator (handed to the OpenMP warmup)
#include "xi_workflow_table.hpp" // P2b-1 optional workflow table export + parser

#include <cstdint>
#include <cstdio>
#include <memory>
#include <string>
#include <vector>

// A4: the explicit-trigger entry takes a pointer to this host-filled C-ABI view
// (full definition in xi_use.hpp). Forward-declared here so the loader needs
// only the pointer type for its function-pointer typedef.
struct xi_trigger_view;

namespace xi::script {

struct LoadedScript {
    HMODULE handle = nullptr;
    std::string path;
    // Owner ledger id for the ImagePool. Allocated on each successful
    // load_script; release_all_for(owner) is called on unload to sweep
    // any handles the script forgot. Anonymous (0) until load completes.
    ImagePoolOwnerId owner_id = 0;

    // Keeps the loaded module mapped while ANY copy of this LoadedScript is
    // alive. run_one_inspection snapshots g_script BY VALUE and runs inspect()
    // OUTSIDE g_script_mu; a concurrent compile_and_load unloads+reloads
    // g_script under that lock and must NOT FreeLibrary the module out from
    // under the in-flight call. The
    // deleter performs the ImagePool owner-sweep + FreeLibrary only when the
    // LAST copy drops — i.e. once every in-flight inspect that snapshotted this
    // script has returned. The raw fn pointers below stay valid as long as a
    // copy holds this. (Held as shared_ptr<void> so this header needn't pull
    // the HMODULE type into the deleter's signature.)
    std::shared_ptr<void> module_lifetime;

    using InspectFn          = void (*)(int64_t frame);   // the legacy entry (int64 since v13)
    // A4: explicit-trigger entry. The host fills a xi_trigger_view and passes it
    // in, eliminating the ambient thread_local seam. Resolved in preference to
    // `inspect` when present; a script exports EITHER this or the legacy entry.
    using InspectTvFn        = void (*)(const ::xi_trigger_view* tv, int64_t frame);   // v13: int64
    using ListParamsFn       = int  (*)(char* buf, int buflen);
    using SetParamFn         = int  (*)(const char* name, const char* value_json);
    using ResetFn            = void (*)();
    using ListInstancesFn    = int  (*)(char* buf, int buflen);
    using SetInstanceDefFn   = int  (*)(const char* name, const char* def_json);
    using GetInstanceDefFn   = int  (*)(const char* name, char* buf, int buflen);
    using ExchangeInstanceFn = int  (*)(const char* name, const char* cmd_json, char* rsp, int rsplen);
    using SetUseCallbacksFn  = void (*)(void* process_fn, void* exchange_fn,
                                        void* grab_fn, void* host_api);
    using SetTriggerCallbacksFn = void (*)(void* info_fn, void* image_fn,
                                           void* sources_fn);

    InspectFn          inspect          = nullptr;
    InspectTvFn        inspect_tv       = nullptr;   // A4 explicit-trigger entry (preferred)
    ListParamsFn       list_params      = nullptr;
    SetParamFn         set_param        = nullptr;
    ResetFn            reset            = nullptr;
    ListInstancesFn    list_instances   = nullptr;
    SetInstanceDefFn   set_instance_def = nullptr;
    using RefuseInstanceFn = int (*)(const char* name, const char* def_json, const char* why);
    RefuseInstanceFn   refuse_instance = nullptr;   // not in a DLL built before it
    GetInstanceDefFn   get_instance_def = nullptr;
    ExchangeInstanceFn exchange_instance = nullptr;
    SetUseCallbacksFn  set_use_callbacks = nullptr;
    SetTriggerCallbacksFn set_trigger_callbacks = nullptr;
    using SetTriggerLeaderCallbackFn = void (*)(void* leader_fn);
    SetTriggerLeaderCallbackFn set_trigger_leader_callback = nullptr;
    using SetStatusCallbackFn = void (*)(void* fn);
    SetStatusCallbackFn set_status_callback = nullptr;
    // C1: image-pool owner get/set thunks. Optional symbol — older scripts lack
    // it and worker-created images stay anonymous (owner=0).
    using SetOwnerCallbacksFn = void (*)(void* get_fn, void* set_fn);
    SetOwnerCallbacksFn set_owner_callbacks = nullptr;
    // A4: explicit per-run context thunks (get/set propagation + run_id/frame_path
    // read). Optional symbol — older scripts lack it and per-run accessors return
    // the 0/"" sentinel with no propagation. Replaces the retired
    // set_trigger_ctx_callbacks marker AND set_run_id/set_run_context setters.
    using SetRunCtxCallbacksFn = void (*)(void* get_fn, void* set_fn,
                                          void* run_id_fn, void* frame_path_fn,
                                          void* snapshot_fn, void* install_worker_fn,
                                          void* free_fn);
    SetRunCtxCallbacksFn set_run_ctx_callbacks = nullptr;
    using SetResultCallbackFn = void (*)(void* fn);
    SetResultCallbackFn set_result_callback = nullptr;
    SetResultCallbackFn set_result_attach_callback = nullptr;   // xi::result_attach; optional symbol
    // polaris2 Gate P2: xi::use() pack-door process callback. Optional symbol —
    // older scripts lack it and use(...).process(ScriptPack) yields an empty pack.
    using SetUsePackCallbackFn = void (*)(void* fn);
    SetUsePackCallbackFn set_use_pack_callback = nullptr;
    // polaris2 gate P2 (expose-from-script): use-pack push thunk for
    // xi::use(sink).push(pack). Optional symbol — an older script lacks it
    // and the host simply doesn't wire the pack push.
    using SetUsePushPackCallbackFn = void (*)(void* push_fn);
    SetUsePushPackCallbackFn set_use_push_pack_callback = nullptr;

    // U2 (docs/new_gen/16) — the kv channel (post-Record state). Canonical-mp
    // BYTES with explicit lengths (never NUL-terminated). All optional
    // symbols: an older script lacks them and only the Record channel rides.
    using GetKvFn          = int (*)(uint8_t* buf, int buflen);
    using SetKvFn          = int (*)(const uint8_t* bytes, int len);
    using KvSchemaVersionFn = int (*)(void);
    using KvChangeFn       = int (*)(const uint8_t* old_bytes, int old_len,
                                     int old_schema, int new_schema,
                                     uint8_t* buf, int buflen);
    GetKvFn            get_kv            = nullptr;
    SetKvFn            set_kv            = nullptr;
    KvSchemaVersionFn  kv_schema_version = nullptr;
    KvChangeFn         kv_change         = nullptr;

    // P2b-1: optional workflow table export (xi_workflow_abi.h). A table that
    // declares `main` is an entry on its own (no xi_inspect_entry needed).
    xi_script_workflows_fn workflows = nullptr;
    xi_script_set_workflow_calls_fn set_workflow_calls = nullptr;   // P2b-3, optional
    bool has_main_workflow = false;   // the table declares `main` (set by load_script)
    // The table as validated at load (null = no table export). Activation uses
    // THIS snapshot, never a second call of the export.
    std::shared_ptr<const std::vector<xi::wf::Decl>> wf_decls;

    bool ok() const { return handle && (inspect || inspect_tv || has_main_workflow); }
};

inline bool load_script(const std::string& dll_path, LoadedScript& out, std::string& err) {
    // LOAD_LIBRARY_SEARCH_DEFAULT_DIRS keeps the app dir (OpenCV/turbojpeg/IPP are
    // deployed beside xinsp-backend.exe) + System32; LOAD_LIBRARY_SEARCH_USER_DIRS
    // honours the project folder the host added via AddDllDirectory, so a script's
    // statically-linked external dependency DLL can live in the project folder.
    // (CWD/PATH are dropped — same trade as the plugin loader; deps belong in the
    // app dir or the project folder, not on a wandering PATH.)
    // TODO(linux): dlopen + RPATH/$ORIGIN; no LOAD_LIBRARY_SEARCH analogue.
    HMODULE h = LoadLibraryExA(dll_path.c_str(), nullptr,
                               LOAD_LIBRARY_SEARCH_DEFAULT_DIRS |
                               LOAD_LIBRARY_SEARCH_USER_DIRS);
    if (!h) {
        DWORD e = GetLastError();
        err = "LoadLibrary failed (" + std::to_string(e) + ") for " + dll_path;
        return false;
    }
    out.handle = h;
    out.path   = dll_path;
    // ABI v13: a script DLL states the ABI it was built against. A DLL built
    // before v13 has no stamp and calls its entry with an int frame: refuse it
    // instead of running it with the wrong signature.
    {
        using AbiFn = int (*)(void);
        auto abi = reinterpret_cast<AbiFn>(GetProcAddress(h, "xi_script_abi_version"));
        const int v = abi ? abi() : 0;
        if (v != XI_ABI_VERSION) {
            err = abi ? "script DLL was built for ABI " + std::to_string(v) + ", this backend is ABI " +
                            std::to_string(XI_ABI_VERSION) + ": recompile the script (" + dll_path + ")"
                      : "script DLL has no xi_script_abi_version export (built before ABI " +
                            std::to_string(XI_ABI_VERSION) + "): recompile the script (" + dll_path + ")";
            FreeLibrary(h);
            out.handle = nullptr;
            return false;
        }
    }
    // Contract: every pointer below is OPTIONAL. Missing symbols stay null;
    // callers MUST null-check before invoking. The reset / param / instance /
    // use / trigger / kv thunks are all auto-generated by
    // xi_script_support.hpp — only present if the user's script actually uses
    // the corresponding header. Load fails only if BOTH entry symbols
    // (xi_inspect_entry AND xi_inspect_entry_tv) are absent — see the check
    // after the GetProcAddress block; either one alone is sufficient.
    out.inspect     = reinterpret_cast<LoadedScript::InspectFn>(GetProcAddress(h, "xi_inspect_entry"));
    out.inspect_tv  = reinterpret_cast<LoadedScript::InspectTvFn>(GetProcAddress(h, "xi_inspect_entry_tv"));
    out.list_params = reinterpret_cast<LoadedScript::ListParamsFn>(GetProcAddress(h, "xi_script_list_params"));
    out.set_param   = reinterpret_cast<LoadedScript::SetParamFn>(GetProcAddress(h, "xi_script_set_param"));
    out.reset            = reinterpret_cast<LoadedScript::ResetFn>(GetProcAddress(h, "xi_script_reset"));
    out.list_instances   = reinterpret_cast<LoadedScript::ListInstancesFn>(GetProcAddress(h, "xi_script_list_instances"));
    out.set_instance_def = reinterpret_cast<LoadedScript::SetInstanceDefFn>(GetProcAddress(h, "xi_script_set_instance_def"));
    out.refuse_instance = reinterpret_cast<LoadedScript::RefuseInstanceFn>(GetProcAddress(h, "xi_script_refuse_instance"));
    out.get_instance_def = reinterpret_cast<LoadedScript::GetInstanceDefFn>(GetProcAddress(h, "xi_script_get_instance_def"));
    out.exchange_instance = reinterpret_cast<LoadedScript::ExchangeInstanceFn>(GetProcAddress(h, "xi_script_exchange_instance"));
    out.set_use_callbacks = reinterpret_cast<LoadedScript::SetUseCallbacksFn>(GetProcAddress(h, "xi_script_set_use_callbacks"));
    out.set_use_push_pack_callback = reinterpret_cast<LoadedScript::SetUsePushPackCallbackFn>(GetProcAddress(h, "xi_script_set_use_push_pack_callback"));
    out.set_trigger_callbacks = reinterpret_cast<LoadedScript::SetTriggerCallbacksFn>(GetProcAddress(h, "xi_script_set_trigger_callbacks"));
    out.set_trigger_leader_callback = reinterpret_cast<LoadedScript::SetTriggerLeaderCallbackFn>(GetProcAddress(h, "xi_script_set_trigger_leader_callback"));
    out.set_status_callback = reinterpret_cast<LoadedScript::SetStatusCallbackFn>(GetProcAddress(h, "xi_script_set_status_callback"));
    out.set_owner_callbacks = reinterpret_cast<LoadedScript::SetOwnerCallbacksFn>(GetProcAddress(h, "xi_script_set_owner_callbacks"));
    out.set_run_ctx_callbacks = reinterpret_cast<LoadedScript::SetRunCtxCallbacksFn>(GetProcAddress(h, "xi_script_set_run_ctx_callbacks"));
    out.set_result_callback = reinterpret_cast<LoadedScript::SetResultCallbackFn>(GetProcAddress(h, "xi_script_set_result_callback"));
    out.set_result_attach_callback = reinterpret_cast<LoadedScript::SetResultCallbackFn>(GetProcAddress(h, "xi_script_set_result_attach_callback"));
    out.set_use_pack_callback = reinterpret_cast<LoadedScript::SetUsePackCallbackFn>(GetProcAddress(h, "xi_script_set_use_pack_callback"));
    out.get_kv               = reinterpret_cast<LoadedScript::GetKvFn>(GetProcAddress(h, "xi_script_kv_get"));
    out.set_kv               = reinterpret_cast<LoadedScript::SetKvFn>(GetProcAddress(h, "xi_script_kv_set"));
    out.kv_schema_version    = reinterpret_cast<LoadedScript::KvSchemaVersionFn>(GetProcAddress(h, "xi_script_kv_schema_version"));
    out.kv_change            = reinterpret_cast<LoadedScript::KvChangeFn>(GetProcAddress(h, "xi_script_kv_change"));
    out.workflows = reinterpret_cast<xi_script_workflows_fn>(GetProcAddress(h, "xi_script_workflows"));
    out.set_workflow_calls = reinterpret_cast<xi_script_set_workflow_calls_fn>(
        GetProcAddress(h, "xi_script_set_workflow_calls"));
    if (out.workflows) {
        // Parse ONCE; the validated declarations are kept and are exactly what
        // the host activates (the export is never called again).
        auto decls = std::make_shared<std::vector<xi::wf::Decl>>();
        std::string perr;
        if (!xi::wf::parse_table(out.workflows(), *decls, perr)) {
            err = "workflow table: " + perr;
            FreeLibrary(h);
            out.handle = nullptr;
            return false;
        }
        for (auto& d : *decls) if (d.name == "main") out.has_main_workflow = true;
        out.wf_decls = std::move(decls);
    }
    if (out.has_main_workflow && (out.inspect || out.inspect_tv)) {
        err = "script declares both XI_WORKFLOW(main) and an xi_inspect_entry: keep one";
        FreeLibrary(h);
        out.handle = nullptr;
        return false;
    }
    if (!out.inspect && !out.inspect_tv && !out.has_main_workflow) {
        err = "script missing xi_inspect_entry / xi_inspect_entry_tv export (or XI_WORKFLOW(main)); a script "
              "with only other named workflows still needs a main, e.g. an empty XI_INSPECT_ENTRY(t, frame) {}";
        FreeLibrary(h);
        out.handle = nullptr;
        return false;
    }
    // Optional OpenMP pool warmup (B2), exported by xi_script_support.hpp only in
    // /openmp builds. It MUST run here, after LoadLibraryExA has returned and the
    // loader lock is released — never from the DLL's static init: a parallel
    // region inside DllMain deadlocks (vcomp workers block on the loader lock for
    // DLL_THREAD_ATTACH while the master waits for them at the join barrier).
    // Absent (non-OpenMP build / older DLL) = skip. Every script load (first
    // load, hot-reload swap, runner) funnels through here, so all are covered.
    // We hand it the HOST's translator installer: the pool workers outlive the
    // script DLL (vcomp is pinned below), so their per-thread SEH translator must
    // live in a module that is never unloaded.
    using OmpWarmupFn = void (*)(void (*)(void));
    if (auto warm = reinterpret_cast<OmpWarmupFn>(GetProcAddress(h, "xi_script_omp_warmup")))
        warm(&xi::install_seh_translator);
#ifdef _WIN32
    // Pin the OpenMP runtime for the life of the process once any script has
    // pulled it in. The backend itself does not link vcomp, so the script DLL
    // holds its only reference: FreeLibrary of the last /openmp script would
    // unload vcomp140.dll while its persistent pool threads (spawned by the
    // warmup above or by any parallel region) are still parked inside it ->
    // access violation on the next scheduler tick. Pinning is idempotent and a
    // no-op when the module is not loaded (non-OpenMP script).
    // TODO(linux): libgomp — check whether dlclose of the last -fopenmp script
    // has the same hazard (RTLD_NODELETE on a dlopen of libgomp would pin it).
    for (const char* omp_rt : {"vcomp140.dll", "vcomp140d.dll"}) {
        HMODULE pinned = nullptr;
        GetModuleHandleExA(GET_MODULE_HANDLE_EX_FLAG_PIN, omp_rt, &pinned);
    }
#endif
    out.owner_id = ImagePool::alloc_owner_id();
    // Take ownership of the module via a refcounted lifetime token. Teardown
    // (owner-sweep + FreeLibrary) is deferred to the deleter so it runs only
    // after the last copy — including any in-flight detached inspect that
    // snapshotted this LoadedScript — has been released.
    ImagePoolOwnerId oid = out.owner_id;
    out.module_lifetime = std::shared_ptr<void>(h, [oid](void* m) {
        // A shared_ptr deleter must never throw, and may run late (during static
        // destruction, if the last copy is dropped then) — swallow any exception.
        // The pool sweep itself is safe unconditionally: the ImagePool singleton
        // is intentionally leaked (ImagePool::instance), never destroyed.
        try {
            if (oid != 0) {
                int swept = ImagePool::instance().release_all_for(oid);
                if (swept > 0) {
                    std::fprintf(stderr,
                        "[xinsp2] script unload: swept %d leaked image handle(s)\n",
                        swept);
                }
                // Pack-plane analogue (slot bridge; no-op until install_pack_abi):
                // reclaim sealed-pack refs the script retained and never released.
                int fswept = ImagePool::sweep_packs_for(oid);
                if (fswept > 0) {
                    std::fprintf(stderr,
                        "[xinsp2] script unload: swept %d leaked pack ref(s)\n",
                        fswept);
                }
            }
            if (m) FreeLibrary(static_cast<HMODULE>(m));
        } catch (...) { /* deleter must not throw */ }
    });
    return true;
}

// U2 (docs/new_gen/16) — attempt a typed code_change migration of the kv store
// across a hot-reload (the kv channel's whole migrate path; the Record-channel
// migrate_state it once sat beside was removed at THE CUT). `old_bytes`
// is the retiring DLL's serialized kv store (canonical mp; may contain NULs —
// held in a std::string as a plain byte bag). On success fills `out` with the
// migrated bytes for the host to set_kv. Returns false when the hook is absent
// OR declines (0) — the caller then DROPS, exactly like the Record channel.
inline bool migrate_kv(const LoadedScript& s, const std::string& old_bytes,
                       int old_schema, int new_schema, std::string& out) {
    if (!s.kv_change) return false;
    std::vector<uint8_t> buf(64 * 1024);
    int n = s.kv_change((const uint8_t*)old_bytes.data(), (int)old_bytes.size(),
                        old_schema, new_schema, buf.data(), (int)buf.size());
    if (n < 0) {
        buf.resize((size_t)(-(int64_t)n) + 1024);
        n = s.kv_change((const uint8_t*)old_bytes.data(), (int)old_bytes.size(),
                        old_schema, new_schema, buf.data(), (int)buf.size());
    }
    if (n <= 0) return false;   // absent-shaped / declined -> caller drops
    out.assign((const char*)buf.data(), (size_t)n);
    return true;
}

inline void unload_script(LoadedScript& s) {
    // Drop THIS slot's reference to the module. The owner-sweep + FreeLibrary
    // happen in module_lifetime's deleter when the LAST live copy is released
    // — deferring teardown past any in-flight detached run that snapshotted the
    // script by value (see LoadedScript::module_lifetime). In the common case
    // (no in-flight copy) this drops the last ref and tears down synchronously,
    // matching the previous behaviour.
    s = LoadedScript{};
}

} // namespace xi::script
