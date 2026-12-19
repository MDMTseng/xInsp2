//
// service_dispatch.cpp — per-group / per-workflow dispatch lanes, the immutable routing snapshot (publish_routing_), pool lifecycle, trigger sink,
// controlled teardown + host-tracked instance state. Split from service_main.cpp
// (behavior-preserving; see service_state.hpp / service_cmds.hpp).
//
// Dispatch is up whenever a script is loaded: the core has no started / stopped state.
// Stopping inspection is a source's job, protecting equipment an output plugin's.
//
// Deliberately NOT here: the WS command handlers that use this pool — cmd:run /
// set_timer_fps — live in the sibling-named service_cmd_dispatch.cpp.
//
#include <algorithm>
#include <chrono>
#include <climits>
#include <cstdio>
#include <cstring>
#include <string>
#include <thread>
#include <vector>
#ifndef _WIN32
#  include <sys/resource.h>   // setpriority / PRIO_PROCESS (process-priority port)
#  include <cerrno>
#endif

#include "service_cmds.hpp"
#include "service_guard.hpp"          // guarded_plugin_call (a fault target's def)
#include <xi/xi_json.hpp>
#include <xi/xi_workflow_table.hpp>   // P2b-1 wf_main_rt_()
#include <xi/xi_wf_subscribe.hpp>     // P2b-2 $tag filter + zero-copy fan-out
#include <xi/xi_wf_call.hpp>          // P2b-3 call pool teardown
#include <xi/xi_wf_gate.hpp>          // P2b-3 CommitGate (WorkflowBarrier)
#include <xi/xi_cap_abi.hpp>          // CapRegistry::provides (WorkflowBarrier)
#include <xi/xi_pack_abi.hpp>         // PackRegistry::live_frames (teardown line)
#include <xi/xi_health.hpp>            // IWYU: xi::health()/CompHealth/SysState (formerly transitive via service_state.hpp)
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager methods (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_script_loader.hpp>    // IWYU: LoadedScript members (formerly transitive via service_state.hpp; now pimpl-hidden)

using xi::EmitGate;
using xi::EmitTurn;

// ---- Dispatch groups: per-group worker lanes (gated on parallelism.groups) ----
// Each group owns its own queue + max_parallel worker threads at its OS
// thread_priority, draining only its own queue. Only active when the project
// declares groups; with no groups a single synthesized default lane runs everything (the old separate single pool is gone — see lane_for_()).
// Result ordering is per-lane completion order in v1 (per-group arrival + the
// `group` wire tag are follow-ups). See docs/internals/dispatch.md.
// P1-8: the per-lane dropped/high_watermark live as long as the lane (a project; they
// survive def changes and script reloads) and go to 0 only by cmd:reset_dispatch_stats.
// The *_lifetime ones persist for the whole backend uptime.

// GroupLane struct definition moved to service_state.hpp.
// Lanes are shared_ptr + guarded by g_eng.lanes_mu so a producer (an emit thread /
// the timer) that grabbed a lane can't have it destroyed under it by a concurrent
// stop — the shared_ptr keeps the GroupLane (its mutex/cv) alive until
// the producer is done. Fixes the lane-lifetime UAF found in v1 hardening.
// F4: default_group as captured WHEN the current lane set was spawned (guarded by
// g_eng.lanes_mu, set in spawn_lanes_). lane_for_ routes against THIS, not a live
// model read — so routing can never reference a group name that isn't in g_eng.lanes.
// Today groups are load-only (open_project quiesces + respawns), so the live value
// can't diverge from the lanes; reading the snapshot makes that self-consistent by
// construction instead of by that external invariant — the safe shape for when a
// runtime "reconfigure groups" command is eventually added.

static void set_os_thread_priority_(const std::string& p) {
#ifdef _WIN32
    int pr = THREAD_PRIORITY_NORMAL;
    if      (p == "high") pr = THREAD_PRIORITY_ABOVE_NORMAL;
    else if (p == "low")  pr = THREAD_PRIORITY_BELOW_NORMAL;
    SetThreadPriority(GetCurrentThread(), pr);
#else
    (void)p;   // TODO(linux): pthread_setschedprio / nice
#endif
}

// Pin the current thread to a set of cores (a MASK — the thread may run on ANY of
// them, not just one). Empty `cores` = leave unbound. Bogus core ids are dropped
// (intersected with the process's allowed mask) so a bad config can't wipe the
// affinity to nothing.
static void set_os_thread_affinity_(const std::vector<int>& cores) {
    if (cores.empty()) return;
#ifdef _WIN32
    DWORD_PTR want = 0;
    for (int c : cores) if (c >= 0 && c < 64) want |= (DWORD_PTR(1) << c);  // 64-bit mask (≤64 cores; >64 = processor groups, TODO)
    if (!want) return;
    DWORD_PTR procMask = 0, sysMask = 0;
    if (GetProcessAffinityMask(GetCurrentProcess(), &procMask, &sysMask)) want &= procMask;
    if (want) SetThreadAffinityMask(GetCurrentThread(), want);
#else
    (void)cores;   // TODO(linux): cpu_set_t + pthread_setaffinity_np / sched_setaffinity
#endif
}

// Set the backend PROCESS priority class (Win). Returns true if applied. Used at
// startup (--priority) and live (cmd:set_process_priority). "" = leave unchanged.
bool apply_process_priority_(const std::string& cls) {
    if (cls.empty()) return false;
#ifdef _WIN32
    DWORD c = 0;
    if      (cls == "high")     c = HIGH_PRIORITY_CLASS;
    else if (cls == "above")    c = ABOVE_NORMAL_PRIORITY_CLASS;
    else if (cls == "normal")   c = NORMAL_PRIORITY_CLASS;
    else if (cls == "below")    c = BELOW_NORMAL_PRIORITY_CLASS;
    else if (cls == "realtime") c = REALTIME_PRIORITY_CLASS;
    else return false;
    SetPriorityClass(GetCurrentProcess(), c);
    std::fprintf(stderr, "[xinsp2] process priority = %s\n", cls.c_str());
    return true;
#else
    // POSIX: map the priority class onto a process nice value (setpriority).
    // Lowering priority (positive nice) always works; RAISING it (negative nice)
    // needs CAP_SYS_NICE, which a normal deploy may lack — so a failed raise is
    // logged best-effort but the (valid) class is still reported applied, rather
    // than surfacing as "bad priority class". ("realtime" is approximated by the
    // lowest nice, not SCHED_FIFO, to avoid requiring privileged RT scheduling.)
    int nice_val;
    if      (cls == "high")     nice_val = -10;
    else if (cls == "above")    nice_val = -5;
    else if (cls == "normal")   nice_val = 0;
    else if (cls == "below")    nice_val = 5;
    else if (cls == "realtime") nice_val = -20;
    else return false;
    errno = 0;
    if (::setpriority(PRIO_PROCESS, 0, nice_val) != 0 && errno != 0) {
        std::fprintf(stderr, "[xinsp2] process priority '%s' (nice %d) not applied: %s "
                     "(needs CAP_SYS_NICE to raise) — best-effort\n",
                     cls.c_str(), nice_val, std::strerror(errno));
    } else {
        std::fprintf(stderr, "[xinsp2] process priority = %s (nice %d)\n", cls.c_str(), nice_val);
    }
    return true;
#endif
}

// Warn (once per start) if the total dispatch worker count exceeds the core count.
// Oversubscription causes context-switch thrash that usually slows inspects — a
// dedicated inspection PC should keep Σ max_parallel ≤ cores (minus a couple for
// the FE supervisor / OS).
static void warn_oversubscribe_(int total_workers) {
    if (kWdSlotsPerWorker * total_workers > WD_SLOTS)
        std::fprintf(stderr,
            "[xinsp2] WARNING: %d dispatch workers need up to %d watchdog slots, there are %d: "
            "some calls may run unwatched\n", total_workers, kWdSlotsPerWorker * total_workers, WD_SLOTS);
    unsigned hw = std::thread::hardware_concurrency();
    if (hw > 0 && total_workers > (int)hw)
        std::fprintf(stderr,
            "[xinsp2] WARNING: %d dispatch worker threads on %u cores (oversubscribed) — "
            "context-switch thrash may slow inspects; lower max_parallel or add cores\n",
            total_workers, hw);
}

// Resolve a group name to its lane within `lanes` (a copy taken under
// g_eng.lanes_mu by publish_routing_). Unknown/typo'd group -> the default_group
// lane (`dg` = the spawn-time snapshot, F4); if that too is absent, the first lane
// as a last resort. That front() floor is unreachable in today's load-only group
// model (a synthesized default lane always matches) and is NOT silent: the first
// time it fires we log loudly. Runs at routing-bind time only (P2b-2 review: the
// legacy emit path resolves through the immutable RoutingSnap, no lock).
static std::shared_ptr<GroupLane> resolve_lane_(const std::vector<std::shared_ptr<GroupLane>>& lanes,
                                                const std::string& group, const std::string& dg) {
    if (lanes.empty()) return nullptr;
    for (auto& l : lanes) if (l->cfg.name == group) return l;
    if (!dg.empty()) for (auto& l : lanes) if (l->cfg.name == dg) return l;
    static std::atomic<bool> warned_front{false};
    if (!warned_front.exchange(true))
        std::fprintf(stderr,
            "[xinsp2] WARN routing fell back to the first lane for group='%s' "
            "(no group match and no default_group lane) — routing to '%s'\n",
            group.empty() ? "(default)" : group.c_str(),
            lanes.front()->cfg.name.c_str());
    return lanes.front();
}

// Frame drops are reported to a connected client via emit_run_result, but an
// unattended factory PC with no UI would degrade SILENTLY (be_log stays clean
// while the system throws away work). Leave a throttled breadcrumb in stderr too.
// Powers-of-2 throttle: 1,2,4,8,… — visible from the first drop, never spammy.
static void warn_frame_drop_(uint64_t dropped, const std::string& group, const char* policy,
                             const xi::wf::WorkflowRt* wf) {
    if (dropped == 0) return;
    if (dropped == 1 || (dropped & (dropped - 1)) == 0)
        std::fprintf(stderr,
            "[xinsp2] WARN dropping frames (workflow='%s', group='%s', policy=%s, dropped=%llu)\n",
            wf ? wf->name.c_str() : "main", group.empty() ? "(default)" : group.c_str(), policy,
            (unsigned long long)dropped);
}

// Shared tail of every path that discards a frame: release its pack ref, warn
// (throttled), then emit the out-of-band XI_SYS_DROPPED marker. What differs rides in:
// `warn_count` is the counter the throttle reads (the lane's dropped total, read under
// the lane lock, or the lifetime total where there is no lane), `aid` the arrival slot
// (claimed under the lane lock). The counter bumps stay at the call sites.
// `wf_gen`: the workflow generation SNAPSHOTTED when the drop was decided (under
// the lane lock where there is one), never re-read here — a script swap that
// lands between the decision and this emit must not relabel the old frame.
static void account_dropped_frame_(xi::TriggerEvent& ev, uint64_t warn_count,
                                   int64_t aid, const char* policy, const char* reason,
                                   xi::wf::WorkflowRt* wf, uint64_t wf_gen,
                                   const char* reason_code = "queue_full") {
    const auto origin = trigger_origin(ev);
    release_trigger_event_(ev);            // the dropped event's image + doc refs
    warn_frame_drop_(warn_count, ev.group, policy, wf);
    if (auto* srv = g_eng.srv_for_bp.load(std::memory_order_acquire))
        emit_run_result(*srv, XI_SYS_DROPPED, reason, aid, -1, ev.leader_source, ev.group,
                        trigger_id_hex(ev.id), "dropped", reason_code, 0, origin,
                        wf, wf_gen);   // P2b-1/2: drops carry the lane's workflow + wf_seq + the decided wf_gen
}

static int enqueue_into_lane_(const std::shared_ptr<GroupLane>& lane, xi::TriggerEvent ev);

static void raise_peak_(std::atomic<uint64_t>& peak, uint64_t n) {
    uint64_t prev = peak.load(std::memory_order_relaxed);
    while (n > prev && !peak.compare_exchange_weak(prev, n, std::memory_order_relaxed)) {}
}
// Admission, under lane.mu: the run id and the place in the queue are one step, so ids run
// in queue order whoever enqueues (an emitter or cmd:run).
static void push_locked_(GroupLane& lane, xi::TriggerEvent&& ev) {
    ev.arrival_id = ++g_eng.run_id;
    lane.q.push_back(std::move(ev));
    raise_peak_(lane.high_watermark, lane.q.size());
    raise_peak_(g_eng.high_watermark_lifetime, lane.q.size());   // P1-8: the process-lifetime peak
}
int64_t enqueue_manual_(GroupLane& lane, xi::TriggerEvent ev) {
    int64_t id = 0;
    {
        std::lock_guard<std::mutex> lk(lane.mu);
        if ((int)lane.q.size() >= std::max(1, lane.cfg.queue_depth)) return 0;
        push_locked_(lane, std::move(ev));
        id = lane.q.back().arrival_id;
    }
    lane.cv.notify_one();
    return id;
}

// Is the caller (any thread of) a run of this very lane? Waiting for a slot would then be
// waiting for itself.
static bool runs_on_(const GroupLane& lane) {
    return g_run_ctx && xi::wf::root_of(g_run_ctx->wf_node).lane == &lane.gate;
}

// Why dispatch is held: the words of a dropped frame's result.
struct HoldText { const char* reason_code; const char* msg; };
static HoldText hold_text_() {
    if (config_fault_() || !license_hold_()) return {"config_fault", "dropped: partial commit, dispatch held"};
    return {"license_refused", "dropped: the licence was refused"};
}

// A frame of a workflow without a lane while a partial commit or the licence holds dispatch: counted +
// marked, like every other drop. account_dropped_frame_ releases ev (idempotent: a
// fan-out emits one marker per subscriber).
static void drop_held_(xi::TriggerEvent& ev, xi::wf::WorkflowRt* wf) {
    const uint64_t wc = ++g_eng.dropped_lifetime;   // P1-8: lifetime total (no lane to bump here)
    const HoldText t = hold_text_();
    account_dropped_frame_(ev, wc, ++g_eng.run_id, t.reason_code, t.msg, wf,
                           wf->gen.load(std::memory_order_relaxed), t.reason_code);
}

// The lane died between the producer's routing lookup and now (dispatch went down, or the
// script dropped its workflow). Takes over `ev`; releases `lk`.
// Returns XI_EMIT_STOPPED (the emit_pack status of the frame).
static int drop_dead_lane_(GroupLane& lane, std::unique_lock<std::mutex>& lk, xi::TriggerEvent& ev,
                           TriggerEventReleaser& guard) {
    const uint64_t wc = ++lane.dropped;
    ++g_eng.dropped_lifetime;
    const int64_t  aid  = ++g_eng.run_id;
    const uint64_t dgen = lane.wf->gen.load(std::memory_order_relaxed);
    lk.unlock();
    if (g_eng.inflight.shutting_down() || !(ev.is_real() || ev.id.hi || ev.id.lo)) return XI_EMIT_STOPPED;   // teardown / a tick: count only
    guard.dismiss();
    account_dropped_frame_(ev, wc, aid, "stopped", "dropped: dispatch went down", lane.wf, dgen, "dispatch_stopped");
    return XI_EMIT_STOPPED;
}

// While a command holds the lane nothing drains it, and that command may be about to
// join this very thread (set_def / destroy of the source): a producer of a full
// "block" lane waits this long per frame, then the frame is dropped with a marker.
static constexpr int kHeldBlockMs = 250;

// Wait until ready() or the lane died. False: held by a command, and the wait is over.
template <class Ready>
static bool wait_lane_(GroupLane& lane, std::unique_lock<std::mutex>& lk, Ready ready) {
    while (!ready() && !lane.stopped) {
        if (!lane.parked) {
            lane.cv_not_full.wait(lk, [&] { return ready() || lane.stopped || lane.parked; });
        } else if (!lane.cv_not_full.wait_for(lk, std::chrono::milliseconds(kHeldBlockMs),
                                              [&] { return ready() || lane.stopped || !lane.parked; })) {
            return false;
        }
    }
    return true;
}

// Enqueue into ONE lane (legacy group lane or a P2b-2 workflow lane). Owns `ev`:
// queued, or released on every drop/stop exit. Drops are counted on THIS lane and
// their marker carries THIS lane's workflow. Returns the emit_pack status: XI_EMIT_OK
// (queued) or why the frame was dropped.
static int enqueue_into_lane_(const std::shared_ptr<GroupLane>& lane, xi::TriggerEvent ev) {
    TriggerEventReleaser guard(ev);
    // depth 0 is now permitted (RENDEZVOUS lane — see the depth==0 branch below);
    // only genuinely-negative values clamp to the depth=0 floor. The parser
    // guarantees a depth==0 lane also has overflow=="block" (it warns + clamps to 1
    // otherwise), so the depth==0 branch's "never reach the front()-on-empty drop
    // path" invariant holds by construction.
    int depth = lane->cfg.queue_depth < 0 ? 0 : lane->cfg.queue_depth;
    const std::string& ov = lane->cfg.overflow;
    std::unique_lock<std::mutex> lk(lane->mu);
    // lane->stopped is the only state check (lane-ABA guard): a producer that resolved
    // THIS lane before a stop must not deposit into a dead, worker-less lane.
    if (lane->stopped) return drop_dead_lane_(*lane, lk, ev, guard);
    bool held_drop = false;   // a "block" wait ended by a command's hold
    auto drop_new = [&](const char* policy, const char* why) -> int {
        ++lane->dropped; ++g_eng.dropped_lifetime;
        int64_t aid = ++g_eng.run_id;   // arrival slot of the dropped (new) frame
        uint64_t wc = lane->dropped.load();   // throttle reads the per-lane total (under lock)
        const uint64_t dgen = lane->wf->gen.load(std::memory_order_relaxed);   // #8: decided now
        lk.unlock();
        guard.dismiss();   // account_dropped_frame_ releases the dropped (new) ev
        // Out-of-band NA marker (not gated — gating would stall the source); the
        // run_id lets a consumer order it against this lane's run results.
        account_dropped_frame_(ev, wc, aid, policy, why, lane->wf, dgen);
        return held_drop ? XI_EMIT_HELD : XI_EMIT_QUEUE_FULL;
    };
    // A run that emits into its OWN lane (its script called a source's pack door) must not
    // wait for a slot that only its own end frees: its frame is queued when there is room
    // and dropped with a marker when there is not, also in a "block" lane. Looked up only
    // where an emitter would wait.
    const auto own_full = [&] {
        return drop_new("block", "dropped: queue full, and the run that emitted the frame is on this lane");
    };
    // ---- queue_depth:0 RENDEZVOUS (synchronous handoff; opt-in) ----------------
    // DANGER — like overflow:block, rendezvous is ONLY safe for a back-pressure-
    // TOLERANT source on a DEDICATED thread it can freely stall, and NEVER for a
    // real-time CAMERA-CALLBACK thread (parking it stalls acquisition). Config-side
    // responsibility. Nor may the runs of two such lanes feed each other: only a lane's
    // own runs are recognized. A stop always breaks the park (and a lifecycle hold
    // bounds it, wait_lane_) so it degrades to a drop rather than hanging teardown.
    if (depth == 0) {
        // Strict 1-wide handoff. Only ONE event can be in q at a time (each producer
        // waits for empty before depositing), so taken_count can't mis-attribute
        // another producer's take. Parser guarantees ov=="block" here, so this
        // returns before any drop_oldest front()-on-empty path could run.
        const bool own = runs_on_(*lane);
        if (own && !lane->q.empty()) return own_full();
        // 1) Wait for the handoff slot to be free.
        if (!wait_lane_(*lane, lk, [&] { return lane->q.empty(); })) {
            held_drop = true;
            return drop_new("block", "dropped: queue full while a command holds dispatch");
        }
        if (lane->stopped) return drop_dead_lane_(*lane, lk, ev, guard);
        // 2) Snapshot the take-generation UNDER lk, then deposit.
        uint64_t t0 = lane->taken_count;
        push_locked_(*lane, std::move(ev)); guard.dismiss();   // ownership → queue
        lane->cv.notify_one();                               // wake a worker to take it
        if (own) return XI_EMIT_OK;                          // runs after the run that made it
        // 3) Block until OUR event is TAKEN (taken_count advanced), a stop (it drains
        //    and marks the event) or a hold (the event stays queued and runs after it).
        lane->cv_not_full.wait(lk, [&] {
            return lane->taken_count != t0 || lane->stopped || lane->parked;
        });
        return XI_EMIT_OK;   // handed off (or stop-woken after deposit — teardown drains q)
    }
    // ---- overflow:"block" back-pressure (opt-in; default stays drop_oldest) -----
    // DANGER — block is ONLY safe for a back-pressure-TOLERANT source that emits on
    // a DEDICATED thread it can freely stall (a file/disk batch reader, a dedicated
    // timer/emit thread). NEVER point a block lane at a real-time CAMERA-CALLBACK
    // thread (parking it stalls acquisition / makes the driver drop at the hardware
    // instead — worse than a clean drop here), and never let the runs of two block
    // lanes feed each other.
    // Enforcing that is a CONFIG-side responsibility (see the parser/model doc). A stop always
    // breaks any such park (and a lifecycle hold bounds it) so it degrades to a
    // drop rather than hanging teardown — but a mis-pointed block lane will stall its
    // producer for the whole run.
    if ((int)lane->q.size() >= depth && ov == "block") {
        if (runs_on_(*lane)) return own_full();
        // Park until a slot frees OR the lane stops. INTERRUPTIBLE by design: a stop
        // wakes us via cv_not_full and we DEGRADE TO DROP rather than hang. The wait
        // releases lane->mu so the worker can drain and free a slot.
        if (!wait_lane_(*lane, lk, [&] { return (int)lane->q.size() < depth; })) {
            held_drop = true;
            return drop_new("block", "dropped: queue full while a command holds dispatch");
        }
        if (lane->stopped) return drop_dead_lane_(*lane, lk, ev, guard);
        // Fall through: a slot is now free AND we still hold lk, so no other producer
        // can steal it before our push below (cv.wait returned with lane->mu HELD).
    }
    if ((int)lane->q.size() < depth) {
        push_locked_(*lane, std::move(ev)); guard.dismiss();   // ownership → queue
        lane->cv.notify_one(); return XI_EMIT_OK;
    }
    if (ov == "drop_newest") return drop_new("drop_newest", "dropped: queue full (drop_newest)");
    auto& front = lane->q.front();   // drop_oldest (the default + fallback)
    int64_t dropped_aid = front.arrival_id;   // the dropped (oldest) frame's slot
    std::string ds = front.leader_source, dg = front.group;   // the dropped (oldest) event
    std::string dt = trigger_id_hex(front.id);                // its trigger id (additive)
    const auto origin = trigger_origin(front);
    const auto manual = front.manual;
    release_trigger_event_(front);   // the evicted front (a different event, in-queue)
    lane->q.pop_front(); push_locked_(*lane, std::move(ev)); guard.dismiss();   // ev → queue
    lane->cv.notify_one(); ++lane->dropped; ++g_eng.dropped_lifetime;   // P1-8
    warn_frame_drop_(lane->dropped.load(), dg, "drop_oldest", lane->wf);
    const uint64_t dgen = lane->wf->gen.load(std::memory_order_relaxed);   // #8: decided now
    lk.unlock();
    if (manual) manual->wait_replied();   // a cmd:run hears its run_id first
    if (auto* srv = g_eng.srv_for_bp.load(std::memory_order_acquire))
        emit_run_result(*srv, XI_SYS_DROPPED, "dropped: queue full (drop_oldest)", dropped_aid, -1, ds, dg,
                        dt, "dropped", "queue_full", 0, origin,
                        lane->wf, dgen);   // P2b-1/2: drops carry the lane's workflow + wf_seq + the decided wf_gen
    return XI_EMIT_OK;   // the new frame is queued; the OLDER one was dropped (its own run_result)
}

// Drop a frame that was already queued in (or taken from) the lane, with its marker. A timer
// tick carries nothing and is just discarded; a cmd:run was acked and is marked.
static void drop_admitted_(GroupLane& lane, xi::TriggerEvent& ev, const char* policy, const char* reason_code,
                           const char* msg) {
    if (!(ev.is_real() || ev.id.hi || ev.id.lo || ev.manual)) return;
    if (ev.manual) ev.manual->wait_replied();
    const uint64_t wc = ++lane.dropped;
    ++g_eng.dropped_lifetime;
    const int64_t aid = ev.arrival_id;
    account_dropped_frame_(ev, wc, aid, policy, msg, lane.wf,
                           lane.wf->gen.load(std::memory_order_relaxed), reason_code);
}

static int route_(xi::TriggerEvent& ev, const RoutingSnap& rs, const std::string& key,
                  bool count_unrouted);

static void report_undeclared_() {
    auto rs = g_eng.routing.load();
    if (rs && rs->wf_mode)
        for (auto& n : rs->undeclared)
            std::fprintf(stderr, "[xinsp2] WARN workflows: '%s' is subscribed but the active script "
                         "does not declare it — its subscriptions are not routed (unrouted)\n", n.c_str());
}

static std::vector<std::shared_ptr<GroupLane>> lanes_now_() {
    std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
    return g_eng.lanes;
}
bool dispatch_is_up_() {
    std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
    return g_eng.lanes_spawned;
}

// The lane set of the open project for the active script. `have`: the lanes a lifecycle
// hold kept (emitters may hold them, their queues hold frames) — reused, bound to the
// script's declarations again. `gone`: kept lanes whose workflow it no longer declares.
// `run_only`: `main` is in no subscription; its lane exists only for cmd:run.
static std::vector<std::shared_ptr<GroupLane>> bind_lanes_(const std::vector<std::shared_ptr<GroupLane>>& have,
                                                           std::vector<std::shared_ptr<GroupLane>>& gone,
                                                           bool& run_only) {
    // Dispatch is quiesced across every script swap, so a lane's decl is exactly the
    // generation its runs see.
    bool main_declared = false;
    const auto decls = wf_bind_decls_(&main_declared);
    const auto& pj = g_eng.plugin_mgr().project();
    std::vector<std::shared_ptr<GroupLane>> live;
    auto lane_of = [&](const std::string& wf, const xi::ProjectInfo::DispatchGroup& cfg) {
        std::shared_ptr<GroupLane> lane;
        for (auto& l : have) if (l->wf->name == wf) lane = l;
        if (!lane) {
            lane = std::make_shared<GroupLane>();
            lane->cfg = cfg;
            lane->wf  = xi::wf::Registry::instance().get(wf);
        }
        live.push_back(lane);
        return lane;
    };
    // No explicit group: one default lane from the project's parallelism settings. name
    // "" matches an untagged event's empty group and the timer tick's default_group.
    xi::ProjectInfo::DispatchGroup def;
    def.max_parallel = pj.dispatch_threads < 1 ? 1 : pj.dispatch_threads;
    def.queue_depth  = pj.queue_depth;
    def.overflow     = pj.overflow;
    def.result_order = pj.result_order;
    run_only = false;
    if (pj.has_workflows) {
        // P2b-2: ONE lane per listed workflow the active script DECLARES (its own queue /
        // overflow / workers). An undeclared one gets no lane and is not routed
        // (publish_routing_ lists it). Source groups are not used in this mode.
        bool main_listed = false;
        for (auto& wc : pj.workflows) {
            auto di = decls.find(wc.name);
            if (di == decls.end() && !(wc.name == "main" && main_declared)) continue;
            main_listed = main_listed || wc.name == "main";
            lane_of(wc.name, wc.lane)->decl = di != decls.end() ? di->second : nullptr;   // no worker reads it now
        }
        if (main_declared && !main_listed) { lane_of("main", def); run_only = true; }
        for (auto& l : have)
            if (std::find(live.begin(), live.end(), l) == live.end()) gone.push_back(l);
    } else if (!have.empty()) {
        live = have;   // groups are load-only
    } else {
        for (auto& gc : pj.groups) {
            auto lane = std::make_shared<GroupLane>(); lane->cfg = gc; lane->wf = wf_main_rt_();
            live.push_back(std::move(lane));
        }
        if (live.empty()) {
            auto lane = std::make_shared<GroupLane>(); lane->cfg = def; lane->wf = wf_main_rt_();
            live.push_back(std::move(lane));
        }
    }
    return live;
}

// The lane has no worker and no run when this is called. Workers hold a ref: the lane
// outlives them.
static void start_lane_workers_(xi::ws::Server* srv_ptr, const std::shared_ptr<GroupLane>& lane) {
    lane->quit.store(false);
    int n = lane->cfg.max_parallel < 1 ? 1 : lane->cfg.max_parallel;
    // RB2 (doc 25): a queue_depth:0 (rendezvous) lane is STRICT SERIAL by
    // definition — the producer releases at TAKE time, so >1 idle worker would
    // pop-and-run inspections CONCURRENTLY, breaking the advertised 1-in-flight
    // guarantee (and racing a non-reentrant script the user picked depth-0 to
    // serialize). Force a single worker so the guarantee is REAL. (This clamps the
    // WORKER COUNT at spawn, not the config value — max_parallel is left as-set;
    // multi-threaded admission is the plugin-semaphore path over a normal lane,
    // NOT a core depth-0 lane. See doc 24 §4 / qa_semaphore_queue.)
    if (lane->cfg.queue_depth == 0) n = 1;
    // Arrival-ordered emission only when asked AND there's real concurrency
    // (n==1 is already in order). Reset the per-lane cursors per (re)start.
    lane->ordered = (lane->cfg.result_order == "arrival") && n > 1;
    lane->seq_next.store(0);
    lane->next_allowed_us.store(0);
    { std::lock_guard<std::mutex> lk(lane->gate.mu); lane->gate.next = 0; }
    for (int i = 0; i < n; ++i) {
        lane->workers.emplace_back([srv_ptr, lane, wi = i] {
            reserve_fault_stack();
            xi::install_seh_translator();
            set_os_thread_priority_(lane->cfg.thread_priority);
            // CPU affinity (empty = unbound). One mask → all workers share it;
            // N masks → worker wi uses set[wi % N]. Each mask may be multi-core.
            const auto& aff = lane->cfg.cpu_affinity;
            if (!aff.empty())
                set_os_thread_affinity_(aff.size() == 1 ? aff[0] : aff[(size_t)wi % aff.size()]);
            while (!lane->quit.load(std::memory_order_relaxed)) {
                xi::TriggerEvent ev; bool have = false; int64_t rid = 0; int64_t eseq = -1;
                {
                    std::unique_lock<std::mutex> lk(lane->mu);
                    lane->cv.wait(lk, [lane] { return (!lane->q.empty() && !lane->held) || lane->quit.load(std::memory_order_relaxed); });
                    if (lane->quit.load(std::memory_order_relaxed)) break;
                    if (!lane->q.empty()) {
                        ev = std::move(lane->q.front()); lane->q.pop_front(); have = true;
                        lane->running.fetch_add(1);
                        // depth=0 rendezvous: advance the take-generation UNDER lk
                        // (paired with a depth=0 producer's under-lk snapshot) so a
                        // producer parked in the rendezvous learns ITS event was taken.
                        // The outside-lock cv_not_full.notify_all() below wakes it.
                        ++lane->taken_count;
                        // run_id was claimed at ENQUEUE (push == FIFO order) so kept
                        // and dropped frames share one arrival sequence; read it back
                        // (fallback if unset). The emit seq (gate ordering) is still
                        // claimed here (ordered mode) — drops leave no gate gap.
                        rid = ev.arrival_id ? ev.arrival_id : ++g_eng.run_id;
                        if (lane->ordered) eseq = lane->seq_next.fetch_add(1);
                    }
                }
                // Two cvs, split by role: WORKERS wait on lane->cv (notify_one —
                // one freed slot wakes one worker), PRODUCERS (overflow:block AND
                // depth-0 rendezvous) park on lane->cv_not_full. A pop frees a slot,
                // so wake a worker (cv) and the producers (cv_not_full).
                // RB1 (doc 25): cv_not_full must be notify_ALL, not notify_one — the
                // depth-0 producer does TWO distinct waits on this cv (slot-free, then
                // its-event-taken). With ≥2 producers on one depth-0 lane a single
                // notify could wake a slot-free waiter instead of the taken-waiter
                // whose event this pop just consumed, stranding that producer until
                // stop. notify_all + the under-lock predicate re-check (harmless
                // thundering-herd at lane-drain rate) closes the lost-wakeup.
                lane->cv.notify_one();
                lane->cv_not_full.notify_all();
                if (!have) continue;
                // Rate limit: CAS-claim a dispatch slot ≥ min_interval after the
                // lane's previous one, then sleep to it. Surplus events meanwhile
                // pile in the queue and coalesce via drop_oldest (latest wins). A hold
                // waits for this run: it does not sleep out the interval.
                if (lane->cfg.min_interval_ms > 0) {
                    // steady clock: a wall-clock (NTP/DST) jump must not stall
                    // the lane for the duration of the jump. next_allowed_us
                    // holds steady-us (reset to 0 at lane start).
                    int64_t iv = (int64_t)lane->cfg.min_interval_ms * 1000;
                    int64_t now = xi::mono_us(), prev = lane->next_allowed_us.load(std::memory_order_relaxed), slot;
                    do { slot = prev > now ? prev : now; }
                    while (!lane->next_allowed_us.compare_exchange_weak(prev, slot + iv, std::memory_order_acq_rel));
                    for (int64_t w = slot - xi::mono_us(); w > 0 && !lane->quit.load(std::memory_order_relaxed) && !lane->held.load(std::memory_order_relaxed); w = slot - xi::mono_us())
                        xi::precise_sleep(std::chrono::microseconds(w > 20000 ? 20000 : w));
                }
                // A commit failed half way while this frame was queued or taken (the lanes stay
                // up when some other run is stuck): it must not run on the half-applied group.
                // The fault is set before any lane is let go.
                if (dispatch_hold_()) {   // or the licence was refused
                    { EmitTurn turn(&lane->gate, eseq); }   // the others keep their order
                    const HoldText t = hold_text_();
                    drop_admitted_(*lane, ev, t.reason_code, t.reason_code, t.msg);
                    lane->running.fetch_sub(1);
                    continue;
                }
                if (ev.manual) ev.manual->wait_replied();
                ev.dequeued_at_us = xi::wall_us();
                if (ev.manual) build_manual_pack_(ev, rid);
                const int64_t frame_seq = ev.manual ? 1 : rid;
                const std::string frame_path = ev.manual ? ev.manual->frame_path : std::string();
                // THE CUT: "is this a real trigger?" is now keyed on pack payload
                // presence (the Record-era ev.images emptiness check is gone). Use the
                // trigger_bus owner's helper TriggerEvent::is_real() (== pack != XI_PACK_NULL).
                if (ev.is_real() || ev.id.hi || ev.id.lo) {
                    CurrentTriggerScope trig(ev);   // clears g_current_trigger + releases ev on scope exit
                    run_one_inspection(*srv_ptr, frame_seq, rid, frame_path, eseq, &lane->gate, lane->wf, &lane->decl);
                } else {
                    run_one_inspection(*srv_ptr, frame_seq, rid, frame_path, eseq, &lane->gate, lane->wf, &lane->decl);
                }
                lane->running.fetch_sub(1);
            }
        });
    }
}

// Timer ticks: the generic source `$timer` (P2b-2), only when configured. Legacy (no
// workflows block): the default group's lane. With a workflows block: every workflow
// subscribing `$timer` (none = ticks are discarded). No ticks are made during a hold.
static void start_timer_() {
    { std::lock_guard<std::mutex> lk(g_eng.timer_mu); g_eng.timer_run = true; }
    g_eng.timer_thread = std::thread([] {
        static const std::string kTimer = kTimerSource;
        static const std::string kNone;
        std::unique_lock<std::mutex> lk(g_eng.timer_mu);
        std::chrono::steady_clock::time_point next{};   // of the next tick
        int paced = 0;                                  // the interval `next` belongs to
        while (g_eng.timer_run) {
            const int iv = g_eng.timer_interval_ms.load();
            auto woken = [&] { return !g_eng.timer_run || g_eng.timer_interval_ms.load() != iv; };
            if (iv <= 0) { paced = 0; g_eng.timer_cv.wait(lk, woken); continue; }
            // Paced by a deadline, so a late wake-up does not slow the rate down. Ticks
            // missed while route_() waited (a full "block" lane) are not made up for.
            const auto now = std::chrono::steady_clock::now();
            const std::chrono::milliseconds every(iv);
            next = std::exchange(paced, iv) == iv ? std::max(next + every, now) : now + every;
            if (g_eng.timer_cv.precise_wait_until(lk, next, woken)) continue;
            lk.unlock();
            if (auto rs = g_eng.routing.load()) {
                xi::TriggerEvent tick;
                route_(tick, *rs, rs->wf_mode ? kTimer : kNone, /*count_unrouted=*/false);
            }
            lk.lock();
        }
    });
}
static void stop_timer_() {
    { std::lock_guard<std::mutex> lk(g_eng.timer_mu); g_eng.timer_run = false; }
    g_eng.timer_cv.notify_all();
    if (g_eng.timer_thread.joinable()) g_eng.timer_thread.join();
}
void set_timer_interval_(int ms) {
    { std::lock_guard<std::mutex> lk(g_eng.timer_mu); g_eng.timer_interval_ms.store(ms); }
    g_eng.timer_cv.notify_all();
}

// End the workers of `lanes` after the runs they are in. Every frame a worker has taken
// is run to its end, so in an ordered lane each turn comes and no result is cut off.
static void join_workers_(const std::vector<std::shared_ptr<GroupLane>>& lanes, bool dead) {
    for (auto& lp : lanes) {
        std::lock_guard<std::mutex> lk(lp->mu);
        (dead ? lp->stopped : lp->parked) = true;
        lp->quit.store(true);
        lp->cv.notify_all();
        lp->cv_not_full.notify_all();
    }
    for (auto& lp : lanes) {
        for (auto& t : lp->workers) if (t.joinable()) t.join();
        lp->workers.clear();
    }
}

// Hold every lane and wait until no run is left. Frames keep queueing; a producer that
// waits for a slot is let go after kHeldBlockMs (wait_lane_). false: none of the `stuck`
// runs finished for 50 s; the lanes stay held.
static bool drain_lanes_(int& stuck) {
    const auto lanes = lanes_now_();
    for (auto& l : lanes) {
        { std::lock_guard<std::mutex> lk(l->mu); l->held = l->parked = true; }
        l->cv_not_full.notify_all();
    }
    stop_timer_();   // after the hold: a tick may wait in a full "block" lane
    int seen = INT_MAX;
    for (int64_t deadline = 0;;) {
        stuck = 0;
        for (auto& l : lanes) stuck += (int)l->running.load();
        if (stuck == 0) return true;
        if (stuck < seen) { seen = stuck; deadline = xi::mono_ms() + 50000; }
        if (xi::mono_ms() >= deadline) return false;
        xi::precise_sleep(std::chrono::milliseconds(1));
    }
}
static void unhold_lanes_(const std::vector<std::shared_ptr<GroupLane>>& lanes) {
    for (auto& l : lanes) {
        { std::lock_guard<std::mutex> lk(l->mu); l->held = l->parked = false; }
        l->cv.notify_all();
        l->cv_not_full.notify_all();
    }
}

// Drop what a dead lane still holds, oldest first, each frame with its marker.
static void drop_lane_queue_(GroupLane& lane, const char* reason_code, const char* msg) {
    std::deque<xi::TriggerEvent> q;
    { std::lock_guard<std::mutex> lk(lane.mu); q.swap(lane.q); }
    for (auto& ev : q) drop_admitted_(lane, ev, "stopped", reason_code, msg);
}

void dispatch_held_(const char* reason) {
    // Nothing is queued unless a stuck run kept the lanes up.
    const HoldText t = hold_text_();
    for (auto& l : lanes_now_()) drop_lane_queue_(*l, t.reason_code, t.msg);
    xi::health().set_state(xi::SysState::Draining);
    xi::health().set_state(xi::SysState::ProjectLoaded);
    journal_lifecycle_("dispatch_held", xi::Json::object().set("reason", reason).dump());
    wf_reconcile_async_();
}

void dispatch_up_(xi::ws::Server* srv) {
    config_fault_settle_();
    const bool was_up = dispatch_is_up_();
    if (dispatch_hold_() || !g_eng.script().ok()) {
        if (was_up && dispatch_hold_()) stop_dispatch_pool_(hold_text_().reason_code, hold_text_().msg);
        else if (was_up) stop_dispatch_pool_("dispatch_stopped", "dropped: no script is loaded");
        else publish_routing_();
        return;
    }
    std::vector<std::shared_ptr<GroupLane>> gone;
    bool run_only = false;
    auto live = bind_lanes_(lanes_now_(), gone, run_only);
    {
        std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
        g_eng.lanes = live;
        // F4: routing resolves against a name that exists in this lane set.
        g_eng.default_group_snapshot = g_eng.plugin_mgr().project().default_group;
        g_eng.lanes_spawned = true;
    }
    {
        // P2b-2: `state: running` = this workflow's own lane is active. A lane that only
        // cmd:run feeds does not make `main` a running workflow.
        std::vector<std::string> names;
        for (auto& l : live) if (!run_only || l->wf != wf_main_rt_()) names.push_back(l->wf->name);
        wf_set_lanes_(names);
    }
    if (!was_up) {
        std::fprintf(stderr, "[xinsp2] dispatch up (%s): %zu lane(s)\n",
                     g_eng.plugin_mgr().project().has_workflows ? "workflows" : "grouped", live.size());
        int total = 0;
        for (auto& l : live) total += l->cfg.max_parallel < 1 ? 1 : l->cfg.max_parallel;
        warn_oversubscribe_(total);
    }
    for (auto& l : live) start_lane_workers_(srv, l);
    publish_routing_();   // one atomic swap: from here emitters reach these lanes
    unhold_lanes_(live);
    if (!gone.empty()) {
        join_workers_(gone, /*dead=*/true);
        for (auto& l : gone)
            drop_lane_queue_(*l, "workflow_not_declared", "dropped: the new script does not declare this workflow");
    }
    report_undeclared_();
    start_timer_();
    const auto st = xi::health().state();
    if (st == xi::SysState::Boot || st == xi::SysState::ProjectLoaded || st == xi::SysState::Draining)
        xi::health().set_state(xi::SysState::Running);
    if (!was_up) journal_lifecycle_("dispatch_up");
    wf_reconcile_async_();   // P2b-1 (#6): the workflows have their lanes again
}

// Lock / wait order (no cycle):
//   control thread: gate mutex -> workflow table (g_mu) -> registries; lane->mu alone.
//                   It WAITS (no lock held) only for the runs of HELD lanes.
//   a held run:     never waits at the gate; it may wait for its own async calls (a
//                   queued one runs on the waiter) and for a CallScope, whose holder
//                   is inside plugin code and so not at the gate.
//   a waiting run:  holds the gate mutex only inside the cv wait; no CallScope.
//   an untraced use: (a thread without a run) waits for the commit itself, never for a
//                   drain; the control thread waits for it only once the runs are done.
// A lock the script itself holds across a use() is the one edge the host cannot see:
// hold() gives up (NeedGlobal) when the drain stalls while some run waits.
static xi::CAbiInstanceAdapter* adapter_of_(const std::string& name) {
    return dynamic_cast<xi::CAbiInstanceAdapter*>(xi::InstanceRegistry::instance().find(name).get());
}

// Can something that is in no use-trace reach one of `targets`? A capability is called
// by whatever plugin wants it; an instance used outside a run may serve a run the trace
// does not name.
static bool reached_untraced_(const std::vector<std::string>& targets) {
    for (auto& t : targets)
        if (auto* a = adapter_of_(t); a && (a->untraced().ever.load() || xi::CapRegistry::instance().provides(a->owner_id())))
            return true;
    return false;
}

bool WorkflowBarrier::hold_untraced(const std::vector<std::string>& targets, std::string& err) {
    // A worker inside ANY plugin may call a capability: with a provider among the
    // targets, all instances are closed to it.
    std::vector<const xi::wf::UntracedUse*> uses;
    bool provider = false;
    for (auto& t : targets)
        if (auto* a = adapter_of_(t)) {
            uses.push_back(&a->untraced());
            provider = provider || xi::CapRegistry::instance().provides(a->owner_id());
        }
    if (provider) {
        uses.clear();
        for (auto& p : xi::InstanceRegistry::instance().list())
            if (auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(p.get())) uses.push_back(&a->untraced());
    }
    untraced_ = true;
    if (xi::wf::CommitGate::instance().close_untraced(std::move(uses), std::chrono::seconds(50))) return true;
    err = "a script thread outside any run is stuck inside an instance; nothing was committed";
    release();
    return false;
}

WorkflowBarrier::Hold WorkflowBarrier::hold(std::vector<std::string>& targets, const std::string& also,
                                            bool from_trace, std::string& err) {
    constexpr int64_t kStalledMs = 2000;
    auto& gate = xi::wf::CommitGate::instance();
    std::vector<std::shared_ptr<GroupLane>> all;
    { std::lock_guard<std::mutex> lk(g_eng.lanes_mu); all = g_eng.lanes; }
    active_ = true;
    auto give_up = [&](Hold h) {
        if (h == Hold::Failed && err.empty()) err = "the affected workflows did not finish their runs in time; nothing was committed";
        release();
        return h;
    };
    const int64_t deadline = xi::mono_ms() + 50000;   // like drain_lanes_
    err.clear();
    for (;;) {
        if (reached_untraced_(targets)) return give_up(Hold::NeedGlobal);
        std::vector<uint32_t> idx;
        for (auto& t : targets)
            if (auto* a = adapter_of_(t)) idx.push_back(a->trace_idx());
        // Close the gate and find the workflows to hold in ONE step: a first use is
        // either in the traces read here, or waits until release().
        std::set<std::string> touched;
        const bool grew = gate.close(std::move(idx), [&] {
            touched = wf_touching_(targets, also);
            std::vector<const xi::wf::WorkflowRt*> v;
            for (auto& n : touched) v.push_back(xi::wf::Registry::instance().get(n));
            return v;
        });
        if (grew) {
            for (auto& l : all) {
                if (!touched.count(l->wf->name) || std::find(lanes_.begin(), lanes_.end(), l) != lanes_.end()) continue;
                { std::lock_guard<std::mutex> lk(l->mu); l->held = true; }
                lanes_.push_back(l);
                names_.insert(l->wf->name);
            }
            wf_set_switching_(names_);
        }
        int64_t stalled = 0;   // since when a run waits at the gate while this drain does
        for (auto& l : lanes_)
            while (l->running.load() != 0) {
                const int64_t now = xi::mono_ms();
                if (now > deadline) return give_up(Hold::Failed);
                if (gate.parked() == 0) stalled = 0;
                else if (stalled == 0) stalled = now;
                else if (now - stalled > kStalledMs) return give_up(Hold::NeedGlobal);
                xi::precise_sleep(std::chrono::milliseconds(1));
            }
        // The drained runs may have used more instances (from_trace), and a trace
        // that grew before the gate closed may touch more: until nothing changes. A
        // trace that overflowed meanwhile no longer names what they used: no commit.
        std::vector<std::string> now_targets;
        if (!from_trace) now_targets = targets;
        else if (!wf_trace_instances_(also, now_targets, err)) return give_up(Hold::Failed);
        if (!grew && now_targets == targets) break;
        targets = std::move(now_targets);
    }
    if (!hold_untraced(targets, err)) return Hold::Failed;
    // A first untraced use may have come in while the runs were drained.
    if (reached_untraced_(targets)) return give_up(Hold::NeedGlobal);
    return Hold::Ok;
}

void WorkflowBarrier::refuse() {
    if (untraced_) xi::wf::CommitGate::instance().refuse_untraced();
    if (active_) xi::wf::CommitGate::instance().refuse();
}

void WorkflowBarrier::release() {
    if (untraced_) xi::wf::CommitGate::instance().open_untraced();
    untraced_ = false;
    if (!active_) return;
    active_ = false;
    xi::wf::CommitGate::instance().release();   // waiting runs go on: with the new defs after a commit
    for (auto& l : lanes_) {
        { std::lock_guard<std::mutex> lk(l->mu); l->held = false; }
        l->cv.notify_all();
    }
    lanes_.clear();
    wf_set_switching_({});
}

void stop_dispatch_pool_(const char* reason_code, const char* msg) {
    stop_timer_();
    const auto lanes = lanes_now_();
    join_workers_(lanes, /*dead=*/true);
    // No run is live: release what is queued before the lanes (and later the DLLs) go.
    for (auto& lp : lanes) drop_lane_queue_(*lp, reason_code, msg);
    {
        std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
        g_eng.lanes.clear();
        g_eng.lanes_spawned = false;
    }
    publish_routing_();                // drops the snapshot's lane refs
    wf_set_lanes_({});                 // no lane is active: no workflow is `running`
    if (!lanes.empty()) std::fprintf(stderr, "[xinsp2] dispatch down: %s\n", reason_code);
}

// ---- partial commit ------------------------------------------------------------
// Read per frame, so one word says whether anything holds dispatch.
constexpr unsigned kHoldFault = 1, kHoldLicense = 2;
static std::atomic<unsigned> g_hold{0};
static void hold_set_(unsigned bit, bool on) {
    if (on) g_hold.fetch_or(bit, std::memory_order_acq_rel);
    else    g_hold.fetch_and(~bit, std::memory_order_acq_rel);
}
bool dispatch_hold_() { return g_hold.load(std::memory_order_acquire) != 0; }
bool license_hold_() { return (g_hold.load(std::memory_order_acquire) & kHoldLicense) != 0; }
void license_hold_set_(bool on) { hold_set_(kHoldLicense, on); }
static ConfigFault           g_fault;   // control thread only

bool config_fault_() { return (g_hold.load(std::memory_order_acquire) & kHoldFault) != 0; }
void config_fault_put_(const ConfigFault& f) {
    g_fault = f;
    hold_set_(kHoldFault, !g_fault.groups.empty());
}
ConfigFault config_fault_get_() { return g_fault; }
static void pin_group_(FaultGroup& g) {
    xi::assets::Hold hold;
    for (auto& [n, t] : g.targets)
        for (auto* d : {&t.before, &t.want})
            if (*d) for (auto& r : xi::assets::refs_of(**d)) hold.push_back(xi::assets::store().pin(r.sha256));
    if (!hold.empty()) g.assets = std::make_shared<const xi::assets::Hold>(std::move(hold));
}
void config_fault_add_(FaultGroup g) { config_fault_covered_({}, std::move(g)); }
void config_fault_clear_() { config_fault_put_({}); }
void config_fault_project_gone_() {
    config_fault_clear_();
    publish_routing_();   // the next project's early frames are not ready, not held
}
void config_fault_touch_(const std::string& instance) {
    if (config_fault_()) g_fault.touched.insert(instance);
}
// One update: groups the proved `targets` cover end, `add` (a new partial failure) starts,
// and the hold bit is written once — it never drops for a moment between the two.
void config_fault_covered_(const std::set<std::string>& targets, std::optional<FaultGroup> add) {
    // The new state is built first (pinning may throw) and published in one step: a
    // throw leaves the old groups and the hold as they were.
    auto gs = g_fault.groups;
    const size_t n = gs.size();
    gs.erase(std::remove_if(gs.begin(), gs.end(), [&](const FaultGroup& g) {
        return !g.targets.empty() &&
               std::all_of(g.targets.begin(), g.targets.end(), [&](auto& t) { return targets.count(t.first) != 0; });
    }), gs.end());
    const bool ended = gs.size() != n && gs.empty() && !add;
    if (add) { pin_group_(*add); gs.push_back(std::move(*add)); }
    if (ended) g_fault = {};
    else g_fault.groups = std::move(gs);
    hold_set_(kHoldFault, !g_fault.groups.empty());
    if (!ended) return;
    set_status_internal("@commit", "ok");
    std::fprintf(stderr, "[xinsp2] the partly committed group was configured again as a whole\n");
}

LiveDef live_def_(const std::string& name) {
    if (auto inst = xi::InstanceRegistry::instance().find(name)) {
        auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        std::optional<std::string> def;
        const auto r = guarded_plugin_call(name.c_str(), a, inst->plugin_name(), "get_def()", /*gate_quarantined=*/false,
                                           [&] { def = a ? a->read_def() : std::optional<std::string>(inst->get_def()); });
        return {r.ok() ? def : std::nullopt, false};
    }
    const std::string kParam = "$param:";
    const bool script = [] { std::lock_guard<std::mutex> lk(g_eng.script_mu); return g_eng.script().ok(); }();
    if (name.rfind(kParam, 0) == 0) {
        auto v = param_value_(name.substr(kParam.size()));
        return {v ? std::optional<std::string>("{\"value\":" + *v + "}") : std::nullopt, script && !v};
    }
    if (auto d = snapshot_def_(name)) return {d, false};
    const auto names = script_instances_();
    return {std::nullopt, script && std::find(names.begin(), names.end(), name) == names.end()};
}
void config_fault_settle_() {
    using State = FaultGroup::State;
    const auto touched = std::move(g_fault.touched);
    g_fault.touched.clear();
    if (touched.empty() || !config_fault_()) return;
    auto is_before = [](const std::string& n, const FaultGroup::Target& t) {
        const auto d = live_def_(n).def;
        return d && t.before && same_def_(*d, *t.before);
    };
    auto consistent = [&](FaultGroup& g) {
        bool hit = false;
        for (auto it = g.targets.begin(); it != g.targets.end();) {
            auto& [n, t] = *it;
            if (!touched.count(n)) { ++it; continue; }
            hit = true;
            const LiveDef d = live_def_(n);
            if (d.gone) { it = g.targets.erase(it); continue; }   // removed
            // Not readable proves nothing. Nor does "it is not the old def any more": another
            // edit of the target leaves it as half applied as it was.
            t.state = !d.def                                                  ? State::Unknown
                      : t.before && same_def_(*d.def, *t.before)              ? State::Old
                      : (t.after && same_def_(*d.def, *t.after)) ||
                        (t.want && def_took_(*t.want, t.before, *d.def))      ? State::New
                                                                              : State::Unknown;
            ++it;
        }
        if (!hit) return false;
        bool any_new = false, any_unknown = false, any_old = false;
        for (auto& [n, t] : g.targets) (t.state == State::New ? any_new : t.state == State::Old ? any_old : any_unknown) = true;
        if (any_new) return !any_old && !any_unknown;
        // All others are back: the one whose commit failed must really have its old def.
        for (auto& [n, t] : g.targets) if (t.state == State::Unknown && !is_before(n, t)) return false;
        return true;
    };
    auto& gs = g_fault.groups;
    const size_t n = gs.size();
    gs.erase(std::remove_if(gs.begin(), gs.end(), consistent), gs.end());
    if (gs.size() == n || !gs.empty()) return;
    config_fault_clear_();
    set_status_internal("@commit", "ok");
    std::fprintf(stderr, "[xinsp2] the partly committed group is consistent again\n");
}
void config_fault_renamed_(const std::string& from, const std::string& to) {
    for (auto& g : g_fault.groups)
        if (auto h = g.targets.extract(from)) { h.key() = to; g.targets.insert(std::move(h)); }
}
std::string config_fault_text_() {
    std::set<std::string> names;
    for (auto& g : g_fault.groups) for (auto& [n, t] : g.targets) names.insert(n);
    std::string s;
    for (auto& n : names) s += (s.empty() ? "" : ", ") + n;
    return s;
}

// SINGLE SOURCE OF TRUTH for process-exit teardown. Called from BOTH the
// cmd:shutdown handler and the main() epilogue (which covers exits that didn't go
// through cmd:shutdown). Previously this sequence was hand-copied in both places
// and had drifted — the epilogue copy was missing reset() and never stopped the
// dispatch pool — which is exactly the class of teardown bug the audit rounds
// kept hitting. Run it once, in this fixed order:
//   1. end the runs and the dispatch pool, so no inspect emits after this point,
//   2. release what is queued (the bus sink stays, and counts, until the sources are gone),
//   3. unload the script under its lock (its module deleter runs while the
//      ImagePool is still alive),
//   4. drop the srv pointer LAST (after every emitter is quiesced).
// Idempotent: safe to call twice (the shutdown handler runs it, then the epilogue
// runs it again as the loop unwinds).
void controlled_shutdown_teardown_() {
    g_eng.inflight.begin_shutdown();   // from here producers get no marker
    plugin_clients_halt_();   // nor does any plugin command run from here on
    // The sink stays until the last source is destroyed: what still comes is counted like any
    // other drop (by the dying lanes, then as not_ready). It touches host objects only.
    const uint64_t lost0 = g_eng.dropped_lifetime.load() + g_eng.not_ready_lifetime.load();
    int stuck = 0;
    const bool drained = drain_lanes_(stuck) && g_eng.inflight.drain();
    // T1: if the drain TIMES OUT (a wedged inspect — infinite loop / blocking plugin —
    // still in flight after the cap), we must NOT proceed into teardown: close_project
    // below FreeLibrary's the plugin DLLs and g_eng.srv_for_bp is nulled while that thread
    // is still inside run_one_inspection(*srv)/process_fn_ → UAF / access-violation.
    // With the watchdog DISABLED (default g_eng.watchdog_ms{0}) nothing else would have
    // killed the process, so this path is reachable. Do exactly what the watchdog's
    // HARD-trip does: log, flush, and std::_Exit(WATCHDOG_EXIT_CODE) — a crash-safe
    // hard exit (skips static dtors / atexit a wedged worker could deadlock) that the
    // FE supervisor respawns. A clean teardown here is unsafe precisely BECAUSE a
    // thread is wedged; the hard exit is the correct trade.
    if (!drained) {
        std::fprintf(stderr,
            "[xinsp2] shutdown drain TIMED OUT with %d wedged in-flight inspect(s) — "
            "hard-exiting instead of tearing down (would UAF: FreeLibrary + srv destroy "
            "under a live run); FE supervisor respawns (rc=0x%04X)\n",
            stuck, WATCHDOG_EXIT_CODE);
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire))
            emit_error_log(*s,
                "shutdown drain timed out with " + std::to_string(stuck) +
                " wedged in-flight inspect(s); backend hard-exiting for respawn");
        std::fflush(stderr);
        std::fflush(stdout);
        // H7: let an in-flight minidump on the wedged worker finish before we
        // hard-exit (bounded — the drain already timed out, don't stall forever).
        xi::crash::await_dump(10000);
        std::_Exit(WATCHDOG_EXIT_CODE);
    }
    stop_dispatch_pool_("dispatch_stopped", "dropped: shutdown");   // joins workers + drops what is queued
    wf_call_pool_().stop_threads();                       // P2b-3: no run is live, so no call is
    { std::lock_guard<std::mutex> lk(g_eng.script_mu); xi::script::unload_script(g_eng.script()); }
    // Close the open project (if any) NOW — while the ImagePool singleton is still
    // alive — so plugin instances are destroyed in the correct order (instances first,
    // THEN FreeLibrary) and their image-handle sweep runs against a live pool. The
    // normal exit paths (cmd:shutdown, g_eng.should_exit epilogue) otherwise never called
    // close_project, leaving ~PluginManager to do it at static destruction — after
    // FreeLibrary (destroy_fn into unmapped code) and after ImagePool was torn down
    // (release_all_for on a destroyed singleton). Idempotent: no-op if already closed.
    // QuiesceToken: NOT a missing-guard site — this function IS the quiesce
    // (clear_sink + drain + stop_dispatch_pool_ above are a terminal SUPERSET of
    // quiesce_dispatch_for_lifecycle_op_, with no resume by design). Assert that explicitly instead of
    // constructing a resume-shaped guard inside teardown.
    g_eng.plugin_mgr().close_project(xi::QuiesceToken::assert_no_dispatch());
    xi::TriggerBus::instance().clear_sink();   // every source is gone
    xi::TriggerBus::instance().reset();        // prune the per-source emit-time map (source names go out of scope here)
    journal_drop_packs_();   // the event window's attached packs (§4.2c)
    // Ownership check for tests and field logs: everything queued, in flight or
    // held by script/plugins is gone now, so both counts should read 0.
    if (!g_eng.teardown_done.load())
        std::fprintf(stderr, "[xinsp2] teardown: packs_live=%lld image_handles=%lld frames_dropped=%llu\n",
                     (long long)xi::PackRegistry::instance().live_frames(),
                     (long long)xi::ImagePool::instance().cumulative().live_now,
                     (unsigned long long)(g_eng.dropped_lifetime.load() + g_eng.not_ready_lifetime.load() - lost0));
    g_eng.srv_for_bp = nullptr;                            // last: every emitter is quiesced now
    g_eng.teardown_done.store(true);                       // T2: unblock a waiting console handler
}

