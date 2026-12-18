//
// service_main.cpp — xinsp-backend.exe entry point (M2 skeleton).
//
// Responsibilities in this milestone:
//   - parse --port
//   - start the WS server
//   - handle cmd: ping, version, shutdown
//   - echo anything else as an error rsp
//
// M3 adds run + vars. M4 adds previews. M5 adds compile_and_load.
//

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cstdio>
#include <csignal>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <exception>
#include <fstream>
#include <map>
#include <set>
#include <mutex>
#include <random>
#include <typeinfo>
#include <sstream>
#include <string>
#include <string_view>
#include <unordered_map>
#include <unordered_set>
#include <vector>

#include <yyjson.h>
// (The SDK umbrella <xi/xi.hpp> is intentionally NOT included — it pulls the
//  script-side SDK headers (xi_param/xi_io/xi_state/xi_result/xi_async) the
//  backend binary never needs. Only the core headers it actually uses are
//  included below.)
#include <xi/xi_image.hpp>
#include <xi/xi_cli_args.hpp>
// [v12 THE CUT — <xi/xi_jpeg.hpp> (in-core encoder) include removed; encode is
//  now capability-only via xi.jpeg.encode.]
#include <xi/xi_jpeg_cap.hpp>    // polaris2 ENCODE eviction: compress_sink delegates to xi.jpeg.encode
#include <xi/xi_protocol.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_certify.hpp>      // Part III G1: --certify-plugin child mode (scan/certification isolation)
#include <xi/xi_cap_abi.hpp>      // capability plane pilot (doc 14): service fault-note/culprit hooks
#include <xi/xi_pack_abi.hpp>     // install_pack_abi at init (plugin-free pack plane)
#include <xi/xi_project.hpp>
#include <xi/xi_owner_lock.hpp>     // F5: advisory single-writer stamp on the project folder
#include <cassert>
#include <xi/xi_trigger_bus.hpp>
#include <xi/xi_inflight_runs.hpp>   // xi::InflightRuns (detached-run lifetime owner)
#include <xi/xi_last_words.hpp>      // xi::LastWords (the watchdog's log and exit)
#include <xi/xi_emit_gate.hpp>       // xi::EmitGate / xi::EmitTurn (ordered-emit gate)
#include <xi/xi_metrics.hpp>         // OQ-7a: frame counters + latency histogram (cmd:metrics)
#include <xi/xi_script_compiler.hpp>
#include <xi/xi_toolchain.hpp>       // lens 2#6: VS toolchain / override subsystem (extracted)
#include <xi/xi_script_loader.hpp>
#include <xi/xi_ws_server.hpp>

#include <condition_variable>
#include <csignal>
#include <filesystem>
#include <thread>

#ifdef _WIN32
#  ifndef NOMINMAX
#    define NOMINMAX
#  endif
#  ifndef WIN32_LEAN_AND_MEAN
#    define WIN32_LEAN_AND_MEAN
#  endif
#  include <windows.h>
#endif

namespace xp = xi::proto;

#include "service_cmds.hpp"
#include "service_identity.hpp"
#include "service_audit.hpp"
#include <xi/xi_event_journal.hpp>
#include <xi/xi_wf_gate.hpp>         // CommitGate::on_park = wd_on_park_
#include "service_config.hpp"
#include <xi/xi_assets.hpp>
#include <xi/xi_health.hpp>

// The Engine struct + all shared globals/structs/constants/helpers moved to the
// PRIVATE header service_state.hpp / service_cmds.hpp (behavior-preserving split). The single
// DEFINITION of g_eng lives HERE (this TU); every other service_*.cpp sees it via
// `extern Engine g_eng;` in the header.
//
// pimpl seam: the Engine's two heaviest by-value members — the PluginManager and
// the LoadedScript — live in this opaque impl, so service_state.hpp forward-declares
// them instead of pulling xi_plugin_manager.hpp / xi_script_loader.hpp into every
// service_*.cpp TU. The impl, the out-of-line Engine ctor/dtor, and the
// plugin_mgr()/script() accessors are ALL defined HERE (this TU sees both full
// definitions via the includes above), which is what lets the unique_ptr<EngineImpl>
// member's implicit teardown compile against the complete type.
struct Engine::EngineImpl {
    xi::PluginManager        plugin_mgr;
    xi::script::LoadedScript script;
};
Engine::Engine() : impl_(std::make_unique<EngineImpl>()) {}
Engine::~Engine() = default;
xi::PluginManager&        Engine::plugin_mgr() { return impl_->plugin_mgr; }
xi::script::LoadedScript& Engine::script()     { return impl_->script; }

Engine g_eng;


// Loaded user script state. When null, cmd:run returns an error.

// [v12 THE CUT — the Record persistent-state channel (persistent_state_json +
//  xi_script_state_schema_version) was DELETED. Cross-frame script state is now
//  the kv channel (persistent_kv_bytes + XI_KV_SCHEMA / migrate_kv), doc 16.]

// Cache of every successful `cmd:set_param` value the backend pushed
// into the live script. compile_and_load replays these into the new
// DLL via xi_script_set_param so user-tuned slider values aren't
// silently reset to file-scope defaults across a recompile. Keyed by
// param name → JSON-encoded scalar (number / bool / string token,
// same shape as set_param's `value` arg). Protected by g_eng.script_mu.

// Cache of every successful script-side `cmd:set_instance_def` def the
// backend pushed into the live script. Exact sibling of g_eng.param_cache:
// script-declared xi::Instance objects live in the script DLL's OWN
// registry and their file-scope ctors re-seed the SOURCE default def on
// every reload, so without replaying the operator-tuned/taught/calibrated
// def the hot-recompile loop silently reverts each instance to its source
// default. Keyed by instance name → def JSON (same shape as set_instance_def's
// `def` arg). Only the SCRIPT-instance path is cached — backend plugin-manager
// instances persist via InstanceRegistry across a script recompile. Protected
// by g_eng.script_mu like g_eng.param_cache.

// --- xi::use() callback implementations ---
// These are called FROM the script DLL back INTO the backend, routing
// process/exchange/grab to the backend's InstanceRegistry.

#include <xi/xi_use.hpp>
#include <xi/xi_seh.hpp>
#include <xi/xi_crash_dump.hpp>   // xi::crash:: minidump + breadcrumb forensics (extracted leaf)

using xi::seh_exception;
// (seh translation installed via xi::install_seh_translator() — portable shim)

// ---- host_api callback surface (sinks/trigger/owner/watchdog-slot)
//      extracted to service_sinks.cpp -----------------------------------------

// ---- status registry + per-run result extracted to service_result.cpp -------
// ---- Comms ------------------------------------------------------------------
// The out-of-process comms gateway + the xi::comms script API were removed: PLC
// I/O is now a plugin concern (a comm plugin owns the socket), and the BE-crash
// "go safe" case is the plugin's own sidecar process (it watches the BE and
// sends the line-safe message on death). See docs/archive/comms-gateway.md.

// Forward-declare: runs one inspection cycle (drives sinks + emits the run result).
// If run_id == 0, auto-generates one. frame_hint is passed to inspect().
// frame_path (optional) is carried on the A4 explicit per-run context
// (RunContextScope); readable inside the script as
// `xi::current_frame_path()`. Empty string means none.
// run_one_inspection declared (with default args) in service_cmds.hpp.

// Path resolution for the script compiler. Backend derives its own dir at
// startup and uses that to locate the xi headers we ship alongside the exe.
// Accelerator install roots, probed once at startup. Empty string =
// not installed → user scripts fall back to portable C++ for that path.
// vcvars64.bat override (empty = let the compiler auto-find via auto_find_vcvars).
// Canonical folder of the currently-open project (the one the user edits — NOT
// any .xinsp_work scratch). Set on open_project; used to read/write the
// per-project "toolchain" override block in its project.json.
// The xi include dir derived from the exe location at startup. Kept separate from
// g_eng.include_dir so a project override can point elsewhere yet we can always fall
// back to the shipped headers.

// IntelliSense config: the C/C++ extension (Microsoft) has no way to know our
// compile flags — inspect.cpp / plugin .cpp are compiled by the backend, not by
// CMake — so #include <xi/xi.hpp> and <opencv2/...> light up red. The fix (a
// c_cpp_properties.json mirroring the compiler's include set) is now written by
// the VS Code EXTENSION, which reads the resolved paths via cmd:toolchain_health.
// The core no longer touches .vscode — it only EXPOSES the paths (below).

// ---- toolchain resolution / script-deps / DLL-search / crash-breadcrumbs
//      extracted to service_toolchain.cpp ------------------------------------

// T2: set at the end of controlled_shutdown_teardown_ so the console-control
// handler can wait for a clean teardown before the OS force-terminates on a
// window close / logoff / shutdown (which give only a short grace window).

// CLI/env arg parsing (get_exe_dir / parse_port / parse_host / parse_watchdog_ms
// / parse_auth_secret / parse_str_flag / has_flag / parse_autostart_fps /
// parse_extra_plugin_dirs) moved to xi/xi_cli_args.hpp (namespace xi::cli).

double now_seconds() { return xi::wall_us() / 1e6; }   // wall: pong ts

// Commands and replies are synchronous on the poll thread, including conn 0.
static std::filesystem::path machine_dir;
static xi::identity::Policy policy;
static thread_local std::string command_error;
static thread_local bool command_failed = false;   // set by send_rsp_err; the audit's `ok`
static thread_local int64_t command_run_id = -1;    // run_id a command launched (correlates run_result)

void note_command_run_id_(int64_t run_id) { command_run_id = run_id; }

void send_rsp_ok(xi::ws::Server& srv, int64_t id, std::string data_json) {
    xp::Rsp r;
    r.id = id;
    r.ok = true;
    r.data_json = std::move(data_json);
    srv.reply_text(r.to_json());   // to the requesting connection only (an observer must not see another client's replies)
}

// Ring buffer of recent error messages so an AI / scripted client can
// correlate a synchronous cmd with any side-channel errors that might
// have raced in (run-thread crashes, log-level=error from background
// activity, etc). Three error channels exist
// in the protocol — rsp.error (sync), `event` (async), `log`
// level=error (async) — and the WS spec doesn't carry cmd_id /
// run_id on the async two. Until that's fixed protocol-wide, this
// ring lets the client pull "anything error-shaped that happened
// in the last minute" with a single query.
// kRecentErrorsCap moved to service_state.hpp.
int64_t now_ms_() { return xi::wall_ms(); }   // wall: RecentError ts

void push_recent_error(std::string source, std::string message,
                              int64_t cmd_id, int64_t run_id) {
    RecentError e{ now_ms_(), std::move(source), std::move(message), cmd_id, run_id };
    std::lock_guard<std::mutex> lk(g_eng.recent_errors_mu);
    g_eng.recent_errors.push_back(std::move(e));
    while (g_eng.recent_errors.size() > kRecentErrorsCap) g_eng.recent_errors.pop_front();
}

void send_rsp_err(xi::ws::Server& srv, int64_t id, std::string err) {
    xp::Rsp r;
    r.id = id;
    r.ok = false;
    command_failed = true;
    command_error = err.substr(0, xi::audit::Record::limit);
    r.error = err;
    srv.reply_text(r.to_json());
    push_recent_error("rsp", std::move(err), id);
}

// Error rsp carrying a data payload (compile diagnostics, partial-commit
// results, recipe warnings). Wave-2 #2: this overload OWNS the recent-errors
// push — before it existed, handlers hand-built xp::Rsp{ok:false, data_json}
// and 3 of 6 sites (compile failed / export failed / recompile failed) forgot
// push_recent_error, so those failures never surfaced in cmd:recent_errors.
void send_rsp_err(xi::ws::Server& srv, int64_t id, std::string err, std::string data_json) {
    xp::Rsp r;
    r.id = id;
    r.ok = false;
    command_failed = true;
    command_error = err.substr(0, xi::audit::Record::limit);
    r.error = err;
    r.data_json = std::move(data_json);
    srv.reply_text(r.to_json());
    push_recent_error("rsp", std::move(err), id);
}

// Send a log {level:error, msg:...} AND record it in the recent-error
// ring so cmd:recent_errors can surface it. Most error logs go
// through this; a few legacy sites still build the LogMsg inline —
// migrating them to this helper is mechanical and ongoing.
void emit_error_log(xi::ws::Server& srv, const std::string& msg,
                           int64_t run_id) {
    xp::LogMsg lm; lm.level = "error"; lm.msg = msg;
    srv.send_text(lm.to_json());
    push_recent_error("log", msg, /*cmd_id=*/0, run_id);
}

