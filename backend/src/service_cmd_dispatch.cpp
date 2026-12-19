//
// service_cmd_dispatch.cpp — dispatch-control command handlers, split from
// service_main.cpp (behavior-preserving; see service_state.hpp / service_cmds.hpp).
// The WS verbs around dispatch + the staged-config plane: cmd:run / set_timer_fps /
// reset_dispatch_stats / accept_partial_commit and cmd:exchange_instance / prepare_instance / commit_group.
//
// Deliberately NOT here: the dispatch-pool MACHINERY these verbs steer — the
// per-group lanes, pool lifecycle, trigger sink, controlled teardown — lives in the
// sibling-named service_dispatch.cpp. The guarded_plugin_call / script_grow_retry
// fault boundaries live in service_guard.hpp.
//
#include <xi/xi_assets.hpp>
#include <xi/xi_image_blob_io.hpp>
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <string>
#include <set>
#include <string_view>
#include <vector>

#include <yyjson.h>

#include <xi/xi_json.hpp>
#include <xi/xi_pack_contract.hpp>
#include <xi/xi_pack_abi.hpp>   // v12: cmd:run injects a sealed pack (pack_v1_iface)

#include "service_cmds.hpp"
#include "service_override.hpp"       // both layers of a rollback
#include "service_guard.hpp"          // guarded_plugin_call + script_grow_retry (fault boundaries)
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager methods (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_script_loader.hpp>    // IWYU: LoadedScript members (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_ws_server.hpp>

// Item-14 caught-fault policy helpers are DEFINED in service_sinks.cpp and
// declared in service_cmds.hpp (guarded_plugin_call — the shared plugin-
// entry fault boundary — needs them from every cmd TU now).

// ---- dispatch-control ------------------------------------------------------
void cmd_set_timer_fps_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Live synthetic-tick rate. fps <= 0 = no ticks (the default). Persisted by the
        // UI to project.json runtime.timer_fps.
        auto f = xp::get_number_field(parsed->args_json, "fps");
        int fps = f && *f > 0 ? (int)std::min(*f, 100000.0) : 0;   // clamp first: (int)1e300 is UB
        // max(1,..) so a high fps (>1000) doesn't round to 0, which the timer
        // loop reads as "off" (the opposite of what was asked). fps<=0 = off.
        int iv = fps > 0 ? std::max(1, 1000 / fps) : 0;
        set_timer_interval_(iv);
        std::string out = "{\"fps\":" + std::to_string(fps) +
                          ",\"interval_ms\":" + std::to_string(iv) + "}";
        send_rsp_ok(srv, id, out);
}

static constexpr const char* kEndHold =
    "prepare the targets again and commit them (a commit without a fresh prepare proves nothing), "
    "roll back or set the instances' defs, or accept_partial_commit";

// The input of a cmd:run as a sealed PACK (frame image + flat meta entries): the same
// payload shape a source's emit_pack produces. Nothing to inject = no trigger
// (current_trigger().is_active() == false). Runs on the lane worker.
void build_manual_pack_(xi::TriggerEvent& ev, int64_t run_id) {
    const std::string& frame_path = ev.manual->frame_path;
    const std::string& meta_json  = ev.manual->meta_json;
    bool inject = false;
    const xi_pack_v1* pf = xi::pack_v1_iface();
    xi_pack_builder pb = pf ? pf->builder_new() : XI_PACK_BUILDER_NULL;
    if (pb != XI_PACK_BUILDER_NULL) {
        if (!frame_path.empty()) {
            // Decode via the internal host helper (capability-only at v12:
            // requires an xi.image.decode provider — imgcodec instance or
            // --autoload-lib). 0 handle ⇒ nothing to inject.
            if (auto fn = xi::ImagePool::decode_image_fn()) {
                if (xi_image_handle h = fn(frame_path.c_str())) {
                    const xi_host_api* ha = script_host_api_();
                    // The decoded handle owns raw pixels. Copy into a headed blob.
                    inject = xi::add_u8_image(xi::pack_v4_iface(), pb, "frame",
                        ha->image_width(h), ha->image_height(h), ha->image_channels(h),
                        ha->image_data(h));
                    ha->image_release(h);
                }
            }
        }
        if (!meta_json.empty()) {
            if (yyjson_doc* idoc = yyjson_read(meta_json.data(), meta_json.size(), 0)) {
                yyjson_val* root = yyjson_doc_get_root(idoc);
                if (root && yyjson_is_obj(root)) {
                    size_t idx, max;
                    yyjson_val *k, *v;
                    yyjson_obj_foreach(root, idx, max, k, v) {
                        const char* key = yyjson_get_str(k);
                        if (!key) continue;
                        if (xi::pack_contract::kOrigin == key) {
                            inject = true;  // even origin-only input cannot claim live
                            continue;
                        }
                        if (yyjson_is_str(v)) {
                            const char* s = yyjson_get_str(v);
                            pf->builder_add_str(pb, key, s, (int32_t)std::strlen(s));
                            inject = true;
                        } else if (yyjson_is_bool(v) && pf->builder_add_bool) {
                            pf->builder_add_bool(pb, key, yyjson_get_bool(v) ? 1 : 0);
                            inject = true;
                        } else if (yyjson_is_int(v)) {
                            pf->builder_add_i64(pb, key, yyjson_get_sint(v));
                            inject = true;
                        } else if (yyjson_is_real(v)) {
                            pf->builder_add_f64(pb, key, yyjson_get_real(v));
                            inject = true;
                        }
                        // nested obj/arr: skipped (see note above)
                    }
                }
                yyjson_doc_free(idoc);
            }
        }
        if (inject) {
            // A headless run may have no plugin factory to publish the
            // pack reader and event releaser. The script needs both.
            xi::install_pack_abi();
            constexpr auto marker = xi::pack_contract::kOriginInject;
            pf->builder_add_str(pb, xi::pack_contract::kOrigin.data(),
                                marker.data(), (int32_t)marker.size());
            ev.pack = pf->builder_seal(pb);   // rc=1; the event owns our ref
            inject = (ev.pack != XI_PACK_NULL);
        } else {
            pf->builder_abandon(pb);
        }
    }
    if (inject) ev.id = { (uint64_t)run_id, 0 };   // synthesized, unique per run
}

// One run without a source, on the lane of `main` like any frame: it waits behind what is
// queued there, runs next to a live source, and a `drop_oldest` lane may evict it (its
// run_id then gets a drop marker).
void cmd_run_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // open_project does not compile the project's script (that's compile_and_load's
        // job), so this is the common headless gotcha (BUG-3).
        if (!g_eng.script().ok())
            return send_rsp_err(srv, id, "no script loaded — call compile_and_load first");
        if (config_fault_())
            return send_rsp_err(srv, id, "run refused: a commit failed and left instance(s) " + config_fault_text_() +
                                " half applied; " + kEndHold);
        if (license_hold_()) return send_rsp_err(srv, id, "run refused: " + license_text_());
        auto rs = g_eng.routing.load();
        auto lane = rs ? rs->manual_lane : nullptr;
        if (!lane) return send_rsp_err(srv, id, "run: the script has no `main`");
        auto m = std::make_shared<xi::ManualRun>();
        m->frame_path = xp::get_string_field(parsed->args_json, "frame_path").value_or("");
        xp::detail::find_key(parsed->args_json.data(), parsed->args_json.data() + parsed->args_json.size(),
                             "meta", m->meta_json);
        // Checked, numbered and queued in one step; the control thread never waits. The reply
        // still precedes everything about the run: whoever takes it waits for set_replied().
        struct Replied { std::shared_ptr<xi::ManualRun> m; ~Replied() { m->set_replied(); } } replied{m};
        xi::TriggerEvent ev;
        ev.group = lane->cfg.name;
        ev.manual = m;
        const int64_t run_id = enqueue_manual_(*lane, std::move(ev));
        if (!run_id) return send_rsp_err(srv, id, "run not launched: the queue is full");
        crash_set(crash_ctx().last_cmd, sizeof(crash_ctx().last_cmd), "run");
        crash_ctx().last_run_id = run_id;
        note_command_run_id_(run_id);   // the `control` record carries it (outcome = the run_result)
        send_rsp_ok(srv, id, "{\"run_id\":" + std::to_string(run_id) + ",\"ms\":0}");
}