// T2 — orderly shutdown on an abrupt console exit (window close, Ctrl+C/Break,
// logoff, system shutdown), which otherwise bypasses controlled_shutdown_teardown_
// entirely (the OS default handler ExitProcess'es: no plugin destructors, so a
// comm/PLC plugin's "go-safe on close" never fires, and the still-armed crash
// filter can turn the kill into a spurious minidump the FE reads as a crash).
// The handler just flips g_eng.should_exit — the main serve loop polls it every 100ms
// and runs the SAME controlled_shutdown_teardown_ path. For the close-class events
// the OS force-terminates shortly after the handler returns, so we BLOCK (bounded)
// until teardown signals done, keeping the process alive long enough to tear down
// cleanly in the common (no-wedge) case. Ctrl+C/Break have no hard deadline.
// Registered only in main() (the backend exe) — never affects embedded/SDK use.
#ifdef _WIN32
BOOL WINAPI console_ctrl_handler_(DWORD type) {   // decl in header (used by main)
    switch (type) {
        case CTRL_C_EVENT:
        case CTRL_BREAK_EVENT:
        case CTRL_CLOSE_EVENT:
        case CTRL_LOGOFF_EVENT:
        case CTRL_SHUTDOWN_EVENT: {
            std::fprintf(stderr, "[xinsp2] console control event %lu — clean shutdown\n",
                         (unsigned long)type);
            std::fflush(stderr);
            g_eng.should_exit.store(true);
            const bool close_class = (type != CTRL_C_EVENT && type != CTRL_BREAK_EVENT);
            if (close_class) {
                // ~4.5s budget (< the OS's default ~5s CTRL_CLOSE window) for main()
                // to run teardown. If teardown hard-exits on a wedged drain (T1), the
                // process is already gone; this loop just falls through on timeout.
                for (int i = 0; i < 450 && !g_eng.teardown_done.load(); ++i)
                    std::this_thread::sleep_for(std::chrono::milliseconds(10));
            }
            return TRUE;   // handled — suppress the default terminate
        }
        default:
            return FALSE;
    }
}
#endif

