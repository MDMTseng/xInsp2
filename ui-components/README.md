# xi-components — xInsp2 UI web components

Svelte-authored UI components that **compile to standard custom elements**, plus a
shared **WS-client shim**. The Svelte build step is contained to *this* folder —
every consumer (the HMI's `.mjs`, plugin `ui/index.html`, VS Code webviews, an
external webapp) stays framework-free and just uses `<xi-*>` tags.

Design + rationale: [`../docs/roadmap/webui-and-ui-export.md`](../docs/roadmap/webui-and-ui-export.md)
(tasks #71–#80).

## Layout

```
src/
  components/        APP-owned Svelte custom elements (<svelte:options customElement=…/>)
    xi-button / xi-badge     generic buttons + status badge
    xi-trace.svelte          watch an output key across runs (update(items); latest/history; sparkline)
    xi-step-map.mjs          Step Map (vanilla element): live green/red/grey step nodes from the expose "xi.steps" channel
  xex1.mjs           the expose plugin's XEX1 decoder, verbatim copy of toolbox/expose/ui/index.html's (drift-tested); the VS Code extension imports it too
  step-map.mjs       the Step Map model, shared by <xi-step-map> and the VS Code Step Map panel (types: step-map.d.mts)
  step-i18n.mjs      the Step Map's UI strings, one table per locale (zh-TW, en): panel, CodeLens, scan warnings, <xi-step-map>, steps card
  dashboard/         the HMI dashboard, importable (one source, used by hmi/ + external apps)
    cards.mjs        xi-card-* dashboard cards (verdict/yield/throughput/groups — run_result/compute_ms/dispatch_stats;
                     steps — hosts <xi-step-map>, handed the dashboard's client)
    layout.mjs       N-ary split/tabs layout engine (pure)
    settings-card.mjs one instance's settings: its plugin's plets, else the automatic panel
    channel-cards.mjs value/image/table renderers for subscribed expose frames
    dashboard.mjs    mountDashboard(host,{client,dashboard}) — render cards from a config + feed from WS
  demo/              TeachPanel reference app-custom widget (registerTeachPanelDemo)
  ws-client.mjs      XiClient — generic transport: connect + version check + cmd/exchange +
                     event/log/instances subscriptions + onBinary(raw bytes) passthrough
  auto-panel.mjs     mountPanel / mountParamPanel — descriptor or manifest params → wired widgets
  renderers.mjs      renderDescriptor — descriptor-driven blob renderers (image/heatmap/profile/overlay/table/hex)
  vscode-shim.mjs    acquireVsCodeApi shim (run a plugin's webview UI in a browser)
  exchange-envelope.mjs  the ONE {type:'exchange'} / {type:'status'} bridge envelope (shared with the extension)
  canonical-mp.mjs   dependency-free canonical-msgpack codec (the pack profile)
  pluginlet-mount.mjs mountPluginlets — runtime mount of a plugin's declared pluginlet UIs (package artifact, else bundled)
  plet-host.mjs      xi.plet-host/1: version, ranges, the mount ctx (docs/reference/plet-host.md)
  plet-source.mjs    where package plets come from; plet-files.mjs = from disk (Node only)
  index.js           registers all xi-* elements; re-exports the above
demo/                index.html (drop-in <xi-slider>), poc.html (viewer + slider vs a live backend),
                     dashboard.html, schema.html (controls plet mountSchema)
scripts/build-plet.mjs     one plet's prebuilt ui.artifact (`npm run build:plets` for the in-repo ones)
export/create-webapp.mjs   external-webapp scaffold (see "UI export" below)
test/                node tests (jsdom widget smokes, renderers, codec, live-backend WS smokes)
e2e/                 Playwright specs (dashboard / hmi / webapp) — `npm run e2e`
dist/                build output (git-ignored)
```

**Pluginlet-owned widgets live with their pluginlet, not here** (doc 37): the
key-bound controls (`xi-slider` / `xi-number` / `xi-toggle` / `xi-radio` /
`xi-dropdown` / `xi-text`, plus `mountSchema` / `registerWidget`) are under
[`../toolbox/pluginlets/controls/ui/`](../toolbox/pluginlets/controls/ui/), and the
canvas viewer / teach editor (`xi-image-viewer` / `xi-image-editor`, the
`viewport.mjs` pan/zoom math and `tools.mjs` teach tools) under
[`../toolbox/pluginlets/live-view/ui/`](../toolbox/pluginlets/live-view/ui/), and the
result-geometry layer (`xi-overlay-layer`, `mountOverlayLayer`, the xi.overlay/1
decoder/renderer/hit-test) under
[`../toolbox/pluginlets/overlay/ui/`](../toolbox/pluginlets/overlay/README.md). The HMI
image card (`xi-card-image`) mounts that layer whenever its frame carries overlay
entries for the shown image; `demo/overlay.html` shows it on a real blob_analysis frame.
The `xi-pluginlet-ui` vite plugin compiles them into this bundle from each
`pluginlet.json`, and `index.js` re-exports them, so consumers still import
everything from `@xinsp2/components`.

`npm test` runs the node suite: the pluginlet viewport/tools/options unit tests,
the jsdom widget smokes, renderers + canonical-msgpack + XEX1 golden checks, and
the WS-shim smokes against a real backend. `test/xi-step-map.dom.mjs` runs the `<xi-step-map>` suite on the source modules.
Open `demo/poc.html` against a running backend to exercise the browser-interactive
parts (canvas render, drag/zoom, pixel probe, live preview) by hand.

## Build

```
npm install
npm run build      # → dist/xi-components.esm.js (ESM) + dist/xi-components.js (UMD drop-in)
npm test           # node suite (unit + jsdom smokes + WS-shim smokes vs a real backend)
npm run e2e        # Playwright browser specs
```

## Two consumption models (same library)

1. **Drop-in** — load the built bundle, use the tags in plain HTML:
   ```html
   <script type="module" src="xi-components.esm.js"></script>
   <xi-slider label="Threshold" min="0" max="255" value="128"></xi-slider>
   ```
2. **Library-import** — an external webapp imports the package + the WS shim:
   ```js
   import "@xinsp2/components";                 // registers <xi-*>
   import { XiClient } from "@xinsp2/components/ws-client";
   // checkVersion:true fails fast on a mismatched backend (canonical XI_VERSION_RE);
   // retry rides out a not-yet-up / single-client-busy backend on the first connect.
   const c = await new XiClient("ws://127.0.0.1:7823/")
     .connect({ checkVersion: true, retry: { attempts: 20, delayMs: 250 } });
   ```

Components expose a **tap-out** API (properties / methods / `change`·`input`
events) the host calls directly — not an iframe postMessage channel. The
components stay decoupled from the WS layer.

## Usable UI for free — `mountPanel`

A plugin declares a **control-descriptor** in its `plugin.json` manifest; the
renderer turns it into wired widget sections — no UI code:

```js
import { XiClient, mountPanel } from "@xinsp2/components";
const client = await new XiClient(url).connect();
await mountPanel(document.getElementById("panel"), {
  client, instance: "bin0",
  descriptor: [{ section: "Threshold", tag: "control", controls: [
    { type: "slider", key: "threshold", label: "Threshold", min: 0, max: 255 },
    { type: "dropdown", key: "mode", options: ["light", "dark"] },
  ]}],
});
```

Editing a control reads the current def, patches the key, and sends the **full**
def back via `set_instance_def` (no key loss regardless of plugin merge
semantics). Omit `descriptor` and it's **inferred** from the instance's def
(number→number, boolean→toggle) — a basic panel with zero declaration. Sections
carry a `tag` (`setup`/`control`/`status`) — the unit of UI export below.

## Manifest param-panel — `mountParamPanel` (single-parameter `set_param`)

Where `mountPanel` sends the **whole def** (`set_instance_def`), a plugin manifest
`params` block drives the **single-parameter** `set_param` path (doc 31):

```js
import { XiClient, mountParamPanel } from "@xinsp2/components";
mountParamPanel(document.getElementById("params"), {
  client,
  params: [                                   // the manifest params block
    { name: "sigma", min: 0, max: 10, default: 3 },   // min&max → slider
    { name: "mode", options: ["fast", "fine"] },      // options → dropdown
    { name: "invert", default: false },               // boolean → toggle
  ],
});
```

Each param is `{ name, type?, min?, max?, step?, default?, options?, label? }`;
`type` (`slider`/`number`/`toggle`/`radio`/`dropdown`/`text`) is inferred from
`default`/`options`/`min`&`max` when omitted (`paramsToControls` exposes the
mapping). Editing a control fires `client.setParam(name, value)` — one named
parameter, the plugin validates it (rsp ok / error) — and emits an `xi-param`
`{name,value}` event. The returned handle has `values()` / `setValues(map)` /
`destroy()`.

## Run a plugin's VS Code webview UI in a browser — the `acquireVsCodeApi` shim

A plugin's own `ui/index.html` (the toolbox panels) is written VS Code-webview
style: it calls `acquireVsCodeApi()` and talks `{type:'exchange',cmd}` ↔
`{type:'status',…}` with `data-param` / `data-action` conventions. The **official
shim** (integration_test FR-3) runs it **unchanged** in a plain browser over WS —
no per-app adapter, no panel rewrite:

```js
import { XiClient, installVsCodeShim } from "@xinsp2/components";
const client = await new XiClient(url).connect();

// Mount the vendored panel in an iframe and install the shim on ITS window
// BEFORE the panel script runs (each panel binds to one instance):
const frame = document.querySelector("#meas0-panel");   // <iframe src=".../meas0/ui/index.html">
frame.addEventListener("load", () =>
  installVsCodeShim({ client, instance: "meas0", win: frame.contentWindow }));
```

The shim's `postMessage({type:'exchange', cmd})` → `client.exchange(instance, cmd)`
→ `window.postMessage({type:'status', …reply})` (the plugin's status body spread
at the top level; `type` written last so a body's own `type` never shadows the
envelope). `getState`/`setState` are `sessionStorage`-backed, matching the
webview persistence contract. `createVsCodeApi(opts)` returns the bare `vscode`
object if you install it yourself. **No backend change** — it is pure client-side
transport over the shipped WS `exchange` verb.

## Declarative renderer vocabulary v1 — `renderDescriptor`

The no-code display path (doc 31): a self-describing blob's **descriptor** (its
canonical-msgpack map — `t`, `w`, `h`, `c`, `dt`, plus an optional `render` hint
and per-renderer keys) picks the renderer for its payload. One entry point:

