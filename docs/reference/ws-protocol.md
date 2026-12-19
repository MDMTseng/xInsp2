# xInsp2 WebSocket Protocol

Multi-client WebSocket protocol between the `xinsp-backend.exe` service and
its clients (VS Code extension, browser, CLI, test harness). Up to 16 clients
connect at once; exactly one holds the **control seat**, the rest are read-only
**observers** (see *Seats* below).

- **Framing**: WebSocket does framing. One message = one WS frame.
- **Text frames**: UTF-8 JSON objects. Every JSON message has a `type` field.
- **Binary frames**: the only binary frames are **plugin-originated pushes**.
  A plugin calls the ABI v8 `emit_binary(data, len)` host service and the core
  forwards the bytes verbatim to connected clients via `send_binary` — the core
  is a dumb byte pipe; the frame format is the plugin's contract with its UI
  (the shipped `expose` plugin uses this to push one atomic `XEX1` frame per run —
  values + JPEG images — see *The `expose` plugin* below). This is distinct from
  the **removed** core image-preview binary frame (and the `vars` message and the
  old core `subscribe`/`unsubscribe` commands): script output (scalar values +
  images) now goes through the shipped `expose` plugin, not core transport. The
  removed shapes are described below, struck through, for reference only.
- **Versioning**: every `cmd` and `rsp` carries no explicit version. The
  server's `version` string (returned by `cmd: version` and in the `hello`
  event) is the intended breaking-change signal; the sibling `abi` field is a
  hardcoded constant that is **now `2`** — bumped from `1` at **THE CUT (v12)**,
  its first-ever bump, stamping the v11→v12 breaking API break. Before the cut the
  protocol evolved **additive-only** (new fields, new commands), so old clients
  ignore unknown fields and new clients tolerate missing ones; unknown commands
  reply `ok:false`. The v12 cut is the first genuinely breaking bump: a client
  **should read `hello.data.abi` on connect and warn loudly** when it does not
  match the abi it was built against (`2`), because a v11 client and a v12 backend
  no longer share a data plane.

---

## Text message types

Five top-level `type` values. All JSON messages look like:

```json
{ "type": "<one of cmd|rsp|instances|log|event>", ...fields... }
```

> **Removed:** `vars` was a sixth `type`. The backend no longer collects or
> transports per-run script values, so this message is gone. Its old shape is
> kept below, struck through, only
> so existing consumers know what disappeared. The passive `VarKindWire` protocol
> enum still exists; it does not imply a live `vars` frame.

### `cmd` — client to backend

```json
{
  "type": "cmd",
  "id":   42,
  "name": "ping",
  "args": { "any": "json" }
}
```

| Field | Type   | Required | Purpose                                    |
|-------|--------|----------|--------------------------------------------|
| id    | int    | yes      | Correlation id. Echoed in the matching rsp.|
| name  | string | yes      | Command name, see command list below.     |
| args  | object | no       | Command-specific arguments. Default `{}`. |

### `rsp` — backend to client

```json
{ "type": "rsp", "id": 42, "ok": true,  "data": { ... } }
{ "type": "rsp", "id": 42, "ok": false, "error": "description" }
```

`data` is present only when `ok` is true. `error` is present only when `ok` is
false. Both are optional on failure too (an error with no message is legal
but discouraged).

### ~~`vars` — backend to client~~ (REMOVED)

> **REMOVED.** The backend no longer tracks
> per-run script values or emits a `vars` message — the old `VAR`/`EMIT` script
> macros were deleted and no longer compile. Everything from here to the start of `instances` is retained
> only to document what the message used to look like; a current client receives
> none of it. Surfacing values/images for viewing now goes through the shipped
> **expose** plugin — build a pack with `xi::ScriptPackBuilder`, add a
> `"$channel"` entry, and `xi::use("expose").push(pack)`. See *The `expose`
> plugin* below.

Snapshot of a `ValueStore` after one `inspect()` call.

```json
{
  "type": "vars",
  "run_id": 17,
  "items": [
    { "name": "gray",    "kind": "image",   "gid": 100, "src": 100, "raw": false },
    { "name": "gray2",   "kind": "image",   "gid": 101, "src": 100, "raw": false },
    { "name": "blurred", "kind": "image",   "gid": 102, "src": 102, "raw": false },
    { "name": "count",   "kind": "number",  "value": 42 },
    { "name": "label",   "kind": "string",  "value": "ok" },
    { "name": "flag",    "kind": "boolean", "value": true },
    { "name": "report",  "kind": "json",    "value": { "pass": true } }
  ]
}
```

| Field  | Type   | Notes                                                  |
|--------|--------|--------------------------------------------------------|
| run_id | int    | Monotonic run counter. Same for all items in one run.  |
| items  | array  | In declaration order (as VAR macros execute).          |

Per-item fields:

- `name` (string, required)
- `kind` (string, required) — one of `image`, `number`, `boolean`, `string`, `json`, `custom`, `record`
- `value` (any) — inline value, present for non-image kinds. A non-finite
  `number` (NaN / ±Inf) is emitted as the JSON **string** `"NaN"` / `"Infinity"`
  / `"-Infinity"` (JSON has no non-finite numbers; emitting a bare `nan` would be
  invalid JSON and drop the whole frame). The same sentinel convention applies to
  non-finite doubles in a `Record` — they round-trip back to the non-finite value
  via `get_double`/`as_double` instead of silently reading as `0.0`. **Consumers
  must restore the sentinel back to a real number**: a top-level `kind: "number"`
  string value, *and* — because a `Record` can hold a non-finite field at any
  depth — recursively inside a `kind: "record"` `data` object/array. The
  reference implementation is `_restore_nonfinite` in `tools/xinsp2_py/xinsp2/xex1.py`
  (recursive; applied when decoding `expose` frames — see below). Any consumer
  that reads a non-finite field must apply the same restore itself; one that
  skips it reads the literal string `"NaN"`, so a threshold compare silently
  misfires (JS) or raises `TypeError` (Python). **Ambiguity inside record `data`:** the record's
  JSON carries no per-field type tag, so a *genuine string field* whose value is
  exactly `"NaN"` / `"Infinity"` / `"-Infinity"` is indistinguishable from a
  non-finite double and will be restored to the number. This is an accepted
  trade-off (such literal strings are vanishingly rare in measurement data); if a
  record field must hold that literal text, wrap or prefix it so it isn't an exact
  sentinel match.
- `gid` (int) — present for `image` kind; unique per image var. Matches a binary
  preview frame's `gid` **only for the canonical var of its group** (see `src`).