// start / stop: accepted for old clients, and nothing more. Dispatch is up whenever a
// script is loaded; what stops is a source, what is disabled is an output.
void cmd_start_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        static std::atomic<bool> warned{false};
        if (!warned.exchange(true)) {
            xp::LogMsg lm; lm.level = "warn";
            lm.msg = "cmd '" + std::string(parsed->name) + "' is deprecated and does nothing: dispatch is always on. "
                     "Switch the sources and outputs instead; synthetic ticks: set_timer_fps.";
            std::fprintf(stderr, "[xinsp2] WARNING: %s\n", lm.msg.c_str());
            srv.reply_text(lm.to_json());
        }
        send_rsp_ok(srv, id, R"({"deprecated":true})");
}

// The per-lane counters of dispatch_stats start again; the *_lifetime ones do not.
void cmd_reset_dispatch_stats_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
        std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
        for (auto& l : g_eng.lanes) {
            std::lock_guard<std::mutex> ll(l->mu);
            l->dropped.store(0);
            l->high_watermark.store(l->q.size());
        }
        send_rsp_ok(srv, id, "{}");
}

// The operator takes a half-applied commit as it is: the hold ends although the group is
// not consistent. Audited (control record + a lifecycle event that names the instances).
void cmd_accept_partial_commit_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
        WfEventHold wf_hold;   // workflow_state events follow the reply
        if (!config_fault_()) return send_rsp_err(srv, id, "there is no partial commit to accept");
        const std::string names = config_fault_text_();
        auto guard = quiesce_dispatch_for_lifecycle_op_("accept_partial_commit", &srv);
        config_fault_clear_();
        set_status_internal("@commit", ("accepted: running on a partly committed group (" + names + ")").c_str());
        std::fprintf(stderr, "[xinsp2] WARNING: partial commit accepted as it is (%s)\n", names.c_str());
        const std::string data = xi::Json::object().set("instances", names).set("principal", config_principal_(srv)).dump();
        journal_lifecycle_("partial_commit_accepted", data);
        guard.resume();
        send_rsp_ok(srv, id, data);
}

// ---- config choke point helpers (exchange / prepare / commit / rollback) ------
// Canonical equality of two def snapshots (both present).
bool same_def_(const std::string& a, const std::string& b) {
    auto ca = xi::config::canonical(a), cb = xi::config::canonical(b);
    return ca && cb ? *ca == *cb : a == b;
}

// A script instance's def changed through prepare/commit/rollback/exchange: refresh
// the recompile replay shadow so the next compile_and_load replays THIS def.
static void refresh_script_def_cache_(const std::string& name, const std::optional<std::string>& def) {
    if (!def || xi::InstanceRegistry::instance().find(name)) return;
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    g_eng.instance_def_cache[name] = *def;
}

// Record a before/after pair (review #20 rule): both snapshots readable -> record
// only a real change; a snapshot that could not be read -> an audit-only ok:false
// record (no generation, the change is unverified), never a hashless generation.
// Returns the new def_gen, or 0 when nothing was recorded as a change.
static uint64_t record_transition_(const std::string& principal, const std::string& name, const std::string& op,
                                   const std::optional<std::string>& before, const std::optional<std::string>& after,
                                   bool* recorded = nullptr, ConfigBatch* batch = nullptr,
                                   const std::string& warning = {}) {
    if (recorded) *recorded = false;
    ConfigExtra extra; extra.batch = batch;
    if (!before || !after) {
        extra.ok = false;
        extra.error = std::string("def snapshot unavailable ") + (before ? "after" : "before") + " " + op +
                      "; change not verified";
        apply_config_change_(principal, name, op, before, after, extra);
        if (recorded) *recorded = true;
        return 0;
    }
    if (same_def_(*before, *after)) return 0;
    if (recorded) *recorded = true;
    refresh_script_def_cache_(name, after);
    extra.warning = warning;
    return apply_config_change_(principal, name, op, before, after, extra);
}

// Did commit() put the prepared def live? XI_PLUGIN_STAGED's commit export swallows
// an exception and the v12 ABI has no status (docs/roadmap/abi-v13.md), so the host
// reads the effective def back. get_def may legitimately add fields, round or drop
// some, so only a clear sign fails the commit: the def did not move at all AND
// contradicts the prepared one. Any other difference is reported as a warning.
enum class CommitCheck { Applied, NotApplied, Unclear };
using JsonDoc = std::unique_ptr<yyjson_doc, void (*)(yyjson_doc*)>;
static JsonDoc parse_def_(const std::string& s) { return JsonDoc(yyjson_read(s.data(), s.size(), 0), yyjson_doc_free); }
int def_diff_(const std::string& want, const std::string& have) {
    auto w = parse_def_(want), h = parse_def_(have);
    return w && h ? xi::override_::diff_vals(yyjson_doc_get_root(w.get()), yyjson_doc_get_root(h.get())) : -1;
}
bool def_took_(const std::string& want, const std::optional<std::string>& before, const std::string& live) {
    const int d = def_diff_(want, live);
    if (d != 1) return d == 0;
    if (!before) return false;
    auto w = parse_def_(want), b = parse_def_(*before), l = parse_def_(live);
    size_t i, n; yyjson_val *k, *v;
    if (w && b && l && yyjson_is_obj(yyjson_doc_get_root(w.get())))
        yyjson_obj_foreach(yyjson_doc_get_root(w.get()), i, n, k, v) {
            auto now = yyjson_obj_getn(yyjson_doc_get_root(l.get()), yyjson_get_str(k), yyjson_get_len(k));
            auto old = yyjson_obj_getn(yyjson_doc_get_root(b.get()), yyjson_get_str(k), yyjson_get_len(k));
            if (now && !(old && yyjson_equals(now, old))) return true;
        }
    return false;
}
static CommitCheck check_commit_(const std::string& prepared, const std::optional<std::string>& before,
                                 const std::string& after) {
    const int d = def_diff_(prepared, after);
    if (d < 0) return CommitCheck::Unclear;
    if (d == 0) return CommitCheck::Applied;
    return d == 2 && before && same_def_(*before, after) ? CommitCheck::NotApplied : CommitCheck::Unclear;
}

// Exchange commands the core itself sends to SCRIPT instances (the orchestration
// convention): a client must use prepare_instance / commit_group / rollback, which
// carry the snapshots, barrier and generation accounting.
static bool reserved_script_command_(const std::string& c) { return c == "prepare" || c == "commit"; }

// Is `command` declared read-only by the backend instance's plugin (plugin.json
// readonly_commands)? Host-internal "$conn..." commands are the core's own.
static bool exchange_readonly_(const std::shared_ptr<xi::InstanceBase>& inst, const std::string& command) {
    if (command.rfind("$conn", 0) == 0) return true;
    if (command.empty()) return false;
    auto* pi = g_eng.plugin_mgr().find_plugin(inst->plugin_name());
    if (!pi) return false;
    for (auto& c : pi->readonly_commands)
        if (c == command) return true;
    return false;
}

