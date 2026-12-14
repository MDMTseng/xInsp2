# Production-ready core — state, audit, overrides, event stream, plugin control

> **Status:** design only (2026-12-15). Nothing here is built. It covers items
> 1–5 of the [production-readiness supplement](./README.md#production-readiness-supplement-2026-12-14)
> as one design, because they depend on each other: state changes travel on the
> event stream, audit needs identity, and provenance needs the config history.
> Roles and principles: [`../architecture-roles.md`](../architecture-roles.md).
> CT decisions of 2026-12-14 are binding and are quoted as **CT**.

## Ground rules

These apply to every section below.

- **General concepts only.** The core knows *instance*, *image source*, *slot*
  and *def*. It does not know "camera", "recipe", "PLC" or "exposure". A per-machine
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

## 1. State model: instance state table, flow slots, result tags, shared scope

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
| `scope` | slot name or `shared` (see §1.2) | core, from config |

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

**BE death cannot be self-reported.** It shows up as a break in the stream: a
new `boot_id` on reconnect, `fe_status: down` from the FE, and the comms
sidecar's death telegram to the PLC. The core does not try to fill this gap.

### 1.2 Flow slots on dispatch groups

**CT:** the core manages slots. It knows each slot's boundary, member
instances and shared scope. It owns slot state, switch scope and health
propagation. Computation inside a slot and aggregation across slots stay in
script or plugin.

**Can a dispatch group be the slot? Yes. A slot is a dispatch group, 1:1,** with
three gaps to close. What already fits:

- A group is already a trigger boundary. Each `TriggerEvent` is stamped with its
  emitting source's group (`xi_trigger_bus.hpp:52`). The group owns its lane,
  queue, workers and `result_order` (`xi_project_model.hpp:107–125`,
  [`../internals/dispatch.md`](../internals/dispatch.md) §3).
- Every instance already has an `instance.json` `"group"` field
  (`InstanceInfo::group`, `xi_project_model.hpp:45`).
- `commit_group` already takes `"group"` as a target selector
  (`service_cmd_dispatch.cpp:472–515`).

The gaps, and what this design adds for each:

1. **Membership of non-source instances.** Today `group` only routes the
   triggers of *sources*. A processing instance's `group` has no meaning,
   because the script can `use()` any instance. **Added:** when the project
   declares `parallelism.groups`, an instance's `group` makes it a *member* of
   that slot. An instance with no `group` is in the **shared scope**. Projects
   without `groups` get one implicit slot, `default`, that holds every
   instance, which is today's behaviour.
2. **Which slots use a shared instance.** The core has to know this to
   propagate health. Tracking `use()` calls at runtime would put a set insert
   on the hot path, so the core does not do it. **Added:** by default a shared
   instance affects every slot. An optional `"used_by": ["slotA","slotB"]` in
   `instance.json` narrows that. The cost is zero.
3. **The drain is global.** `commit_group` quiesces every lane
   (`quiesce_dispatch_for_lifecycle_op_`). **Added:** a per-slot barrier. Close
   one lane's intake, drain its running workers (lanes already count them for
   `dispatch_stats`), commit, reopen. The other slots keep running. Detached
   one-shot runs (`g_eng.inflight`, `cmd:run`) carry the event's group, so the
   barrier must drain those too. Until it does, a slot-scoped commit falls back
   to the global barrier. That fallback is correct, only coarser.

**Slot state** is derived. It is never set by a command.

| State | When |
|---|---|
| `ready` | every member is `ready` and the lane is not dispatching |
| `running` | the lane is dispatching and every member and used shared instance has `service: ok` |
| `switching` | a slot-scoped barrier is open on this lane |
| `degraded` | running, but a member or used shared instance is not `ok`/`ready` |

The top-level `xi.health/1` state aggregates over slots. It is `degraded` if
any slot is `degraded`. The existing derived rule (script failed or an instance
faulted) still holds. Slot rows appear in `get_health` as `kind: "slot"`. Their
changes go on the event stream as `slot_state`.

**Switch scope.** A product changeover is just "switch every slot at once".
More often only some slots attach, detach or replace instances. `commit_group`
takes `"slot"` (an alias of `"group"`) and scopes the barrier to that slot's
lane. Two rules come from the shared scope:

- A slot-scoped commit may only touch that slot's own members.
- Committing a shared instance widens the barrier to every slot that uses it
  (`used_by`, or all slots). The reply lists the slots that were held.

