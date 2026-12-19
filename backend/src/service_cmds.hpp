//
// service_cmds.hpp — PRIVATE command / dispatch layer for the service_*.cpp TUs.
//
// Layer 2 of the former service_internal.hpp god-header. It builds on the
// service_state.hpp engine-state foundation (included below) and adds the
// command-handler declarations, the dispatch-pool lifecycle, the script
// host_api / use() / owner / trigger callbacks, the toolchain/project helpers,
// and the plugin-fault policy hooks (note_instance_crash_ / stamp_culprit_ /
// apply_on_fault_policy_ / apply_pending_reinit_).
//
// The fault-boundary TEMPLATES that consume those hooks — guarded_plugin_call /
// guarded_script_call / script_grow_retry — now live in service_guard.hpp (which
// includes this header); a TU pulls that only when it actually guards a plugin /
// script-DLL call. This header therefore no longer pulls xi_seh.hpp; it still
// pulls xi_cabi_adapter.hpp because the apply_*_policy_ hook declarations below
// take a CAbiInstanceAdapter* (and several handler TUs use the type directly).
// TUs that only touch engine state include just service_state.hpp instead.
//
// NOT a public API. Do not include from outside backend/src/service_*.cpp.
//
#pragma once

#include "service_state.hpp"
#include "service_config.hpp"   // SourceSnapshot (config_record_script_)
#include <functional>
#include <map>
#include <memory>
#include <set>
#include <xi/xi_health.hpp>

#include <xi/xi_workflow_abi.h>
#include <xi/xi_cabi_adapter.hpp>   // CAbiInstanceAdapter — apply_*_policy_ hook args + direct use in handler TUs

// ---- script host_api + use()/trigger/owner callbacks -----------------------
// These are cast to void* at their (compile_and_load) use site; the EXACT
// signatures must be preserved. Definitions stay in service_main.cpp.
struct CurrentTriggerInfoC {        // mirrors xi::CurrentTriggerInfo (xi_use.hpp)
    xi_trigger_id id;
    int64_t       timestamp_us;
    int32_t       is_active;
    int32_t       _pad;             // align dequeued_at_us to 8 bytes
    int64_t       dequeued_at_us;   // worker-stamped on dequeue from its lane
};
const xi_host_api* script_host_api_();
int  use_exchange_cb(const char* name, const char* cmd, char* rsp, int rsplen);
// polaris2 Gate P2: xi::use(...).process(ScriptPack) → the target's xi.pack@1
// door. 0 ok (*out = new sealed handle the script owns); -1 no such instance;
// -2 door crashed/threw; -3 quarantined; -4 no pack door. (service_sinks.cpp)
int  use_pack_process_cb(const char* name, xi_pack_handle in, xi_pack_handle* out);
// polaris2 gate P2 (expose-from-script): xi::use(sink).push(pack) — deliver a
// script-held sealed pack to a named instance's xi.pack@1 door. Sink targets
// are staged (frame-ordered flush, like use_process_cb); others run inline.
int  use_push_pack_cb(const char* name, xi_pack_handle pack);
uint32_t owner_get_cb();
void     owner_set_cb(uint32_t id);
void     trigger_info_cb(CurrentTriggerInfoC* out);

// ---- toolchain / project helpers -------------------------------------------
void resolve_toolchain_(const std::string& folder);
void read_script_deps_(const std::string& folder,
                       std::vector<std::string>& include_dirs,
                       std::vector<std::string>& link_libs,
                       int& openmp_max_threads,
                       bool& allow_raw_omp);
void set_project_dll_search_(const std::string& folder);
bool apply_process_priority_(const std::string& cls);

// ---- instance crash breadcrumbs --------------------------------------------
void note_instance_crash_(const char* name, const char* why);
void stamp_culprit_(const char* instance, const std::string& plugin);

// ---- item-14 caught-fault policy (defined in service_sinks.cpp) -------------
// Shared by every plugin-entering boundary via guarded_plugin_call (service_guard.hpp).
void apply_on_fault_policy_(const char* name, xi::CAbiInstanceAdapter* adapter);
void apply_pending_reinit_(const char* name, xi::CAbiInstanceAdapter* adapter);
// Every turn of the control loop: the rebuilds that frames asked for, and what a script
// may have switched on or off. One atomic load when there is nothing.
void control_tick_();