void cmd_exchange_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Crash-blame: capture which instance/plugin we're about to talk to.
        if (auto in = xp::get_string_field(parsed->args_json, "name")) {
            crash_set(crash_ctx().last_cmd, sizeof(crash_ctx().last_cmd), "exchange_instance");
            crash_set(crash_ctx().last_instance, sizeof(crash_ctx().last_instance), in->c_str());
            if (auto inst = xi::InstanceRegistry::instance().find(*in)) {
                crash_set(crash_ctx().last_plugin, sizeof(crash_ctx().last_plugin),
                          inst->plugin_name().c_str());
                // G2.1 — exchange() also enters plugin code; attribute a fault here.
                stamp_culprit_(in->c_str(), inst->plugin_name());
            }
        }
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        std::string cmd_str;
        if (xp::detail::find_key(parsed->args_json.data(),
                                  parsed->args_json.data() + parsed->args_json.size(),
                                  "cmd", cmd_str)) {
        } else {
            cmd_str = "{}";
        }
        // Config choke point (review #15): an exchange command the plugin did NOT mark
        // readonly may change the def, so it is bracketed by get_def snapshots and
        // recorded (op exchange_instance) only when the def actually changed.
        const std::string command = xp::get_string_field(cmd_str, "command").value_or(std::string());
        const std::string principal = config_principal_(srv);
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        if (inst) {
            const bool track = !exchange_readonly_(inst, command);
            // Tell the plugin WHICH client is asking ({"$conn":N,...} - service_seat.cpp)
            // so per-connection state (expose subscriptions) can be keyed by it. Plugin
            // instances only; the script-declared path below keeps the raw cmd.
            cmd_str = seat_tag_exchange_(srv, std::move(cmd_str));
            // Item-14 fault surface — the SAME guarded_plugin_call boundary as
            // the script-side exchange (use_exchange_cb) / pack-door surfaces:
            // quarantined → refuse WITHOUT entering plugin code (data plane ⇒
            // gated); a pending (on_fault=reinit) rebuild is applied first; a
            // caught crash feeds note_instance_crash_ + apply_on_fault_policy_
            // so an exchange()-only crash-loop trips health/reinit/refuse.
            auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
            std::string result;
            xi::CAbiInstanceAdapter::DefSpan defs;   // read in the same call as the command
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "exchange()", /*gate_quarantined=*/true, [&] {
                if (track && adapter) result = adapter->exchange(cmd_str, defs);
                else result = inst->exchange(cmd_str);
            });
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                if (track && adapter) {
                    record_transition_(principal, *iname, "exchange_instance", defs.before, defs.after);
                    // A verified def change makes a def staged before it obsolete — read from the two
                    // snapshots, not from the history (which may be off). The adapter's revision
                    // check at commit covers the other ways a def moves.
                    if (defs.before && defs.after && !same_def_(*defs.before, *defs.after)) staged_def_superseded_(*iname);
                    // What an operator switched off is on disk before he hears that it is off.
                    if (std::string why; !adapter->sticky().empty() && !g_eng.plugin_mgr().keep_switch(*iname, defs.after, why)) {
                        send_rsp_err(srv, id, "'" + *iname + "' did it, but whether it is switched off could not be recorded: after a "
                                              "restart of the backend it may be on again (" + why + ")");
                        break;
                    }
                }
                send_rsp_ok(srv, id, result);
                break;
            case PluginCallResult::Kind::Quarantined:
                send_rsp_err(srv, id, adapter->refused() ? "instance '" + *iname + "' does not run: " + adapter->refused_why() + "; set its def"
                                                         : "instance quarantined (on_fault=refuse): " + *iname);
                break;
            case PluginCallResult::Kind::Crashed: {
                char msg[256];
                std::snprintf(msg, sizeof(msg), "exchange '%s' crashed: 0x%08X (%s)",
                             iname->c_str(), r.seh_code, r.what.c_str());
                send_rsp_err(srv, id, msg);
                break;
            }
            case PluginCallResult::Kind::Threw:
                send_rsp_err(srv, id, "exchange error: " + r.what);
                break;
            }
        } else {
            if (reserved_script_command_(command))
                return send_rsp_err(srv, id, "exchange command '" + command + "' is reserved for the core's "
                                    "orchestration on script instances; use prepare_instance / commit_group / rollback");
            if (auto out = script_refused_text_(*iname); !out.empty()) return send_rsp_err(srv, id, out);
            // Script instances declare no readonly commands: always bracketed.
            auto before = snapshot_def_(*iname);
            bool sent = false;
            {
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok() && g_eng.script().exchange_instance) {
                try {
                    std::vector<char> rsp(256 * 1024);
                    // -1 = instance not found (terminal); other negatives = grow+retry.
                    int n = script_grow_retry(rsp, /*minus_one_is_terminal=*/true,
                        [&](char* b, int len, bool again) {
                            return g_eng.script().exchange_instance(iname->c_str(), again ? nullptr : cmd_str.c_str(), b, len);
                        });
                    if (n >= 0) { send_rsp_ok(srv, id, std::string(rsp.data(), (size_t)n)); sent = true; }
                    else        send_rsp_err(srv, id, "exchange_instance failed");
                } catch (const seh_exception& e) {
                    char msg[256];
                    std::snprintf(msg, sizeof(msg), "script exchange '%s' crashed: 0x%08X (%s)",
                                 iname->c_str(), e.code, e.what());
                    send_rsp_err(srv, id, msg);
                    xi::recover_seh_stack_or_die(e.code, "cmd script exchange_instance");
                }
            } else {
                send_rsp_err(srv, id, "instance not found: " + *iname);
            }
            }
            if (sent && before) record_transition_(principal, *iname, "exchange_instance", before, snapshot_def_(*iname));
        }
}

// Script instances: the def last staged by prepare_one_, verified at commit.
// Command thread only.
struct ScriptPrepared { std::string def; xi::assets::Hold assets; int64_t generation = 0; };   // generation: the script it was prepared on
static std::unordered_map<std::string, ScriptPrepared> g_script_prepared;
static std::set<std::string> g_script_superseded;   // see StagedDef::stale
// Staged plugin instances: the same, with the instance it was staged on (a removed
// and recreated one has nothing staged).
// `stale`: the plugin's staging slot held a def that must never go live, because another
// def went live after the prepare, or the rollback that staged it failed. Since ABI v13
// the plugin is told to drop it (xi_plugin_prepare(inst, NULL, NULL)); the host still does
// not call commit() until something else is prepared; the text is the reason, for the reply.
struct StagedDef {
    std::weak_ptr<xi::InstanceBase> inst;
    std::string def;
    const struct StaleReason* stale = nullptr;
    std::optional<std::string> project;   // the project layer once it is live (a machine override applies)
};
static std::unordered_map<std::string, StagedDef> g_staged_defs;
// Why a staged def must not go live: `code` is the reply's machine-readable "stale",
// `text` its "warning".
struct StaleReason { const char* code; const char* text; };
static constexpr StaleReason kStaleSupersededR{"superseded",
    "nothing was committed: the prepared def was replaced by a later change; prepare it again"};
static constexpr StaleReason kStaleFailedR{"failed",
    "nothing was committed: the last commit of this def failed; prepare it again"};
static constexpr StaleReason kStaleRollbackR{"rollback",
    "nothing was committed: what is staged comes from a failed rollback; prepare a def first"};
static constexpr const StaleReason* kStaleSuperseded = &kStaleSupersededR;
static constexpr const StaleReason* kStaleFailed = &kStaleFailedR;
static constexpr const StaleReason* kStaleRollback = &kStaleRollbackR;
// ABI v13: the plugin forgets its staged def. A fault here is logged, not fatal: the
// host never commits a stale entry anyway.
static void drop_plugin_staging_(const std::shared_ptr<xi::InstanceBase>& inst) {
    auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    if (!a || !a->staged()) return;
    try { a->drop_staged(); }
    catch (const std::exception& e) { std::fprintf(stderr, "[xinsp2] %s: dropping its staged def failed: %s\n", inst->name().c_str(), e.what()); }
    catch (...) { std::fprintf(stderr, "[xinsp2] %s: dropping its staged def failed\n", inst->name().c_str()); }
}

void staged_def_superseded_(const std::string& instance) {
    if (auto it = g_staged_defs.find(instance); it != g_staged_defs.end()) {
        if (!it->second.stale) drop_plugin_staging_(it->second.inst.lock());
        it->second.stale = kStaleSuperseded;
    }
    if (g_script_prepared.erase(instance)) g_script_superseded.insert(instance);
}

