//
// service_sinks.cpp — the script host_api callback surface: ordered output
// sinks (stage/drain/flush), trigger-loop state,
// trigger-access script callbacks, image-pool owner thunks, watchdog-slot
// arm/disarm, and script_host_api_. Split from service_main.cpp
// (behavior-preserving; see service_state.hpp / service_cmds.hpp).
//
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <mutex>
#include <string>
#include <vector>

#include <xi/xi_pack_abi.hpp>   // PackRegistry retain/release (use_push_pack_cb)
#include <xi/xi_pack_contract.hpp> // U1 fault short-circuit (use_pack_process_cb, doc 15)

#include "service_cmds.hpp"
#include "service_guard.hpp"          // guarded_plugin_call (the plugin-entry fault boundary)
#include <xi/xi_assets.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_ws_server.hpp>         // Server::wake
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_use.hpp>
#include <xi/xi_wf_gate.hpp>           // CommitGate (P2b-3)

// Records a per-instance process() crash (via g_eng.plugin_mgr()) so a crash loop
// is visible via get_state. note_instance_crash_ declared in service_cmds.hpp,
// defined in service_toolchain.cpp.

// Part III G2.1 — stamp the process-global crash culprit (xi::crash::g_culprit)
// with the instance/plugin the host is about to enter, plus that plugin's
// folder + dll so the FE can quarantine it on a death. Reads
// g_eng.plugin_mgr(). Cheap on the dispatch hot path: a per-thread cache means the
// manager lock is taken only when the active plugin on this thread changes.
// stamp_culprit_ declared in service_cmds.hpp, defined in service_toolchain.cpp.

// ---- item 14: post-fault quarantine policy (adoption-map item 14) -----------
// The health-overlay + escalation POLICY lives HERE, at the fault boundary; the
// CAbiInstanceAdapter carries the mechanical per-instance state (the policy value,
// the quarantine flag, the in-place rebuild) because its per-instance CallScope
// gate is the natural serialization point. See xi_fault_policy.hpp +
// docs/new_gen/04-health-contract.md (§ "Quarantine policy").

// on_fault=refuse: pull the instance out of service. Sets the fail-fast gate,
// marks it failed/quarantined in the health contract, and surfaces ONE operator-
// visible error. Idempotent — a per-frame refuse never re-emits (the gate + the
// health overlay both coalesce), so it can't spam.
static void quarantine_instance_(const char* name, xi::CAbiInstanceAdapter* adapter) {
    if (adapter->quarantined()) return;
    adapter->set_quarantined(true);
    xi::health().mark_instance_fault(name, xi::CompHealth::Failed, xi::kReasonQuarantined);
    push_recent_error(name,
        "instance quarantined (on_fault=refuse) — pulled from service after a caught "
        "process() fault; re-enable by re-committing its config (set_instance_def / "
        "commit_group)");
}

// Consult the caught-fault policy AFTER note_instance_crash_ has already marked the
// instance runtime-`degraded`. reuse: nothing more (stays in service). reinit:
// request a rebuild before the instance's next use. refuse: quarantine now.
// External linkage (not static): cmd_exchange_instance_ (service_cmd_dispatch.cpp)
// shares this fault boundary for its own plugin-entering exchange() call.
void apply_on_fault_policy_(const char* name, xi::CAbiInstanceAdapter* adapter) {
    switch (adapter->on_fault()) {
        case xi::OnFault::Reuse:  break;
        case xi::OnFault::Reinit:
            adapter->request_reinit();
            if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire)) s->wake();   // control_tick_
            break;
        case xi::OnFault::Refuse: quarantine_instance_(name, adapter); break;
    }
}

// Perform a requested (on_fault=reinit) rebuild. Control thread only (control_tick_, or a
// command that finds it pending): it loads what the def names and records the config change.
// A clean rebuild clears the runtime-fault overlay; one whose def was not taken leaves the
// instance out of service with that def, like at an open; a failed one keeps the old object
// and escalates to refuse after kReinitEscalateAfter consecutive failures.
// External linkage (not static): shared with cmd_exchange_instance_ — see
// apply_on_fault_policy_ above.
void apply_pending_reinit_(const char* name, xi::CAbiInstanceAdapter* adapter) {
    if (!adapter->consume_reinit_pending()) return;
    ConfigBegan began;
    // Config choke point (review #11): the record carries the def that is EFFECTIVE afterwards.
    // P2a lifecycle: a reinit passes stopping -> starting -> ready (fault path only).
    xi::health().set_lifecycle(name, xi::Lifecycle::Stopping);
    const bool rebuilt = adapter->reinit();
    xi::health().set_lifecycle(name, xi::Lifecycle::Starting);
    if (rebuilt) xi::health().clear_plugin_fields(name);   // a fresh plugin object
    xi::health().set_lifecycle(name, xi::Lifecycle::Ready);
    if (rebuilt) {
        adapter->reset_reinit_fails();
        xi::health().clear_instance_degraded(name);   // recovered → ok / running
        std::string warning;
        if (!adapter->last_restore_ok()) {
            warning = "reinit: " + adapter->refused_why() + "; the instance does not run";
            std::fprintf(stderr, "[xinsp2] WARNING: instance '%s': %s\n", name, warning.c_str());
            push_recent_error(name, warning);
            set_inst_state(name, InstState::Faulted, adapter->refused_why());
            xi::health().set_core_service(name, xi::Service::Fault, instance_fault_reason_(name));
        }
        if (!config_reconcile_("host", name, "reinit", warning)) {
            // Effective def unchanged: still one record for the rebuild itself.
            ConfigExtra extra; extra.keep_hash = true;
            apply_config_change_("host", name, "reinit", std::nullopt, std::nullopt, extra);
        }
    } else {
        ConfigExtra extra; extra.ok = false; extra.error = "reinit failed";
        apply_config_change_("host", name, "reinit", std::nullopt, std::nullopt, extra);
        if (adapter->note_reinit_fail() >= xi::kReinitEscalateAfter) quarantine_instance_(name, adapter);
    }
}