**Shared scope.** Slots run independently but may share plugins (a camera, a
PLC gateway). A shared instance's config is held by the shared scope only. If
one physical device needs different settings per slot, the plugin keys them by
slot id itself. The script reads the current slot via `xi::current_slot()`,
taken from the event's existing `group`, which adds no cost. Aggregation across
slots is not a core concept. A script or plugin does it when needed.

### 1.3 Result tags: per-slot sequence and provenance

**Today.** `run_result` (`xi.run-outcome/1`, `service_result.cpp:234–280`)
carries `run_id`, `trigger_id` (when present), `boot_id`, `station_id`,
`inspection_id`, `script_generation`, `class` and `reason_code`
([`run-result.md`](./run-result.md) §Fields).

**Added**, all optional and omitted when unknown:

| Field | Meaning | Per-run cost |
|---|---|---|
| `slot` | the slot (dispatch group) that ran it | already on the event |
| `slot_seq` | per-slot counter, gapless per boot, assigned where `run_id` is assigned. Drops get one too (they already emit `XI_SYS_DROPPED`), so a gap seen by a consumer means **lost delivery**, not a dropped frame. | one relaxed `fetch_add` on a per-lane counter |
| `slot_gen` | the slot's config generation at run start (see below) | one relaxed atomic load |

**Provenance stays by reference.** CT's `$prov` is "this slot's version plus
the versions of the shared instances it used". Writing that set on every result
would cost a string build per frame. Instead:

- Every successful def change bumps that instance's `def_gen` (§2.3).
- A slot's `slot_gen` bumps whenever a member's `def_gen` changes, a shared
  instance it uses changes, membership changes, or the script generation
  changes.
- The config history (§2.3) maps each `slot_gen` to the full tuple:
  `{script_generation, members: {name: def_hash}, shared: {name: def_hash}}`.