// Stage `def` on one instance (the body of cmd:prepare_instance). Returns ok; on
// success `data` is the reply payload, on failure `err` the error text.
static bool prepare_one_(const std::string& name, const std::string& def_str,
                         const std::optional<std::string>& folder, std::string& data, std::string& err) {
        const std::string* iname = &name;
        data = "{}";
        // Orchestrator STAGE (ABI v7, task #69): load a new config's heavy assets
        // into an instance's BACKGROUND staging slot, off the critical path — the
        // live config keeps running. Pair with commit_group to swap them in
        // frame-perfectly. For a plugin that opted into XI_PLUGIN_STAGED this calls
        // its ungated prepare() (concurrent with process); otherwise it falls back
        // to a gated set_def (immediate swap — the tier-1 path). Script-side
        // instances keep the exchange convention.
        // args: { "name": "cam0", "def": { ... }, "folder"?: "..." }
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        if (inst) {
            // Wave-2 #1: this site had DRIFTED to a bare `catch (const
            // std::exception&)` — seh_exception derives from std::exception, so
            // an SEH fault WAS caught here but recover_seh_stack_or_die never
            // ran (a plugin STACK_OVERFLOW left this WS thread's stack guard
            // page consumed → the next deep call corrupted memory instead of
            // faulting), and there was no quarantine gate / crash bookkeeping.
            // guarded_plugin_call restores the full ritual. prepare() is
            // quarantine-UNGATED (round-3 S1 fix): the previous round gated it on
            // the theory that prepare's success path never sets InstState::Active
            // so it "can't lift a quarantine" — but for a STAGED plugin the
            // DOCUMENTED on_fault=refuse remedy is prepare_instance →
            // commit_group, and gating prepare dead-ended that recovery at step 1
            // (commit alone cannot re-stage). Same config-plane rationale as
            // set_def/commit — see the gate_quarantined comment in
            // service_cmds.hpp.
            auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
            bool ok = false;
            // P2a: an outstanding prepare is `warming`; it returns to the prior
            // lifecycle when the call ends (failures go through set_inst_state).
            xi::Lifecycle prior = xi::Lifecycle::Starting;
            if (!xi::health().lifecycle_of(*iname, prior)) prior = xi::Lifecycle::Starting;
            xi::health().set_lifecycle(*iname, xi::Lifecycle::Warming);
            // The record of an earlier prepare goes before the hook: a replacement that fails
            // half way may already have overwritten the plugin's slot.
            g_staged_defs.erase(name);
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "prepare()", /*gate_quarantined=*/false, [&] {
                ok = inst->prepare(def_str, folder ? *folder : std::string());
            });
            if (r.kind == PluginCallResult::Kind::Quarantined || (r.kind == PluginCallResult::Kind::Ok && ok))
                xi::health().set_lifecycle(*iname, prior);
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                // Every backend prepare is recorded (also an unstaged plugin, whose prepare is
                // its set_def): a commit proves a def only with a fresh record.
                if (ok) g_staged_defs[name] = {inst, def_str, nullptr};
                if (ok) return true;
                if (adapter) err = adapter->asset_error();
                if (!err.empty()) {   // the plugin was not asked: nothing changed
                    xi::health().set_lifecycle(*iname, prior);
                    return false;
                }
                if (adapter) err = adapter->unconfirmed();
                if (err.empty()) err = "prepare returned false";
                set_inst_state(*iname, InstState::Faulted, err);
                return false;
            case PluginCallResult::Kind::Quarantined:
                err = "instance quarantined (on_fault=refuse): " + *iname;
                return false;
            case PluginCallResult::Kind::Crashed: {
                char msg[256];
                std::snprintf(msg, sizeof(msg), "prepare '%s' crashed: 0x%08X (%s)",
                             iname->c_str(), r.seh_code, r.what.c_str());
                set_inst_state(*iname, InstState::Faulted, msg);
                err = msg;
                return false;
            }
            case PluginCallResult::Kind::Threw:
                set_inst_state(*iname, InstState::Faulted, r.what);
                err = "prepare error: " + r.what;
                return false;
            }
        } else {
            // Script-side: exchange convention {command:"prepare", def, folder}.
            std::string cmd = "{\"command\":\"prepare\",\"def\":" + def_str;
            if (folder) { cmd += ",\"folder\":"; xp::json_escape_into(cmd, *folder); }
            cmd += "}";
            if (!(err = script_refused_text_(*iname)).empty()) return false;
            xi::assets::Hold assets;   // like a plugin instance: without its assets it is not asked
            if (!xi::assets::store().hold(def_str, assets, err)) return false;
            // An earlier prepare is not eligible any more from here on: the replacement may
            // overwrite the instance's slot and then fail.
            g_script_prepared.erase(name);
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok() && g_eng.script().exchange_instance) {
                // Script-side prepare enters plugin code — guard like the backend
                // path above (and exchange_instance) so a throw/fault isn't fatal.
                try {
                    std::vector<char> buf(xi::detail::kExchangeInitialCap);
                    // -1 = instance not found (terminal); other negatives = grow+retry.
                    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true,
                        [&](char* b, int len, bool again) {
                            return g_eng.script().exchange_instance(iname->c_str(), again ? nullptr : cmd.c_str(), b, len);
                        });
                    if (n >= 0) {
                        // Remember what was staged: commit verifies the effective def
                        // against it (a script instance without a prepare/commit
                        // handler answers {} to both and changes nothing — review #2).
                        g_script_prepared[name] = {def_str, std::move(assets),
                                                   g_eng.script_generation.load(std::memory_order_relaxed)};
                        g_script_superseded.erase(name);
                        data.assign(buf.data(), (size_t)n);
                        return true;
                    }
                    err = "prepare failed";
                } catch (const seh_exception& e) {
                    char msg[256];
                    std::snprintf(msg, sizeof(msg), "script prepare '%s' crashed: 0x%08X (%s)",
                                 iname->c_str(), e.code, e.what());
                    err = msg;
                    xi::recover_seh_stack_or_die(e.code, "cmd script prepare_instance");
                } catch (const std::exception& e) {
                    err = std::string("script prepare error: ") + e.what();
                }
            } else {
                err = "instance not found: " + *iname;
            }
        }
        return false;
}

// Stage + record: a non-staged plugin applies prepare() immediately (tier-1
// fallback), so the live def moved and the choke point records it. A STAGED plugin
// leaves the live def untouched; its record is written at commit.
static bool prepare_recorded_(const std::string& principal, const std::string& name, const std::string& def_str,
                              const std::optional<std::string>& folder, const std::string& op,
                              std::string& data, std::string& err, uint64_t& gen) {
    auto before = snapshot_def_(name);
    const bool ok = prepare_one_(name, def_str, folder, data, err);
    gen = config_gen_(name);
    if (!ok) {
        ConfigExtra extra;
        extra.ok = false; extra.error = err;
        if (before) apply_config_change_(principal, name, op, before, def_str, extra);
        return false;
    }
    if (uint64_t g = record_transition_(principal, name, op, before, snapshot_def_(name))) gen = g;
    return true;
}

void cmd_prepare_instance_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Orchestrator STAGE (ABI v7, task #69): load a new config's heavy assets
        // into an instance's BACKGROUND staging slot, off the critical path — the
        // live config keeps running. Pair with commit_group to swap them in
        // frame-perfectly. args: { "name": "cam0", "def": { ... }, "folder"?: "..." }
        auto iname = xp::get_string_field(parsed->args_json, "name");
        if (!iname) { send_rsp_err(srv, id, "missing name"); return; }
        std::string def_str;
        if (!xp::detail::find_key(parsed->args_json.data(),
                                  parsed->args_json.data() + parsed->args_json.size(),
                                  "def", def_str)) {
            def_str = "{}";
        }
        auto folder = xp::get_string_field(parsed->args_json, "folder");
        std::string data, err;
        uint64_t gen = 0;
        // A plugin without a staging slot applies prepare() at once. Hold the workflows
        // that use it (their frames queue) until the new wf_gen is current, so no run
        // works with the new def under the old generation.
        WorkflowBarrier barrier;
        DispatchPoolGuard guard;
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        if (inst && !machine_only_unchanged_(*iname, inst->plugin_name(), def_str, err))
            return send_rsp_err(srv, id, "prepare_instance: " + err);
        // Like every def for the project layer: the plugin gets it with the machine's on top.
        std::optional<std::string> project;
        if (inst && !override_merge_(*iname, inst->plugin_name(), def_str, project, err))
            return send_rsp_err(srv, id, "prepare_instance: " + err);
        xi::assets::Hold warm;   // looked up (and hashed, once) before any workflow is held
        std::string no_asset;
        (void)xi::assets::store().hold(def_str, warm, no_asset);
        if (adapter && !adapter->staged()) {
            std::vector<std::string> one{*iname};
            const auto h = barrier.hold(one, {}, /*from_trace=*/false, err);
            if (h == WorkflowBarrier::Hold::Failed) return send_rsp_err(srv, id, "prepare_instance: " + err);
            if (h == WorkflowBarrier::Hold::NeedGlobal) guard = quiesce_dispatch_for_lifecycle_op_("prepare_instance", &srv);
        }
        if (!prepare_recorded_(config_principal_(srv), *iname, def_str, folder, "prepare_instance", data, err, gen))
            return send_rsp_err(srv, id, err);
        if (auto st = g_staged_defs.find(*iname); adapter && adapter->staged() && st != g_staged_defs.end()) st->second.project = project;
        else if (project) override_project_live_(*iname, *project);
        // Backend instances reply {} + def_gen; script instances keep their exchange reply.
        send_rsp_ok(srv, id, data == "{}" ? with_def_gen_(data, gen) : data);
}

