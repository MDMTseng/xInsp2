# Building a plugin UI with xi-components

`ui-components/` ships a small library of framework-agnostic **web components** —
sliders, an image viewer, a teach editor, dashboard cards — that you drop into a
plugin's `ui/index.html` (or any webapp) as plain `<xi-*>` tags. No framework, no
build step for you: the Svelte build is contained to the library; you just load
the bundle and use the tags.

The components are **tap-out**: each exposes plain properties, methods, and DOM
events. You wire those to whatever channel your page has — the VS Code webview
bridge, or a direct WebSocket. That's the whole model.

---

## Play with it first (5 minutes)

The fastest way to understand the components is to run the playground pages
against a live backend:

```bash
# 1. build the library once (one-time; needs node)
cd ui-components && npm install && npm run build

# 2. serve the folder (any static server)
npx --yes serve .            # → http://localhost:3000

# 3. start a backend in another terminal
backend/build/Release/xinsp-backend.exe --port=7823
```

Then open, against that backend:

| Page | What it shows |
|---|---|
| `demo/index.html` | a single `<xi-slider>` — properties + `change`/`input` events |
| `demo/poc.html?ws=ws://127.0.0.1:7823/` | connect, a slider bound to an instance via `set_instance_def`, the image viewer (zoom/pan/pixel-probe) |
| `demo/plets.html?state=package` | the settings card with a package's plet loaded at run time, and its fallbacks (no backend; serve the repository root) |
| `demo/dashboard.html?ws=ws://127.0.0.1:7823/` | a whole HMI dashboard via `mountDashboard` |

Edit the HTML, refresh, see the change. These are your sandbox.

---

## The components

| Tag | Purpose | Key API (tap-out) |
|---|---|---|
| `xi-slider` / `xi-number` / `xi-toggle` / `xi-radio` / `xi-dropdown` / `xi-text` | key-bound controls (owned by the `controls` pluginlet, `toolbox/pluginlets/controls`) | `.value` property; emits `input`/`change` (`detail.value`) |
| `xi-image-viewer` | image display: wheel-zoom / pan / pixel-probe (owned by the `live-view` pluginlet) | `.setFrame(src)` / `.fit()` / `.oneToOne()`; emits `pixelpick` `{x,y,rgb}`, `viewchange` `{scale}` |
| `xi-image-editor` | teach editor: draw point / rect / polygon (`live-view` pluginlet; tools pluggable via `registerTool`) | `.setFrame(src)` / `.setTool(id)` / `.getResult()`; emits `commit` `{tool,result}`, `cancel` |
| `xi-trace` | watch an output key across runs | `.update(items)`; `.latest` / `.history`; emits `sample` `{value}` |
| `xi-button` / `xi-badge` | app-owned button / status badge | — |
| `xi-step-map` | Step Map: one node per `XI_STEP` site, green/red/grey from the expose `xi.steps` channel | `.client = XiClient` (subscribes itself) or `.feedFrame(bytes)` / `.feedTrace(t)`; `.markers` seed; `.nodes` / `.state`; emits `xi-step-select` `{path,file,line}` |
| `xi-card-*` | dashboard cards (value/image/verdict/spc/…) | fed by `mountDashboard` |

Higher-level helpers (also exported from `ui-components/src/index.js`):
`mountPanel` / `mountParamPanel` (auto-UI from a descriptor / the manifest
params), `mountDashboard` (the whole dashboard), `mountSchema` +
`registerWidget` (the controls-pluginlet layout), `mountLiveView`,
`mountPluginlets` / `mountInstancePanel` (a plugin's declared plets, from its package or
bundled: [plet host API](../reference/plet-host.md)), `renderDescriptor` (declarative renderers), `XiClient` (the WS
client) and `installVsCodeShim` (run a webview `ui/index.html` unchanged over WS).

---

## Wiring to the backend — pick your context