// send_hello (the per-connection hello carrying the seat) lives in service_seat.cpp.


// (seh_exception and seh_translator defined above, before use_process_cb)

// ---- single-frame inspection cycle extracted to service_inspect.cpp ---------

// ---- Dispatch groups / pool lifecycle / trigger sink / teardown / instance-state
//      extracted to service_dispatch.cpp ------------------------------------

// ============================================================================
// WS command handlers  (TASTE refactor, lens 2#2): the former handle_command
// if/else-if god-chain, split into one named handler per command + a dispatch
// table (g_cmd_table).  Each handler body is byte-identical to the arm it came
// from; only the control-flow wrapper changed.  Grouped by capability below.
// Uniform signature: (xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed)
// -- bodies reference srv / id / parsed->args_json exactly as the arms did.
// ============================================================================

// ---- script lifecycle (compile_and_load + hot-swap) extracted to service_cmd_script.cpp ----
// ---- project + working-copy lifecycle + ping/version/shutdown extracted to service_cmd_project_lc.cpp ----
// ---- dispatch-control handlers extracted to service_cmd_dispatch.cpp --------
// ---- observability handlers extracted to service_cmd_observability.cpp ------
// ---- project-CRUD handlers extracted to service_cmd_project.cpp ------------
// ---- plugin-mgmt handlers extracted to service_cmd_plugin.cpp --------------

// Dispatch table: command name -> handler.  Replaces the if/else-if chain.
static void cmd_machine_info_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
    auto user = srv.current_identity();
    auto path = machine_dir.u8string();
    send_rsp_ok(srv, id, xi::Json::object()
        .set("machine_dir", std::string(path.begin(), path.end()))
        .set("principal", user.principal).set("role", user.role).dump());
}

// ---- config choke point (production-ready-core.md §2.2/§2.3) ----------------
// History I/O is serialized inside xi::config::History; the audit writer is
// multi-producer. Control thread only.
static xi::config::History config_history;
static std::atomic<bool> config_history_open{false};
// Targets saved into the working copy's scratch since the last commit/discard:
// a commit_working_copy makes exactly these (plus the instances it saves and the
// removals it mirrors) persisted. Command thread only.
static std::set<std::string> config_wc_pending;

std::string config_principal_(xi::ws::Server& srv) { return srv.current_identity().principal; }

// History identity of the open project: its canonical folder, normalized.
std::string config_project_() { return xi::config::project_id(g_eng.project_folder); }

void config_begin_session_() { config_history.begin_session(); }

uint64_t config_gen_(const std::string& target) { return config_history.gen(config_project_(), target); }

std::string with_def_gen_(std::string json_obj, uint64_t gen) {
    if (json_obj.empty() || json_obj.front() != '{') json_obj = "{}";
    std::string field = "\"def_gen\":" + std::to_string(gen);
    if (json_obj.size() > 2) field += ',';
    return json_obj.insert(1, field);
}

// P4a: the machine base-override store (production-ready-core.md §3.1).
static xi::override_::Store g_machine_overrides;
xi::override_::Store& machine_overrides_() { return g_machine_overrides; }

static std::optional<std::string> canonical_or_raw_(std::optional<std::string> def) {
    if (!def) return def;
    if (auto c = xi::config::canonical(*def)) return c;
    return def;   // not JSON: kept verbatim (still hashed and stored)
}

// SHA-256 of the DLL `target` runs; "" for a script instance / $target / gone. Hashed once
// per loaded image: Windows locks the file while it is mapped, so the file still is what
// was loaded when the first change is recorded.
static std::string config_plugin_dll_(const xi::CAbiInstanceAdapter* a) {
    if (!a) return {};
#ifdef _WIN32
    const HMODULE m = a->module();
    if (!m) return {};
    std::wstring path(32768, L'\0');
    path.resize(GetModuleFileNameW(m, path.data(), (DWORD)path.size()));
    const auto* base = reinterpret_cast<const char*>(m);
    const auto* nt = reinterpret_cast<const IMAGE_NT_HEADERS*>(base + reinterpret_cast<const IMAGE_DOS_HEADER*>(base)->e_lfanew);
    std::error_code ec;
    const auto when = std::filesystem::last_write_time(path, ec).time_since_epoch().count();
    // The link stamp and size of the MAPPED image: a later build loaded at this address differs.
    const std::string key = std::to_string((uintptr_t)m) + "/" + std::to_string(nt->FileHeader.TimeDateStamp) + "/" +
                            std::to_string(nt->OptionalHeader.SizeOfImage) + "/" + std::to_string(when) + "/" +
                            xi::config::detail::u8(path);
    static std::mutex mu;
    static std::map<std::string, std::string> known;
    std::lock_guard<std::mutex> lk(mu);
    auto& h = known[key];
    if (h.empty()) h = xi::sha256::sha256_file(xi::config::detail::u8(path));
    return h;
#else
    // TODO(linux): dlinfo(RTLD_DI_LINKMAP) for the path; until then the build is unknown.
    return {};
#endif
}

static thread_local uint64_t t_config_began = 0;
static uint64_t config_now_() { auto* j = journal_(); return j ? j->next_seq() : 0; }
ConfigBegan::ConfigBegan() : outer(t_config_began) { if (!outer) t_config_began = config_now_(); }
ConfigBegan::~ConfigBegan() { t_config_began = outer; }
void ConfigBegan::drained() { if (t_config_began) t_config_began = config_now_(); }

std::string config_plugin_of_(const std::string& target) {
    if (target.empty() || target.front() == '$') return {};
    if (auto inst = xi::InstanceRegistry::instance().find(target)) return inst->plugin_name();
    return {};   // script-declared instance (no plugin) or gone
}

// Rule (review #6): a change that went live always consumes a generation. When the
// history write fails the generation still bumps in memory, the reply carries it,
// the audit record gets `history_error`, and stderr says so loudly. With history
// disabled (startup failure / another backend owns the dir) or no generation left to
// reserve, def_gen is 0 and the audit record says why.
// Order: the def_gen and the wf_gen of every workflow that uses the target become
// current in memory FIRST, then come the file writes — a run that starts while the
// disk is busy already reports the new wf_gen.
uint64_t apply_config_change_(const std::string& principal, const std::string& target, const std::string& op,
                              std::optional<std::string> old_def, std::optional<std::string> new_def,
                              const ConfigExtra& extra) {
    xi::config::Record rec;
    rec.boot_id = g_eng.boot_id;
    rec.principal = principal;
    rec.project = extra.project ? *extra.project : config_project_();
    rec.target = target;
    rec.plugin = extra.plugin ? *extra.plugin : config_plugin_of_(target);
    rec.op = op;
    rec.from = extra.from;
    rec.layer = extra.layer;
    rec.old_def = canonical_or_raw_(std::move(old_def));
    rec.new_def = canonical_or_raw_(std::move(new_def));
    rec.ok = extra.ok;
    rec.error = extra.error;
    rec.warning = extra.warning;
    rec.began_seq = t_config_began;
    rec.wf_gens = extra.wf_gens;
    const auto live = target.empty() || target.front() == '$' ? nullptr : xi::InstanceRegistry::instance().find(target);
    const auto* adapter = dynamic_cast<const xi::CAbiInstanceAdapter*>(live.get());
    // A capability provider is reached through a plugin or the script by capability name,
    // so no use-trace shows who depends on it: like a param, it moves every workflow. One
    // that is gone now was one before.
    bool provider = target.rfind("@auto:", 0) == 0;
    {
        static std::mutex mu;
        static std::set<std::string> known;
        std::lock_guard<std::mutex> lk(mu);
        const auto key = rec.project + '\x1f' + target;
        if (adapter && xi::CapRegistry::instance().provides(adapter->owner_id())) known.insert(key);
        provider = provider || known.count(key) != 0;
        if (!adapter) known.erase(key);
    }
    std::optional<xi::config::History::Reserved> res;
    if (rec.ok && config_history_open.load()) {
        res = config_history.reserve(rec.project, target, rec.plugin, op, principal, rec.new_def,
                                     extra.persisted, extra.from, extra.keep_hash, extra.layer, config_plugin_dll_(adapter),
                                     extra.key.empty() ? g_machine_overrides.key(target) : extra.key);
        rec.def_gen = res->e.def_gen;
    } else if (rec.ok) {
        rec.def_gen = 0;
        rec.history_error = "config history unavailable";
    } else {
        rec.def_gen = config_history_open.load() ? config_history.gen(rec.project, target) : 0;   // unchanged
    }
    // P2b-3: a new def generation of an instance moves wf_gen of every workflow
    // that uses it (§1.3). P4b: a script param and a script-declared instance (no plugin)
    // are read by script code without a use-trace, so they move every workflow's.
    // "$script" has its own generations (record_script).
    // An asset's new version changes no run: a def names the bytes it uses.
    const bool asset = xi::config::is_asset_target(target);
    const bool used = rec.ok && rec.def_gen && !target.empty() && target != "$script" && !asset;
    if (rec.ok && !asset) {
        for (auto* d : {&rec.old_def, &rec.new_def})
            if (*d && !xi::assets::refs_of(**d).empty()) { assets_note_change_(); break; }
        // A def that did not go through a check: an exchange command put it in place.
        xi::assets::Hold hold;
        std::string why;
        if (rec.new_def && !xi::assets::store().hold(*rec.new_def, hold, why))
            rec.warning += (rec.warning.empty() ? "" : "; ") + why;
    }
    const bool script_wide = target.rfind("$param:", 0) == 0 || rec.plugin.empty() || provider;
    const uint64_t gen = rec.ok ? rec.def_gen : 0;
    const bool note = rec.ok && !extra.keep_hash, persisted = extra.persisted;
    auto record = [rec = std::move(rec), res = std::move(res), note, persisted](const std::map<std::string, uint64_t>& wf_gens) mutable {
        if (rec.ok && rec.wf_gens.empty()) rec.wf_gens = wf_gens;
        if (res) rec.history_error = config_history.write(*res);
        if (res && !rec.history_error.empty())
            std::fprintf(stderr, "[xinsp2] ERROR: config change '%s' on '%s' is LIVE as def_gen %llu but its "
                         "history entry was NOT written: %s\n", rec.op.c_str(), rec.target.c_str(),
                         (unsigned long long)rec.def_gen, rec.history_error.c_str());
        if (auto* j = journal_()) j->append(xi::journal::kConfig, rec.line());
        if (note) unsaved_note_(rec.target, rec.plugin, rec.op, rec.principal, rec.new_def, rec.def_gen, persisted);
    };
    if (extra.batch) {
        if (used) extra.batch->causes.push_back({target, gen, script_wide});
        extra.batch->writes.push_back(std::move(record));
        return gen;
    }
    xi::config::History::WfBump bump;
    if (used) bump = wf_defs_changed_({{target, gen, script_wide}}, extra.from);
    record(bump.gens);
    config_write_workflows_(bump);
    return gen;
}

xi::config::History::WfBump config_reserve_workflows_(
        const std::map<std::string, std::vector<xi::config::History::Dep>>& workflows,
        const std::vector<xi::config::History::Cause>& causes) {
    if (workflows.empty() || !config_history_open.load()) return {};
    return config_history.reserve_workflows(config_project_(),
        g_eng.script_generation.load(std::memory_order_relaxed), workflows, causes);
}

void config_write_workflows_(const xi::config::History::WfBump& bump) {
    if (bump.gens.empty()) return;
    const std::string err = config_history.append_workflows(bump);
    if (!err.empty())
        std::fprintf(stderr, "[xinsp2] ERROR: new workflow generations are live but were NOT written to the "
                     "history: %s\n", err.c_str());
    wf_reconcile_async_();   // workflow_state carries the new wf_gen, after the config record
}

void config_batch_publish_(ConfigBatch& b) {
    if (!b.causes.empty()) b.bump = wf_defs_changed_(b.causes, {});
    b.causes.clear();
}
void config_batch_write_(ConfigBatch& b) {
    for (auto& w : b.writes) w(b.bump.gens);
    b.writes.clear();
    config_write_workflows_(b.bump);
    b.bump = {};
}