// The def of a backend instance; nullopt when the plugin cannot give it now.
static std::optional<std::string> read_def_(const std::shared_ptr<xi::InstanceBase>& inst) {
    auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    std::optional<std::string> def;
    auto r = guarded_plugin_call(inst->name().c_str(), adapter, inst->plugin_name(), "get_def()",
                                 /*gate_quarantined=*/false,
                                 [&] { def = adapter ? adapter->read_def() : std::optional<std::string>(inst->get_def()); });
    return r.ok() ? def : std::nullopt;
}

// Commit `targets` inside an already-held drain barrier (the body of
// cmd:commit_group) and route each target whose live def changed through the choke
// point. `before` holds the pre-barrier snapshots. Replies via finish_commit_.
struct CommitOutcome {
    bool ok = false;
    std::string result;
    uint64_t def_gen = 0;
    bool recorded = false;
    std::optional<std::string> after;   // effective def after the commit (ok only)
    std::string warning;                // live, but not exactly the prepared def
    const StaleReason* stale = nullptr; // nothing new went live: why (also in `warning`)
    std::optional<std::string> want;    // what was prepared for it, when that is known
    bool proved = true;                 // the prepared def went live, as far as anybody can tell
    bool unreadable = false;            // backend instance: get_def() gave nothing after the commit
};
// `record` false: the caller (rollback) writes the one record itself. With `batch`
// the records are collected there and nothing is written to disk here.
static std::vector<CommitOutcome> commit_targets_(const std::vector<std::string>& targets,
                                                  const std::vector<std::optional<std::string>>& before,
                                                  const std::string& principal, const std::string& op,
                                                  ConfigBatch* batch, bool record = true) {
        std::vector<CommitOutcome> out(targets.size());
        for (size_t i = 0; i < targets.size(); ++i) {
            std::string r; bool ok = false;
            bool backend = false, proved = true;
            auto inst = xi::InstanceRegistry::instance().find(targets[i]);
            if (inst) {
                backend = true;
                // First-class commit() slot (ABI v7): swap staging → live. The
                // result echoes the now-live def. A plugin with no double-slot
                // gets the InstanceBase no-op (it already swapped in set_def).
                // Wave-2 #1: this site had the same drifted bare std::exception
                // catch as cmd_prepare_instance_ (no stack-guard recovery after
                // an SEH fault, no crash bookkeeping) — inside the drain
                // barrier. guarded_plugin_call restores the full ritual.
                // NOT quarantine-gated: a successful commit runs
                // set_inst_state(Active) below, which is the DOCUMENTED
                // operator re-enable for an on_fault=refuse quarantine (the
                // quarantine error message itself names commit_group) — gating
                // it would make quarantine unrecoverable via its own remedy.
                auto st = g_staged_defs.find(targets[i]);
                if (st != g_staged_defs.end() && st->second.inst.lock() != inst) {
                    g_staged_defs.erase(st);
                    st = g_staged_defs.end();
                }
                const StaleReason* stale = st != g_staged_defs.end() ? st->second.stale : nullptr;
                if (st != g_staged_defs.end() && !stale) out[i].want = st->second.def;
                auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
                // Only a fresh prepare proves anything. Without one (a bare retry after a partial
                // commit) a commit() that returns is a no-op and the hold stays: it ends with a
                // fresh commit of the group, a set def that converges, or accept_partial_commit.
                proved = st != g_staged_defs.end() && !stale;
                PluginCallResult gr;
                if (proved)   // no eligible record: the hook is not called (it could apply an old slot)
                    gr = guarded_plugin_call(targets[i].c_str(), adapter, inst->plugin_name(),
                                             "commit()", /*gate_quarantined=*/false, [&] { inst->commit(); });
                if (gr.ok()) {   // a call of its own: a plugin that never could give its def still commits
                    auto d = read_def_(inst);
                    out[i].unreadable = !d;
                    r = d.value_or("{}");
                    ok = true;
                }
                if (gr.kind == PluginCallResult::Kind::Crashed) {
                    char em[256];
                    std::snprintf(em, sizeof(em), "{\"error\":\"commit crashed: 0x%08X\"}", gr.seh_code);
                    r = em; ok = false;
                } else if (gr.kind == PluginCallResult::Kind::Threw) {
                    r = "{\"error\":" + xi::json_escape(gr.what) + "}"; ok = false;
                }
                // get_def() worked before and does not now: nobody knows what is live.
                if (ok && out[i].unreadable && before[i] && !same_def_(*before[i], "{}")) {
                    ok = false;
                    r = "{\"error\":\"the def could not be read back after commit(); whether it applied is unknown\"}";
                }
                if (ok && adapter && adapter->refused()) {   // its configured def is still not in place
                    ok = false;
                    r = "{\"error\":" + xi::json_escape("it does not run: " + adapter->refused_why()) + "}";
                } else if (std::string why; ok && adapter && !(why = adapter->unconfirmed()).empty()) {
                    ok = false;
                    r = "{\"error\":" + xi::json_escape(why) + "}";
                }
                if (stale) {   // stays marked until the next prepare
                    if (ok) { out[i].warning = stale->text; out[i].stale = stale; }
                } else if (st != g_staged_defs.end()) {
                    // ABI v13: commit() returns a status (a failure arrived above as Threw),
                    // so the effective def is no longer compared with the prepared one.
                    if (ok && st->second.project) override_project_live_(targets[i], *st->second.project);
                    // A failed commit stays staged as stale: only a fresh prepare commits again.
                    if (ok) g_staged_defs.erase(st);
                    else st->second.stale = kStaleFailed;
                }
            } else {
                // Script-side instances keep the exchange convention.
                bool found = false;
                std::optional<ScriptPrepared> attempt;   // the fresh prepare this commit spends (pins held to the end)
                if (auto why = script_refused_text_(targets[i]); !why.empty()) {
                    r = "{\"error\":" + xi::json_escape(why) + "}";
                    found = true;
                } else if (g_script_superseded.count(targets[i])) {
                    if (auto eff = snapshot_def_(targets[i])) { r = *eff; ok = found = true; }
                    out[i].warning = kStaleSuperseded->text;
                    out[i].stale = kStaleSuperseded;
                    proved = false;
                } else if (auto pit = g_script_prepared.find(targets[i]); pit == g_script_prepared.end() ||
                           pit->second.generation != g_eng.script_generation.load(std::memory_order_relaxed)) {
                    // (A prepare made on an earlier script load is never inherited by a reload.)
                    if (pit != g_script_prepared.end()) g_script_prepared.erase(pit);
                    // Nothing freshly prepared: the commit hook is not called (it could apply an
                    // old slot), and a no-op proves nothing.
                    if (auto eff = snapshot_def_(targets[i])) { r = *eff; ok = found = true; }
                    proved = false;
                } else {
                // The prepare is spent from here on, whatever the hook does.
                attempt = std::move(pit->second);   // the record (and its pins) moves into this attempt
                g_script_prepared.erase(pit);
                std::lock_guard<std::mutex> lk(g_eng.script_mu);
                if (g_eng.script().ok() && g_eng.script().exchange_instance) {
                    // Script-side commit enters plugin code — guard like the backend
                    // inst->commit() path above so a throw/fault isn't fatal (record
                    // it as a per-target failure and keep committing the rest).
                    try {
                        const char* commit_cmd = R"({"command":"commit"})";
                        std::vector<char> buf(xi::detail::kExchangeInitialCap);
                        // -1 = instance not found (terminal); other negatives = grow+retry.
                        int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true,
                            [&](char* b, int len, bool again) {
                                return g_eng.script().exchange_instance(targets[i].c_str(), again ? nullptr : commit_cmd, b, len);
                            });
                        if (n >= 0) { r.assign(buf.data(), (size_t)n); ok = true; }
                        found = n != -1;
                    } catch (const seh_exception& e) {
                        char em[256];
                        std::snprintf(em, sizeof(em), "{\"error\":\"commit crashed: 0x%08X\"}", e.code);
                        r = em; found = true;
                        xi::recover_seh_stack_or_die(e.code, "cmd script commit");
                    } catch (const std::exception& e) {
                        r = "{\"error\":" + xi::json_escape(e.what()) + "}"; found = true;
                    }
                }
                }
                if (!ok && !found) r = "{\"error\":\"instance not found\"}";
                // Review #2: a script commit "succeeds" for any reply, so verify the
                // effective def is the one prepare staged. Only that proves the commit.
                if (ok && attempt) {
                    out[i].want = attempt->def;
                    auto eff = snapshot_def_(targets[i]);
                    if (!eff || !same_def_(*eff, attempt->def)) {
                        ok = false;
                        r = "{\"error\":\"commit did not apply the prepared def (effective def differs; does the "
                            "script instance handle the prepare/commit exchange commands?)\"}";
                    }
                }
                if (!attempt) proved = false;
                attempt.reset();   // pins go after the hook and the readback
            }
            const ConfigFault fault = config_fault_get_();
            // A no-op commit (nothing freshly prepared) applied nothing: it must not lift a
            // quarantine (on_fault=refuse) nor any other Faulted state.
            if (!ok) set_inst_state(targets[i], InstState::Faulted, "commit failed");
            else if (proved) set_inst_state(targets[i], InstState::Active);
            if (!proved) config_fault_put_(fault);   // nothing new went live: an earlier partial commit is not resolved
            out[i].ok = ok;
            out[i].proved = proved;
            out[i].result = r;
            // Backend commit() echoes the now-live def; a script commit returns its
            // exchange reply, so re-read the def for the record.
            if (ok) out[i].after = backend ? std::optional<std::string>(r.empty() ? "{}" : r) : snapshot_def_(targets[i]);
            out[i].def_gen = config_gen_(targets[i]);
            if (!record) continue;
            if (!ok) {
                ConfigExtra extra; extra.ok = false; extra.error = "commit failed"; extra.batch = batch;
                apply_config_change_(principal, targets[i], op, before[i], std::nullopt, extra);
                out[i].recorded = true;
            } else if (uint64_t g = record_transition_(principal, targets[i], op, before[i], out[i].after,
                                                       &out[i].recorded, batch, out[i].warning)) {
                out[i].def_gen = g;
            }
        }
        return out;
}

