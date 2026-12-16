# Health / State Contract

| Field | Value |
|---|---|
| **Date** | 2026-07-02 |
| **Status** | Design + landed on `polaris/health-contract` (adoption-map item 10 / triage Bucket E) |
| **Implements** | [`01-xinsp3-architecture.md`](./01-xinsp3-architecture.md) change #2; [`03-adoption-map.md`](./03-adoption-map.md) item 10 |
| **Consolidates** | the one recurring ask of four reviews (01 #9, 02 I.9, 03, 05) — a canonical health/state contract owned by core |
| **Schema** | `xi.health/1` |

## Why this exists

Four independent reviews asked for the same thing: **one canonical read of "is
the system healthy, and if not, which part isn't."** Today a client has to
stitch that answer together from side channels — `dispatch_stats`
(`last_emit_age_ms`, queue drops), `get_state` (per-instance `created/active/faulted`),
the sticky `status` map, `recent_errors`, `metrics`, `watchdog_status`. Each was
added for its own reason; none is the whole picture, and every consumer infers
liveness differently (review 10's finding: the primary dev client ignores the
run-outcome lifecycle entirely).

This contract is the coherence primitive the triage flagged as the one deferred
item that fails the plugin test — it is genuinely **core-shaped**. It does not
add a new signal; it **subsumes the existing ones under one small, versioned
surface** the FE supervisor, HMI, extension, and headless runner can all read
the same way.

It is deliberately small: a state enum, a component list, and a set of reason
codes. It is **not** an observability platform. Metrics history, retention,
dashboards, and alerting policy remain plugin territory (see *Non-goals*).

## The top-level state machine

One process-wide state, owned by core:

```
   boot ──open──► project_loaded ──start──► running ⇄ degraded
    ▲   ◄─close──┘        ▲    ▲              │  │        │
    │                     │    └────drain─────┘  │        │
    └──────drain──────────┘   (draining) ◄───────┴────────┘
                                     │
   (any state) ─fatal─► fault ─exit+respawn─► boot (fresh process)
```

| State | Meaning |
|---|---|
| `boot` | Process is up; no project loaded. The initial state. |
| `project_loaded` | A project is open (instances constructed); dispatch is **not** running. |
| `running` | Continuous dispatch is live and every component is healthy. |
| `degraded` | Running, but something the line needs is not right: a failed script, a caught plugin crash, an instance that does not run, a source that is off or silent although it should not be. |
| `draining` | A stop / lifecycle op is quiescing the dispatch pool (joining workers, draining queues). Transient. |
| `fault` | An unrecoverable condition (watchdog hard trip). The backend exits for the FE to respawn — the only exit from `fault` is a fresh process, which starts again at `boot`. |

### Legal transitions

Each row is one legal edge and the lifecycle event that drives it. `running ⇄
degraded` is **derived** (see below); every other edge is driven by an explicit
lifecycle verb.

| From | To | Trigger |
|---|---|---|
| `boot` | `project_loaded` | `open_project` / `load_project` succeeds |
| `project_loaded` | `project_loaded` | opening a different project (re-open) |
| `project_loaded` | `boot` | `close_project` |
| `project_loaded` | `running` | `start` (dispatch pool spawned) |
| `running` | `degraded` | *(derived)* the script fails **or** an instance takes a runtime fault while running |
| `degraded` | `running` | *(derived)* all runtime degradations clear |
| `running` / `degraded` | `draining` | `stop`, a partial `commit_group`, or `close_project`. (Other lifecycle ops hold the lanes for a moment; the state stays `running`.) |
| `draining` | `project_loaded` | drain complete, project still open (`stop`, partial commit) |
| `draining` | `boot` | drain complete + project closed (`close_project` while running) |
| `running` / `degraded` | `project_loaded` | re-open drops the run without a distinct drain phase |
| any of the above | `fault` | watchdog hard trip / unrecoverable |
| `fault` | `boot` | **only** via process exit + FE respawn (a fresh process) |

The machine is **enforced but not fragile**: an undocumented transition is
applied anyway and logged to stderr (a dev signal that this table drifted from a
call site), never dropped or wedged. The documented table is the contract; the
implementation flags deviations rather than trusting memory.

### `running ⇄ degraded` is derived, and never touches the per-frame path

`degraded` is not set by a command. While the state is `running` or `degraded`,
core recomputes it from the health inputs it owns:

- the **script** component is `failed`, or
- **any instance** carries a fault (a caught `process()` crash, a quarantine, the plugin's own
  report) or **does not run at all** (`load_failed`, or `prepare_failed` / `asset_missing` after an
  open, a reload or a reinit), or
- a **source** does not do what it declared (`source_off`, `source_silent`), or makes frames that nothing
  inspects (`not_inspected`), or
- an **output** did not take the last pack that was pushed to it (`undelivered`).

A def that is refused while the plugin goes on with the one it had is also `prepare_failed`, but
does not count: an edit that fails must not alarm a line that inspects. (Until 2026-12-17 the two
were not told apart, and a line whose camera was missing after a boot said `running`.)

The inputs are updated only on rare events — a compile/load outcome, the SEH
fault boundary catching a plugin crash — and the sources four times per second in the main loop. **A per-frame verdict never touches
health.** The hot path records a verdict and returns; only a *fault* (the caught
exception path, off the common path) marks a component degraded. Health updates
are an atomic state word plus a mutex-guarded map touched on lifecycle/fault
events — never per frame.

## The component model

A component is `{ kind, name, health, reason_code, since_ms }`:

- `health` ∈ `ok` | `degraded` | `failed`
  - `ok` — functioning.
  - `degraded` — a **runtime** fault: it ran and then faulted, but the system
    keeps it in service (this is the seed for adoption-map item 14's quarantine
    policy).
  - `failed` — it could not be brought into service (compile error, prepare/
    commit failure).
- `reason_code` — a short machine token (see below); empty when `ok`.
- `since_ms` — wall-clock ms timestamp when this health was entered (a consumer
  computes age as `now − since_ms`, matching the `status` channel's `ts_ms`).

### Component kinds and where their truth lives

The contract deliberately **does not duplicate** state that another core owner
already holds authoritatively — that hand-synced duplication is exactly the
failure mode the v3 architecture exists to kill (and the concrete bug the
instance-state map hit before it was moved into the PluginManager). Instead:

| Kind | Health source | Stored in the health registry? |
|---|---|---|
| `script` | compile/load outcome (`compile_and_load` / `unload_script`) | **yes** — one well-defined component, one choke point |
| `instance` | the instance state row (P2a, below): core `lifecycle`, the plugin's `xi.health@1` report and the core fill-in, merged worst-wins | **yes** — the row (lifecycle, plugin slot, core slot, custom); the base `InstState` stays in the PluginManager and is folded in at query time as a backstop |
| `group` | the dispatch lanes (`g_eng.lanes`) — a lane exists ⇒ `ok` | **no** — derived at query time |
| `source` | `TriggerBus::source_emit_ages_us()` — the existing emit-age tracking | **no** — derived at query time; **no second staleness tracker is built** |

So the registry stores the top-level state, the script's health, and one row
per instance (the old runtime-fault overlay became the row's core slot). Everything else is read from
its existing owner when `get_health` is answered, so it cannot drift.

Instance `health` is derived from the row's effective `service` (below):
`ok` → `ok`, `degraded` → `degraded`, `fault`/`unavailable` → `failed`. Sources report their `last_emit_age_ms`.
**Core does not invent a staleness threshold** (the expected rate is source-specific): a source
that declares one ([`xi.source@1`](../reference/c-abi.md#68-xisource1--what-a-source-declares)) is
held to it, every other one is `ok`.

### Reason codes

| `reason_code` | Kind | Meaning |
|---|---|---|
| `plugin_fault` | instance | a caught `process()` / `exchange()` crash (SEH or C++ throw); the instance stays in service, `degraded` |
| `quarantined` | instance | `on_fault=refuse` (or a reinit that escalated) pulled the instance from service → `unavailable` / `failed` (item 14) |
| `prepare_failed` | instance | `prepare` / `commit` / `set_def` failed → `fault` / `failed`. After an open, a reload or a reinit that means: the instance does not run, and keeps its def |
| `load_failed` | instance | the instance could not be created (skipped at project open, lost in a hot reload / rebuild) → `fault` / `failed` |
| `asset_missing` | instance | the configured def names an [asset](../reference/assets.md) that is not there, so the instance does not run → `failed`. Or the plugin runs a def whose asset cannot be kept: a recovery would go back to the def before it |
| `fault_streak` | instance | opt-in: N consecutive fault-pack replies → `degraded` |
| *(plugin token)* | instance | a plugin's own `xi.health@1` reason (`link_down`, `session_failed`, …), `origin: plugin` |
| `source_off` | source | it is off although it should be on (`auto_start` is set, or a fault ended its thread) → `degraded`; off because somebody stopped it, or nobody started it, is `ok` with `on: false` |
| `source_silent` | source | it is on and made no frame for longer than its declared `max_gap_ms` → `degraded`, until the next frame |
| `undelivered` | instance | the last pack a script pushed to it was not taken: it answered with a fault, crashed, is out of service or has no pack door → `degraded`, until it takes a pack again, is rebuilt, removed, or switched off by an operator (its def has the mark of a [sticky key](../guides/plugin-conventions.md)). Without another push nothing proves that it is well, so it stays. Looked at 4 times per second: an output that took the next pack within that time is only in `run_result`. Any worse reason of the instance, and one that the plugin reports itself, goes first |
| `not_inspected` | source | it makes frames and no workflow takes them → `degraded` |
| `compile_error` | script | the last `compile_and_load` failed to build or load → `failed` |
| `watchdog_trip` | *(state)* | the fatal transition to `fault` |

The list is intentionally short and additive — a new code is a doc + a constant,
never a wire break.

## Wire surface

Two additions, both **additive** — existing clients are unaffected, and every
client already tolerates unknown events (review 10).

### Command `get_health`

Point-query snapshot, same role/shape family as `dispatch_stats` /
`image_pool_stats` / `metrics`. No arguments.

```json
{
  "schema": "xi.health/1",
  "state": "degraded",
  "since_ms": 1751430000123,
  "boot_id": "9f3c…",
  "station_id": "line3-cell2",
  "components": [
    { "kind": "script",   "name": "inspect.cpp", "health": "ok",       "reason_code": "",             "since_ms": 1751429990000 },
    { "kind": "instance", "name": "cam0",        "health": "degraded", "reason_code": "plugin_fault", "since_ms": 1751430000123, "crash_count": 3 },
    { "kind": "instance", "name": "sink0",       "health": "ok",       "reason_code": "",             "since_ms": 0 },
    { "kind": "group",    "name": "default",     "health": "ok",       "reason_code": "",             "since_ms": 0, "queue_now": 0, "running": 1, "dropped": 0 },
    { "kind": "source",   "name": "cam0",        "health": "ok",       "reason_code": "",             "since_ms": 0, "last_emit_age_ms": 41 }
  ]
}
```

`since_ms` at top level is when the current state was entered. `boot_id` /
`station_id` mirror the run-outcome identity slice already stamped on every
result. Instance / group / source entries carry a few extra derived fields
(`crash_count`, `queue_now`/`running`/`dropped`, `last_emit_age_ms`) so a
consumer need not also poll `get_state` / `dispatch_stats` for the common case —
the whole point is one read.

### Event `health_changed`

Emitted on every **top-level state transition** and on every **runtime-fault
overlay / script health change** (the caught-fault and compile-outcome paths). It
carries the current state, and — when a component changed — the component:

```json
{ "type": "event", "name": "health_changed",
  "data": { "schema": "xi.health/1", "state": "degraded", "since_ms": 1751430000123,
            "component": { "kind": "instance", "name": "cam0", "health": "degraded", "reason_code": "plugin_fault" },
            "ts_ms": 1751430000123 } }
```

```json
{ "type": "event", "name": "health_changed",
  "data": { "schema": "xi.health/1", "state": "running", "since_ms": 1751429990000, "ts_ms": 1751429990000 } }
```

A pure state transition (e.g. `start` → `running`) carries no `component`. The
event is a **low-latency accelerator**; `get_health` is the delivery guarantee
(a client re-pulls it on connect, exactly like `status`). A refused def is not pushed while
the plugin runs on with the one it had (it surfaces in the next `get_health` and already has
`status` + `get_state`); the event stream is for what concerns the line, keeping it low-noise.

## Instance state rows (P2a)

Shipped from [production-ready-core §1.1](../roadmap/production-ready-core.md#11-instance-state-table).
Each instance has one row in the registry (`xi_health.hpp`, `HealthRegistry::Row`):

| Field | Values | Writer |
|---|---|---|
| `lifecycle` | `starting` / `warming` / `ready` / `stopping` | core only |
| `service` | `ok` / `degraded` / `fault` / `unavailable` | the worse of the plugin slot and the core slot |
| `origin` | `plugin` / `core` | which slot holds `service` (ties and `ok` say `core`) |
| `reason_code` | short machine token | whoever holds `service` |
| `detail` | free text | the plugin, only while `origin` is `plugin` |
| `custom` | free token (`calibrating`, `homing`) | the plugin; the core attaches no meaning |
| `since_ms` | wall ms when `service`/`origin`/`reason_code` last changed | core |

`used_by` (P2b-1) lists the workflows whose runtime use-trace contains the
instance (served by `get_health`; empty until a workflow has run and `use()`d it).
Workflows also get their own `kind: "workflow"` rows whose health is propagated
from the instances they use (see [`list_workflows`](../reference/ws-protocol.md#list_workflows)).
Within one `get_health` reply, `used_by` and the workflow rows come from one
workflow snapshot, and the workflow rows are derived against the instance rows
that same reply lists (PM fault / starting overlay included), so the reply never
contradicts itself. Workflow health is a projection only: it is **not** folded
into the top-level system state.

**Lifecycle.** `create_instance` → `starting`; a successful `set_def` / commit
(`InstState::Active`) → `ready`; a failed one (`Faulted`) → `starting` plus core
`fault`/`prepare_failed`. A `prepare_instance` call in flight is `warming` and
returns to the prior value when it ends. Project open, hot reload
(`recompile_project_plugin`), `rebuild_plugins` and `discard_working_copy` move
the affected instances `stopping` → `starting` → `ready`; an instance that did
not come back keeps a row with `fault`/`load_failed`, and instances skipped at
open get one too. Only a real load failure counts: a warning naming an
instance folder of the opened project that has no live adapter. Manifest or
machine-override warnings on a loaded instance, plugin labels, group names,
orphaned overrides and `project.json` phantoms do not create rows. A
successful reload/reopen hands each instance a **fresh adapter**, so its core
slot is reset (an old quarantine or `fault_streak` does not carry over) unless
the reloaded def was rejected (`prepare_failed`). A **failed** open (missing
folder, seeding failure) leaves the surviving project's rows as they were
(outage, custom token) and returns them from `stopping`; only rows whose
instance really vanished are removed. `start` re-derives the top state from the
existing rows, so an outage reported while merely loaded lands as `degraded`. An `on_fault=reinit` rebuild passes `stopping` → `starting` →
`ready` (clearing the plugin slot: a fresh plugin object). Remove, rename and
project close end the row with a final `removed: true` record.

**Plugin self-report** ([`xi.health@1`](../reference/c-abi.md#64-xihealth1--plugin-service-self-report)):
`self()` inside an entry point gives a token (the instance's owner id) that stays
valid until the instance is destroyed; `report(self, service, reason, detail)`
writes the plugin slot, `set_custom(self, token)` the custom token. Identical
repeats are a compare under the registry mutex and emit nothing. A stale token
returns `-1`. The adapter binds its owner id to its name when it adopts the id,
which happens **before** the initial `set_def`, so a report from inside
`set_def` (or from a reconnect thread right after load) is kept; a reload's
resync drops only plugin fields written by a token that is no longer bound (a
dead plugin object). Owner ids are never reused, so the token doubles as a
generation tag: resolving the token and changing the row happen under one
registry lock, `remove` drops every token bound to the row, and a late report
from a removed or unloaded instance returns `-1` instead of re-creating the
row. A reporting thread never looks up or holds an adapter, so it cannot keep
one alive past its DLL unload. `reason` is clipped to 64 bytes and `detail` to
512 bytes on a UTF-8 character boundary.

**Core fill-ins** write the core slot: caught crash (`degraded`/`plugin_fault`),
quarantine (`unavailable`/`quarantined`), prepare/commit failure
(`fault`/`prepare_failed`), load failure (`fault`/`load_failed`), and the opt-in
inferred outage. **Worst wins** (`ok < degraded < fault < unavailable`, tie →
core): a plugin cannot clear a core crash or quarantine by reporting `ok`; those
clear through commit, reinit or reload, as before. An active quarantine is
never downgraded by another core write: a crash or a failed re-commit
(`prepare_failed`) on a quarantined instance leaves it `unavailable`/`quarantined`
(the adapter is still gated) until a successful commit, reinit or reload.

**`fault_streak` (opt-in).** `instance.json` `"health": {"fault_streak": N}`
makes N consecutive `xi.fault/1` replies from the instance's pack door (the
script's `xi::use(name).process(...)`) set core `degraded`/`fault_streak`; the
next non-fault reply clears it. It never overrides a stronger core value. Off
(the default) costs one branch on a cached int per `process()`; on, one `$fault`
key probe plus one relaxed counter op. No time-based inference: the watchdog
stays the only timer. Only the latch/clear edges reach the registry, and the
edge handler re-reads the counter under the registry lock and publishes what it
is now, so edges from concurrent workers published out of order cannot leave a
stale `fault_streak`. Hot reload, `rebuild_plugins` and `recompile_project_plugin`
all keep the configured N.

**Publication coalescing (flood resilience).** A plugin-originated change
(`xi.health@1` `report` / `set_custom`) updates the row at once — `get_health`
always reads the latest state, and the top `running`/`degraded` flip is
re-derived immediately — but its *publication* (the `instance_state` journal
record and any `health_changed`) is rate-limited per row: at most one per row
per 50 ms. A change inside the window only marks the row pending and bumps its
`coalesced` counter (a compare + store under the registry lock; no queue —
pending is one flag per row); a registry flusher thread publishes the row's
FINAL state when the window ends, with `coalesced` = the number of changes
folded into that record (`0` = none). `health_changed` fires only if the
legacy view differs from what was last projected, so a link that bounced and
came back inside one window yields a journal record (`coalesced > 0`) but no
WS event. Core changes (lifecycle, crash/quarantine, prepare/load failures,
fault_streak) publish immediately and carry any pending plugin change with
them. Before this, a plugin flipping state on every loop pass from 3 threads
produced one journal record + one WS broadcast per flip; the outbound queue
filled faster than it drained and `get_health` replies sat behind it for
over 60 s.

**Publication.** Every published row change (see coalescing above) appends one `instance_state` event to the host
event journal (`subscribe_events`, written under the registry lock so journal
order is change order). `health_changed` stays the WS projection: it fires when
the derived `health`/`reason_code` or the top state moves, not for
lifecycle-only/`custom` changes and not for `prepare_failed`/`load_failed`.
Top-level `running ⇄ degraded` now also counts plugin-reported outages and
`fault_streak`; prepare/load failures still do not drive it.
The WS `health_changed` broadcast is sent inline on the thread that caused the
change (`send_text` is a non-blocking, thread-safe enqueue), so a command's
`health_changed` always precedes that command's `rsp` on the wire (e.g. the
script component's event from `compile_and_load`). The FE mirror file write
(with its flush) runs on one background thread, never on the changing thread
(often a dispatch worker): the change marks the mirror dirty and the thread
rewrites it once per wake-up. The fatal `fault` state writes the mirror inline
because the process exits next.
## Non-goals (plugin territory, on purpose)

- **Metrics history / retention / dashboards** — `get_health` is a point-query
  snapshot; a plugin subscribes and stores.
- **Alerting / staleness thresholds** — core reports `last_emit_age_ms`; the
  consumer decides what "too stale" means (rate is source-specific).
- **Per-frame telemetry** — that is `metrics`; health never touches the hot path.
- **Recovery / quarantine policy** — the contract *marks* an instance
  `degraded` on a runtime fault; the reuse/re-init/refuse decision is
  adoption-map item 14, now landed on top of this overlay (see below).

## Quarantine policy (adoption-map item 14)

The overlay above is the *seed*; item 14 is the *decision* built on it. When a
plugin instance's `process()`/`exchange()` faults and the SEH boundary catches it
(`service_sinks.cpp` `use_process_inline_`), a per-instance **`on_fault`** policy
decides what happens next:

| `on_fault` | Behavior | Health | For |
|---|---|---|---|
| `reuse` *(default)* | fault logged; instance stays in service | `degraded` / `plugin_fault` | stateless operators — nothing changes vs. pre-item-14 |
| `reinit` | instance torn down + re-created + re-prepared from its last committed config by the control thread, dropping in-flight state; frames meanwhile get `$fault: "instance_recovering"` and are counted (`skipped_recovering`) | `degraded` while faulted → clears on a clean rebuild | stateful plugins whose invariants may be corrupted mid-mutation |
| `refuse` | instance pulled from service; subsequent `process()` calls fail fast (rc `-3`) without entering plugin code | `failed` / `quarantined` | plugins where a wrong-but-not-crashing result is worse than no result |

**Declaration.** `on_fault` is a per-plugin default in `plugin.json`
(`"on_fault": "reinit"`) with a per-instance `instance.json` override — exactly
where the other dispatch knobs live (`reentrant`/`sink` in `plugin.json`,
`max_concurrency`/`group` in `instance.json`). Absent/unknown ⇒ `reuse`, so the
change is pre-1.0 compatible: nothing changes unless a plugin or instance declares
otherwise. See the plugin authoring guide and `ws-protocol.md`.

**Enforcement rides the existing lifecycle.** A `reinit` rebuild reuses the same
create → `set_def` steps as the plugin-reload path (`make_adapter_guarded_`), done
**in place** on the live adapter and **serialized by the instance's `CallScope`
gate** (so no `process()` runs concurrently on it and the `shared_ptr` other
dispatch workers hold stays valid) — it does not invent a second lifecycle. A
rebuild that fails keeps the old instance live (corrupt-but-runnable) and, after
`kReinitEscalateAfter` = **3** consecutive failures, escalates to `refuse` so a
persistently-unrebuildable instance stops thrashing the lifecycle every frame.

**Cost.** The check is off the non-fault path: the refuse fail-fast gate is a
single already-loaded atomic on the adapter (the natural home — the per-instance
gate already lives there), and the policy consultation itself happens only in the
rare caught-fault branch. A per-frame verdict never touches any of this.

**Re-enable** uses the existing operator surface — re-committing an instance's
config (`set_instance_def` / `commit_group`, which set it `Active`) lifts the
quarantine and clears the overlay. No new command; a reload/recompile also
produces a fresh, un-quarantined adapter.

## What this subsumes

| Existing signal | Relationship to the contract |
|---|---|
| `get_state` (per-instance `created/active/faulted` + `crash_count`) | promoted into the component list as instance health; `get_state` stays for a single-instance point query |
| `status` sticky map (`@compile`, `@script`, per-instance) | free-form operator text; the contract adds the **structured** health projection (enum + reason code) alongside it |
| `dispatch_stats` `last_emit_age_ms` / per-source ages | surfaced as `source` components (no second tracker) |
| `dispatch_stats` group queue/running/dropped | surfaced on `group` components |
| `watchdog_status` trips | the fatal path drives the `fault` state |

None of these are removed — the contract is the one coherent read *over* them,
and new consumers should prefer it.