// The plugin runs a def that a recovery cannot go back to, or no longer does. It comes from
// commands, from an exchange in a script and from a rebuild: health is told in one place.
static void unconfirmed_health_(const std::string& name, xi::CAbiInstanceAdapter* a) {
    const std::string why = a->unconfirmed();
    const std::string told = std::exchange(a->unconfirmed_told, why);
    InstState st; std::string err;
    const bool known = g_eng.plugin_mgr().get_instance_state(name, st, err);
    if (!why.empty()) {
        set_inst_state(name, InstState::Faulted, why);
        xi::health().set_core_service(name, xi::Service::Fault, instance_fault_reason_(name));
        push_recent_error(name, why);
    } else if (known && st == InstState::Faulted && err == told && !told.empty()) {
        set_inst_state(name, InstState::Active);
    }
}

void control_tick_() {
    if (!xi::CAbiInstanceAdapter::control_due.exchange(false, std::memory_order_acq_rel)) return;
    const auto all = xi::InstanceRegistry::instance().list();
    // The switches first: until this is on disk, a process that dies forgets what a script
    // switched off, and a rebuild below can take its time.
    for (auto& inst : all) {
        auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        if (!a || !a->take_switch_used()) continue;
        std::optional<std::string> def;
        std::string err;
        xi::quiet_plugin_call(*a, "get_def()", [&] { def = a->read_def(); return true; });
        g_eng.plugin_mgr().keep_switch(a->name(), def, err);   // logs
    }
    for (auto& inst : all) {
        auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        if (!a) continue;
        if (a->reinit_pending()) apply_pending_reinit_(a->name().c_str(), a);
        if (a->take_unconfirmed_news()) unconfirmed_health_(a->name(), a);
    }
    assets_sync_();
}

// ---- ordered output sinks: stage during inspect, flush in frame order -----------
// A script's xi::use(<sink>).process(rec) must NOT run inline under parallel dispatch
// — the sink's side effect (comm → PLC, expose push) would land in COMPLETION order,
// not frame order. Instead each call is STAGED on the running worker thread and
// flushed AFTER the inspect, inside the EmitTurn gate (run_one_inspection), in call
// order — exactly like this run's vars/result emit. Reuses the same resource-
// ownership discipline as a bus TriggerEvent (release_trigger_event_). thread_local
// so parallel workers stage independently. (use() is script-only — a plugin can't
// re-enter it — so staging only ever happens inside an inspect, where the guard +
// flush bracket g_staged.)
// StagedEmit struct moved to service_state.hpp; g_staged DEFINED here.
thread_local std::vector<StagedEmit> g_staged;
thread_local std::vector<std::string> g_undelivered;

// P2b-1 use-trace (production-ready-core.md §1.2): record that the running
// workflow used this instance (its callers included, P2b-3). Steady state: a TLS
// read, one relaxed load and a branch. The first use by a workflow goes through
// CommitGate and may wait there for a commit; false = refused (that commit failed
// half way, dispatch is stopping): the instance must not be entered.
// A thread without a live run (no context, or a spawn_worker's snapshot: no
// result_slot) is in no trace: the scope counts it inside the instance instead, and it
// waits while that instance is being committed (CommitGate::Untraced).
class UseScope {
public:
    explicit UseScope(const xi::CAbiInstanceAdapter* a)
        : traced_(!a || (g_run_ctx && g_run_ctx->result_slot)),
          untraced_(xi::wf::CommitGate::instance(), traced_ ? nullptr : &a->untraced()),
          ok_(traced_ ? !a || xi::wf::CommitGate::instance().use(g_run_ctx->wf_node, a->trace_idx())
                      : bool(untraced_)) {}
    explicit operator bool() const { return ok_; }
private:
    bool                           traced_;
    xi::wf::CommitGate::Untraced   untraced_;
    bool                           ok_;
};

// ---- polaris2 gate P2: expose-from-script (use(sink).push(pack)) ----------------
// Deliver a SEALED pack to `name`'s xi.pack@1 door NOW, on this thread. The pack
// handle is BORROWED (caller keeps its ref; run_pack_door borrows too) and crosses
// AS-IS — no re-encode, no $seq stamping (a sealed pack is immutable, and identity
// with a direct host-side dump is the contract; $channel/$seq ride as pack entries).
// The ack pack the door returns is dropped (fire-and-forget), after one look: a
// $fault or XI_PACK_NULL ack says the target did not take the pack (-8). Same fault discipline as
// use_process_inline_: quarantine gate, pending reinit, culprit stamp, SEH boundary
// (a crashed door -> -2, on_fault policy applied; the borrowed input handle is
// still ours, so nothing leaks). Return codes: 0 delivered; -1 no such instance;
// -2 door crashed; -3 quarantined; -4 no xi.pack@1 door; -8 it did not take the pack.
// Health hears the answer from run_pack_door(), or here when the pack did not get that far.
static int use_push_pack_inline_(const char* name, xi_pack_handle pack) {
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) return XI_USE_ENOENT;
    auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    if (!adapter) return XI_USE_ENODOOR;
    const uint64_t object = adapter->object();
    if (!adapter->has_pack_door()) { adapter->note_not_taken(object); return XI_USE_ENODOOR; }
    bool taken = false;
    // Wave-2 #1: the six-step ritual now lives in guarded_plugin_call (data
    // plane ⇒ quarantine-gated).
    auto r = guarded_plugin_call(name, adapter, inst->plugin_name(), "pack door",
                                 /*gate_quarantined=*/true, [&] {
        xi_pack_handle ack = adapter->run_pack_door(pack, [&](xi_pack_handle h) {
            return taken = !xi::pack_contract::is_fault(xi::pack_v1_iface(), h);
        });
        if (ack != XI_PACK_NULL) xi::PackRegistry::instance().release(ack);
    });
    if (r.kind == PluginCallResult::Kind::Quarantined) {
        if (adapter->reinit_pending()) adapter->note_turned_away();
        adapter->note_not_taken(object);
        return XI_USE_EQUARANTINED;
    }
    if (!r.ok()) return XI_USE_ECRASHED;
    return taken ? 0 : XI_USE_ENOTTAKEN;
}