// ---- inspection entry ------------------------------------------------------
void run_one_inspection(xi::ws::Server& srv,
                        int64_t frame_hint = 1,
                        int64_t run_id = 0,
                        const std::string& frame_path = "",
                        int64_t emit_seq = -1,
                        xi::EmitGate* gate = nullptr,    // null = no ordering gate
                        xi::wf::WorkflowRt* wf = nullptr,    // P2b-2: the lane's workflow (null = main)
                        const std::shared_ptr<const xi::wf::Decl>* decl = nullptr);   // its bound decl (non-main)

// ---- dispatch pool lifecycle -----------------------------------------------
// Dispatch is up whenever a script is loaded and no partial commit holds it. This is the
// one place the lanes come up: it binds them to the active script (lanes kept by a
// lifecycle hold keep their queued frames), starts the workers and the timer, and
// publishes the routing. If dispatch may not be up it takes what is there down.
void dispatch_up_(xi::ws::Server* srv);
bool dispatch_is_up_();
// End dispatch: every queued frame gets a drop marker with `reason_code` / `msg`.
void stop_dispatch_pool_(const char* reason_code, const char* msg);
// Synthetic ticks every `ms`; 0 = none.
void set_timer_interval_(int ms);
void install_trigger_sink_();   // once, at boot
// Turn a dequeued cmd:run event into a trigger (decode frame_path, meta -> pack).
void build_manual_pack_(xi::TriggerEvent& ev, int64_t run_id);
void controlled_shutdown_teardown_();
// Project-boundary reset (Wave-2 #3, defined in service_sinks.cpp): drop the
// bus sink + per-source emit-time map AND clear the script replay shadows
// (param_cache / instance_def_cache / persistent kv). One primitive for the
// documented cross-project leak class — previously duplicated verbatim in
// open_project / close_project (and absent from create_project, which also
// replaces the project).
// The returned guard spans the switch: hold it until the new project is in place (see
// xi::clients::Registry::project_switch_begin).
struct [[nodiscard]] PluginClientsSwitch {
    PluginClientsSwitch();
    ~PluginClientsSwitch();
    PluginClientsSwitch(const PluginClientsSwitch&) = delete;
    PluginClientsSwitch& operator=(const PluginClientsSwitch&) = delete;
};
PluginClientsSwitch reset_project_boundary_state_();
#ifdef _WIN32
BOOL WINAPI console_ctrl_handler_(DWORD type);
#endif

void wf_reconcile_async_();   // service_workflows.cpp (declared again below)

// ---- dispatch quiesce guard (used by lifecycle-op cmd handlers) ------------
// While it lives no inspection runs and none can start. Frames that arrive meanwhile
// are not lost: they queue in the lanes (normal queue_depth and overflow). At scope end
// dispatch comes up again (dispatch_up_), so an op cannot forget it.
struct DispatchPoolGuard {
    xi::ws::Server* srv = nullptr;   // null = inert

    DispatchPoolGuard() = default;
    DispatchPoolGuard(DispatchPoolGuard&& o) noexcept { *this = std::move(o); }
    DispatchPoolGuard& operator=(DispatchPoolGuard&& o) noexcept { std::swap(srv, o.srv); return *this; }
    DispatchPoolGuard(const DispatchPoolGuard&) = delete;
    DispatchPoolGuard& operator=(const DispatchPoolGuard&) = delete;
    ~DispatchPoolGuard() { resume(); }

    // Proof-of-quiesce capability (xi_quiesce_token.hpp): pass `guard.token()`
    // to every destructive PluginManager method. Only this guard (friend) and
    // the explicit QuiesceToken::assert_no_dispatch() escape hatch can mint
    // one — a lifecycle op that forgets the quiesce guard no longer compiles.
    const xi::QuiesceToken& token() const { return token_; }

    void resume();   // service_dispatch.cpp

private:
    // Minted via friendship (private ctor). Lives exactly as long as the
    // quiesce window this guard represents.
    xi::QuiesceToken token_;
};

// `keep_frames` false: the op replaces the project, so the frames queued for the old
// one are dropped (with markers) at once instead of held.
DispatchPoolGuard quiesce_dispatch_for_lifecycle_op_(const char* op_name, xi::ws::Server* srv,
                                                     bool keep_frames = true);