// Record the effective def of `name` when it differs from its history head (after
// a restore/rebuild that may have changed it). Returns the new gen, or 0 when
// nothing was recorded.
uint64_t config_reconcile_(const std::string& principal, const std::string& name, const std::string& op,
                           const std::string& warning) {
    auto now = canonical_or_raw_(snapshot_def_(name));
    if (!now) return 0;
    const auto project = config_project_();
    std::optional<std::string> old;
    std::string old_hash;
    bool same_build = true;
    if (config_history_open.load()) {
        if (auto h = config_history.head(project, name)) {
            old_hash = h->hash;
            std::string err;
            old = config_history.def_of(*h, err);
            const auto inst = xi::InstanceRegistry::instance().find(name);
            same_build = h->session == config_history.session() &&
                         h->dll == config_plugin_dll_(dynamic_cast<const xi::CAbiInstanceAdapter*>(inst.get()));
        }
    }
    const auto hash = xi::sha256::sha256_bytes(now->data(), now->size());
    if (hash == old_hash && same_build && warning.empty()) return 0;
    ConfigExtra extra;
    extra.warning = warning;
    return apply_config_change_(principal, name, op, std::move(old), std::move(now), extra);
}

void config_sync_providers_(const std::string& principal) {
    if (!config_history_open.load()) return;
    std::set<std::string> live;
    for (auto& p : g_eng.plugin_mgr().machine_provider_plugins()) live.insert("@auto:" + p);
    for (auto& t : live) config_reconcile_(principal, t, "machine_provider");
    for (auto& [t, plugin] : config_history.live_targets(config_project_())) {
        if (t.rfind("@auto:", 0) != 0 || live.count(t)) continue;
        ConfigExtra extra;
        extra.plugin = plugin;
        extra.persisted = true;
        apply_config_change_(principal, t, "machine_provider", std::nullopt, std::nullopt, extra);
    }
}

void config_drop_gone_(const std::string& principal, const char* op) {
    if (!config_history_open.load()) return;
    const auto& have = g_eng.plugin_mgr().project().instances;
    for (auto& [t, plugin] : config_history.live_targets(config_project_())) {
        if (plugin.empty() || t.starts_with("@") || have.count(t)) continue;
        ConfigExtra extra;
        extra.plugin = plugin;
        extra.persisted = true;   // a working copy had it, the project never did
        if (const auto h = config_head_(config_project_(), t)) extra.key = h->id();
        apply_config_change_(principal, t, op, std::nullopt, std::nullopt, extra);
    }
}

void config_sync_script_(const std::string& principal) {
    if (!config_history_open.load()) return;
    const auto project = config_project_();
    ConfigBatch batch;   // written, but not published: the swap already moved every workflow
    std::map<std::string, std::optional<std::string>> now;
    for (auto& [t, plugin] : config_history.live_targets(project))
        if (t.rfind("$param:", 0) == 0 || (t != "$script" && plugin.empty())) now[t] = std::nullopt;
    std::set<std::string> saved;   // these values came from project.json
    for (auto& [n, p] : live_params_()) {
        now["$param:" + n] = "{\"value\":" + p.value + "}";
        std::lock_guard<std::mutex> lk(g_eng.script_mu);
        if (g_eng.param_cache.count(n) && g_eng.saved_param_types.count(n) && !g_eng.saved_param_warned.count(n) &&
            !g_eng.plugin_mgr().has_working_copy())
            saved.insert("$param:" + n);
    }
    for (auto& n : script_instances_())
        if (!xi::InstanceRegistry::instance().find(n)) now[n] = snapshot_def_(n);
    for (auto& [t, def] : now) {
        def = canonical_or_raw_(std::move(def));
        const auto h = config_history.head(project, t);
        const bool known = h && h->session == config_history.session();
        if (known && h->hash == (def ? xi::sha256::sha256_bytes(def->data(), def->size()) : std::string())) continue;
        ConfigExtra extra;
        extra.batch = &batch;
        extra.plugin = std::string();
        extra.persisted = !h || saved.count(t);   // the script's own value, or the saved one
        std::string err;
        if (h && !known) unsaved_lost_(h, def);
        apply_config_change_(principal, t, "compile_and_load",
                             known && !h->hash.empty() ? config_history.def_of(*h, err) : std::nullopt, std::move(def), extra);
    }
    batch.causes.clear();
    config_batch_write_(batch);
}

void config_mark_persisted_(const std::set<std::string>& targets, bool removed) {
    if (!config_history_open.load()) return;
    try { config_history.mark_persisted(config_project_(), targets, removed); }
    catch (const std::exception& e) {
        std::fprintf(stderr, "[xinsp2] WARNING: config history persisted flag not written: %s\n", e.what());
    }
}

std::optional<xi::config::Entry> config_head_(const std::string& project, const std::string& target) {
    return config_history_open.load() ? config_history.head(project, target) : std::nullopt;
}
std::optional<std::string> config_entry_def_(const xi::config::Entry& e, std::string& err) { return config_history.def_of(e, err); }
std::vector<xi::config::Entry> config_asset_heads_(const std::string& project) {
    return config_history_open.load() ? config_history.asset_heads(project) : std::vector<xi::config::Entry>{};
}
std::vector<xi::config::Entry> config_asset_users_() {
    return config_history_open.load() ? config_history.asset_users(config_project_()) : std::vector<xi::config::Entry>{};
}

void config_wc_note_saved_(const std::string& target) { config_wc_pending.insert(target); }
void config_wc_commit_(std::set<std::string> saved) {
    saved.insert(config_wc_pending.begin(), config_wc_pending.end());
    config_wc_pending.clear();
    for (auto& e : config_asset_heads_(config_project_())) saved.insert(e.instance);   // the folder went along
    config_mark_persisted_(saved, /*removed=*/true);
}
void config_wc_discard_() { config_wc_pending.clear(); }

std::optional<std::string> config_def_at_(const std::string& target, uint64_t gen, std::string& err,
                                          std::string* plugin) {
    if (!config_history_open.load()) { err = "config history unavailable"; return std::nullopt; }
    return config_history.def_at(config_project_(), target, gen, err, plugin);
}

uint64_t config_record_script_(const std::string& principal, int64_t script_generation,
                               const xi::config::SourceSnapshot& src, const std::string& dll, uint64_t* wf_gen,
                               const std::vector<std::string>& workflows,
                               std::map<std::string, uint64_t>* wf_gens) {
    const auto project = config_project_();
    std::optional<std::string> old_def;
    if (config_history_open.load()) {
        if (auto h = config_history.head(project, "$script"); h && !h->hash.empty()) {
            std::string err;
            old_def = config_history.def_of(*h, err);
        }
    }
    xi::config::History::Script s;
    ConfigExtra extra;
    extra.plugin = std::string();
    try {
        if (config_history_open.load())
            s = config_history.record_script(project, script_generation, src, std::filesystem::u8path(dll), principal,
                                             workflows);
    } catch (const std::exception& e) {
        // The swap is live: still a change (history_error-style warning), not a failure.
        extra.warning = std::string("script history write failed: ") + e.what();
        std::fprintf(stderr, "[xinsp2] ERROR: %s\n", extra.warning.c_str());
        s.source_hash = src.hash;
    }
    if (wf_gen) *wf_gen = s.wf_gen;
    if (wf_gens) *wf_gens = s.wf_gens;
    extra.wf_gens = s.wf_gens;
    auto def = xi::Json::object();
    def.set("script_generation", (int64_t)script_generation);
    if (s.source_hash.empty()) def.set_null("source_hash"); else def.set("source_hash", s.source_hash);
    if (s.dll_hash.empty()) def.set_null("dll_hash"); else def.set("dll_hash", s.dll_hash);
    config_sync_script_(principal);   // after the marks of the new generations: these entries are theirs
    unsaved_script_();
    return apply_config_change_(principal, "$script", "compile_and_load", std::move(old_def), def.dump(), extra);
}

// history {instance, project?, limit}: the index entries of one target in the open
// project (or `project`, a project folder), oldest first.
static void cmd_history_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    auto name = xp::get_string_field(cmd->args_json, "instance");
    if (!name) return send_rsp_err(srv, id, "history: missing instance");
    double n = xp::get_number_field(cmd->args_json, "limit").value_or(50);
    if (!(n >= 0)) return send_rsp_err(srv, id, "history: expected nonnegative limit");
    if (!config_history_open.load()) return send_rsp_err(srv, id, "config history unavailable");
    auto proj = xp::get_string_field(cmd->args_json, "project");
    const auto project = proj ? xi::config::project_id(*proj) : config_project_();
    auto out = config_history.entries_json(project, *name, size_t(std::min(n, 10000.0)));
    std::string head = "{\"project\":";
    xp::json_escape_into(head, project);
    head += ",\"instance\":";
    xp::json_escape_into(head, *name);
    head += ",";
    send_rsp_ok(srv, id, head + out.substr(1));
}

// get_history_def {instance, gen}: the stored def of one generation in the open
// project, verified against its hash.
static void cmd_get_history_def_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    auto name = xp::get_string_field(cmd->args_json, "instance");
    auto gen = xp::get_number_field(cmd->args_json, "gen");
    if (!name || !gen || !(*gen >= 1)) return send_rsp_err(srv, id, "get_history_def: expected {instance, gen >= 1}");
    std::string err, plugin;
    auto def = config_def_at_(*name, (uint64_t)*gen, err, &plugin);
    if (def && !xi::config::canonical(*def)) { def.reset(); err = "the stored def is not JSON"; }
    if (!def) return send_rsp_err(srv, id, "get_history_def: " + err);
    std::string out = "{\"instance\":";
    xp::json_escape_into(out, *name);
    out += ",\"gen\":" + std::to_string((uint64_t)*gen) + ",\"plugin\":";
    xp::json_escape_into(out, plugin);
    send_rsp_ok(srv, id, out + ",\"def\":" + *def + "}");
}

// get_config_gen {workflow, gen}: what `prov.wf_gen` of a run_result stands for, as the
// complete config: the script (and its archived source tree) and the def of every
// instance and param of the open project (History::config_at).
static void cmd_get_config_gen_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    auto wf = xp::get_string_field(cmd->args_json, "workflow");
    auto gen = xp::get_number_field(cmd->args_json, "gen");
    if (!wf || !gen || !(*gen >= 1)) return send_rsp_err(srv, id, "get_config_gen: expected {workflow, gen >= 1}");
    if (!config_history_open.load()) return send_rsp_err(srv, id, "get_config_gen: config history unavailable");
    std::string err;
    const auto project = config_project_();
    auto c = config_history.config_at(project, *wf, (uint64_t)*gen, err);
    if (!c) return send_rsp_err(srv, id, "get_config_gen: " + err);
    const auto text = [](std::string& o, const char* key, const std::string& v) {
        o += std::string(",\"") + key + "\":";
        if (v.empty()) o += "null"; else xp::json_escape_into(o, v);
    };
    std::string out = "{\"workflow\":";
    xp::json_escape_into(out, *wf);
    out += ",\"gen\":" + std::to_string((uint64_t)*gen) + ",\"current\":" + (c->current ? "true" : "false");
    out += ",\"project\":";
    xp::json_escape_into(out, project);
    out += ",\"script\":{\"script_generation\":" + std::to_string(c->script_generation);
    text(out, "source_hash", c->source_hash);
    text(out, "dll_hash", c->dll_hash);
    text(out, "main", xi::config::detail::u8(std::filesystem::u8path(c->source).filename()));
    std::error_code ec;
    const auto archive = config_history.dir() / "scripts" / c->source_hash;
    text(out, "archive", !c->source_hash.empty() && std::filesystem::is_directory(archive, ec)
                             ? xi::config::detail::u8(archive) : std::string());
    out += "},\"targets\":[";
    bool first = true;
    std::vector<xi::assets::Ref> refs;
    for (auto& e : c->targets) {
        auto def = config_history.def_of(e, err);
        if (def && !xi::config::canonical(*def)) { def.reset(); err = "the stored def of '" + e.instance + "' is not JSON"; }
        if (!def) return send_rsp_err(srv, id, "get_config_gen: " + err);
        if (!xi::assets::refs_of(*def, refs, err)) return send_rsp_err(srv, id, "get_config_gen: " + err);
        if (!first) out += ',';
        first = false;
        out += "{\"name\":";
        xp::json_escape_into(out, e.instance);
        out += ",\"plugin\":";
        xp::json_escape_into(out, e.plugin);
        out += ",\"def_gen\":" + std::to_string(e.def_gen);
        text(out, "dll_sha256", e.dll);
        out += ",\"hash\":\"" + e.hash + "\",\"def\":" + *def + "}";
    }
    // The exact bytes are a part of the config: without them it is not complete.
    out += "],\"assets\":[";
    std::set<std::string> listed;
    for (auto& r : refs) {
        if (!listed.insert(r.sha256).second) continue;
        std::filesystem::path path;
        uint64_t size = 0;
        if (!xi::assets::store().acquire(r, err, &path, &size)) return send_rsp_err(srv, id, "get_config_gen: " + err);
        if (listed.size() > 1) out += ',';
        out += "{\"name\":";
        xp::json_escape_into(out, r.name);
        out += ",\"sha256\":\"" + r.sha256 + "\",\"size\":" + std::to_string(size);
        if (srv.current_is_local()) text(out, "path", xi::assets::u8(path));
        out += "}";
    }
    send_rsp_ok(srv, id, out + "]}");
}