> **Core image preview removed.** The
> `subscribe`/`unsubscribe` commands and the binary image-preview frames that the
> `onPreview` / `subscribeImage` flow relied on have been **removed** from
> the backend (and from `XiClient`). Control wiring (params via `set_instance_def` / `exchange_instance`)
> and `status` are unaffected and remain the live path. **Output surfacing for a
> plugin UI now goes through the shipped `expose` plugin** (`toolbox/expose`,
> `sink:true`): its live contract is the `subscribe` / `unsubscribe` / `get` /
> `list_channels` exchange commands plus one atomic `XEX1` binary frame per
> channel pushed via the ABI v8 `emit_binary` host call. A plugin that wants a
> **live preview of its own pixels** pushes them through the `xi.ui.egress`
> capability ([`../internals/ui-egress.md`](../internals/ui-egress.md); see
> `toolbox/mock_camera`'s `ui_preview_push_`) or the live-view pluginlet
> (see `toolbox/blob_analysis`). See
> [`write-a-script.md`](write-a-script.md),
> [`../reference/ws-protocol.md`](../reference/ws-protocol.md) (*The `expose`
> plugin*), and [`../reference/c-abi.md`](../reference/c-abi.md) (`emit_binary` v8 /
> `compress_image` v9).

#### The `expose` plugin's consumer contract

A viewer drives the `expose` instance over `exchange_instance` (subscription +
pull) and receives a live binary push. Output is organised by string **channel
id** (created implicitly on first send); a channel is the unit of subscription and
of the UI tab. From `toolbox/expose/plugin.json` + `src/expose.cpp`:

| Command | Args | Returns |
|---|---|---|
| `subscribe` | `{ channels: [...], owner?, session? }` | `{ ok, subscribed, owners }` — start pushing frames for these channels. Ref-counted per `owner` (one per viewer); `session` = the client's per-connection id (a new session drops older sessions' owners). No `owner` = the legacy anonymous owner |
| `unsubscribe` | `{ channels?: [...], owner?, session? }` | `ok` — release this owner's ref; a channel stops when its last owner leaves (`owner` without `channels`: release all of it) |
| `get` (alias `get_latest`) | `{ channel }` | `{ found, channel, seq, frame_b64 }` — base64 of the latest `XEX1` frame, byte-identical to what was pushed (pull) |
| `list_channels` | — | `{ count, channels: [...] }` — per-channel metadata (incl. `seen`, `subscribed`) for the UI tabs |
| `subscribed` | `{ channel? }` | `{ ok, gen, channel, subscribed: <bool>, owners: n }` (no channel: the subscribed list). `gen` bumps on every subscribe-set change. A cheap query for a producer that wants to skip building a pack nobody watches (`xi_step.hpp` caches it) |
| `publish_diag` | `{ channel, seq, values: { key: str\|number\|bool } }` | `{ ok, channel, pushed }` — push one diagnostics frame NOW, if `channel` is subscribed (not stored for pull). Used by `xi_step.hpp` for a crashed run's step trace (an exchange is not staged, so it survives the crashed-run drop) |

Per run, for each **subscribed** channel, the plugin pushes one self-contained
`XEX1` binary frame via the host `emit_binary` call (ABI v8). The default wire
since v12 is **v3**: magic `XEX1` + msgpack `{v:3, channel, seq, frame:{key:[tag,
value], …}}` — every pack entry with its `XI_PACK_TAG_*`, images as raw
`{w,h,c,px}` (or, with `preview_compress` and `xi.jpeg.encode` available, a
nested JPEG `preview` map). The older flat **v1** frame (`{v:1, channel, seq,
json, images:[{key, jpeg}]}`) is opt-in via `frame_wire_v3:false` and on death
row. A frame self-identifies its `channel`, so a client filters broadcast frames
to the right tab with no side-channel. Reference decoders: expose's own
`ui/index.html`, `xinsp2.xex1` (`tools/xinsp2_py/xinsp2/xex1.py`). Full frame spec: `toolbox/expose/README.md` and
[`../reference/ws-protocol.md`](../reference/ws-protocol.md) (*The `expose`
plugin*).

### A. Inside a VS Code plugin webview → `vscode.postMessage`

A plugin's `ui/index.html` talks to the backend **through the extension bridge**
(`acquireVsCodeApi()` → the extension forwards `{type:"exchange"}` to
`exchange_instance` and posts the reply back as `{type:"status", …}`; a
`{type:"request_process"}` message gets `{type:"process_result", …}`).

A settings panel can send `{type:"get_instance_def",id}` and
`{type:"set_instance_def",id,def}` through the same bridge. The extension
uses the instance that opened the panel and responds with
`{type:"instance_def_reply",id,ok,data,instance}` on success or `ok:false`
on failure. The [ROI panel](../../toolbox/roi_measure/ui/index.html)
adapts these messages and live frames to the
[controls pluginlet](../../toolbox/pluginlets/controls/README.md).

Panels using live-view can request `subscribe_live_view` after installing
their listener. The extension subscribes to `ui/<instance>` through the
project's expose instance and releases its ownership when hidden or closed.
The `live_frame` message contains base64 `jpeg`, [projection](../contracts/frame.md)
and the remaining `values` from that same frame. It also includes `channel`,
`seq` and the wire image `key`. Without a JPEG the panel receives
`live_values` with `channel`, `seq` and `values`. Never draw these updates
over an earlier JPEG. See the blob_analysis panel for JPEG handling.