// ---- partial commit (service_dispatch.cpp) -----------------------------------
// After a commit in which a target failed, dispatch is held: no frame runs on a
// half-applied group (frames are dropped with reason_code config_fault, `run` is refused).
// load_project with a def that does not apply holds the same way.
// The hold of a group ends only when THAT group is consistent: every target has the def
// the commit wanted, or every one is back at the def it had before, or one later commit
// (or recipe) covered all of them. Else by accept_partial_commit, or with the project.
// Control thread; the flag is read by emitters and by the lane workers.
struct FaultGroup {
    // Unknown: neither the old def nor the wanted one, or it cannot be read.
    enum class State { Unknown, Old, New };
    struct Target {
        std::optional<std::string> before, want;   // want: what was prepared for it
        std::optional<std::string> after;          // it took its def: what it reported then
        State state = State::Unknown;
    };
    std::map<std::string, Target> targets;   // an instance, or "$param:<name>" (load_project)
    std::shared_ptr<const xi::assets::Hold> assets;   // of those defs: they may have to be set again
};
struct ConfigFault { std::vector<FaultGroup> groups; std::set<std::string> touched; };
void config_fault_add_(FaultGroup g);
// Every one of `targets` took a new def in one operation: what was held for them is over.
void config_fault_covered_(const std::set<std::string>& targets, std::optional<FaultGroup> add = std::nullopt);
// Dispatch is held from here on: drop what is queued, tell health and the journal.
void dispatch_held_(const char* reason);
ConfigFault config_fault_get_();
void config_fault_put_(const ConfigFault& f);   // as it was
// `instance` has a new live def (or is gone). Only noted: config_fault_settle_ compares.
void config_fault_touch_(const std::string& instance);
// The def of a fault target now. `gone` = it does not exist any more; neither = not readable.
struct LiveDef { std::optional<std::string> def; bool gone = false; };
LiveDef live_def_(const std::string& name);
// Drop the groups that are consistent now. Reads defs: no lock may be held. dispatch_up_ calls it.
void config_fault_settle_();
void config_fault_renamed_(const std::string& from, const std::string& to);
void config_fault_clear_();
void config_fault_project_gone_();   // the faults belonged to a project that is replaced or closed
bool config_fault_();
std::string config_fault_text_();   // the instances of the held groups, for messages
void cmd_accept_partial_commit_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_reset_dispatch_stats_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);

// set_instance_def / clear_override replaced the def that an earlier prepare_instance
// staged: the next commit_group must not put that one live (service_cmd_dispatch.cpp).
void staged_def_superseded_(const std::string& instance);
// A script instance's setter is about to run: its channel's live_seq moves (service_cmd_dispatch.cpp).
void script_def_changing_(const std::string& instance);
// The script was unloaded or swapped: every script channel goes (nothing staged survives).
void script_chans_clear_();

// ---- config choke point (production-ready-core.md §2.2/§2.3; service_main.cpp) ----
// EVERY def mutation funnels through apply_config_change_. It writes one `config`
// audit record and, when `extra.ok`, the history index entry (+ the def into the
// content-addressed store). It is the ONLY code that bumps def_gen. Returns the new
// def_gen (0 when !ok or history is disabled). A change that went live always
// consumes a generation, even when its history write fails (the audit record then
// carries history_error). Control plane only.
// History identity: (open project, target). Targets: an instance name,
// "$param:<name>" (script params) or "$script".
// The changes of one commit. With ConfigExtra::batch, apply_config_change_ only makes
// the def_gen current; then, inside the barrier, config_batch_publish_ gives every
// workflow that uses a changed instance ONE new wf_gen (memory only), and
// config_batch_write_ does all file and journal writes after the lanes run again.
struct ConfigBatch {
    std::vector<xi::config::History::Cause> causes;
    std::vector<std::function<void(const std::map<std::string, uint64_t>& wf_gens)>> writes;
    xi::config::History::WfBump bump;
};
void config_batch_publish_(ConfigBatch& b);
void config_batch_write_(ConfigBatch& b);
struct ConfigExtra {
    ConfigBatch* batch = nullptr;
    bool ok = true;
    std::string error;
    std::string from;        // rename: the old name
    std::string key;         // InstanceInfo::key() of one that is gone; default: of the live one
    bool persisted = false;  // the change is already on disk in the canonical project
    bool keep_hash = false;  // no def snapshot: reuse the target's current hash
    std::string warning;     // live, with a caveat (e.g. a restore the plugin rejected)
    std::optional<std::string> plugin;   // plugin name; default: looked up from the live instance
    std::string layer = "project";       // P4a: "machine" for override writes (set/clear), "both" = a rollback that wrote both
    std::map<std::string, uint64_t> wf_gens;   // "$script" only: the generations the swap gave out
    std::optional<std::string> project;        // history identity; default: the open project (machine assets: "")
};
// When did the change being recorded begin, i.e. from which journal seq on can a published
// result have seen the new value? Set around every command and around a plugin rebuild on a worker thread; the
// config record carries it (`began_seq`) with the generations the change ended, so a reader
// can tell the runs that overlapped it. Control plane and fault path only.
struct ConfigBegan {
    ConfigBegan();
    ~ConfigBegan();
    // Dispatch is stopped and empty: no result so far has seen what this command changes.
    static void drained();
    uint64_t outer;
};
uint64_t apply_config_change_(const std::string& principal, const std::string& target, const std::string& op,
                              std::optional<std::string> old_def, std::optional<std::string> new_def,
                              const ConfigExtra& extra = {});