// A pack this run pushed to `name` was not taken: named in the run's result, counted on the
// instance. Failure path only.
static void note_undelivered_(const char* name) {
    if (!g_run_ctx || !g_run_ctx->result_slot) return;   // no run to report it
    if (auto inst = xi::InstanceRegistry::instance().find(name))
        if (auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get())) a->note_undelivered();
    if (std::find(g_undelivered.begin(), g_undelivered.end(), name) == g_undelivered.end())
        g_undelivered.emplace_back(name);
}

// J4: reject a use(sink).push() issued off the dispatch thread. Defined below,
// next to the READ-path guard (warn_trigger_off_thread_) whose A4 RunContext
// (g_run_ctx owner_tid) they reuse — forward-declared here so use_push_pack_cb
// can call them before those context helpers are defined.
static bool push_off_dispatch_thread_();
static void warn_push_off_thread_(const char* name);

// xi::use().push(pack) entry wired into the script DLL (optional symbol —
// xi_script_set_use_pack_callback). A declared ORDERED SINK target is staged and
// flushed after the inspect in frame order: StagedEmit.rec is a TriggerEvent, whose `pack` slot carries our
// RETAINED ref (release_trigger_event_ / drain_staged_emits_ already release it
// on every flush/drop path — the dual-carry discipline, reused). A non-sink
// pack-door target runs inline. Fail-fast at call time (missing instance / no
// door) so the script's push() gets an honest false instead of a silent
// flush-time drop.
static int stage_or_push_(const char* name, xi_pack_handle pack);
int use_push_pack_cb(const char* name, xi_pack_handle pack) {
    if (!name || pack == XI_PACK_NULL) return XI_USE_ENOENT;
    // J4: push() STAGES into g_staged, which is drained ONLY on the dispatch thread
    // that runs the inspect (drain_/flush_staged_emits_). A push from a xi::parallel_for
    // / xi::async CHILD worker would stage into THAT child's thread_local g_staged,
    // which is never flushed → the retained pack ref leaks (→ exhaustion under OpenMP
    // pool reuse) and the delivery is silently dropped. push() is valid ONLY on the
    // trigger/dispatch thread; off-thread is a fail-loud programming error (the WRITE
    // analogue of the READ guard on current_trigger()). Reject BEFORE retaining, loudly
    // + once per sink name.
    if (push_off_dispatch_thread_()) { warn_push_off_thread_(name); return XI_USE_EOFFTHREAD; }
    const int rc = stage_or_push_(name, pack);
    if (rc < 0) note_undelivered_(name);   // a script that ignores push()'s false still reports it
    return rc;
}
static int stage_or_push_(const char* name, xi_pack_handle pack) {
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) { wf_note_missing_(name, true); return XI_USE_ENOENT; }
    auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    if (!a) return XI_USE_ENODOOR;
    const uint64_t object = a->object();
    if (!a->has_pack_door()) { a->note_not_taken(object); return XI_USE_ENODOOR; }
    UseScope use(a);
    if (!use) { a->note_not_taken(object); return XI_USE_EHELD; }
    if (a->is_sink()) {
        // Our staged ref: the script's own ScriptPack ref may die right after
        // push() returns, so retain BEFORE returning. Balanced by
        // release_trigger_event_ at flush/drain.
        //
        // L2 (historical): under the old counted ledger this HAD to be
        // retain_untagged to avoid stranding a phantom script-owner bucket.
        // Under the single-creator-tag registry every retain is an untracked
        // ++rc, so this pairs trivially with the bus releaser
        // (release_trigger_event_ → f_release_for_bus → release_as(pack, 0)).
        xi::PackRegistry::instance().retain_untagged(pack);
        StagedEmit item;
        item.target   = name;
        item.rec.pack = pack;
        g_staged.push_back(std::move(item));
        return 0;
    }
    return use_push_pack_inline_(name, pack);
}

// Script→plugin request/reply (xi::use(name).exchange(cmd)). exchange() ENTERS
// PLUGIN CODE, so it carries the same item-14 fault surface as its siblings
// (use_push_pack_inline_ / use_pack_process_cb): refuse → -3 without entering
// plugin code, pending reinit applied first, culprit stamped, and a caught
// crash feeds note_instance_crash_ + apply_on_fault_policy_ — otherwise a
// quarantined instance is still entered every frame via exchange(), and an
// exchange()-only crash-loop never trips health/reinit/refuse.
// Returns XI_USE_* codes (xi_abi.h): a crash is XI_USE_ECRASHED, not a name miss. The
// script-side caller tells codes from a kept reply's -size by range (xi_kept_reply.hpp),
// so it never fetches after a code and never re-enters a crashed plugin.
// ABI v13: a reply too big for the script's buffer is kept here, -size returned, and the
// script fetches it on the same thread with cmd == NULL. The command runs once. One
// pending reply per thread: a new command drops it; cmd == NULL with rsp == NULL drops it.
static thread_local xi::detail::KeptReply<std::string> t_kept_;   // xi_kept_reply.hpp
int use_exchange_cb(const char* name, const char* cmd,
                           char* rsp, int rsplen) {
    if (!name) return XI_USE_ENOENT;
    if (!cmd) return t_kept_.take(name, rsp, rsplen);
    t_kept_.forget();   // a new command drops an unfetched reply
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) { wf_note_missing_(name, false); return XI_USE_ENOENT; }
    // Item-14 gates live on the C-ABI adapter; a non-adapter instance has no
    // quarantine/reinit state — guarded_plugin_call skips the gates/policy for
    // a null adapter but keeps the culprit stamp + catch + stack recovery.
    auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    UseScope use(adapter);
    if (!use) return XI_USE_EHELD;
    int n = 0;
    bool wake = false;
    auto r = guarded_plugin_call(name, adapter, inst->plugin_name(), "exchange()",
                                 /*gate_quarantined=*/true, [&] {
        std::string result = adapter ? adapter->exchange_from_script(cmd, wake) : inst->exchange(cmd);
        n = t_kept_.deliver(std::move(result), name, rsp, rsplen);
    });
    if (r.kind == PluginCallResult::Kind::Quarantined) return XI_USE_EQUARANTINED;
    // Recorded by control_tick_, at once: no file work on this thread.
    if (wake)
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire)) s->wake();
    if (!r.ok()) return XI_USE_ECRASHED;   // a code, never a size (xi_kept_reply.hpp)
    return n;
}