// P2b-2 routing snapshot (review fix for #1/#4/#6/#18/#19/#20). Built at the
// quiescent points only — dispatch going up or down, and a compile — from the lane set, the project config
// and the active script's decls, then published with ONE atomic swap. Emitters
// load it once per emit and never take lanes_mu, script_mu or the
// PluginManager mutex (which a project teardown holds while it joins a source's
// capture thread — the #6 deadlock). Writers serialize on routing_pub_mu.
// Lock order: routing_pub_mu -> lanes_mu | script_mu | PluginManager::mu_, each
// taken alone; never call this while holding any of them.
void publish_routing_() {
    std::lock_guard<std::mutex> pk(g_eng.routing_pub_mu);
    auto rs = std::make_shared<RoutingSnap>();
    std::vector<std::shared_ptr<GroupLane>> lanes;
    std::string dgs;
    {
        std::lock_guard<std::mutex> lk(g_eng.lanes_mu);
        lanes = g_eng.lanes;
        dgs = g_eng.default_group_snapshot;
        rs->has_lanes = g_eng.lanes_spawned;
    }
    rs->held = !rs->has_lanes && dispatch_hold_();
    const auto& pj = g_eng.plugin_mgr().project();
    rs->wf_mode = pj.has_workflows;
    for (auto& l : lanes) if (l->wf == wf_main_rt_()) { rs->manual_lane = l; break; }
    if (rs->wf_mode) {
        bool main_declared = false;
        const auto decls = wf_bind_decls_(&main_declared);
        for (auto& wc : pj.workflows) {
            auto di = decls.find(wc.name);
            const bool declared = di != decls.end() || (wc.name == "main" && main_declared);
            if (!declared) {
                // CT decision: not routed (frames count as unrouted), reported
                // once at compile — no per-frame bad_io spam.
                if (!wc.subscribe.empty()) rs->undeclared.push_back(wc.name);
                continue;
            }
            std::shared_ptr<GroupLane> lane;
            for (auto& l : lanes) if (l->wf && l->wf->name == wc.name) { lane = l; break; }
            xi::wf::WorkflowRt* rt = xi::wf::Registry::instance().get(wc.name);
            for (auto& sub : wc.subscribe) {
                auto& sr = rs->wf_by_source[sub.source];
                sr.routes.push_back(WfRoute{lane, rt, sub.tags});
                if (!sub.tags.empty()) sr.any_filter = true;
            }
        }
    } else {
        // Legacy group routing, resolved now: the source instance's group (or
        // default_group when untagged/unknown/the timer tick) -> its lane.
        const std::string dg = pj.default_group;
        for (auto& [n, g] : g_eng.plugin_mgr().instance_groups()) {
            if (g.empty()) continue;
            rs->legacy_by_source[n] = LegacyRoute{rs->has_lanes ? resolve_lane_(lanes, g, dgs) : nullptr, g};
        }
        rs->legacy_default = LegacyRoute{rs->has_lanes ? resolve_lane_(lanes, dg, dgs) : nullptr, dg};
        rs->manual_lane = rs->legacy_default.lane;
    }
    g_eng.routing.store(std::shared_ptr<const RoutingSnap>(std::move(rs)));
}