using HandlerFn = void(*)(xi::ws::Server&, int64_t, const xp::ParsedCmd*);
static const std::unordered_map<std::string_view, HandlerFn> g_cmd_table = {
    {"ping", cmd_ping_},
    {"version", cmd_version_},
    {"machine_info", cmd_machine_info_},
    {"audit_tail", cmd_audit_tail_},
    {"subscribe_events", cmd_subscribe_events_},
    {"unsubscribe_events", cmd_unsubscribe_events_},
    {"history", cmd_history_},
    {"get_history_def", cmd_get_history_def_},
    {"get_config_gen", cmd_get_config_gen_},
    {"rollback", cmd_rollback_},
    {"crash_reports", cmd_crash_reports_},
    {"clear_crash_reports", cmd_clear_crash_reports_},
    {"set_watchdog_ms", cmd_set_watchdog_ms_},
    {"set_process_priority", cmd_set_process_priority_},
    {"set_timer_fps", cmd_set_timer_fps_},
    {"shutdown", cmd_shutdown_},
    {"compile_and_load", cmd_compile_and_load_},
    {"run", cmd_run_},
    {"start", cmd_start_},
    {"stop", cmd_start_},   // both: deprecated, do nothing
    {"reset_dispatch_stats", cmd_reset_dispatch_stats_},
    {"accept_partial_commit", cmd_accept_partial_commit_},
    {"list_params", cmd_list_params_},
    {"set_param", cmd_set_param_},
    {"list_instances", cmd_list_instances_},
    {"set_instance_def", cmd_set_instance_def_},
    {"clear_override", cmd_clear_override_},
    {"get_instance_def", cmd_get_instance_def_},
    {"exchange_instance", cmd_exchange_instance_},
    {"get_state", cmd_get_state_},
    {"prepare_instance", cmd_prepare_instance_},
    {"commit_group", cmd_commit_group_},
    {"save_project", cmd_save_project_},
    {"commit_working_copy", cmd_commit_working_copy_},
    {"discard_working_copy", cmd_discard_working_copy_},
    {"load_project", cmd_load_project_},
    {"list_plugins", cmd_list_plugins_},
    {"recent_errors", cmd_recent_errors_},
    {"status", cmd_status_},
    {"image_pool_stats", cmd_image_pool_stats_},
    {"rescan_plugins", cmd_rescan_plugins_},
    {"create_project", cmd_create_project_},
    {"open_project", cmd_open_project_},
    {"close_project", cmd_close_project_},
    {"export_project_plugin", cmd_export_project_plugin_},
    {"recompile_project_plugin", cmd_recompile_project_plugin_},
    {"rebuild_plugins", cmd_rebuild_plugins_},
    {"dispatch_stats", cmd_dispatch_stats_},
    {"metrics", cmd_metrics_},
    {"open_project_warnings", cmd_open_project_warnings_},
    {"create_instance", cmd_create_instance_},
    {"remove_instance", cmd_remove_instance_},
    {"rename_instance", cmd_rename_instance_},
    {"save_instance_config", cmd_save_instance_config_},
    {"get_plugin_ui", cmd_get_plugin_ui_},
    {"list_assets", cmd_list_assets_},
    {"get_asset", cmd_get_asset_},
    {"put_asset", cmd_put_asset_},
    {"get_dashboard", cmd_get_dashboard_},     // deprecated alias of get_asset
    {"toolchain_health", cmd_toolchain_health_},
    {"set_toolchain_override", cmd_set_toolchain_override_},
    {"get_health", cmd_get_health_},
    {"list_workflows", cmd_list_workflows_},   // P2b-1 (service_workflows.cpp)
    {"claim_control", cmd_claim_control_},
    {"get_mode", cmd_get_mode_},   // service_mode.cpp
    {"get_unsaved", cmd_get_unsaved_},   // service_unsaved.cpp
    {"accept_lost_values", cmd_accept_lost_values_},
    {"set_mode", cmd_set_mode_},
};

// One dispatch shell (adoption-map item 1 / review 09 findings 1-2). The parse,
// malformed-envelope handling, handler lookup, and the top-level exception guard
// all live in xp::dispatch_command_guarded; this is its only production wiring.
// A handler that throws now becomes `rsp ok:false` correlated to the command id
// (the documented contract, ws-protocol.md "Error handling") instead of escaping
// the serve loop into std::terminate. A malformed envelope with a recoverable id
// gets a correlated error rather than stalling the client to its timeout, and
// every malformed reject bumps the counter surfaced by dispatch_stats.
//
// SEATS: the connection whose message is being dispatched (srv.current_conn(); 0 for
// the headless autostart) is checked against its seat BEFORE the handler runs - an
// observer is refused anything that is not read-only (service_seat.cpp). Replies
// (send_rsp_*) go to that connection only; events/logs still broadcast.
static void handle_command(xi::ws::Server& srv, std::string_view text) {
    const auto start = std::chrono::steady_clock::now();
    const auto user = srv.current_identity();
    xi::audit::Record record;
    record.conn = srv.current_conn();
    bool readonly = false;
    bool seat_changed = false;   // claim_control is observer-eligible but a handover is audited
    command_error.clear();
    command_failed = false;
    command_run_id = -1;
    xp::dispatch_command_guarded(
        text,
        /*send_err=*/[&](int64_t id, std::string msg) { send_rsp_err(srv, id, std::move(msg)); },
        /*send_log=*/[&](std::string msg) {
            xp::LogMsg lm; lm.level = "error"; lm.msg = std::move(msg);
            srv.reply_text(lm.to_json());
        },
        /*on_reject=*/[&] {
            record.capture("<malformed>", text);
            command_error = "malformed command";
            command_failed = true;
            g_eng.malformed_cmd_rejected.fetch_add(1, std::memory_order_relaxed);
        },
        /*invoke=*/[&](std::string_view name, int64_t id, const xp::ParsedCmd* parsed) -> bool {
            record.capture(name, parsed->args_json);
            auto it = g_cmd_table.find(name);
            if (it == g_cmd_table.end()) return false;
            const bool force = name == "claim_control" && xp::get_bool_field(parsed->args_json, "force");
            std::string why;
            // A client may have sent more behind `shutdown` in the same batch: nothing
            // may open a project or start a run on the engine that was just torn down.
            if (g_eng.teardown_done.load()) {
                send_rsp_err(srv, id, "the backend is shutting down");
                return true;
            }
            if (!seat_allows_(srv, record.conn, *parsed, readonly, why)) {
                send_rsp_err(srv, id, std::move(why));
                return true;
            }
            if (!policy.allows(user.role, parsed->name, readonly, force)) {
                send_rsp_err(srv, id, "role '" + user.role + "' denies " +
                             (force ? "claim_control.force" : parsed->name));
                return true;
            }
            if (mode_refuses_(srv, id, *parsed)) return true;   // for everyone: a client, a plugin, the autostart
            const auto seat_before = srv.control_conn();
            const CommandDeadline deadline(name);
            {
                ConfigBegan began;
                it->second(srv, id, parsed);
            }
            assets_sync_();   // the command has its reply and holds no lane any more
            seat_changed = srv.control_conn() != seat_before;
            return true;
        });
    if (!readonly || command_failed || seat_changed) {
        record.ok = !command_failed;
        record.error = std::move(command_error);
        record.boot_id = g_eng.boot_id;
        record.principal = user.principal;
        record.run_id = command_failed ? -1 : command_run_id;
        record.duration_ms = std::chrono::duration<double, std::milli>(
            std::chrono::steady_clock::now() - start).count();
        if (auto* j = journal_()) j->append(xi::journal::kControl, record.line());
    }
}

// Generate the per-process boot_id (random 128-bit → 32-char lowercase hex) and
// read the optional station_id from XINSP_STATION_ID. Runs ONCE at startup (not
// per-frame), so std::random_device + a seeded 64-bit engine is fine here. Both
// land in g_eng and are read-only afterward, so every run_result emission can
// read them lock-free.
static void init_process_identity_() {
    std::random_device rd;
    std::seed_seq seed{ rd(), rd(), rd(), rd(),
                        (unsigned)std::chrono::steady_clock::now().time_since_epoch().count() };
    std::mt19937_64 eng(seed);
    uint64_t hi = eng(), lo = eng();
    if (hi == 0 && lo == 0) lo = 1;   // never all-zero (would read as "null")
    g_eng.boot_id = trigger_id_hex(xi_trigger_id{ hi, lo });

    if (const char* s = std::getenv("XINSP_STATION_ID"); s && *s)
        g_eng.station_id = s;
}