// polaris2 Gate P2 — xi::use(...).process(ScriptPack) wired into the script DLL:
// drive the target plugin's xi.pack@1 pack door with a sealed host pack. Runs
// INLINE on this thread under the same item-14 fault gates as the Record path
// (use_process_inline_): refuse → -3 without entering plugin code, pending
// reinit applied first, culprit stamped, SEH/throw caught → -2 with the same
// crash bookkeeping + on-fault policy. `in` is borrowed (script keeps its ref);
// on 0 `*out` is a NEW sealed handle the SCRIPT owns (or XI_PACK_NULL if the
// door hard-failed). No pack analogue of the DocRegistry ref accounting is
// needed: pack lifetime is pure handle refcount (PackRegistry), nothing is
// reserved for an adopter up front.
//
// U3 (docs/new_gen/17): the v0 "sink target runs inline" gap is CLOSED by
// doctrine, not by staging — a process() call on a declared ORDERED SINK is
// rejected at call time (-5, fail-loud). process() is the request-reply
// surface; a staged call's reply cannot exist until the post-inspect flush,
// so staging here would be a silent semantic fork on the target's declared role. The sink feed is use(sink).push(pack) (staged +
// flushed in frame order, use_push_pack_cb above). The script side maps -5 to
// a fault pack + a once-per-name error log naming push().
//
// Every negative code becomes a fault pack in the script (UseProxy::no_result_).
// -7 = the instance is held: a commit failed half way, or dispatch is stopping.
int use_pack_process_cb(const char* name, xi_pack_handle in, xi_pack_handle* out) {
    if (out) *out = XI_PACK_NULL;
    if (!name || !out) return XI_USE_ENOENT;
    // U1 fault SHORT-CIRCUIT (docs/new_gen/15): a poison input never enters
    // plugin code. The funnel mints a NEW sealed fault pack — the original
    // "$fault"/"$fault_key"/"$fault_detail" (+ "$seq") with this hop stamped
    // as "$src" and appended to the "$prov" chain — and returns it as the
    // call's result (rc 0). This is the pack mirror of the Record path's
    // `if (input.is_na()) return Record::na(reason).set_src(name)`
    // (UseProxy::process, xi_use.hpp), and like it, it runs BEFORE the
    // instance lookup: poison propagates even through a typo'd, quarantined
    // or door-less name — the frame's failure is already explained by the
    // carried reason, and the plugin must not run either way.
    if (xi::pack_contract::is_fault(xi::pack_v1_iface(), in)) {
        *out = xi::pack_contract::propagate_fault(xi::pack_v1_iface(), in, name);
        return 0;
    }
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) { wf_note_missing_(name, false); return XI_USE_ENOENT; }
    auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    if (!adapter) return XI_USE_ENODOOR;                       // non-C-ABI instance: no door
    UseScope use(adapter);
    if (!use) return XI_USE_EHELD;
    // U3: static misuse — checked BEFORE the fault gates (the plugin is never
    // entered, no health/quarantine state is touched).
    if (adapter->is_sink()) return XI_USE_ESINK;
    // Round-3 S4: the Wave-2 consolidation moved the -4 no-pack-door check
    // BEFORE the quarantine gate (which lives inside guarded_plugin_call), so a
    // quarantined door-less instance started answering -4 where the old
    // contract said -3 — scripts branching on -3 ("refused, operator action
    // needed") vs -4 ("wrong target, fix the script") saw the wrong bucket.
    // Restore the old precedence: gates first, door check after. The pre-gate
    // duplicates guarded_plugin_call's check on purpose (it must run before the
    // -4 check, which in turn must run before the plugin is entered); the
    // re-check inside guarded_plugin_call is a harmless no-op.
    if (adapter->quarantined()) return XI_USE_EQUARANTINED;
    if (!adapter->has_pack_door()) return XI_USE_ENODOOR;      // Record-only plugin
    // It faulted and is being rebuilt: this frame gets a marker in place of a result, and is
    // counted (get_health `skipped_recovering`). Checked again by guarded_plugin_call.
    const auto recovering = [&] {
        adapter->note_turned_away();
        *out = xi::pack_contract::propagate_fault(xi::pack_v1_iface(), in, name, xi::pack_contract::kRecovering,
                                                  "it faulted and is being rebuilt");
        return 0;
    };
    if (adapter->reinit_pending() && !xi::CAbiInstanceAdapter::rebuild_here()) return recovering();
    // Wave-2 #1: shared fault boundary (data plane ⇒ quarantine-gated).
    auto r = guarded_plugin_call(name, adapter, inst->plugin_name(), "pack door",
                                 /*gate_quarantined=*/true, [&] {
        *out = adapter->run_pack_door(in);         // OwnerGuard + CallScope inside
    });
    if (r.kind == PluginCallResult::Kind::Quarantined) return adapter->reinit_pending() ? recovering() : XI_USE_EQUARANTINED;
    if (!r.ok()) {
        *out = XI_PACK_NULL;                       // a torn result is never handed out
        return XI_USE_ECRASHED;
    }
    // P2a opt-in inferred outage: off (default) = this one branch on a cached int.
    if (adapter->fault_streak_n()) {
        // A null reply counts as a fault too (known-issues: it used to clear the streak).
        const int edge = adapter->note_reply_fault(
            xi::pack_contract::reply_is_bad(xi::pack_v1_iface(), *out));
        // Edge only (rare); the registry re-reads the streak under its lock so
        // racing workers' edges cannot leave a stale latch (review #20).
        if (edge != 0) xi::health().streak_edge(name, adapter->fault_streak());
    }
    return 0;
}

