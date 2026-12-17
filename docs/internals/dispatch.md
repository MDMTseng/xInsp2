# Dispatch — how an emit becomes a run

**Shipped design-of-record (ABI v12).** Turning an emitted **pack** into a script
run: the **dispatch funnel** (one emit → one inspection) and **dispatch groups**
(give critical work its own threads + CPU priority).

> **THE CUT (v12).** The dispatch plane was **dual-carry** during the polaris2
> window — every `TriggerEvent` carried both a Record payload (image map +
> refcounted meta doc) and an optional sealed-pack handle. THE CUT deleted the
> Record half: `emit_record`, `TriggerEvent`'s image/doc members, and the whole
> Record data plane are gone. The sole payload is now the sealed **pack**
> (`TriggerEvent::pack`, `xi_pack_handle`). This page describes the pack dispatch
> funnel; the container/registry/fault contract is
> [`pack-plane.md`](./pack-plane.md).

---

## 1. The dispatch funnel — one emit, one run

A source plugin emits a sealed **pack** (image entries + metadata, all keyed) via
the inherited `emit(PackOut&&, id, ts)` → the host `xi_pack_v1::emit_pack(emitter,
id, pack, ts)` verb. The bus (`xi_trigger_bus.hpp`) builds ONE `TriggerEvent` per
emit and hands it to the worker; the script gets it as the argument of its entry:

```cpp
XI_INSPECT_ENTRY(t, frame) {
    if (!t.is_active()) return;        // false for synthetic timer ticks
    auto f = t.pack();
    if (!f) { xi::ng(9, std::string(f.fault_reason().value_or("no pack")).c_str()); return; }   // none, or a fault
    auto img = f.image_blob("cam_left");           // image entry by key
    auto seq = f.get_i64("seq");                   // metadata = ordinary entries (nullopt on a miss)
    auto id  = t.id_string();                      // the emit id
}
```

`xi::current_trigger()` gives the same trigger to older scripts.

There is **no correlation**: a source that wants several frames inspected
together puts them in the SAME pack (a *gathering* source — see multi-camera
below). `id == XI_TRIGGER_NULL` asks the host to mint one. The frame is read by
whatever key the source used (`f.image_blob("cam_left")`); a producer-agnostic
sink enumerates the pack with `f.for_each(...)`.

### Trigger metadata (rides the pack)

There is no separate metadata doc anymore. Command id, recipe, lane hint, `$seq`
and the rest ride as **ordinary keyed entries inside the sealed pack** — the same
container as the frames, read through the same `ScriptPack` accessors
(`f.get_i64/get_str/...`). A sealed pack is immutable and self-describing, so
there is nothing to serialize on the live path and no shared-mutable-doc to
refcount across the ABI (the `DocRegistry`/COW/`t.meta()` machinery this used to
need was deleted with Record — see the retired section in
[`data-layer.md`](./data-layer.md)).

### Multi-camera sync = a gathering plugin

Multi-camera synchronisation is **not** a bus policy (the old
`Any`/`AllRequired`/`LeaderFollowers` correlation was removed). Instead, ONE
gathering plugin grabs all cameras and emits a single pack carrying every frame:
one `PackOut` (`new_pack()`) with `image("cam_left", …)` + `image("cam_right", …)`
(or `adopt_blob` for zero-copy), then `emit(std::move(pack))`. The frames are correlated because they ride the same pack. See the
`toolbox/synced_stereo` plugin (its `example/` project) and `qa/qa_pack_stereo`.

### Replay / hot-param re-run = a buffer-replay plugin

Record/replay is **not** a host facility either. A buffer-replay plugin captures
packs (via its `process()`) into a ring and re-emits them with `emit()` on
demand — that's the HDevelop-style "tune a Param, re-inspect the same frame"
loop. Because a sealed pack is immutable, the re-emit is **byte-lossless**. See
`toolbox/cache/example/` — its `inspect.cpp` drives the `cache` reference
plugin (instance `buffer`) as the replay ring, with `cam` as the live source.

### Headless injection