// Routing of one event against a loaded snapshot. Owns `ev` on every
// exit (queued, dropped with a marker, or released as unrouted).
//   legacy:  one hash lookup -> the source's group lane (no lock).
//   wf_mode: one hash lookup; the `$tag` probe only when a subscription of this
//            source filters; one retain_n + one enqueue per extra subscriber.
// `key` = the source instance (ev.leader_source) or "$timer" for a tick.
// `key` may alias ev.leader_source: ev is only moved after the lookup.
// Returns the emit_pack status (XI_EMIT_OK if any lane took the frame).
static int route_(xi::TriggerEvent& ev, const RoutingSnap& rs, const std::string& key,
                  bool count_unrouted) {
    TriggerEventReleaser guard(ev);   // every exit below that does not hand it off
    // The snapshot remembers the hold: when it ends, the flag falls before the lanes are
    // published, and a frame that comes in between must still get its marker.
    const bool held = rs.held || dispatch_hold_();
    if (!rs.has_lanes && !held) {   // no script yet, or the project is being replaced
        if (count_unrouted) ++g_eng.not_ready_lifetime;
        return XI_EMIT_NOT_READY;
    }
    if (!rs.wf_mode) {
        const LegacyRoute* r = &rs.legacy_default;
        if (!key.empty()) {
            auto it = rs.legacy_by_source.find(key);
            if (it != rs.legacy_by_source.end()) r = &it->second;
        }
        ev.group = r->group;
        if (held || !r->lane) { drop_held_(ev, wf_main_rt_()); return XI_EMIT_HELD; }
        guard.dismiss();
        return enqueue_into_lane_(r->lane, std::move(ev));
    }
    // Small inline target list (no allocation for the common <= 8 subscribers).
    const WfRoute* inl[8];
    std::vector<const WfRoute*> more;
    size_t n = 0;
    auto it = rs.wf_by_source.find(key);
    if (it != rs.wf_by_source.end()) {
        std::optional<std::string_view> tag;
        if (it->second.any_filter) tag = xi::wf::frame_tag(ev.pack);   // borrowed: we hold ev's ref
        for (auto& r : it->second.routes) {
            if (!xi::wf::tag_matches(r.tags, tag)) continue;
            if (n < 8) inl[n] = &r; else more.push_back(&r);
            ++n;
        }
    }
    if (n == 0) {
        if (count_unrouted) ++g_eng.unrouted_lifetime;
        if (it != rs.wf_by_source.end()) it->second.unwanted->fetch_add(1, std::memory_order_relaxed);
        return XI_EMIT_UNROUTED;   // guard releases
    }
    guard.dismiss();
    int rc = XI_EMIT_HELD;   // OK as soon as one subscriber took it, else the last reason
    xi::wf::fan_out(std::move(ev), n, [&](size_t i, xi::TriggerEvent&& e) {
        const WfRoute& r = *(i < 8 ? inl[i] : more[i - 8]);
        TriggerEventReleaser g(e);
        if (held || !r.lane) { drop_held_(e, r.wf); return; }
        e.group = r.lane->cfg.name;
        g.dismiss();
        const int one = enqueue_into_lane_(r.lane, std::move(e));
        if (rc != XI_EMIT_OK) rc = one;
    });
    return rc;
}

