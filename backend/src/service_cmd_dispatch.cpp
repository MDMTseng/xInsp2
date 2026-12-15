//
// service_cmd_dispatch.cpp — dispatch-control command handlers, split from
// service_main.cpp (behavior-preserving; see service_state.hpp / service_cmds.hpp).
// The WS verbs that drive the run loop + the staged-config plane: cmd:run / start /
// stop / set_timer_fps and cmd:exchange_instance / prepare_instance / commit_group.
//
// Deliberately NOT here: the dispatch-pool MACHINERY these verbs steer — the
// per-group lanes, pool lifecycle, trigger sink, controlled teardown — lives in the
// sibling-named service_dispatch.cpp. The guarded_plugin_call / script_grow_retry
// fault boundaries live in service_guard.hpp.
//
#include <future>
#include <xi/xi_image_blob_io.hpp>
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <string>
#include <set>
#include <string_view>
#include <vector>

#include <yyjson.h>

#include <xi/xi_pack_contract.hpp>
#include <xi/xi_pack_abi.hpp>   // v12: cmd:run injects a sealed pack (pack_v1_iface)

#include "service_cmds.hpp"
#include "service_override.hpp"       // both layers of a rollback
#include "service_guard.hpp"          // guarded_plugin_call + script_grow_retry (fault boundaries)
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager methods (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_script_loader.hpp>    // IWYU: LoadedScript members (formerly transitive via service_state.hpp; now pimpl-hidden)

// Item-14 caught-fault policy helpers are DEFINED in service_sinks.cpp and
// declared in service_cmds.hpp (guarded_plugin_call — the shared plugin-
// entry fault boundary — needs them from every cmd TU now).

// ---- dispatch-control ------------------------------------------------------
void cmd_set_timer_fps_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Live synthetic-tick rate. fps <= 0 = trigger-only (no ticks). Takes
        // effect on the next timer loop while continuous mode is running; persisted
        // by the UI to project.json runtime.timer_fps.
        auto f = xp::get_number_field(parsed->args_json, "fps");
        int fps = f ? (int)*f : 0;
        // max(1,..) so a high fps (>1000) doesn't round to 0, which the timer
        // loop reads as "off" (the opposite of what was asked). fps<=0 = off.
        int iv = fps > 0 ? std::max(1, 1000 / fps) : 0;
        g_eng.timer_interval_ms.store(iv);
        std::string out = "{\"fps\":" + std::to_string(fps) +
                          ",\"interval_ms\":" + std::to_string(iv) + "}";
        send_rsp_ok(srv, id, out);
}