// ---- Trigger loop state ----
//
// DISPATCH HAS TWO DRIVERS — don't confuse them:
//
//   1. TRIGGERS (the real driver). Image sources emit packs → the bus/lanes run
//      inspect() per frame. This is the production path: a source (camera, PLC-trigger
//      bridge, or any self-emitting plugin) decides WHEN an inspection happens.
//
//   2. The SYNTHETIC TIMER TICK (a convenience, off unless configured). A timer thread
//      injects an EMPTY trigger every g_eng.timer_interval_ms so a SOURCE-LESS script
//      still ticks (the no-camera HMI demo). There is no image behind it;
//      xi::current_trigger() is inactive. Set by project.json runtime.timer_fps, a
//      workflow that subscribes $timer, --autostart-fps or cmd:set_timer_fps. Periodic
//      runs WITH meaning need a source plugin that emits on a timer.
// Reserve stack headroom so the crash filter can dump after a script
// STACK_OVERFLOW; called at the top of each inspect-running thread. Forwards to
// the extracted forensics leaf (xi_crash_dump.hpp).
void reserve_fault_stack() { xi::crash::reserve_fault_stack(); }
// Result ordering (parallelism.result_order / per-group result_order). When
// ordered, each popped event gets a gapless emit sequence (assigned at dequeue
// under the lane lock so it follows arrival order) and an EmitTurn gate makes
// workers emit run_result/vars/run_finished in that order. Compute still runs
// fully parallel; only emission is serialized. In "completion" mode emit_seq is
// -1 (emit immediately).
//
// EmitGate (per-lane cursor) + EmitTurn (the ordered-emit RAII gate) live in
// xi_emit_gate.hpp so the primitive is unit-testable. EmitTurn is claimed at the top
// of run_one_inspection, wait_turn()'d before the emit, complete()'d after, and its
// dtor backstops any early-return — see that header.
using xi::EmitGate;
using xi::EmitTurn;
// Crash breadcrumb model + minidump machinery moved to xi_crash_dump.hpp
// (xi::crash::). These thin forwarders keep the dispatch hot-path call sites
// (crash_ctx()/crash_set()/crash_set_phase()) terse and unchanged.
xi::crash::Context& crash_ctx() { return xi::crash::ctx(); }
// crash_set / crash_set_phase are defined inline in service_state.hpp.

// Watchdog (P2.4). When > 0, inspect() calls have this many ms of wall-
// clock budget. Default 0 = disabled (back-compat). Set via
// cmd:set_watchdog_ms or --watchdog=N.
//
// Per-worker deadlines: the parallel dispatch pool (parallelism.dispatch_threads
// > 1) runs N inspects at once, so the watchdog tracks a SLOT per in-flight
// inspect (each arms a free slot on entry, clears it on exit). The delivery of a
// run's staged sinks gets a budget of its own (flush_staged_emits_). The monitor scans
// all slots. On a deadline breach the overrunning inspect gets a grace window
// (a merely-slow frame finishes and is left alone); if the SAME inspect is
// still overrun after the grace it is wedged, and the process is unrecoverable
// (a forced thread kill would leak the per-instance lock + risk heap
// corruption), so the backend exits and the FE supervisor respawns a clean one.
// See docs/guides/writing-a-script.md (Parallel dispatch) + internals/fe-be.md.
// Per-slot inspect deadline (steady_clock epoch-ms); kWdFree / kWdArming / kWdParked
// (service_state.hpp) otherwise. Written by the
// dispatch/run thread that owns the slot, read by the watchdog thread.
// WATCHDOG_EXIT_CODE moved to service_state.hpp.

// Claim a free watchdog slot for `deadline` (steady-clock epoch-ms). Returns the
// slot index, or -1 if all slots are busy (then this inspect runs unwatched —
// only possible with more than WD_SLOTS watched calls at once; see warn_oversubscribe_).
int wd_arm(int64_t deadline) {   // decl in header
    for (int i = 0; i < WD_SLOTS; ++i) {
        int64_t expect = kWdFree;
        // Claim with a placeholder (-1, never "overran"), publish the new generation, and
        // only then expose the deadline: the watchdog never sees an armed deadline paired
        // with the previous call's generation.
        if (g_eng.wd_deadlines[i].compare_exchange_strong(expect, kWdArming)) {
            g_eng.wd_sink[i].store(0, std::memory_order_relaxed);
            g_eng.wd_gen[i].fetch_add(1, std::memory_order_acq_rel);
            g_eng.wd_deadlines[i].store(deadline, std::memory_order_release);
            return i;
        }
    }
    // Cold path: every slot busy. Count it and say so once; the call runs unwatched.
    if (g_eng.wd_unwatched.fetch_add(1, std::memory_order_relaxed) == 0)
        std::fprintf(stderr, "[xinsp2] WARNING: watchdog: all %d slots busy; a call runs unwatched "
                             "(set_watchdog_ms reports how often: \"unwatched\")\n", WD_SLOTS);
    return -1;
}
WdSlot::WdSlot(int wd_ms) {
    // D-P1-10: monotonic clock — an NTP/DST jump would skip every deadline or hang it.
    if (wd_ms > 0) slot = wd_arm(xi::mono_ms() + wd_ms);
}
namespace {
constexpr uint32_t kWdNames = 1024;
char g_wd_names[kWdNames][64];             // written once each, before its id is published
size_t g_wd_hash[kWdNames];                // of the FULL name: two long names with one
                                           // 63-byte prefix get their own ids
std::atomic<uint32_t> g_wd_name_count{0};
std::mutex g_wd_name_mu;
}
uint32_t wd_name_id(const std::string& name) {   // decl in header
    thread_local std::string last;                // one delivery target after another: no lock
    thread_local uint32_t last_id = 0;
    if (last_id && name == last) return last_id;
    std::lock_guard<std::mutex> lk(g_wd_name_mu);
    const uint32_t n = g_wd_name_count.load(std::memory_order_relaxed);
    uint32_t id = 0;
    const size_t h = std::hash<std::string>{}(name);
    for (uint32_t i = 0; i < n && !id; ++i)
        if (g_wd_hash[i] == h && std::strncmp(g_wd_names[i], name.c_str(), sizeof g_wd_names[0] - 1) == 0) id = i + 1;
    if (!id && n < kWdNames) {
        std::snprintf(g_wd_names[n], sizeof g_wd_names[0], "%s", name.c_str());   // shown cut at 63 bytes
        g_wd_hash[n] = h;
        g_wd_name_count.store(n + 1, std::memory_order_release);
        id = n + 1;
    } else if (!id) {
        static bool told = false;   // under g_wd_name_mu
        if (!told) {
            told = true;
            std::fprintf(stderr, "[xinsp2] WARNING: watchdog: more than %u output names; a stuck "
                                 "output past that is reported as the inspect itself\n", kWdNames);
        }
    }
    last = name;
    last_id = id;
    return id;
}
const char* wd_name_of(uint32_t id) {   // decl in header
    return id && id <= g_wd_name_count.load(std::memory_order_acquire) ? g_wd_names[id - 1] : "";
}
void wd_disarm(int slot) { if (slot >= 0) g_eng.wd_deadlines[slot].store(kWdFree); }   // decl in header
// CommitGate::on_park: time a run waits for someone else's commit is not its own. The
// deadline is put out of reach while any of its threads waits, then moved by the time
// waited. Runs under the gate mutex.
void wd_on_park_(const xi::wf::CallNode& root, bool begin) {   // decl in header
    static struct { int waiting = 0; int64_t deadline = 0, since = 0; } park[WD_SLOTS];
    if (root.wd_slot < 0) return;
    auto& p = park[root.wd_slot];
    auto& slot = g_eng.wd_deadlines[root.wd_slot];
    if (begin) {
        if (p.waiting++) return;
        p.since = xi::mono_ms();
        p.deadline = slot.exchange(kWdParked);
    } else if (--p.waiting == 0) {
        int64_t expect = kWdParked;
        slot.compare_exchange_strong(expect, p.deadline + (xi::mono_ms() - p.since));
    }
}
// (The watchdog loop scans the slots inline now — it needs the per-slot deadline
// values to snapshot which inspects it targeted, so a fresh frame that overruns
// during the grace isn't mistaken for the originally-stuck one. See the monitor
// thread below.)