// The calling connection's principal ("host" for conn 0 / non-WS callers).
std::string config_principal_(xi::ws::Server& srv);
// History identity of the open project (normalized canonical folder; "" = none).
std::string config_project_();
// Plugin name of a live backend instance ("" for script instances / $targets).
std::string config_plugin_of_(const std::string& target);
// Current effective def of a backend or script instance (nullopt if unknown/unreadable).
std::optional<std::string> snapshot_def_(const std::string& name);
// Canonical equality of two def snapshots.
bool same_def_(const std::string& a, const std::string& b);
// 0: `have` carries every field of `want`; 1: some are absent; 2: some differ; -1: not JSON.
int def_diff_(const std::string& want, const std::string& have);
// Is there evidence that `want` went live on an instance that had `before` and reports
// `live`? Nothing in it contradicts `want`, and all of `want` is there or a field of it moved.
bool def_took_(const std::string& want, const std::optional<std::string>& before, const std::string& live);
// Queue a cmd:run: its run id, 0 = the queue is full.
int64_t enqueue_manual_(GroupLane& lane, xi::TriggerEvent ev);
// Effective value of a script param (raw JSON token from list_params); takes script_mu.
std::optional<std::string> param_value_(const std::string& name);
// The names of the instances the loaded script declares.
std::vector<std::string> script_instances_();
uint64_t config_gen_(const std::string& target);
// A project was opened / created / closed (before its first config record).
void config_begin_session_();
// Record `name`'s effective def when it differs from its history head (or when
// `warning` is set). Returns the new def_gen or 0. Used after restores/rebuilds.
uint64_t config_reconcile_(const std::string& principal, const std::string& name, const std::string& op,
                           const std::string& warning = {});
// The active script's params: name -> {type, value as a raw JSON token}; takes script_mu.
struct LiveParam { std::string type, value; };
std::map<std::string, LiveParam> live_params_();
std::map<std::string, LiveParam> parse_params_(const std::string& list_json);
// Project open: the saved param values / script-instance defs of project.json become the
// values the next compile_and_load replays into the script.
void seed_saved_script_values_(const std::string& project_json);
// Record every machine capability provider ("@auto:<plugin>") that is new in this project
// session, changed or gone. After anything that can make, replace or drop one.
void config_sync_providers_(const std::string& principal);
// After a (re)load: what the history still has as an instance of the project, and is none any more.
void config_drop_gone_(const std::string& principal, const char* op);
// After a script swap: record the values the NEW script really has (a param it clamped, a
// def it refused) and drop the params / script instances it does not declare any more.
// Part of config_record_script_: the entries belong to the generations the swap gave out.
void config_sync_script_(const std::string& principal);
// Flip persisted for the heads of `targets` in the open project (and, with
// `removed`, every unpersisted removal head of it).
void config_mark_persisted_(const std::set<std::string>& targets, bool removed = false);
// Working copy: a target saved into scratch (persisted only at commit).
void config_wc_note_saved_(const std::string& target);
// commit_working_copy succeeded: persist `saved` + noted targets + removals.
void config_wc_commit_(std::set<std::string> saved);
void config_wc_discard_();
// ---- live values that are not saved (service_unsaved.cpp) ----------------------
void unsaved_install_();                        // at startup: hear what the plugin manager saves
void unsaved_project_(const char* op);          // another project (or none) is open; before the next two
void unsaved_loaded_(const std::string& name, const std::optional<std::string>& def, bool same_file);   // same_file: as in the project itself
void unsaved_note_(const std::string& target, const std::string& plugin, const std::string& op, const std::string& principal,
                   const std::optional<std::string>& def, uint64_t gen, bool persisted);   // apply_config_change_ only
