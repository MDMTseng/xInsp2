# xInsp2 Production HMI (RUN + Compose modes)

A standalone browser SPA operator dashboard. It is the **single WS client** of a
(FE-supervised) backend: it consumes the backend's live **event stream**
(`run_result` / `run_finished` / `status` events + `dispatch_stats`) and renders a
grid of cards described by `dashboard.json`. It discovers plugin declarations and renders
[linked value, image and table cards](../docs/reference/hmi-cards.md)
from expose channels. The app uses plain ES modules. Design:
[`../docs/roadmap/production-hmi.md`](../docs/roadmap/production-hmi.md).

> **Version:** there is no version constant in this folder (no `hmi/package.json`).
> Functionally the HMI today ships **both** RUN mode (render a live dashboard) and
> **Compose mode** (edit the layout in-page, export the JSON) — see **Scope** below.

## Try it (live demo)

```sh
node hmi/serve.mjs
```

This spawns the backend headless on `hmi/demo/` (timer ticks via `--autostart-fps`),
serves this folder over HTTP with a same-origin `/ws` proxy, and prints the URL to
open (`http://127.0.0.1:8770/`). You should see the demo
`dashboard.json` cards updating live: an OK/NG **verdict**, a **yield** %, a
completed-parts **throughput** rate, a **Steps** map (see below), and (on the
Groups tab) live **dispatch groups** — fed from the backend event stream. (Windows;
backend and `toolbox/` (for the `expose` plugin) must be built.
The HMI is the sole WS client — close any VS Code session on the same backend port
first.)

Point it at any backend instead:

```
index.html?ws=ws://<host>:<port>/&dashboard=./dashboard.json
```

## How it works