```html
<script type="module" src="./xi-components.esm.js"></script>  <!-- vendored, see below -->

<xi-slider id="thr" data-param="threshold" label="Threshold" min="0" max="255"></xi-slider>
<xi-image-viewer id="view" style="width:100%;height:320px"></xi-image-viewer>

<script type="module">
  const vscode = acquireVsCodeApi();
  // control → backend
  document.getElementById("thr").addEventListener("change", (e) =>
    vscode.postMessage({ type: "exchange", cmd: { command: "set_threshold", value: e.detail.value } }));
  // backend → viewer
  window.addEventListener("message", (e) => {
    const m = e.data;
    if (m.type === "status" && m.threshold != null) document.getElementById("thr").value = m.threshold;
    if (m.type === "live_frame") document.getElementById("view").setFrame("data:image/jpeg;base64," + m.jpeg);
  });
  vscode.postMessage({ type: "subscribe_live_view" });
  vscode.postMessage({ type: "exchange", cmd: { command: "get_status" } });
</script>
```

Keep the `data-param`/`data-action` attributes (see
[`write-a-plugin.md`](./write-a-plugin.md#instance-ui-conventions)) so UI tests can
drive your controls by name.

### B. Standalone / HMI / external webapp → `XiClient`

Outside the webview you have a direct WebSocket. Use the shim:

```js
import { XiClient } from "./xi-components.esm.js";
const client = new XiClient("ws://127.0.0.1:7823/");
await client.connect({ checkVersion: true });
slider.addEventListener("change", (e) => client.setInstanceDef("inst0", { threshold: e.detail.value }));
// live frames: subscribe an expose instance's channel, receive raw XEX1 bytes
client.onBinary((buf) => { /* decode XEX1 (see expose's ui/index.html) → viewer.setFrame(...) */ });
await client.exchange("expose0", { command: "subscribe", channels: ["lane"] });
// ...and when the view closes:
// await client.exchange("expose0", { command: "unsubscribe", channels: ["lane"] });
```

> **`XiClient` is protocol-generic.** It carries no expose-specific helpers (the
> old `subscribeImage` / `unsubscribeImage` / `onPreview` mapped onto the removed
> core `subscribe` command and are gone): binary WS frames arrive raw through
> `onBinary`, and the expose subscription is an ordinary `exchange` call. XEX1
> decoding lives with expose (`toolbox/expose/ui/index.html`).

### C. Auto-UI from a manifest descriptor → `mountPanel`

Declare your tunables in `plugin.json`'s manifest and get a wired panel for free
(see the `manifest` field in [`../reference/c-abi.md`](../reference/c-abi.md) §7):

```js
import { mountPanel } from "./xi-components.esm.js";
await mountPanel(document.getElementById("panel"), {
  client, instance: "inst0",
  descriptor: [{ section: "Tuning", tag: "control", controls: [
    { type: "slider", key: "threshold", label: "Threshold", min: 0, max: 255 },
  ] }],
});
```

`mountPanel` reads the current def, renders the widgets, and writes changes back
via `set_instance_def`. Omit `descriptor` and it's inferred from the def. (In a
webview, pass a small `client` adapter whose `getInstanceDef`/`setInstanceDef` post
through `vscode.postMessage` instead of a WS.)

---

## Teach UIs (draw on the image)

For setup that must be drawn — a template ROI, a measure region, a fiducial — use
`xi-image-editor`; the result comes back via `exchange` (the webui drives, your
plugin stays passive — see [`plugin-caveats.md`](./plugin-caveats.md)):

```js
const ed = document.querySelector("xi-image-editor");
ed.setTool("polygon");
ed.setFrame(frameDataUrl);
ed.addEventListener("commit", (e) =>
  vscode.postMessage({ type: "exchange", cmd: { command: "set_template", ...e.detail.result } }));
```

---

## Vendoring the bundle into your plugin

A plugin's `ui/` is served as static files, so copy the built bundle next to your
HTML and load it relatively:

```bash
cp ui-components/dist/xi-components.esm.js  plugins/<your-plugin>/ui/
```
```html
<script type="module" src="./xi-components.esm.js"></script>
```

(The release bundle ships it too.) Regenerate with `npm run build` in
`ui-components` after pulling library updates.

---

## See also

- [`write-a-plugin.md`](./write-a-plugin.md) — authoring the plugin + its UI conventions.
- [`plugin-caveats.md`](./plugin-caveats.md) — UI patterns (UX in the webui not C++, geometry).
- `ui-components/README.md` — the library reference + every export.
- `ui-components/demo/` — the playground pages above.