// Server pointer for emits that happen off the serving thread (status_cb, the
// dropped-frame markers). Atomic so a worker/plugin thread loads it once and the
// shutdown null-out can't tear a read. A pointer load is a plain mov on x86-64 —
// no hot-path cost.

// ---- Trigger access (script callbacks) ---------------------------------
// Set by the worker thread (or run_one_inspection) before invoking the
// script. The script reads via xi::current_trigger() through the three
// trigger_*_cb functions below. thread_local so multiple parallel
// dispatch threads can each have their own current trigger.
thread_local const xi::TriggerEvent* g_current_trigger = nullptr;   // DEFINED here (decl in header)

// F4: invoked from the trigger info thunk's "no current trigger" branch. The
// relational detection now rides the A4 explicit RunContext (g_run_ctx) instead
// of a separate integer marker: the context is installed on the dispatch thread
// (carrying owner_tid + had_trigger) and PROPAGATED BY VALUE onto xi::async /
// xi::parallel_for / xi::spawn_worker workers, while g_current_trigger stays
// thread_local and is NOT inherited. So the ambient current_trigger() is null on
// a worker even though the context is present. Fire ONLY when this is a worker of
// a TRIGGERED run — the context is present, its owner_tid differs from this
// thread (⇒ a spawned worker, not the dispatch thread), and the run carried a
// trigger (had_trigger). A dispatch thread of a triggered frame never reaches
// here (g_current_trigger != null); a timer-tick / plain cmd:run thread has
// had_trigger == false, so reading current_trigger() there is the legitimate "no
// trigger" case → quiet. A hand-rolled `#pragma omp` region (NOT the blessed
// primitives) keeps the context of the thread it runs on, so an off-thread read
// from one is not flagged — the same documented trade as before.
static void warn_trigger_off_thread_() {
    if (!(g_run_ctx && g_run_ctx->had_trigger &&
          g_run_ctx->owner_tid != std::this_thread::get_id()))
        return;   // dispatch thread, or no triggered run in this thread's lineage
    static constexpr const char* kMsg =
        "[xinsp2] current_trigger() called off the inspect thread — read the "
        "trigger ON the inspect thread and capture into the parallel body "
        "(use xi::trigger_snapshot() / xi::parallel_for; see the Parallelism "
        "section of docs/guides/write-a-script.md)";
#ifndef NDEBUG
    std::fprintf(stderr, "FATAL: %s\n", kMsg);
    std::fflush(stderr);
    std::abort();
#else
    static std::atomic<bool> warned{false};
    if (!warned.exchange(true, std::memory_order_relaxed))
        std::fprintf(stderr, "ERROR: %s\n", kMsg);
#endif
}

// J4: WRITE-path analogue of the READ guard above — is this use(sink).push()
// running off the dispatch thread? push() STAGES into the dispatch thread's
// thread_local g_staged, which is drained ONLY on that thread (drain_/flush_
// staged_emits_); a push from a spawned worker would stage into THAT worker's
// never-flushed g_staged (leaked ref + dropped delivery). Staging genuinely
// cannot be made worker-safe here, so the rejection is PRESERVED — but now driven
// off the A4 RunContext, not the retired marker: the context carries owner_tid
// (the dispatch thread that owns g_staged) and is propagated by value onto
// workers, so a tid mismatch means "spawned worker" for BOTH triggered and
// timer-tick / cmd:run dispatch threads (each installs its own owner_tid). Off a
// run entirely (g_run_ctx == null) nothing is staged, so allow. A DETACHED SNAPSHOT
// (a spawn_worker context — result_slot nulled) is rejected on the result_slot
// marker FIRST (structural — independent of the owner_tid comparison). Wave-2 #5:
// the snapshot now keeps the PARENT's owner_tid (A4 symmetry — the READ guard
// warn_trigger_off_thread_ needs the tid mismatch to fire on a spawn_worker like
// on async/parallel_for); this rejection never depended on the worker-tid stamp.
static bool push_off_dispatch_thread_() {
    if (!g_run_ctx) return false;               // off any run: nothing staged here
    if (!g_run_ctx->result_slot) return true;   // detached snapshot (spawn_worker): never flushed → reject
    return g_run_ctx->owner_tid != std::this_thread::get_id();
}