| File | Role |
|---|---|
| `index.html` | shell: top bar + connection badge (+ a live health pill and the [mode](../docs/guides/deploy.md#production-mode) chip next to it: Production, Dev mode, or in red a damaged bundle or a refused licence) + grid container |
| `app.mjs` | WS host — connect, consume the generic event stream, lay out the grid, `feed()` cards |
| `lib/xi-components.esm.js` | vendored ui-components bundle: the `xi-*` elements, cards, and layout engine |
| `dashboard.json` | the layout: a **split-pane tree** of `{dir:"row"\|"col",weights,children}` nodes with `{card:{type,bind,config}}` leaves |
| `demo/` | a source-less project whose script emits a synthetic live stream: the OK/NG verdict (`xi::ok`/`xi::ng`, what the cards read), `XI_STEP` markers for the Steps card, plus the metric + image pushed on the `expose` instance's `hmi_demo` channel |

**Steps card** (Step Map phase 1, `exp/step-map-webcomp`): card type `steps` hosts
`<xi-step-map>`. It is the one card that reads binary frames: `app.mjs` hands it
the shared client, and it subscribes the `expose` instance's `xi.steps` channel
and decodes those frames itself. Green = step ran ok, red = the NG verdict's step
or an exception, grey = not run in the latest run (glyphs ✓ ✕ – as well). In the
demo an in-band frame runs `pass` and skips `diagnose`; an
out-of-band frame does the reverse. A node click emits `xi-step-select`
`{path,file,line}`; the HMI does nothing with it. The card's language follows
`?lang=zh-TW|en` on the HMI URL, else the browser's language (`zh-*` →
繁體中文, else English); the `title` from `dashboard.json` is shown as written. Details:
[`../ui-components/README.md`](../ui-components/README.md#step-map--xi-step-map).

The cards, layout engine, and `XiClient` now live in the shared
[`ui-components`](../ui-components/) library; the HMI vendors the built bundle.

**Data model** — Verdict, yield and throughput use run events. Groups polls
dispatch statistics when visible. Steps and declared cards use the same
client for expose subscriptions. See the [card reference](../docs/reference/hmi-cards.md)
for layout examples, origin filtering, themes and language selection.

**Health/state:** on connect the HMI also pulls the canonical health/state
contract (`cmd:get_health`, schema `xi.health/1`) once and subscribes the
`health_changed` event — the ONE authoritative read of the backend's state
machine (`boot`/`project_loaded`/`running`/`degraded`/`draining`/`fault`) and
which component (if any) is unhealthy, instead of inferring liveness from the
event stream. It surfaces as a small text **health pill** beside the connection
badge (`● health: <state>`, colour per state; on `degraded`/`fault` it appends
the failing component(s) + reason code, and `off: <names>` for sources that make no frames). The connection badge is unchanged — it
still means *transport up/down*; the pill is the backend's own report. Degrades
gracefully on an older backend without `get_health` (feature-detected via the
*"unknown command"* rsp — no version-sniffing): the pill stays hidden and the HMI
behaves exactly as before.

**Dashboard source:** on connect the HMI asks the backend for the *project's*
dashboard: the asset `<project>/assets/dashboard.json` (`get_asset`), or
`dashboard.<name>.json` via `?board=<name>`. A file beside `project.json`, where it
was before, still works. If the project has one it wins; if
not, the HMI falls back to the static `?dashboard=…`/`dashboard.json` it was served.
So in production the HMI needs **only the BE WS URL** — it pulls the dashboard *and*
the data from the backend, no filesystem coupling.

```
test:  cd ui-components && npm test      # cards/layout/client tests live with the library
```

## Scope

- **Shipped — RUN mode:** render a split-pane `dashboard.json` against a live
  backend; the event cards, Steps and declared value, image and table cards.
- **Shipped — Compose mode:** toggle **✎ Compose** in the header, then per
  pane: **+⬌ / +⬍** add a pane (an N-pane row/column, each weight set by dragging
  the blue dividers), **⊞** wrap the pane in **tabs/pages** (add `+` / remove `✕` /
  rename by double-click, switch by clicking), pick card type, set its title and edit direct channel bindings, **✕** remove. **Copy JSON** / **Download** exports the edited
  `dashboard.json` (`?mode=compose` starts in edit mode). Cards stay live while
  editing. The layout tree has three node kinds: `{card}`, `{dir,children,weights}`,
  `{tabs:[{name,child}],active}` — all nest freely.
- **Not yet:** persist via a backend `save_dashboard` (today you Copy/Download
  the JSON and drop it in the project), vector overlay layers, single-file build + the AOT production package. See the design doc.

## Serving over a tunnel

`serve.mjs` is the tunnel-friendly runner: one Node process serves the page **and**
reverse-proxies the WebSocket at `/ws` to the backend, so the page uses a
**same-origin** `wss://…/ws` and a **single HTTP tunnel** exposes everything.

```sh
node hmi/serve.mjs                       # http://127.0.0.1:8770  (page + /ws proxy)
# then, via WebTunnelHub (one port):
cd ../WebTunnelHub
./hub-managed-tunnel.sh --name xinsphmi --note 'xInsp2 HMI demo' --port 8770
#   -> https://xinsphmi.db.xception.tech:1080/   (Caddy passes WS through to /ws)
```

## Caveats & gotchas (learned during bring-up)

- **Multi-client backend: the HMI is an observer.** The backend serves up to 16
  clients at once, one of which holds the **control seat** (VS Code, a driver). The
  HMI never needs control, so `serve.mjs` dials the backend as `?role=observer` (and
  the page's `XiClient` does the same for a direct `?ws=…` URL): it receives every
  event / frame, runs read-only commands, and can sit beside an editor or a second
  HMI tab without a fight. Writes (set_param, run, commit_group…) from an observer
  are refused with a clear error; a page that must drive the line opens with
  `?role=control` (the proxy then dials a normal client and the page claims the seat
  on `hello`). `serve.mjs` still opens one backend connection **per browser**; only
  past the 16-connection cap does the backend reply `503 connection-limit`, which
  `serve.mjs` relays as a distinct WS close code so the badge shows **"backend
  connection limit reached"** (not a generic "disconnected") while it keeps
  retrying (review 10 #6).
  **Seat indicator:** the header shows a chip — **觀察 / Observer** (amber) or **控制 /
  Control** (green); language follows `?lang=` / the browser. An observer also gets a
  **取得控制 / Take control** button: it sends `claim_control` (after a confirm dialog
  when another connection holds the seat, then with `force:true`; a free seat is claimed
  plainly) and the chip follows the backend's `control_changed` events. While
  observing, write controls (`xi-slider`, `xi-number`, …) are dimmed and inert with a
  read-only tooltip. **Unsaved values:** an amber chip (**n unsaved**) opens the list of live values that are not
  saved, old → new, with a **Save** button (control seat only, also in production mode); a bar under the header shows the
  values that a restart has lost, until somebody confirms them (`unsaved.mjs`, [`get_unsaved`](../docs/reference/ws-protocol.md#get_unsaved--accept_lost_values)). State model: `ui-components/src/seat-model.mjs`. (A browser connecting **directly** can't read the 503
  HTTP status, a platform limit, so that path shows a generic retry.)
- **Browser ESM runtime errors are invisible to `node --check`.** A stale
  call-site after a rename (`buildGrid()` → `buildLayout()`) threw a *ReferenceError*
  at module load, so `connect()` never ran and the badge sat on its default
  "connecting…". `node --check` only catches **syntax**, not runtime refs. The
  on-page **diagnostics panel** (bottom of the page — logs WS URL + every state +
  caught `window.error`/`unhandledrejection`) is what made this visible without a
  remote DevTools; keep it.
- **Windows `temp_directory_path()` throws if `TEMP` doesn't exist.** When
  spawning the backend with an isolated `TEMP`, **`mkdir` it first** or the backend
  dies at startup with exit `3765269347` (`0xE06D7363`, an unhandled C++ exception).
  Don't spawn the child with `stdio:"ignore"` while debugging — you lose the reason.
- **One same-origin `/ws` proxy beats two tunnels.** Tunnelling page + WS as two
  apps means cross-origin `ws=` juggling; proxying `/ws` on the page's own origin
  is one tunnel, no `?ws=` needed. `app.mjs` defaults to `wss://<host>/ws` and only
  needs `?ws=` for a direct/local backend (one you started separately).
- **`ws` (npm) is borrowed from `vscode-extension/node_modules`** via `createRequire`
  (ESM bare-imports ignore `NODE_PATH`); `hmi/` has no `node_modules`.
- **Caddy on :1080 serves HTTP/1.1**, so browser WS upgrades work like the CLI's.
  If h2 is ever enabled, WS-over-h2 needs RFC 8441 (Extended CONNECT) end-to-end.
- **`perMessageDeflate: false`** on the proxy WS server — avoids compression
  negotiation surprises; the HMI stream is small JSON events.
- **Static served `no-store`** so the browser can't run a stale `app.mjs`.
- **Restarts orphan the demo backend.** `Stop-Process -Force` skips `serve.mjs`'s
  SIGTERM handler, so the child backend on **:7872** is left running; kill it
  separately on restart. **Never touch :7823 — that's the dev VS Code backend.**
- **Throughput card reports COMPLETED-PARTS rate over a wall-clock window.** It
  used to derive parts/min from `run_finished.ms` (inspect COMPUTE duration) as
  `60000 / avg_ms`, so fast compute showed an unrealistic rate even when triggers
  arrived slowly (external review 05 #20). It now counts terminal `run_result`
  events (one per completed run, run_id deduped) over a rolling wall-clock window
  (default 60s, `config.windowSec`) and reports the real completed rate; inspect
  compute is shown only as a secondary, honestly-labelled readout. Note
  `run_finished.ms` and the additive `run_finished.inspect_compute_us` field are
  inspect **compute** time only, NOT cycle/decision latency — do not derive
  production rate from them.
- **The diagnostics panel overlaps the bottom cards.** It's a bring-up aid; make it
  collapsible (or gate behind `?debug=1`) before this is a real operator screen.
