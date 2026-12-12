# expose — the script data-out sink

`expose` is the official data-out sink for inspection scripts (the VAR
replacement). A script surfaces output by pushing a sealed pack built with
`xi::ScriptPackBuilder` (`$channel` names the channel):
`xi::use("expose").push(pack)` (the Record-era `xi::expose::send(..., Record{...})`
was deleted at v12). expose keeps the
latest per channel, and for SUBSCRIBED channels pushes each pack as ONE atomic
binary `XEX1` frame straight to connected WS clients (webUI / HMI / example
drivers). It owns its own UI (`ui/index.html`) — nothing in core/extension/
ui-components carries expose-specific code.

## Wire frames

Two frame versions share the magic `'XEX1'` + a msgpack body. Both are decoded
by the same three cross-tested decoders: `ui/index.html`, `tools/xinsp2_py/xinsp2/xex1.py` (`xinsp2.xex1`; `qa/lib/xex1.py` re-exports it),
and (goldens) `ui-components/test/xex1-golden.mjs` / `tools/xinsp2_py/tests/`.

- **v1** (opt-out, `frame_wire_v3:false`; on one-release death row since v12) — a
  flat display frame:
  `{v:1, channel, seq, json:<str>, images:[{key, jpeg:<bin>}]}`. Images are JPEG
  (host cache). The single source of truth is `src/xex1_encode.hpp`.
- **v3** (the **default** since v12, `frame_wire_v3:true`) — the canonical frame dump:
  `{v:3, channel, seq, frame:{key:[tag, value], ...}}`. Every entry carries its
  `XI_PACK_TAG_*` so a loader recovers its type EXACTLY; an image (a
  self-describing `XI_PACK_TAG_BLOB` entry, spec 30) is dumped as ONE `bin` holding
  the whole blob buffer verbatim (magic + descriptor + pad + payload — memory ==
  wire; `xex1_pack_dump.hpp:92-103`). The generic pack→v3 walk lives in `src/xex1_pack_dump.hpp`
  (`encode_pack_v3`) and is SHARED with `record_save`, so expose's raw wire frame
  and record_save's on-disk `.xex1` file are BYTE-IDENTICAL for the same pack
  (the memory ≈ wire ≈ disk surface).

## Subscriptions: per connection, ref-counted per owner

`{command:"subscribe"|"unsubscribe", channels:[...], owner?}`. The core stamps every
exchange that came from a WS client with `"$conn":<connection id>` (first key of the
cmd) and expose keeps its ref-counts per `(connection, owner)`. A channel is
subscribed while **any** `(connection, owner)` holds it. Each viewer passes its own
`owner` and unsubscribes it when it goes away; another viewer's subscription — on the
same or another connection — is untouched. `unsubscribe {owner}` without `channels`
releases everything that owner holds **on this connection**. A call with no `owner`
is the connection's anonymous owner `""`. The reply is
`{ok, subscribed:[...], owners:{channel:n}}`.

**Frames go only to the subscribers.** For a subscribed channel expose collects the
connections that hold it and sends the frame with `emit_binary_owned_to` (`xi.emit@3`)
— one shared buffer, no per-recipient copy. A subscriber with no connection (a
script-side `xi::use("expose").exchange({subscribe})` carries no `$conn`, i.e.
connection 0) cannot be addressed, so such a channel falls back to the broadcast
`emit_binary_owned` and clients filter by channel, exactly as before multi-client
seats.

