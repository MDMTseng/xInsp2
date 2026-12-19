# Production-ready core — state, audit, overrides, event stream, plugin control

> **Status:** P0a, P0b, P1, P2a, P2b, P3, P4a and P4b shipped (2026-12-15; P0b without workflow provenance, which moved to P2b). This covers items
> 1–5 of the [production-readiness supplement](./README.md#production-readiness-supplement-2026-12-14)
> as one design, because they depend on each other: state changes travel on the
> event stream, audit needs identity, and provenance needs the config history.
> Roles and principles: [`../architecture-roles.md`](../architecture-roles.md).
> Items 6–8 have their own designs: [`project-assets.md`](./project-assets.md),
> [`export-and-production-mode.md`](./export-and-production-mode.md),
> [`plets-in-packages.md`](./plets-in-packages.md).
> CT decisions of 2026-12-14 are binding and are quoted as **CT**.

## Ground rules

These apply to every section below.

- **General concepts only.** The core knows *instance*, *image source*,
  *workflow* and *def*. It does not know "camera", "recipe", "PLC" or "exposure". A per-machine
  override applies to any instance def. A service outage applies to any plugin.
- **The script owns the verdict.** The core adds tags to results. It never
  reduces node outcomes into a verdict. "Not found" is a valid result. A
  [`xi.fault/1`](../contracts/fault.md) pack means "cannot compute" and is
  information for the script, not an automatic NG.
- **Primitives, not per-trigger guarantees.** Results carry `trigger_id` when
  the source has one, plus sequence numbers and `boot_id`. A gateway that
  handshakes every trigger with its host can reconcile from those. One that does
  not can detect gaps from the sequence numbers and the event stream, and that
  is all the platform promises. When the BE dies, the
  [comms sidecar](../internals/comms-sidecar.md) reports it.
- **Speed first.** Everything here is control plane. The per-frame costs that
  remain are listed in [Hot-path budget](#hot-path-budget). Each is a relaxed
  atomic or a branch on a cached flag.
- **No ABI bump.** Every new plugin-facing surface is a `get_interface`
  id@version. An older host returns NULL for it, so it can ship on v12. The new
  ids are listed in [`abi-v13.md`](./abi-v13.md#additive-interfaces-planned-not-v13-gates)
  so the external plugin port can adopt them in its single pass.
- **One machine-state directory.** Overrides, auth, config history and the
  event journal live in a *machine directory* outside the project folder:
  `--machine-dir`, env `XINSP2_MACHINE_DIR`, default `<bin>/../machine/`. A
  program update replaces `project/`. It never touches `machine/`. On Windows
  this is a plain folder. Keep the path code cross-platform (no `%ProgramData%`
  assumption without `#ifdef _WIN32` and a `TODO(linux):`).

---

## 1. State model: instance state table, workflows, result tags, shared instances

### 1.1 Instance state table

**Today**

- `InstState { Created, Active, Faulted }` + `crash_count`, owned by the
  PluginManager (`backend/include/xi/xi_project_model.hpp:28`).
- The `xi.health/1` registry (`backend/include/xi/xi_health.hpp`,
  `backend/src/service_health.cpp`) holds the top-level state machine, the
  script component and a runtime-fault overlay per instance. `get_health` and
  `health_changed` serve it. Design:
  [`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md).
- The item-14 `on_fault` policy (`reuse` / `reinit` / `refuse`) marks instances
  `degraded` or `quarantined` from the caught-fault branch
  (`service_sinks.cpp`).
- A plugin **cannot** report its own service state. A camera plugin that lost
  its link can only set a free-text `status` string (`xi.log@1.set_status`) or
  return fault packs.

**Added.** The registry gains one row per instance, the single source of truth
that remote clients read:

| Field | Values | Writer |
|---|---|---|
| `lifecycle` | `starting` / `warming` / `ready` / `stopping` | core only |
| `service` | `ok` / `degraded` / `fault` / `unavailable` | plugin self-report **or** core fill-in (worst wins) |
| `custom` | free token declared by the plugin (`calibrating`, `homing`, …) | plugin, for sync only; the core attaches no meaning |
| `reason_code` | short machine token (`link_down`, `session_failed`, `plugin_fault`, `load_failed`, …) | whoever set the current `service` |
| `origin` | `plugin` / `core` | which writer holds the current `service` |
| `since_ms` | wall ms when `service` was entered | core |
| `used_by` | workflows whose runtime trace contains it (see §1.2); more than one = shared | core, from the trace |

Lifecycle maps onto the existing state. `Created` before the first `set_def`
becomes `starting`. An outstanding `prepare_instance` (heavy staging) is
`warming`. `Active` is `ready`. Teardown, hot reload and reinit pass through
`stopping`, then `starting`. `Faulted` maps to `service: fault` with
`reason_code: prepare_failed`. The existing `health` enum stays on the wire as a
derived field (`ok`→`ok`, `degraded`→`degraded`, `fault`/`unavailable`→`failed`),
so `xi.health/1` changes additively. A cleanup to `xi.health/2` can drop it later.

**Plugin self-report: `xi.health@1`.** A host-published interface
(`get_interface("xi.health", 1)`):

```c
typedef struct xi_health_v1 {
    uint64_t (*self)(void);                       /* token for the calling instance */
    int32_t  (*report)(uint64_t self, int32_t service,
                       const char* reason_code, const char* detail);
    int32_t  (*set_custom)(uint64_t self, const char* token);   /* "" clears */
} xi_health_v1;
```

- `self()` is valid only inside a plugin entry point. There the host already
  has the caller in its owner context, the same attribution
  `xi.cap.provider@1` uses (`xi_abi.h:700–720`). The token stays valid until
  the instance is destroyed, so a plugin's own reconnect thread can call
  `report` later from any thread. A stale token returns `-1` and has no effect.
- `report` is meant for **service outages**: link down, session lost, device
  gone. A fault in one frame ("this image is unusable") still travels as an
  `xi.fault/1` pack and does not touch health, as today.
- Identical repeats are coalesced, as `set_status_internal` already does
  (`service_result.cpp:30–49`). A plugin that reports `ok` every frame costs a
  compare and no event.

**Core fill-ins.** The core writes `service` itself for the cases a plugin
cannot report:

- A caught SEH or C++ crash. This exists today as the `plugin_fault` overlay.
- Reinit, quarantine, load failure and `prepare`/`commit` failure. These exist
  as `degraded`, `quarantined` and `prepare_failed`.
- Hot reload, rebuild and project open, as `lifecycle` transitions.
- **Inferred outage (opt-in).** If the instance sets
  `"health": {"fault_streak": N}` in `instance.json`, N consecutive
  fault-pack replies from that instance set `degraded/fault_streak`. A
  non-fault reply clears it. **Hot-path cost:** while the flag is on, each
  `process()` return costs one `$fault` key probe on the reply plus a relaxed
  counter. With the flag off (the default) it costs one branch on a cached
  bool. Timeouts are not inferred. The watchdog stays the only time-based
  mechanism.

The worse of the plugin value and the core value wins, and `origin` records
which one holds it. A plugin cannot clear a core-set crash or quarantine
overlay by reporting `ok`. Those clear only through the existing remedies
(commit, reinit, reload).

**Remote reads.** `get_health` returns the extended rows. Every change is
emitted on the event stream (§4) as `instance_state`. `health_changed` stays as
a WS event, one projection of the same change. A client that connects late can
take a snapshot, or catch up by `seq`.

**Shipped (P2a).** Rows, `xi.health@1`, the core fill-ins, `fault_streak`, the
`instance_state` journal kind and the extended `get_health` rows are live; the
shipped contract is [`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md#instance-state-rows-p2a)
and [`../reference/c-abi.md`](../reference/c-abi.md#64-xihealth1--plugin-service-self-report) §6.4.
Decisions taken in code: severity order `ok < degraded < fault < unavailable`
(ties and `ok` → origin `core`); quarantine maps to `unavailable`, load failure to
`fault`/`load_failed`; a `Faulted` instance's lifecycle is `starting`; project
open marks loaded instances `ready` (their defs were applied by the load);
`health_changed` is pushed only when the derived `health`/`reason_code` moves
(not for lifecycle/`custom`, not for `prepare_failed`/`load_failed`); a report
from inside the factory call returns `-1` (the instance is not live yet);
rebuild lifecycle transitions are recorded after the PM's rebuild loop returns.
`used_by` is P2b.

**BE death cannot be self-reported.** It shows up as a break in the stream: a
new `boot_id` on reconnect, `fe_status: down` from the FE, and the comms
sidecar's death telegram to the PLC. The core does not try to fill this gap.

### 1.2 Workflows

**CT (2026-12-14/15):** the unit of flow is a **workflow**, a named function in
the script with declared I/O. The core manages workflows: their state,
per-workflow sequence, health propagation and switch scope. Computation inside a
workflow is script and plugin code. Aggregation across workflows is not a core
concept: it is one workflow calling others. (This replaces the earlier "flow
slot" wording.)

#### Definition: a script function with declared I/O

```cpp
XI_WORKFLOW(top_insp,
            XI_IN(image, img),            // required input
            XI_IN(json,  cfg, "{}"),      // optional, with default
            XI_OUT(json, report)) {
    // body: use() plugins, decide, xi::result(...)
}
```

- **I/O travels as pack keys.** Inputs are read from the incoming sealed pack
  and outputs are written to a reply pack. The core knows only the generic
  pack-plane entry types (`image`/blob, `json`, `str`, `i64`, `f64`, `bytes`,
  `pack`). It has no domain types.
- **Checked once, at the boundary.** A missing required input, a wrong type or
  an unset declared output is an **explicit error**. A call returns the error.
  A triggered run emits a `run_result` with the new system code
  `XI_SYS_BAD_IO` (≤ −990000 band) and `reason_code` naming the key. Nothing is
  silently truncated or defaulted.
- **Parameters travel per call.** `cfg` and any per-request extras are inputs of
  that call. There is no global state between calls; cross-frame state stays
  explicit in `xi::kv`.
- **One script DLL, several entry points.** All workflows live in the one
  script DLL (multi-file via `#include`d headers, as today). The macro registers
  each workflow in a table that the script DLL exports (an optional script
  export, like `XI_INSPECT_ENTRY`). An existing `inspect.cpp` with no
  `XI_WORKFLOW` is the single workflow `main` (backward compatible).

#### Two ways in

**(a) Triggered: workflows subscribe to sources.** Project config makes a
workflow subscribe to one or more source instances, with an optional tag
filter:

```json
"workflows": {
  "top_insp": {
    "subscribe": [{ "source": "cam0", "tags": ["top"], "map": { "img": "frame" } }],
    "max_parallel": 2, "queue_depth": 8, "overflow": "drop_oldest",
    "thread_priority": "high", "result_order": "arrival"
  }
}
```

- **Fan-out without copy.** One emit from `cam0` becomes one event *per
  subscribing workflow*. Each event holds one refcount on the same sealed pack,
  so no copy is made.
- **Each subscriber has its own lane:** a bounded queue, an overflow policy
  (`drop_oldest` / `drop_newest` / `block`) and `max_parallel`. This is today's
  dispatch-group machinery (`xi_project_model.hpp:107–125`,
  [`../internals/dispatch.md`](../internals/dispatch.md) §3), keyed by workflow
  instead of by source group. A slow workflow drops or blocks only on its own
  lane. Note that `block` on one subscriber back-pressures the shared source,
  and so the other subscribers too. It stays opt-in with the same caveats as
  today.
- **Tag filter.** A source plugin may stamp `$tag` (a reserved pack key) on each
  frame, for example the light channel of a two-light camera. A subscription with
  `tags` receives only matching frames. **Hot-path cost:** one `$tag` key probe
  per emit, only when some subscription of that source has a filter.
- **One physical camera = one instance subscribed by many workflows.** The
  earlier open question of one source instance per slot is resolved this way.
- **Legacy.** A project with no `workflows` block subscribes `main` to every
  source. `parallelism.groups` and the source `group` field keep working as
  `main`'s lanes, so today's routing is unchanged.

**(b) Called from another workflow.**

```cpp
xi::ScriptPack out = xi::workflow("top_insp").call(in);        // sync, caller's thread
auto fut           = xi::workflow("top_insp").call_async(in);  // xi::CallFuture
fut.cancel();                                                  // cancels THIS call only
```

- `call` runs the callee on the caller's thread and returns its output pack, or
  an error (bad I/O, unknown workflow).
- `call_async` runs on a bounded host pool with the `RunContext` propagated and
  returns a future-like `CallFuture`. Cancellation uses the per-task `CancelToken`
  (`xi::cancellation_requested()`) and affects only that call. There is no
  cancel-all.
- A called workflow emits **no** `run_result` of its own. Its output goes back
  to the caller, and the caller's triggered run carries the verdict.
- A call cycle (a workflow calling itself, directly or not) is refused at call
  time with an explicit error.

#### Discovery

- In the script, `xi::workflows()` lists the workflows.
- Externally, the WS command `list_workflows` returns, per workflow: name, I/O
  signature, subscriptions and state.
- Adding or removing a workflow (a script reload that changes the table) is an
  event on the stream (§4, kind `workflow`).

#### State, health propagation and switch scope

**State** is `ready` / `running` / `error`, derived and never set by a command:

| State | When |
|---|---|
| `ready` | the workflow is loaded and its lane (if triggered) is not dispatching |
| `running` | its lane is dispatching |
| `error` | the script failed to load it, or its last run failed with a system code (crash, bad I/O) until a clean run |

Separately, each workflow has a propagated `health`: `degraded` if an instance
it uses is not `service: ok` / `lifecycle: ready`. It also has a transient
`switching` flag while a workflow-scoped barrier holds its lane. Workflow rows
appear in `get_health` as `kind: "workflow"`, and their changes go on the
event stream as `workflow_state`. The top-level `xi.health/1` state is
`degraded` if any workflow is degraded, plus the existing derived rule.

**Which instances a workflow uses is recorded at runtime, not declared.** The
trace is the same idea as the retired pipeline-graph runtime capture.

- Each instance gets a dense index at load. Each workflow keeps an atomic
  bitset. On a `use()` resolution, the core does a relaxed load and, only when
  the bit is new, a `fetch_or`.
- **Hot-path cost:** in steady state that is one relaxed load and a branch per
  `use()` call.
- A called workflow's uses are also attributed to its callers, because their
  runs depend on them.
- A script reload resets the trace.
- **Caveat:** the set is unknown until the first run, and grows as rare branches
  execute. A workflow with an empty or incomplete trace is treated
  conservatively: health propagation shows `unknown` for it, and a barrier that
  touches any instance includes it.

An instance used by more than one workflow is **shared**. Its health propagates
to every workflow that has used it. A shared instance's config belongs to the
instance, not to a workflow. If one device needs per-workflow settings, the
plugin keys them by the caller's workflow. The script passes it, or the plugin
reads `xi::current_workflow()`, which is taken from the event at no cost.

**Switch scope.** A product changeover is just "switch everything". More often
one workflow's instances change. `commit_group` gains a `"workflow"` selector:

- The barrier closes and drains only the lanes of the workflows whose trace
  contains a target instance. Workflows without a trace yet count as touching
  every instance (see the caveat).
- Detached one-shot runs (`g_eng.inflight`, `cmd:run`) are not separable by
  workflow: leftovers are always drained, and while dispatch is not continuous a
  workflow-scoped commit falls back to the global barrier, which is correct, only
  coarser.
- The reply lists the workflows that were held.

#### Not core

Pairing frames and filling missing images (for example VisionMaster's 300 ms
two-image pairing, or substituting a black frame so a report still goes out)
belong in a helper or gathering plugin. That plugin subscribes to the sources,
pairs, and emits one combined pack. The core does not pair.

### 1.3 Result tags: per-workflow sequence and provenance

**Today.** `run_result` (`xi.run-outcome/1`, `service_result.cpp:234–280`)
carries `run_id`, `trigger_id` (when present), `boot_id`, `station_id`,
`inspection_id`, `script_generation`, `class` and `reason_code`
([`run-result.md`](./run-result.md) §Fields).

**Added.** Each **triggered** workflow run emits its own `run_result`, so one
frame fanned out to three workflows gives three results. The added fields are
optional and omitted when unknown:

| Field | Meaning | Per-run cost |
|---|---|---|
| `workflow` | the workflow that ran | already on the event |
| `wf_seq` | per-workflow counter, gapless per boot, assigned where `run_id` is assigned. Drops get one too (they already emit `XI_SYS_DROPPED`), so a gap seen by a consumer means **lost delivery**, not a dropped frame. | one relaxed `fetch_add` on a per-lane counter |
| `wf_gen` | the workflow's config generation at run start | one relaxed atomic load |

**Provenance stays by reference.** Writing every used instance's version on
every result would cost a string build per frame. Instead:

- Every successful def change bumps that instance's `def_gen` (§2.3).
- A workflow's `wf_gen` bumps when an instance in its trace changes `def_gen`, when a
  script param or script-declared instance changes (no trace shows who reads it), or
  when the script generation changes. (Not yet when only the trace grows: see the
  P2b-3 note.)
- The config history (§2.3) maps each `wf_gen` to the full tuple
  `{script_generation, used: [{instance, def_gen, hash}]}`.

On the wire this is one object, **`prov: {workflow, wf_seq, wf_gen}`**,
expanded by [`get_config_gen {workflow, gen}`](../reference/ws-protocol.md#get_config_gen)
(shipped with P4b: the script and every def of the project, not only `used`).
**Decided:** the field is named `prov`, not `$prov`. The pack-plane `$prov` key
(`xi_pack_contract.hpp`) already means the hop chain a pack passed through.

The `wf_gen` read is taken at run start. A `commit_group` runs under a drain
barrier, so no run spans it; `set_instance_def` and the tier-1 `prepare_instance`
hold the affected runs too. The new `wf_gen` is current before the barrier opens
(the file writes come later). An `exchange_instance` that changes the def (live
tuning) does not stop anything and can land mid-run, or just before a run that
starts while the host still reads the def back. The result then reports the
generation that was current at run start, as `script_generation` already does.

### 1.4 Result semantics while the BE is alive

- **Workflow switching:** its lane takes no new runs, and triggers queue under
  that lane's `queue_depth`/`overflow`. An overflow emits the existing
  `XI_SYS_DROPPED` with its `wf_seq`. Runs after the commit carry the new
  `wf_gen`. Other workflows on the same source keep running.
- **Source `unavailable`:** no triggers, so no results. Its subscribers show
  `degraded` with the source's `reason_code`. The core never synthesizes
  results for frames that did not arrive.
- **Dependency outage during a run:** the script sees fault packs and decides.
  The core does not turn health into NG.

### 1.5 Anti-patterns this avoids

- **A source bound to one flow.** Here sources and workflows are N-to-M through
  subscriptions.
- **Copying on fan-out.** Here each subscriber gets a refcount on the same
  sealed pack.
- **A global cancel-all.** Here `Future::cancel()` affects one call.
- **Weakly typed, cast-based I/O.** Here I/O is declared, typed and checked once
  at the boundary.
- **Silent truncation or downgrade of I/O.** Here a missing or mistyped key is
  an explicit error.

### 1.6 Prior art

Three research notes from 2026-12-15 shaped this model:

- *vm-global-script.md* analyses a VisionMaster global script. It had to build
  sub-flow calls with return values, per-call config injection (the VM's global
  strings were small and kept stale state), camera ring buffers and two-image
  pairing by hand.
- *vm-sdk-api.md* surveys the VisionMaster SDK. Its procedure I/O is declared
  but loosely typed, and its orchestration lives in a global script.
- *flow-api-survey.md* compares Cognex VisionPro/Designer, HALCON HDevEngine,
  MERLIC, Aurora Vision, Matrox DA, Keyence, NI VBAI, ROS 2, Node-RED,
  GStreamer, NiFi and Temporal. It recommends five patterns: named signed
  workflows; definition separate from call, with a per-call handle and future;
  one registry that lists workflows; one source fanned out to subscribers that
  each have their own bounded queue; and a lane plus a light lifecycle per
  workflow. The anti-patterns in §1.5 come from the same survey.

---

## 2. Authentication, core-written audit, config history and rollback

### 2.1 Identity

**Before P0a.** `--auth=SECRET` is one shared bearer token
(`service_main.cpp:774`, `xi_ws_server.hpp:310`). Seats separate one control
connection from observers (`backend/src/service_seat.cpp`). `claim_control
force:true` lets any connected client take control. There is no notion of who
is connected.

**Added.**

- **Principals.** `<machine-dir>/auth.json` lists
  `{name, token_sha256, role}`. The handshake bearer is hashed with the
  existing `sha256` (kept for WS auth) and mapped to a principal. `--auth`
  remains a single principal named `default` with role `control`. With no auth
  configured, every connection is the principal `anonymous`, so a local dev box
  behaves as it does today.
- **Roles are named command allow-lists.** The core ships `observer` (today's
  `kObserverCmds` plus plugin `readonly_commands`) and `control` (all commands).
  `auth.json` may define more, such as an operator who may run `commit_group`
  on workflows but not `compile_and_load`. Taking the seat by force requires
  `claim_control.force` in the role. **CT** (open now, tighten later): the
  defaults leave everything open to `control`.
- **Non-WS principals.** `host` is the headless autostart (`conn 0`). Each
  plugin calling through `xi.control@1` (§5) is `plugin:<instance>`.
- The seat model is unchanged. Mutating commands still need the control seat.
  The principal and role are added on top of it.

### 2.2 Audit at the single entry

**CT:** the audit is written by the core at the one `set_def`/commit entry.
It must not depend on a plugin subscribing.

There are two layers, both in core:

1. **Command audit at the dispatch shell.** `handle_command`
   (`service_main.cpp:345–365`) already runs every command through
   `seat_allows_` before its handler. The audit hook sits next to that check.
   Every command that is not in the observer allow-list gets a `control`
   record: principal, connection, command, arguments (size-capped), result
   (`ok`/error text) and duration. Because it sits at the choke point, it
   cannot be bypassed: refused commands are audited too, and §5's plugin path
   enters the same shell.
2. **Config record at the def choke point.** Every def mutation (`set_def`
   via `set_instance_def`, `prepare_instance`, `commit_group`, `set_param`,
   reinit, rollback, override edits, create/remove/rename instance,
   `compile_and_load`) funnels through one `apply_config_change_(principal,
   target, op, old_def, new_def)`. It writes a `config` record with
   old → new, the new `def_gen` and the result. It is the only code that bumps
   `def_gen`.

Both records are events on the §4 stream (`kind: control` / `kind: config`)
and share its persistence, so there is one log and not two. All of this is
control plane, with no hot-path cost.

### 2.3 Config history and rollback

**Today.** The working copy (`.xinsp_work`) makes edits transactional and
survives crashes ([`../reference/ws-protocol.md`](../reference/ws-protocol.md)
`open_project`). `instance.json` writes are atomic. Neither keeps history.

**Added.**

- **Content-addressed def store:**
  `<machine-dir>/history/defs/<sha256>.json`. Each def is the canonical JSON of
  the *effective* def (after the §3 merge), stored once per hash. An append-only
  index `history/index.jsonl` records
  `{def_gen, instance, hash, layer, principal, ts, boot_id}`.
- **Workflow generations:** `history/workflows.jsonl` records
  `{workflow, wf_gen, script_generation, used}` as hashes. This is
  what §1.3 provenance expands to.
- **Script generations:** at the swap point where `script_generation` bumps
  (`service_cmd_script.cpp:375`), the core records the script source hash and
  DLL hash. The source tree is archived once per hash so that the run can be
  replayed offline (§3.3).
- **Rollback:** `rollback {instance | workflow, to_gen}` reads the snapshot and
  applies it through the normal `prepare` → `commit_group` path. It is audited
  as `op: rollback`. Rollback does not bypass the barrier.
- **Persistence boundary:** history records the *live* config, whether or not
  it has been saved. Each entry is marked `persisted: false` until a working-copy
  commit or save writes it to the project.
- **Retention (shipped):** 365 days and 1 GiB by default, set in `events.json`; what is
  always kept is listed in
  [the reference](../reference/ws-protocol.md#config-history-and-rollback).

---

## 3. Machine base override, per-frame actual settings, save bundle

### 3.1 Machine base override (core merge)

> **Status: shipped (P4a).** Reference:
> [`../reference/ws-protocol.md#machine-base-overrides`](../reference/ws-protocol.md#machine-base-overrides).
> As built: the patch request is per-key (keys absent from a machine-layer
> `set_instance_def` keep their override); `base` is rewritten only by
> override/def writes, not on open, so a collision warning repeats until
> re-confirmed; machine layer covers plugin instances (script-declared
> instances: deferred); `rollback` writes both layers (overridden keys to the
> machine patch, the rest to the project), so it holds after a save and reopen.

**CT:** the core merges a per-machine override of **any** instance def, and
a program update does not overwrite the machine values.

**Today.** `instance.json` lives in the project, and a program update replaces
it. The only per-machine config is the lib-plugin `--lib-config`
([`../reference/lib-plugin-config.md`](../reference/lib-plugin-config.md)) and
`XINSP_STATION_ID`.

**Added.**

- `<machine-dir>/overrides/<instance>.json` holds a JSON merge patch
  (RFC 7386) over that instance's project def.
- **Effective def = merge(project def, machine patch).** The core computes it on
  every load and every def change, then hands the plugin the result. The
  plugin never sees the layers and needs no code for this.
- **Writing.** `set_instance_def {…, layer: "machine"}` writes the patch;
  the default is `layer: "project"`. `clear_override {instance, keys?}` removes
  keys from it. Both go through the §2.2 config choke point, so they are
  audited and versioned. `get_instance_def {layers: true}` returns
  `{project, machine, effective}`.
- **When a program update collides with an override.** The machine value wins.
  The core stores the project-layer value it last merged against, and if the
  new program changed a key that is also overridden, it reports this in
  `open_project_warnings`. An override for an instance that no longer exists is
  kept and reported as orphaned. A renamed instance keeps
  its override (`override_key` in `instance.json`).
- **Hot-path cost:** none. The merge runs only on load and on `set_def`.

### 3.2 Per-frame actual settings: contract only

> **Status: shipped (P4b).** Home: [`acq` in `xi.frame/1`](../contracts/frame.md#acq-the-settings-really-used).

The core only sees *image sources*. A camera, `record_replay` and a file
reader are the same thing to it. "What settings did this image actually use"
becomes an **optional metadata entry in [`xi.frame/1`](../contracts/frame.md)**:
`acq`, a map whose content the source defines. The source plugin fills it. A
camera writes back the values it read from the device. Replay and file sources
restore the saved `acq`. It rides in the frame's sealed pack.

The core does not read or validate `acq`. The contract doc may list
conventional keys, but they are a convention and not a core schema. When the
host changes exposure, that is a `set_def` on the source instance. It goes
through the ordinary command path and is audited (§2.2). Nothing about it is
camera-specific.

### 3.3 Save bundle and "restore the scene"

> **Status: shipped (P4b).** Homes: [guide](../guides/save-bundle.md),
> [`xi.bundle/1`](../contracts/bundle.md). As built: the replay tool is
> `tools/xi_repro.py`, next to `xi_batch.py`; the saved pack is the *input* pack the
> script attaches; acceptance is `qa/qa_save_bundle`.

**CT:** acceptance means **offline verdict reproduction**. Saved images +
def snapshot + script version, run through batch, must give the same OK/NG.
Re-applying camera settings on the real machine is only a helper. Lighting,
the part and ambient light cannot be reproduced.

- The saving plugin (`record_save`, or a product save plugin) stores the frame
  pack (including `acq`), the run's `prov` (`workflow`, `wf_gen`) and
  `script_generation`. It resolves the def snapshot from the history (§2.3)
  with `get_config_gen`. Defs are stored once, by content hash, so a thousand
  images under one config reference a single snapshot.
- **Acceptance test:** a `qa/` project saves N OK/NG frames, then
  `tools/xi_batch.py` replays them against the saved snapshot and script
  generation and asserts identical `code` per frame.
- **Limit:** a script that depends on cross-frame `xi::kv` state reproduces only
  if the save plugin also saves the kv entries it reads. This is documented as
  the script author's responsibility.

---

## 4. Host event stream

**CT:** sequence numbers and the journal are core. Consumption (image saving,
SPC, MES, PLC handshake) is plugins. A plugin cannot run the sequencer itself,
because it would miss events while it was not subscribed.

**Today.** WS events (`run_result`, `run_finished`, `health_changed`,
`status`, `control_changed`) are broadcast best-effort with no sequence number
and no persistence; only `status` has its own `seq`. Each WS connection has an
outbound queue and its own writer thread. A wedged connection that exceeds the
byte cap is dropped alone (`xi_ws_server.hpp:28–45`,
[`../new_gen/23-rt8-async-writer.md`](../new_gen/23-rt8-async-writer.md)).

### 4.1 The journal

- **Envelope `xi.event/1`:**
  `{seq, boot_id, ts_ms, kind, data, pack?}`. `seq` is a u64, gapless per boot.
  `(boot_id, seq)` is the global key.
- **Kinds:**

  | Kind | Data |
  |---|---|
  | `run_result` | the existing run_result body, plus §1.3 tags |
  | `instance_state` | §1.1 row changes |
  | `workflow_state` | §1.2 workflow state changes |
  | `workflow` | §1.2 workflow added / removed (script reload) |
  | `control` | §2.2 command audit: who, when, which command and target, result |
  | `config` | §2.2 def change: who, when, which instance, old → new, `def_gen`, result |
  | `lifecycle` | project open/close, script generation swap, start/stop, `journal_gap` |

- **Producer path:** one MPSC ring in memory. Producing an event is one atomic
  `fetch_add` for `seq` plus a slot write. **Hot-path cost:** only
  `run_result` is per frame. It already builds its JSON for the WS send today,
  so the WS send is now fed *from* the journal and the work is not doubled.
  The net per-frame addition is the `seq` atomic and the ring slot copy.
- **Persistence:** a writer thread drains the ring into segment files under
  `<machine-dir>/events/` (the RT8 async-writer pattern). If the writer falls
  behind and the ring wraps, the producer **never blocks**. The overwritten
  range is written as a `journal_gap {from, to}` event and counted in
  `dispatch_stats`.
- **Delivery:** `subscribe_events {from?: {boot_id, seq}, kinds?}` on WS
  replays from disk, then from the ring, then goes live. In process, plugins use
  `xi.events@1` (§5.2).
- **Across a restart:** a new process means a new `boot_id` and `seq` restarts
  at 1. A subscriber that asks for `{old_boot_id, seq}` is served the old
  boot's segment from disk, up to its last flushed event, then a
  `lifecycle: boot_boundary` record. Events lost when the BE died unflushed show
  up as a short tail. The FE status and the sidecar's death telegram cover that
  window.

### 4.2 The three open sub-questions: proposed answers

**(a) Log retention.** Segments rotate by size (default 64 MiB). Two
retention classes:

- `run_result` / `instance_state` / `workflow_state` / `workflow` / `lifecycle`: keep up to
  **1 GiB total or 30 days, whichever comes first**. The oldest segment is
  deleted first.
- `control` / `config` (the audit): a separate segment family, kept **at
  least 365 days or up to 256 MiB**. When that bound forces truncation, the
  core writes an `audit_truncated {before_seq}` record first.

Both bounds are configurable in `<machine-dir>/events.json`. Long-term
archival, MES export and SPC history are a plugin's job: subscribe and store.
The core keeps only a bounded catch-up window.

**(b) Slow-subscriber backpressure.** The producer never waits on a
subscriber. Each subscriber (WS connection or in-process plugin) has a bounded
queue (count and bytes). When it overflows, the core **drops that subscriber's
queue**. A WS client is disconnected, the existing byte-cap behaviour. An
in-process plugin gets one `events_lost {resume_from}` notice. Either way the
subscriber catches up by asking for `from = last seq + 1`, served from the
journal on disk. Catch-up reads run on the subscriber's delivery thread and
never touch dispatch. A subscriber slower than the live rate for good keeps
cycling through catch-up. Only that subscriber sees it, through its own lag
counter.

**(c) Referenced-pack release.** A pack ref in an event is **opt-in and held
only in memory**:

- A `run_result` carries a pack ref only if the script attaches one
  (`xi::result_attach(pack)`). No attach, no cost.
- The ring entry holds one retain on the sealed pack. It is released when the
  entry leaves the in-memory window, by count or by a byte budget
  (`events.pack_ref_bytes`, default 256 MiB, pinned ImagePool bytes). Hitting
  the budget evicts the oldest refs first. The event stays and only its ref is
  dropped.
- A subscriber that wants to keep the pack (an image-saving plugin) takes its
  **own** retain while handling the event. Once it has done that, the journal's
  release cannot free the pack under it.
- The on-disk journal stores only the pack id and never the bytes. A catch-up
  subscriber sees `pack: {id, expired: true}`. Keeping images beyond the
  window means a save plugin must keep up with the live stream, by design.

---

## 5. `xi.control@1`: plugins as control clients

**Today.** A recipe or gateway plugin that wants to switch config has to act as
a WS client against its own process, or use the exchange convention by hand.
The command table (`g_cmd_table`, `service_main.cpp:281`) and the seat gate
(`seat_allows_`, `service_seat.cpp`) apply only to WS connections.

> **Shipped (P3)**; the reference is
> [`c-abi.md` §6.5 / §6.6](../reference/c-abi.md#65-xicontrol1--a-plugin-as-a-control-client).
> The shipped structs differ from the sketches below; see "P3 done".

### 5.1 The interface

Host-published, `get_interface("xi.control", 1)`:

```c
typedef void (*xi_control_done_fn)(void* ctx, int32_t ok,
                                   const char* rsp_json, int32_t len);
typedef struct xi_control_v1 {
    /* Queue a command {"name":..., "args":{...}}; done() runs on a core thread. */
    int32_t (*submit)(const char* cmd_json, xi_control_done_fn done, void* ctx);
    /* Blocking form. Refused (XI_CTRL_EDEADLK) on a dispatch worker thread. */
    int32_t (*call)(const char* cmd_json, char* rsp, int32_t rsp_cap);
} xi_control_v1;
```

- **The same table and the same gate.** A submitted command enters the dispatch
  shell like a WS message, on the same control thread. Plugin commands and
  client commands are therefore serialized with each other for free. A plugin
  has a principal (`plugin:<instance>`) and a pseudo-connection id from a
  reserved range. The WS server's reply routing sends `send_rsp_*` for that id to
  the plugin's `done` callback. No handler changes.
- **Deadlock rule.** `commit_group` and lifecycle commands drain dispatch. If a
  `process()` call waited synchronously for one, it would wait for itself.
  `call` therefore refuses dispatch threads, and plugins use `submit` from
  `process()`.
- **Permissions.** **CT:** open everything for now. Plugin principals default
  to role `control`. The seat check is waived for plugin principals; the role
  check and the audit are not. An `instance.json` `"control_role"` narrows a
  plugin's role later, with no ABI change.
- **Audit.** Every plugin command is audited by §2.2 with
  `principal: plugin:<instance>`.
- **Cost:** none on the hot path. `submit` copies one string and enqueues it.

### 5.2 `xi.events@1`: the in-process subscription

A plugin consumer (image saving, SPC, MES, a PLC handshake gateway) subscribes
in process:

```c
typedef struct xi_events_v1 {
    int32_t (*subscribe)(uint64_t from_seq, const char* kinds_csv,
                         void (*on_event)(void* ctx, const char* evt_json,
                                          int32_t len, xi_pack_handle pack),
                         void* ctx, uint64_t* sub_id);
    int32_t (*unsubscribe)(uint64_t sub_id);
} xi_events_v1;
```

`on_event` runs on a core delivery thread and never on a dispatch worker.
`pack` is borrowed. The subscriber retains it to keep it (§4.2c). Overflow
handling follows §4.2b.

---

## Hot-path budget

| Item | Per-run cost | Condition |
|---|---|---|
| `wf_seq` | one relaxed `fetch_add` | per triggered workflow run |
| `wf_gen` read | one relaxed atomic load | per triggered workflow run |
| fan-out | one retain + one enqueue per extra subscriber | per emit |
| `$tag` filter | one key probe | per emit, only if a subscription filters |
| use-trace | one relaxed load + branch (the gate mutex only on first use), plus one branch for the caller chain | per `use()` |
| async-call drain | one load of the run's own counter when it started none | per workflow run / call |
| `call` / `call_async` | one atomic table load, the I/O check, one run context; async adds the pool mutex | per call, only when a script calls |
| I/O check | key lookups for declared inputs/outputs | per workflow run / call |
| journal append | one `fetch_add` + one ring slot write (replaces the direct WS send) | always |
| `fault_streak` inference | one `$fault` key probe + counter per `process()` | only with the opt-in `health.fault_streak` |
| pack ref in event | one retain/release | only when the script attaches |
| health self-report, audit, history, override merge, control | 0 | control plane only |

Re-measure `perf_hotpath` before and after P1 and P2. The journal append and
the use-trace check are the always-on additions; fan-out cost scales with the
number of subscribers, which the project chooses.

## ABI and contract impact

| Change | Kind | Bump? |
|---|---|---|
| `xi.health@1` (plugin self-report) | new host-published iface | no |
| `xi.control@1` | new host-published iface | no |
| `xi.events@1` | new host-published iface | no |
| `xi.health/1` rows: `lifecycle`, `service`, `custom`, `origin`, `used_by`, `kind: workflow` | additive contract fields (legacy `health` derived) | no; `/2` later drops `health` |
| `xi.run-outcome/1`: `workflow`, `prov {workflow, wf_seq, wf_gen}`; new system code `XI_SYS_BAD_IO` | additive | no |
| `xi.frame/1`: optional `acq` | additive contract entry | no |
| `xi.event/1` envelope | new contract | n/a |
| `instance.json`: `health.fault_streak`, `control_role` | additive manifest keys | no |
| WS: `subscribe_events`, `rollback`, `get_config_gen`, `clear_override`, `list_workflows`; args `layer`, `layers`, `workflow` | additive commands/args | no |
| Script DLL: optional workflow-table export (`XI_WORKFLOW`) + host thunks for `call`/`call_async`/`workflows()` | additive script exports (`reference/c-abi.md` §6.3); absence = single `main` | no (plugins unaffected) |
| Pack contract: reserved `$tag` key | additive | no |
| `project.json`: `workflows` block (subscribe, tags, map, lane fields) | additive | no |

All of these resolve to NULL or are ignored on an older host, so none of them
gates [ABI v13](./abi-v13.md). They are listed there so the external plugin
port can adopt them in the same pass.

## Phased implementation order

**P0a done.** [Machine directory and identity](../reference/ws-protocol.md#machine-directory-and-authjson)
and [command audit](../reference/ws-protocol.md#audit_tail) shipped. P0b owns
config history and rollback. P1 moved the temporary JSONL writer onto the journal.

**P0b done for instance, param and script history.** [Config choke point, `def_gen`, history and `rollback`](../reference/ws-protocol.md#config-history-and-rollback)
for instances, `$param:` and `$script`, scoped per project. `def_gen` is one global
counter (per-target generations are its values). NOT done in P0b (moved to P2):
workflow provenance and workflow rollback. `workflows.jsonl` only gets the `main`
entry per script swap; `used` stays empty and `wf_gen` does not move when an
instance used by the workflow changes, so a workflow-level rollback cannot restore
a configuration tuple yet. Also deferred: retention (P1).

**P0b review fixes** (post-merge review, all fixed): per-project identity +
plugin check on rollback; non-readonly `exchange_instance` routed through the
choke point (reserved script `prepare`/`commit`); tier-1 rollback inside the drain
barrier; script commit/rollback verified against the staged def; torn-tail
repair; durable, hash-verified def store; a live change always consumes a
generation (`history_error` when its write failed); `persisted` only for heads a
save wrote (working-copy removals included, resumed scratch excluded); rollback
records its own change; reinit / plugin reload record the effective def;
script replay cache refreshed; script archive from the pre-compile snapshot;
exclusive history lock; effective `set_param` values; `load_project` per
transition; explicit snapshot-failure outcome; tail reads for `history`.
Not covered by a regression test: a pending on_fault reinit racing a rollback.

**P1 done** (except pack refs, §4.2c, which is P3). [`xi.event/1` journal and `subscribe_events`](../reference/ws-protocol.md#subscribe_events--unsubscribe_events),
[segment files, retention and `events.json`](../reference/ws-protocol.md#event-journal-files-and-eventsjson).
Code: `backend/include/xi/xi_event_journal.hpp` (ring, writer, segments, retention,
replay cursor) and `backend/src/service_events.cpp` (wiring, delivery threads).
The P0a JSONL writer is gone: `control` and `config` records are journal events in
the audit segment family, and `audit_tail` reads that family. Produced kinds:
`run_result`, `control`, `config`, `lifecycle` (`boot_boundary`, `project_open`,
`project_close`, `script_swap`, `start`, `stop`, `shutdown`, `journal_gap`,
`audit_truncated`); `instance_state` / `workflow_state` / `workflow` are reserved
for P2. Journal-fed WS events: only `run_result` (built once, appended, then
broadcast with its `seq`); the other existing broadcasts (`run_started`,
`run_finished`, `health_changed`, `status`, `control_changed`, logs) are unchanged
and not journaled. Live delivery polls the ring (≤ 5 ms latency) so the producer
never notifies anyone. Per-frame cost: one `fetch_add` + one ring-slot write
under a try-flag (a slot held by a reader a full lap behind drops the event as a
`journal_gap` instead of waiting: the producer never spins);
the body built for the WS send is moved into the slot, no allocation (~30 ns per
append in `test_event_journal`). `bench_hotpath` now includes the append; on the
reference box its closed-loop mean moved ~+0.3 µs, but the gated p50 lost its
bimodal 2 µs mode (now mostly 5–6 µs against limit 3) — open, see P1 report.
Also folded in: `close_project` clears the open project's history identity, and
`config_swap_probe` lists `get_status` in `readonly_commands`.
Post-merge review fixes (P1 items of the P1/P2a review): replay use-after-free
(#1); audit deletion only after its `audit_truncated` notice's own write + flush
succeeded, re-announced if lost (#3); producer never spins on a held slot (#4);
catch-up re-lists segments at disk EOF before jumping to the ring, gated on the
writer's `written_through` (#5); cancellable, scan-bounded delivery batches and
bounded join/detach on unsubscribe / disconnect / shutdown (#6); bytes counted only
after a successful flush, flush/close errors counted and truncated (#7); the
closing drain persists its own `journal_gap` (#15); a reserved seq is lost only
when its slot was really overwritten or dropped (#16); age retention on a 60 s
writer timer plus age rotation of the open segment, main deletion errors retried
(#17); boot order from a persisted `boot_counter`, not the wall clock (#18);
startup reads only each family's newest-segment tail (#19). `bench_hotpath` now
appends a realistic run_result body with one live subscriber thread (gated p50
back at 2 µs, 5/5 runs).
Not in P1: retention of the config history store (`history/`, P0b; added
later, §2.3); observers never receive `control`/`config` events (scoping by
principal remains open, as for #13).

**P2b-1 done** (workflow definition, discovery, state, result tags). Script side:
`XI_WORKFLOW(name, XI_IN(type,key[,default]), …, XI_OUT(type,key), …)` in
`backend/include/xi/xi_workflow.hpp`, exporting the optional
`xi_script_workflows` table (`xi_workflow_abi.h`, [c-abi §6.3](../reference/c-abi.md#63-optional-script-dll-exports-polaris2));
`xi::workflows()` lists it. Host side: `backend/include/xi/xi_workflow_table.hpp`
(parse, I/O check, immortal per-name `WorkflowRt` with `wf_seq` / `wf_gen` /
use-trace bitset) and `backend/src/service_workflows.cpp` (`list_workflows`,
`workflow` + `workflow_state` journal kinds, `used_by` + `kind: "workflow"` rows
in `get_health`). A script without the table is `main` (its
`XI_INSPECT_ENTRY`); `XI_WORKFLOW(main)` replaces the entry and gets the I/O check
(`XI_SYS_BAD_IO` = −999006, `reason_code` naming the key); both = load error. Every
triggered frame still runs `main`. `run_result` (drops included) carries
`workflow` + `prov {workflow, wf_seq, wf_gen, script_generation}`; `wf_seq` is
allocated at emission (unique + gapless per boot; not a publication order —
consumers sort by it, no per-frame lock; ws-protocol.md "`wf_seq` contract"). `workflows.jsonl` gets one line per
declared workflow per swap. Hot-path cost: `wf_gen` load + `wf_seq` `fetch_add`
per run, one TLS read + relaxed load + branch per `use()`, two relaxed flag loads
at run end; `bench_hotpath` carries the delta (gated p50 2 µs, 6/6 runs, same as
before). **Deviations / deferred:** `wf_gen` bumps only on script swap (trace
growth and a used instance's `def_gen` change do not bump it yet, because that
needs a history write off the control plane; `used` in `workflows.jsonl` stays
`[]`); `state: running` only for `main` while the engine is started (resolved in
P2b-2: each workflow's own lane); the top-level `xi.health/1` state is not driven by workflow health (an
unhealthy used instance already drives it); `used_by` changes surface in
`get_health` and `workflow_state`, not as `instance_state` records; a detached
`spawn_worker`'s `use()` calls are not traced; the headless runner drives only the
legacy `xi_inspect_entry(int64_t)` and refuses other scripts with
`unsupported_in_runner`.

**P2b-1 review fixes** (skeptical review of the merge): `wf_seq` contract made
precise (above); workflow state follows the published result with the highest
`wf_seq` (one lock-free CAS; stop-suppressed results move nothing; bad-I/O frames
are not `frames_ok`); a removed / renamed used instance → `degraded`
`dependency_missing` (its trace index is retired, a recreated name gets a new one;
indices are compacted at project boundaries, so the 1024 trace capacity is per
project); the pack plane is installed at backend init (plugin-free output
workflows); the reconcile worker is joined before the journal closes; the I/O
check uses the readers' exact rule (`f64` strict, `image` needs an `xi/image`
descriptor) on one pack resolve per boundary; strict table validation and the
validated snapshot is what activates; `wf_gen` reserved before the history
appends; drop markers carry the `wf_gen` of the drop decision; `get_health`
derives from one snapshot; workflow events follow the command reply; lazy
`wf.out` + trampoline bound to its registration.

**P2b-2 done** (triggered path: subscriptions, fan-out, per-workflow lanes,
`$tag`). `project.json` `workflows` block (object keyed by workflow name):
`subscribe: [{source, tag | tags}]` + lane fields. **Lanes:** one `GroupLane` per
listed workflow, configured by the same parser as `parallelism.groups`
(project defaults → optional `"group"` template → own fields; `dispatch_threads`
is an alias of `max_parallel`), so a group IS a lane config. Without the block
nothing changes: `main` takes every frame and `parallelism.groups` + the source
`group` route exactly as before (every legacy lane runs `main`). **Fan-out:** the
sink looks up the source in a route table built at spawn, probes `$tag` only if
a subscription of that source filters, and hands the one sealed pack to every
match through `xi::wf::fan_out` (`xi_wf_subscribe.hpp`: one `retain_n` for all
extra refs + one enqueue each; one subscriber = no extra ref). Each lane keeps
its own queue/overflow; drops are charged to and tagged with that workflow.
Every run emits its own `run_result` (`workflow`, `prov.wf_seq`). `state:
running` = that workflow's lane is active. `list_workflows` gains
`subscriptions` + `lanes`; `dispatch_stats` gains `routing`, per-workflow
`workflows` blocks, `unrouted_lifetime` and `groups[].workflow`. Not started,
each accepted emit runs once per subscriber (one-shot). Timer ticks feed `main`'s
lane only. Reply-before-events now also covers `open_project`, `close_project`,
`create_project`, `discard_working_copy` and `load_project` (workflow reconciles
held across the reply, one coalesced reconcile after it); `used` lists a name
once after remove+recreate (live entry wins). **Hot path:** the legacy path gains
one `wf_mode` check under the `lanes_mu` it already takes (and no longer resolves
the source group in workflows mode); `bench_hotpath --gate` p50 2 µs unchanged
(5/5 isolated `perf_hotpath` runs); fan-out informational p50 per result 2 µs (1
subscriber) vs 10 µs (3 subscribers, closed-loop inflight=1 on the pinned single
physical core — 3 lanes' workers time-share it; the fan-out itself is one
`retain_n` + 2 copies). **Deviations / deferred:** subscription `map` (input
key renaming) is warned and ignored; the block is read at project open (no live
edit command); a listed workflow the script does not declare keeps its lane and
reports `XI_SYS_BAD_IO` `workflow_not_declared`; a workflow-scoped drain barrier
and `call`/`call_async` are P2b-3.

**P2b-2 review fix** (25-item skeptical review; supersedes the hot-path note
above). The emit path no longer takes `lanes_mu` at all — the earlier claim that
the legacy check rode "the `lanes_mu` it already takes" was wrong (it took it
twice: the mode check + `lane_for_`). Routing now reads ONE immutable
`RoutingSnap` (one atomic `shared_ptr` load per emit, then a hash lookup and tag
match outside any global lock; no PluginManager mutex either), built and swapped
only at quiescent points (start, resume, stop, project switch, script swap) with
each workflow's declaration resolved at bind time (no per-run map lookup).
Legacy (no block) is the same snapshot holding today's source→group-lane result.
CT decisions: timer ticks are the generic source `$timer` (any workflow may
subscribe; no block = `main` gets ticks as before); a subscription to a workflow
the script does not declare is reported (compile reply `unrouted_workflows`,
`dispatch_stats.unrouted_workflows`) and not routed (unrouted, no per-frame
`bad_io`); `map` stays deferred (warned at the subscription level). Also fixed:
a project switch unloads the previous script; `create_project` resets the
workflows/parallelism config; holds synchronize with an already-admitted
reconcile and `start`/`stop`/`compile_and_load` hold too; a one-shot fan-out is
one admission (whole frame drops over `max_inflight`, never crosses a script
generation); removed workflows carry `wf_gen` 0; malformed tag filters and
duplicate workflow keys are rejected; a workflow `cpu_affinity` replaces the
template's; a source rename updates subscriptions (memory + saved block); legacy
group entries keep ignoring `dispatch_threads`; `fan_out` is exception-safe; the
multi-subscriber bench no longer hangs and gains a `--fanout` core matrix.

**P2b-3 done** (calls, workflow-scoped barrier, `wf_gen` on def change).
`xi::workflow(name).call` / `call_async` (`xi_workflow.hpp`,
`service_wf_call.cpp`, `xi_wf_call.hpp`; mechanics in
[`../internals/dispatch.md`](../internals/dispatch.md) §3b): same I/O check as a
triggered run, errors returned to the caller, cycles refused, uses attributed to the
whole chain. **Decisions:** calls get **no sequence** (no `wf_seq`, no `run_result`,
no `state` change; `list_workflows` counts `calls`), so a `wf_seq` gap keeps meaning
lost delivery; the callee's `xi::result()` is returned to the caller, not adopted;
a callee crash is contained as the call's `code`; an async call ends with the scope
that started it. `commit_group {workflow}` holds only the touched workflows
(`WorkflowBarrier`, §3c there), replies `barrier` + `held_workflows` and publishes
`switching`. A used instance's new `def_gen` advances `wf_gen` at the config choke
point and is written to `workflows.jsonl` with `used` + `cause`. Also: `close_project`
unloads the script like open/create; a project switch clears the script's health
component and `@compile` / `@script` status. **Deviations / deferred:** trace growth
does not advance `wf_gen` (so a line's `used` can miss an instance first used later;
the next bump lists it); the scoped barrier falls back to the global one while not
continuous or for script instances; a partial scoped commit stops all dispatch;
subscription `map` stays deferred.

**P2b-3 review fixes** (`ws_workflow_gate.test.mjs`, `test_workflows`; mechanics in
[`../internals/dispatch.md`](../internals/dispatch.md) §3b/§3c). The scoped commit is
atomic for every workflow (`CommitGate`), and `{workflow}` alone follows trace growth;
a failed call takes back its staged sink commands; a stuck run refuses a lifecycle
command instead of being overtaken; a one-shot takes declaration and script module
together; a child of a cancelled call never runs; `wf_gen` is current before the
barrier opens and the history is written after it, one line per workflow and commit;
no generation is reused after a restart; a retired dependency no longer matches its
replacement; `call_async` refuses instead of running on the caller, `ready()` makes
progress, a fault pack propagates through a workflow call; a `commit()` that did not
take effect is detected from `get_def()`.

**P3 done** (`xi.control@1`, `xi.events@1`, pack refs). Host side
`backend/include/xi/xi_plugin_clients.hpp` (tokens, command queue, delivery threads) +
`backend/src/service_plugin_clients.cpp`; SDK helpers `xi_control.hpp`; verification
plugin `toolbox/control_probe`. **Changes against §5 / §4.2c:** both interfaces carry a
`self()` token like `xi.health@1`, because a plugin's own threads have no owner context;
`call` takes a reply callback and a timeout instead of a fixed buffer (a truncated reply
could not be asked for again) and is refused in **every** plugin entry point and host
callback, not only on dispatch workers; `subscribe` also takes a `boot_id`, so a plugin
can resume across a restart. **Lifetime:** one client per plugin *object* (a reinit gets
a new token). The adapter closes it before destroying the object: queued commands
dropped, a blocked `call` woken, a running callback waited for (~2 s); a wedged one
leaks the object and pins its DLL instead of unmapping running code. Project switch
cancels queued commands of surviving (machine) instances and drops the window's packs.
**Threads:** commands run on the control thread, at most 8 per poll tick, woken through a
loopback socket; replies and events are delivered by one thread per instance that uses
them, so nothing of a plugin runs on the control or a dispatch thread. **Bounded queue:**
the subscriber is a cursor over the journal (no copy); the bound is its lag in events
over its best so far. **Pack refs** are a side table next to the ring: no attach = one branch per
run; attach = one retain/release, two short locks. A `run_result` with `"pack"` is
published also for crashed and bad-I/O runs that attached before failing.
**Deviations / deferred:** `instance.json` `control_role` is not read yet (permissions
open, CT); the `on_fault` policy is not applied to a crashing callback
(health + `recent_errors` only).

**P3 review fixes** (`test_plugin_clients`, `test_event_journal`,
`ws_plugin_control.test.mjs`; contract in
[`../reference/c-abi.md`](../reference/c-abi.md#65-xicontrol1--a-plugin-as-a-control-client) §6.5/§6.6).
*Lifetime:* every adapter holds its own reference to the plugin DLL, so a capability
call that outlives a reload runs in mapped code; a self-targeted capability call is
refused before the provider is pinned or rebuilt; a close from inside the object's own
callback is remembered and the next close waits; `on_reply` of a blocking `call` counts
as a callback. *Events:* catch-up waits for a record the writer holds but has not
flushed; the lag bound applies from the first event; replies and events alternate;
`events_lost` frees its slot first; a fault ends the subscription for notices too and
`xi.events@1` gained `active()` (the one ABI change). *Lifecycle:* commands carry the
project generation; teardown halts the command plane before anything else, and no client
command runs after it; machine providers start after the journal and the sinks and are
destroyed before static destruction (with `--autoload-lib` every exit crashed there); faults are reported by the
control thread. *Cost:* 64 MiB over all queued commands and replies, checked before the
parse; a pack knows its pinned size; the ref table does not allocate per event and is
released by the writer thread.

**Deferred P0a review items** (from the post-merge review; fixed items: machine-dir
and credential-source startup log + fail on missing explicit dir, FE `--be-arg`
quoting, wide exe path, refused `run` reported, audit writer loss reporting /
no-throw / bounded shutdown, name cap, explicit `ok`, observer not auto-seated,
seat changes audited):

- #4 audit JSONL reachable by project-writing commands: protect machine state from project paths later.
- #9 lexical normalization of the machine dir across symlinks: accepted; operators give a real path.
- #11 audit `args` keep duplicate keys while dispatch is first-key-wins: canonicalize later.
- #13 `recent_errors` ring readable by observers: per-principal scoping later.
- #14 audit retention / disk bound: **closed in P1** (audit segment family, 256 MiB / 365 days, `audit_truncated`).
- #18 custom `exchange_instance` permission is all-or-nothing: tighten later (permissions open now).
- #19 plugin `readonly_commands` is both authorization and audit policy: tighten later.
- #20 audit conflates acceptance and outcome, no `run_id`: **closed in P1** (`control` record of a launched `run` carries `run_id`; the outcome is the `run_result` journal event with the same `run_id`).
- #21 raw args persisted without redaction: redaction later.
- #25 dispatch integration coverage: partially done (refused run, seat changes); the rest later.

**P4b done** (`acq`, save bundle, offline reproduction). Core: `get_config_gen` and what it
needs: `session` and `mark` in the history lines, and a param change that now moves every
workflow's `wf_gen` (before, two runs with different params could report the same one).
Nothing on the hot path. Toolbox: `record_save` `bundle_dir` (`bundle_writer.hpp`),
`record_replay` `emit_file`, `acq` in `mock_camera`, `folder_source` and the SDK
(`xi_frame.hpp`). Known limits: an `exchange` the script itself makes to change a
plugin's settings has no generation; files a def names and state across frames are not in the bundle
([list](../guides/save-bundle.md#what-a-bundle-does-not-hold)). Also shipped: an
autoloaded machine provider without a `--lib-config` entry gets `set_def("{}")`, so it
can subscribe before the port opens. The review that followed (never a false `reproduced`,
never real equipment) added: plugin builds, capability providers and the script's real
param values in a generation, `began_seq` / `wf_gens` on config records, a `get_config_gen`
that is complete or an error, `missing` in `list_workflows`, a bounded delivery of pending
events when an instance goes, and the `external` key of `plugin.json`.

**Deferred P1 review items** (post-merge review of P1/P2a):

- #8 audit kinds survive seat demotion (eligibility captured at `subscribe_events`) and bypass a custom role's `audit_tail` denial: per-role subscribe scoping later, with the permission tightening (CT).

```
P0 identity + audit + history ─┬─► P1 event journal ─┬─► P3 xi.control@1 + xi.events@1
                               │                     │
                               ├─► P2 state table + workflows (needs P1 to publish)
                               │                     │
                               └─► P4a machine override ──► P4b save bundle + repro
                                         (needs P0)           (needs P2 prov, P3 events)
```

| Phase | Contents | Depends on |
|---|---|---|
| **P0** | machine dir; `auth.json` principals and roles; command-audit hook at the dispatch shell; `apply_config_change_` choke point + `def_gen`; content-addressed history + `workflows.jsonl` + script archive; `rollback` | — |
| **P1** | `xi.event/1` journal: ring, writer, segments, retention (§4.2a), `subscribe_events` with catch-up, backpressure (§4.2b); WS events fed from the journal; audit records move onto it | P0 |
| **P2a** — **shipped** | instance state rows + `xi.health@1` + core fill-ins + `fault_streak` + `instance_state` journal kind | P0, P1 |
| **P2b** | **P2b-1 shipped** (table + I/O check + `main` fallback, `list_workflows`, use-trace, workflow state, `wf_seq` + `wf_gen` + `prov`); **P2b-2 shipped** (subscriptions + `$tag` + zero-copy fan-out + per-workflow lanes); **P2b-3 shipped** (`call`/`call_async`, workflow-scoped barrier, `wf_gen` on def change). Full scope: workflows: `XI_WORKFLOW` table + I/O check + `main` fallback, subscriptions + fan-out + per-workflow lanes, `call`/`call_async`, `list_workflows`, use-trace, workflow state, workflow-scoped barrier; `wf_seq` + `wf_gen` + `prov` on run_result | P0 (gens), P1 (publication) |
| **P3** — **shipped** | `xi.control@1` (pseudo-connection reply routing, deadlock rule, plugin principals); `xi.events@1` + pack refs (§4.2c) + `xi::result_attach` | P0, P1 |
| **P4a** | machine override merge, `layer`/`layers`, collision warnings — **shipped** | P0 |
| **P4b** — **shipped** | `xi.frame/1` `acq`; save-bundle convention in `record_save`; offline reproduction qa acceptance | P2, P3 |

P4a can run in parallel with P1–P3. Each phase updates its home docs in the
same commit (`reference/ws-protocol.md`, `reference/c-abi.md`, the contract
pages, `new_gen/04-health-contract.md`). This page graduates to `internals/`
when P2 ships.

## Open questions

1. **Built-in roles beyond `observer`/`control`.** Should an `operator` preset
   ship? CT has said "open now, tighten later", so P0 ships only the two.

Resolved since the first draft: a shared camera feeding several flows is one
source instance subscribed by many workflows (§1.2). The result provenance
field is named `prov`, not `$prov` (§1.3).