void unsaved_script_();                         // a script was swapped in
void unsaved_saved_();                          // project.json has the live script values
void unsaved_committed_();                      // the project has what the working copy has
void unsaved_lost_(const std::optional<xi::config::Entry>& before, const std::optional<std::string>& now);
std::string unsaved_summary_();                 // of get_health
void unsaved_tick_(xi::ws::Server& srv);        // every turn of the main loop: the event
void cmd_get_unsaved_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_accept_lost_values_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
// The stored def of `target` at `gen` in the open project (hash-verified);
// `plugin` receives the entry's plugin name.
std::optional<std::string> config_def_at_(const std::string& target, uint64_t gen, std::string& err,
                                          std::string* plugin = nullptr);
// A history head of `project`, and the def an entry stands for.
std::optional<xi::config::Entry> config_head_(const std::string& project, const std::string& target);
std::optional<std::string> config_entry_def_(const xi::config::Entry& e, std::string& err);
std::vector<xi::config::Entry> config_asset_heads_(const std::string& project);   // every asset's newest entry
std::vector<xi::config::Entry> config_asset_users_();   // live targets of the open project whose def names assets

// ---- project assets (service_assets.cpp) --------------------------------------
// At startup. `history`: this process owns <machine-dir>/history.
void assets_open_(const std::filesystem::path& machine_dir, bool history);
// A project was loaded from disk, its instances are recorded: record what changed in its
// assets folder since the history last saw it.
void assets_project_loaded_(const std::string& principal, const char* op);
// A def that names assets changed. assets_sync_, after the command, does the file work.
void assets_note_change_();
void assets_sync_();
// The same now, whether noted or not: what could not be stored in the project ("" = nothing).
std::string assets_complete_();
// For retention: the assets that the files of this machine name. Any thread. Throws when one
// cannot be read.
void assets_machine_refs_(const std::filesystem::path& machine_dir, std::unordered_set<std::string>& out);
void assets_conn_closed_(xi::ws::ConnId conn);
void cmd_list_assets_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_asset_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_put_asset_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);

// Record a script swap (scripts.jsonl + archive + workflows.jsonl) and route it through
// the choke point as target "$script". `src` is the source tree read BEFORE the
// compile. Returns the new def_gen.
uint64_t config_record_script_(const std::string& principal, int64_t script_generation,
                               const xi::config::SourceSnapshot& src, const std::string& dll, uint64_t* wf_gen,
                               const std::vector<std::string>& workflows = {"main"},
                               std::map<std::string, uint64_t>* wf_gens = nullptr);
// New wf_gen for each workflow in `workflows` (name -> its use-trace) because of
// `causes`. Memory only; config_write_workflows_ puts it in the history and posts the
// workflow_state update. Empty when history is unavailable.
xi::config::History::WfBump config_reserve_workflows_(
    const std::map<std::string, std::vector<xi::config::History::Dep>>& workflows,
    const std::vector<xi::config::History::Cause>& causes);
void config_write_workflows_(const xi::config::History::WfBump& bump);
// Splice "def_gen":N first into a JSON object reply.
std::string with_def_gen_(std::string json_obj, uint64_t gen);

// ---- command handlers (dispatch table entries; defined across service_cmd_*.cpp) ----
void cmd_ping_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_version_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_shutdown_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);