**Disconnects clean up by themselves.** `plugin.json` sets `"conn_events": true`, so
when a WS connection closes the host calls `exchange({command:"$conn_closed", conn})`
and expose drops everything that connection owned — subscriptions (a channel that
loses its last owner unsubscribes and bumps the gate generation, so producers stop
building frames nobody watches) and its control state. The old heuristic ("the first
subscribe from a new `session` drops every owner of an older one") is gone; a stray
`session` argument is ignored. A dead viewer's ref is released the moment its
connection drops, not when the next client shows up.

**Observer seats.** `plugin.json` lists `subscribe`, `unsubscribe`, `control`,
`viewport`, `subscribed`, `list_channels`, `get`, `get_latest`, `gate`, `gate_stats` in
`readonly_commands`: an HMI connected as an observer may watch channels and send its
own viewport. `clear` and `publish_diag` stay control-only.

## Upstream controls (`control` / `viewport`) are per connection

`{command:"control", channel, key, value}` (and the `viewport` sugar) are stored
**per connection** (only while the channel is subscribed). What the producer's
`xi.ui.sink` probe reply carries is defined explicitly (and readable with
`{command:"controls", channel}`):

- **`viewport`** = the **union bounding box** of every subscribing connection's
  viewport (`x,y,w,h`). If **any** subscriber has no valid viewport (wants the full
  frame, or is an addressless script-side subscriber), the key is **omitted** and the
  producer ships the full frame. A frame is one buffer sent to all subscribers, so it
  must cover everyone; each viewer crops client-side.
- **every other key**: the most recently set value across the live connections
  (expose is byte-blind to what the key means).

A connection's controls disappear when it unsubscribes the channel or disconnects, so
the union shrinks (or the full frame returns) as viewers leave.

## Subscription query (`subscribed`) and the gate word (`gate`)

`{command:"subscribed", channel}` → `{ok, gen, channel, subscribed:<bool>, owners:n}`.
Without `channel` it returns the whole list, or with `prefix` only the channels
that start with it: `{command:"subscribed", prefix:"xi."}` → `{ok, gen, subscribed:[...]}`.
`gen` bumps on every change to the subscribed set.

A script-side producer must know whether anyone watches *before* it builds a
pack (building copies pixels). Asking through an exchange every run would be
serialized with `process()` (CallScope), so expose also hands out the address of
its **gate word** (Step Map D5, `backend/include/xi/xi_expose_gate.hpp`):

`{command:"gate"}` → `{ok, word:"<hex address>", magic, gen}`

The word holds `gen` (atomic) and `dead`. A script fetches it once, reads `gen`
with one atomic load per run, and calls `subscribed` only when `gen` moved — no
exchange per probe (`xi_step_transport.hpp`, `xi::step_tx::Gate`). The word is
allocated from the process heap and never freed, so it stays readable after the
instance is destroyed (then `dead` = 1 and `gen` moves, and the script asks the
new instance) and after the DLL is unloaded. `{command:"gate_stats"}` →
`{gen, queries, gate_handouts, retained_show}` counts the re-queries (tests).

## Step images (`xi.show:<path>`)

A channel named `xi.show:<step path>` carries one step's images (Step Map D6;
the script pushes them through `xi.ui.egress`, which hands them here through
`xi.ui.sink`). Such a frame is **retained only while the channel is
subscribed**, and the retained frame is **evicted when the channel loses its last
owner**, so a viewer that walks many iterations leaves nothing behind. Other
channels keep their latest frame as before.

## Diagnostics push (`publish_diag`)

`{command:"publish_diag", channel, seq, values:{key: str|number|bool}}` builds one
pack from `values` and pushes it as a normal frame on `channel` right away, only
when that channel is subscribed (otherwise `pushed:false`, nothing encoded). It is
NOT stored for pull: `get` keeps serving the last frame that came through the pack
door. It exists for the Step Map's crash path: a script's staged `push()`es are
dropped when its run throws, but `xi::use("expose").exchange(...)` runs inline,
so `xi_step.hpp` delivers a crashed run's `xi.steps` trace this way, at once
(the command is preformatted into a preallocated buffer:
`xi::step_tx::format_diag` / `publish_diag`). Plugin layer only; no core or ABI
change.

## Pull semantics (F-C ruling, 2026-07-15)