int main(int argc, char** argv) {
    // Part III G1.1 — certify mode: load a plugin DLL + call its factory once in
    // THIS throwaway child process, exit with a verdict code (0 ok / 42
    // abi_mismatch / abnormal = crashed). Crash-isolation for discovery: a
    // malformed DLL faults HERE, never in the scanning backend. Handled BEFORE
    // install_seh_translator() so a fault reaches the minidump filter rather than
    // being translated to a catchable exception + swallowed.
    for (int i = 1; i < argc; ++i) {
        if (std::string_view(argv[i]) == "--certify-plugin") {
            const char* dir = (i + 1 < argc) ? argv[i + 1] : nullptr;
            xi::crash::install_minidump_writer();   // Breakpad when built in
            xi::crash::install();   // a crashed certify still yields a minidump
            int code = dir ? xi::certify::certify_in_process(dir)
                           : xi::certify::kExitAbiMismatch;
            std::fflush(stderr);
            std::fflush(stdout);
            return code;
        }
    }

    // Install the crash-forensics handlers (minidump filter + CRT death-path
    // interceptors + first-chance logger + fault-stack reserve). Lives in the
    // extracted leaf xi_crash_dump.hpp.
    xi::crash::install_minidump_writer();   // Breakpad minidump writer when built in
    xi::crash::install();
    // SEH → C++ exception translator so try/catch catches segfaults (a separate
    // concern from the dump machinery; owned here, re-set per inspect thread).
    xi::install_seh_translator();

#ifndef _WIN32
    // POSIX: a WS client that drops mid-write makes the ws_server's ::send()
    // raise SIGPIPE, whose default action kills the whole backend (exit rc
    // -13) — Windows has no such signal, so this was invisible until the fuzz
    // ws_cmd churn hit it on Linux. Ignore it process-wide; the send() sites
    // then just observe EPIPE and the normal connection-drop path runs. (The
    // FE supervisor already does the same for its probe sockets.)
    ::signal(SIGPIPE, SIG_IGN);
#endif

    // --test-crash: deliberately trigger a fatal exception so the
    // top-level minidump filter fires. Used by runCrashDump E2E.
    for (int i = 1; i < argc; ++i) {
        if (std::string_view(argv[i]) == "--test-crash") {
#ifdef _WIN32
            RaiseException(0xE0000001, EXCEPTION_NONCONTINUABLE, 0, nullptr);
#else
            // POSIX: a genuine access violation so the SIGSEGV crash handler fires,
            // mirroring the Win32 unhandled-exception filter path.
            std::raise(SIGSEGV);
#endif
            return 99;  // unreachable
        }
        // --test-abort: exercise the CRT abort() path (robustness BUG 1) — must
        // produce the same minidump + .json sidecar as a real exception crash.
        if (std::string_view(argv[i]) == "--test-abort") {
            std::abort();
            return 99;  // unreachable
        }
        // --test-stackoverflow: exercise the stack-overflow path (robustness BUG 2)
        // — with reserve_fault_stack() the filter must still write a dump+sidecar.
        if (std::string_view(argv[i]) == "--test-stackoverflow") {
            reserve_fault_stack();
            // Unbounded recursion with a volatile sink the optimizer can't elide.
            struct Boom { static int go(volatile int x) { return x + go(x + 1) + go(x + 2); } };
            return Boom::go(1);  // unreachable — overflows the stack
        }
    }

    // --version / -v / --help / -h short-circuit before any side effects.
    for (int i = 1; i < argc; ++i) {
        std::string_view a = argv[i];
        if (a == "--version" || a == "-v") {
            std::printf("xinsp-backend %s (%s)\n", XINSP2_VERSION, XINSP2_COMMIT);
            return 0;
        }
        if (a == "--help" || a == "-h") {
            std::printf(
                "xinsp-backend %s — xInsp2 inspection server\n"
                "\n"
                "Usage: xinsp-backend [options]\n"
                "  --port=N             WebSocket port (default 7823)\n"
                "  --host=ADDR          bind address (default 127.0.0.1; use 0.0.0.0 for remote)\n"
                "  --machine-dir=DIR    machine state (XINSP2_MACHINE_DIR or <bin>/../machine)\n"
                "  --auth=SECRET        require Bearer SECRET in handshake\n"
                "  --plugins-dir=DIR    extra plugin folder (repeatable)\n"
                "  --watchdog=MS        per-inspect budget: a wedged frame gets a grace\n"
                "                       window, then exit for FE respawn (default 0 = off)\n"
                "  --project=DIR        headless autostart: open this project at boot\n"
                "  --script=PATH        script to compile for --project (default: project.json's)\n"
                "  --autostart-fps=N    with --project, synthetic timer ticks at N fps (0 = project.json, <0 = none)\n"
                "  --working-copy       edit a <project>/.xinsp_work scratch copy (transactional;\n"
                "                       resumes on crash respawn). commit_working_copy to save\n"
                "  --priority=CLASS     process priority: high|above|normal|below|realtime (Win)\n"
                "  --timer-1ms          raise the timer resolution of the whole process to 1 ms (Win; can disturb camera SDKs)\n"
                "  --first-run-id=N     test: run ids start after N (checks the 64-bit frame paths)\n"
                "  --mode=production    no compiler, no change of the script, plugin or instance set (--aot: the same).\n"
                "                       An exported bundle (deploy.json beside bin/) is always in it\n"
                "  --without-instance=NAME  do not create this instance (repeatable; export --verify)\n"
                "  --version, -v        print version and exit\n"
                "  --help, -h           this help\n",
                XINSP2_VERSION);
            return 0;
        }
    }

    int port = xi::cli::parse_port(argc, argv);

    // Machine directory: resolved once, before any other startup work. An EXPLICIT
    // (--machine-dir / XINSP2_MACHINE_DIR) directory that is missing is fatal - a
    // typo must not silently drop auth.json and fall back to anonymous control.
    const auto machine = xi::identity::machine_dir(argc, argv);
    machine_dir = machine.path;
    if (auto err = xi::identity::check_machine_dir(machine); !err.empty()) {
        std::fprintf(stderr, "[xinsp2] FATAL: %s\n", err.c_str());
        return 2;
    }

    // Per-process identity for run_result (boot_id + optional station_id). Once,
    // early, before any inspection can emit. See init_process_identity_.
    init_process_identity_();

    // Test hook: start run ids high, past INT32_MAX, to prove the 64-bit frame paths.
    if (const auto v = xi::cli::parse_str_flag(argc, argv, "--first-run-id"); !v.empty())
        g_eng.run_id.store(std::strtoll(v.c_str(), nullptr, 10));
    // ---- thread/process performance knobs --------------------------------------
#ifdef _WIN32
    // The OS timer resolution stays as it is (~15.6 ms): raising it changes every wait of
    // the whole process, also inside vendor SDKs, and a USB camera SDK then lost all frames
    // of one camera while another one sent. What needs a finer wait uses <xi/xi_wait.hpp>.
    // --timer-1ms brings the old behaviour back: timeBeginPeriod(1) (resolved at run time,
    // no link dependency), and the opt-out of Windows 11, which otherwise stops honouring
    // it for a process without a window. Older Windows rejects the opt-out and does not
    // need it.
    if (xi::cli::has_flag(argc, argv, "--timer-1ms")) {
        if (HMODULE w = LoadLibraryA("winmm.dll"))
            if (auto fn = (UINT(WINAPI*)(UINT))GetProcAddress(w, "timeBeginPeriod")) fn(1);
        struct { ULONG version, control, state; } pt{ 1 /*CURRENT_VERSION*/,
            0x4 /*PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION*/, 0 };
        using SetInfo = BOOL(WINAPI*)(HANDLE, int, LPVOID, DWORD);
        if (HMODULE k = GetModuleHandleA("kernel32.dll"))
            if (auto fn = (SetInfo)GetProcAddress(k, "SetProcessInformation"))
                fn(GetCurrentProcess(), 4 /*ProcessPowerThrottling*/, &pt, sizeof(pt));
        std::fprintf(stderr, "[xinsp2] --timer-1ms: 1 ms timer resolution for the whole process\n");
    }
#endif
    // --priority=<class>: bump the whole backend's process priority (for a
    // dedicated inspection PC). Default = leave as-is. Cross-platform:
    // SetPriorityClass on Windows, setpriority(nice) on POSIX (see
    // apply_process_priority_). Also settable live via cmd:set_process_priority /
    // project.json runtime.process_priority.
    if (std::string pri = xi::cli::parse_str_flag(argc, argv, "--priority"); !pri.empty()) {
        if (!apply_process_priority_(pri))
            std::fprintf(stderr,
                "[xinsp2] unknown --priority '%s' (high|above|normal|below|realtime)\n", pri.c_str());
    }

    // Derive include dir for the script compiler. In a normal dev tree the
    // backend .exe is at backend/build/Release, and headers are at
    // backend/include. Walk up until we find xi/xi.hpp.
    {
        std::filesystem::path p = xi::cli::get_exe_dir();
        for (int i = 0; i < 6; ++i) {
            if (std::filesystem::exists(p / "include" / "xi" / "xi.hpp")) {
                g_eng.include_dir = (p / "include").string();
                break;
            }
            if (!p.has_parent_path() || p.parent_path() == p) break;
            p = p.parent_path();
        }
        if (g_eng.include_dir.empty()) {
            // Fallback: next to the exe.
            g_eng.include_dir = (std::filesystem::path(xi::cli::get_exe_dir()) / "include").string();
        }
        // Remember the shipped headers as the default a project override falls
        // back to (see resolve_toolchain_).
        g_eng.include_dir_default = g_eng.include_dir;
    }
    // J1 (RT5): per-PID so co-resident backends never share script_build + .pch.
    // Two backends CAN coexist (SO_EXCLUSIVEADDRUSE blocks only the same port;
    // --port is configurable and the QA free_port() harness runs many at once), and
    // the version counter resets to 0 each start → both would target inspect_v0.dll
    // and the fixed-name umbrella.{pch,obj} in one shared dir: one's remove(out_dll)
    // deletes the other's fresh DLL, or a /Yc PCH write races a /Yu read → corrupt
    // load / spurious C1852. A per-PID subdir removes the sharing entirely.
    // Per-PID dirs would otherwise accumulate (~200 MB PCH each) and fill the disk;
    // reap the ones left by dead backends before claiming ours.
    // Both of these used to be the THROWING overloads. temp_directory_path()
    // throws filesystem_error when TMPDIR/TEMP/TMP names a path that does not
    // exist, and nothing here catches it — so a mistyped env var came out as
    // "CRASH (CPP_EXCEPTION)" plus a minidump, and every caller (the FE
    // supervisor, a QA driver, a CI job) could only report "backend exited
    // early (-6)". A misconfigured environment is a user error and must read
    // like one.
    std::error_code _tmp_ec;
    std::filesystem::path _tmp_root = std::filesystem::temp_directory_path(_tmp_ec);
    if (_tmp_ec || _tmp_root.empty()) {
        std::fprintf(stderr,
            "[xinsp2] FATAL: no usable temp directory (%s).\n"
            "  The backend needs one for its per-PID script build dir, so this is\n"
            "  fatal rather than degraded. The location comes from TMPDIR on POSIX\n"
            "  and TEMP/TMP on Windows; one of those most likely names a path that\n"
            "  does not exist. Current values:\n"
            "    TMPDIR=%s\n    TEMP=%s\n    TMP=%s\n",
            _tmp_ec.message().c_str(),
            std::getenv("TMPDIR") ? std::getenv("TMPDIR") : "(unset)",
            std::getenv("TEMP")   ? std::getenv("TEMP")   : "(unset)",
            std::getenv("TMP")    ? std::getenv("TMP")    : "(unset)");
        return 3;
    }
    std::filesystem::path _xi_base = _tmp_root / "xinsp2";
    xi::script::reap_stale_build_dirs(_xi_base);
    g_eng.work_dir = (_xi_base / std::to_string(GetCurrentProcessId())).string();
    // A reused PID may leave a stale dir from a dead process — start clean.
    std::error_code _wd_ec;
    std::filesystem::remove_all(g_eng.work_dir, _wd_ec);
    std::filesystem::create_directories(g_eng.work_dir, _wd_ec);
    if (_wd_ec) {
        std::fprintf(stderr,
            "[xinsp2] FATAL: cannot create the script build dir\n"
            "    %s\n"
            "  (%s). The temp root exists but is not writable, or the disk is full.\n",
            g_eng.work_dir.c_str(), _wd_ec.message().c_str());
        return 3;
    }

    // Probe accelerators once. Logged so the user can see what their
    // compiled scripts will inherit.
    g_eng.opencv_dir     = xi::script::detail::probe_opencv_dir();
    g_eng.turbojpeg_root = xi::script::detail::probe_turbojpeg_root();
    g_eng.ipp_root       = xi::script::detail::probe_ipp_root();
    std::fprintf(stderr, "[xinsp2] script-side accelerators: opencv=%s  turbojpeg=%s  ipp=%s\n",
                 g_eng.opencv_dir.empty()     ? "no" : g_eng.opencv_dir.c_str(),
                 g_eng.turbojpeg_root.empty() ? "no" : g_eng.turbojpeg_root.c_str(),
                 g_eng.ipp_root.empty()       ? "no" : g_eng.ipp_root.c_str());

    // xi.control@1 / xi.events@1: published before any plugin loads, so every
    // instance (machine providers too) is bound. Connected by plugin_clients_open_, which
    // comes before the first instance is made.
    plugin_clients_install_();
    xi::assets::install();   // xi.asset@1

    // An exported bundle: its files are checked before any plugin of it is loaded, and the
    // plugins are its own, not what some folder further up or the environment offers.
    const bool in_bundle = bundle_start_(std::filesystem::path(xi::cli::get_exe_dir()));
    if (in_bundle && bundle_usable_()) g_eng.plugins_dir = bundle_plugins_().string();

    // Find and scan plugins directory (sibling of backend/)
    //
    // TWO names, deliberately. "plugins" is the RUNTIME name: a shipped bundle
    // lays down <bundle>/plugins/ and tools/build_release.mjs stages into it, so
    // it must keep working and is probed first. "toolbox" is the SOURCE-tree name
    // of the same folder in this repo — the in-tree plugins the dev backend loads
    // when it is run straight out of backend/build/. Probing only "plugins" left
    // g_eng.plugins_dir empty after the rename and every plugin-dependent test
    // failed at exchange_instance.
    {
        std::filesystem::path p = xi::cli::get_exe_dir();
        for (int i = 0; i < 6 && !in_bundle && g_eng.plugins_dir.empty(); ++i) {
            for (const char* name : {"plugins", "toolbox"}) {
                if (std::filesystem::exists(p / name)) {
                    g_eng.plugins_dir = (p / name).string();
                    break;
                }
            }
            if (!p.has_parent_path() || p.parent_path() == p) break;
            p = p.parent_path();
        }
    }
    // G1.3 — certify each discovered plugin in a throwaway child (this same
    // backend exe, --certify-plugin mode) before arming it during the scan. A DLL
    // that crashes certification is skipped + surfaced (g_eng.plugin_mgr().certify_
    // warnings()), so discovery can never load a known-bad DLL into the backend.
    {
        char exe[MAX_PATH];
        DWORD n = GetModuleFileNameA(nullptr, exe, MAX_PATH);
        if (n) g_eng.plugin_mgr().set_certify_exe(std::string(exe, n));
    }
    if (!g_eng.plugins_dir.empty()) {
        // QuiesceToken: boot-time scan — the serve loop / dispatch pool does not
        // exist yet, so there is nothing to quiesce (see xi_quiesce_token.hpp).
        int n = g_eng.plugin_mgr().scan_plugins(xi::QuiesceToken::assert_no_dispatch(),
                                              g_eng.plugins_dir);
        std::fprintf(stderr, "[xinsp2] scanned %d plugins from %s\n", n, g_eng.plugins_dir.c_str());
    }
    // Additional plugin folders from --plugins-dir / XINSP2_EXTRA_PLUGIN_DIRS.
    // Lets external SDKs keep their plugin DLLs in place — no copy needed.
    for (auto& dir : xi::cli::parse_extra_plugin_dirs(argc, argv)) {
        if (in_bundle) {
            std::fprintf(stderr, "[xinsp2] WARNING: plugin dir ignored, a bundle has its own plugins: %s\n", dir.c_str());
            continue;
        }
        if (!std::filesystem::exists(dir)) {
            std::fprintf(stderr, "[xinsp2] extra plugin dir not found: %s\n", dir.c_str());
            continue;
        }
        // QuiesceToken: still boot — dispatch pool not started yet.
        int n = g_eng.plugin_mgr().scan_plugins(xi::QuiesceToken::assert_no_dispatch(), dir);
        std::fprintf(stderr, "[xinsp2] scanned %d plugins from %s\n", n, dir.c_str());
    }

    // G1.3 / G2.2 — surface any plugin gated out at discovery (certify crashed, or
    // FE-quarantined) into the recent-errors ring so cmd:recent_errors + the
    // extension toast tell the operator WHICH plugin is disabled and why (not just
    // a silently-missing plugin). The scan already logged each to stderr.
    for (auto& w : g_eng.plugin_mgr().certify_warnings())
        push_recent_error("plugin", w.reason);

    std::fprintf(stderr, "[xinsp2] include_dir=%s\n", g_eng.include_dir.c_str());
    std::fprintf(stderr, "[xinsp2] work_dir=%s\n",    g_eng.work_dir.c_str());
    std::fprintf(stderr, "[xinsp2] plugins_dir=%s\n",  g_eng.plugins_dir.c_str());

    // Process isolation + SHM removed 2026-05: all plugins run
    // in-process and share the host ImagePool directly (zero-copy via
    // pointers, no cross-process marshalling). No worker process, no
    // shared-memory region to set up.

    // Hand the same compile environment that xi::script::compile uses
    // to the plugin manager — project plugins (compiled when a project
    // is opened) need the include dir, vcvars, and accelerator roots.
    xi::CompileEnv env;
    env.include_dir    = g_eng.include_dir;
    env.opencv_dir     = g_eng.opencv_dir;
    env.turbojpeg_root = g_eng.turbojpeg_root;
    env.ipp_root       = g_eng.ipp_root;
    g_eng.plugin_mgr().set_compile_env(env);
    const std::string mode = xi::cli::parse_str_flag(argc, argv, "--mode");
    if (!mode.empty() && mode != "dev" && mode != "production") {
        std::fprintf(stderr, "[xinsp2] FATAL: --mode=%s: expected dev or production\n", mode.c_str());
        return 2;
    }
    mode_start_(mode == "production" || xi::cli::has_flag(argc, argv, "--aot"));
    {
        std::set<std::string> without;
        constexpr std::string_view flag = "--without-instance=";
        for (int i = 1; i < argc; ++i)
            if (std::string_view a = argv[i]; a.starts_with(flag)) without.emplace(a.substr(flag.size()));
        g_eng.plugin_mgr().set_without_instances(std::move(without));
    }

    xi::ws::Server srv;
    srv.on_open  = [&](xi::ws::ConnId conn, xi::ws::Seat seat) {
        std::fprintf(stderr, "[xinsp2] client connected (conn %llu, %s)\n",
                     (unsigned long long)conn,
                     seat == xi::ws::Seat::Control ? "control" : "observer");
        send_hello(srv, conn, seat);
    };
    srv.on_close = [&](xi::ws::ConnId conn, xi::ws::Seat seat) {
        std::fprintf(stderr, "[xinsp2] client disconnected (conn %llu, %s)\n",
                     (unsigned long long)conn,
                     seat == xi::ws::Seat::Control ? "control" : "observer");
        const bool was_control = seat == xi::ws::Seat::Control;
        // E-P1-2: a fresh CONTROLLER should get a fresh server view. Without this
        // clear the next driver to take the seat inherits the prior session's error
        // ring - not visible from the new client's perspective, at best confuses,
        // at worst hides regressions. Only the control seat's departure clears it:
        // an observer leaving (an HMI tab closing) must not wipe what the controller
        // - and the other observers - are still looking at.
        if (was_control) {
            std::lock_guard<std::mutex> lk(g_eng.recent_errors_mu);
            g_eng.recent_errors.clear();
        }
        // (E-P1-1: the per-instance-death dedup set was removed with
        // process isolation in 2026-05; no set to clear here.)
        assets_conn_closed_(conn);
        events_on_conn_closed_(conn);            // stop this connection's event delivery thread
        seat_on_close_(srv, conn, was_control);   // plugins' per-connection state + seat-free notice
    };
    srv.on_text = [&](xi::ws::ConnId, std::string_view s) {
        handle_command(srv, s);
    };
    srv.on_binary = [&](xi::ws::ConnId, const uint8_t*, size_t n) {
        std::fprintf(stderr, "[xinsp2] unexpected binary frame: %zu bytes\n", n);
    };

    std::string host   = xi::cli::parse_host(argc, argv);
    std::string secret = xi::cli::parse_auth_secret(argc, argv);
    srv.set_bind_host(host);
    const bool auth_required = policy.configure(srv, machine_dir, secret);
    // A connection whose role can run nothing beyond the observer list never
    // parks on the free Control seat (it can still claim_control if its role allows).
    srv.may_auto_seat = [](const xi::ws::Identity& who) {
        return policy.can_mutate(who.role, seat_observer_cmd_);
    };
    {
        auto u8 = machine_dir.u8string();
        std::fprintf(stderr, "[xinsp2] machine dir: %s (%s)\n[xinsp2] credentials: %s\n",
                     std::string(u8.begin(), u8.end()).c_str(), machine.source.c_str(),
                     policy.source().c_str());
    }
    journal_open_(machine_dir, g_eng.boot_id);
    plugin_clients_open_(srv);   // xi.control@1 / xi.events@1
    // Any return below (a bind failure, the debug --hang-* ones): machine providers may
    // have threads that submit, subscribe or log. Cut them off from `srv` and the journal
    // before those go. The normal epilogue has done it already; then this is a no-op.
    struct ClientPlaneCloser {
        ~ClientPlaneCloser() {
            plugin_clients_halt_();
            g_eng.srv_for_bp = nullptr;
            journal_close_();
            // Not left to static destruction: ~PluginManager runs after singletons the
            // adapters use are gone.
            g_eng.plugin_mgr().evict_machine_providers();
        }
    } client_plane_closer_;
    // The pack plane (xi.pack@1/@4/@5 + the bus pack releaser) is core: install
    // it unconditionally, so a plugin-free script (XI_WORKFLOW outputs, script-
    // built packs) works without a plugin factory or an injected cmd:run having
    // published it first. Idempotent with the later default_host_api() calls.
    xi::install_pack_abi();
    // P4a: machine base overrides live in <machine-dir>/overrides (created on first write).
    g_machine_overrides.set_dir(machine_dir / "overrides");
    g_eng.plugin_mgr().set_machine_overrides(&g_machine_overrides);
    unsaved_install_();
    try {
        config_history.open(machine_dir / "history", g_eng.boot_id);
        config_history_open = true;
        assets_open_(machine_dir, /*history=*/true);   // before the first retention pass
        config_history.set_assets(&xi::assets::store(), [](auto& out) { assets_machine_refs_(machine_dir, out); });
        xi::config::Retention keep;
        std::string rerr;
        if (!xi::config::load_retention(machine_dir / "events.json", keep, rerr))
            std::fprintf(stderr, "[xinsp2] WARNING: %s; config history retention uses its defaults\n", rerr.c_str());
        config_history.start_retention(keep);
    } catch (const std::exception& e) {
        std::fprintf(stderr, "[xinsp2] WARNING: ============================================================\n"
                             "[xinsp2] WARNING: CONFIG HISTORY DISABLED: %s\n"
                             "[xinsp2] WARNING: def changes are audited but NOT versioned; rollback is unavailable.\n"
                             "[xinsp2] WARNING: ============================================================\n", e.what());
        if (!xi::assets::store().ready()) assets_open_(machine_dir, /*history=*/false);
    }

    xi::wf::CommitGate::instance().on_park = wd_on_park_;
    xi::wf::CommitGate::instance().control = std::this_thread::get_id();   // runs every command
    xi::CAbiInstanceAdapter::may_rebuild_here = [] { return xi::wf::CommitGate::instance().control == std::this_thread::get_id(); };
    g_eng.watchdog_ms = xi::cli::parse_watchdog_ms(argc, argv);
    if (g_eng.watchdog_ms.load() > 0) {
        std::fprintf(stderr, "[xinsp2] watchdog enabled: %d ms per inspect\n", g_eng.watchdog_ms.load());
    }
    g_eng.srv_for_bp = &srv;   // status_cb + dropped-frame markers emit through it
    install_trigger_sink_();
    // Health/state contract (docs/new_gen/04-health-contract.md): route the
    // registry's health_changed events to WS clients, and — when --health-file is
    // given (the FE passes it) — mirror the top-level state to that file so the FE
    // can surface it in fe_status WITHOUT holding the single WS client slot. State
    // starts at `boot`.
    std::string health_file = xi::cli::parse_str_flag(argc, argv, "--health-file");
    install_health_notifier_(health_file);
    // Route plugin host_api->set_status into the status registry. Non-capturing
    // so it converts to the StatusSinkFn function pointer.
    xi::status_sink() = [](const char* who, const char* text) {
        set_status_internal((who && *who) ? who : "@plugin", text);
    };
    // ABI v8: route plugin host_api->emit_binary straight to WS clients. The core
    // is a dumb byte pipe — the frame format is the plugin's contract with its UI.
    // Non-capturing → converts to the BinarySinkFn function pointer. Thread-safe:
    // send_binary may be called from a dispatch worker (any sink's binary push path).
    xi::binary_sink() = [](const void* data, int len) {
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire))
            s->send_binary(static_cast<const uint8_t*>(data), static_cast<size_t>(len));
    };
    // xi.emit@2 (perf/ws-lean): the ZERO-COPY owned-emit path. The producer hands
    // us borrowed segments + an ownership token; the WS server sends them without
    // copying the payload and releases the token (in the producer's TU) after the
    // send/drop/teardown. send_binary_owned ALWAYS consumes the token (enqueues it,
    // or releases it on no-client / byte-cap); if there is no server at all we
    // release it here so a producer never leaks.
    xi::binary_owned_sink() = [](const xi_bin_span* spans, int n,
                                 void* owner, void (*release)(void*)) {
        auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire);
        if (!s || n <= 0) { if (owner && release) release(owner); return; }
        // Translate the ABI spans into the WS server's ABI-free BinSpan vocabulary.
        // n is tiny (expose emits 1); a small stack array keeps this allocation-free
        // on the hot path, with a heap fallback for an absurd count.
        constexpr int kInline = 8;
        xi::ws::BinSpan inl[kInline];
        std::vector<xi::ws::BinSpan> heap;
        xi::ws::BinSpan* segs = inl;
        if (n > kInline) { heap.resize((size_t)n); segs = heap.data(); }
        for (int i = 0; i < n; ++i) {
            segs[i].data = static_cast<const uint8_t*>(spans[i].data);
            segs[i].len  = (size_t)(spans[i].len > 0 ? spans[i].len : 0);
        }
        s->send_binary_owned(segs, n, owner, release);
    };
    // xi.emit@3 (multi-client WS seats): the TARGETED variant — same ownership contract,
    // delivered only to the listed connection ids (the plugin decides the targets from
    // its own per-connection subscriptions; the core just routes bytes).
    xi::binary_owned_to_sink() = [](const uint64_t* conns, int nconns,
                                    const xi_bin_span* spans, int n,
                                    void* owner, void (*release)(void*)) {
        auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire);
        if (!s || n <= 0 || nconns <= 0) { if (owner && release) release(owner); return; }
        constexpr int kInline = 8;
        xi::ws::BinSpan inl[kInline];
        std::vector<xi::ws::BinSpan> heap;
        xi::ws::BinSpan* segs = inl;
        if (n > kInline) { heap.resize((size_t)n); segs = heap.data(); }
        for (int i = 0; i < n; ++i) {
            segs[i].data = static_cast<const uint8_t*>(spans[i].data);
            segs[i].len  = (size_t)(spans[i].len > 0 ? spans[i].len : 0);
        }
        s->send_binary_owned_to(conns, (size_t)nconns, segs, n, owner, release);
    };
    // ABI v9: a generic JPEG-encode host service — process-global N-rotate cache
    // keyed by a content hash of the pixels, so the SAME image compressed by
    // several plugins (or repeatedly) is encoded ONCE globally. Plugin-agnostic
    // convenience. Non-capturing → converts to CompressSinkFn.
    xi::compress_sink() = [](const void* px, int w, int h, int c, int q,
                             void* out, int cap) -> int {
        if (!px || w <= 0 || h <= 0 || c <= 0) return 0;
        const uint8_t* p = static_cast<const uint8_t*>(px);
        xi::Image img = xi::Image::view(w, h, c, const_cast<uint8_t*>(p));
        std::vector<uint8_t> jpeg;
        // [v12 THE CUT — capability-only: route through the "xi.jpeg.encode"
        // capability (the imgcodec lib plugin, which owns the dedup content
        // cache + the turbojpeg SIMD path). The in-core encoder (xi::encode_jpeg)
        // and the host memo cache were DELETED — no in-core fallback. Absent /
        // funnel refusal / handler fault / contract $fault → 0 (no encode). Per-
        // call availability re-check, reentrancy refusal, and SEH fault
        // attribution to the lib instance live in encode_via_capability.]
        if (!xi::encode_via_capability(img, q, jpeg) || jpeg.empty()) return 0;
        if ((int)jpeg.size() > cap) return -(int)jpeg.size();
        std::memcpy(out, jpeg.data(), jpeg.size());
        return (int)jpeg.size();
    };

    // Capability plane pilot (docs/new_gen/14): enrich the header-side funnel
    // fault mechanics (on_fault policy + health overlay, xi_cap_abi.hpp) with
    // the service's crash bookkeeping — the same note_instance_crash_ (crash-
    // loop count + degraded overlay + recent-errors ring) and culprit stamp
    // the use_pack_process_cb boundary applies. Non-capturing → fn pointers.
    xi::set_cap_fault_note([](const char* instance, const char* why) {
        note_instance_crash_(instance, why);
    });
    xi::set_cap_precall([](const char* instance, const char* plugin) {
        stamp_culprit_(instance, std::string(plugin ? plugin : ""));
    });

    // P1-3: forward plugin/script host_api->log to the operator channel. stderr is
    // unwatched on an unattended PC, so a plugin's WARN/ERROR self-diagnostics used
    // to vanish. WARN/ERROR escalate to the WS log channel (clients see them live +
    // re-pull via cmd:recent_errors); ERROR also lands in the recent-errors ring.
    // DEBUG/INFO stay stderr-only (already printed in make_host_api) to avoid
    // flooding the WS log. Non-capturing → converts to LogSinkFn. Thread-safe:
    // send_text + push_recent_error may be called from any dispatch worker.
    xi::log_sink() = [](int32_t level, const char* msg, int64_t /*ts_ms*/) {
        if (level < 2 || !msg) return;                 // only WARN(2)/ERROR(3) escalate
        // Ring first, then the live push: a client that reacts to the WS log
        // message by sending cmd:recent_errors must always find the entry
        // (the reverse order raced — the query could land before the push).
        if (level >= 3) push_recent_error("plugin", msg);
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire)) {
            xp::LogMsg lm; lm.level = (level >= 3) ? "error" : "warn"; lm.msg = msg;
            s->send_text(lm.to_json());
        }
    };

    // V3 machine-level lib-plugin autoload (docs/new_gen/14, doc 19 V3): bring up
    // every discovered plugin marked `"autoload": true` (a `lib` capability
    // provider, e.g. imgcodec) ONCE now, under a stable machine owner, so its
    // capabilities (xi.image.decode / xi.jpeg.encode) are available WITHOUT any
    // project declaring a per-instance — clearing E1's second cause (doc 06 §6).
    // Machine-scoped: these persist across project open/close; an explicit
    // project instance of the same plugin still takes precedence (it displaces
    // the machine provider for the life of the project). DEPLOYMENT OPT-IN:
    // gated on `--autoload-lib` (or env XINSP2_AUTOLOAD_LIB) so a stock
    // deployment is byte-unchanged — nothing that keys off capability
    // availability (e.g. expose's E2 JPEG preview, which activates when
    // xi.jpeg.encode is present) flips implicitly. The app team enables this once
    // per deployment (E1). Runs after the plugin scan; the first factory call
    // publishes the cap plane via default_host_api().
    // Here, after the journal, the client plane and every host sink are connected and
    // before the port opens: a provider may log, subscribe (xi.events@1) and submit
    // (xi.control@1) from its first set_def on. Its commands run once the main loop
    // does; the --project autostart is a project switch and cancels earlier ones.
    {
        const char* env = std::getenv("XINSP2_AUTOLOAD_LIB");
        bool autoload_lib = xi::cli::has_flag(argc, argv, "--autoload-lib") ||
                            (env && *env && std::strcmp(env, "0") != 0);
        g_eng.plugin_mgr().set_autoload_enabled(autoload_lib);
        // Deployment lib-plugin config (per machine): --lib-config <path> / env
        // XINSP2_LIB_CONFIG. A JSON OBJECT mapping plugin name -> its def object,
        // applied to each autoloaded machine provider via set_def BEFORE it serves.
        // Lets a deployment tune a lib plugin (e.g. imgcodec's encode_max_concurrent
        // to the box's core count) WITHOUT a project instance, surviving plugin
        // rebuilds. No file / bad JSON -> compiled defaults (logged, non-fatal). Must
        // run BEFORE autoload_machine_providers() below.
        if (autoload_lib) {
            std::string cfg_path;
            if (const char* e = std::getenv("XINSP2_LIB_CONFIG"); e && *e) cfg_path = e;
            for (int i = 1; i + 1 < argc; ++i)
                if (std::strcmp(argv[i], "--lib-config") == 0) { cfg_path = argv[i + 1]; break; }
            if (!cfg_path.empty()) {
                std::ifstream lf(cfg_path, std::ios::binary);
                if (!lf) {
                    std::fprintf(stderr, "[xinsp2] --lib-config: cannot open %s\n", cfg_path.c_str());
                } else {
                    std::string body((std::istreambuf_iterator<char>(lf)), std::istreambuf_iterator<char>());
                    yyjson_doc* ldoc = yyjson_read(body.data(), body.size(), 0);
                    yyjson_val* lroot = ldoc ? yyjson_doc_get_root(ldoc) : nullptr;
                    std::unordered_map<std::string, std::string> lm;
                    if (lroot && yyjson_is_obj(lroot)) {
                        yyjson_val* lk; yyjson_obj_iter lit; yyjson_obj_iter_init(lroot, &lit);
                        while ((lk = yyjson_obj_iter_next(&lit))) {
                            yyjson_val* lv = yyjson_obj_iter_get_val(lk);
                            size_t llen = 0;
                            char* ls = yyjson_val_write(lv, 0, &llen);
                            if (ls) { lm.emplace(yyjson_get_str(lk), std::string(ls, llen)); free(ls); }
                        }
                    } else {
                        std::fprintf(stderr, "[xinsp2] --lib-config: %s is not a JSON object\n", cfg_path.c_str());
                    }
                    if (ldoc) yyjson_doc_free(ldoc);
                    if (!lm.empty()) {
                        std::fprintf(stderr, "[xinsp2] --lib-config: %zu entry(s) from %s\n",
                                     lm.size(), cfg_path.c_str());
                        g_eng.plugin_mgr().set_lib_config(std::move(lm));
                    }
                }
            }
        }
        if (autoload_lib) {
            int nlib = g_eng.plugin_mgr().autoload_machine_providers();
            std::fprintf(stderr, "[xinsp2] lib autoload ENABLED — %d machine "
                                 "provider(s) up\n", nlib);
        }
    }

    // P2.4 watchdog. Always-on monitor thread; acts when any in-flight inspect
    // (wd_arm slot) overruns its deadline. Overrun → grace → HARD trip:
    //   Grace — after an overrun is seen, wait 1000 ms and re-check. A big op
    //     (20 MP gaussian, matchTemplate, contour walk) can legitimately run a
    //     few hundred ms past a tight budget and finish on its own; if the same
    //     inspect (matched by slot index AND deadline value) has returned by the
    //     end of the grace it was merely slow, not wedged — leave it alone.
    //   HARD trip — if the SAME inspect is still overrun after the grace it is
    //     wedged. We do NOT TerminateThread — a kill mid process() would leak the
    //     per-instance lock (deadlocking that instance) and risk heap corruption.
    //     The process is unrecoverable, so the backend EXITS; the FE supervisor
    //     respawns a clean one (and drives the line safe). Run without an FE =>
    //     backend stays down by design.
    //   (The former soft cooperative-cancel phase — set_global_cancel + a polled
    //   epoch-scoped cancel the script could honour — was retired; a wedged frame
    //   just runs into the hard trip now.)
    // This thread only decides and ends the process. It logs nothing, allocates nothing and
    // takes no lock: the wedged code may hold it (xi_last_words.hpp).
    enum { WdOverran = 1, WdFinished, WdTrip };
    static std::atomic<const char*> wd_who{""};   // an interned output name (never freed); set before WdTrip is told
    auto& wd_words = xi::LastWords::start([](int what) {
        if (what == WdOverran) {
            std::fprintf(stderr, "[xinsp2] watchdog: inspect overran %dms — grace period before hard trip\n", g_eng.watchdog_ms.load());
            return;
        }
        if (what == WdFinished) {
            std::fprintf(stderr, "[xinsp2] watchdog: overrunning inspect finished during grace — not tripped\n");
            return;
        }
        const char* w = wd_who.load(std::memory_order_acquire);
        const std::string who = *w ? "delivery to output '" + std::string(w) + "'" : "inspect";
        std::fprintf(stderr,
            "[xinsp2] watchdog HARD trip - %s exceeded %dms and stayed "
            "wedged past the grace; exiting for supervisor respawn (rc=0x%04X)\n",
            who.c_str(), g_eng.watchdog_ms.load(), WATCHDOG_EXIT_CODE);
        std::fflush(stderr);
        std::fflush(stdout);
        // Health contract: an unrecoverable wedge → `fault`. Best-effort push
        // before the exit (the FE will respawn into a fresh `boot`).
        xi::health().set_state(xi::SysState::Fault);
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire))
            emit_error_log(*s,
                "watchdog HARD trip — " + who + " exceeded "
                + std::to_string(g_eng.watchdog_ms.load())
                + "ms and stayed wedged past the grace; backend exiting for respawn");
    });
    g_eng.watchdog_run = true;
    g_eng.watchdog_thread = std::thread([&wd_words]() {
        auto now_ms = [] {
            return std::chrono::duration_cast<std::chrono::milliseconds>(
                std::chrono::steady_clock::now().time_since_epoch()).count();
        };
        // Snapshot of the slot deadlines that were overrun when the grace began.
        // After the grace we hard-trip ONLY if one of THESE same inspects is
        // still stuck (same slot still holds the same deadline). A different
        // inspect overrunning by then (a fresh frame that started during the
        // grace) is left for the next loop iteration to get its OWN grace,
        // rather than being hard-killed without warning.
        int64_t wd_snap[WD_SLOTS];
        uint64_t wd_gsnap[WD_SLOTS];
        while (g_eng.watchdog_run.load()) {
            std::this_thread::sleep_for(std::chrono::milliseconds(kWdPollMs));
            int64_t now = now_ms();
            bool any_overran = false;
            for (int i = 0; i < WD_SLOTS; ++i) {
                const int64_t dl = g_eng.wd_deadlines[i].load();
                // A real deadline; never kWdFree / kWdArming (<= 0) or kWdParked (never reached).
                const bool armed = dl != kWdFree && dl != kWdArming && dl != kWdParked;
                if (armed && now >= dl) { wd_snap[i] = dl; wd_gsnap[i] = g_eng.wd_gen[i].load(); any_overran = true; }
                else                       { wd_snap[i] = 0; }
            }
            if (!any_overran) continue;

            // Grace: a slow-but-finishing frame gets 1000 ms to return on its
            // own before we treat it as wedged.
            wd_words.tell(WdOverran);
            std::this_thread::sleep_for(std::chrono::milliseconds(kWdGraceMs));

            // Did every inspect that overran return during the grace? (Its slot
            // is now free or re-armed by a different inspect with a different
            // deadline.) Match on slot index AND deadline value so a fresh
            // inspect reusing the slot is not mistaken for the original stuck one.
            bool still_stuck = false;
            for (int i = 0; i < WD_SLOTS; ++i) {
                // Same deadline AND same arming (generation): not a reused slot.
                const auto same = [&] { return g_eng.wd_deadlines[i].load() == wd_snap[i] && g_eng.wd_gen[i].load() == wd_gsnap[i]; };
                if (wd_snap[i] != 0 && same()) {
                    // Which output, when it is not the inspect: one atomic id of an interned name.
                    // Revalidated after the read: the call may have ended and the slot been reused.
                    const uint32_t id = g_eng.wd_sink[i].load(std::memory_order_acquire);
                    if (!same()) continue;
                    wd_who.store(wd_name_of(id), std::memory_order_release);
                    still_stuck = true;
                    break;
                }
            }
            if (!still_stuck) {
                // Slow, not wedged: the frame finished during the grace. No trip.
                wd_words.tell(WdFinished);
                continue;
            }

            // Hard trip — exit for FE respawn (see header above).
            ++g_eng.watchdog_trips;
            wd_words.tell(WdTrip);
            (void)wd_words.said_within(3000);   // they may hang as well
            // H7: if a worker is mid-write_minidump, let its dump land before we
            // hard-exit (bounded — never blocks the respawn forever).
            xi::crash::await_dump(10000);
            // Skips static destructors / atexit / DLL detach: a wedged worker may hold
            // locks those would block on. The FE sees the exit and respawns.
            xi::end_process_now(WATCHDOG_EXIT_CODE);
        }
        wd_words.quit();
    });
    // Stop+join the always-on watchdog on ANY exit from here down — the bind-fail
    // `return 1` just below and the debug `--hang-*` `return 0`s all sit AFTER the
    // thread was spawned. A joinable std::thread destroyed at static teardown (the
    // file-scope g_eng.watchdog_thread) invokes std::terminate, which the still-armed
    // crash filter turns into a spurious minidump + abnormal exit — the FE reads a
    // routine port-in-use as a backend CRASH. The normal epilogue joins too; this
    // then no-ops (joinable()==false).
    struct WatchdogJoiner {
        ~WatchdogJoiner() {
            g_eng.watchdog_run = false;
            if (g_eng.watchdog_thread.joinable()) g_eng.watchdog_thread.join();
        }
    } wd_joiner_;
    if (!srv.start(port)) {
        std::fprintf(stderr, "[xinsp2] failed to bind %s:%d\n", host.c_str(), port);
        return 1;
    }
    if (host == "0.0.0.0" && !auth_required) {
        std::fprintf(stderr,
            "[xinsp2] WARNING: bound to 0.0.0.0 with NO authentication — anyone reachable can drive the backend\n");
    }
    // The ACTUAL bound port (--port=0 asks the OS for a free one; a test reads
    // it back from this line instead of guessing a random port that can land in
    // a Windows excluded/ephemeral range).
    std::fprintf(stderr, "[xinsp2] listening on ws://%s:%d%s\n",
                 host.c_str(), srv.local_port(),
                 !auth_required ? "" : " (auth required)");
    std::fflush(stderr);

    // Headless autostart (--project). Drives the same WS command handlers a
    // client would call — open_project, then compile_and_load — by synthesizing
    // wire-format frames and feeding handle_command.
    // No client need ever connect: reply sends are no-ops while srv has no
    // client (xi_ws_server send_frame returns false at INVALID_SOCK). The WS
    // port stays open so an operator HMI / the VS Code extension can attach
    // live. Used by xinsp-fe.exe to run a line headlessly.
    bool not_inspecting = false;   // the autostart could not load what it was told to
    if (std::string project = xi::cli::parse_str_flag(argc, argv, "--project"); !project.empty()) {
        std::string script = xi::cli::parse_str_flag(argc, argv, "--script");
        int autostart_fps  = xi::cli::parse_autostart_fps(argc, argv);
        // --working-copy: open via a <project>/.xinsp_work scratch. On a crash
        // respawn the FE passes the same flag; the scratch still exists, so the
        // backend resumes the last in-progress settings instead of reverting to
        // the pristine project. See docs/guides/deploy.md.
        bool working_copy = xi::cli::has_flag(argc, argv, "--working-copy");

        bool& degraded = not_inspecting;
        // Validate the project BEFORE opening. A nonexistent / project.json-less
        // dir can't inspect, so don't let it reach "ready" and be reported
        // healthy (an operator typo would otherwise yield a green, blind line).
        std::error_code proj_ec;
        if (!std::filesystem::exists(std::filesystem::path(project) / "project.json", proj_ec)) {
            std::fprintf(stderr, "[xinsp2] autostart: degraded - no project.json at %s; "
                         "cannot run (not reporting ready)\n", project.c_str());
            degraded = true;
        } else {
            std::fprintf(stderr, "[xinsp2] autostart: open_project %s%s\n", project.c_str(),
                         working_copy ? " (working copy)" : "");
            handle_command(srv,
                "{\"type\":\"cmd\",\"id\":1,\"name\":\"open_project\",\"args\":{\"path\":"
                + xp::json_escape(project)
                + (working_copy ? ",\"working_copy\":true" : "") + "}}");
            if (command_failed) {
                degraded = true;
                std::fprintf(stderr, "[xinsp2] autostart: degraded - the project did not open\n");
            }

            if (autostart_fps != 0) {   // else project.json runtime.timer_fps
                set_timer_interval_(autostart_fps > 0 ? std::max(1, 1000 / autostart_fps) : 0);
                std::fprintf(stderr, "[xinsp2] autostart: timer %d fps\n", std::max(autostart_fps, 0));
            }

            // Resolve the script path: an explicit --script relative path is
            // relative to the PROJECT dir; otherwise project.json's script_path.
            // open_project ALWAYS populates script_path (falls back to
            // "<folder>/inspect.cpp"), so a script-less project resolves to a
            // path that may not exist — that one is open-only. A script that somebody
            // named and that is not there is a line that cannot inspect.
            const bool script_wanted = !script.empty() || g_eng.plugin_mgr().project().script_named;
            if (!script.empty()) {
                std::filesystem::path sp(script);
                if (sp.is_relative()) sp = std::filesystem::path(project) / sp;
                script = sp.string();
            } else {
                script = g_eng.plugin_mgr().project().script_path;
            }
            if (degraded) {
                // Nothing to load the script into.
            } else if (script_wanted && !std::filesystem::exists(script)) {
                degraded = true;
                std::fprintf(stderr, "[xinsp2] autostart: degraded - script %s is not there; "
                             "line will NOT inspect (port stays up for an operator to load one)\n", script.c_str());
                push_recent_error("autostart", "script not found: " + script);
                xi::health().set_script(xi::CompHealth::Failed, xi::kReasonCompileError, std::filesystem::path(script).filename().string());
            } else if (script.empty() || !std::filesystem::exists(script)) {
                std::fprintf(stderr,
                    "[xinsp2] autostart: no script file (%s); open only\n",
                    script.empty() ? "none given" : script.c_str());
            } else {
                std::fprintf(stderr, "[xinsp2] autostart: compile_and_load %s\n", script.c_str());
                // Production/headless boot wants the OPTIMIZED (/O2) build, not the
                // interactive /Od fast-dev default.
                handle_command(srv,
                    "{\"type\":\"cmd\",\"id\":2,\"name\":\"compile_and_load\",\"args\":{\"path\":"
                    + xp::json_escape(script) + ",\"optimize\":true}}");

                // Confirm the script actually loaded. A failed compile leaves the
                // port up (operator can attach + fix) but the line CANNOT inspect,
                // so mark degraded and withhold "ready" — the FE then reports a
                // line that does not inspect, and leaves the backend up for the repair.
                if (!g_eng.script().ok()) {
                    degraded = true;
                    std::fprintf(stderr,
                        "[xinsp2] autostart: degraded - script failed to compile/load; "
                        "line will NOT inspect (port stays up for an operator to recompile)\n");
                }
            }
        }
        // Debug hook (test-only): simulate a backend that hangs DURING boot —
        // alive, port bound, but never reaches "ready". Used by the FE
        // boot-timeout test (examples/qa_race/driver_boot_hang.py). Placed
        // before the readiness marker so the FE's boot gate trips.
        if (xi::cli::has_flag(argc, argv, "--hang-before-ready")) {
            std::fprintf(stderr, "[xinsp2] autostart: --hang-before-ready (debug) — "
                                 "hanging before ready\n");
            std::fflush(stderr);
            while (!g_eng.should_exit.load()) {
                std::this_thread::sleep_for(std::chrono::milliseconds(200));
            }
            return 0;
        }

        // Readiness marker. The WS port binds in srv.start() ABOVE, but the
        // open/compile sequence runs synchronously here before the accept
        // loop — so for several seconds the port is "up" (TCP connect succeeds)
        // while the backend isn't yet serving. A supervisor / operator HMI / a
        // test can wait for THIS line to know the line is actually ready, not
        // merely listening. (port-up != ready.)
        // Only signal "ready" when the line can actually inspect. A degraded
        // (compile-failed) boot deliberately withholds it, until the script loads.
        if (!degraded) std::fprintf(stderr, "[xinsp2] autostart: ready\n");
        std::fflush(stderr);
    }

    // Liveness heartbeat: a monotonic counter written from the SERVING loop.
    // If a synchronous WS handler wedges srv.poll(), the counter stops advancing
    // while the port still accepts TCP — a "bound but not serving" state a
    // connect probe can't see. The FE watches this file (--heartbeat-file) and
    // respawns on staleness. No-op when the flag is unset.
    // A long command announces itself there (CommandDeadline), so that it is not taken for a wedge.
    int command_budget_ms = 0;
    try { command_budget_ms = std::stoi(xi::cli::parse_str_flag(argc, argv, "--command-budget-ms")); } catch (...) {}
    heartbeat_start_(xi::cli::parse_str_flag(argc, argv, "--heartbeat-file"), command_budget_ms);

    // Debug hook (test-only): wedge the serving loop AFTER ready — port stays
    // bound + accepting but the heartbeat goes stale, so the FE detects a
    // serve-time wedge. Drives examples/qa_race/driver_serve_wedge.py.
    if (xi::cli::has_flag(argc, argv, "--hang-after-ready")) {
        std::fprintf(stderr, "[xinsp2] --hang-after-ready (debug) — wedging the serving loop\n");
        std::fflush(stderr);
        while (!g_eng.should_exit.load()) std::this_thread::sleep_for(std::chrono::milliseconds(200));
        return 0;
    }

    // T2: catch abrupt console exits (window close / Ctrl+C / logoff / shutdown)
    // so they run the controlled teardown instead of a bare ExitProcess. Installed
    // here — after all startup is done and the teardown machinery (srv, pool,
    // project) is live — so the handler's flip-and-wait always has a real loop to
    // service it.