- `src` (int) — present for `image` kind; the **canonical gid** of this image's
  group. Vars over the same underlying buffer (the "one frame VAR'd by every
  plugin/stage" case — in-process pass-by-pointer means they share `Image::data()`)
  all report a common `src`. The backend encodes + sends **exactly one** preview
  frame per `src` group (under the canonical var's `gid`); a client maps the
  frame's `gid` back to its `src` and mirrors the one decoded image onto every var
  in the group, so the image is JPEG-encoded once and decoded once instead of N
  times. For a non-duplicated image `src == gid`. (Record sub-images are not
  deduplicated and carry no `src`.)
- `raw` (bool) — `true` if the image is transmitted uncompressed (BMP), `false` for JPEG (currently always `false` — see *Binary frame layout*)
- For `kind: "record"` (a record-typed VAR): `data` (object) holds the record's
  scalar fields; `image_keys` (array) lists its sub-image keys; `images` (object)
  maps each sub-image key → `gid`. Sub-images are gated by the **record var's**
  name (subscribe the record name to stream them) and are **not** deduplicated,
  so they carry no `src`. A consumer that only handles `kind: "image"` will skip
  record sub-images — map over `images` to render them.

### `instances` — backend to client

Current state of the `InstanceRegistry` and `ParamRegistry`, sent in reply to
`list_instances` / `list_params`. The same `instances` and `params` are also the `data`
of the `rsp`, for callers that do not follow broadcasts. Script-side
`xi::Instance` entries carry `{name, plugin, def}`; project (backend) instances
are appended as `{name, plugin}` only — fetch their def with `get_instance_def`.
Both commands send the complete message: a client may take every `instances` message for the
whole list.

```json
{
  "type": "instances",
  "instances": [
    { "name": "cam0",          "plugin": "AravisCamera", "def": { ... } },
    { "name": "part_template", "plugin": "ShapeModel",   "def": { ... } }
  ],
  "params": [
    { "name": "sigma", "type": "float", "value": 3.5, "min": 0.1, "max": 10.0 },
    { "name": "low",   "type": "int",   "value": 60,  "min": 0,   "max": 255 }
  ]
}
```

### `log` — backend to client

Stdout / stderr from the backend and from user scripts.

```json
{ "type": "log", "level": "info", "msg": "compile ok", "ts": 1700000000.123 }
```

`level` is one of `debug|info|warn|error`. `ts` is optional — it is omitted
when the emitting site did not stamp one (`LogMsg::to_json`, `xi_protocol.hpp`).

### `event` — backend to client

Out-of-band notifications that don't fit the above.

```json
{ "type": "event", "name": "run_started", "data": { "run_id": 17 } }
{ "type": "event", "name": "run_finished", "data": { "run_id": 17, "ms": 42, "inspect_compute_us": 42137 } }
{ "type": "event", "name": "run_error", "data": { "run_id": 17, "what": "..." } }
{ "type": "event", "name": "run_result", "data": { "code": -2, "msg": "edge chip", "run_id": 17, "ms": 42, "source": "cam0", "group": "high" } }
{ "type": "event", "name": "state_dropped", "data": { "store": "kv", "old_schema": 1, "new_schema": 2 } }
{ "type": "event", "name": "compile_started", "data": { "path": "..." } }
{ "type": "event", "name": "compile_finished", "data": { "path": "...", "ok": true } }
{ "type": "event", "name": "hello", "data": { "version": "0.1.0", "commit": "abc123", "abi": 2, "conn": 2, "role": "observer", "controller": 1, "mode": "dev" } }
{ "type": "event", "name": "mode_changed", "data": { "mode": "production", "principal": "anonymous" } }
{ "type": "event", "name": "control_changed", "data": { "controller": 2, "previous": 1 } }
{ "type": "event", "name": "health_changed", "data": { "schema": "xi.health/1", "state": "degraded", "since_ms": 1751430000123, "component": { "kind": "instance", "name": "cam0", "health": "degraded", "reason_code": "plugin_fault" }, "ts_ms": 1751430000123 } }
```

`hello` is sent to the connecting client only; `mode` is as in [`get_mode`](#get_mode--set_mode).
`unsaved_changed` (its `data` is the reply of [`get_unsaved`](#get_unsaved--accept_lost_values)) is
broadcast when the set of live values that are not saved changed.
`mode_changed` is broadcast when [`set_mode`](#get_mode--set_mode) changed it. `control_changed` is broadcast
whenever the control seat changes hands: `controller` is the new holder's `conn`
(`0` = the seat is now free because the controller disconnected) and `previous` the
old one; a demoted controller learns it is now read-only from this event.

(There is no `script_reloaded` event — a reload is observable via
`compile_started` / `compile_finished` and the `@compile` status entry.)

`run_started` / `run_finished` bracket every inspection. `run_started.data` carries
`{run_id}`; `run_finished.data` carries `{run_id, ms, inspect_compute_us}`.

> **Shipped (wire change).** The timing on `run_finished` is script
> **inspect COMPUTE time only** — it EXCLUDES queue wait, emit-gate wait, staged
> sink flush, JPEG encode and WS send. It is NOT cycle/decision latency. The
> legacy `ms` (integer ms) field is retained with its exact old value, but the
> additive `inspect_compute_us` (microseconds) field states that meaning
> explicitly. Consumers should migrate to `inspect_compute_us` and must NOT read
> `ms` as production/cycle rate (external review 05 #7).

`run_error.data` is `{run_id, what}` and fires
INSTEAD of `run_finished` when the inspect throws (C++ exception or
SEH). Drivers waiting for run completion should listen for
`run_finished` OR `run_error` — exactly one fires per run.

`run_result` carries the run's **one verdict** (script-set via `xi::result`, or
`0` = NA if unset): `{code, msg, run_id, ms[, source, group, $origin]}`.
Every `run_result` is also an event of the [host event journal](#subscribe_events--unsubscribe_events):
the broadcast is built from that journal event and carries its journal `seq` as a
top-level field next to `data` (`{"type":"event","name":"run_result","data":{...},"seq":42}`). Code convention:
`>0` ok-class, `0` NA, `-1…` ng-class, `<= -990000` framework system-fail enum.
`undelivered` is there only when a pack that the run pushed did not reach its target: the
names, each once (`"undelivered":["plc0"]`). `code` and `class` stay the script's verdict, so
a consumer that acts on an OK or NG must check it. The result is sent after the deliveries.
It fires once per run (before `run_finished`) **and** once per
**dropped** trigger (`code: -999001` `XI_SYS_DROPPED`, with no
`ms` and sometimes no `run_id`) — so a consumer sees one Result per trigger with no gaps. See
[`roadmap/run-result.md`](../roadmap/run-result.md). The `reason_code` of a drop:

| `reason_code` | The frame |
|---|---|
| `queue_full` | did not fit: the lane's `queue_depth` / `overflow`, which a lane keeps while a command holds dispatch, too |
| `dispatch_stopped` | was still queued at shutdown |
| `config_fault` | was queued at, or arrived after, a [partial commit](#commit_group) or a half-applied recipe |
| `project_closed` | was queued when the project was replaced or closed |
| `license_refused` | was queued at, or arrived after, a refused [licence](../contracts/license-check.md) |
| `workflow_not_declared` | was queued for a workflow that the newly loaded script no longer declares |

**What became of a frame.** A frame that no workflow takes is not a trigger: it gets no
`run_result` and no record of its own, only a counter in [`dispatch_stats`](#dispatch_stats).
Every emitted frame is in exactly one of these:

| The frame | Where it shows |
|---|---|
| ran, or crashed, or broke the workflow's I/O | one `run_result` per workflow that subscribes to it |
| accepted by a workflow, but never ran (table above) | one `run_result` with `class: "dropped"` per such workflow; each adds 1 to `dropped_lifetime` |
| came while dispatch was down: no script loaded yet, the project is being opened, replaced or closed | `not_ready_lifetime` |
| no subscription accepts it: source not subscribed, no `tag` matched, or only workflows the script does not declare | `unrouted_lifetime` |
| came after the lanes stopped at backend shutdown | `frames_dropped=N` in the `teardown:` line on stderr; nobody is connected any more |

So for a source whose frames go to one workflow, between two moments with `idle: true`:
**emitted == results + drop markers + `not_ready_lifetime` + `unrouted_lifetime`**. With
several workflows per frame count the distinct `trigger_id`s instead of the results. Results of
other triggers (`run`, timer) have another `source` or none. The two counters are totals over
all sources. How many frames a source emitted is its own to say. Timer ticks are not counted.
`qa/qa_line_invariants` checks this sum.

**Workflow tags (P2b-1).** Every `run_result` (drops included) names the
[workflow](#list_workflows) that ran and its provenance by reference:
`"workflow":"main","prov":{"workflow":"main","wf_seq":N,"wf_gen":G,"script_generation":S}`.
**`wf_seq` contract.** `wf_seq` numbers that workflow's results per boot (it
survives script swaps). It is *allocated* where a result is emitted (drops
included: a dropped frame gets its own `wf_seq`), so allocation is **unique and
gapless**: every number 1..N is used exactly once. It is **not** a publication
order: results are emitted by concurrent workers (several lanes, completion-order
dispatch, out-of-band drop markers), so the journal `seq` order and the WS order
may differ from `wf_seq` order (e.g. `40, 42, 41`). The host takes no per-frame
lock to serialize them. A consumer that needs workflow order **sorts by
`wf_seq`**. A missing number is lost delivery (not a dropped frame) only once the
stream has moved past it: on the WS when a later frame was missed by this
connection; in the journal when a `journal_gap {from, to}` covers it (or the boot
ended). A number that is merely late arrives out of order. `wf_gen` is the
workflow's generation when the run started, or for a drop when the drop was
decided (from `history/workflows.jsonl`; omitted when 0 = no config history).
Workflow `state` follows the same order: it reflects the published result with
the highest `wf_seq` (see [`list_workflows`](#list_workflows)). Without a project
`workflows` block every triggered frame runs `main`; with one (P2b-2) each
subscribing workflow runs and reports its own `run_result` for the same frame
(its own `wf_seq`; `group` = the workflow lane's group, if any). A
workflow whose declared I/O is violated (missing required input, wrong entry
type, unset declared output) emits `code: -999006` `XI_SYS_BAD_IO`,
`class: "bad_io"`, `reason_code` `missing_input:<key>` / `bad_type:<key>` /
`missing_output:<key>`, followed by `run_error`. A workflow **called** by another
one (`xi::workflow(..).call` / `call_async`) emits no `run_result` and takes no
`wf_seq`; only the triggered run reports.

`data.$origin` copies the trigger pack's [origin](../contracts/origin.md)
(`live`, `replay`, `inject` or `trial`), including on crashes and queue drops.
An explicit `live` stays explicit. An unmarked pack or a run without a
trigger omits the field, which consumers interpret as live. Unknown strings
pass through and a non-string marker becomes `"unknown"`.

`compile_started` / `compile_finished` bracket the `cmd:compile_and_load`
operation. `compile_started` fires immediately before cl.exe is invoked
(useful so drivers can show "compiling..." UI without parsing log
lines); `compile_finished` fires immediately after with the same
`path` plus an `ok` boolean so a listener that missed the rsp can
still tell success from failure. Cold compiles take 4+ s on this
project and dominate the WS quiet window — without these events the
connection looks hung.

`health_changed` is the push half of the **health/state contract** (see
`cmd:get_health` below). It fires on every top-level state transition and on
every runtime component-health change (a caught plugin fault, a compile
outcome). `data.state` is the new top-level state; `data.since_ms` is when that
state was entered; `data.component` (present only when a component changed)
carries `{kind, name, health, reason_code}`. Instance changes push it only when the
derived `health`/`reason_code` moves (not for lifecycle-only or `custom` changes,
and not for a refused def while the plugin runs on with the one it had); a `source` component
also has `on`, `expected` and `max_gap_ms`. Every instance row change is also an
`instance_state` journal event. It is a low-latency **accelerator** —
`cmd:get_health` is the delivery guarantee (re-pull on connect). Additive:
existing clients ignore the unknown event. Full model:
[`new_gen/04-health-contract.md`](../new_gen/04-health-contract.md).

`state_dropped` fires after `cmd:compile_and_load` when the new script DLL
declares a different kv schema version (`XI_KV_SCHEMA(N)`) than the old one (and
both are non-zero). The persisted `xi::kv()` store would default-fill into a
different shape, so the backend drops it and the new script runs with empty
state. Register the version from user script code:

```cpp
XI_KV_SCHEMA(2);    // file-scope macro at the top of inspect.cpp
```

`XI_KV_SCHEMA(N)` declares a runtime static initialiser, which runs at DLL load
(a `#define` before including `<xi/xi.hpp>` would arrive too late —
`xi_script_support.hpp` is force-included via `cl.exe /FI` before the user TU is
parsed).

The persisted state channel is **kv-only** at THE CUT (v12): `xi::kv()` (the
flat, typed, mp-serialized store — `docs/new_gen/16-script-state-shape.md`) is
the single cross-frame state store, and both events **always** carry a
`"store": "kv"` discriminator in `data` alongside `old_schema`/`new_schema`:

```json
{ "type": "event", "name": "state_dropped",  "data": { "store": "kv", "old_schema": 1, "new_schema": 2 } }
{ "type": "event", "name": "state_migrated", "data": { "store": "kv", "old_schema": 1, "new_schema": 2 } }
```

`state_migrated` fires INSTEAD of `state_dropped` when the new DLL registered a
migration hook (`xi::set_kv_migrate`) and it carried the prior store across the
schema change.

---

## ~~Binary frame layout — image preview~~ (REMOVED)

> **REMOVED.** The backend no longer encodes
> or sends the *core* image-preview binary frame. The layout below is retained
> only as a record of the old wire format; no current code path produces it.
> Image surfacing is handled by the shipped **expose** plugin, which pushes its
> own atomic `XEX1` binary frame via the ABI v8 `emit_binary` host call (see *The
> `expose` plugin* below and [`c-abi.md`](c-abi.md)).

One WebSocket binary frame per **distinct image** (per `src` group, not per image
var — see `vars.items[*].src`), sent after the `vars` message that introduces it.
Several image vars sharing one buffer produce a single frame; the client mirrors
it onto the whole group via `src`.

```
offset  size  field
  0     4B    gid        (uint32, big-endian)  — the canonical var's gid (vars.items[*].gid where src==gid)
  4     4B    codec      (uint32, big-endian)  — 0=JPEG, 1=BMP, 2=PNG
  8     4B    width      (uint32, big-endian)
 12     4B    height     (uint32, big-endian)
 16     4B    channels   (uint32, big-endian)  — 1 | 3 | 4
 20     N     payload    — codec-dependent bytes
```

Total header = 20 bytes. Clients read the 20-byte header, then consume the
remainder of the frame as the payload.

> **Current implementation emits JPEG only.** Every preview path encodes with
> `encode_jpeg` (quality 85 for run/var previews) and
> sets `codec = 0` (JPEG); `vars.items[*].raw` is therefore always `false`. The
> `BMP` (1) / `PNG` (2) codec values and the `raw` flag are reserved in the wire
> format but not produced today. A client may branch on `codec` defensively, but
> in practice can treat the payload as JPEG.

Rationale for including width/height/channels in the header: JPEG decoders
on the UI side need dimensions up front for layout, and embedding them lets
the client allocate image buffers before decoding. BMP already has this
metadata in-band; for JPEG we want it out-of-band for speed.

---

## The `expose` plugin (script data-out)

`expose` is the shipped replacement for the removed `vars` message + core image
preview — the official surface for getting arbitrary script values + images out
for a UI or external program. A script builds a pack with `xi::ScriptPackBuilder`,
adds a string **channel id** under the reserved key `"$channel"`, and calls
`xi::use("expose").push(pack)` (a fire-and-forget push to the sink). Output is
organised by channel (created implicitly on first send); a channel is the unit of
subscription and of the UI tab. The **producer** stamps `"$seq"` (= the run id)
for ordering before it seals the pack — the host does not stamp it on push; the
plugin strips both reserved keys from the published payload. See
[`../guides/write-a-script.md`](../guides/write-a-script.md) for the script side.

The transport has two halves: **subscription** rides the plugin's `exchange`
(there is **no** backend WS subscribe command — the core's `emit_binary` is a dumb
broadcast pipe with no server-side routing), and **delivery** is one atomic
`XEX1` binary frame per record.

### Subscription — over `exchange_instance`, not a backend command

A consumer subscribes by channel id; the plugin only JPEG-encodes + pushes a
channel's record when that channel has a subscriber (no subscriber → no encode, no
push). Frames still broadcast on the wire; each client filters by the frame's
`channel`. All four verbs go through `exchange_instance` (see below) against the
`expose` instance:

```json
{ "type":"cmd", "name":"exchange_instance",
  "args": { "name":"expose", "cmd": { "command":"subscribe",   "channels":["lane","high"] } } }
{ "type":"cmd", "name":"exchange_instance",
  "args": { "name":"expose", "cmd": { "command":"unsubscribe", "channels":["lane"] } } }
{ "type":"cmd", "name":"exchange_instance",
  "args": { "name":"expose", "cmd": { "command":"get", "channel":"lane" } } }
{ "type":"cmd", "name":"exchange_instance",
  "args": { "name":"expose", "cmd": { "command":"list_channels" } } }
```

- `subscribe` / `unsubscribe` — `{ channels:[...], owner? }` add/remove channel
  ids from the push set. Subscriptions are **per connection**: the core stamps
  every `exchange_instance` that came from a WS client with that connection's id
  (`"$conn"`, see *Seats*), and `expose` keeps its ref-counts per `(connection,
  owner)`. A channel is pushed while any `(connection, owner)` holds it, and a
  frame is sent **only to the connections that subscribed its channel** (targeted
  `xi.emit@3` send; a script-side subscriber with no connection falls back to a
  broadcast). Give each viewer on a connection its own `owner` string.
  `unsubscribe` with an `owner` and no `channels` drops every channel that owner
  holds on this connection. A call without an `owner` uses the anonymous owner
  `""` of the connection. When a connection closes the core tells `expose`
  (`{command:"$conn_closed", conn}`, enabled by `"conn_events": true` in its
  `plugin.json`) and everything that connection owned is dropped at once — a viewer
  that died without unsubscribing can no longer hold the gate open, and two live
  clients never disturb each other's subscriptions. (The old `session` argument and
  its "new session clears the old one" heuristic are gone; a stray `session` is
  ignored.) The reply is `{ ok, subscribed:[...], owners:{channel:n} }`. An
  **observer** may subscribe/unsubscribe (expose lists them in `readonly_commands`).
- `get` (pull latest) — returns `{ found, channel, seq, frame_b64 }`, where
  `frame_b64` is base64 of the **same `XEX1` frame**; decode it with the same
  decoder. `expose` keeps exactly one latest frame per channel (plugin state, not
  core). A late joiner is blank until the next run (snapshot-on-subscribe is not
  done) — it can `get` the latest explicitly.
- `list_channels` — returns channel/tab metadata.
- `controls` — `{ channel }` → `{ ok, channel, controls:{key:value} }`: the merged per-connection control view the producer receives (`viewport` = union bbox of subscribers' viewports, absent if any subscriber has none; other keys newest-wins). Read-only (observers may call it).
- `subscribed` — `{ channel? , prefix? }` → `{ ok, gen, channel, subscribed:<bool>, owners:n }` (no
  `channel`: `subscribed` is the list, filtered by `prefix` when given). `gen`
  bumps whenever the subscribed set changes. Lets a producer skip building a pack
  nobody watches.
- `gate` — `{}` → `{ ok, word:"<hex address>", magic, gen }`: the in-process
  address of expose's never-freed generation word (`xi_expose_gate.hpp`), so a
  script reads `gen` with one atomic load per run and calls `subscribed` only
  when it moved (Step Map D5). `gate_stats` → `{ gen, queries, gate_handouts,
  retained_show }`.
- Channels `xi.show:<step path>` (Step Map step images, via ui-egress) are
  retained for `get` only while subscribed and evicted when the last owner
  unsubscribes.
- `publish_diag` — `{ channel, seq, values:{key: str|number|bool} }` → `{ ok,
  channel, pushed }`. Builds one pack from `values` and pushes it as a normal
  `XEX1` frame on `channel` **at once**, only if the channel is subscribed; it is
  not stored for `get`. Meant for diagnostics sent from a script while a run
  unwinds: `xi::use(name).exchange()` runs inline, so it is not dropped with the
  crashed run's staged pushes. `xi_step.hpp` uses it for the `xi.steps` trace
  of a crashed run.

### The `XEX1` binary frame (one record = one atomic frame)

Per run, for **each subscribed channel**, the plugin pushes one self-contained
binary frame via `emit_binary_owned_to` (to the connections subscribed to that
channel, ordered by `$seq` per connection). No cross-message
reassembly — a consumer always receives a whole record atomically.

> **Preview wire at THE CUT (v12): `XEX1-v3` is the default.** The default frame
> body is now version **3** — plain tagged msgpack that mirrors the pack itself:
>
> ```
> [ magic "XEX1" ][ msgpack body ]
> body = { v: 3, channel: "lane", seq: <run_id>,
>          frame: { <key>: [ <tag>, <value> ], ... } }
> ```
>
> Each `frame` entry is a `[tag, value]` pair (the pack's typed key slots).
> On the WS-send path an `xi/image` blob entry may carry a nested-mp `preview`
> map `{ w, h, c, enc: "jpeg", q, data: <bin> }` under the BLOB tag when the
> `xi.jpeg.encode` capability is live (it fails **open** to the raw verbatim
> blob when no encoder is present). (The pre-blob image tag is retired — an
> image on the wire IS a blob entry; see docs/new_gen/30.) The legacy `v: 1` body documented below stays selectable
> for **one release** via the `expose` def knob `"frame_wire_v3": false`, then is
> deleted; a decoder should gate on `v` and handle both until then.

[ui_egress](../../toolbox/ui_egress/README.md) uses this same v3 body for
each subscribed UI pack. The header carries `$channel` and `$seq` as
`channel` and `seq`. The frame map can contain a preview with typed siblings
or just the siblings. Decode them together, including `plet/xi.overlay/*`.

The legacy `v: 1` body (selectable via `frame_wire_v3: false`):

```
[ magic "XEX1" ][ msgpack body ]

body = {
  v:       1,                     // version — decoder gate
  channel: "lane",
  seq:     <run_id>,              // ordered-sink $seq, ordering/correlation
  json:    "<record scalars serialized to a JSON string>",  // original key order
  images:  [ { key: "edges", jpeg: <bin> }, ... ]           // each image JPEG-compressed
}
```

- **values:** the record's scalar tree is dumped to a single JSON string (the
  decoder does one `JSON.parse` / `json.loads`); key order is the record's
  insertion order = display order.
- **images:** all JPEG, carried as msgpack `bin`. JPEG is lossy / 8-bit
  gray|BGR — `expose` is the lightweight, preview-oriented surface;
  non-8-bit / lossless image transport is out of scope (use a purpose-built
  plugin). Image keys in the record correspond to entries in `images[]`.
- **version gate:** a decoder checks the `XEX1` magic + `v` and rejects anything
  else (closes the old XPV1-vs-header decoder drift).

#### msgpack widths the frame uses

The body is hand-rolled msgpack (fixed shape, no library). Multi-byte integers
are **big-endian**. The encoder (`toolbox/expose/src/xex1_encode.hpp`) can emit,
and every decoder must handle, exactly this subset:

| Type | Opcodes | Reached by |
|---|---|---|
| uint | fixint, `0xCC` u8, `0xCD` u16, `0xCE` u32, `0xCF` u64 | `v`, `seq` |
| str  | fixstr, `0xD9` str8, `0xDA` str16, `0xDB` str32 | `channel`, `json`, image `key` |
| bin  | `0xC4` bin8, `0xC5` bin16, `0xC6` bin32 | image `jpeg` |
| array | fixarray, `0xDC` array16, `0xDD` array32 | `images[]` (array16 once >15 images) |
| map  | fixmap, `0xDE` map16, `0xDF` map32 | the top-level frame map (map16 once >15 keys) |

The map widths matter: a decoder that handled only `fixmap` corrupted/rejected any
frame whose top-level map grew past 15 keys. Decoders now widen consistently with
the encoder. Unknown top-level keys are ignored, so the frame is forward-compatible.

#### Decoders and golden fixtures

The shipped SDK (`tools/xinsp2_py/xinsp2/client.py`) and the browser shim
(`ui-components/src/ws-client.mjs`) are transport-generic and do **not** decode
XEX1. The reference decoders are the `expose` plugin's own webUI
(`toolbox/expose/ui/index.html`, `decodeXEX1` + `restoreNonFinite`) and
`tools/xinsp2_py/xinsp2/xex1.py` (`decode_xex1` + `_restore_nonfinite`); a consumer that
decodes expose frames itself owns the non-finite restore.

The C++ encoder and both decoders are pinned against committed golden frames under
`protocol/fixtures/binary/` (one `.bin` per width boundary + a `manifest.json` of
their decoded content). The C++ ctest byte-compares the encoder's output against
the goldens; the JS (`ui-components/test/xex1-golden.mjs`) and Python
(`tools/xinsp2_py/tests/test_xex1_frames.py`) tests decode the same goldens and
assert the manifest. Regenerate after an intentional frame change:

```
cmake --build toolbox/build --config Release --target xex1_fixtures_test
XINSP2_FIXTURES=protocol/fixtures ./toolbox/build/Release/xex1_fixtures_test --regen
```

---

## Commands

The commands of the backend (the `doc_coverage` gate extracts the exact
set from the `g_cmd_table` dispatch table in `service_main.cpp` and fails if any
is undocumented — see `docs/testing.md`). The core commands are documented in
detail below; additional commands are listed at the end of this section.
Arguments are listed under each entry.

### `ping`
`args: {}` → `data: { "pong": true, "ts": <unix_seconds> }`

### `version`
`args: {}` → `data: { "version": "0.1.0", "abi": 2, "commit": "abc123" }`

`abi` here is the **WS protocol** version — distinct from the C plugin-ABI struct
version `XI_ABI_VERSION` (**13**, see `reference/c-abi.md`). It is a hardcoded
constant, emitted verbatim by the backend in `service_main.cpp` (`hello`) /
`service_cmd_project_lc.cpp` (`cmd_version_`), and is **now `2`** — bumped from `1` at **THE CUT
(v12)** to stamp the v11→v12 breaking break (the same value the `hello` event
carries). A client built against v12 should compare it (and `hello.data.abi`) and
warn on mismatch, since a v11 client and a v12 backend no longer share a data
plane.

### `shutdown`
`args: {}` → `ok: true` then the backend closes the socket and exits.

### `compile_and_load`
`args: { "path": "C:/.../inspect.cpp" }`
→ `data: { "dll": "C:/.../inspect_v3.dll",
           "diagnostics": [...],
           "script_generation": N, "def_gen": N, "wf_gen": N,
           "workflows": { "main": N, "top_insp": N },
           "unrouted_workflows": ["ghost"] (optional) }`

`unrouted_workflows` (only when non-empty): workflows the project's `workflows`
block subscribes but the new script does not declare. Their subscriptions are
not routed (frames count in `dispatch_stats.unrouted_lifetime`) until a script
declares them; a `warn` log names them too.

A successful swap is a [config change](#config-history-and-rollback) of target
`$script`: the source tree hash and DLL hash go to `history/scripts.jsonl`, the
tree is archived once per hash and one generation per declared workflow is
appended to `history/workflows.jsonl` (`wf_gen` is `main`'s, `workflows` maps
every workflow to its new generation; empty when the history is unavailable).
The swap also journals one [`workflow`](#subscribe_events--unsubscribe_events)
event per workflow added, removed or changed (I/O signature). A script whose
workflow table is malformed, or that declares `XI_WORKFLOW(main)` **and** an
`XI_INSPECT_ENTRY`, fails to load (the previous script stays).

Invokes the C++ compiler (see M5), loads the resulting .dll, runs any global
constructors (which populate the registries). On compile failure the rsp
is `ok: false` with `error: "compile failed"` and `data.diagnostics` carrying
the structured cl.exe error array. **A failure is non-destructive**: the new DLL
is loaded into a temporary and only swapped in on success, so a compile error —
or a DLL that compiles but fails to load — leaves the previously-working script
(and the client's subscriptions) intact rather than wedging to a null
script.

A `path` ending in `.dll` is loaded directly as a prebuilt AOT script DLL (no
compile step); any other path is compiled. Both are **contained to the open
project folder**: a prebuilt `.dll` must resolve inside it (an absolute/UNC
out-of-tree path is refused — loading it would run arbitrary DllMain / static-
init code in-process), and every path / link-lib / toolchain string sourced from
`project.json` that reaches the cl.exe command line is rejected if it contains
shell metacharacters or a double-quote (command-injection guard).

Hot-reload semantics: across the call, the backend (a) saves and restores the
`xi::kv()` canonical-mp store — the sole persisted state channel at v12 — dropping
it on schema mismatch via a `state_dropped` event (or carrying it across via
`state_migrated`); both events carry `"store":"kv"`, (b) replays every `cmd:set_param` value the user pushed into
the previous DLL into the new one, and the param values saved in `project.json` (below),
(c) brings dispatch up again, with the last good script when the compile failed. The cl.exe
rebuild gap is unavoidable (~3-5 s cold): runs in progress finish first, frames queue
meanwhile and run with the new script, the overflow gets drop markers. Before the first
compile of a project there is no script and no queue: frames are only counted
(`dispatch_stats.not_ready_lifetime`).

### `run`
`args: { "frame_path": "..." (optional), "meta": { ... } (optional) }`
→ `data: { "run_id": <int>, "ms": 0 }` — the rsp is sent **before** the
run, so `ms` is always `0` (kept for shape compatibility); the
real timing is on `run_finished` (`inspect_compute_us`). The rsp is followed by a `run_result` event (and the `run_started`/`run_finished` brackets).
If the run cannot be launched (the lane's queue is full, a partial commit holds dispatch,
no script is loaded) the reply is `ok:false`, nothing runs, and the audit record
says `ok:false`.

> The old `vars` message + binary previews that used to follow a run are
> **removed**. A `cmd:run` no longer streams
> script values back; observe the run via the `run_*` events. Per-run value /
> image surfacing is handled by the shipped `expose` plugin (one atomic `XEX1`
> frame per subscribed channel — see *The `expose` plugin* below).

When `frame_path` and/or `meta` are given, `cmd:run` builds a **sealed
pack** host-side (`frame_path` → an image under the key `"frame"`; `meta`'s
top-level scalars → flat pack entries — `str`/`i64`/`f64`/`bool`; nested objects
are not converted) and exposes it as this run's `xi::current_trigger()` — the
script reads it via `t.pack()` (`f.image_blob("frame")`, `f.get_i64(...)`, …),
exactly as if a source had emitted it as a pack, but with no source plugin. The host stamps `$origin:"inject"`
on the pack, overriding any `meta.$origin`, even without a loaded plugin.
The resulting `run_result` includes `"$origin":"inject"` in `data`.
A plain `cmd:run` (neither arg) leaves `current_trigger()` inactive and
omits `$origin` from `run_result`.

`cmd:run` goes through the lane of `main` (legacy: the default group's lane) like any
frame, also while sources stream. It never waits for room: a full queue refuses it. The check, the
`run_id` and the place in the queue are one step, so a frame that arrives meanwhile neither
overfills the queue nor gets a lower id with a later place. A `drop_oldest` lane may evict it
later like any frame; its `run_id` then gets a drop marker, after the reply.
Results come in `run_id` order when that lane has one worker or `result_order:
"arrival"`.

`frame_path` is plumbed to the script as `xi::current_frame_path()`
(see `docs/guides/write-a-script.md`). Empty / missing means the
script gets an empty string. When set, the host decodes the file itself and
injects the image into the run's pack under `"frame"` — decode goes through the
`xi.image.decode` capability, so this requires an `xi.image.decode` provider (an
`imgcodec` instance in the project, or a machine-wide autoload lib); with no
provider the frame is simply not injected. This loads a file frame on demand
without a custom source plugin.

### `start` / `stop`
Deprecated, do nothing: `data: { "deprecated": true }`, plus one `warn` log per backend
process. **Dispatch is always on**: it is up whenever a script is loaded (unless a
[partial commit](#commit_group) holds it), `get_health` then says `running`. Stopping an
inspection is the source's job, protecting equipment the output plugin's — see
[Switches](../guides/plugin-conventions.md#switches).

Runs have two drivers. The real one is **triggers**: a source emits a sealed pack and the
lanes run the inspection per pack. The other is the **synthetic timer tick**, an *empty*
trigger (`xi::current_trigger()` is inactive) for a script without a source. There are no
ticks unless they are configured: `project.json` `runtime.timer_fps`, `set_timer_fps`,
`--autostart-fps`, or a workflow that subscribes `$timer` (10 fps when no rate is set). For
*meaningful* periodic runs write a source plugin that emits on a timer.

**Commands that hold dispatch.** `set_instance_def`, `clear_override`,
`prepare_instance` (tier-1), `commit_group`, `rollback`, `create_instance`,
`remove_instance`, `rename_instance`, `load_project`, `compile_and_load`, `recompile_project_plugin`,
`rebuild_plugins`, `rescan_plugins`, `export_project_plugin` and `commit_working_copy`
let the running inspections finish and hold the lanes until they are done; the engine stays
`running`. Frames that arrive meanwhile queue under the lane's normal `queue_depth` /
`overflow` and run afterwards (after a `compile_and_load`: with the **new** script); what
does not fit gets a `queue_full` drop marker. Timer ticks are not made during the hold. A
producer of a full `"block"` lane waits at most 250 ms per frame during a hold (the
command may have to join that very thread), then its frame is dropped with a marker. (A frame
that a run emits into its **own** lane, because the script called a source's pack door, never
waits at all, also in a `"block"` lane: it is queued if there is room, else dropped with a
`queue_full` marker.) When
no running inspection finishes for 50 s the command is refused and nothing changed.

`set_timer_fps args: { "fps": int }` → `data: { "fps", "interval_ms" }`. Retunes the
synthetic-tick rate **live**; `fps <= 0` = no ticks (the default). `set_process_priority args: { "class": "high"|"above"|
"normal"|"below"|"realtime" }` → sets the backend's OS process priority live (Win).
Both mirror `project.json` `"runtime": { "timer_fps", "process_priority" }`, which
the backend applies on `open_project`; the VS Code Project Settings UI sends these
commands on change and persists to `runtime`.

`get_dashboard args: { "name"?: string }` → `data: { found, name, dashboard }`.
**Deprecated**, to be removed after one release: use
[`get_asset`](#list_assets--get_asset--put_asset) `{name: "dashboard.json"}`. It embeds
`<project>/assets/dashboard.json` (or `dashboard.<name>.json`) verbatim, else the same file
directly in the project folder. A missing file or a bad `name` → `found:false`; a file over
8 MiB → `found:false, truncated:true`.

`parallelism.dispatch_threads` worker threads run inside
the backend (default 1; see `docs/guides/write-a-script.md` → Parallel
dispatch for the pool, per-instance reentrancy, watchdog, and `result_order`).
A `run_result` event is emitted on each dispatch; there is no per-frame rsp.

### `dispatch_stats`
`args: {}` → `data: { ... }`. Snapshot of the dispatch queue's
health. The lanes, and so their counters, live as long as the project is open: no def
change, commit or script reload resets them. `reset_dispatch_stats` (`args: {}`) sets
`dropped` and the high-watermarks of all lanes back; the `*_lifetime` fields never reset.
To wait for empty queues, poll until `idle`.

| Field | Meaning |
|---|---|
| `queue_depth_now` | current queue size at snapshot time |
| `queue_depth_cap` | configured `project.parallelism.queue_depth` |
| `running` | inspections in progress |
| `idle` | nothing is queued and nothing runs, in any lane |
| `queue_depth_high_watermark` | peak queue depth observed since the last reset |
| `overflow` | configured policy: `drop_oldest` (default) / `drop_newest` / `block` |
| `dispatch_threads` | configured `project.parallelism.dispatch_threads` |
| `dropped` | events dropped by the lanes since the last reset (aggregate across lanes) |
| `dropped_lifetime` | events dropped over the whole **backend process uptime** |
| `queue_depth_high_watermark_lifetime` | peak single-lane queue depth over the whole **process uptime** |
| `malformed_cmd_rejected_lifetime` | malformed / unparseable command envelopes rejected by the dispatch shell over the whole **process uptime** (see *Error handling*) |
| `last_emit_age_ms` | ms since ANY source last emitted a record (monotonic); `-1` if none yet. The "is the line still getting frames" signal — a stalled camera otherwise stops the line silently |
| `groups` | per-lane detail (≥1 while dispatch is up — the synthesized `default` lane when no groups are declared; one lane per workflow with a `workflows` block): `[{ name, workflow, max_parallel, thread_priority, min_interval_ms, queue_now, running, high_watermark, dropped, cpu_affinity }]`; `workflow` = the workflow the lane runs (`main` for every legacy lane); the top-level `queue_depth_now` / `queue_depth_high_watermark` / `dropped` are sums over these |
| `routing` | `groups` (no `workflows` block: legacy routing by source group, all lanes run `main`) \| `workflows` (P2b-2 subscription routing) |
| `workflows` | per-workflow blocks (P2b-2): `[{ workflow, lanes, workers, queue_now, running, high_watermark, dropped }]` aggregated over the lanes that run it — a slow subscriber's drops are charged to it alone. Reset like `groups` |
| `unrouted_lifetime` | frames a `workflows`-block project accepted on no subscription (source not subscribed, no `tag` matched, or only subscriptions of workflows the script does not declare) and released at once — process-uptime cumulative, not a drop |
| `not_ready_lifetime` | frames that came while no script was loaded (a source that emits as soon as the project is open), released at once — process-uptime cumulative |
| `unrouted_workflows` | workflows the `workflows` block subscribes but the active script does not declare (not routed; `[]` otherwise) |
| `journal` | event journal health: `{boot_id, head_seq, persisted_seq, gap_events, lost_events, write_errors, append_failures, subscribers, subscriber_drops, pack_refs, pack_ref_bytes, pack_refs_evicted, events_lost, plugin_commands_queued, plugin_subscribers}` (process cumulatives; see `subscribe_events`). `pack_refs` / `pack_ref_bytes` = attached packs held now; `events_lost` = `xi.events@1` subscriptions ended for falling behind; `plugin_subscribers` = `[{instance, id, lag, delivered}]` (`lag` `null` while replaying an older boot) |
| `sources` | `[{ source, last_emit_age_ms }]` — per-source emit age, to spot WHICH of N cameras stalled. Scoped to the current project: the per-source list is pruned on a project/script-reload boundary (so source names from a closed project don't linger), then repopulates as the new project's sources emit |

A monitor/FE applies a source-rate-appropriate staleness threshold to
`last_emit_age_ms` (auto-alerting on a fixed threshold is the consumer's call —
the expected frame rate is source-specific).

#### Crash-leak accounting (retired)

`crash_leaked_docs_lifetime` was **removed at THE CUT (v12)** together with the
Record yyjson-doc plane (DocRegistry deleted) — there is no host-owned metadata
doc left to leak on a caught `process()` crash. The pack plane's owner sweep is
`PackRegistry::release_all_for` (`backend/include/xi/xi_pack_abi.hpp:193`); it
reclaims only a creator's leaked seal ref, never a consumer's retained ref (that
is a diagnosed leak). See [`internals/pack-plane.md`](../internals/pack-plane.md).

### `metrics`
`args: {}` → `data: { ... }`. Minimal observability snapshot: monotonic
per-frame counters plus a fixed-bucket inspect-compute histogram. Recorded once
per completed inspection in `run_one_inspection` (covering ok, throw, and crash
paths). **All values are cumulative over the whole backend process uptime**.
A monitor derives throughput / windowed compute stats by diffing two snapshots
itself (same contract as the `dispatch_stats` `*_lifetime` fields).

> **Shipped (wire change).** The histogram key was `latency_ms`; it
> is renamed to `inspect_compute_ms` (and `latency_ms.*` → `inspect_compute_ms.*`)
> because the recorded value is script inspect **COMPUTE** time only — it excludes
> queue wait, emit-gate wait, staged sink flush, JPEG encode and WS send, so it is
> NOT cycle/decision latency (external review 05 #7). The numeric values, bucket
> edges and shape are unchanged; only the key name changed.
>
> **Shipped (wire change).** Each histogram bucket's key was `le` (the
> Prometheus name for a **cumulative** `≤ edge` count) but the counts are
> **non-cumulative** per-bucket occupancy, so a standard Prometheus consumer
> misread every quantile. The key is renamed `le` → `bucket_ms` (the bucket's
> upper bound); the bucket math is unchanged. A consumer bound to `le` was already
> receiving wrong (non-cumulative) data.

```json
{ "frames_total": 1024, "frames_ok": 1020, "frames_error": 4,
  "inspect_compute_ms": {
    "count": 1024, "sum_ms": 8123.500, "mean_ms": 7.933,
    "buckets": [ {"bucket_ms": 0.5, "count": 12}, {"bucket_ms": 1.0, "count": 40},
                 "...", {"bucket_ms": 5000.0, "count": 3}, {"bucket_ms": "inf", "count": 1} ]
  },
  "capabilities": { "xi.image.decode": { "calls": 12, "errors": 0, "total_us": 3400, "max_us": 610 } } }
```

| Field | Meaning |
|---|---|
| `frames_total` | inspections recorded since process start (`= frames_ok + frames_error`) |
| `frames_ok` / `frames_error` | success / failure partition of `frames_total` |
| `inspect_compute_ms.count` | frames in the histogram (equals `frames_total`) |
| `inspect_compute_ms.sum_ms` | Σ per-frame inspect **compute** time, ms (kept in integer µs internally; here in ms) |
| `inspect_compute_ms.mean_ms` | `sum_ms / count`, or `0` when `count == 0` |
| `capabilities` | per-capability funnel metering, `name → { calls, errors, total_us, max_us }` (cumulative; `CapMetrics::snapshot_json`) |
| `inspect_compute_ms.buckets` | NON-cumulative counts; each entry counts frames in `[prev_edge, bucket_ms)` (NOT `≤ bucket_ms`), partitioned by the 13 ms edges (`0.5 … 5000`). `bucket_ms` is the bucket's upper bound (renamed from the Prometheus `le`, which implies a cumulative `≤`; these counts are per-bucket occupancy). The final `{"bucket_ms":"inf"}` is the overflow bucket. All bucket counts sum to `frames_total`. |

### `get_health`
`args: {}` → `data: { ... }`. The **one canonical health read** — the
core-owned health/state contract (schema `xi.health/1`). It subsumes the ad-hoc
liveness side channels (`get_state`, the `status` map, `dispatch_stats`'
`last_emit_age_ms`) under one point-query snapshot, same role
as `dispatch_stats` / `image_pool_stats` / `metrics`. Clients re-pull it on every
(re)connect — that is the delivery guarantee; the `health_changed` event (above)
is the low-latency accelerator between pulls. Full model + rationale:
[`new_gen/04-health-contract.md`](../new_gen/04-health-contract.md).

```json
{ "schema": "xi.health/1", "state": "degraded", "since_ms": 1751430000123,
  "boot_id": "9f3c…", "station_id": "line3-cell2",
  "unsaved": { "count": 2, "since_ms": 1751429998000, "lost": 0 },
  "components": [
    { "kind": "script",   "name": "inspect.cpp", "health": "ok",       "reason_code": "",             "since_ms": 1751429990000 },
    { "kind": "instance", "name": "cam0",        "health": "degraded", "reason_code": "plugin_fault", "since_ms": 1751430000123, "crash_count": 3,
      "lifecycle": "ready", "service": "degraded", "origin": "core", "custom": "", "detail": "" },
    { "kind": "group",    "name": "default",     "health": "ok",       "reason_code": "",             "since_ms": 0, "queue_now": 0, "running": 1, "dropped": 0 },
    { "kind": "source",   "name": "cam0",        "health": "ok",       "reason_code": "",             "since_ms": 0, "last_emit_age_ms": 41 }
  ] }
```

| Field | Meaning |
|---|---|
| `state` | top-level machine: `boot` → `project_loaded` → `running` ⇄ `degraded` / `draining` / `fault`. `degraded` = running, but the script failed, an instance has a fault or does not run, or a source is off or silent although it should not be |
| `since_ms` | wall-clock ms when the current `state` was entered (age = `now − since_ms`) |
| `boot_id` / `station_id` | the run-outcome identity slice (same values stamped on every `run_result`) |
| `unsaved` | how many live values are not saved, since when (`null` = none), and how many unsaved ones the last open has lost: [`get_unsaved`](#get_unsaved--accept_lost_values) has the list. No fault: it changes neither `state` nor a component |
| `components[].kind` | `script` \| `instance` \| `group` \| `source` \| `workflow` \| `host`: `bundle` (an [exported bundle](../contracts/deploy.md)) and `license` (a project with a [licence check](../contracts/license-check.md) in production mode), both with a `detail` text |
| `components[].health` | `ok` \| `degraded` (ran then faulted, still in service — the quarantine seed) \| `failed` (could not be brought into service, or `on_fault=refuse` pulled it out) |
| `components[].reason_code` | `plugin_fault` (caught crash, kept in service) \| `quarantined` (`on_fault=refuse` pulled it out) \| `prepare_failed` (a def was refused; at an open or a rebuild the instance then does not run) \| `load_failed` \| `asset_missing` (its def names an [asset](assets.md) that is not there) \| `fault_streak` (opt-in inferred outage) \| `compile_error` \| `watchdog_trip` (top-level `fault`) \| `undelivered` (it did not take the last pack that was pushed to it; until it takes one, or is rebuilt, removed or switched off) \| `source_off` / `source_silent` (a source, see below) \| `bundle_mismatch` (files of the bundle are not as exported) \| `license_refused` / `license_no_answer` \| a plugin's own token (`origin: plugin`, e.g. `link_down`) \| `""` when `ok` |
| `components[].since_ms` | when this component health was entered (`0` = not tracked / born state) |
| instance extras | `crash_count` — process()-crash count (also on `get_state`); `skipped_recovering` — calls of frames that came while the instance was being rebuilt after a fault ([`on_fault: "reinit"`](../guides/write-a-plugin.md#after-a-caught-crash--on_fault-policy-optional)) and were not given to it; `undelivered` — packs a script pushed to it that it did not take (missing door, crashed, out of service, or a `$fault` answer), each also named in that run's `run_result`; the instance state row (P2a): `lifecycle` (`starting` \| `warming` \| `ready` \| `stopping`, core only), `service` (`ok` \| `degraded` \| `fault` \| `unavailable`, the worse of the plugin's [`xi.health@1`](c-abi.md#64-xihealth1--plugin-service-self-report) report and the core fill-in; ties go to core), `origin` (`plugin` \| `core`: who holds `service`), `custom` (plugin's free token), `detail` (the plugin's text when `origin` is `plugin`). `health` is derived from `service` (`fault`/`unavailable` → `failed`) and `reason_code`/`since_ms` describe `service`. Instances that failed to load (skipped at open, lost in a reload) are listed with `service: fault`, `reason_code: load_failed`. Every row change is an [`instance_state`](#subscribe_events--unsubscribe_events) journal event |
| instance `used_by` | the workflows whose runtime use-trace contains this instance (P2b-1; more than one = shared). Empty until a workflow has run and `use()`d it |
| workflow rows (P2b-1) | one per declared workflow: `state` (`ready` \| `running` \| `error`), `service_health` (`ok` \| `degraded` \| `unknown`), `wf_gen`, `used`; `health` is the projection (`error` → `failed`, `degraded` → `degraded`), `reason_code` names the worst used instance (`<instance>:<reason>`, `<instance>:dependency_missing` for a removed/renamed one). `used_by` and these rows come from ONE workflow snapshot and derive against the instance rows of the same reply. See [`list_workflows`](#list_workflows) |
| group extras | `queue_now` / `running` / `dropped` — as on `dispatch_stats` |
| source extras | `last_emit_age_ms` — the existing emit-age signal, absent before the first frame. A source that [declares itself](c-abi.md#68-xisource1--what-a-source-declares) is always listed, with `on`, `expected` and `max_gap_ms`, and is `degraded` with `source_off` (off although it should be on: `auto_start` is set, or a fault ended it) or `source_silent` (on, and no frame for longer than its `max_gap_ms`); both clear by themselves. Any source whose frames no workflow takes (the script does not declare the one that subscribes, or no frame has a wanted `$tag`) is `degraded` with `not_inspected`. An `ok` source with `on: false` was stopped, or nobody started it. For any other source the core does **not** invent a staleness threshold |

Instance base health is derived from the `get_state` machine at query time (so it
cannot drift); the caught-crash `degraded` / `quarantined` overlay is core-owned.
See `get_state` for the single-instance point query.

**Post-fault policy (`on_fault`, item 14).** What happens to an instance whose
`process()`/`exchange()` faults and is caught is governed by a per-instance
`on_fault` policy — `reuse` (default; logged + `degraded`, stays in service),
`reinit` (rebuilt from its last committed config before next use, dropping
in-flight state; escalates to `refuse` after 3 consecutive rebuild failures), or
`refuse` (pulled from service → `failed`/`quarantined`; subsequent `process()`
calls fail fast). It is declared per-plugin in `plugin.json` (`"on_fault"`) with a
per-instance `instance.json` override, and defaults to `reuse` (nothing changes
unless declared). A quarantined instance is re-enabled through the existing
config-commit surface — `set_instance_def` / `commit_group`. See the plugin
authoring guide (`docs/guides/write-a-plugin.md`) and
`docs/new_gen/04-health-contract.md`.

### `get_unsaved` / `accept_lost_values`
A value set live (`set_instance_def`, `set_param`, a recipe, `commit_group`, `rollback`, an exchange
command) runs at once and is in the [history](#config-history-and-rollback), but a restart loads what is on
disk. `get_unsaved` `args: {}` says what differs:

```json
{ "count": 2, "since_ms": 1751429998000, "lost": 1,
  "working_copy": false, "save_command": "save_project",
  "items": [
    { "target": "det0", "kind": "instance", "name": "det0", "plugin": "blob_analysis", "where": "memory",
      "since_ms": 1751429998000, "def_gen": 41, "principal": "anna",
      "changes": [ { "key": "threshold", "saved": 120, "live": 135 } ] },
    { "target": "$param:min_area", "kind": "param", "name": "min_area", "where": "memory",
      "since_ms": 1751430000000, "def_gen": 42, "principal": "anna",
      "changes": [ { "key": "value", "saved": 40, "live": 55 } ] } ],
  "lost_values": [
    { "target": "cam0", "kind": "instance", "name": "cam0", "plugin": "my_cam", "ts": 1751420000000,
      "def_gen": 33, "principal": "anna", "changes": [ { "key": "gain", "was": 3, "now": 1 } ] } ] }
```

| Field | Meaning |
|---|---|
| `where` | `memory`: a restart loses it. `working_copy`: saved there, so a restart keeps it, but the project does not have it yet (`commit_working_copy`) and a discard drops it |
| `since_ms` | when the target stopped being as saved. Setting it once more does not move it |
| `save_command` | what saves all of it: `save_project`, or `commit_working_copy` when there is a working copy. Both without args |
| `changes` | at most 8 (`more`: how many are not listed); a nested key is `a.b`. A side that does not have the key is absent. A value over 200 characters is `{"$bytes": n}` |
| `items`, `lost_values` | at most 50 each; `count` and `lost` are exact |
| `lost_values` | what the history had as last live value, never saved, when the backend ended or the project was closed, and what was loaded instead. Reported at `open_project` (params and instances of the script at the next `compile_and_load`), also as an `open_project_warnings` entry, a recent error and a `values_lost` journal event. Nothing is put back: set the value again, or `rollback` to `def_gen` |

A value that is set back to the saved one is not unsaved. A [machine override](#machine-base-overrides)
is on disk as soon as it is set, so it never is. Keys in the plugin's `manifest.runtime` do not
count. What is not seen: a plugin that changes its own def without a command. The core saves nothing by itself.

`accept_lost_values` `args: { "target"? }` takes the lost values (or one) off the list, for every
client; setting the target again does that too. The reply is that of `get_unsaved`. After the next open they are
not reported again. `get_unsaved` is observer-readable.

### `get_mode` / `set_mode`
In **production mode** the backend runs what is loaded and changes no program: no compiler, no
other set of plugins or instances, no other project. [Deploy guide](../guides/deploy.md#production-mode).

`get_mode` `args: {}` → `data`, also the reply of `set_mode` `args: { "mode": "dev" | "production" }`:

```json
{ "mode": "production", "locked": true,
  "bundle": { "id": "3fa9…", "name": "Line 1", "created": "…", "ok": true, "errors": [], "tuned": ["project/project.json"] },
  "license": { "state": "ok", "detail": "", "trouble": "", "since_ms": 1751430000123 },
  "refused": { "compile_and_load": "change it in dev mode, test it, and export a new bundle" } }
```

| Field | Meaning |
|---|---|
| `locked` | the backend runs from an exported bundle: always production, `set_mode dev` is refused |
| `bundle` | `null`, or the [bundle](../contracts/deploy.md): `errors` is damage, `tuned` what was changed on purpose since the export |
| `license` | `null` (nobody is asked), or the state of the [licence](../contracts/license-check.md): `ok` \| `refused` \| `no_answer`. `trouble`: the last timed check gave no answer; the line runs on |
| `refused` | the commands that are refused now, with what to do instead. Empty in dev mode. A client hides these instead of keeping a list |

A refused command replies `ok: false`, `error: "mode_refused: …"`, `data: { "code": "mode_refused",
"mode": "production", "command": …, "instead": … }`, and is audited. Refused are
`compile_and_load`, `recompile_project_plugin`, `rebuild_plugins`, `rescan_plugins`,
`export_project_plugin`, `set_toolchain_override`, `create_project`, `open_project`,
`create_instance`, `remove_instance`, `rename_instance` and `discard_working_copy`. In a bundle
its own project, its own script DLL and `discard_working_copy` are allowed. Everything else works
as in dev mode: params, defs, `prepare` / `commit`, rollback, overrides, `put_asset`, switches. A
`commit_working_copy` is refused when the working copy has another program (code, plugins, `project.json`
beside the params) or other instances than the project. Logs, recipes and results in it are fine.

`set_mode` changes nothing that runs. It needs the control seat, and a plugin cannot send it. The mode
is not kept over a restart; `--mode=production` starts in it. A change is in the lifecycle journal
(`mode_changed {mode, principal}`).

### `list_workflows`
`args: {}` → the active script's workflows (production-ready-core.md §1.2, P2b-1..P2b-3).
Read-only (observers may call it).

```json
{ "script_generation": 3, "workflows": [
  { "name": "main", "legacy": true, "inputs": [], "outputs": [],
    "subscriptions": [ {"source":"*","tags":[]} ], "lanes": [],
    "state": "ready", "health": "degraded", "reason_code": "hp:link_down",
    "switching": false, "calls": 0, "wf_gen": 41, "wf_seq": 1207, "used": ["hp"], "used_complete": true, "missing": [] },
  { "name": "top_insp", "legacy": false,
    "inputs":  [ {"key":"img","type":"image","required":true},
                 {"key":"cfg","type":"json","required":false,"default":"{}"} ],
    "outputs": [ {"key":"report","type":"json"} ],
    "subscriptions": [ {"source":"cam0","tags":["top"]} ],
    "lanes": [ {"group":"","max_parallel":2,"queue_depth":8,"overflow":"drop_oldest",
                "result_order":"arrival","queue_now":0,"running":1,"high_watermark":3,"dropped":0} ],
    "state": "running", "health": "unknown", "reason_code": "",
    "switching": false, "calls": 12, "wf_gen": 42, "wf_seq": 0, "used": [], "used_complete": true,
    "missing": [ {"name":"plc","push_only":true} ] } ] }
```

| Field | Meaning |
|---|---|
| `legacy` | `main` driven by `XI_INSPECT_ENTRY` / `xi_inspect_entry` (a script with no workflow table, or a table without `main`) |
| `inputs` / `outputs` | the declared I/O; types are the generic pack types `image` / `json` / `str` / `i64` / `f64` / `bool` / `bytes` / `blob` |
| `subscriptions` | from the project `workflows` block: `[{source, tags}]` (`tags: []` = every frame). Without a block, `main` shows `[{"source":"*","tags":[]}]` (legacy: subscribed to every source) and the other workflows `[]`. A workflow not listed in a block has `[]` |
| `lanes` | its active dispatch lanes (`[]` when dispatch is down or it is not routed): `[{group, max_parallel, queue_depth, overflow, result_order, queue_now, running, high_watermark, dropped}]` — one per workflow with a block; a legacy `main` has one per `parallelism.groups` lane (or the default lane). Counters: see [`dispatch_stats`](#dispatch_stats) |
| `state` | `error` (its latest PUBLISHED `run_result`, in `wf_seq` order, was a system failure: crash, `XI_SYS_BAD_IO`; until a later clean result) \| `running` (its own lane is active: listed in the `workflows` block — or `main` without a block) \| `ready` |
| `health` | propagated from the instances it used: `unknown` (not run yet — the trace is empty), `degraded` (a used instance is not `service: ok` + `lifecycle: ready`, `reason_code` = `<instance>:<reason>`; or it was removed / renamed since it was used, `reason_code` = `<instance>:dependency_missing`, until the trace is rebuilt by the next script swap or project open), `ok` |
| `switching` | a workflow-scoped [`commit_group`](#commit_group) is holding its lane. Commands run one at a time, so a WS client sees `true` in the `workflow_state` events around the barrier rather than in this reply |
| `calls` | how many times it ran through `xi::workflow(..).call` / `call_async` since boot. Calls take no `wf_seq` and do not move `state` |
| `wf_gen` / `wf_seq` | its generation, and the last `wf_seq` it stamped on a `run_result`. `wf_gen` advances on every script swap and whenever an instance in `used` gets a new `def_gen` (any command that records a config change; a `commit_group` that changes several used instances advances it once). It is current before the new def can be used by a new run, except for an `exchange_instance` that changes the def: the host only learns of that when the exchange returns |
| `used` | its runtime use-trace (instances `use()`d by its runs, including through workflows it called; reset on script swap and project open/close) |
| `used_complete` | `false`: more instances than the trace can hold; `used` is a part |
| `missing` | instances its runs reached for that do not exist (the call got "no such instance"), since the last script swap, at most 64. `push_only`: only `push()`ed to, so the script got no reply it could use. The instance need not be a sink: `push()` runs any other one in place |

Changes are journaled as `workflow_state` events; script swaps as `workflow`
events ([`subscribe_events`](#subscribe_events--unsubscribe_events)).
**Ordering vs. replies:** like `cmd:run`, the reply comes first — the
`workflow` / `workflow_state` events a `compile_and_load`,
`open_project`, `close_project`, `create_project`, `discard_working_copy` or
`load_project` causes are journaled only after that command's reply was sent
(each of these commands holds workflow reconciles across its reply and publishes
one coalesced reconcile after it; a hold also waits out a reconcile that was
already in progress, so no reconcile admitted before the command can publish the
command's intermediate state ahead of its reply), so a client that maps
generations from the reply never sees them before it. Config commands
(`set_instance_def`, `commit_group`, …) do not hold: their `workflow_state` events
(new `wf_gen`, `switching`) may precede the reply. `used` lists each instance name once: after an
instance is removed and recreated under the same name, the name appears once
(the live instance wins; a name whose only entry is the removed one stays
`<name>:dependency_missing`). Workflow `health` is
not folded into the top-level system state (that is derived from instance and
core rows only — [health contract](../new_gen/04-health-contract.md)).

### `list_instances`
`args: {}` → `data`: `{instances, params}`, plus the same content as an
[`instances`](#instances--backend-to-client) message to every client.

### `list_plugins`
The reply also carries a top-level `packages` array alongside `data`. Each
entry has `name`, `version` (empty when unspecified), `path`, `ok`,
`errors` (array of strings) and `plets` (the folders that `package.json` lists), for declared packages only. Rejected packages remain visible here.
[Package discovery](packages.md) emits `error`, `warn` and `info` log messages.

`args: {}` → `data:` JSON array, one entry per registered plugin:

```json
[
  { "name": "blob_analysis", "description": "...", "folder": "...",
    "has_ui": true, "pluginlets": ["controls"], "loaded": true,
    "prebuilt": false, "origin": "global",
    "manifest": { "params": [...], "inputs": [...], "outputs": [...] } }
]
```

`list_plugins`, the `plugins` array in project snapshots and successful
`get_plugin_ui` replies include `contributes`, `provides` and `requires`
when present, preserving the [manifest values](./c-abi.md#71-contribution-points-and-capability-declarations)
including mixed string and object requirements.

`pluginlets` (doc 37) is present only when `plugin.json` declares a
`"pluginlets"` list, and `readonly_commands` (the exchange commands that an observer may
send, and any client may poll) only when it declares those; `prebuilt` marks `build: cmake`/prebuilt plugins (the
extension offers a per-plugin Rebuild for them); `origin` is `project` or
`global`.

`manifest` is present only if the plugin's `plugin.json` defines a
top-level `manifest` block (free-form; see
`docs/reference/c-abi.md`). Backend passes it through verbatim —
older plugins simply omit the field.

### `recent_errors`

Returns the last 64 errors captured across the three asynchronous
error channels (`rsp.error`, `log` level=error, `event` errors).
Lets a scripted client correlate "the cmd I just sent" with any
side-channel errors that landed around the same time — the WS spec
doesn't carry `cmd_id` / `run_id` on async events / logs yet, so
this ring is the workaround.

`args: { "since_ms": <int> (optional) }` — return only entries with
`ts_ms >= since_ms`. Use the `ts_ms` of the last-known error from a
previous poll to fetch incrementally.

A plugin's (or script's) own `host_api->log(level, msg)` also feeds these
channels: **WARN** and **ERROR** lines are forwarded to a live `log` event
(so they reach a connected operator instead of dying on the backend's
unwatched stderr), and **ERROR** lines additionally land in this
`recent_errors` ring (`source: "plugin"`). DEBUG/INFO stay on stderr only.
This matters on an unattended PC where nobody is watching the console — a
plugin's self-diagnostics now surface over the WS.

### `toolchain_health`

`args: {}` → reports the C++ build toolchain for the open project. Each
component is resolved with priority **project override → environment variable →
built-in probe**, and the same resolved paths feed both the compiler and the
generated `c_cpp_properties.json` (so IntelliSense can't drift from the build).

```jsonc
{ "all_ok": true, "project": "<dir>", "components": [
  { "key": "include",   "label": "xi headers",      "ov_key": "include_dir",
    "env_var": "",            "path": "...", "source": "default",
    "exists": true, "optional": false, "ok": true,  "hint": "" },
  { "key": "opencv",    "label": "OpenCV",           "ov_key": "opencv_dir",
    "env_var": "OpenCV_DIR",  "path": "...", "source": "env",     "ok": true, ... },
  { "key": "turbojpeg", "label": "libjpeg-turbo",    "ov_key": "turbojpeg_root",
    "env_var": "TURBOJPEG_ROOT", "optional": true, ... },
  { "key": "ipp",       "label": "Intel IPP",        "ov_key": "ipp_root",
    "env_var": "IPP_ROOT",       "optional": true, ... },
  { "key": "vcvars",    "label": "MSVC (vcvars64)",  "ov_key": "vcvars",
    "env_var": "",            "path": ".../vcvars64.bat", ... }
]}
```

- `source`: `"override"` (pinned in `project.json`), `"env"`, `"default"` (built-in
  candidate), or `"none"` (unresolved).
- `ok`: an explicit override that doesn't resolve is always `false`; a **required**
  component (`include`/`opencv`/`vcvars`) must exist; an **optional** accelerator
  that's simply absent is `ok: true`.
- `hint`: human-readable fix when `ok` is false (or "optional, not installed").

### `set_toolchain_override`

`args: { "key": "include"|"opencv"|"turbojpeg"|"ipp"|"vcvars", "path": "<dir-or-file>" }`
→ pins (or, with an empty `path`, clears) one path in the canonical
`project.json` `"toolchain"` block:

```json
{ "toolchain": { "opencv_dir": "D:/libs/opencv/build",
                 "vcvars": "D:/VS/VC/Auxiliary/Build/vcvars64.bat" } }
```

The backend re-resolves the globals immediately, then replies `{ "applied": true,
"recompile_needed": true, "health": <toolchain_health> }` — the VS Code extension
refreshes `c_cpp_properties.json` from that health. The change takes effect on the next
`compile_and_load`. Surfaced in the editor under **Project Settings → C++
Toolchain** (see [`guides/build-and-run.md`](../guides/build-and-run.md) §5).

Reply (`data` is an array, newest last):

```json
[
  { "ts_ms": 1777300000123, "source": "rsp",
    "message": "compile_and_load: missing path", "cmd_id": 17 },
  { "ts_ms": 1777300000456, "source": "log",
    "message": "script crashed after 12ms: 0xC0000005 (...)",
    "run_id": 42 }
]
```

`cmd_id` / `run_id` are present only when the error site knew about
them. Migration of all error sites to the unified `emit_error_log` /
`send_rsp_err` helpers is incremental — older sites still emit the
log without recording, so the ring is best-effort coverage today.

A happy-path call returns `[]` — that's the "nothing to report"
answer, not an indication the ring is disabled. To see one in action,
trip a deliberate failure and re-poll:

```python
from xinsp2 import Client
with Client() as c:
    try: c.call("nonexistent_cmd")
    except Exception: pass
    print(c.recent_errors())
    # → [{'ts_ms': ..., 'source': 'rsp',
    #    'message': 'unknown command: nonexistent_cmd', 'cmd_id': N}]
```

### `image_pool_stats`

Per-owner ImagePool footprint. Each plugin instance and each loaded
script gets a unique `owner` id; allocations made on behalf of that
owner are tagged. Use this to spot leaks — a plugin / script whose
handle count keeps climbing across runs is holding pool entries it
should be releasing.

`args: {}` →

```json
{
  "total":      { "handles": 47, "bytes": 14745600 },
  "cumulative": { "total_created": 8210,
                   "high_water":    52,
                   "live_now":      47 },
  "packs_live": 3,
  "by_owner": [
    { "owner": 1, "label": "script:inspect_v3.dll",
      "handles": 32, "bytes": 9830400 },
    { "owner": 2, "label": "instance:det (local_contrast_detector)",
      "handles": 15, "bytes": 4915200 },
    { "owner": 0, "label": "<host>",
      "handles": 0,  "bytes": 0 }
  ]
}
```

`total` and `by_owner` are **live snapshots** — they reflect what's
in the pool right now. Between runs (once a run's images are released),
they typically drop to zero, which can be confusing. `cumulative` solves that:

- `total_created` — every `image_create` since backend startup.
- `high_water`   — peak `live_now` ever observed.
- `live_now`     — same as `total.handles` (alias for clarity).
- `packs_live`   — sealed xi.pack@1 packs alive right now (the event payload
  plane). With no frame in flight it returns to its idle baseline; a value that
  climbs across stop/reload/project switch is a leaked event ref. A script that calls
  `xi::result_attach` has a higher baseline: the event journal keeps the attached packs
  of the last `ring_size` events, up to `pack_ref_bytes` (`dispatch_stats` `journal`
  `pack_refs`; subtract it). They go when newer events push them out, or with the project.

For "did this script ever allocate?" / "is the peak growing across
runs?" use `cumulative`. For "what's holding memory right now?"
use `by_owner`.

`label` is human-readable (`script:<dll>` / `instance:<name> (<plugin>)` /
`<host>`); the `(orphan)` suffix appears when an owner_id can't be
matched to a live instance — those are the sweep candidates the
ledger missed (rare, indicates a logic gap).

Backend automatically `release_all_for(owner)` sweeps:
- on `CAbiInstanceAdapter` destruction (instance destroyed)
- on script reload (a `compile_and_load` that swaps the script DLL)

All instances and scripts run in-process, so every handle is counted
here — there is a single host ImagePool.

### `set_param`
`args: { "name": "sigma", "value": 3.5 }` → `data: { "def_gen": N }`. Recorded as a
[config change](#config-history-and-rollback) of target `$param:<name>` with def
`{"value": ...}`.

### `set_instance_def`
`args: { "name": "cam0", "def": { ... }, "layer"?: "project" | "machine" }` →
`data: { "def_gen": N }`, the instance's new
[config generation](#config-history-and-rollback). A failed `set_def` writes an
`ok:false` config record and does not bump `def_gen`. Every call holds all dispatch
until the def is in ([Commands that hold dispatch](#start--stop)); for several instances
use `prepare_instance` + one `commit_group`. A def staged earlier with
`prepare_instance` is void from here on (also after `rollback`): the next `commit_group`
leaves the instance as it is and says so in `warning`.

`layer` (default `"project"`) picks which layer the request writes; see
[Machine base overrides](#machine-base-overrides). The plugin always receives
the **effective** def (project layer merged with the machine patch):

- `"project"`: with a machine override in place, the plugin gets
  `merge(def, patch)` — the machine value wins — and the override's `base`
  follows the new project value.
- `"machine"` (plugin instances only): rewrites the override patch. Every key
  **present** in `def` whose value differs from the project layer goes into the
  patch (nested objects key by key, arrays and scalars whole); a key equal to the
  project value leaves the patch; an explicit `null` removes the key from the
  effective def, which sets it back to the plugin's default. Keys absent from `def` keep their current override. Refused when
  an override for this name exists for a different plugin (`clear_override` it
  first). The override file is written (atomic, read back) before `set_def` and
  restored if `set_def` fails. A `machine_only` key is always stored, also with the
  value the plugin has now: it is a decision for the open project.

### `get_instance_def`
Symmetric read of `set_instance_def` — returns an instance's full def JSON.
`args: { "name": "cam0" }` → `data: { ... }` (the def; `ok: false` if no such
instance). The def includes any assets the plugin round-trips through
`get_def`/`set_def` — e.g. a matcher's per-template `image_png_b64` — so
`get_instance_def` → `set_instance_def` is an exact round-trip, and looping it
over `list_instances` snapshots a whole project (the basis for portable config
bundles). Resolves backend (plugin-manager) instances first, then script-loaded
instances.

`args: { "name": "cam0", "layers": true }` → `data: { "project": {...},
"machine": {...} | null, "effective": {...} }`: the project layer (what
`instance.json` gets on save), the machine merge patch (`null` when none
applies) and the def the plugin runs. An override file for a different plugin
adds `"machine_mismatch": {"plugin": "<name>"}`. `machine_only` keys the file has for another
project only are not applied and listed in `"machine_ignored": ["auto_enable"]`. After a rename
`"machine_file"` names the override file. Script
instances return `machine: null`.

### `clear_override`
`args: { "instance": "cam0", "keys"?: ["thr", "cam.gain"] }` →
`data: { "def_gen": N, "patch": {...}, "applied": true | false }`. Removes the
named keys (dotted paths reach into nested objects; emptied objects are pruned)
or, without `keys`, the whole patch from `<machine-dir>/overrides/<instance>.json`;
an empty patch deletes the file. Keys the plugin declares `machine_only` are taken as names,
not paths, and with `keys` only this project's value goes; without `keys` the whole file goes,
what other projects set included. For a live instance of the override's plugin the
new effective def is applied (inside the dispatch drain, like
`set_instance_def`); for an orphaned or plugin-mismatched override only the file
changes (`applied:false`). Error when there is no override, or when the one of that name belongs
to an instance that was renamed. Recorded as a config
change with `op:"clear_override"`, `layer:"machine"`. Mutating: control seat + role.

### `exchange_instance`
Generic passthrough to an instance's `exchange()` method — used by plugin
UIs that ship their own command vocabulary.
`args: { "name": "cam0", "cmd": { ... } }` → `data: <whatever the plugin returns>`

The plugin receives `cmd` with `"$conn":<requesting connection id>` stamped in as
the first key (see *Seats*). An observer seat may send only the commands the plugin
lists in `plugin.json` `readonly_commands`.

A command NOT listed in `readonly_commands` may change the def, so the core reads
`get_def()` before and after it and writes a [config change](#config-history-and-rollback)
(`op:"exchange_instance"`) when the def changed. The three calls are one step for the
instance: no `on_fault: "reinit"` comes between the command and the snapshot. That costs two `get_def` calls per
such exchange (control plane, never per frame), so list polling/status commands
in `readonly_commands`. Script-declared instances declare no readonly commands and
are always bracketed. While a def is staged on an instance (`prepare_instance` waiting
for its `commit_group`), anything that may change the live def makes it obsolete: a
`set_instance_def`, a recipe, a rollback, a fault reinit, or an exchange whose top-level
`command` is not in the plugin's `readonly_commands` (an unknown command counts as a
change; the check is made on every attempt, also one that fails or throws). The commit
then answers `stale: "superseded"`, and nothing staged before a script reload survives it. Script instances are unstaged:
`prepare_instance` applies the def at once (under the workflow barrier) and
`commit_group` proves it.

### `machine_info`
`args: {}` → `data: {machine_dir, principal, role}`. The absolute machine directory
and the caller's authenticated identity. Observer-readable. Here `role` is the
permission set. The `role` in `hello` and `claim_control` still describes the seat.

### `audit_tail`
`args: {"n": 50}` → `data: {records: [...], dropped: N}`. Requires the control seat
and role permission for `audit_tail`. Returns the `data` of the newest N records of
the journal's **audit family** (`control` and `config` events plus
`audit_truncated` notices, all boots still on disk) in chronological order
(default 50, maximum 10000), before recording this request. The call first waits
(at most 1 s) until the journal writer has persisted every earlier event.
`dropped` counts the journal events (all kinds) lost since startup, each once (ring
overwrites before persistence, failed writes, allocation failures); it equals
`lost_events` of the `journal` block in `dispatch_stats`. Loss also warns on stderr (once per failure
streak, plus a "recovered" line).

The backend records commands outside the observer allow-list and all refusals
(including failed reads, unknown commands and malformed envelopes). A successful
`claim_control` is on the allow-list but is still recorded when it changes the
seat holder (including `force:true` takeovers); an idempotent claim is not.
`ok` is the result actually replied (`ok:false` whenever an error reply was
sent, even with an empty message), never inferred from the error text. A record looks like this

```json
{"type":"control","ts":1797292800000,"boot_id":"00112233445566778899aabbccddeeff","principal":"alice","conn":2,"cmd":"shutdown","args":{},"truncated":false,"ok":false,"error":"role 'observer' denies shutdown","duration_ms":0.04}
```

`ts` is Unix time in milliseconds at dispatch. Duration and success cover the
synchronous handler, including its reply, without waiting for asynchronous work.
Successful records omit `error`. Above 2048 input bytes, `args` becomes a text
prefix with `truncated:true`. Invalid JSON is also stored as text. Command names
and error messages are capped at 2048 bytes each. A `run` that was launched also
carries `run_id`: `ok` is only the acceptance, the outcome is the `run_result`
event with the same `run_id`. Records are journal events (`kind: control`) in the
audit segment family `<machine-dir>/events/audit-*.jsonl` (see
[Event journal files](#event-journal-files-and-eventsjson)). The writer drains on
orderly shutdown for at most about 2 s; if the disk is stalled the backend logs
that events were lost and exits anyway. Abrupt exit may lose the last ~10 ms of
events. Restrict access to these files because arguments can contain sensitive data.

### `subscribe_events` / `unsubscribe_events`
`args: {"from"?: {"boot_id": "<hex>", "seq": N}, "kinds"?: ["run_result", ...]}` →
`data: {boot_id, head_seq, from_boot_id, from_seq, resumed_gap, audit}`.
Observer-readable. Subscribes this connection to the **host event journal**
(`xi.event/1`, [production-ready-core §4](../roadmap/production-ready-core.md#4-host-event-stream)).
A new call replaces the connection's subscription; `unsubscribe_events` (`args: {}`)
ends it; closing the connection ends it too.

Each event arrives as
`{"type":"event","name":"journal","data":<envelope>}` with the envelope

```json
{"seq":42,"boot_id":"00112233445566778899aabbccddeeff","ts_ms":1797292800000,"kind":"run_result","data":{"code":1,"msg":"","run_id":7}}
```

A `run_result` whose script called `xi::result_attach` also has
`"pack":{"id":N}` before `data` (the disk stores only this id). `"expired":true` is
added when the backend no longer holds the pack: it left the in-memory window
(`ring_size` events), was evicted by the `pack_ref_bytes` budget, or the project was
switched. The bytes are only available in process
([`xi.events@1`](./c-abi.md#66-xievents1--in-process-event-subscription)).

`seq` is a u64, gapless per boot; `(boot_id, seq)` is the global key. A new
backend process is a new `boot_id` and its `seq` restarts at 1.

| `kind` | `data` |
|---|---|
| `run_result` | the `run_result` event body (above), `run_id` included |
| `control` | the command audit record (`audit_tail`) |
| `config` | the config change record ([Config history](#config-history-and-rollback)) |
| `lifecycle` | `{"event": ...}`: `boot_boundary {prev_boot_id, prev_last_seq}` (always seq 1 of a boot), `project_open {folder[, created]}`, `project_close {folder}`, `script_swap {script_generation, def_gen}`, `dispatch_up` (a script is loaded, or a hold ended), `dispatch_held {reason}` (`partial_commit`, `license_refused`, `license_no_answer`), `mode_changed {mode, principal}`, `values_lost {target, def_gen, principal, changes}` (an unsaved live value of the session before is not there any more), `partial_commit_accepted {instances, principal}`, `shutdown`, `journal_gap {from, to}`, `audit_truncated {segment, reason, before_seq, before_boot_id}` |
| `instance_state` | one instance state row after a change: `{name, lifecycle, service, origin, reason_code, detail, custom, since_ms, health, coalesced[, removed:true]}` (fields as on [`get_health`](#get_health)); `coalesced` counts the plugin-reported changes folded into this record by the per-row publication window (at most one record per row per ~50 ms for `xi.health@1` changes; the final state is always published — [health contract](../new_gen/04-health-contract.md)); `removed:true` is the final record of an instance that went away (remove, rename, project close/open) |
| `workflow` | a script swap (or a project switch / close, which unloads the script) added, removed or changed (I/O signature) a workflow: `{workflow, change: "added"\|"removed"\|"changed", legacy, inputs, outputs, wf_gen, script_generation}` |
| `workflow_state` | a workflow's derived state moved: `{workflow, state, health, reason_code, switching, wf_gen, used}` (fields as on [`list_workflows`](#list_workflows)); published on start/stop, script swap, the first run that grows its use-trace, an error edge, a new `wf_gen`, `switching` on / off and any `instance_state` change of an instance it uses (coalesced: only real changes are journaled). `script_generation` too |

Delivery order: without `from` the subscription is live only (from `head_seq + 1`).
With `from` it replays from that point: older boots from their segment files (each
old boot runs to its last persisted event, then the next boot starts at its seq-1
`boot_boundary` record), then the current boot from disk and the in-memory ring,
then live. `from = {boot_id, last_seen_seq + 1}` therefore resumes with no gap and
no duplicate. An unknown or retired `boot_id` starts at the oldest boot still on disk
and the reply says `resumed_gap: true`. `kinds` filters by kind (unknown kinds are
an error). The audit kinds (`control`, `config`) are only delivered to the control
seat (`audit: true` in the reply); an observer's subscription silently omits them,
and an observer asking only for audit kinds is refused.

A reader (this subscription, `xi.events@1`, the writer) never costs an event, however
slow it is. Events are lost before they reach disk only when the writer falls a full
ring behind, or memory runs out (`append_failures`); they are covered by one `lifecycle`
`journal_gap {from, to}` event and the `journal` block of `dispatch_stats`. The
last ~10 ms of events can be lost if the process dies.

Backpressure: each subscriber has its own delivery thread; catch-up reads never run
on dispatch. A delivery batch examines at most 4096 records (filtered-out ones
included) and checks for cancellation between records; `unsubscribe_events`,
a disconnect or shutdown waits for the thread at most ~0.5 s (shutdown ~2 s in
total) and then detaches it. If the connection's outbound backlog stays above the subscriber bound
(`subscriber.max_events` / `subscriber.max_bytes` in `events.json`) for longer than
`subscriber.stall_ms`, the backend **drops the connection** (the same path as the
outbound byte cap). The client reconnects and resumes with `from = last seq + 1`.

### `claim_control`
`args: { "force"?: bool }` → `data: { "conn": <your id>, "role": "control", "previous": <id of the previous holder, 0 = was free, == conn = you already held it> }`

Take the control seat (see *Seats*). Succeeds when the seat is free, already
yours (idempotent), or `force:true` (the current controller is demoted to
observer — there is never a moment with two controllers). When it succeeds and the
holder changed, **every** connection receives `event control_changed`. Without
`force` on a seat held by another connection it fails with `ok:false`,
`control seat held by connection <n> (pass force:true to take it)`, and nothing
changes. Both seats may attempt a claim. The role must allow `claim_control`
and, for `force:true`, also `claim_control.force`. Taking a seat leaves the role unchanged.

### `get_state`
Orchestrator read: the host-tracked instance state machine.
`args: { "name": "cam0" }` → `data: { "state": "created"|"active"|"faulted",
"last_error": "...", "crash_count": N }` (`ok: false` if no such instance).
`crash_count` counts `process()` faults (SEH crash / thrown exception) for this
instance — a plugin crash leaves the instance `active` and returns NA, so this is
how a host detects a per-instance crash LOOP (and alerts) rather than just seeing
"NA result" every frame. Coarse by design — the
host records only these three states, driven by the host-visible verbs
(`create_instance` → `created` (its health row is already `ready`: a constructed
instance works with its default def, and a rename keeps it `ready`); a successful `set_instance_def`/`commit_group` →
`active`; a failed one → `faulted` with `last_error`). Fine staging/ready
sub-state stays plugin-side via `exchange {command:"get_status"}`. An instance
that exists but has had no host-visible transition yet reads `created`.

### `prepare_instance`
Orchestrator **stage**: load a new config's heavy assets into an instance's
background staging slot, off the critical path — the live config keeps running.
`args: { "name": "cam0", "def": { ... }, "folder"?: "..." }` → `data: { "def_gen": N }`
(backend instances; a script instance returns its exchange reply). For a
plugin that opted into the ABI v7 `XI_PLUGIN_STAGED` path this calls its **ungated**
`prepare()` (runs concurrent with `process()`); otherwise it falls back to a gated
`set_def` (immediate swap — the tier-1 path, with the workflows that use the instance
held and their frames queued meanwhile). Pair with `commit_group` to swap the
staged config in frame-perfectly. Resolves backend instances first, then script-
loaded ones (which keep the `exchange {command:"prepare"}` convention).
A staged plugin's live def does not change at prepare, so no config record is
written and `def_gen` is unchanged. The tier-1 fallback changes the live def at
once and is recorded as `op:"prepare_instance"`.

### `commit_group`
Orchestrator **drain-barrier**: call the first-class `commit()` on a GROUP of
instances atomically w.r.t. inspection runs. The host quiesces dispatch + drains
in-flight runs so no `process()` is mid-flight, commits every target in that one
no-process window (no run ever sees a half-committed group; a script thread outside any
run waits at its `use()` meanwhile, see
[dispatch](../internals/dispatch.md#3c-workflow-scoped-barrier-p2b-3)), then resumes
dispatch — a config switch must not stop the stream.
`args: { "instances"?: ["a","b"], "group"?: "line1", "plugin"?: "binarize",
"workflow"?: "top_insp", "cmd"?: { ... } }` → `data: { "status": "committed"|"partial", "results": [ { "name", "ok", "def_gen", "result" }, ... ] }`.
Each target whose live def changed gets one config record (`op:"commit_group"`)
and a new `def_gen`. A failed target gets an `ok:false` record.
A selector that is present must select something: an empty `instances`, one with an
entry that is not a name, or a non-string `group` / `plugin` / `workflow` is an error,
never read as "absent".
An exception or crash in `commit()`, or a `commit()` that returns a failure (ABI v13),
fails the target. A target whose def can no longer be read after the commit failed:
whether it applied is unknown. A target whose staged def was not committed carries a
`"warning"` text and a machine-readable `"stale"`: `"superseded"` (a later change
replaced it), `"failed"` (an earlier commit of it failed) or `"rollback"`; match
`stale`, not the text.
Overall `ok: false` if any target failed. Resolves backend instances first, then
script-loaded ones.

> **Shipped (wire change).** The reply carries a top-level `status`
> field: `"committed"` (all targets committed) or `"partial"` (any target
> faulted). The all-or-none commit **semantics** (sequential, no rollback) are unchanged.

**What counts as committed.** After `commit()` the host reads the def back. A target failed when its
def is unchanged and not the prepared one; when its def names an [asset](assets.md) that cannot be
kept (the plugin runs it, a recovery goes to the def before it); or when an instance that was out of
service still reports the plugin's default for a key for which something else was prepared: it stays
out of service. (Keys that are [no configuration](c-abi.md#7-plugin-manifest--pluginjson), such as
counters, do not count.)

**Partial commit.** When any target failed (also a `rollback` that could not put the old
def back) dispatch is **held**: `get_health` says `project_loaded`, the journal has
`dispatch_held {reason:"partial_commit"}`, and a sticky `@commit` status is set. No frame
runs on the half-applied group: queued and arriving ones get `config_fault` drop markers,
and `run` is refused, naming the instances. The flag is set before any lane is let go, so this
also holds while another run is stuck. The hold ends

- when **that group** is consistent: every target has the def the commit wanted (the failed
  one was configured after all, with `prepare_instance` + `commit_group` or
  `set_instance_def`), or every target has the def it had before the commit (`rollback` /
  `set_instance_def` on the ones that took the new one). Any other edit of a target repairs
  nothing, and a def that cannot be read back proves nothing. A removed instance no longer
  counts. Several held groups are tracked one by one;
- when a later `commit_group` or `load_project` configures **all** targets of the group
  successfully, with whatever defs. A `commit_group` with nothing newly prepared proves
  nothing, and a good commit of other instances ends nothing;
- by `accept_partial_commit` `args: {}` → `data: { "instances": "a, b", "principal": ... }`:
  the operator takes the group as it is. Audited, with a `lifecycle`
  `partial_commit_accepted` event that names the instances;
- when another project is opened, or the project is closed.

Dispatch then comes up by itself.

**Addressing.** Targets are the deduped union of an explicit `instances[]` (which
also covers script-side instances) plus selectors that expand against existing
backend-instance properties — no new schema: `group` (the instance's dispatch
group) and `plugin` (its plugin type). Reusing `group`+`plugin` is the zero-schema
choice covering the common cohorts ("all of line1", "all binarize"); a dedicated
per-instance tag would only be needed if a config-switch cohort must cut ACROSS
dispatch groups.

**Workflow-scoped barrier (`"workflow"`, P2b-3).** With a `workflow`, the barrier
holds only the workflows the targets touch; every other workflow keeps running and
loses no frame.

- **Targets.** `instances` / `group` / `plugin` select them as above. `workflow`
  alone targets every instance in that workflow's use-trace, including what its last
  runs add while they are drained; an empty or incomplete trace, also one that becomes
  incomplete during the drain, is an error (name the instances) and commits nothing.
- **Held:** the named workflow, plus every workflow whose use-trace contains a
  target (so a **shared** instance holds all its users), plus every routed workflow
  whose trace is empty or incomplete (unknown = touches everything), plus every
  workflow that has called one of those. Use through called workflows counts.
- **Never mixed.** No run, of any workflow, sees a part of the commit. A run of a
  workflow that is not held and reaches a target for the first time (a branch never
  taken before), or calls a held workflow for the first time, waits there until the
  commit is done. That wait does not count against its watchdog budget. If the commit
  fails, the waiting `use()` / call is refused instead.
- **While held** its triggers queue under its own `queue_depth` / `overflow` (an
  overflow emits the usual `XI_SYS_DROPPED`); a held `block` / depth-0 lane parks
  its source, and so that source's other subscribers. Runs after the barrier carry
  the new `wf_gen`.
- **Fallback.** The global barrier above is used when the lanes are down or when a target is not a
  live backend instance (a script instance is in no use-trace), or when it is reached by
  something no trace shows (it provides a capability, or the script has used it from a
  thread outside any run), or when the held runs
  do not finish while another run waits for the commit (the script holds a lock of its
  own across a `use()`).
- **Reply** adds `"barrier": "workflow"|"global"` and `"held_workflows": ["top_insp",
  ...]` (the ones whose lane was held; `"*"` with the global barrier). `workflow_state` events carry `switching:
  true` for the held workflows during the barrier.
- If a held run does not finish within 50 s nothing is committed and the lanes are
  released (`ok:false`). A **partial** commit holds ALL dispatch, as above.

This pairs with the **double-slot `prepare`/`commit`** a heavy-resource plugin
implements (ABI v7 `XI_PLUGIN_STAGED`): `prepare_instance` loads the new assets
into a background staging slot (the live config keeps running); `commit_group`
then swaps them in across the group. The expensive load happens off the barrier,
so the barrier is one in-flight run (~ms), not a stall. See
[`roadmap/config-bundles-and-orchestration.md`](../roadmap/config-bundles-and-orchestration.md)
for the full model, [`c-abi.md`](./c-abi.md) §1 for the ABI, and
`toolbox/config_swap_probe/` for the reference plugin.

### `save_project` / `load_project` / `open_project`
`args: { "path": "project.json" }` → `ok: true`

**What `save_project` saves.** `path` is optional. Without it, or when it is the folder or the
`project.json` of the open project, the open project is saved: the current def of every plugin
instance in its `instance.json` (the same as `save_instance_config` for each: the project layer only), and
the params and the defs of the script's own instances in `project.json`. With a working copy all of
that goes into the working copy. Without a loaded script the saved script values stay as they are.
Reply `data`: `{ "saved": <targets>, "working_copy": <bool> }`.

It is all or nothing. When the def of an instance cannot be read or a file cannot be written, the
reply is `ok: false`, `error: "nothing was saved: 'det0': <why>"`, `data: { "failed": [ { "instance",
"reason" } ] }` (an empty `instance` is the project itself), and every file is as it was. The new texts
are first written to `<project>/.xinsp_saving.json`; when the process dies in between, the next
`open_project` finishes the save from that file, except for files that somebody changed since.

Any other `path` is a **recipe**, a file for `load_project`: the same values, with the defs of the plugin
instances in it too (`instances: [{ name, plugin, def }]`). It saves nothing in the project, so the values stay
[unsaved](#get_unsaved--accept_lost_values) there.

**Project-file schema + full-document save.** `project.json` carries a top-level
`"schema"` identity — currently `"xi.project/1"` (same family/naming as the
run-outcome `"xi.run-outcome/1"`) — written on every save that writes the file. It is a
`<family>/<major>` string; the major is bumped only on a breaking format change,
and within a major readers stay forgiving (unknown keys tolerated, missing keys
defaulted).

`save_project` (and every instance-CRUD save) is a **read–modify–write over the
whole document**: it loads the existing `project.json`, overwrites ONLY the keys
the saver owns, and **preserves every other top-level key verbatim** — the
backend-owned blocks it doesn't itself emit (`runtime`, `parallelism`, `groups`,
`plugin_dirs`, `plugins`, `toolchain`, `include_dirs`, `link_libs`) AND keys a
*different* writer owns (the VS Code extension's `params`, `auto_respawn`,
`watchdog_ms`, and any future key). There is deliberately no code path that
reconstructs `project.json` from partial knowledge; a prior `save_project` rebuilt
the file from just `params`+`instances` and silently dropped the rest — data loss
on a normal save, and the exact failure a cross-version or cross-writer round-trip
provokes. The write is atomic (temp + rename). Preservation is at **top-level key**
granularity for keys the saver doesn't own; keys it *does* own (`params`,
`instances`, and — for the instance-CRUD path — `name`/`script`/`parallelism`/
`runtime`/`plugin_dirs`/`plugins`) are rewritten wholesale from live state.

**Schema gate on open.** `open_project` reads `schema` with the same discipline as
the plugin-ABI load gate: a **missing** field is accepted as a legacy (pre-schema)
file and logged once (the next save stamps the current schema); a **recognized**
family at this backend's major (or older) loads normally; an **unrecognized family
or a future major** is **refused** — `open_project` replies `ok:false` with a
message naming both the file's schema and the backend's (e.g. *"project.json
declares schema "xi.project/2" but this backend understands "xi.project/1" … Open
it with a matching backend version."*) — rather than silently mis-reading a newer
format. (`instance.json` is unaffected: its writer fully round-trips the plugin's
own `config` subtree via `get_def`/`set_def` and has no second writer of top-level
keys, so it does not carry the same rebuild-from-partial-knowledge defect and is
not schema-stamped.)

`load_project` / `open_project` reattach instances and restore Param
values, but **do NOT recompile the inspection script** — call
`compile_and_load` separately afterwards. After `open_project` (and headless
`--project`) that call is what applies the saved values: the script comes up with the
`params` of `project.json` (save_project's `[{name, type, value}]`, or a plain
`{name: value}` object) and the saved defs of its own script instances. A saved param the
script does not declare, declares with another `type`, or rejects keeps the script's
default; it is reported once per project open, in the reply's `param_warnings` and as a
`warn` log. A param's history head then equals its live value (`op:"compile_and_load"`
when that needed a new generation). A successful `open_project` /
`create_project` / `close_project` **unloads** the previous project's script (the new
project must never run the old project's inspection logic or workflow table) and
clears its status: no `script` component in `get_health`, no `@compile` / `@script`
entry in `status`; until the next `compile_and_load` a run reports "no script loaded" and
subscription frames are unrouted. A failed open keeps the current project and
script. Cold opens of a project with
N project-local plugins compile each plugin under `cl.exe` and can
take 30–120 s; clients should pass a long timeout for this command.

**All of it, or held.** `load_project` applies the params and then the instance defs while
dispatch is [held](#start--stop): no inspection runs on a part of the recipe. It does not roll
back. When something that exists here refuses its value (a `set_def` that fails, a Param of
another type) and something else moved, the recipe is half applied: the reply carries
`"dispatch": "held"` and dispatch stays held like after a [partial commit](#commit_group)
(journal: `dispatch_held {reason:"partial_recipe"}`), until every target has the recipe's value
or every one is back, another `load_project` or `commit_group` covers them all, or
`accept_partial_commit`. A name that does not exist here is only a warning. When an inspection
is stuck for 50 s the command is refused (`status: "rejected"`) and nothing changed.

**Partial-restore reporting.** If any saved
Param value or instance `def` failed to apply the reply carries
`data: { "status": "partial", "param_warnings": [...], "instance_warnings": [...] }` (arrays of
`"<name>: <reason>"` strings). A non-empty list means the recipe was only
partially restored — the client MUST surface it rather than treat the load as a
clean success. This exists to avoid a *fail-reads-as-pass*: instance defs
include script-declared `xi::Instance` objects (resolved via the script DLL's
own registry), so a dropped def would otherwise let a line run on default
thresholds/models while the operator believes the saved recipe applied.

> **Shipped (wire change).** `load_project` is now honest about
> partial application via a top-level `status` field: `"ok"` (every param +
> instance applied — `ok: true`), `"partial"` (some failed, warning arrays
> non-empty — now **`ok: false`**, was `ok: true`), or `"rejected"` (hard
> pre-parse failure: missing/unreadable `path`, invalid JSON — `ok: false` with
> `data: { "status": "rejected" }`). Delta vs old: a partial restore was
> previously reported as `ok: true` with warnings; generic clients (`if (resp.ok)
> show "loaded"`) read a half-applied recipe as success. Now partial/rejected set
> `ok: false`. The `param_warnings`/`instance_warnings` arrays are unchanged
> (additive).

**Corrupt `project.json` is quarantined, not silently rebuilt.** If
`project.json` exists but is **non-empty and unparseable** (e.g. a trailing comma
or a truncated write), `open_project` does NOT refuse the project — it opens in a
**degraded / read-only** mode (analogous to a compile failure: the process stays
up so headless autostart never hard-crashes on a bad file) with all parallelism /
runtime / groups defaulted, and surfaces an `open_project_warnings` entry whose
reason begins `"project.json is not valid JSON - opened READ-ONLY/degraded; saves
are blocked …"`. Two guarantees protect the on-disk bytes:

- **Bytes preserved.** The original file is copied verbatim to a sibling
  `project.json.corrupt-<ts>` (timestamp from the portable monotonic clock helper)
  at open time, so the operator's recoverable content is never lost.
- **Destructive saves blocked.** While the degraded flag is set, any instance CRUD
  (`create_instance` / `remove_instance` / `rename_instance`) is allowed to update
  the *instance* folders, but the full `project.json` rebuild is **refused** — it
  would otherwise overwrite the file with a defaults-only document and drop the
  top-level keys this backend does not emit but another writer owns (the VS Code
  extension's `params`, `auto_respawn`, `watchdog_ms`). The flag is cleared only by
  a *fresh successful `open_project`* of a now-valid file; a save never clears it.

  In `working_copy` mode the same guarantee holds end-to-end: the scratch
  `project.json` is never overwritten, so `commit_working_copy` mirrors the
  original bytes back onto the canonical (and carries the `.corrupt-<ts>` copy
  with it) — the corruption is contained, never propagated as data loss.

  To recover: fix (or restore from `project.json.corrupt-<ts>`) the JSON on disk
  and `open_project` again. See [`qa/qa_corrupt_project_json`](../../qa/qa_corrupt_project_json).

**IntelliSense config.** The `.vscode/c_cpp_properties.json` that lets the
Microsoft C/C++ extension resolve `<xi/...>` and OpenCV is written by the **VS
Code extension** (NOT the backend core): on open it reads the resolved compile
paths from the backend via `toolchain_health` and mirrors the exact include set,
C++ standard, and force-included support header into the *canonical* project
folder, plus a `.vscode/extensions.json` recommending `ms-vscode.cpptools`. The
generated file is stamped `"_generated_by": "xinsp2"` and only files carrying that
stamp are overwritten (delete the stamp to take manual ownership). Both files
embed machine-specific absolute paths and are git-ignored under `qa/`.

**External script dependencies.** `project.json` may carry two optional arrays
that feed the script compile: `"include_dirs"` (extra `cl /I` paths) and
`"link_libs"` (extra import libs to link). Relative entries resolve against the
project folder. The matching dependency DLL is found at runtime because the
backend adds the project folder to the process DLL search path. See
[`guides/write-a-script.md`](../guides/write-a-script.md) → "Using an external
library / DLL".

**Working-copy mode.** `open_project` accepts `"working_copy": true`: the
backend then operates on a `<project>/.xinsp_work` scratch copy (resume if
present, else seed from the canonical project), so edits are transactional and
crash-durable. If seeding the scratch fails (disk full, a locked/denied file),
the open is **aborted** (`open_project` returns an error) and the partial scratch
is removed — a torn seed must never become an authoritative, committable working
copy, or the eventual commit's mirror would prune the canonical files that merely
failed to copy in (silent data loss). Removing the partial scratch also keeps a
later crash-resume from adopting it. The reply data then carries `"working_copy": true`,
`"canonical_path"`, and `"working_dir"`. Two paired commands:
- `commit_working_copy` `args: {}` → save every live value into the scratch like `save_project` (when that
  fails, nothing is committed), then mirror the scratch back onto the canonical
  project (add + overwrite + delete-removed). Reply `{ "committed": true, "canonical": "<dir>" }`.
  The whole working copy is first copied to `<project>/.xinsp_committed`, then the project is
  written from that copy, then the copy goes. So a commit is done as a whole, or, when it was cut
  short (a crash, a file in use), finished by the next commit, discard or open, exactly as it was
  committed. The reply is an error in three cases: the project would not have an
  [asset version](assets.md) that its defs name, the working copy cannot be copied (both: nothing
  was committed), or a file of the project cannot be written (the commit is pending). While one is pending, a new commit
  finishes it first; when that fails, nothing of the new one is taken. It is never
  `no working copy active`.
- `discard_working_copy` `args: {}` → delete the scratch, re-seed from canonical,
  reopen. Refused while the project has the mark of a backend before `.xinsp_committed`
  (`.xinsp_commit_pending`: it was interrupted in a commit): the project may be half written and the
  working copy is its only whole copy. Commit it, then it can be discarded (also when the mark itself
  cannot be deleted: then `.xinsp_commit_finished` beside it says that it is out of date). Reply is the project JSON (same shape as `open_project`). When a file in the scratch
  is in use, so that it cannot go as a whole, the reply is an error: nothing was discarded, and
  the project is open again with what had been saved in the working copy.

**A pending commit.** While `.xinsp_committed` is there, the project folder may be a mixture of old
and new files. `open_project` finishes the commit before it reads anything. If it cannot, it
refuses to open the project, unless there is a working copy to resume. `discard_working_copy`
throws away uncommitted edits, so it finishes a pending commit first; if it cannot, nothing is
discarded. Edits made after the commit, in the working copy or by an editor, are never a part of it.

See [`guides/deploy.md`](../guides/deploy.md). The
headless `--working-copy` flag opts autostart into the same mode (so an FE
respawn after a crash resumes the scratch).

### `recompile_project_plugin`

Hot-rebuilds a single project-local plugin. The extension's file watcher
calls this when the user edits plugin source; the Python SDK exposes it
as `c.recompile_project_plugin(name)`. On success, instances of that
plugin are re-instantiated with their previous defs intact; on failure
the old DLL stays loaded so a running inspection isn't disrupted.

`args: { "plugin": "<plugin_name>" }`

Reply data:
```json
{
  "plugin": "local_contrast_detector",
  "diagnostics": [
    { "file": "...", "line": 42, "col": 5,
      "severity": "error", "code": "C2065", "message": "..." }
  ],
  "reattached": ["det0", "det1"]
}
```

This is the linchpin command for the live-tune workflow: edit a
project plugin's source, hit save, recompile, watch instances pop back
with their state intact and the next `run` use the new code.

### `open_project_warnings`

Returns the list of non-fatal load issues from the most recent
`open_project` call: missing/broken `instance.json`, factory throws,
unknown config keys, type mismatches, out-of-range values, enum
violations.

```json
{ "type": "cmd", "id": 8, "name": "open_project_warnings" }
```

Reply:

```json
{ "type": "rsp", "id": 8, "ok": true,
  "data": { "warnings": [
    { "instance": "cam0", "plugin": "burst_source", "reason": "..." }
  ] } }
```

`warnings` is empty for a clean open. Each entry has `instance`,
optional `plugin`, and a human-readable `reason`. The same warnings
are also emitted on the `log` channel as `level: warn` during
`open_project` so a UI listener can surface them in real time.

> Earlier versions of this doc said "planned, not yet wired" — the
> handler has been wired since the FL r6 P2-3 fix (PR #25). Doc
> updated 2026-05-10.

### ~~`subscribe` / `unsubscribe`~~ (REMOVED)

> **REMOVED.** These commands gated which
> VAR-image previews were encoded and streamed. With the `vars` message and the
> binary preview frame gone from core, there is nothing to subscribe to —
> sending `subscribe`/`unsubscribe` now replies `ok:false` (unknown command).
> Per-run output surfacing (and the encode-only-when-watched optimisation) is
> handled by the shipped **expose** plugin, which owns its own subscription
> model — its `exchange_instance` commands + `emit_binary` `XEX1` push, **not** a
> backend WS command. See *The `expose` plugin* below.

> The backend keeps **no run-history ring**, and no longer pushes any per-run
> value frame. Recent-run scrollback (and SPC-style backfill) is a client-side /
> plugin concern.

---

## Error handling

- Malformed / unparseable envelope: if a numeric `id` is still recoverable from
  the payload (e.g. a valid client that sent one bad field, or the wrong `type`),
  the backend replies `rsp` with `ok: false, error: "malformed command"` carrying
  that `id`, so the client is not left blocking to its request timeout. When no
  `id` can be recovered (none present, or one that overflows int64) there is
  nothing to correlate to, so the backend falls back to a `{ "type": "log",
  "level": "error", "msg": "malformed cmd: ..." }` line. Either way the connection
  stays open and a process-uptime reject counter
  (`dispatch_stats.malformed_cmd_rejected_lifetime`) is incremented.
- Unknown command name: `rsp` with `ok: false, error: "unknown command: xyz"`.
- Exception inside a command handler: `rsp` with `ok: false, error: <what()>`.
  A single top-level guard around command dispatch converts **any** exception
  escaping a handler (including `std::bad_alloc`) into this structured reply
  correlated to the command `id`, rather than letting it unwind out of the serve
  loop and terminate the backend.
- Script runtime exception: emitted as an `event` with `name: "run_error"` and `data: { "what": "..." }`. The `rsp` for the `run` command still returns `ok: true` if the run started — failure is reported asynchronously via the event channel (the `rsp` is sent before the detached inspect runs).

---

## Status channel

Components publish a short, sticky "what am I doing right now" string (distinct
from per-inspection script *values* and from the `log`/`recent_errors` *event
stream* — status is one last-value string per component, overwritten in place).

- A script calls `xi::status("waiting for trigger")` (include `<xi/xi_status.hpp>`).
  The host stores it under the key `@script`.
- A plugin calls `status("grabbing")` (the `xi::Plugin::status` helper, or the
  `host_api->set_status(source, text)` C ABI). The host keys it by the instance
  name (e.g. `cam0`). ABI-additive — older plugins/hosts simply don't use it.
- The host itself publishes `@compile` — the health of the last `compile_and_load`.
- `cmd:status` also returns a synthetic `@connections` entry (same `{text, ts_ms, seq}` shape, plus `count` = live WS connections and `controller` = the control-seat holder's `conn`, `0` = free). Computed per call; it is not a retained or pushed status.
  `text == "ok"` after a successful load; a `"degraded: …"` string after a failed
  attempt (compile error, bad DLL, out-of-tree prebuilt). On a mid-run hot-reload
  the failure reply (`ok:false`) only reaches the *calling* client and the line keeps
  streaming the last-good DLL, so this marker is how an unattended operator (or a
  reconnecting one) detects that the running def is stale/degraded. A later successful
  recompile clears it back to `"ok"`. The entry's `seq`/`ts_ms` double as a
  running-def generation + recency stamp.
- `cmd:status` → `data: { "<source>": { "text": "...", "ts_ms": N, "seq": N }, ... }`
  — a snapshot of every component's latest status.
- `event: status` → `data: { "source": "...", "text": "...", "seq": N }` — pushed
  best-effort when a status changes.

**Delivery guarantee:** the backend *retains* the latest value (last-write-wins),
so a client should call `cmd:status` on **every (re)connect** to re-sync — that
snapshot-over-retained-state is what guarantees the latest status always arrives,
even across disconnects and backend respawns. The `status` event is only a
low-latency accelerator between snapshots (identical repeats are coalesced, so it
doesn't spam). The latest status is also mirrored into the crash breadcrumb, so it
appears as `last_status` in the crash report if the backend dies.

## Connection lifecycle

1. Client connects to `ws://host:PORT/`.
2. Backend sends a welcome `event` with `name: "hello"` and `data: { "version": "...", "commit": "<git-sha>", "abi": 2, "conn": <your connection id>, "role": "control"|"observer", "controller": <control-seat holder's id, 0 = free>, "mode": "dev"|"production" }`. The `hello` goes to **that connection only**. `hello.data.abi` is the v12 stamp (bumped `1`→`2` at THE CUT); a v12 client should read it on connect and **warn loudly on mismatch** — a v11 client and a v12 backend no longer share a data plane.
3. Client sends `cmd: version` to double-check, then `cmd: load_project` if it has one.
4. Client drives `compile_and_load` → `run` cycles.
5. Either side closes the socket to end the session; backend on `cmd: shutdown` also exits its process.

No heartbeat ping/pong beyond what WebSocket itself provides. Sessions are not
resumable: a reconnect is a new connection with a new id.

### Seats

The backend accepts several simultaneous connections (cap **16**). Each gets a
**connection id** (`conn`, monotonic from 1, never reused while the backend runs)
and holds one of two seats:

| Seat | Who | May |
|---|---|---|
| **control** | exactly one connection: the first one while the seat is free (unless its role can run nothing beyond the observer list, e.g. built-in `observer`; see *Machine directory and auth.json*), or whoever `claim_control`s it | every command allowed by its role |
| **observer** | every other connection | receives every broadcast (events, logs, push frames) and runs **read-only** commands only |

- **Replies are private.** A command's `rsp` (and its error) goes only to the
  connection that sent it. Events, `log` lines and plugin push frames are
  broadcast to every connection (plugins may narrow their frames to chosen
  connections, e.g. `expose` — see above).
- **Observer allow-list.** Core commands an observer may run: `ping`, `version`,
  `machine_info`, `claim_control`, `status`, `metrics`, `dispatch_stats`, `image_pool_stats`,
  `recent_errors`, `crash_reports`, `open_project_warnings`, `get_health`, `get_unsaved`, `get_mode`,
  `list_workflows`, `toolchain_health`, `list_params`, `list_instances`, `list_plugins`,
  `get_instance_def`, `get_state`, `get_plugin_ui`, `list_assets`, `get_asset`,
  `get_dashboard`, `subscribe_events`,
  `unsubscribe_events` (without the audit kinds). Anything else
  is refused with `ok:false`, e.g. `observer seat: command 'run' requires the
  control seat (held by another connection — send claim_control, force:true to take
  it)`. A new command is control-only until it is deliberately added to the list.
- **`exchange_instance` for observers.** Allowed only for exchange `command`s the
  plugin declares in `plugin.json` `"readonly_commands": [...]` (commands that
  change no shared project / instance / inspection state — a command that only
  edits the caller's own per-connection view state, like expose's `subscribe`,
  qualifies). Otherwise: `observer seat: exchange_instance '<command>' is not
  marked readonly by the plugin (plugin.json readonly_commands); requires the
  control seat`. Script-declared instances declare nothing, so they are
  control-only.
- **`?role=observer`.** A client that must never become the controller (an HMI,
  a wall display) connects to `ws://host:PORT/?role=observer`: it is an observer
  even when the seat is free.
- **The seat is not sticky and never auto-promotes.** When the controller
  disconnects the seat is **free** (everyone is told via `control_changed`
  with `controller:0`); observers stay observers until one sends `claim_control`.
  An observer disconnecting changes nothing for anyone.
- **Plugin view of connections.** The core stamps `"$conn":<id>` as the *first*
  key of every `exchange_instance` cmd that came from a WS client (a client-supplied
  `"$conn"` is stripped first, so the plugin sees exactly one whatever its parser's
  duplicate-key rule; a client also cannot send an exchange command whose name starts
  with `$conn` — those are host-internal, e.g. `$conn_closed`), and
  sends a plugin that declares `"conn_events": true` an
  `exchange({"command":"$conn_closed","conn":<id>})` when that connection closes.
  A plugin can address connections with `xi.emit@3 emit_binary_owned_to` (see
  `reference/c-abi.md`). Exchanges with no WS origin (script-side `use().exchange`,
  headless) carry no `$conn` (= connection 0).
- **Plugins as control clients.** A plugin can run any command through
  [`xi.control@1`](./c-abi.md#65-xicontrol1--a-plugin-as-a-control-client), serialized
  with client commands on the same thread. It holds no seat and needs none; its role is
  `control` and its principal `plugin:<instance>`, in the audit and in config records.
  The audit's `conn` is then a pseudo id above 2^52. An `exchange_instance` it sends
  carries no `$conn`.
- **Backpressure is per connection.** Every connection has its own outbound queue
  and writer thread with the same drop-not-queue policy as before: a client that
  stops draining is cut off alone once its backlog passes the byte cap (256 MiB) or
  its socket send stalls (1.5 s) — it never costs another connection a frame.
- **Dead-man / heartbeat.** The backend's liveness heartbeat (`--heartbeat-file`)
  is written by the serving loop and does not depend on any client. The
  per-connection state the backend resets on a departure ("fresh view for the next
  driver": the `recent_errors` ring) is cleared only when the **control** seat's
  holder leaves — an observer leaving never trips it.

### Connection limit

At the cap (16), a further connection is accepted by the OS and immediately
answered `HTTP/1.1 503 Service Unavailable` with `X-Xi-Reason: connection-limit`,
then closed (the legacy single-client backend used `single-client-busy`; clients
should treat either as "full, retry when someone leaves"). The server still
`accept()`s so the OS SYN queue does not fill. Treat the 503 as "no free
connection slot" rather than a backend health problem.

Node clients on the `ws` package: listening to `unexpected-response` (the
only way to read the 503 + `X-Xi-Reason`) disables the library's own
handshake abort, so the listener must abort it (`ws.terminate()`) or the
socket stays CONNECTING forever with no `close`. The shared `XiClient`
(`ui-components/src/ws-client.mjs`) does this. To drop a connection it is
replacing (e.g. a reconnect superseding a half-dead one), use
`XiClient.terminate()` rather than `close()`: it destroys the socket without
the close handshake and rejects every in-flight `cmd` immediately (once),
instead of waiting up to the `ws` lib's 30 s close timeout for the peer.

An `XiClient` holds one connection at a time: its socket handlers share one
pending-cmd map, so a second `connect()` on the same instance while the first
socket is live lets the old socket's close reject the new one's cmds. To
replace a connection, wait for `close` or use a new `XiClient` (the extension's
`WsClient` does the latter, and emits `close` for a superseded connection that
had opened, so its consumers always see close → open). Every `connect()`
attempt produces exactly one `close` if it doesn't stay open, including a
synchronous `WebSocket` constructor throw (malformed URL), so a reconnect loop
driven off `close` doesn't stop.

Supersede is for callers that *know* the current connection is dead (e.g. a
manual restart that just killed the process). A caller that only wants
"reconnect soon" while a close-driven loop is also running (the extension's
auto-respawn, ~2 s after the drop, the same moment the loop retries) uses
`WsClient.kick()`: a no-op while a connection is OPEN or its handshake is in
flight, otherwise it skips the pending backoff and connects now. Calling
`connect()` there superseded a connection that had opened ~30 ms earlier,
rejecting the open handler's project replay and any cmd sent on it.

Prior to FL r7 this case was not handled — a connection past the limit would
sit in the kernel SYN queue until Windows timed it out (~21 s), which surfaced to
the caller as a long stall. The `accept()`-and-reject path replaces that with a
fast, diagnosable error.

### Additional implemented commands

The following commands are dispatched from `g_cmd_table` in `service_main.cpp`
(handlers live in `service_cmd_*.cpp`, see `backend/src/MAP.md`) but not documented
in full detail above. One-line purpose per entry; args follow the same
`cmd`/`rsp` envelope.

> **REMOVED (2026-12-12, step-map P2c, decision D9):** `graph_capture` and
> `graph_snapshot` (Pipeline Graph dataflow capture). Their recorder had no call
> site since v12, so `graph_snapshot` was always empty; the Pipeline Graph view
> that used them was replaced by the step map. An old client sending them gets the
> unknown-command error.

#### Crash diagnostics

| Command | Purpose |
|---|---|
| `crash_reports` | Return the JSON crash reports written by previous fatal crashes (from `%TEMP%/xinsp2/crashdumps/*.json`), newest-first. Each report body is read with an 8 MiB size cap; a file over the cap is listed as `{ "file", "truncated": true }` with no `report` body instead of being slurped unbounded. |
| `clear_crash_reports` | Delete all crash JSON files from the dump directory. Reply: `{ "removed": N }`. |

#### Watchdog

| Command | Purpose |
|---|---|
| `set_watchdog_ms` `args: { "ms": N }` | Set the per-inspect wall-clock budget in ms (0 = disabled). Reply: `{ "ms": N, "trips": N, "unwatched": N }` — `unwatched` counts calls that found all `WD_SLOTS` (256, `service_state.hpp`) watchdog slots busy and ran unwatched (`kWdSlotsPerWorker` = 2 per busy worker; more than `WD_SLOTS / 2` workers warns at start). |

#### Runtime tuning (live, mirrors `project.json` `runtime.*`)

| Command | Purpose |
|---|---|
| `set_process_priority` `args: { "class": "high" }` | Set the live OS process priority class: `high` \| `above` \| `normal` \| `below` \| `realtime`. Mirrors the `--priority` flag / `project.json` `runtime.process_priority`. Reply: `{ "process_priority": "<class>" }`. |
| `set_timer_fps` `args: { "fps": N }` | Set the live synthetic-tick rate (`fps <= 0` = no ticks, the default). Takes effect at once; the UI persists it to `project.json` `runtime.timer_fps`. |

#### Params (out-of-band operations)

| Command | Purpose |
|---|---|
| `list_params` | List all registered `xi::Param` values (name, type, value, min/max if numeric). |

#### Plugin management

| Command | Purpose |
|---|---|
| `rescan_plugins` `args: { "dir"?: "..." }` | Rescan the default plugins directory (or just `dir`, additively) and refresh manifests, under a dispatch quiesce. Does not reload already-loaded plugin DLLs. Reply: `{ "scanned": "<dir>", "count": N }`. |
| `rebuild_plugins` `args: { "cmake"?: "...", "config"?: "Release", "plugins"?: ["a","b"] }` | For every `build: cmake` plugin whose source changed (or just the named `plugins`): unload it, run its own CMake build, then reload the DLL and restore instances. Runs in three phases — unload all changed, **build them in parallel**, reload each — so a multi-plugin round is fast and each is unloaded only briefly. Reply `data: { "plugins": [{ "plugin", "status": "rebuilt"\|"unchanged"\|"failed", "detail" }] }`. Unchanged plugins (sources older than their built DLL) are skipped. The unload→build→load order is required on Windows (a loaded DLL can't be overwritten; CMake emits a fixed-name DLL) — which is why CMake runs host-side. A plugin that didn't truly unload (lingering worker thread / GPU context) is reported `failed` rather than silently left on stale code. |
| `export_project_plugin` `args: { "name": "..." }` | Package a compiled project-local plugin (DLL + manifest) for distribution; stamps `abi_version` in the exported `plugin.json`. |

#### Project and instance CRUD

| Command | Purpose |
|---|---|
| `create_project` `args: { "folder": "...", "name": "..." }` | Create a new empty project folder with a stub `project.json` and `inspect.cpp`. |
| `close_project` | Tear down all instances and the dispatch lanes. Does not unload script or plugin DLLs. |
| `create_instance` `args: { "plugin": "blob_analysis", "name": "det0" }` | Add a new instance to the open project (creates folder, calls `xi_plugin_create`, writes `instance.json`). The reply (the project JSON) gains `def_gen`; so do `remove_instance` and `rename_instance`. |
| `remove_instance` `args: { "name": "det0", "delete_folder"?: bool }` | Remove an instance from the registry and call `xi_plugin_destroy`. `"delete_folder": true` deletes the on-disk folder. Default (`false`) keeps the folder but moves its `instance.json` aside to `instance.json.removed` — open_project discovers instances by folder scan, so the removal still has to persist or the instance would resurrect on reopen; the tombstone keeps the config/assets recoverable. When that file cannot be moved, the command fails and the instance stays. A folder holding only a tombstone, or left empty (an instance never saved — then removed outright), is skipped silently by `open_project`: no `open_project_warnings` entry and no `load_failed` health row. |
| `rename_instance` `args: { "name": "det0", "new_name": "detector" }` | Rename an instance (moves its folder, updates the registry). It keeps its [machine override](#machine-base-overrides), and an output that was switched off stays off. Refused, with nothing changed, when its files cannot be written or moved. On a later disk-save failure the runtime is still renamed; the reply is an error noting it may revert on restart (not "rename failed"). |
| `save_instance_config` `args: { "name": "det0" }` | Write the current `get_def()` output for one instance to `instance.json` without a full `save_project`. Without a working copy this flips the instance's history head to `persisted:true`. |
| `get_plugin_ui` `args: { "plugin": "blob_analysis" }` | Returns `ui_path` (the source folder's `ui` directory) for plugins with `has_ui` or `contributes`. Resolve `contributes.panel.entry` from its parent. If the reply includes `has_ui: false`, only an explicit panel may open. Otherwise the fallback is `ui/index.html`. |

#### Dispatch stats

`dispatch_stats` and `reset_dispatch_stats` are documented [above](#dispatch_stats).

---

## Backend command-line flags

`xinsp-backend.exe` is normally launched by a supervisor (the VS Code
extension, or `xinsp-fe.exe` on a line — see
[`internals/fe-be.md`](../internals/fe-be.md)). Key flags:

| Flag | Default | Purpose |
|---|---|---|
| `--port=N` | 7823 | WebSocket port. `0` lets the OS pick a free port; the real one is logged as `listening on ws://host:PORT` (tests use this instead of guessing a random port) |
| `--host=ADDR` | 127.0.0.1 | bind address (`0.0.0.0` for remote; pair with `--auth`) |
| `--machine-dir=DIR` | `<bin>/../machine` | machine state directory (see below) |
| `--auth=SECRET` | — | require `Bearer SECRET` in the WS handshake |
| `--plugins-dir=DIR` | — | extra plugin folder (repeatable) |
| `--watchdog=MS` | 0 (off) | per-inspect wall-clock budget: an inspect still wedged after MS ms + the grace window hard-exits the backend (`_Exit`) for the supervisor to respawn; a frame that returns late is a normal verdict |
| `--project=DIR` | — | **headless autostart**: `open_project` this folder at boot |
| `--script=PATH` | project.json's `script` | script to `compile_and_load` for `--project` |
| `--autostart-fps=N` | 0 | with `--project`, synthetic timer ticks at N fps; 0 = `project.json` `runtime.timer_fps`, N<0 = none. Dispatch is on either way |
| `--working-copy` | off | open via a `<project>/.xinsp_work` scratch (transactional; resumes on crash respawn) — see [working-copy guide](../guides/deploy.md) |
| `--priority=CLASS` | (unchanged) | process priority class (Win): `high`/`above`/`normal`/`below`/`realtime`. `realtime` can starve the OS — use with care |
| `--autoload-lib` | off | also `XINSP2_AUTOLOAD_LIB=1`: autoload machine-wide lib (capability-provider) plugins at boot — see [`lib-plugin-config.md`](lib-plugin-config.md) |
| `--lib-config PATH` | — | also `XINSP2_LIB_CONFIG`: JSON object `plugin name → def` applied to each autoloaded lib provider before it serves |
| `--health-file=PATH` | — | mirror the top-level health state to PATH on every `health_changed` (the FE passes it so `fe_status` needn't hold the WS slot) |
| `--heartbeat-file=PATH` | — | periodically rewrite PATH from the serve loop; the FE respawns on staleness ("bound but not serving"). A long command writes its deadline there once, see [`fe-be.md`](../internals/fe-be.md#a-command-that-takes-long) |
| `--command-budget-ms=N` | 60000 | that deadline for a command that neither compiles (15 min) nor waits for runs (3 min, or N if longer) |
| `--certify-plugin DIR` | — | certify mode: load DIR's plugin DLL + call its factory once in this throwaway process, exit `0` ok / `42` abi_mismatch / abnormal = crashed (used by discovery for crash isolation) |
| `--timer-1ms` | off | Windows: raise the timer resolution of the whole process to 1 ms, as before 2026-12-17, for a plugin or script that depends on short plain sleeps. Can make a camera SDK lose frames. Behind the FE: `--be-arg=--timer-1ms` |
| `--mode=production` | `dev` | start in [production mode](#get_mode--set_mode): load existing plugin and script DLLs, **never invoke the compiler** (plugins load the newest `build/*.dll`). `--aot` is the same. The backend of an [exported bundle](../guides/deploy.md#export-bundle) is always in it |
| `--without-instance=NAME` | — | do not create this instance (repeatable). For test tools: the real device stays untouched. `use()` of it reports it as missing |

Performance notes: the backend does **not** change the timer resolution of its process. It
once raised it to 1 ms, and a USB camera SDK then delivered no frame of a camera while
another one sent. Waits that need to be finer than the ~15.6 ms system tick of Windows
(timer ticks, `min_interval_ms`, source pacing, event delivery, drain polls) use
`<xi/xi_wait.hpp>`; a plugin or script that paces itself should too
([Waits and timing](../guides/plugin-conventions.md#waits-and-timing)). The backend
**logs a warning** if the total dispatch worker count (Σ per-group
`max_parallel`, or `dispatch_threads`) exceeds the core count (oversubscription →
context-switch thrash). See [`internals/dispatch.md`](../internals/dispatch.md)
for per-group `thread_priority` / `cpu_affinity`.

The `--project` autostart drives the same `open_project → compile_and_load →
start` commands a client would send, by synthesizing them internally after the
WS port binds. No client need ever connect (reply frames are no-ops with no
client), and the port stays open so an operator HMI / the extension can attach
live. This lets `xinsp-fe.exe` run a line at the process level without a C++ WS
client.

On Windows the listen socket binds **exclusively** (`SO_EXCLUSIVEADDRUSE`): while
the backend is up, no other local process can bind its `host:port` — so a rival
listener can never siphon off inbound connections. (Windows `SO_REUSEADDR`, which
the socket used previously, permits a full duplicate bind and lets the kernel
split connects between the two listeners; that was never legitimate behaviour.)
This does not affect the FE's rapid backend respawn: closing the old listener
frees the port immediately, so the new backend rebinds the same fixed port
without delay.

## Machine directory and auth.json

At startup the backend resolves `--machine-dir=DIR` (also `--machine-dir DIR`),
then `XINSP2_MACHINE_DIR`, then `<bin>/../machine/`, where `<bin>` contains the
backend executable (resolved with the wide-character, long-path-aware API on
Windows). Relative paths use the startup working directory. An **explicit**
directory (flag or env) must already exist: otherwise the backend logs
`FATAL: machine directory '...' (from ...) does not exist` and exits with code 2
instead of silently running without `auth.json`. The default directory may be
missing; the event journal creates it (and its `events/` folder) at startup. At startup the backend logs once
`machine dir: <path> (<source>)` and `credentials: <source>`, where the source is
`none (anonymous, role control)`, `shared secret`, `HMAC secret`,
`auth.json (N principal(s))` or `auth.json INVALID (...)`; a secret that overrides
an existing file is reported as `(auth.json present but IGNORED)`. Keep this directory outside the project
and preserve it during upgrades. Restart to pick up changes.

To configure individual access, put `auth.json` there. Replace the placeholder
with the 64 hexadecimal digits of SHA-256 over the raw bearer token bytes
(without the `Bearer ` prefix or a trailing newline).

```json
{
  "principals": [
    {"name":"alice","token_sha256":"<64 hex digits>","role":"line"}
  ],
  "roles": {
    "line":["machine_info","status","claim_control","start","stop"],
    "supervisor":"*"
  }
}
```

- Names and hashes must be unique. Principal and role names are at most 128 bytes
  (longer names make the file invalid). `host` (headless autostart, connection 0),
  `anonymous` and the `plugin:` prefix are reserved. The optional `roles` object
  adds exact command lists or `"*"` for full access. Built-ins cannot be replaced.
- The seat and the role must **both** allow each command. Built-in `control`
  allows everything including forced takeover. Built-in `observer` follows the
  seat's observer list including plugin `readonly_commands`, without forced
  takeover. Custom lists grant only the named commands. A connection is auto-granted the
  free control seat only when its role can run at least one command outside the
  observer allow-list (`control`, `"*"`, or a custom list naming such a command);
  a built-in `observer` or a read-only custom role connects as an observer and
  may still `claim_control` explicitly. Any client can use `?role=observer` to
  leave the seat free.
- Send `Authorization: Bearer <token>` at upgrade. Missing and unknown tokens
  get HTTP 401. A malformed or unreadable file logs a startup error and rejects
  every upgrade, including when a shared secret is set. An empty principal list
  grants no file credentials.
- The legacy shared secret (`XINSP2_AUTH` takes precedence over `--auth`)
  selects a single `default` principal with role `control` instead of file
  credentials. Without either a file or a secret, connections are `anonymous`
  with role `control`. Headless autostart always runs as `host` with role `control`.

### Event journal files and events.json

The host event journal (`subscribe_events`) persists under `<machine-dir>/events/`
as JSON-lines segment files, one envelope per line:

```
events/main-<boot_ord>-<boot_id>-<first_seq>.jsonl    run_result, lifecycle (and the P2 kinds)
events/audit-<boot_ord>-<boot_id>-<first_seq>.jsonl   control, config, audit_truncated
events/boot_counter                                   last boot_ord (orders boots)
```

`boot_ord` orders boots and does not depend on the wall clock: each start takes one
more than both `boot_counter` and every ordinal already on disk, and persists it
before use (segments written by older versions carry their boot start ms there; the
counter continues above them). At startup only the tail of each family's newest
segment of the previous boot is read (for `boot_boundary.prev_last_seq`).

A segment rotates at `segment_bytes` (default 64 MiB), and also once it has been
open longer than its family's `max_age_days`. Retention runs at startup, at each
rotation and every 60 s on the writer thread, and never deletes the open segment:

- **main**: oldest segments deleted while the family is over `main.max_bytes`
  (default 1 GiB) or older than `main.max_age_days` (default 30).
- **audit**: the same with `audit.max_bytes` (default 256 MiB) and
  `audit.max_age_days` (default 365). Before an audit segment is deleted the
  journal writes a `lifecycle` `audit_truncated {segment, reason, before_seq,
  before_boot_id}` record into the audit family and deletes the file only once
  that record's own write and flush succeeded. If the notice was lost (overwritten
  in the ring, or its write/flush failed) it is written again (at most once a
  second) and the file stays until one copy is on disk. A main segment that
  cannot be deleted (a reader holds it) is retried.

A torn last line (crash mid-write) is skipped on read. Bytes count only after a
successful flush: a failed write or flush counts once in `write_errors`, every line
it lost counts in `lost_events`, and the segment is truncated back to its last
flushed length. Long-term archival is a plugin's job
(subscribe and store); the core keeps a bounded catch-up window.

Overrides go in `<machine-dir>/events.json` (all keys optional; read at startup;
a malformed file logs a warning and the defaults apply):

```json
{"segment_bytes":67108864,"ring_size":4096,
 "main":{"max_bytes":1073741824,"max_age_days":30},
 "audit":{"max_bytes":268435456,"max_age_days":365},
 "history":{"max_bytes":1073741824,"max_age_days":365,"max_asset_bytes":21474836480},
 "subscriber":{"max_events":4096,"max_bytes":67108864,"stall_ms":2000},
 "pack_ref_bytes":268435456}
```

`history` bounds the [config history](#config-history-and-rollback), not the journal.

`subscriber.max_events` also bounds how far an in-process `xi.events@1` subscriber may
fall behind; `max_bytes` / `stall_ms` apply to WS only. `pack_ref_bytes` is the budget for
packs attached to events and still held in memory (0 = hold none): over it the oldest
packs are released, the events stay. The release itself runs on the journal's writer
thread; at most a quarter of the budget more waits for it.
`ring_size` is the in-memory window (rounded up to a power of two) that live
subscribers and the writer read from.

### Config history and rollback

Every def mutation goes through one core choke point. It writes a `config`
journal event next to the command records (audit family, same `audit_tail`) and is
the only code that bumps `def_gen`:

```json
{"type":"config","ts":1797292800000,"boot_id":"...","principal":"alice","project":"c:/lines/l1","target":"cam0","plugin":"blob_analysis","op":"set_instance_def","old":{"value":1},"new":{"value":2},"truncated":false,"def_gen":42,"ok":true}
```

`began_seq` and `wf_gens` (`{workflow: new wf_gen}`) tell which runs the change overlapped:
a `run_result` of such a workflow with an older `wf_gen` and a journal `seq` >= `began_seq`
may have read the new value. One with a smaller `seq` finished before.

`old`/`new` are the canonical effective defs (`null` when there is none, e.g.
create/remove). `layer` is `"project"`, `"machine"` (a
[machine override](#machine-base-overrides) write: `set_instance_def
{layer:"machine"}`, `clear_override`) or `"both"` (a `rollback` of an instance
with an override). Above 2048 bytes a def becomes a text prefix with
`truncated:true`. Failed attempts are recorded `ok:false` with `error` and the
unchanged `def_gen`. `rename_instance` adds `from` to the new name's. A def snapshot that cannot be
read (plugin `get_def` crashed) yields an `ok:false` record with
`error:"def snapshot unavailable ..."` and no generation: the change is
unverified, never a hashless generation. `warning` marks a live change with a
caveat (a restore the plugin rejected).

**Identity.** History is scoped per project: a target is `(project, target)`,
where `project` is the open project's canonical folder (normalized: absolute,
`/` separators, lower-case on Windows; `""` with no project) and `target` an
instance name, `$param:<name>`, `$script` or `$asset:<name>` (a version of a
[project asset](assets.md); its `project` is `""` in the machine layer). Each entry also records the plugin
name of the instance (`""` for script instances and `$` targets).

| Command | `op` | Target |
|---|---|---|
| `set_instance_def` | `set_instance_def` | instance (`layer` as requested) |
| `clear_override` | `clear_override` | instance, `layer:"machine"` |
| `exchange_instance` (command not in `readonly_commands`) | `exchange_instance` | instance (only when its def changed) |
| `prepare_instance` (tier-1 fallback only) / `commit_group` | `prepare_instance` / `commit_group` | instance (only when its live def changed) |
| `rollback` | `rollback` | instance (exactly one record, `layer:"both"` when it wrote both) |
| `create_instance` / `remove_instance` | same name | instance |
| `rename_instance` | `rename_instance` | two entries: the old name (`new:null`, no def from here on), then the new one |
| any command that makes, changes or drops a machine capability provider; `open_project` | `machine_provider` | `@auto:<plugin>`, with the def it really runs |
| `open_project` / `discard_working_copy` | same name | each loaded instance; and with `new:null` each one that existed only in the discarded working copy |
| `load_project` | `load_project` | each param / instance, recorded as it is applied (a target named twice gets two generations) |
| `set_param` | `set_param` | `$param:<name>`; old/new are the values the DLL reports (a ranged param clamps) |
| `compile_and_load` | `compile_and_load` | `$script`; before it each `$param:` and script instance whose value in the new DLL is not the recorded one (a range that clamps, a def it refused, a new or a removed declaration, a saved value applied after `open_project`) |
| `recompile_project_plugin` / `rebuild_plugins` | same name | each reloaded instance whose effective def or DLL differs from its history head |
| `put_asset` | `put_asset` | `$asset:<name>`; the def is `{$asset, sha256, size, media_type}`. Advances no `wf_gen` |
| `open_project` / `discard_working_copy` | same name | also each `$asset:<name>` whose file in the folder is gone or is not the recorded one |
| on_fault `reinit` rebuild (no command) | `reinit` | instance, principal `host`; the effective def after the restore (with a warning when the plugin did not take it back: the instance then does not run) |

**`def_gen`** comes from one global, monotonically increasing counter that
resumes from the index after a restart. A target's generation is the counter
value of its latest change, so a `(project, target, def_gen)` triple is unique
across boots and per-target generations increase but are not contiguous. A
change that went live always consumes a generation: if the history write fails
(disk full, unwritable store) the reply still carries the new `def_gen`, the
config record carries `history_error`, stderr logs an `ERROR`, and the index has
no entry for it. No `def_gen` or `wf_gen` is ever issued twice, also after a restart:
the counters only move inside a block that is on disk first (`gens.json`). A clean
shutdown stores the exact counters; after a crash they resume past the block, which
leaves a gap of at most a few hundred. With history disabled, or when no block can be
reserved, `def_gen` is `0` and the record's `history_error` says why.

**Ownership.** The backend holds an exclusive lock on
`<machine-dir>/history/history.lock` for its lifetime. A second backend on the
same machine directory runs with history disabled (loud startup warning; its
changes are audited, not versioned, and `history` / `rollback` fail).

**History layout** under `<machine-dir>/history/` (`.jsonl` files are append-only between retention passes):

| Path | Content |
|---|---|
| `history.lock` | ownership lock |
| `defs/<sha256>.json` | canonical JSON (keys sorted, no whitespace) of an effective def, one file per hash. Written to a unique temp file, flushed, closed and renamed (each step checked) before the index entry is appended. Reads verify the SHA-256; a missing or corrupt blob is rewritten by the next change with the same content |
| `gens.json` | `{def_gen, wf_gen}`: no higher generation was ever used |
| `index.jsonl` | `{def_gen, project, instance, plugin, op, hash, layer, principal, ts, boot_id, session, persisted[, from][, dll][, assets]}`; `assets` = the SHA-256 of every asset the def names; `dll` = SHA-256 of the plugin DLL the instance ran; `session` is the same for everything recorded between opening a project and the next project switch; `layer` is `"project"`, `"machine"` or `"both"` (older lines without it read as `"project"`); `hash:null` = no def (removed). After retention the file starts with one `{pruned_to, project, instance}` line per target that lost entries: the newest generation removed. `{unwritten, session, project, instance}`: an entry whose write failed, noted with the next one that worked |
| `assets/<sha256>` | the content of each [asset](assets.md) version, once per hash, read-only |
| `scripts.jsonl` | `{script_generation, project, source, source_hash, dll_hash, archived, principal, ts, boot_id}` |
| `scripts/<source_hash>/` | the script's source tree (`.c/.cpp/.h/.hpp/...` under the script folder, skipping hidden folders, `instances/`, `plugins/`, `build/`) as read just before the compile, archived once per hash |
| `workflows.jsonl` | `{workflow, wf_gen, script_generation, used:[], project}` per declared workflow per script swap (one line each, generations from one counter; `used` is `[]` because a swap resets every trace), and one per workflow when an instance in its use-trace gets a new `def_gen`: `used: [{instance, def_gen, hash}]` = the defs that generation runs with, plus `cause: {instance, def_gen}`, or `causes: [...]` after a `commit_group` that changed several. An instance that was removed since it was used has `retired:true` and no def, also when another one has its name now. Trace growth alone does not advance `wf_gen`. A change of a `$param:`, a script-declared instance or a capability provider advances every workflow's, since no trace shows who reads those. `session` is as in `index.jsonl`; `mark` is the last `def_gen` that belongs to the generation before this line, `prev` that generation (also when its line could not be written) |

On open the backend truncates an unterminated (torn) last line of each `.jsonl`
file, so the next append starts a clean line.

History records the live config whether or not it is saved. `persisted` starts
`false`, or `true` when the command itself wrote the canonical project:
create/remove/rename without a working copy, `open_project` /
`discard_working_copy` for an instance whose `instance.json` matches the
canonical project (a resumed working-copy scratch with unsaved edits is
`false`). A new index line with `persisted:true` is appended for exactly the
heads a save wrote: `save_instance_config` and `save_project` (without a working copy),
and `commit_working_copy` (the instances and script values it
saves, targets saved into the scratch since the last commit, and the removals it
mirrors). Unsaved heads of other targets and other projects are untouched.

**Retention.** A background thread prunes at startup and then once an hour. The bounds
are `history.max_age_days` (default 365), `history.max_bytes` (default 1 GiB, all
files but the assets) and `history.max_asset_bytes` (default 20 GiB, the assets:
[what stays](assets.md#what-stays-what-goes)) in [`events.json`](#event-journal-files-and-eventsjson);
`0` = no bound. A generation goes when its change (not its later `persisted` line) is older than
the age bound, or, oldest first, while the store is over the size bound: then it is cut
to 90 % of the bound, but nothing from the last 10 minutes. Always kept, also when that
keeps the store over its bound:

- the newest generation of every target (also of a removed instance or another project),
- the newest line of every workflow, the newest script of every project, and the script
  of every kept `workflows.jsonl` line,
- every def and script source that a kept line or a current def names.

The `.jsonl` files are rewritten first (temp file, fsync, rename; changes made meanwhile
are carried over), files are deleted after that. A crash at any point loses nothing that
is named; the next pass removes what was left over. When a file's size or a folder
cannot be read, the pass ends before it changes anything; an unreadable line is kept
with every hash it contains; and a def that `get_history_def` / `rollback` has looked up
stays until it is read. A pruned generation is gone from
`history`, and `get_history_def` / `rollback` answer `generation N of '<name>' is no
longer in the history: entries up to generation M were removed by the history retention`.

### Machine base overrides

A per-machine merge patch over any plugin instance's def, kept outside the
project so a program update does not overwrite it (calibration, per-station
tuning). Layout:

| Path | Content |
|---|---|
| `<machine-dir>/overrides/<instance>.json` (the name the instance was created with) | `{"schema":"xi.machine-override/1", "instance", "plugin", "patch": {RFC 7386 merge patch}, "base": {project-layer def the patch was last written against}, "by_project": {"<project folder>": {the plugin's machine_only keys}}, "layers": {"<project folder>": {"now", "others": [{"id", "patch", "project"}]}}}` (the last one only while a [rollback](#rollback) can be undone by a restart or a discard) |

- **Keyed by instance name, machine-wide, on purpose**: one calibration spans
  recipes and projects. It applies only when `plugin` matches the instance's
  plugin; otherwise `open_project_warnings` reports `machine override not
  applied` and the def is untouched.
- **`machine_only` keys are the exception: they apply only in the project in which they were
  set.** They arm equipment, and another project's instance of the same name may drive other
  equipment. They are stored under `by_project`, keyed by the normalized canonical project
  folder. Elsewhere `open_project_warnings` reports `machine override ignored in this project:
  'auto_enable' ...` until somebody sets the key there too (`set_instance_def
  {layer:"machine"}`, to any value). A `machine_only` key in `patch` itself (written by hand or
  by an older backend) belongs to no project and is ignored in the same way.
- **What somebody switched off stays off**, until somebody enables it. The host keeps the
  plugin's [sticky keys](c-abi.md#7-plugin-manifest--pluginjson)
  (`switched_off` of an [output](../guides/plugin-conventions.md#output-enabled--disabled)) by
  project and instance, also under another name, and gives them to every new object: after a
  plugin rebuild, `on_fault: "reinit"`, `discard_working_copy`, remove + create, closing and
  opening the project, and a restart of the backend. If the old object could not be asked, or
  had another plugin, the new one gets the mark. A sticky key is not configuration: it is never
  stored in this file, and ignored there. It is kept in `<machine-dir>/switched_off/<hash>.json`
  (`{"schema":"xi.sticky/1", "project", "instance", "plugin", "keys"}`). The file is there = it is
  off; one that cannot be read counts as off. `exchange_instance` replies to the command that
  switched it off after that file is written, and with an error when it could not be. When a
  script sends the command, its run does not wait for a disk: the control thread is woken and
  writes the file at once, in a few ms when it is idle, else after the command it works on (a
  compile or a project open takes seconds). A backend that dies before that does not know of it
  after the restart, and `auto_enable` (or a source's `auto_start`) turns it on again. Where that may not be, switch
  it off with `exchange_instance`, or leave `auto_enable` out.
- **Taking a key out** (`null` in a machine-layer def, `clear_override` of a key the project does
  not have, `rollback` to a def without it) sets it back to the plugin's default. The plugin gets
  the default it reported when it was made, or `null` if it reported none. So what runs is what
  the next open of the project makes. See [parts of a def](../guides/write-a-plugin.md#parts-of-a-def).
- **Effective def = merge(project def, patch)**, computed on `open_project` /
  `discard_working_copy`, `set_instance_def`, `prepare_instance`, `load_project` recipe defs,
  `create_instance` (a waiting override of the same plugin is adopted),
  `rollback` (writes both layers) and `clear_override`. The plugin only sees the effective def; history and the
  `config` records store the effective def.
- **Saving writes the project layer only.** `save_instance_config`,
  `commit_working_copy`, `rename_instance` and every other `instance.json`
  write restore the patched keys to their project values (or drop keys the
  project does not have); machine values never land in the project.
- **Collision.** On open, a patched key whose project value differs from `base`
  (a program update changed it) is reported in `open_project_warnings` as
  `machine override collision: ... '<key>' ...`; the machine value wins. `base`
  is rewritten only by a `set_instance_def` (either layer), `rollback` or `clear_override`,
  so the warning repeats on every open until an operator re-confirms.
- **Orphans.** An override whose instance is not in the open project is kept and
  reported (`orphaned machine override`). `remove_instance` leaves it in place.
- **Rename.** No override file is ever moved. An instance uses the file of the name it was
  created with; after a rename its `instance.json` says so ([`override_key`](instances.md#instancejson-schema)),
  and so the key is saved, committed and discarded together with the instance. The shared
  `patch` stays shared with the instances of that name in other projects. A new instance
  that takes the old name is another instance: it gets a file of its own, `<name>~<hash of the
  project folder>.json`. `get_instance_def {layers:true}` says `machine_file` when the file does
  not have the name of the instance.
- Writes are atomic (temp + rename) and read back. Nothing here runs per frame.

### `history`
`args: { "instance": "cam0", "project"?: "<folder>", "limit"?: 50 }` →
`data: { "project", "instance", "def_gen": <current>, "entries": [index entries,
oldest first] }`. The newest `limit` index lines for the target (also
`$param:<name>`, `$script`) in the open project, or in `project` when given. Only
those lines are read (the backend keeps a per-target line index). Control seat;
like `audit_tail` it is not on the observer list. The entries are those of the instance, also
from before a rename: they say its name then in `instance`, and in `key` the name it was
created with when that differs ([`override_key`](instances.md#instancejson-schema)). `get_history_def` and `rollback` reach them
too. Entries without `key`, from an older backend, belong to the instance created with that name.

### `get_history_def`
`args: { "instance": "cam0", "gen": 17 }` → `data: { "instance", "gen", "plugin",
"def": {...} }`: the effective def stored for that generation of the target (also
`$param:<name>`, `$script`) in the open project. `plugin` is the one it was recorded
for. Error when the generation is unknown, pruned, has no def (a removal), or its blob is
missing or does not match its SHA-256. Control seat, like `history`.

### `get_config_gen`
`args: { "workflow": "top_insp", "gen": 42 }` → what `prov.wf_gen` of a `run_result`
stands for, as the complete config of the open project:

```json
{"workflow":"top_insp","gen":42,"current":true,"project":"c:/lines/l1",
 "script":{"script_generation":3,"source_hash":"...","dll_hash":"...","main":"inspect.cpp","archive":"D:/machine/history/scripts/<hash>"},
 "targets":[{"name":"det","plugin":"blob_analysis","def_gen":17,"dll_sha256":"...","hash":"...","def":{...}},
            {"name":"$param:limit","plugin":"","def_gen":19,"hash":"...","def":{"value":90}}],
 "assets":[{"name":"templates/a.png","sha256":"...","size":48213,"path":"D:/machine/history/assets/<sha256>"}]}
```

`assets` has every [asset](assets.md) these defs name, once per content. A client on the same
machine also gets `path`, a read-only file; others read it with `get_asset {name, sha256}`. The
command fails when the content of one is gone.

`targets` has every instance and script param with a def, not only those in the workflow's
use-trace, machine capability providers (`@auto:<plugin>`) included. Params and script
instances have the value the loaded script really started with. `dll_sha256`: the plugin
DLL that ran (`null` for a script's own; also on Linux so far). Each def
is the newest one up to the change that ended the generation. An instance the workflow has
not used yet can change without a new `wf_gen`, so **ask after the run**: the answer then
holds what that run used. `script.archive` is the archived source tree; it and the hashes
are `null` without a source. `current`: no later generation of this workflow exists.

The answer is complete or an error, never a part: the generation is unknown or pruned,
retention removed a def it may need, a history write failed (of one of its defs, or of the
workflow generation after it), an index line cannot be read, or an older backend recorded it. Control
seat, like `history`. A change through `exchange_instance` or `set_param` can land during a
run; that run still reports the generation it started with.

### `list_assets` / `get_asset` / `put_asset`
Read and write the [assets](assets.md) of the open project. `"layer": "machine"` means those in
`<machine-dir>/assets/` instead. The first two are on the observer list; `put_asset` needs the
control seat.

`list_assets {prefix?, layer?, limit?}` → `{layer, assets: [{name, size, sha256, media_type,
def_gen}], truncated}`. A file that nobody put or referenced yet has `null` from `sha256` on.
`def_gen: null` with a `sha256` means changed in the folder; the next open records it.

`get_asset {name, sha256?, layer?, offset?, length?}` → `{name, sha256, size, media_type, layer,
...}` of the newest version, or of the one with that `sha256`.

- A client on the backend's machine gets `path`: a read-only file that never changes. The
  backend decides this from the connection, not from anything the client says.
- Any other client, and one that passes `offset` (a browser cannot open a path), gets `{offset,
  bytes, next_offset}`: up to `length` bytes (default 1 MiB, at most 8 MiB) in base64. Go on with
  `offset: next_offset` and the `sha256` of the first reply until `next_offset` is `null`.
- `length: 0` gives no bytes: it only says which version there is.
- `package: "<name>"` instead of `layer` reads a file of a loaded [package](packages.md), `name`
  relative to its folder and the reply's `layer` `"package"`. Served are the files that
  `package.json` lists under `plets` or `assets`, alone or in a listed folder; not those of a package
  with an error. They are read-only and have no history: with a `sha256` the reply is that
  content, or an error when the file has another one by now (content that was read in the last 10
  minutes is still there, so a file can change while it is read in pieces).

`put_asset` → `{name, sha256, size, media_type, layer, def_gen[, warning]}`:

| Args | |
|---|---|
| `{name, bytes, media_type?, sha256?, layer?}` | One message, base64. With `sha256` the content is checked |
| `{name, bytes, last: false, ...}` → `{upload, received}`, then `{upload, offset, bytes, last}` | In pieces; a message has at most 16 MiB. `offset` must be the last `received`. The piece without `last: false` ends the upload, and nothing is visible before that. An upload belongs to its connection and project and ends after 10 idle minutes; at most 16 at once |
| `{name, sha256}` | A stored version becomes the newest one of `name` |

Without `media_type` the last version's is kept. The file is written in full or not at all.
A client on the same machine can simply copy a large file into `<project>/assets/`:
`get_asset {name}` gives its hash for a def.

### `rollback`
`args: { "instance": "cam0", "to_gen": 17 }` → `data: { "status", "instance",
"to_gen", "from_gen", "layer", "def_gen", "results": [...] }` (the `commit_group` shape).
Reads the def stored for that generation of the instance in the open project
(hash-verified) and refuses a generation recorded for another project or for a
different plugin than the instance runs now. Application:

- A staged plugin (`XI_PLUGIN_STAGED`) prepares off the barrier (the live slot is
  untouched) and commits inside the drain barrier.
- Any other backend instance (the tier-1 fallback, where prepare is an immediate
  `set_def`) is prepared inside the drain barrier, so no in-flight inspection sees
  the change.
- A script instance gets the def through its own `set_instance_def` inside the
  barrier, and the effective def must equal the stored one, else the rollback
  fails. The recompile replay cache is updated.

**Machine override.** When one applies to the instance, the rollback writes both
layers: the keys it overrides now get their old value in
`<machine-dir>/overrides/<instance>.json`, every other key goes to the project
layer. The project value of an overridden key does not change. An overridden key the
generation does not have becomes `null` in the patch, or leaves it when the project has
no value either. A value a merge patch cannot hold (a `null` inside it) moves to the
project layer. So `merge(project, machine)` is the stored def now and after the next save and open. The
reply and the record say `layer:"both"` (else `"project"`). Both layers are live at once; the
project layer is written by the next save, like any other project edit. The override file is
written before the def is applied and put back when a later step fails.

The two layers are always both from before a rollback or both from after it. A rollback gives the
machine layer an id, and a save writes it into `instance.json` (`machine_layer`) with the project
layer. While an `instance.json` of the project or of its working copy has another one, the override
file keeps that layer too (`layers`), and an open takes the layer that its `instance.json` names. So
a backend that ends before the save, at any point, has both old layers after the restart, and so has
a `discard_working_copy` before a commit that succeeded, also when the working copy was saved, or the
instance removed in it. An override set or cleared after the rollback holds either way. Is the project
layer the one on disk already, then the rollback itself writes the id, and nothing is left to save. A file that cannot be read or written refuses the rollback: unreadable is
not "no override".

**Both layers or none.** The rollback succeeds only when the def was read back and moved.
It fails with nothing changed when the current def cannot be read, when an inspection is
stuck (none finished in 50 s), or when the plugin refuses the def. When the commit ran but
the def did not change, or cannot be read back, the host puts the old def back; the
result's `warning` says whether that worked (`the previous def is live` /
`could not be put back for certain`). What a failed rollback staged in a
`XI_PLUGIN_STAGED` plugin never goes live: `commit_group` leaves that instance alone until
the next `prepare_instance`.

A failure after the commit began holds dispatch like a [partial commit](#commit_group),
unless the previous def is live again: then nothing is half applied and dispatch goes on.
Keys the plugin declares [`machine_only`](c-abi.md#7-plugin-manifest--pluginjson) keep their live value. A partial commit from before the rollback
stays unresolved when the rollback fails. Writes exactly one
config record with `op:"rollback"` (also when the def already matches). Only
instances can be rolled back (not `$param:` / `$script`; for an asset see
[`put_asset`](#list_assets--get_asset--put_asset)). The def gets the exact
[assets](assets.md) it names back; when one is gone, the rollback fails. Mutating: control seat +
role. For `commit_group` on a script instance, the effective def after `commit`
must equal what `prepare_instance` staged; a script instance that ignores the
`prepare`/`commit` exchange commands fails the commit instead of reporting success.

## Remote mode & auth

By default the backend binds to **loopback only** (`127.0.0.1`). To expose it on a
LAN / factory network, configure the file above or set a bind address and shared secret via flags or env
(env is preferred on shared hosts; argv leaks to `ps`/Task Manager):

```bash
xinsp-backend.exe --host=0.0.0.0 --port=7823 --auth=<secret>
#  or:  XINSP2_HOST=0.0.0.0  XINSP2_AUTH=<secret>  xinsp-backend.exe
```

The secret gates the WebSocket **handshake** (not per-frame). Two modes:

- **Plain bearer** (`--auth=<secret>`) — the client sends `Authorization: Bearer
  <secret>`; the server does a constant-time compare. Anyone who sniffs the
  handshake can replay it forever, so this is only safe on a trusted network
  (loopback / VPN / SSH tunnel).
- **HMAC challenge** (`--auth=hmac:<key>`) — the rest of the secret is the HMAC
  key. The client sends two headers:

  ```
  X-Xi-Timestamp: <unix_seconds>
  Authorization: Bearer <hex(hmac_sha256(key, "<unix_seconds>"))>
  ```

  The server requires the timestamp within **±60 s** of now **and** the HMAC to
  match (constant-time). The replay window is 60 s instead of forever.

Either way the WS frames **after** the handshake are plaintext — there is no
built-in TLS. For a hostile network terminate TLS upstream (nginx / caddy)
regardless of mode. Binding `--host=0.0.0.0` without authentication prints a
prominent stderr warning.