// Which sources make frames that no workflow takes? Either the active script declares none that
// subscribes to the source, or the tags of the subscriptions fit none of its frames. The second
// cannot be told from one frame (two lights, one workflow for one of them): it takes many
// unwanted frames in a row, and 3 s, in which the lanes of the source took nothing at all.
std::set<std::string> sources_not_inspected_(const std::map<std::string, int64_t>& ages_ms) {
    constexpr uint64_t kInARow = 20;
    constexpr int64_t kFor = 3000;
    struct Seen { std::shared_ptr<std::atomic<uint64_t>> counter; uint64_t unwanted = 0, taken = 0; int64_t since = 0; };
    static std::map<std::string, Seen> seen;   // control thread
    static std::set<std::string> before;
    static std::shared_ptr<const RoutingSnap> last;
    static int64_t routed_since = 0;
    std::set<std::string> out;
    const int64_t now = xi::mono_ms();
    const auto rs = g_eng.routing.load();
    if (rs != last) { last = rs; routed_since = now; }
    if (!rs || !rs->has_lanes || !rs->wf_mode) { seen.clear(); before.clear(); return out; }
    for (auto& [name, age] : ages_ms) {
        if (name.empty() || name == kTimerSource || !xi::InstanceRegistry::instance().find(name)) continue;
        const auto it = rs->wf_by_source.find(name);
        if (it == rs->wf_by_source.end()) {   // only for frames that came under this routing
            if (age < now - routed_since || before.count(name)) out.insert(name);
            continue;
        }
        if (!it->second.any_filter) continue;
        uint64_t taken = 0;
        bool busy = false;
        for (auto& r : it->second.routes) {
            if (!r.lane) continue;
            std::lock_guard<std::mutex> lk(r.lane->mu);
            taken += r.lane->taken_count;
            busy = busy || !r.lane->q.empty() || r.lane->running.load() > 0;
        }
        const uint64_t unwanted = it->second.unwanted->load(std::memory_order_relaxed);
        Seen& s = seen[name];
        if (busy || s.counter != it->second.unwanted || taken != s.taken) s = {it->second.unwanted, unwanted, taken, now};
        else if (unwanted - s.unwanted >= kInARow && now - s.since >= kFor) out.insert(name);
    }
    before = out;
    return out;
}