// PARTIAL COMMIT (review 04 #5, P0). The group did NOT commit as a unit: some targets took
// the new def, at least one failed. Running on would silently mix new and old config, so
// dispatch is held: frames (queued, or still arriving) are dropped with markers until THAT
// group is consistent (config_fault_settle_) or the operator accepts it. There is no
// automatic rollback of the targets that took their def.
// Called while every barrier of the commit still stands: once they go, the flag alone keeps
// the workers from running a queued frame.
static bool hold_if_partial_(const std::vector<std::string>& targets, const std::vector<std::optional<std::string>>& before,
                             const std::vector<CommitOutcome>& outs) {
        bool all = true;
        std::set<std::string> proved;   // committed with a fresh prepare
        for (size_t i = 0; i < outs.size(); ++i) {
            all = all && outs[i].ok;
            if (outs[i].ok && outs[i].proved) proved.insert(targets[i]);
        }
        // A fault group ends when ALL of ITS targets were proved here: an unprepared extra
        // target, or one that failed now, does not veto it. Done first (barrier still held),
        // before this command's own failure is recorded as a new group.
        if (!proved.empty()) config_fault_covered_(proved);
        if (all) return false;
        FaultGroup g;
        for (size_t i = 0; i < targets.size(); ++i) {
            if (outs[i].ok && before[i] && outs[i].after && same_def_(*before[i], *outs[i].after)) continue;   // did not move
            g.targets[targets[i]] = {before[i], outs[i].want, outs[i].after,
                                     outs[i].ok ? FaultGroup::State::New : FaultGroup::State::Unknown};
        }
        config_fault_add_(std::move(g));
        return true;
}

// Resume dispatch (on a partial commit it stays held), then write `batch` to disk and send the
// commit_group-shaped reply. `partial` = hold_if_partial_(). A failure without it: the
// failed target has its previous def back for certain (rollback), so nothing is half applied
// and dispatch goes on.
static void finish_commit_(xi::ws::Server& srv, int64_t id, DispatchPoolGuard& guard,
                           const std::vector<std::string>& targets, const std::vector<CommitOutcome>& outs,
                           ConfigBatch* batch, std::string extra_fields, bool partial) {
        std::string results = "[";
        bool any_fail = false;
        for (size_t i = 0; i < targets.size(); ++i) {
            if (i) results += ",";
            results += "{\"name\":"; xp::json_escape_into(results, targets[i]);
            results += ",\"ok\":"; results += outs[i].ok ? "true" : "false";
            results += ",\"def_gen\":" + std::to_string(outs[i].def_gen);
            results += ",\"result\":"; results += outs[i].result.empty() ? "null" : outs[i].result;
            if (!outs[i].warning.empty()) { results += ",\"warning\":"; xp::json_escape_into(results, outs[i].warning); }
            // A machine-readable reason next to the text (clients match this, not the words).
            if (outs[i].stale) { results += ",\"stale\":"; xp::json_escape_into(results, outs[i].stale->code); }
            results += "}";
            if (!outs[i].ok) any_fail = true;
        }
        results += "]";
        const bool was_running = dispatch_is_up_();
        guard.resume();
        if (partial && was_running) dispatch_held_("partial_commit");   // get_health and the event stream say so
        if (batch) config_batch_write_(*batch);
        std::string status = any_fail ? "partial" : "committed";
        std::string data = "{\"status\":\"" + status + "\"" + extra_fields + ",\"results\":" + results + "}";
        if (partial) {
            // A sticky status under "@commit" lets a status poll / the FE see it after this
            // rsp returns.
            set_status_internal("@commit",
                "config fault: partial commit — dispatch held, operator intervention required");
            send_rsp_err(srv, id, "one or more commits failed — partial commit, dispatch held; " +
                                  std::string(kEndHold), data);
        } else if (any_fail) {
            send_rsp_err(srv, id, "the rollback failed; the previous def is live", data);
        } else {
            // All committed (another group's partial commit keeps its hold).
            if (!config_fault_()) set_status_internal("@commit", "ok");
            send_rsp_ok(srv, id, data);
        }
}

// The commit under the global barrier: `guard` holds dispatch, its runs are drained.
static void commit_group_global_(xi::ws::Server& srv, int64_t id, DispatchPoolGuard& guard,
                                 const std::vector<std::string>& targets,
                                 const std::vector<std::optional<std::string>>& before,
                                 const std::string& principal, std::string extra_fields = {}) {
        std::string err;
        WorkflowBarrier threads;   // script threads outside any run are not drained by `guard`
        if (!threads.hold_untraced(targets, err)) return send_rsp_err(srv, id, "commit_group: " + err);
        ConfigBatch batch;
        auto outs = commit_targets_(targets, before, principal, "commit_group", &batch);
        config_batch_publish_(batch);
        for (auto& o : outs) if (!o.ok) threads.refuse();
        const bool partial = hold_if_partial_(targets, before, outs);
        threads.release();
        finish_commit_(srv, id, guard, targets, outs, &batch, std::move(extra_fields), partial);
}