```js
import { renderDescriptor } from "@xinsp2/components";
renderDescriptor(host, { desc, payload /* Uint8Array/ArrayBuffer */, refs });
```

`pickRenderer(desc)` chooses by the explicit `render` hint, else infers from
`t` + `dt` + shape. The descriptor keys each renderer reads:

| renderer | selected when | descriptor keys | payload |
|---|---|---|---|
| `image`   | `t:"xi/image"`, `dt:"u8"` | `w`, `h`, `c` | `w*h*c` bytes → RGBA canvas (gray/RGB/RGBA) |
| `heatmap` | `render:"heatmap"` or `xi/image` `dt` f32/u16/f64 **2-D** | `w`, `h`, `dt`, `range?:[min,max]`, `colormap?:"viridis"\|"gray"\|"jet"` | `w*h` scalars → colormapped canvas |
| `profile` | `render:"profile"` or an f32/u16/f64 **1×N / N×1** | `w`/`h` (one = 1) or `n`, `dt`, `range?`, `width?`, `height?`, `color?` | `N` scalars → polyline chart |
| `overlay` | `render:"overlay"` | `w`, `h`, `shapes:[…]`, `image?:<ref key>`, `width?`, `height?` | (none) shapes over an image `ref` |
| `table`   | `render:"table"` | `value?` (else the payload) | canonical-msgpack **map** → key/value rows |
| `hex`     | fallback (unknown `t`) | `t` | any bytes → `{type,size,preview}` card |