// The bus sink, for the whole life of the process: it touches only host objects (the
// routing snapshot, queues of pack refs), never a DLL.
void install_trigger_sink_() {
    xi::TriggerBus::instance().set_sink([](xi::TriggerEvent ev) {
        // ONE atomic load per emit; everything below reads this immutable snapshot.
        auto rs = g_eng.routing.load();
        static const RoutingSnap none;
        return route_(ev, rs ? *rs : none, ev.leader_source, /*count_unrouted=*/true);
    });
}

// Quiesce dispatch for a command that touches the script DLL, plugin DLLs or a def
// (audit P0-AB-1..5). After it returns no inspection runs and none can start until the
// guard goes out of scope; CALLERS MUST HOLD IT (a discarded temporary resumes at once).
//
// Frames keep coming meanwhile: the lanes keep their queues and take frames under their
// normal queue_depth/overflow; their workers are joined (a thread that outlived a DLL
// would strand its thread_locals) and start again in dispatch_up_. A frame that was
// queued before a script swap runs with the new script.
// `keep_frames` false (the project is replaced): the lanes go, and what is queued is
// dropped with markers.
// A run that never ends must not be overtaken: the op would unload the DLLs under it.
// Unlike at shutdown the backend can stay up: the op is refused (the dispatch shell
// replies with the error) and dispatch goes on.
// QuiesceToken: the guard also carries the proof-of-quiesce capability (guard.token())
// that every destructive PluginManager method REQUIRES.
void DispatchPoolGuard::resume() {
    if (!srv) return;   // inert
    auto* s = srv;
    srv = nullptr;
    g_eng.inflight.unpause();
    dispatch_up_(s);
}