void cmd_run_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        if (g_eng.continuous.load()) {
            send_rsp_err(srv, id, "cannot run while continuous mode is active — stop first");
            return;
        }
        // No script loaded: return a clear error NOW, before the ok+detached-run
        // path. `run` sends its rsp before vars, so without this a no-script run
        // would reply ok, then silently emit no vars — a headless driver waiting
        // for vars times out with an empty error and drops the WS. open_project
        // does not compile the project's script (that's compile_and_load's job),
        // so this is the common headless gotcha. (Reported bug BUG-3.)
        if (!g_eng.script().ok()) {
            send_rsp_err(srv, id, "no script loaded — call compile_and_load first");
            return;
        }
        int64_t run_id = ++g_eng.run_id;

        // Optional `frame_path` arg — plumbed to the script via
        // `xi::current_frame_path()`. Was previously parsed by tests /
        // SDKs but ignored by this handler ("phantom argument"). Now
        // wired end to end.
        std::string frame_path;
        if (auto fp = xp::get_string_field(parsed->args_json, "frame_path")) {
            frame_path = *fp;
        }

        // Stage 1b — optional inline `meta` object: its raw JSON is parsed into a
        // metadata doc and injected into this run's current_trigger() so a
        // headless cmd:run feeds the script the same record (frame image + meta)
        // a source's emit_record would, with no source plugin needed.
        std::string meta_json;
        {
            std::string m;
            if (xp::detail::find_key(parsed->args_json.data(),
                                     parsed->args_json.data() + parsed->args_json.size(),
                                     "meta", m)) {
                meta_json = std::move(m);
            }
        }

        // The rsp must precede the run's vars, but a refused launch (in-flight cap,
        // launch pause, teardown, thread-creation failure) must be reported as an
        // error, not acked. So the run thread is launched GATED and waits until the
        // ok rsp has been sent (one promise per cmd:run - not a per-frame path).
        auto rsp_sent = std::make_shared<std::promise<void>>();
        std::shared_future<void> rsp_gate = rsp_sent->get_future().share();

        // Run inspection on a detached thread so a long inspect doesn't block
        // the WS poll loop (and so the watchdog can observe its deadline slot).
        // Serialised on g_eng.run_mu so 8 quick `cmd:run` calls produce
        // vars entries in run_id order.
        // SEH translator must be installed inside the thread.
        //
        // cmd:run is INTENTIONALLY serial — it's the deterministic single-shot
        // path (UI "Run", driver step-through) and is rejected outright while
        // continuous mode is active (above). Burst/throughput parallelism is the
        // continuous-mode dispatch pool's job (parallelism.dispatch_threads +
        // emit_trigger / fps); fanning out cmd:run would break this run_id-order
        // contract for no real burst gain (bursts arrive via the trigger path).
        crash_set(crash_ctx().last_cmd, sizeof(crash_ctx().last_cmd), "run");
        crash_ctx().last_run_id = (int)run_id;
        // The detached thread dereferences the main-local srv, so g_eng.inflight owns
        // the bump/bail/drain; teardown waits it out. A refused launch runs nothing
        // and is answered with an error rsp below (audited ok:false).
        const bool launched = g_eng.inflight.launch([&srv, run_id, rsp_gate,
                     frame_path = std::move(frame_path),
                     meta_json  = std::move(meta_json)]() {
            rsp_gate.wait();
            reserve_fault_stack();   // BUG 2: dump survives a script stack overflow
            xi::install_seh_translator();
            std::lock_guard<std::mutex> lk(g_eng.run_mu);

            // Stage 1b (v12, pack-only): build a one-shot sealed PACK (frame image
            // + flat meta entries) and expose it as this run's current_trigger —
            // the same payload shape a source's emit_pack produces, with no source
            // plugin needed. The script reads it via t.pack(). Only injected when
            // there's something to inject, so a plain cmd:run keeps the previous
            // "no trigger" behaviour (current_trigger().is_active() == false).
            // [THE CUT: the Record image-map + meta_doc injection is gone. Nested
            //  meta objects are NOT converted (no in-tree caller uses them) — only
            //  top-level scalars (str/i64/f64/bool) become pack entries.]
            xi::TriggerEvent ev;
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
            if (inject) {
                ev.id = { (uint64_t)run_id, 0 };   // synthesized, unique per run
                CurrentTriggerScope trig(ev);      // clears g_current_trigger + releases ev.pack on scope exit
                run_one_inspection(srv, /*frame_hint=*/1, run_id, frame_path);
            } else {
                run_one_inspection(srv, /*frame_hint=*/1, run_id, frame_path);
            }
        });
        if (!launched) {
            send_rsp_err(srv, id, "run " + std::to_string(run_id) +
                         " not launched (in-flight limit reached, launches paused, or shutting down)");
            return;
        }
        // Open the gate even if the reply throws, so the run never parks forever.
        struct OpenGate { std::shared_ptr<std::promise<void>> p; ~OpenGate() { p->set_value(); } } gate{rsp_sent};
        char buf[128];
        std::snprintf(buf, sizeof(buf), R"({"run_id":%lld,"ms":0})", (long long)run_id);
        note_command_run_id_(run_id);   // the `control` record carries it (outcome = the run_result)
        send_rsp_ok(srv, id, buf);
}