`overlay` shapes are `{type:"point",x,y,r?,color?}`, `{type:"box",x,y,w,h,color?}`,
`{type:"polyline",points:[[x,y],…],color?,closed?}` in descriptor (`w`×`h`) space,
scaled to the viewport. `dt` ∈ `u8`/`u16`/`i32`/`f32`/`f64` (little-endian). Each
renderer splits a **pure compute core** (`imageRGBA`, `heatmapRGBA`,
`profilePoints`, `overlayOps`, `tableRows`, `readScalars`, `normalize`,
`COLORMAPS` — all exported and unit-tested) from a thin canvas/DOM draw, so the
geometry/color math is testable and reusable outside the canvas.

## Step Map — `<xi-step-map>`

The web/HMI view of the Step Map (phase 1,
[`../docs/roadmap/step-map-and-hmi.md`](../docs/roadmap/step-map-and-hmi.md)). A
script with `XI_TRACE_RUN()` + `XI_STEP("…")` markers pushes one `xi.steps` trace
per run to its `expose` instance. This element shows one node per step site:
**green** = ran ok, **red** = the NG verdict's step or an exception, **grey** =
not run in the latest run. Each status also has a glyph (✓ ✕ –) and a status word
in the tooltip / `aria-label`, so colour is never the only cue.