// ---- multi-client WS seats (service_seat.cpp) -------------------------------
void cmd_claim_control_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
// May `conn` run `cmd`? (observer allow-list + plugin readonly_commands); `why` = refusal text.
// True when `name` is on the observer seat's read-only core command list.
bool seat_observer_cmd_(std::string_view name);
bool seat_allows_(xi::ws::Server& srv, xi::ws::ConnId conn, const xp::ParsedCmd& cmd, bool& readonly, std::string& why);
// A connection closed: notify conn_events plugins; tell observers if the control seat freed.
void seat_on_close_(xi::ws::Server& srv, xi::ws::ConnId conn, bool was_control);
// Retry queued $conn_closed notices (call once per poll tick; cheap when idle).
void seat_flush_pending_();
// Stamp {"$conn":N} (the requesting connection) first into a WS-originated exchange cmd
// so the plugin knows its caller.
std::string seat_tag_exchange_(xi::ws::Server& srv, std::string cmd_json);
void cmd_compile_and_load_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_save_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_commit_working_copy_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_discard_working_copy_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_load_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_create_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_open_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_close_project_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_timer_fps_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_run_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_start_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_exchange_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_prepare_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_commit_group_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_crash_reports_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_clear_crash_reports_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_watchdog_ms_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_state_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_recent_errors_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_status_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_image_pool_stats_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_dispatch_stats_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_metrics_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_open_project_warnings_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_list_params_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_param_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_list_instances_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_instance_def_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_instance_def_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_clear_override_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
// P4a machine base overrides (service_main.cpp owns the store).
namespace xi::override_ { class Store; }
xi::override_::Store& machine_overrides_();
void cmd_create_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_remove_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_rename_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_save_instance_config_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_dashboard_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_process_priority_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void log_package_diagnostics(xi::ws::Server& srv);
void cmd_list_plugins_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_rescan_plugins_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_export_project_plugin_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_recompile_project_plugin_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_rebuild_plugins_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_plugin_ui_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_toolchain_health_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_toolchain_override_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_get_health_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_rollback_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_list_workflows_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);

// ---- script workflows (production-ready-core.md §1.2/§1.3, P2b-1; service_workflows.cpp) ----
// The immortal runtime record of `main` (every triggered frame runs it in P2b-1).
xi::wf::WorkflowRt* wf_main_rt_();
// Under g_eng.script_mu, right after a script swap: refresh the run-side decl of
// `main` (null for a legacy entry) and the declared table.
void workflows_swap_locked_(const xi::script::LoadedScript& s);
// The names the active script declares (always includes `main`).
std::vector<std::string> workflows_names_();
// After the swap's history record (outside script_mu): set generations,
// reset the use-traces, journal `workflow` added/removed/changed, reconcile state.
void workflows_after_swap_(const std::map<std::string, uint64_t>& gens, int64_t script_generation);
// Run snapshot of `main`'s table decl (under g_eng.script_mu); null = legacy entry.
std::shared_ptr<const xi::wf::Decl> wf_main_decl_locked_();
// P2b-2: the workflows whose lane is spawned (set when dispatch comes up, cleared
// when it goes down). `state: running` = listed here while dispatching. No
// event is published from here (the callers' reconciles run after their reply).
void wf_set_lanes_(const std::vector<std::string>& names);
// P2b-2 routing bind (review #5/#20): the active script's table decls by name
// (empty when no script is loaded) + whether `main` is runnable (legacy entry or
// XI_WORKFLOW(main)). Takes g_eng.script_mu — call outside it.
std::map<std::string, std::shared_ptr<const xi::wf::Decl>> wf_bind_decls_(bool* main_declared);
// P2b-3 xi::workflow(..).call / call_async (service_wf_call.cpp). The table the
// script gets at load; the pool its async calls run on; the callable workflows
// (swapped with the script, dispatch quiesced); thread teardown (every lifecycle
// quiesce + shutdown: no pool thread survives into a DLL unload).
namespace xi::wf { class CallPool; }
const xi_wf_calls* wf_calls_iface_();
xi::wf::CallPool&  wf_call_pool_();
void wf_calls_set_table_(const std::map<std::string, std::shared_ptr<const xi::wf::Decl>>& decls);
// Rebuild + publish the immutable routing snapshot (RoutingSnap) from the
// current lane set, project config and script decls. Control plane only.
void publish_routing_();
// Unload the active script at a project switch (review #2): the new project
// never runs the previous project's script. Call inside the lifecycle quiesce.
// Returns whether a script was unloaded; if so the caller publishes the
// workflow-table change with workflows_after_swap_({}, script_generation) AFTER
// its reply.
bool unload_script_for_project_switch_();
// P2b-2 reply-before-events: while at least one hold is open, workflow_state
// reconciles are deferred (coalesced); the last release runs one. Lifecycle
// handlers that change workflow state (open/close/create/discard/load project)
// hold across their reply. RAII: WfEventHold.
void wf_hold_events_(bool on);
struct WfEventHold {
    WfEventHold()  { wf_hold_events_(true); }
    ~WfEventHold() { wf_hold_events_(false); }
    WfEventHold(const WfEventHold&) = delete;
    WfEventHold& operator=(const WfEventHold&) = delete;
};
// Per-run tail, ONLY for a result that was actually published (`wf_seq` = the
// wf_seq emit_run_result assigned it; 0 = nothing published -> no-op). The state
// follows the published result with the highest wf_seq (one CAS); acts on an
// edge only (error flag change, trace growth).
void wf_after_run_(xi::wf::WorkflowRt* wf, uint64_t wf_seq, bool sys_fail);
// Recompute every workflow's {state, health, used} and journal `workflow_state`
// for the ones that changed. _async: from threads that must not block (hot path,
// health row notifier under the registry lock).
void wf_reconcile_();
void wf_reconcile_async_();
// Project closed (quiescent boundary): reset every trace + compact the index.
void wf_project_closed_();
// An instance was removed / renamed away (its old name): retire its trace index.
void wf_instance_gone_(const std::string& name);
// The running workflow reached for an instance that does not exist (the call was refused).
// Error path only. list_workflows reports it as `missing`.
void wf_note_missing_(const char* name, bool push);
// P2b-3: the instances in `causes` (one renamed from `from` when set) reached new def
// generations: make a new wf_gen current for every workflow whose trace contains one
// of them, or for all when one is script_wide (memory only; the caller writes the returned bump). Config choke point only.
xi::config::History::WfBump wf_defs_changed_(const std::vector<xi::config::History::Cause>& causes,
                                             const std::string& from);