void cmd_start_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2 #8: workflow_state events (running, a fast first run) follow this reply
        // Start continuous trigger mode. The backend runs a timer thread
        // that calls inspect() at a configurable interval. The script's
        // own ImageSource (if any) runs its acquisition thread inside
        // the DLL — the backend doesn't manage it.
        if (g_eng.continuous.load()) {
            send_rsp_ok(srv, id, R"({"already":true})");
            return;
        }

        // Parse optional fps from args (default 10). fps <= 0 means TRIGGER-ONLY:
        // start continuous (spawn the lanes) but run NO synthetic timer tick — the
        // project's sources are the only dispatch driver. (Avoids loading the
        // default group with timer ticks; see docs/internals/dispatch.md.)
        // fps here is the SYNTHETIC-TIMER-TICK rate, NOT a real inspection driver —
        // see "CONTINUOUS RUN HAS TWO DRIVERS" at the top of this file. fps>0 ticks
        // a source-less script; fps<=0 = trigger-only (sources drive, the normal
        // case). An EXPLICIT fps seeds the live timer rate; if absent, keep whatever
        // g_eng.timer_interval_ms already holds (project.json runtime.timer_fps, a prior
        // set_timer_fps, or the default 10fps) — so a project's saved pref isn't
        // clobbered by a bare start.
        int  fps = 10;
        bool trigger_only = false;
        bool fps_explicit = false;
        auto fps_val = xp::get_number_field(parsed->args_json, "fps");
        if (fps_val) {
            fps_explicit = true;
            // Clamp the WS-supplied double before the cast: (int)1e300 is UB.
            if (*fps_val > 0) fps = (int)std::min(*fps_val, 100000.0);
            else trigger_only = true;
        }

        // A partial commit left a group half applied: no production on it unless the
        // caller says so.
        if (config_fault_()) {
            if (!xp::get_bool_field(parsed->args_json, "force")) {
                send_rsp_err(srv, id, "start refused: a commit failed on instance(s) " + config_fault_text_() +
                             " and the group is only partly applied; commit it again, roll back or set the "
                             "instances' defs, or pass \"force\":true");
                return;
            }
            std::fprintf(stderr, "[xinsp2] WARNING: start forced on a partly committed group (failed: %s)\n",
                         config_fault_text_().c_str());
            set_status_internal("@commit", "forced: running on a partly committed group");
            config_fault_clear_();
        }

        // Frames that came before `start` run first: let the one in progress end, hold the
        // rest, and hand them to the lanes ahead of every new frame.
        g_eng.inflight.pause();
        struct Unpause { ~Unpause() { g_eng.inflight.unpause(); oneshot_kick_(); } } unpause;
        if (!g_eng.inflight.drain_while_progressing()) {
            send_rsp_err(srv, id, "start: " + std::to_string(g_eng.inflight.inflight()) +
                         " inspection(s) are stuck (none finished in 50 s); not started");
            return;
        }

        g_eng.continuous_fps = trigger_only ? 0 : fps;

        // Seed the live timer rate (0 = trigger-only). Only when fps was explicit;
        // otherwise keep the existing g_eng.timer_interval_ms (runtime/prior/default).
        if (fps_explicit) g_eng.timer_interval_ms.store(trigger_only ? 0 : std::max(1, 1000 / std::max(fps, 1)));

        // Bus-driven dispatch: once g_eng.continuous is true the sink enqueues to
        // the worker pool (single-shot otherwise). Timer thread emits synthetic
        // events on schedule for scripts without trigger sources.
        install_trigger_sink_(&srv);
        start_dispatch_pool_(&srv);

        // The watchdog now tracks a per-inspect slot, so it protects every
        // worker under N>1 (no longer bypassed). An overrunning inspect gets a
        // grace window; if the same frame is still wedged after it, the backend
        // exits for the FE to respawn. See the watchdog monitor thread in
        // service_main.cpp + docs/guides/write-a-script.md.

        int n_threads = std::max(1, g_eng.plugin_mgr().project().dispatch_threads);
        // Health contract: dispatch is live → `running` (recompute may immediately
        // fold it to `degraded` if a component is already unhealthy).
        xi::health().set_state(xi::SysState::Running);
        char buf[64];
        std::snprintf(buf, sizeof(buf),
                      R"({"started":true,"dispatch_threads":%d})", n_threads);
        journal_lifecycle_("start", "{\"dispatch_threads\":" + std::to_string(n_threads) + "}");
        send_rsp_ok(srv, id, buf);
        wf_reconcile_();   // P2b-1: main's lane is dispatching -> workflow_state running (deferred by the hold; published when it releases, after the reply)
}

void cmd_stop_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        WfEventHold wf_hold;   // P2b-2 #8: workflow_state events follow this reply
        // Health contract: draining the pool → `draining`, then `project_loaded`
        // once the lanes are joined and their queues drained.
        xi::health().set_state(xi::SysState::Draining);
        // Runs in progress finish (in order for an ordered lane); queued frames get a drop
        // marker. A source that keeps streaming is not cut off: from here its frames are
        // one-shots (see dispatch_one_shot_). They wait until the lanes are done, so the
        // sinks see them after everything the lanes delivered.
        g_eng.inflight.pause();
        struct Unpause { ~Unpause() { g_eng.inflight.unpause(); oneshot_kick_(); } } unpause;
        stop_dispatch_pool_();
        install_trigger_sink_(&srv);   // also when none was installed yet (start before a compile)
        xi::health().set_state(xi::SysState::ProjectLoaded);
        journal_lifecycle_("stop");
        send_rsp_ok(srv, id, R"({"stopped":true})");
        wf_reconcile_();   // P2b-1: workflow_state back to ready (deferred by the hold; published after the reply)
}