DispatchPoolGuard quiesce_dispatch_for_lifecycle_op_(const char* op_name, xi::ws::Server* srv, bool keep_frames) {
    // $conn_closed notices run plugin code on their own thread (service_seat.cpp).
    g_eng.inflight.pause();
    auto refuse = [&](const std::string& what) {
        g_eng.inflight.unpause();
        throw std::runtime_error(std::string(op_name) + ": " + what +
                                 " are stuck (none finished in 50 s); nothing was changed");
    };
    if (!g_eng.inflight.drain_while_progressing()) refuse("plugin notices");
    if (dispatch_is_up_()) {
        if (int stuck = 0; !drain_lanes_(stuck)) {
            unhold_lanes_(lanes_now_());
            start_timer_();
            refuse(std::to_string(stuck) + " inspection(s)");
        }
        if (keep_frames) join_workers_(lanes_now_(), /*dead=*/false);
        else stop_dispatch_pool_("project_closed", "dropped: the project is being replaced");
    }
    // P2b-3: no run is live, so no call is. Join the (lazily restarted) call pool:
    // a thread that outlived the script DLL would strand its thread_locals.
    wf_call_pool_().stop_threads();
    ConfigBegan::drained();
    DispatchPoolGuard g;
    g.srv = srv;
    return g;
}