// Once-per-sink-name loud rejection of an off-dispatch-thread push. Mirrors
// warn_trigger_off_thread_ (abort in Debug; warn-once in Release), but keyed per
// SINK NAME so each mis-wired sink surfaces once. The push was NOT retained and the
// callback returns -6 (script push() → false), so a dropped delivery is now a
// visible programming error instead of a silent leak.
static void warn_push_off_thread_(const char* name) {
    std::string key = name ? name : "";
#ifdef NDEBUG
    // E1 (burr audit): check-then-build, matching the xi_use.hpp warn-once
    // siblings — the message string is only assembled on the FIRST (warning)
    // pass per sink name; the steady-state repeat path does the map probe only.
    static std::mutex mu;
    static std::unordered_map<std::string, bool> warned;
    {
        std::lock_guard<std::mutex> lk(mu);
        if (!warned.emplace(key, true).second) return;   // warned this sink already
    }
#endif
    std::string msg =
        "xi::use(\"" + key + "\").push(pack) called off the inspect/dispatch thread — "
        "push() stages into the dispatch thread's ordered-sink queue, which is never "
        "flushed on a xi::async / xi::parallel_for worker (the ref would leak and the "
        "delivery drop). Push ON the inspect thread — capture the pack and push after "
        "the parallel region, not from inside it.";
#ifndef NDEBUG
    std::fprintf(stderr, "FATAL: %s\n", msg.c_str());
    std::fflush(stderr);
    std::abort();
#else
    std::fprintf(stderr, "ERROR: %s\n", msg.c_str());
#endif
}

// Release every host resource a finished trigger event owns: the sealed payload
// pack ref (via the installed PackRegistry releaser). Call exactly once per event
// when it's done — dispatched or dropped — mirroring the bus's own per-drop-site
// discipline so a pack carried on the bus can't leak. (THE CUT: the Record-era
// image-handle + metadata-doc releases are gone with those TriggerEvent members.)
void release_trigger_event_(xi::TriggerEvent& ev) {   // decl in header (cross-TU)
    // release_pack_ routes to the installed PackRegistry releaser; XI_PACK_NULL
    // after so a double call can't re-release. No-op for a non-payload event.
    if (ev.pack != XI_PACK_NULL) {
        xi::TriggerBus::instance().release_pack_(ev.pack);
        ev.pack = XI_PACK_NULL;
    }
}

// RAII for "this thread's inspect sees `ev` as its trigger". Sets g_current_trigger
// for the scope; on destruction clears it back to nullptr AND releases the event's
// image/meta handles. TriggerEvent has no destructor (the discipline is manual), so
// every dispatch site used to hand-write `g_current_trigger = &ev; run; = nullptr;
// release_trigger_event_(ev);`. If run_one_inspection unwound between the set and the
// manual clear (a translated SEH / bad_alloc escaping the use() boundary),
// g_current_trigger was left dangling at a popped-stack ev (the next current_trigger
// callback = UAF) and the event leaked. The dtor makes both impossible and a new
// dispatch site can't get the sequence wrong.
// CurrentTriggerScope declared in service_state.hpp; ctor/dtor defined here
// (they touch the file-local release_trigger_event_).
CurrentTriggerScope::CurrentTriggerScope(xi::TriggerEvent& ev) : ev_(ev) {
    g_current_trigger = &ev;
    // F4: the "this run carried a trigger" signal now rides the A4 RunContext
    // (RunContextScope, installed by run_one_inspection with had_trigger =
    // g_current_trigger != null) instead of a separate marker set here — so the
    // scopes stay decoupled and there is one carrier. g_current_trigger remains
    // thread_local + not propagated (its off-thread nullness is what the read
    // guard keys on).
}
CurrentTriggerScope::~CurrentTriggerScope() {
    g_current_trigger = nullptr;
    release_trigger_event_(ev_);
}

// F7: RAII for the enqueue path's "release the event UNLESS it was handed off to a
// lane queue" discipline. enqueue_to_lane_ has several early-return / drop exits that
// must release, and a couple of success exits that move `ev` into the queue and must
// NOT. The old hand-written `rel()` made FORGETTING = leak; this inverts it —
// release-by-default, call dismiss() only where ownership is transferred. (A move
// leaves `ev` empty, so even a missed dismiss() releases nothing — never a
// double-free.) Same shape as DispatchPoolGuard.
// TriggerEventReleaser moved to service_state.hpp (used by dispatch TU).

// ---- staged-sink drain / flush (paired with use_push_pack_cb staging above) -----
// Drain WITHOUT delivering — release every staged item's pack ref. The backstop for
// paths that staged but won't flush (no script, inspect crash, early return):
// StagedEmitGuard runs it on scope exit.
void drain_staged_emits_() { truncate_staged_emits_(0); }   // decl in header
void truncate_staged_emits_(size_t keep) {   // decl in header
    for (size_t i = keep; i < g_staged.size(); ++i) release_trigger_event_(g_staged[i].rec);
    if (g_staged.size() > keep) g_staged.resize(keep);
}
// StagedEmitGuard struct moved to service_state.hpp.