// P2b-3 workflow-scoped commit (service_workflows.cpp). The active script's
// workflows to hold while `targets` change: `also`, the ones whose trace contains a
// target or is incomplete, the ones with a lane that have used nothing yet (unknown),
// and every workflow that has called one of those.
std::set<std::string> wf_touching_(const std::vector<std::string>& targets, const std::string& also);
// The live instances in `name`'s trace. false + err: not declared, or the trace
// is unknown (it has not run) or incomplete.
bool wf_trace_instances_(const std::string& name, std::vector<std::string>& out, std::string& err);
bool wf_declared_(const std::string& name);
// Set the `switching` flag of exactly `names` (empty = none) and publish
// workflow_state for the changes now.
void wf_set_switching_(const std::set<std::string>& names);

// Workflow-scoped drain barrier (service_dispatch.cpp): only the lanes of the
// workflows a commit of `targets` touches stop taking frames (their triggers queue
// under their own queue_depth/overflow) and are drained; every other lane keeps
// running, and a run of one that reaches a target for the first time waits in
// CommitGate (xi_wf_gate.hpp) until release(). Holds from a successful hold() to
// release()/destruction. Dispatch must be up. Control thread only.
class WorkflowBarrier {
public:
    enum class Hold { Ok, Failed, NeedGlobal };
    WorkflowBarrier() = default;
    ~WorkflowBarrier() { release(); }
    WorkflowBarrier(const WorkflowBarrier&) = delete;
    WorkflowBarrier& operator=(const WorkflowBarrier&) = delete;
    // `also`: a workflow held regardless of its trace. `from_trace`: `targets` are the
    // instances in its trace; they are resolved again after each drain. Failed + err: a
    // run did not finish in time, or the trace is incomplete now. NeedGlobal: a target is
    // also reached by something no trace shows (it provides a capability, or was used
    // outside a run), or a held run and a run waiting at the gate seem to wait for each
    // other (a lock in the script). Nothing stays held on either.
    Hold hold(std::vector<std::string>& targets, const std::string& also, bool from_trace, std::string& err);
    // Threads no barrier can drain (CommitGate::Untraced): none is inside a target from
    // here to release(). Part of hold(); under the global barrier call it once the runs
    // are drained. False + err: one did not leave in time.
    bool hold_untraced(const std::vector<std::string>& targets, std::string& err);
    // The commit failed half way: nothing that waits may go on into a target. Follow
    // with a full dispatch stop, then release().
    void refuse();
    void release();
    const std::set<std::string>& held() const { return names_; }
private:
    std::set<std::string> names_;
    std::vector<std::shared_ptr<GroupLane>> lanes_;
    bool active_ = false, untraced_ = false;
};