// P2b-3: commit_group {workflow}. Holds only the workflows a target touches while
// the others keep running. Falls back to the global barrier ("barrier":"global")
// when the scope cannot be known or there is no lane to hold: dispatch is not up, a
// target is not a live backend instance (script instances are in no use-trace), or it is reached
// by something no trace shows (WorkflowBarrier::hold).
// `from_trace`: the targets are whatever the workflow's trace holds once it is drained.
static void commit_group_scoped_(xi::ws::Server& srv, int64_t id, std::vector<std::string> targets,
                                 std::vector<std::optional<std::string>> before,
                                 const std::string& principal, const std::string& workflow, bool from_trace) {
        bool scoped = dispatch_is_up_();
        for (auto& t : targets)
            if (!dynamic_cast<xi::CAbiInstanceAdapter*>(xi::InstanceRegistry::instance().find(t).get())) scoped = false;
        auto fields = [](const char* barrier, const std::set<std::string>* held) {
            std::string s = std::string(",\"barrier\":\"") + barrier + "\",\"held_workflows\":";
            if (!held) return s + "\"*\"";
            s += "[";
            for (auto& n : *held) { if (s.back() != '[') s += ","; xp::json_escape_into(s, n); }
            return s + "]";
        };
        // The drain may have found more targets: snapshot those now.
        auto retarget = [&](std::vector<std::string> now) {
            std::vector<std::optional<std::string>> b;
            for (auto& t : now) {
                auto it = std::find(targets.begin(), targets.end(), t);
                b.push_back(it != targets.end() ? before[it - targets.begin()] : snapshot_def_(t));
            }
            targets = std::move(now);
            before = std::move(b);
        };
        ConfigBatch batch;
        WorkflowBarrier barrier;
        std::string err;
        if (scoped) {
            auto now = targets;
            const auto h = barrier.hold(now, workflow, from_trace, err);
            if (h == WorkflowBarrier::Hold::Failed) return send_rsp_err(srv, id, "commit_group: " + err);
            scoped = h == WorkflowBarrier::Hold::Ok;
            if (scoped) ConfigBegan::drained();   // the workflows it touches are held
            if (scoped) retarget(std::move(now));
        }
        if (!scoped) {
            auto guard = quiesce_dispatch_for_lifecycle_op_("commit_group", &srv);
            if (from_trace) {   // what the last runs added counts too; unknown = no commit
                std::vector<std::string> now;
                if (!wf_trace_instances_(workflow, now, err)) return send_rsp_err(srv, id, "commit_group: " + err);
                retarget(std::move(now));
            }
            return commit_group_global_(srv, id, guard, targets, before, principal, fields("global", nullptr));
        }
        auto outs = commit_targets_(targets, before, principal, "commit_group", &batch);
        config_batch_publish_(batch);   // before any run can use the new defs
        const bool failed = hold_if_partial_(targets, before, outs);
        // A partial commit holds ALL dispatch, like the global barrier. Stop
        // it while the lanes are still held and the gate is closed, so no frame runs
        // on the half-applied set; a run that waits at the gate is turned away (its
        // use() fails) so that it can end.
        DispatchPoolGuard guard;   // inert unless a partial commit stops dispatch
        if (failed) {
            barrier.refuse();
            try { guard = quiesce_dispatch_for_lifecycle_op_("partial commit_group", &srv); }
            catch (const std::exception& e) {   // a run is stuck, so the lanes stay up: the fault flag lets no frame run
                std::fprintf(stderr, "[xinsp2] %s\n", e.what());
            }
        }
        const auto held = barrier.held();
        barrier.release();
        finish_commit_(srv, id, guard, targets, outs, &batch, fields("workflow", &held), failed);
}

void cmd_commit_group_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Orchestrator DRAIN-BARRIER (RFC #65 / config-swap design, tasks #66/#69).
        // Commit a GROUP of instances atomically w.r.t. inspection runs: quiesce
        // dispatch + drain in-flight runs so NO process() is mid-flight, call the
        // first-class commit() slot on every target in that one no-process window
        // (so no run ever sees a half-committed group), then resume dispatch — a config switch must not stop the camera stream. Reuses the
        // same quiesce primitive as recompile/rebuild. The expensive asset load has
        // already happened off the barrier via `prepare_instance`; commit() is just
        // a cheap pointer swap, so this barrier is one in-flight run (~ms).
        //
        // Addressing (task #68): an explicit name array AND/OR selectors that the
        // host expands against existing instance properties — no new schema:
        //   "instances": ["a","b"]   explicit names (covers script-side too)
        //   "group":  "line1"        all backend instances in that dispatch group
        //   "plugin": "binarize"     all backend instances of that plugin type
        // The union is deduped. (If config-switch cohorts ever need to cut ACROSS
        // dispatch groups, add a dedicated per-instance tag then; reusing `group`
        // + `plugin` is the zero-schema choice that covers the common cases.)
        //   "workflow": "top_insp"   P2b-3: scope the BARRIER to the workflows the
        //                            targets touch (WorkflowBarrier). On its own it
        //                            also selects the targets: every instance in
        //                            that workflow's use-trace.
        // args: { instances?, group?, plugin?, workflow? }
        // See docs/roadmap/config-bundles-and-orchestration.md.
        std::vector<std::string> targets;
        std::unordered_set<std::string> seen;
        auto add_target = [&](const std::string& n) {
            if (seen.insert(n).second) targets.push_back(n);
        };
        // A selector that is present but selects nothing sensible is an error, never
        // "absent": an orchestrator whose filter came out empty must not get a wider
        // commit than it asked for.
        std::string bad;
        if (yyjson_doc* adoc = yyjson_read(parsed->args_json.c_str(),
                                           parsed->args_json.size(), 0)) {
            yyjson_val* root = yyjson_doc_get_root(adoc);
            if (yyjson_val* arr = yyjson_obj_get(root, "instances")) {
                size_t _i, _n; yyjson_val* it;
                if (!yyjson_is_arr(arr) || yyjson_arr_size(arr) == 0) bad = "instances";
                else yyjson_arr_foreach(arr, _i, _n, it) {
                    if (yyjson_is_str(it) && yyjson_get_len(it)) add_target(yyjson_get_str(it));
                    else bad = "instances";
                }
            }
            for (const char* k : {"group", "plugin", "workflow"})
                if (yyjson_val* v = yyjson_obj_get(root, k); v && !yyjson_is_str(v)) bad = k;
            yyjson_doc_free(adoc);
        }
        if (!bad.empty())
            return send_rsp_err(srv, id, "commit_group: \"" + bad + "\" must be " +
                                (bad == "instances" ? "a non-empty array of instance names" : "a string") +
                                "; leave it out to select by something else");
        auto group_sel  = xp::get_string_field(parsed->args_json, "group");
        auto plugin_sel = xp::get_string_field(parsed->args_json, "plugin");
        if (group_sel || plugin_sel) {
            for (auto& [iname, ii] : g_eng.plugin_mgr().project().instances) {
                if (group_sel  && ii.group       != *group_sel)  continue;
                if (plugin_sel && ii.plugin_name != *plugin_sel) continue;
                add_target(iname);
            }
        }
        auto wf_sel = xp::get_string_field(parsed->args_json, "workflow");
        bool from_trace = false;
        if (wf_sel) {
            std::string err;
            if (!wf_declared_(*wf_sel)) err = "unknown workflow '" + *wf_sel + "'";
            else if (targets.empty() && !group_sel && !plugin_sel) {
                std::vector<std::string> used;
                from_trace = true;
                if (wf_trace_instances_(*wf_sel, used, err)) for (auto& u : used) add_target(u);
            }
            if (!err.empty()) { send_rsp_err(srv, id, "commit_group: " + err); return; }
        }
        if (targets.empty()) {
            send_rsp_err(srv, id, "no targets — pass instances[], group, plugin or workflow");
            return;
        }
        // Pre-barrier snapshots for the choke-point records (no extra barrier time).
        const std::string principal = config_principal_(srv);
        std::vector<std::optional<std::string>> before;
        for (auto& t : targets) before.push_back(snapshot_def_(t));
        // DRAIN-BARRIER: after this returns there is provably no process() running
        // (the lanes are drained + their workers joined).
        if (wf_sel)
            return commit_group_scoped_(srv, id, std::move(targets), std::move(before), principal, *wf_sel, from_trace);
        auto guard = quiesce_dispatch_for_lifecycle_op_("commit_group", &srv);
        commit_group_global_(srv, id, guard, targets, before, principal);
}