// Deliver every staged sink call, in call order, to its target's process() via the
// SEH-guarded inline path. Called inside the EmitTurn gate (after wait_turn) so an
// ordered lane delivers in frame order. A delivery that fails goes to g_undelivered. The
// whole flush has the watchdog budget of one inspect, counted from here: the wait for an
// earlier frame is over. On return g_staged is empty so StagedEmitGuard then no-ops.
void flush_staged_emits_() {   // decl in header
    if (g_staged.empty()) return;
    crash_set_phase("outputs");
    struct Budget : WdSlot {
        using WdSlot::WdSlot;
        // Whoever gets the slot next is not delivering.
        ~Budget() { if (slot >= 0) g_eng.wd_sink[slot].store(0, std::memory_order_release); }
    } wd(g_eng.watchdog_ms.load());
    // Move out first so g_staged is empty BEFORE any release: a throw mid-flush must
    // not let StagedEmitGuard re-release an item we already freed (worst case: a leak
    // of the not-yet-flushed tail under OOM, never a double-free).
    std::vector<StagedEmit> staged = std::move(g_staged);
    g_staged.clear();
    for (auto& it : staged) {
        // polaris2 gate P2: a staged PACK push (use(sink).push(pack)). The sealed
        // pack is delivered AS-IS — no $seq stamping (immutable; and byte-identity
        // between this push and a direct host-side dump of the same pack is the
        // contract — the pack's own $channel/$seq entries carry routing/ordering).
        // U3 contract (docs/new_gen/17): delivery ORDER here — inside the EmitTurn
        // gate, in staging order — is the envelope's authoritative guarantee to
        // the sink; in-band IDENTITY is producer-stamped before seal ($seq =
        // xi::run_id() for the host arrival id). The envelope never backfills
        // entries.
        // use_push_pack_inline_ owns the SEH boundary + fault policy; a failure
        // needs no ref rebalance here because the door BORROWS the handle either
        // way. release_trigger_event_ drops our staged ref on every path.
        if (wd.slot >= 0) g_eng.wd_sink[wd.slot].store(wd_name_id(it.target), std::memory_order_release);
        if (it.rec.pack != XI_PACK_NULL && use_push_pack_inline_(it.target.c_str(), it.rec.pack) < 0)
            note_undelivered_(it.target.c_str());
        release_trigger_event_(it.rec);   // drops our staged pack ref on every path
    }
    // B4 (burr audit): hand the local's CAPACITY back to g_staged so the next
    // frame's push() doesn't re-allocate from zero (the move-out above stripped
    // it every frame). Every element was released in the loop, so clear() drops
    // no live ref. Guarded on g_staged.empty(): staging during the flush can't
    // happen today (use(...).push is script-only and a sink's pack door can't
    // re-enter the script), but if that ever changes a re-staged item must not
    // be swapped away. On a mid-flush throw we skip the swap — losing capacity
    // is fine; the throw-safety the move-out bought is unchanged.
    staged.clear();
    if (g_staged.empty()) g_staged.swap(staged);
    crash_set_phase("done");
}

// CurrentTriggerInfoC struct moved to service_cmds.hpp.
void trigger_info_cb(CurrentTriggerInfoC* out) {
    if (!out) return;
    if (!g_current_trigger) { warn_trigger_off_thread_(); *out = {{0,0}, 0, 0, 0, 0}; return; }
    out->id             = g_current_trigger->id;
    out->timestamp_us   = g_current_trigger->timestamp_us;
    out->is_active      = 1;
    out->_pad           = 0;
    out->dequeued_at_us = g_current_trigger->dequeued_at_us;
}

// THE CUT: the Record trigger-access script callbacks — trigger_image_cb,
// trigger_sources_cb, trigger_leader_cb, trigger_meta_cb — are DELETED. They read
// the TriggerEvent's Record-era image map / leader_source / metadata doc, which no
// longer exist; scripts now read the frame payload through t.pack() off the pack
// plane. trigger_info_cb (identity/timestamp only) stays. The wiring that installed
// these (set_trigger_*_callback in compile_and_load, service_cmd_script.cpp, decls in
// service_cmds.hpp) is reconciled with THE CUT.

// ---- Image-pool owner get/set thunks (C1) ----------------------------------
// Bridge the backend's ImagePool owner thread_local across the ABI seam so SDK
// code (xi::async / xi::parallel_for) can carry the owner onto worker threads.
// owner_set is a plain assignment, NOT an OwnerGuard — the SDK side wraps it in
// its own RAII (OwnerScope: capture prev via owner_get, restore on exit), so a
// raw setter is exactly the primitive it needs. Both run ON the calling thread,
// so they read/write THAT thread's owner slot — which is the whole point: a
// worker thread installs the parent's owner before it creates pool images.
uint32_t owner_get_cb() {
    return (uint32_t)xi::ImagePool::current_owner();
}
void owner_set_cb(uint32_t id) {
    xi::ImagePool::current_owner_ref() = (xi::ImagePoolOwnerId)id;
}

// The single script-facing host_api (image_* + doc_* over the live singleton
// ImagePool). Shared by set_use_callbacks (wired into the script's
// g_use_host_api_) AND the A4 explicit-trigger entry. One instance so both paths
// address the same pool/registry. THE CUT: install_trigger_hook (the Record
// emit_record/emit_trigger wiring, deleted from xi_trigger_bus.hpp) is no longer
// installed here — the data plane is the xi.pack@1 door.
const xi_host_api* script_host_api_() {
    static xi_host_api use_host = xi::ImagePool::make_host_api();
    return &use_host;
}

// ---- project-boundary reset (Wave-2 #3) --------------------------------------
// Drop every piece of engine state that belongs to the project being replaced:
//   * the bus's per-source emit-time map (source names are per-project; it otherwise
//     accumulates across every open→emit→close cycle);
//   * the script replay shadows (param_cache / instance_def_cache) and the U2
//     kv channel. open/close/create_project do NOT unload the inspection script
//     DLL (script lifecycle is independent of the project's plugin DLLs), so
//     without this the next project's compile_and_load would capture the PRIOR
//     project's xi::kv() and replay the prior project's tuned param/def values
//     over any same-named declarations — running project B with project A's
//     calibration and silently mis-verdicting (the documented cross-project
//     leak class).
// Root cause of the extraction: this block was duplicated verbatim in
// cmd_open_project_ and cmd_close_project_, and MISSING from
// cmd_create_project_ (which also replaces the project) — one primitive, three
// callers, no third copy to drift.
PluginClientsSwitch reset_project_boundary_state_() {   // decl in header (cross-TU)
    xi::TriggerBus::instance().reset();
    journal_drop_packs_();   // the event window must not keep the old project's packs alive
    {
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    g_eng.param_cache.clear();
    g_eng.saved_param_types.clear();
    g_eng.saved_param_warned.clear();
    g_eng.instance_def_cache.clear();
    g_eng.script_refused.clear();
    g_eng.persistent_kv_bytes.clear();
    g_eng.persistent_kv_schema = 0;
    }
    return {};   // plugin commands queued for the old project never run
}