// ---- config choke point helpers (exchange / prepare / commit / rollback) ------
// Canonical equality of two def snapshots (both present).
static bool same_def_(const std::string& a, const std::string& b) {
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
// 0: `have` carries every field of `want`; 1: some are absent; 2: some differ.
static int def_diff_(yyjson_val* want, yyjson_val* have) {
    if (yyjson_is_num(want) && yyjson_is_num(have)) {
        const double a = yyjson_get_num(want), b = yyjson_get_num(have);   // float32 fields round
        return std::fabs(a - b) <= 1e-6 * std::max({1.0, std::fabs(a), std::fabs(b)}) ? 0 : 2;
    }
    if (yyjson_get_type(want) != yyjson_get_type(have)) return 2;
    size_t i, n;
    yyjson_val *k, *v;
    int r = 0;
    if (yyjson_is_obj(want)) {
        yyjson_obj_foreach(want, i, n, k, v) {
            yyjson_val* h = yyjson_obj_getn(have, yyjson_get_str(k), yyjson_get_len(k));
            r = std::max(r, h ? def_diff_(v, h) : 1);
        }
        return r;
    }
    if (yyjson_is_arr(want)) {
        if (yyjson_arr_size(want) != yyjson_arr_size(have)) return 2;
        yyjson_arr_foreach(want, i, n, v) r = std::max(r, def_diff_(v, yyjson_arr_get(have, i)));
        return r;
    }
    return yyjson_equals(want, have) ? 0 : 2;
}
static CommitCheck check_commit_(const std::string& prepared, const std::optional<std::string>& before,
                                 const std::string& after) {
    auto parse = [](const std::string& s) {
        return std::unique_ptr<yyjson_doc, void (*)(yyjson_doc*)>(yyjson_read(s.data(), s.size(), 0), yyjson_doc_free);
    };
    auto want = parse(prepared), have = parse(after);
    if (!want || !have) return CommitCheck::Unclear;
    const int d = def_diff_(yyjson_doc_get_root(want.get()), yyjson_doc_get_root(have.get()));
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
            std::optional<std::string> before;
            if (track) before = snapshot_def_(*iname);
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
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "exchange()", /*gate_quarantined=*/true, [&] {
                result = inst->exchange(cmd_str);
            });
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                if (track) record_transition_(principal, *iname, "exchange_instance", before, snapshot_def_(*iname));
                send_rsp_ok(srv, id, result);
                break;
            case PluginCallResult::Kind::Quarantined:
                send_rsp_err(srv, id, "instance quarantined (on_fault=refuse): " + *iname);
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
                        [&](char* b, int len) {
                            return g_eng.script().exchange_instance(iname->c_str(), cmd_str.c_str(), b, len);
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
static std::unordered_map<std::string, std::string> g_script_prepared;
static std::set<std::string> g_script_superseded;   // see StagedDef::stale
// Staged plugin instances: the same, with the instance it was staged on (a removed
// and recreated one has nothing staged).
// `stale`: the plugin's staging slot holds a def that must never go live, because another
// def went live after the prepare, or the rollback that staged it failed. The plugin
// cannot be told to forget it (no such export in ABI v12), so the host does not call
// commit() until something else is prepared; the text is the reason, for the reply.
struct StagedDef {
    std::weak_ptr<xi::InstanceBase> inst;
    std::string def;
    const char* stale = nullptr;
};
static std::unordered_map<std::string, StagedDef> g_staged_defs;
static constexpr const char* kStaleSuperseded =
    "nothing was committed: the prepared def was replaced by a later change; prepare it again";
static constexpr const char* kStaleRollback =
    "nothing was committed: what is staged comes from a failed rollback; prepare a def first";
void staged_def_superseded_(const std::string& instance) {
    if (auto it = g_staged_defs.find(instance); it != g_staged_defs.end()) it->second.stale = kStaleSuperseded;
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
            auto r = guarded_plugin_call(iname->c_str(), adapter, inst->plugin_name(),
                                         "prepare()", /*gate_quarantined=*/false, [&] {
                ok = inst->prepare(def_str, folder ? *folder : std::string());
            });
            if (r.kind == PluginCallResult::Kind::Quarantined || (r.kind == PluginCallResult::Kind::Ok && ok))
                xi::health().set_lifecycle(*iname, prior);
            switch (r.kind) {
            case PluginCallResult::Kind::Ok:
                if (ok && adapter && adapter->staged()) g_staged_defs[name] = {inst, def_str, nullptr};
                if (ok) return true;
                set_inst_state(*iname, InstState::Faulted, "prepare returned false");
                err = "prepare returned false";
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
            std::lock_guard<std::mutex> lk(g_eng.script_mu);
            if (g_eng.script().ok() && g_eng.script().exchange_instance) {
                // Script-side prepare enters plugin code — guard like the backend
                // path above (and exchange_instance) so a throw/fault isn't fatal.
                try {
                    std::vector<char> buf(64 * 1024);
                    // -1 = instance not found (terminal); other negatives = grow+retry.
                    int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true,
                        [&](char* b, int len) {
                            return g_eng.script().exchange_instance(iname->c_str(), cmd.c_str(), b, len);
                        });
                    if (n >= 0) {
                        // Remember what was staged: commit verifies the effective def
                        // against it (a script instance without a prepare/commit
                        // handler answers {} to both and changes nothing — review #2).
                        g_script_prepared[name] = def_str;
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
        if (adapter && !adapter->staged()) {
            std::vector<std::string> one{*iname};
            const auto h = barrier.hold(one, {}, /*from_trace=*/false, err);
            if (h == WorkflowBarrier::Hold::Failed) return send_rsp_err(srv, id, "prepare_instance: " + err);
            if (h == WorkflowBarrier::Hold::NeedGlobal) guard = quiesce_dispatch_for_lifecycle_op_("prepare_instance", &srv);
        }
        if (!prepare_recorded_(config_principal_(srv), *iname, def_str, folder, "prepare_instance", data, err, gen))
            return send_rsp_err(srv, id, err);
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
                const char* stale = st != g_staged_defs.end() ? st->second.stale : nullptr;
                auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
                // Without a staged def to compare with, a commit() that returns proves
                // nothing about a def that failed to apply earlier.
                proved = !(adapter && adapter->staged()) || (st != g_staged_defs.end() && !stale);
                PluginCallResult gr;
                if (!stale)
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
                    r = "{\"error\":\"" + gr.what + "\"}"; ok = false;
                }
                // get_def() worked before and does not now: nobody knows what is live.
                if (ok && out[i].unreadable && before[i] && !same_def_(*before[i], "{}")) {
                    ok = false;
                    r = "{\"error\":\"the def could not be read back after commit(); whether it applied is unknown\"}";
                }
                if (stale) {   // stays marked until the next prepare
                    if (ok) out[i].warning = stale;
                } else if (st != g_staged_defs.end()) {
                    if (ok) {
                        const auto chk = check_commit_(st->second.def, before[i], r);
                        if (chk == CommitCheck::NotApplied) {
                            ok = false;
                            r = "{\"error\":\"commit did not apply the prepared def (the effective def is unchanged and "
                                "differs from it; did commit() throw? see the backend log)\"}";
                        } else if (chk == CommitCheck::Unclear) {
                            out[i].warning = "the effective def differs from the prepared one";
                        }
                    }
                    g_staged_defs.erase(st);
                }
            } else {
                // Script-side instances keep the exchange convention.
                bool found = false;
                if (g_script_superseded.count(targets[i])) {
                    if (auto eff = snapshot_def_(targets[i])) { r = *eff; ok = found = true; }
                    out[i].warning = kStaleSuperseded;
                    proved = false;
                } else {
                std::lock_guard<std::mutex> lk(g_eng.script_mu);
                if (g_eng.script().ok() && g_eng.script().exchange_instance) {
                    // Script-side commit enters plugin code — guard like the backend
                    // inst->commit() path above so a throw/fault isn't fatal (record
                    // it as a per-target failure and keep committing the rest).
                    try {
                        const char* commit_cmd = R"({"command":"commit"})";
                        std::vector<char> buf(64 * 1024);
                        // -1 = instance not found (terminal); other negatives = grow+retry.
                        int n = script_grow_retry(buf, /*minus_one_is_terminal=*/true,
                            [&](char* b, int len) {
                                return g_eng.script().exchange_instance(targets[i].c_str(), commit_cmd, b, len);
                            });
                        if (n >= 0) { r.assign(buf.data(), (size_t)n); ok = true; }
                        found = n != -1;
                    } catch (const seh_exception& e) {
                        char em[256];
                        std::snprintf(em, sizeof(em), "{\"error\":\"commit crashed: 0x%08X\"}", e.code);
                        r = em; found = true;
                        xi::recover_seh_stack_or_die(e.code, "cmd script commit");
                    } catch (const std::exception& e) {
                        r = std::string("{\"error\":\"") + e.what() + "\"}"; found = true;
                    }
                }
                }
                if (!ok && !found) r = "{\"error\":\"instance not found\"}";
                // Review #2: a script commit "succeeds" for any reply, so verify the
                // effective def is the one prepare staged.
                if (ok) {
                    auto it = g_script_prepared.find(targets[i]);
                    if (it != g_script_prepared.end()) {
                        auto eff = snapshot_def_(targets[i]);
                        if (!eff || !same_def_(*eff, it->second)) {
                            ok = false;
                            r = "{\"error\":\"commit did not apply the prepared def (effective def differs; does the "
                                "script instance handle the prepare/commit exchange commands?)\"}";
                        }
                        g_script_prepared.erase(it);
                    }
                }
            }
            const ConfigFault fault = config_fault_get_();
            set_inst_state(targets[i], ok ? InstState::Active : InstState::Faulted,
                           ok ? "" : "commit failed");
            if (!proved) config_fault_put_(fault);   // nothing new went live: an earlier partial commit is not resolved
            out[i].ok = ok;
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

// Resume dispatch (on any failure leave it stopped), then write `batch` to disk and
// send the commit_group-shaped reply. `undone`: the failed target has its previous def
// back for certain (rollback), so nothing is half applied: dispatch stays stopped, but
// `start` is not refused on its account.
static void finish_commit_(xi::ws::Server& srv, int64_t id, DispatchPoolGuard& guard,
                           const std::vector<std::string>& targets, const std::vector<CommitOutcome>& outs,
                           ConfigBatch* batch, std::string extra_fields = {}, bool undone = false) {
        std::string results = "[";
        bool any_fail = false;
        for (size_t i = 0; i < targets.size(); ++i) {
            if (i) results += ",";
            results += "{\"name\":"; xp::json_escape_into(results, targets[i]);
            results += ",\"ok\":"; results += outs[i].ok ? "true" : "false";
            results += ",\"def_gen\":" + std::to_string(outs[i].def_gen);
            results += ",\"result\":"; results += outs[i].result.empty() ? "null" : outs[i].result;
            if (!outs[i].warning.empty()) { results += ",\"warning\":"; xp::json_escape_into(results, outs[i].warning); }
            results += "}";
            if (!outs[i].ok) any_fail = true;
        }
        results += "]";
        const bool was_running = guard.was_continuous;
        if (any_fail) {   // see PARTIAL COMMIT below
            std::vector<std::string> bad, good;
            for (size_t i = 0; i < targets.size(); ++i) (outs[i].ok ? good : bad).push_back(targets[i]);
            if (!undone) config_fault_set_(bad, good);
            guard.skip_resume("config_fault", "dropped: partial commit, dispatch stopped");
        }
        guard.resume();
        if (any_fail && was_running) {   // get_health and the event stream say what happened
            xi::health().set_state(xi::SysState::Draining);
            xi::health().set_state(xi::SysState::ProjectLoaded);
            journal_lifecycle_("stop", "{\"reason\":\"partial_commit\"}");
            wf_reconcile_async_();
        }
        if (batch) config_batch_write_(*batch);
        std::string status = any_fail ? "partial" : "committed";
        std::string data = "{\"status\":\"" + status + "\"" + extra_fields + ",\"results\":" + results + "}";
        if (any_fail) {
            // PARTIAL COMMIT (review 04 #5, P0). The group did NOT commit as a unit —
            // some targets took the new def, at least one faulted (already latched to
            // InstState::Faulted per-target above). The old behaviour let `guard`
            // resume dispatch at end-of-scope, so production RESUMED on a half-applied
            // group and the line silently ran a mix of new+old config. That is the
            // dishonest auto-resume: on a partial commit we must NOT resume.
            //
            // skip_resume() makes the guard leave dispatch STOPPED. config_fault_set_
            // keeps it so: frames (queued, or still arriving) are dropped with markers
            // and `start` is refused until the group is consistent. We also latch a
            // sticky config-fault status under "@commit" so a status poll / the FE sees
            // the degraded state after this rsp returns.
            // NOTE: this fixes the dishonest resume + result status only; the all-or-none
            // commit SEMANTICS (targets still commit sequentially, no rollback of the
            // ones that took) are the deferred atomic-recipe rework and are unchanged.
            set_status_internal("@commit",
                "config fault: partial commit — dispatch stopped, operator intervention required");
            send_rsp_err(srv, id,
                "one or more commits failed — partial commit, dispatch stopped (config fault latched)",
                data);
        } else {
            // All committed — clear any prior latched commit fault; dispatch already
            // resumed at the prior fps (config switch must not halt streaming).
            // (another group's partial commit keeps its fault).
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
        threads.release();
        finish_commit_(srv, id, guard, targets, outs, &batch, std::move(extra_fields));
}

// P2b-3: commit_group {workflow}. Holds only the workflows a target touches while
// the others keep running. Falls back to the global barrier ("barrier":"global")
// when the scope cannot be known or there is no lane to hold: dispatch is not
// continuous (one-shots carry no separately drainable workflow), a target is
// not a live backend instance (script instances are in no use-trace), or it is reached
// by something no trace shows (WorkflowBarrier::hold).
// `from_trace`: the targets are whatever the workflow's trace holds once it is drained.
static void commit_group_scoped_(xi::ws::Server& srv, int64_t id, std::vector<std::string> targets,
                                 std::vector<std::optional<std::string>> before,
                                 const std::string& principal, const std::string& workflow, bool from_trace) {
        bool scoped = g_eng.continuous.load();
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
        bool failed = false;
        for (auto& o : outs) failed = failed || !o.ok;
        // A partial commit leaves ALL dispatch stopped, like the global barrier. Stop
        // it while the lanes are still held and the gate is closed, so no frame runs
        // on the half-applied set; a run that waits at the gate is turned away (its
        // use() fails) so that it can end.
        DispatchPoolGuard guard;   // inert unless a partial commit stops dispatch
        if (failed) {
            barrier.refuse();
            guard = quiesce_dispatch_for_lifecycle_op_("partial commit_group", &srv);
        }
        const auto held = barrier.held();
        barrier.release();
        finish_commit_(srv, id, guard, targets, outs, &batch, fields("workflow", &held));
}

void cmd_commit_group_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // Orchestrator DRAIN-BARRIER (RFC #65 / config-swap design, tasks #66/#69).
        // Commit a GROUP of instances atomically w.r.t. inspection runs: quiesce
        // dispatch + drain in-flight runs so NO process() is mid-flight, call the
        // first-class commit() slot on every target in that one no-process window
        // (so no run ever sees a half-committed group), then resume dispatch at the
        // prior fps — a config switch must not stop the camera stream. Reuses the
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
        // (pool stopped + workers joined + in-flight cmd:run drained via g_eng.run_mu).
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
        auto unstage = [&] { if (staged) g_staged_defs[*iname] = {inst, {}, kStaleRollback}; };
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
        if (inst && !before[0]) return fail("the current def of '" + *iname + "' cannot be read; nothing was changed");
        if (inst && (!override_plan_rollback_(*iname, current_plugin, *def, plan, err) ||
                     !override_commit_plan_(*iname, plan, err)))
            return fail(err);
        plan_written = plan.write;
        std::string data;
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
                if (!back && prepare_one_(*iname, *before[0], std::nullopt, data, err)) {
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
            {
                std::lock_guard<std::mutex> lk(g_eng.script_mu);
                if (g_eng.script().ok() && g_eng.script().set_instance_def) {
                    try { rc = g_eng.script().set_instance_def(iname->c_str(), def->c_str()); }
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
        if (outs[0].ok && plan_written) override_finish_plan_(*iname, plan, true);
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
        finish_commit_(srv, id, guard, targets, outs, nullptr,
                       ",\"instance\":" + [&] { std::string q; xp::json_escape_into(q, *iname); return q; }() +
                       ",\"to_gen\":" + std::to_string((uint64_t)*to) +
                       ",\"from_gen\":" + std::to_string(from_gen) +
                       ",\"layer\":\"" + layer() + "\"" +
                       ",\"def_gen\":" + std::to_string(outs[0].def_gen), undone);
}