// rollback {instance, to_gen}: re-apply a stored def of the OPEN project through the
// prepare -> commit path, audited as exactly one op:rollback record.
//  - A STAGED plugin prepares off-barrier (the live slot is untouched) and commits
//    inside the drain barrier. Every other instance (tier-1 fallback, script) is
//    prepared INSIDE the barrier, so no in-flight inspection sees the swap (#1).
//  - A snapshot recorded for a different plugin than the instance now runs is
//    refused (#9).
//  - The record is this operation's own, never inferred from gen movement (#10).
//  - With a machine override in place both layers move: the keys it overrides go to the
//    override file, the rest to the project layer, so merge(project, machine) is the
//    stored def after a save and reopen too. The file is written first and put back
//    when any later step fails; the one record says layer "both".
//  - Success means the def was read back and it moved. A def that cannot be read, before
//    or after, fails the rollback; a failure after the commit puts the old def back (and
//    says when it could not), and what was staged for it can never go live later.
void cmd_rollback_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        auto iname = xp::get_string_field(parsed->args_json, "instance");
        auto to = xp::get_number_field(parsed->args_json, "to_gen");
        if (!iname || !to || !(*to >= 1)) return send_rsp_err(srv, id, "rollback: expected {instance, to_gen >= 1}");
        if (!iname->empty() && iname->front() == '$')
            return send_rsp_err(srv, id, "rollback: only instance defs can be rolled back");
        std::string err, plugin;
        auto def = config_def_at_(*iname, (uint64_t)*to, err, &plugin);
        if (!def) return send_rsp_err(srv, id, "rollback: " + err);
        auto inst = xi::InstanceRegistry::instance().find(*iname);
        const std::string current_plugin = inst ? inst->plugin_name() : std::string();
        if (plugin != current_plugin)
            return send_rsp_err(srv, id, "rollback: generation " + std::to_string((uint64_t)*to) + " of '" + *iname +
                                "' was recorded for plugin '" + plugin + "', but the instance now runs '" +
                                current_plugin + "'");
        auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        const bool staged = adapter && adapter->staged();
        const std::string principal = config_principal_(srv);
        const uint64_t from_gen = config_gen_(*iname);
        std::vector<std::string> targets{*iname};
        std::vector<std::optional<std::string>> before{inst ? read_def_(inst) : snapshot_def_(*iname)};
        OverridePlan plan;
        bool plan_written = false;
        const auto layer = [&] { return plan.write ? "both" : "project"; };
        // Undo what the rollback did outside the live slot.
        auto unstage = [&] { if (staged) { drop_plugin_staging_(inst); g_staged_defs[*iname] = {inst, {}, kStaleRollback}; } };
        auto restore_override = [&](std::string& e) {
            if (!plan_written || override_finish_plan_(*iname, plan, false)) return true;
            e += "; the machine override file could not be put back";
            return false;
        };
        auto fail = [&](std::string e) {
            restore_override(e);
            ConfigExtra extra; extra.ok = false; extra.error = e; extra.layer = layer();
            apply_config_change_(principal, *iname, "rollback", before[0], *def, extra);
            send_rsp_err(srv, id, "rollback: " + e);
        };
        // What belongs to the machine is not rolled back: those keys keep their live value.
        if (inst && before[0]) *def = xi::override_::with_keys_of(*def, *before[0], machine_only_keys_(current_plugin));
        if (inst && !before[0]) return fail("the current def of '" + *iname + "' cannot be read; nothing was changed");
        if (inst && (!override_plan_rollback_(*iname, current_plugin, *def, plan, err) ||
                     !override_commit_plan_(*iname, plan, err)))
            return fail(err);
        plan_written = plan.write;
        // The stored def is a complete one: a key it does not have goes back to its default.
        if (inst) *def = complete_def_(*iname, *def, *before[0]);
        std::string data, no_asset;
        xi::assets::Hold warm;   // hashed before dispatch is held, not while it is
        (void)xi::assets::store().hold(*def, warm, no_asset);
        if (staged && !prepare_one_(*iname, *def, std::nullopt, data, err)) { unstage(); return fail(err); }
        DispatchPoolGuard guard;
        try { guard = quiesce_dispatch_for_lifecycle_op_("rollback", &srv); }
        catch (const std::exception& e) { unstage(); return fail(e.what()); }   // an inspection is stuck
        std::vector<CommitOutcome> outs;
        bool undone = false;
        if (inst) {
            const ConfigFault fault = config_fault_get_();
            auto is_before = [&] { auto d = read_def_(inst); return d && same_def_(*d, *before[0]); };
            const bool prepared = staged || prepare_one_(*iname, *def, std::nullopt, data, err);
            if (!prepared && is_before()) return fail(err);   // refused: nothing happened
            if (prepared) outs = commit_targets_(targets, before, principal, "rollback", nullptr, /*record=*/false);
            else { outs.resize(1); outs[0].result = "{\"error\":" + xi::json_escape(err) + "}"; }
            auto bad = [&](const char* why) {
                outs[0].ok = false;
                outs[0].result = std::string("{\"error\":\"") + why + "\"}";
            };
            if (outs[0].ok && outs[0].unreadable) bad("the def could not be read back; whether the rollback applied is unknown");
            else if (outs[0].ok && same_def_(*before[0], outs[0].result) &&
                     check_commit_(*def, std::nullopt, outs[0].result) != CommitCheck::Applied)
                bad("the effective def did not change and is not the requested generation");
            if (!outs[0].ok) {
                bool back = is_before();
                if (!back && prepare_one_(*iname, complete_def_(*iname, *before[0], read_def_(inst).value_or("{}")), std::nullopt, data, err)) {
                    commit_targets_(targets, before, principal, "rollback", nullptr, /*record=*/false);
                    back = is_before();
                }
                unstage();
                set_inst_state(*iname, InstState::Faulted, "rollback failed");
                // Nothing moved in the end: a partial commit from before is as unresolved as it was.
                config_fault_put_(fault);
                undone = back;
                outs[0].warning = back ? "the previous def is live" : "the previous def could not be put back for certain";
            }
        } else {
            // Script instance: apply the def with the script's own setter inside the
            // barrier and verify it took (review #2) — the exchange prepare/commit
            // convention is optional for script instances and answers {} by default.
            outs.resize(1);
            int rc = -1;
            if (!no_asset.empty()) return fail(no_asset);   // not asked: nothing happened
            {
                std::lock_guard<std::mutex> lk(g_eng.script_mu);
                if (g_eng.script().ok() && g_eng.script().set_instance_def) {
                    try { rc = script_set_def_(*iname, *def); }
                    catch (const seh_exception& e) { xi::recover_seh_stack_or_die(e.code, "rollback set_instance_def"); }
                    catch (const std::exception&) {}
                }
            }
            auto eff = rc == 0 ? snapshot_def_(*iname) : std::nullopt;
            outs[0].ok = eff && same_def_(*eff, *def);
            if (outs[0].ok) {
                outs[0].after = eff; outs[0].result = *eff;
                staged_def_superseded_(*iname);   // an earlier prepare never goes live after this
            } else outs[0].result = rc != 0 ? "{\"error\":\"set_instance_def failed\"}"
                                          : "{\"error\":\"effective def differs from the requested generation\"}";
            set_inst_state(*iname, outs[0].ok ? InstState::Active : InstState::Faulted,
                           outs[0].ok ? "" : "rollback failed");
        }
        if (outs[0].ok && !outs[0].after) {
            outs[0].ok = false;
            outs[0].result = "{\"error\":\"effective def unreadable after rollback\"}";
        }
        if (outs[0].ok && plan_written) {
            override_finish_plan_(*iname, plan, true);
            if (!g_eng.plugin_mgr().rollback_done(*iname, plan.project))
                outs[0].warning = "it is live, but its instance.json could not be written: until it is saved, a restart has the def before it";
        }
        if (outs[0].ok) {
            refresh_script_def_cache_(*iname, outs[0].after);
            ConfigExtra extra; extra.layer = layer();
            outs[0].def_gen = apply_config_change_(principal, *iname, "rollback", before[0], outs[0].after, extra);
        } else {
            ConfigExtra extra; extra.ok = false; extra.error = "rollback commit failed: " + outs[0].result;
            if (!restore_override(outs[0].warning)) undone = false;
            if (!outs[0].warning.empty()) extra.error += "; " + outs[0].warning;
            extra.layer = layer();
            apply_config_change_(principal, *iname, "rollback", before[0], std::nullopt, extra);
        }
        outs[0].want = *def;
        const bool partial = (outs[0].ok || !undone) && hold_if_partial_(targets, before, outs);
        finish_commit_(srv, id, guard, targets, outs, nullptr,
                       ",\"instance\":" + [&] { std::string q; xp::json_escape_into(q, *iname); return q; }() +
                       ",\"to_gen\":" + std::to_string((uint64_t)*to) +
                       ",\"from_gen\":" + std::to_string(from_gen) +
                       ",\"layer\":\"" + layer() + "\"" +
                       ",\"def_gen\":" + std::to_string(outs[0].def_gen), partial);
}