```js
import "@xinsp2/components";                       // registers <xi-step-map>
const map = document.querySelector("xi-step-map");  // <xi-step-map sink="expose">
map.client = client;                                // a (connecting or open) XiClient
map.addEventListener("xi-step-select", (e) => console.log(e.detail)); // {path, file, line}
```

- **Transport.** On every `open` the element sends
  `exchange_instance(sink, {command:"subscribe", channels:["xi.steps"], owner, session})`
  and decodes the XEX1 frames on that channel with `src/xex1.mjs`. `owner` is
  unique per element. `session` is one id per WebSocket, shared by every element
  on that client. When the element is removed from the DOM, or handed another
  client, it sends the matching `unsubscribe`. expose ref-counts per owner, so
  other viewers keep their subscription, and a new session drops a dead
  connection's owners. A host with its own transport calls `feedFrame(bytes)` or
  `feedTrace(trace)` instead.
- **Nodes.** One node per **step path** (`p`, the identity; `f`/`l` are only
  the click target, `f` relative to the script folder). A page has no source to
  scan, so the nodes are every path seen in a trace since `reset()`, plus any
  seeded with `map.markers = [{p, f, l}]`. A step that never ran in this session
  is not shown unless seeded. Order is code order (file first seen, then line).
  Nodes are flat (no name-based groups). The same path at two sites is
  one node: red if either site is, and its click target is the first site in
  code order (`StepModel.dupes()` lists such paths).
  Sites learned from traces are dropped (seeds stay) on a successful
  `compile_finished` event and when the first trace after a reconnect has a
  lower run id (the backend restarted), so an edited script's old line numbers
  never linger as phantom grey nodes.
- **States.** `state` is `empty` (no trace yet; the element says what the script
  needs), `live`, or `stale`: after a `close` the last map stays, dimmed and
  dashed, until a trace arrives on the new connection. The newest trace is the
  one drawn; a crashed run's trace is drawn as itself (the throwing step red with
  `⚠`, header "threw in …"). When a newer run arrives the `⚠` clears and the
  crash stays as a one-line "Last crash: run N threw in step …" notice. A
  subscribe that no instance answers is shown as a note. The model
  (`src/step-map.mjs`) is the same one the VS Code panel imports.
- **Click.** A node click emits `xi-step-select` `{path, file, line}` (bubbles,
  composed). A web page has no editor; the host decides what a click means.
- **Language.** Attribute `lang` = `zh-TW` | `en` (any BCP-47 tag: `zh-*` →
  zh-TW, else en); default `navigator.language`. Changing it re-renders at once.
  Strings come from `src/step-i18n.mjs` (shared with the VS Code panel and
  CodeLens); step names are shown as written. `el.locale` reads the resolved
  locale.
- **HMI.** Card type `steps` (`{ "card": { "type": "steps", "config": { "title", "sink"?, "lang"? } } }`)
  wraps the element; `mountDashboard` and `hmi/app.mjs` hand it their client.
  `config.lang` (or the card's own `lang` attribute; the HMI sets it from
  `?lang=`) goes to the element; the default title (`Steps` / `步驟`) follows it,
  a configured `title` is shown as written.

## Import the whole HMI dashboard — `mountDashboard`

An external webapp can drop in the entire composable HMI dashboard, not just
individual widgets:

```js
import { XiClient, mountDashboard } from "@xinsp2/components";
const client = await new XiClient(url).connect();
mountDashboard(document.getElementById("dash"), {
  client,
  dashboard: { title: "Line 1", layout: { dir: "row", weights: [1, 1], children: [
    { card: { type: "verdict", bind: { result: true } } },
    { card: { type: "yield", bind: { result: true } } },
  ] } },
});
```

It renders the `xi-card-*` cards via the layout engine and feeds them from the
generic WS streams (run_result / run_finished / status / dispatch_stats). RUN
mode (read-only); the standalone `hmi/` keeps its own compose editor and sources
the cards and layout from this library. Use [direct card bindings](../docs/reference/hmi-cards.md)
for value, image and table views. They share the client with Steps and release
subscriptions on inactive tabs. The standalone HMI handles plugin discovery.

## UI export — library-import scaffold

`export/create-webapp.mjs` scaffolds an **external** webapp project that owns its
stack and imports the components, with WS pre-wired (version-pinned) and an
example composition (control panel + generic `xi-image-viewer`) you then develop.
The bundle is vendored (runs offline); swap for the `@xinsp2/components` npm
package when you add a build step.
```
node export/create-webapp.mjs my-hmi/ "Line 1 HMI" ws://plc:7823/
```