#ifdef _WIN32
    if (!SetConsoleCtrlHandler(console_ctrl_handler_, TRUE))
        std::fprintf(stderr, "[xinsp2] warning: SetConsoleCtrlHandler failed (%lu)\n",
                     (unsigned long)GetLastError());
#endif

    int64_t hb_last_ms = 0;
    bool plugin_cmds_left = false;
    while (!g_eng.should_exit.load() && srv.is_running()) {
        srv.poll(plugin_cmds_left ? 0 : 100);
        // xi.control@1: plugin commands run here, serialized with client commands.
        plugin_cmds_left = plugin_clients_poll_(srv, handle_command);
        control_tick_();
        unsaved_tick_(srv);
        license_poll_(srv);
        health_sources_tick_();
        seat_flush_pending_();   // retry plugin connection-close notices a lifecycle pause deferred
        int64_t now = std::chrono::duration_cast<std::chrono::milliseconds>(
            std::chrono::steady_clock::now().time_since_epoch()).count();
        if (now - hb_last_ms >= 1000) { heartbeat_(); hb_last_ms = now; }
        if (not_inspecting && g_eng.script().ok()) {   // repaired: the FE hears it like after a good boot
            not_inspecting = false;
            std::fprintf(stderr, "[xinsp2] autostart: ready (repaired)\n");
            std::fflush(stderr);
        }
    }

    heartbeat_stop_();
    g_eng.watchdog_run = false;
    if (g_eng.watchdog_thread.joinable()) g_eng.watchdog_thread.join();   // join before teardown nulls srv
    // Controlled teardown before `srv` (a main() local captured by the bus sink +
    // g_eng.srv_for_bp) leaves scope, and while the ImagePool/TriggerBus singletons
    // are still alive — covers exits that didn't go through cmd:shutdown (e.g.
    // g_eng.should_exit flipped elsewhere). Single source of truth; idempotent with
    // the shutdown handler. Runs BEFORE srv.stop() so the pool's workers are
    // joined (no emit) before the server goes away.
    controlled_shutdown_teardown_();
    wf_shutdown_();     // P2b-1: stop + join the workflow reconcile worker before the journal closes
    journal_close_();   // subscribers use srv: stopped before it; `shutdown` is the last event
    if (config_history_open.exchange(false)) config_history.close();   // exact generation counters on disk
    srv.stop();
    std::fprintf(stderr, "[xinsp2] shutdown complete\n");
    return 0;
}