// Shutdown: stop + join the reconcile worker; no workflow journal writes after.
// Call before the journal closes.
void wf_shutdown_();
// get_health support, from ONE snapshot of the workflows: the workflows whose
// trace contains `instance` (JSON array), and the kind:"workflow" component rows
// derived against the instance rows the same reply lists (`rows`).
struct WfHealthSnap {
    std::string name;
    std::vector<std::string> used;
    std::shared_ptr<const void> opaque;   // the full snapshot (service_workflows.cpp)
};
std::vector<WfHealthSnap> wf_health_snapshot_();
std::string wf_used_by_json_(const std::vector<WfHealthSnap>& snap, const std::string& instance);
void wf_append_health_components_(std::string& out, bool& first, const std::vector<WfHealthSnap>& snap,
                                  const std::map<std::string, xi::HealthRegistry::RowView>& rows);

// ---- production mode, exported bundles (service_mode.cpp; docs/internals/production-mode.md) ----
// Script instances that are out of service; script_set_def_ is how a command sets a script
// instance's def (the caller holds script_mu). Control thread only.
void script_refused_(const std::string& name, const std::string& why);
std::string script_refused_text_(const std::string& name);   // "" = it runs
int script_set_def_(const std::string& name, const std::string& def);

bool bundle_start_(const std::filesystem::path& exe_dir);   // true: this backend is one's; its files are checked
bool bundle_usable_();                                      // ... and they are all as exported
std::filesystem::path bundle_plugins_();
void mode_start_(bool production);                          // after the plugin manager has its compile env
bool production_mode_();
const char* mode_name_();
// The one gate in command dispatch. True: refused, and answered.
bool mode_refuses_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd& cmd);
bool bundle_may_open_(const std::string& folder, bool working_copy, std::string& err);
void mode_project_opened_(xi::ws::Server& srv);             // asks for the licence
void mode_project_closed_();
// The licence was refused: dispatch stays down. Control thread and emitters.
bool license_hold_();              // defined with config_fault_() in service_dispatch.cpp
void license_hold_set_(bool on);
bool dispatch_hold_();             // either of the two
std::string license_text_();
// service_heartbeat.cpp: the file the FE watches. plain_budget_ms: what a command that neither
// compiles nor waits for runs may take (0 = the default, 60 s).
void heartbeat_start_(const std::string& path, int plain_budget_ms);
void heartbeat_();        // one beat; the serving loop only
void heartbeat_stop_();
// Around a command on the serving loop: a long one tells the FE how long it may take.
struct CommandDeadline {
    explicit CommandDeadline(std::string_view name);
    ~CommandDeadline();
    CommandDeadline(const CommandDeadline&) = delete;
    CommandDeadline& operator=(const CommandDeadline&) = delete;
};
void license_poll_(xi::ws::Server& srv);                    // every turn of the main loop, between commands
void mode_health_components_(std::string& out, bool& first);
void cmd_get_mode_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_set_mode_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);

// ---- host event journal (production-ready-core.md §4; service_events.cpp) ----
namespace xi::journal { class Journal; }
void journal_open_(const std::filesystem::path& machine_dir, const std::string& boot_id);
xi::journal::Journal* journal_();   // null before journal_open_
// A `lifecycle` event {"event":<event>, ...fields_json members}. Control plane only.
void journal_lifecycle_(const char* event, const std::string& fields_json = "{}");
void journal_close_();
// cmd:run records the run_id it launched so the `control` record carries it.
void note_command_run_id_(int64_t run_id);               // stops subscribers, records `shutdown`, joins the writer
void events_on_conn_closed_(xi::ws::ConnId conn);
void events_unsubscribe_all_();
std::string journal_stats_json_();   // dispatch_stats "journal" block
// Project switch / teardown: release every pack the journal window still holds (§4.2c).
void journal_drop_packs_();
// xi::result_attach: the triggered run's event takes a ref of `pack` (service_result.cpp).
int32_t result_attach_cb(xi_pack_handle pack);

// ---- plugins as control clients / event subscribers (§5; service_plugin_clients.cpp) ----
void plugin_clients_install_();                    // publish xi.control@1 / xi.events@1 (before plugins load)
void plugin_clients_open_(xi::ws::Server& srv);    // connect them to the server + journal
using CommandShellFn = void (*)(xi::ws::Server&, std::string_view);
bool plugin_clients_poll_(xi::ws::Server& srv, CommandShellFn shell);   // control thread; true = more queued
void plugin_clients_halt_();                       // teardown begins: no plugin command runs any more
bool plugin_clients_stop_();                       // end every callback; false = leak the journal
std::string plugin_clients_stats_json_();          // the plugin part of the "journal" block
void cmd_subscribe_events_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_unsubscribe_events_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
void cmd_audit_tail_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed);