So a result carries `slot` + `slot_gen`, and `get_config_gen {slot, gen}` (or
the history files) expands them. The run_result field is named `prov`, an
object `{slot, slot_seq, slot_gen}`. It is *not* the pack-plane `$prov` hop
chain (`xi_pack_contract.hpp`), which records which producers a pack passed
through. The two names live in different namespaces (a WS event field vs a pack
key). See [Open questions](#open-questions).

The `slot_gen` read is taken at run start. A `commit_group` runs under a drain
barrier, so no run spans it. A plain `set_instance_def` (CallScope-gated, no
barrier) can land mid-run. The result then reports the generation that was
current at run start, as `script_generation` already does (snapshotted at run
start, `service_inspect.cpp:109`).

### 1.4 Result semantics while the BE is alive

- **Slot `switching`:** that lane takes no new runs, and triggers queue under
  the lane's existing `queue_depth`/`overflow` policy. An overflow emits the
  existing `XI_SYS_DROPPED` with its `slot_seq`. Runs after the commit carry
  the new `slot_gen`.
- **Source `unavailable`:** no triggers, so no results. The slot shows
  `degraded` with the source's `reason_code`. The core never synthesizes
  results for frames that did not arrive.
- **Dependency outage during a run:** the script sees fault packs and decides.
  The core does not turn health into NG.

---

## 2. Authentication, core-written audit, config history and rollback

### 2.1 Identity

**Today.** `--auth=SECRET` is one shared bearer token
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
  on slots but not `compile_and_load`. Taking the seat by force requires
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
- **Slot generations:** `history/slots.jsonl` records
  `{slot, slot_gen, script_generation, members, shared}` as hashes. This is
  what §1.3 provenance expands to.
- **Script generations:** at the swap point where `script_generation` bumps
  (`service_cmd_script.cpp:375`), the core records the script source hash and
  DLL hash. The source tree is archived once per hash so that the run can be
  replayed offline (§3.3).
- **Rollback:** `rollback {instance | slot, to_gen}` reads the snapshot and
  applies it through the normal `prepare` → `commit_group` path. It is audited
  as `op: rollback`. Rollback does not bypass the barrier.
- **Persistence boundary:** history records the *live* config, whether or not
  it has been saved. Each entry is marked `persisted: false` until a working-copy
  commit or save writes it to the project.

---

## 3. Machine base override, per-frame actual settings, save bundle

### 3.1 Machine base override (core merge)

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
  kept and reported as orphaned. `rename_instance` moves the override file.
- **Hot-path cost:** none. The merge runs only on load and on `set_def`.

### 3.2 Per-frame actual settings: contract only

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

**CT:** acceptance means **offline verdict reproduction**. Saved images +
def snapshot + script version, run through batch, must give the same OK/NG.
Re-applying camera settings on the real machine is only a helper. Lighting,
the part and ambient light cannot be reproduced.

- The saving plugin (`record_save`, or a product save plugin) stores the frame
  pack (including `acq`), the run's `prov` (`slot`, `slot_gen`) and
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
  | `slot_state` | §1.2 slot changes |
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

- `run_result` / `instance_state` / `slot_state` / `lifecycle`: keep up to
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
| `slot_seq` | one relaxed `fetch_add` | always (when slots exist) |
| `slot_gen` read | one relaxed atomic load | always |
| journal append | one `fetch_add` + one ring slot write (replaces the direct WS send) | always |
| `fault_streak` inference | one `$fault` key probe + counter per `process()` | only with the opt-in `health.fault_streak` |
| pack ref in event | one retain/release | only when the script attaches |
| health self-report, audit, history, override merge, control | 0 | control plane only |

Re-measure `perf_hotpath` before and after phase P1. The journal append is the
only always-on addition of any size.

## ABI and contract impact

| Change | Kind | Bump? |
|---|---|---|
| `xi.health@1` (plugin self-report) | new host-published iface | no |
| `xi.control@1` | new host-published iface | no |
| `xi.events@1` | new host-published iface | no |
| `xi.health/1` rows: `lifecycle`, `service`, `custom`, `origin`, `scope`, `kind: slot` | additive contract fields (legacy `health` derived) | no; `/2` later drops `health` |
| `xi.run-outcome/1`: `prov {slot, slot_seq, slot_gen}` | additive | no |
| `xi.frame/1`: optional `acq` | additive contract entry | no |
| `xi.event/1` envelope | new contract | n/a |
| `instance.json`: `used_by`, `health.fault_streak`, `control_role` | additive manifest keys | no |
| WS: `subscribe_events`, `rollback`, `get_config_gen`, `clear_override`; args `layer`, `layers`, `slot` | additive commands/args | no |

All of these resolve to NULL or are ignored on an older host, so none of them
gates [ABI v13](./abi-v13.md). They are listed there so the external plugin
port can adopt them in the same pass.

## Phased implementation order

```
P0 identity + audit + history ─┬─► P1 event journal ─┬─► P3 xi.control@1 + xi.events@1
                               │                     │
                               ├─► P2 state table + slots (needs P1 to publish)
                               │                     │
                               └─► P4a machine override ──► P4b save bundle + repro
                                         (needs P0)           (needs P2 prov, P3 events)
```

| Phase | Contents | Depends on |
|---|---|---|
| **P0** | machine dir; `auth.json` principals and roles; command-audit hook at the dispatch shell; `apply_config_change_` choke point + `def_gen`; content-addressed history + `slots.jsonl` + script archive; `rollback` | — |
| **P1** | `xi.event/1` journal: ring, writer, segments, retention (§4.2a), `subscribe_events` with catch-up, backpressure (§4.2b); WS events fed from the journal; audit records move onto it | P0 |
| **P2** | instance state rows + `xi.health@1` + core fill-ins; slots on dispatch groups (membership, shared scope, `used_by`, slot state); per-slot barrier; `slot_seq` + `slot_gen` + `prov` on run_result | P0 (gens), P1 (publication) |
| **P3** | `xi.control@1` (pseudo-connection reply routing, deadlock rule, plugin principals); `xi.events@1` + pack refs (§4.2c) + `xi::result_attach` | P0, P1 |
| **P4a** | machine override merge, `layer`/`layers`, collision warnings | P0 |
| **P4b** | `xi.frame/1` `acq`; save-bundle convention in `record_save`; offline reproduction qa acceptance | P2, P3 |

P4a can run in parallel with P1–P3. Each phase updates its home docs in the
same commit (`reference/ws-protocol.md`, `reference/c-abi.md`, the contract
pages, `new_gen/04-health-contract.md`). This page graduates to `internals/`
when P2 ships.

## Open questions

1. **Shared sources that feed several slots.** A shared source instance routes
   its triggers by its own `group`. Choose between one source instance per slot
   (no core change; recommended) and a per-emit routing key in the pack (for
   example a reserved `$slot`), which the trigger sink would read.
2. **Built-in roles beyond `observer`/`control`.** Should an `operator`
   preset ship? CT has said "open now, tighten later", so P0 ships only the two.
3. **Naming.** The run_result field `prov` vs CT's `$prov`. The pack-plane
   `$prov` key already means the hop chain. Recommendation: `prov` on the wire,
   to keep the two apart.