A test/tool drives dispatch without a live source two ways: `cmd:run` injects a
sealed pack host-side (`frame_path` / `meta`), and `cmd:exchange_instance` drives a plugin directly (e.g. a
source's `fire` command). See `reference/ws-protocol.md`.

---

## 2. (removed) Trigger-bus correlation + emit/fetch + recorder

The ABI-v6 dispatch cleanup removed three subsystems that earlier versions had:
the trigger-bus **correlation policies** (`trigger_policy`,
`Any`/`AllRequired`/`LeaderFollowers`), the **emit/fetch** stage-and-dispatch-by-id
model (`emit_resource`/`fetch_resource`/`fetch_image`/`emit_dispatch` +
`xi::use().fetch()`), and the host **record/replay** recorder
(`recording_start/stop/replay`). Multi-camera sync, addressable re-runs, and
replay are all plugin composition now (gathering + buffer-replay plugins, §1).
The legacy section that documented them is gone; this note is a tombstone for
anyone following an old link.

---

## 3. Dispatch groups — priority + concurrency

**Status: v1 shipped, gated on `parallelism.groups`** (legacy = one implicit
group, unchanged). Some trigger work is latency-critical (a go/no-go gate), some
best-effort (heavy analytics). Groups give the critical class its own threads at a
higher CPU priority so it's never starved.

**One model: group-owned worker threads.** Each group spawns its own
`max_parallel` workers at its `thread_priority` and they pull only from that
group's FIFO queue. Consequences:
- **No shared pool, no cross-group scheduler, no priority integer.** Groups never
  contend for a slot (each owns its own); total threads = `Σ max_parallel`
  (derived — can't be mis-sized). The only arbiter is **OS thread priority** on
  the cores (Windows + Linux are priority-preemptive).
- **`max_parallel`** bounds a group's footprint (a bursty group can't thrash all
  cores); **`thread_priority`** (`high`/`normal`/`low`) decides who wins a scarce
  core. Per-group defaults are `max_parallel: 1`, `thread_priority: "normal"`
  (`xi_project_model.hpp`); on Windows `high` → `THREAD_PRIORITY_ABOVE_NORMAL`,
  `low` → `THREAD_PRIORITY_BELOW_NORMAL` (`service_dispatch.cpp`
  `set_os_thread_priority_`). A typical split is e.g. `high` (4 workers) /
  `low` (1 worker) — priority without a rank integer.
- **Deterministic capacity.** `high` always has its workers even when `low` is
  idle; strict partitioning gives the critical path predictable latency (no
  borrowing — that would reintroduce a shared pool).

**Residual coupling** (decoupling isn't total): a **shared non-reentrant
instance** serializes callers → possible priority inversion (don't share an
instance across priority groups, or mark it `reentrant`); and shared ImagePool /
memory bandwidth / disk aren't arbitrated by thread priority.

Cost: a group holds its N threads even when idle (a blocked worker ≈ a stack, no
CPU) — fine for a handful of priority classes; dozens of groups would want a
shared pool instead, but that's not the use case.

### 3a. Workflow lanes + subscription fan-out (P2b-2)

With a `project.json` `workflows` block the lane set is **one `GroupLane` per
listed workflow the active script declares** (`GroupLane::wf` names it, and
`GroupLane::decl` holds its declaration, resolved when the lane set is bound —
no per-run lookup; legacy lanes carry `main`). The lane config is a
`DispatchGroup`, parsed by the same `parse_lane_fields` as a group (project
defaults → `"group"` template → per-workflow fields; a present `cpu_affinity`
replaces the template's masks, `[]` clears them), so a group IS a lane config.

**Routing snapshot.** Every emit routes against ONE immutable `RoutingSnap`
(`service_state.hpp`), published with an atomic `shared_ptr` swap by
`publish_routing_()` at the quiescent points only: `dispatch_up_` (binds the lanes),
`stop_dispatch_pool_` (drops them) and a compile. It holds:

- workflows mode: source name (and the generic timer source `$timer`) →
  `[{lane, workflow, decl, tags}]` + `any_filter`, for DECLARED workflows only. A
  subscription to a workflow the script does not declare is not routed (its
  frames count in `unrouted_lifetime`; the names are in `undeclared`, reported in
  the `compile_and_load` reply and `dispatch_stats.unrouted_workflows`).
- legacy: source instance → `{lane, group}` (its `group`, else `default_group`),
  plus the default route for unknown sources and timer ticks — the exact old
  `instance_group()` + `lane_for_` result, resolved once.
- `has_lanes`: whether dispatch is up. Without lanes a frame is counted (`not_ready_lifetime`:
  no script yet), or marked `config_fault` when a partial commit holds dispatch. The snapshot
  itself says so (`held`): the fault flag falls a moment before the new lanes are published.
- `manual_lane`: the lane `cmd:run` goes to (`main`'s; legacy: the default route).

The sink (installed once, at boot) does one atomic load, then `route_`: one hash
lookup; the `$tag` probe (`xi::wf::frame_tag`) only when a subscription of that
source filters; then `xi::wf::fan_out` (`xi_wf_subscribe.hpp`): **one
`retain_n`** for the extra subscribers and one `enqueue_into_lane_` each, every
event aliasing the same pack handle (a single subscriber takes no extra ref;
exception-safe — a throw part-way releases the refs not yet handed out). The
emit path takes no global lock — not `lanes_mu`, not `script_mu`, not the
PluginManager mutex (a project teardown holds that mutex while it joins a
source's capture thread, which used to deadlock a straggling emit). Each lane
applies its own `queue_depth`/`overflow` (a drop is charged to that lane and its
marker carries that lane's workflow); `block` on one lane parks the shared source
thread, so it back-pressures every subscriber of that source. Workers call
`run_one_inspection(..., lane->wf, &lane->decl)`.

**Always on.** There is no started / stopped state and no second path: the only state is
"lanes up", which holds whenever a script is loaded and no partial commit holds it.
`dispatch_up_()` is the one place lanes come up (or stay down); every lifecycle op ends
there through its guard. The core is like an operating system: whether frames come is the
source's business, whether a command reaches a device is the output plugin's
([Switches](../guides/plugin-conventions.md#switches)).

**`cmd:run`** queues a `ManualRun` event on `manual_lane`; the worker builds its pack. The
handler never waits for a slot: a full queue refuses the command. Admission (capacity check,
run id, place in the queue) is one step under the lane lock (`push_locked_`, the same one an
emitter takes). The reply goes out after that, so whoever takes the event first waits for
`ManualRun::set_replied()`: the reply still precedes everything about the run.

**A run that feeds its own lane.** A script may call the pack door of a source, which emits
at once, on the run's thread. In a full `"block"` lane (or at `queue_depth: 0`) that run would
wait for the slot that only its own end frees. `enqueue_into_lane_` knows it
(`CallNode::lane`, also from `xi::async` and workflow calls of the run, and from a staged sink
that emits while its push is delivered: the `RunContext` stays until those are flushed) and does not wait: the
frame is queued if there is room, else dropped with a `queue_full` marker. Two lanes whose
runs feed each other are not recognized.

**Hold (every lifecycle op).** `quiesce_dispatch_for_lifecycle_op_` drains the lanes
(`drain_lanes_`): workers finish the frame they have, then they are joined (a thread that
outlived a DLL would strand its thread_locals); the lane objects, their queues and counters
stay, and producers keep enqueueing under the lane's policy. `dispatch_up_` binds each lane
to the active script's declaration and starts new workers. Since every taken frame runs to
its end, each `EmitTurn` in an ordered lane comes; nothing finished is thrown away. The
only lossy step is a full queue, which marks what it drops. Ops that replace the project
(open / create / close / discard) stop the pool instead and drop its queue with
`project_closed` markers. A dead lane (`GroupLane::stopped`) marks a straggler's frame.
At shutdown the bus sink stays until the last source is destroyed: those frames are counted
too (`teardown: ... frames_dropped=N` on stderr).

**Partial commit.** `config_fault_*` keeps one `FaultGroup` per failed commit: for each
target the def before it, the def the commit wanted and the one the target reported after it.
`load_project` makes one too when a recipe applies only in part. The group is added while the
barriers of the commit still stand (`hold_if_partial_`), and a worker looks at the flag after
it took a frame: whatever lets the lanes go, no queued frame runs on the half-applied group.
`config_fault_settle_` (called by `dispatch_up_`) reads the defs an operator touched: old,
new (what was wanted, `def_took_`), or unknown (anything else, or not readable). It
drops a group when all its targets are on one side; `config_fault_covered_` drops one whose
targets a later operation configured all together. `accept_partial_commit` drops them all.

**Timer ticks** exist only when configured (`runtime.timer_fps`, `set_timer_fps`,
`--autostart-fps`, or a `$timer` subscription: 10 fps unless a rate is set); at 0 the
thread sleeps. Each tick is a deadline one interval after the last, waited for with
`xi_wait.hpp`, so late wake-ups do not lower the rate. They are the generic source `$timer`: with a block, every workflow
subscribing `$timer` gets them (none = discarded, not counted unrouted); without
one, the default group's lane (legacy). With no block, routing is by source group
exactly as below.

### 3b. Calls between workflows (P2b-3)

`backend/src/service_wf_call.cpp` + `xi_wf_call.hpp`. A script that includes
`xi_workflow.hpp` gets the host's `xi_wf_calls` table at load. A call runs the
callee's table entry with the once-per-boundary I/O check under its own
`RunContext` (the caller's run id, trigger identity and `owner_tid`; its own
verdict slot).

- **Chain.** `RunContext::wf_node` links each call to its caller. The use-trace walks
  it (`note_use_chain`: every workflow on the chain is credited at once) and so does
  the recursion guard (`call_cycle`). Outside a call the walk is one extra branch.
- **Resolution.** One atomic load of the callable table (swapped with the script,
  dispatch quiesced), no `script_mu`.
- **Failure.** `invoke_` remembers the length of the staged-sink queue and truncates
  back to it when the call fails (`truncate_staged_emits_`), nested calls included.
- **Async.** `CallPool`: one mutex, 2–8 lazily started threads, at most 256 unfinished
  calls per run (then `start` refuses; it never runs a call on the caller). A
  waiter runs an unstarted call itself, so waiters only ever wait for RUNNING calls;
  a poll of `ready()` on a call that an async call started (on its pool thread, or on
  an `xi::async` helper it waits for) adds a thread when none is free. Each run keeps its
  own intrusive list of calls: cancel and drain look at that run's calls only, and
  enqueue, dequeue and completion are O(1). `never_ran()` (pack release) runs outside
  the mutex. `start()` checks the caller chain for a cancelled call under the mutex
  `cancel()` marks under, so a child cannot slip in behind a cancel. Completion is
  published by the release decrement of the owner frame's counter, the pool's last
  access to that frame.
  `CallDrain` ends every call before the scope (run or call) that started it: on the
  crash path it runs while the script unwinds, still under the run's watchdog. This
  is why a task may borrow the caller's `RunContext` and why no task can outlive a
  script generation. A run that started none pays one load of its own counter.
- **Teardown.** Every lifecycle quiesce and shutdown joins the pool threads after the
  runs are drained, so none survives into a DLL unload.

### 3c. Workflow-scoped barrier (P2b-3)

`WorkflowBarrier` (`service_dispatch.cpp`), used by `commit_group {workflow}`; wire
contract: [ws-protocol](../reference/ws-protocol.md#commit_group). It sets
`GroupLane::held` (under the lane's `mu`) on the lanes of the affected workflows:
workers stop taking frames, producers keep queueing under the lane's policy. It
then waits for `running == 0`; `running` is raised under the same lock as the pop,
so a taken frame is never missed. Lanes, workers, routing and
every other workflow stay untouched. The global lifecycle quiesce
(`quiesce_dispatch_for_lifecycle_op_`) remains the fallback.

**The gate.** Holding lanes is not enough: a workflow that is not held could reach a
target for the first time, or call a held workflow, in the middle of the commit.
`CommitGate` (`xi_wf_gate.hpp`) closes that. The first `use()` of an instance by a
workflow and the first call of a workflow by a workflow set a trace bit
(`WorkflowRt::trace` / `callees`), and those bits are only set under the gate mutex.
The barrier computes the held set under the same mutex. So such a first time is
either seen by the scan (its workflow is held and its run drained) or it waits at the
gate until the commit is done and then sees only new definitions. Once the bit is
set, a use costs one relaxed load and a branch.

- A run whose ROOT workflow is held passes, or the drain would deadlock. If it goes
  through a workflow that is not held, that workflow's bit is set only at release, so
  its own runs still stop.
- Held = the named workflow, the ones whose trace has a target or is incomplete,
  the ones with a lane and an empty trace, and everything that has called one of
  those. The set only grows, and a waiting run whose workflow becomes held goes on.
- `{workflow}` alone resolves its targets again after each drain, until nothing
  changes: a draining run may use an instance for the first time. When the trace
  overflows there, the commit fails with nothing changed (also under the global
  barrier): the trace no longer names what to commit.
- A commit that fails half way turns waiting runs away (the use returns a refusal,
  a call returns `commit_failed`) so that dispatch can stop without any run seeing
  the half-applied set.
- The time a run waits does not count against its watchdog deadline.

**What no trace shows.** Two ways into an instance bypass the trace, so `hold()`
gives them to the global barrier (`reached_untraced_`):

- *Capabilities.* A target that provides one can be called by any plugin, in any run.
- *Uses outside a run*: a detached `xi::spawn_worker`, a raw `std::thread`, an OpenMP
  body. `use()` sees no live run context there and sets `UntracedUse::ever` on the
  instance, which stays set for the life of the instance.

The global barrier drains runs, but a detached thread outlives them. So both barriers
also close the targets to untraced uses once the runs are drained
(`WorkflowBarrier::hold_untraced`, `CommitGate::Untraced`): a thread that wants in
waits until the commit is done, and the commit waits (up to 50 s, then it fails with
nothing changed) for one that is inside. With a provider among the targets this covers
every instance, because a thread inside any plugin may call the capability. The rule:

> A run sees the whole group before or after the commit. A thread without a run gets
> that per `use()`: never a half-committed group, and never an old definition after a
> new one. Two uses by such a thread can still lie on the two sides of a commit.

Not covered: a thread a *plugin* starts itself and that calls a capability. A waiting
thread gives up after 50 s (its `use()` is refused): the commit may need a lock it
holds. A failed commit refuses the waiting ones. After it they reach the half-applied
group. Cost: two atomic adds per untraced use,
none for a run.

**Wait order.** The control thread takes gate mutex → workflow table mutex →
registries, lane mutexes alone, and waits with none of them held for the runs of held lanes. A held run never waits
at the gate. It may wait for its own async calls (an unstarted one runs on the
waiter) or for a plugin's `CallScope`, whose holder is inside plugin code and so not
at the gate. A waiting run holds no host lock. The one edge the host cannot see is a
lock the script holds across a `use()`: when a run waits at the gate and the drain
makes no progress for 2 s, the barrier gives up and the global one is used.

**Generations.** The new `def_gen`s and one new `wf_gen` per touched workflow become
current in memory inside the barrier; the history and journal writes follow after the
lanes run again (`ConfigBatch`).

**A stuck run.** `quiesce_dispatch_for_lifecycle_op_` waits for the runs in progress as
long as they keep finishing. When none finishes for 50 s it throws: the command fails,
nothing was changed, dispatch goes on. (Shutdown hard-exits instead.)

## 4. Ordered output — `result_order` + staged sinks

Under a parallel pool (`parallelism.dispatch_threads > 1`, or a group's
`max_parallel > 1`) workers finish out of frame order, so emission has two gates
that re-impose order without throttling compute:

- **`result_order`** (per-pool / per-group) governs the per-frame **result**
  stream (`run_result` / `run_*`). `"completion"` (default) emits as each worker
  finishes — lowest latency, out-of-order on the wire. `"arrival"` claims a gapless
  seq at dequeue (so it tracks FIFO arrival) and an EmitTurn gate replays emission
  in that order; compute still runs fully parallel, only emission is serialized, and
  `run_id` is monotonic on the wire.
- **Ordered output sinks.** A plugin whose `plugin.json` declares `"sink": true`
  (alias `"role": "sink"`) is not called inline during inspect; the host **stages**
  each `use(name).push(pack)` and **flushes** them after the inspect, inside the
  same emit gate: in **frame-arrival order** under `"arrival"` (or with one worker),
  in completion order otherwise. `open_project` warns when a project with a sink has a
  lane with several workers and `"completion"`. A sealed pack is immutable, so — unlike the deleted
  Record path, where the host injected `"$seq"` at flush — the **producer** stamps
  `"$seq"` == the wire `run_id` before seal (`b.add_i64("$seq", xi::run_id())`, doc
  17), so the sink can still correlate its packet to the frame. Feeding a declared
  sink via `use(name).process(pack)` is refused (rc −5, a fault pack
  `instance_is_sink`) — `push()` is the
  sink feed, `process()` is the reply chain. The `expose` plugin is a sink. See the `sink` row in
  [`../reference/c-abi.md`](../reference/c-abi.md) and the *Parallel dispatch*
  section of [`../guides/write-a-script.md`](../guides/write-a-script.md).

**Delivery comes before the result.** A run waits for its turn, delivers its staged packs,
then sends `run_result`. So the result can say what did not arrive: a target that was
missing, crashed, was out of service, or acked with a `$fault` / null pack is named in
`undelivered` and counted on the instance (`get_health`). The verdict code is the
script's. Both outputs are attempted, or neither is.

**Health.** A failed delivery also sets a flag on the target's adapter; the next accepted one
clears it (one relaxed load when it is not set). Both happen before the next call can enter the
instance (`run_pack_door`), so the last delivery has the last word, whichever worker is slow. The main loop looks at the flags every 250 ms
(`deliveries_check_`, `service_health.cpp`) and keeps `undelivered` on the instance's health row,
which holds the line in `degraded`. A rebuild clears the flag; so does an
operator who switched the target off, but not while a script's `exchange`, which may have switched
it on again, is still to be recorded (`control_tick_`).

**A hung sink.** The flush has its own watchdog budget (the same `--watchdog` ms as an
inspect), armed after the run got its turn, and only when something is staged. A delivery
that does not return in time plus the 1 s grace is a hard trip like a wedged inspect; the
log names the output. That run has no `run_result`. No lane or gate lock is held then, so
the trip needs nothing from the stuck worker.

## 5. The pack plane on dispatch — the sole currency

**Status: shipped (ABI v12 / THE CUT).** The pack is the sole payload on the
dispatch machinery (the transitional Record dual-carry was deleted at THE CUT):

- **Pack-carrying `TriggerEvent`.** Every event carries exactly one sealed-pack
  handle (`TriggerEvent::pack`; `XI_PACK_NULL` marks a non-payload event such as
  a drop marker — `is_real()` keys on pack presence, since the Record-era
  image/doc members an emptiness check used were deleted). A source emits via
  `emit_pack(emitter, id, pack, ts)` (the `xi_pack_v1` verb — one emit, one run);
  the bus stores the sealed handle on the event and extracts no images — the pack
  *is* the payload. Ordering keys on `id + arrival_id`. The bus took ONE ref on
  emit; the worker that consumes the event releases it after dispatch (via the
  installed pack releaser). The SDK `Trigger` takes its own retain, so `t.pack()`
  (a `ScriptPack`) is valid however long the script holds it.
- **Staged pack push / flush.** The §4 ordered-sink discipline is the pack
  discipline: `xi::use(sink).push(pack)` on a `"sink": true` target is staged
  (the host retains the pack onto the staged emit) and flushed after the inspect
  inside the same emit gate (frame order under `"arrival"`); a non-sink target is pushed inline. Because a sealed pack is
  **immutable**, the producer stamps `"$seq"` before seal (§4). `use(name).process(pack)`
  is the request-reply sibling: a `$fault` input short-circuits (the host mints
  the propagated fault pack without entering the plugin), and a sink target is
  refused (rc −5) — feed sinks via `push()`.

Container, registry, fault contract and ingress:
[`pack-plane.md`](./pack-plane.md).

## See also

- [`../reference/c-abi.md`](../reference/c-abi.md) — the `emit_pack` function
  signature (`xi_pack_v1`).
- [`../reference/instances.md`](../reference/instances.md) — per-source instances.
- [`pack-plane.md`](./pack-plane.md) — the v3 pack currency riding this dispatch.
- `xi_trigger_bus.hpp` — source.