**A pull ("get") serves the same wire artifact the channel shipped** — expose
retains what was pushed at it, byte-blind, so a pull is lossy exactly where the
wire is lossy (an egress-pushed `ui/*` channel stores the encoded preview; the
product-plane v3 store is the raw shared dump). This is deliberate, not a gap:
a puller is a UI consumer like any subscriber. Lossless homes are elsewhere —
the record plane (`record_save`) for the product, and the egress
`encode:false` raw-passthrough knob (docs/internals/ui-egress.md) for a live
channel that must walk raw.

## E2 — full-resolution compressed preview (`xi.jpeg.encode`)

On the **v3 WS-SEND path only**, expose can substitute a compressed preview for
raw pixels so a live client gets a full-resolution image at a fraction of the
bandwidth, while disk stays raw.

> **Scope note (doc 31).** This substitution serves the PRODUCT-plane preview
> (packs expose receives as a wired sink) and deliberately still lives inside
> expose — moving it behind the egress policy layer is the deferred
> `TODO(preview-egress)` item. The PUSHED live-UI plane is separate machinery:
> `xi.ui.egress` (policy) → expose's byte-blind `xi.ui.sink` (transport) — see
> `docs/internals/ui-egress.md`.

- expose resolves `xi.jpeg.encode` through `get_interface("xi.cap",1)`
  (per-instance, cached, re-resolve tolerant). When the capability is live and
  the `preview_compress` knob is set, each v3 `xi/image` u8 blob entry ships as
  `[BLOB, {preview:{w,h,c,enc:"jpeg",q,data:<jpeg>}}]` — the verbatim blob bytes
  leave the wire and the nested `preview` map rides instead. Source dims come
  from the blob descriptor (the encode reply has none). (The pre-blob `IMAGE`
  tag is retired — docs/new_gen/30.)
- **Fail-OPEN, never to nothing.** No provider / knob off / a per-image contract
  `$fault` / a zero-length jpeg → that image ships RAW. A codec-wide funnel
  failure (imgcodec ships `on_fault:"refuse"`, so one hard fault quarantines it
  and every later call returns `-3`) flips a **persistent degraded** raw mode:
  one status line + one log per transition, and a THROTTLED re-probe via the
  cheap `available()` gate — no per-frame fault storm.
- **The split is deliberate.** The preview substitution lives in expose's own
  `src/xex1_wire_preview.hpp` (`encode_pack_v3_wire`); the shared
  `src/xex1_pack_dump.hpp` is untouched, so `record_save`/replay bytes and the
  record→replay byte-identity (`record_replay_pack_test`) are unaffected.

### Config (`set_def` / instance `config`)

| key                | type | default | effect                                                    |
|--------------------|------|---------|-----------------------------------------------------------|
| `frame_wire_v3`    | bool | `true`  | pack-door emits the canonical v3 wire (`false` = legacy v1) |
| `preview_compress` | bool | `true`  | E2: substitute a compressed preview on the v3 WS wire     |
| `preview_quality`  | int  | `85`    | JPEG quality (1..100) for previews                        |

`get_def` also reports the live `preview_degraded` flag.

## Files

- `src/expose.cpp` — the sink (`xi.pack@1` door + the `xi.ui.sink@1` byte-blind store), cap resolution,
  degraded-mode state machine.
- `src/xex1_encode.hpp` — the v1 + v3 byte encoders (golden-pinned).
- `src/xex1_pack_dump.hpp` — the SHARED raw v3 dump walk (expose store/pull +
  record_save).
- `src/xex1_wire_preview.hpp` — the WS-SEND-only preview walk (E2).
- `src/xex1_pack_parse.hpp` / `xex1_pack_load.hpp` — replay-side parse/build.
- `ui/index.html` — the self-contained webUI decoder + renderer.

## Proof

`qa/qa_jpeg_preview/` — preview present with full-res dims (JPEG SOF),
size ≪ raw, dedup (`encodes==1` across two channels), per-image raw fail-open on
a codec `$fault`, and a persistent degraded/raw leg with no imgcodec provider.

## Run origin

Display packs of every origin remain visible. The generic encoder preserves `$origin` as an entry. Set `$seq` to the run ID when the HMI uses it to exclude non-live results.