// ---------------------------------------------------------------------------
// Host-tracked instance state (orchestrator get_state — task #67).
//
// A deliberately tiny state machine the HOST keeps per instance, driven by the
// host-visible orchestrator verbs. Fine staging/ready sub-state stays plugin-
// side (exchange get_status); the host records only these three coarse states +
// the last error. In the exchange-convention prototype the host can't see
// prepare/commit (they ride opaque exchange commands), so only create_instance,
// set_instance_def and commit_group move the state — once prepare/commit are
// first-class ABI (task #69) the host will observe them directly and refine this.
// ---------------------------------------------------------------------------
// The state map itself now lives in the PluginManager, OWNED alongside the
// instance set under its one mutex, so create/remove/rename migrate it atomically
// and it can never drift out of sync (the bug class the earlier rounds kept
// hitting). These free functions are thin pass-throughs kept only so the call
// sites below read the same as before. drop_inst_state / rename_inst_state are
// GONE on purpose: remove_instance / rename_instance migrate the state inline, so
// the WS handlers must NOT do it separately.
using xi::InstState;

const char* inst_state_str(InstState s) {
    switch (s) { case InstState::Active: return "active";
                 case InstState::Faulted: return "faulted";
                 default: return "created"; }
}

void set_inst_state(const std::string& name, InstState s,
                           const std::string& err) {
    g_eng.plugin_mgr().set_instance_state(name, s, err);
    // P2a row: Created -> starting, Faulted -> starting + core fault/prepare_failed,
    // (or asset_missing), Active -> ready (and the core slot clears below).
    if (s == InstState::Faulted) {
        xi::health().set_lifecycle(name, xi::Lifecycle::Starting);
        health_instance_faulted_(name);
    } else {
        xi::health().set_lifecycle(name, s == InstState::Active ? xi::Lifecycle::Ready
                                                                 : xi::Lifecycle::Starting);
    }
    // Health contract: re-activating an instance clears any runtime-fault overlay
    // (an operator re-committing a crash-quarantined instance recovers it). The
    // base active/faulted health is DERIVED from InstState at get_health time, so
    // there is nothing else to mirror here. clear is a no-op if it wasn't degraded.
    if (s == InstState::Active) {
        config_fault_touch_(name);
        xi::health().clear_instance_degraded(name);
        // item 14: re-committing an instance's config (set_instance_def /
        // commit_group set it Active) is the EXISTING operator re-enable surface for
        // an on_fault=refuse quarantine — lift the fail-fast gate + reset the reinit
        // escalation so the pulled instance is put back in service. No new command.
        if (auto inst = xi::InstanceRegistry::instance().find(name)) {
            if (auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get())) {
                a->set_quarantined(false);
                a->reset_reinit_fails();
            }
        }
    }
}
void clear_inst_state() {
    g_eng.plugin_mgr().clear_instance_states();
}
