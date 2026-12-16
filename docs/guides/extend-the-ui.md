# Extending the VS Code UI

Where to add commands, panels, tree items, status bar pieces, and
webview integrations to xInsp2's VS Code extension.

The extension lives at `vscode-extension/`. Bundled by `esbuild.mjs`;
the entry point is `src/extension.ts`. All code is TypeScript.

---

## The big picture

```
                     vscode-extension/
                     ┌──────────────────────────────────────────┐
                     │ src/extension.ts (~3 kLOC)               │
                     │   activate() — wires everything          │
                     │     ├─ WsClient ────────► backend (WS)   │
                     │     ├─ TreeView provider                  │
                     │     │    instanceTree, workflowTree        │
                     │     ├─ WebviewPanel(s)                    │
                     │     │    pluginBrowser, pluginUI,          │
                     │     │    projectSettings, pipelineGraph,   │
                     │     │    imageViewerPanel                  │
                     │     ├─ Data cache                          │
                     │     │    pluginRegistry (no view)          │
                     │     ├─ Commands (xinsp2.*)                │
                     │     ├─ DiagnosticCollection (squiggles)   │
                     │     └─ Project state + auto-respawn       │
                     └──────────────────────────────────────────┘
```

Anything that mutates the project goes through a `cmd:*` to the
backend; the UI is downstream of WS state.

---

## Adding a command

1. **Register**:
   ```ts
   context.subscriptions.push(
       vscode.commands.registerCommand('xinsp2.myAction', async () => {
           // your code
       })
   );
   ```
2. **Declare in `package.json`** under `"contributes" → "commands"`:
   ```json
   { "command": "xinsp2.myAction", "title": "xInsp2: My Action",
     "icon": "$(zap)" }
   ```
3. **Surface it** in the right place:
   - **Command palette**: declaration alone is enough.
   - **View title**: add to `package.json` →
     `"contributes" → "menus" → "view/title"`.
   - **Tree item context**: add to
     `"contributes" → "menus" → "view/item/context"` keyed on
     `viewItem == <yourContextValue>`.
   - **Editor title**: `"contributes" → "menus" → "editor/title"`.
     Gate buttons that act on the inspection script with the
     `xinsp2.isActiveScript` context key (true when the active editor is the
     open project's script, resolved from `project.json`'s `script` field) —
     **not** a hardcoded `resourceFilename == inspect.cpp`, which breaks
     for projects that name their script anything else.
   - **Status bar**: `vscode.window.createStatusBarItem(...)` from
     `extension.ts`.

Existing examples to mimic:
- The status-bar items created in `activate()` (`projectStatus`,
  `verdictStatus`, `compileStatus`, `healthChip`, `skewStatus`).
- The Instances title overflow groups `1_plugins` / `2_project` —
  non-`navigation` groups collapse into the view's `⋯` menu, keeping only
  the high-frequency icons (add instance, run/stop, step map) inline.

---

## Adding a tree view item

There are two tree views, `xinsp2.instances` (`instanceTree.ts`) and
`xinsp2.workflows` (`workflowTree.ts`); see [Core state views](#core-state-views).
Plugins are **not** a tree — they're managed in the **Plugin Browser**
webview panel (`pluginBrowser.ts`, opened by `xinsp2.pluginBrowser`);
the last-known plugin set is just cached in `pluginRegistry.ts` (a plain
data holder, no view) to feed that panel's live loaded/use status.

To add a new top-level tree:
1. Implement `vscode.TreeDataProvider<T>` in a new
   `src/<thing>Tree.ts`.
2. Register in `extension.ts` with
   `vscode.window.createTreeView(...)`.
3. Declare in `package.json` under `"contributes" → "views"`.
4. Add a Welcome view in `viewsWelcome` for the empty state.

To add an item type to an existing tree: edit `instanceTree.ts`'s `Node`
union, render it in `getTreeItem`. Set `contextValue` so menu predicates
can match it.

---

## Adding a webview panel

Two flavours:
- **`WebviewView`** — embedded in the activity bar's container. Implement
  `WebviewViewProvider` + `registerWebviewViewProvider`. The extension currently
  ships **none** (the old `viewerProvider.ts` Viewer view is gone).
- **`WebviewPanel`** — opens as a tab (`createWebviewPanel`). See
  `imageViewerPanel.ts`, the Plugin Browser (`pluginBrowser.ts`), and the
  project-settings panel in `extension.ts`, and the Step Map panel (`stepMapPanel.ts`).

Inside the webview HTML, talk back to the extension with
`acquireVsCodeApi().postMessage({ type, ... })`. The extension hooks
`onDidReceiveMessage` to handle it. Other direction:
`panel.webview.postMessage(...)` from the extension lands in
`window.addEventListener('message', e => …)` in the webview.

For plugin webviews specifically: the existing flow at
`xinsp2.openInstanceUI` reads `<plugin>/ui/index.html` and pipes
`{ type: 'exchange', cmd }` posts to the backend's
`exchange_instance` command. Plugin authors don't need to know about
WS; they just write their HTML to talk via that channel.

### Plugin instance-UI message contract (exact)

The webview ↔ extension protocol for `<plugin>/ui/index.html`:

**Webview → extension** (`acquireVsCodeApi().postMessage(...)`):

| Post | Effect |
|---|---|
| `{ type: 'exchange', cmd }` | Calls `exchange_instance(name, cmd)`. **`cmd` may be a string OR an object** — an object is JSON-serialized on its way to the plugin's `exchange()`. The reply comes back on the **status** channel (below). |
| `{ type: 'request_process', cmd? }` | Runs `exchange_instance` (defaults to `{command:'get_status'}`); reply arrives as `{ type: 'process_result', ... }`. |

**Extension → webview** (`window.addEventListener('message', …)`):

> ⚠️ The extension **overwrites `type`** on exchange replies. An `exchange`
> reply is delivered as `{ type: 'status', ...<your reply JSON, spread> }`, and a
> `request_process` reply as `{ type: 'process_result', ...<reply> }`. So your
> plugin's `exchange()` JSON should **not** rely on its own `type` field (it's
> clobbered) — branch on a distinctive field instead (e.g. `msg.jpeg`,
> `msg.results`, `msg.features`). The initial `get_status` is pushed the same way
> (`{ type: 'status', ... }`).

For a worked example of a webview that does a **WS round-trip plus a native
dialog**, see the **C++ Toolchain** section in `xinsp2.openProjectSettings`
(`renderProjectSettingsHtml`): the webview posts `tc_refresh` / `tc_set`, the
extension answers with `toolchain_health` over WS, drives
`vscode.window.showOpenDialog` for path picking, writes the choice via
`set_toolchain_override`, and posts the refreshed `tc_health` back. See
[`build-and-run.md`](./build-and-run.md) §5 + [`../reference/ws-protocol.md`](../reference/ws-protocol.md) →
`toolchain_health`.

---

## Adding a webview "thing the script will use" — the inline image viewer

The `imageViewerPanel.ts` standalone viewer + the inline preview widget
(inlined in the Medium/Expert plugin templates,
`sdk/templates/{medium,expert}/ui/index.html.tpl`) both implement the
same pan + cursor-anchored zoom math. The widget still takes a JPEG/base64
frame and draws it — but note the **core image-preview transport that used to
feed it (`vars`/binary preview frames) has been removed**; the shipped `expose`
plugin is the frame source now (it pushes one atomic `XEX1` frame per channel via
the ABI v8 `emit_binary` path). If you need a new image preview location:

1. For a **separate tab**: call `ImageViewerPanel.show(extensionUri,
   { name, width, height, jpegBase64 })`.
2. For an **inline preview inside another webview**: copy the widget
   block (CSS + canvas + script) from
   `vscode-extension/src/imageViewerPanel.ts` (canvas `id="canvas"`) or the
   Medium template's `ui/index.html.tpl`; rename ids if you need >1 in the same
   webview. (For a component instead of copied code, use `<xi-image-viewer>` —
   [`plugin-ui.md`](./plugin-ui.md).)

Pan / zoom / coordinate math is identical. Pick tools (Point / Area)
are available only on the standalone panel.

**Test hooks.** Two commands let an e2e drive the standalone viewer
without real mouse events:
- `xinsp2.imageViewer.runSelftest` — runs the cursor-anchored zoom +
  pan + clamp invariants in one shot, returns `{ ok, steps }`.
- `xinsp2.imageViewer.applyOp` — performs a single op
  (`{ kind: 'fit'|'oneToOne'|'zoom'|'pan'|'tool', sx?, sy?, factor?, dx?, dy?, tool? }`)
  and resolves with the post-op transform `{ scale, panX, panY, tool }`.
  Used by `vscode-extension/test/e2e/image_viewer_journey.cjs` to screenshot each step.

---

## The step map (`stepMapHost.ts`)

> **Experimental — branch `feat/step-map` only, being built (P2/P3).** The
> phase-1 rail panel was deleted (step-map decision D12); the new code map
> panel replaces it and the Pipeline Graph (deleted in P2c, decision D9).
> Interfaces and file ownership:
> [`../roadmap/step-map-ui/contract.md`](../roadmap/step-map-ui/contract.md).
> Script side: [`write-a-script.md` → Step markers](./write-a-script.md#step-markers-xi_step).

All step-map code talks to the rest of the extension through one object,
`StepMapHost` (`vscode-extension/src/stepMapHost.ts`). `extension.ts` creates it
(`createStepMapHost`) and forwards only five things to it: project open/close
(`onProject`), connection up/down (`onConnection`), `compile_finished`
(`onCompiled`), every binary WS frame (`onBinary`), and nothing else. The host:

- gathers the script's sources (`stepMapSources.ts`: entry + project `#include`
  closure, unsaved editor text wins) and runs the one scanner
  (`ui-components/src/step-scan.mjs`) on edit (debounced 300 ms), save,
  recompile and project change → `onDidScan`; the scan warnings go to the
  Problems panel (`stepMapDiagnostics.ts`, collection `xinsp2.steps`), and
  `host.stale` says whether a scanned file changed since the last compile
  (`StaleTracker`: text hash at `compile_finished`, or an unsaved editor) —
  the panel then shows unknown/stale instead of "not run";
- subscribes `xi.steps` on the `expose` instance while any viewer holds it
  (`acquire` / `release`, owner `vscode.stepMap` + a per-connection session),
  decodes `xi.trace/1` frames (`ui-components/src/step-trace.mjs`) →
  `onDidTrace`; a disconnect keeps the trace and reports `stale`, a reconnect /
  recompile / project switch drops it (`onDidReset`);
- holds the shared view state (`sel`, `focus`, `playhead`) that the panel writes
  and CodeLens/decorations read (`setView`, `onDidChangeView`), and forwards
  editor-side selections to the panel (`requestSelect`, `onDidRequestSelect`).

The panel (`stepMapPanel.ts`) and the editor side (`stepMapDecorations.ts`) are
registered from `host.start()`, so their work packages never edit
`extension.ts`. The webview message protocol is contract §4.

### The step map panel (`stepMapPanel.ts`, P2b)

`xInsp2: Open Step Map` (`xinsp2.openStepMap`) opens one webview beside the
editor (view type `xinsp2.stepMap`; a serializer restores it after a window
reload). It is the template (`docs/roadmap/step-map-ui/template.html`) without
the code pane: VS Code's editor is the code view.

| Piece | File | What it does |
|---|---|---|
| Host side | `src/stepMapPanel.ts` | creates the panel, holds `host.acquire('panel')` while open, forwards host events as `init` / `scan` / `trace` / `conn` / `reset` / `select` / `layout` messages, and turns `focus` / `select` / `playhead` into `host.setView(…, 'panel')`. `reveal` goes to `host.requestReveal` (the editor side reveals and bars the range), `subscribe` to `host.setShowChannels` (expose `xi.show:<path>`; the images that arrive come back as `show`), `openInstance` to `xinsp2.openInstanceUI`. `scan.stale` / `init.stale` = `host.stale` (P2a's `StaleTracker`). Follow NG: `init.followNg` = setting `xinsp2.stepMap.followNg`, a `followNg` message on every change; the toolbar toggle's `followNg` writes the setting back; `host.onDidUserActivity` (keyboard / mouse cursor moves, from `stepMapDecorations.ts`) → `activity`. |
| Layout sidecar | `src/stepMapLayout.ts` | `<script stem>.layout.json` next to the script: read on `init` and on a script change, written on `saveLayout` (re-canonicalised, atomic tmp + rename), and watched; an external change (git checkout, hand edit) is sent as `layout`, the host's own write is ignored. |
| Webview | `media/step-map/shell.mjs` (HTML + CSP), `panel.css`, `panel.mjs` | bundled by `esbuild.mjs` into `out/step-map/panel.js` (run `npm run build`). |
| Model | `ui-components/src/step-model.mjs` | pure, shared with the HMI later: joins trace → scan by site, the sequence, iterations, focus, grids, chips, edges, replay navigation, the clamped time bar, auto layout and the layout formatter. |
| Strings | `ui-components/src/step-i18n.mjs` | every step-map UI string, one table per locale (zh-TW, en); see [UI language](#ui-language-d14) below. |

#### Follow NG

The toolbar's `跟隨 NG` / `Follow NG` toggle (default on, setting
`xinsp2.stepMap.followNg`) makes a failing **live** run (NG, amber, crashed)
move the panel to its failing site: select the node, focus the failing
iteration, show its checks in the details, scroll it into view, and `reveal` it
in the editor. Never on OK runs, never in replay or on a recorded run, and not
for 5 s (`FOLLOW_PAUSE_MS` in `panel.mjs`, deliberately not a setting) after a
pointer press or key in the panel, a CodeLens click, or a keyboard / mouse
cursor move in the script; a `已暫停跟隨` / `Follow paused` pill shows the pause.
Off = spec §5.3's keep-focus behaviour. Rules: spec §5.3; messages: contract §4.

#### UI language (D14)

Every step-map string — the panel (shell + webview), CodeLens and its
tooltips, the Problems-panel scan warnings, the host's messages and the
`<xi-step-map>` / HMI steps card — comes from **one table per locale** in
`ui-components/src/step-i18n.mjs` (`t(lang, key, args)`); no view hard-codes
text. Users' step, scope, check and instance names are arguments and are never
translated.

- **Setting.** `xinsp2.stepMap.language`: `auto` (default) | `zh-TW` | `en`.
  `auto` follows `vscode.env.language`: `zh-*` → zh-TW, anything else → en
  (`resolveLang`). A change applies at once: `StepMapHost.setLang` re-emits the
  Problems warnings, then `onDidChangeLang` makes the panel re-render (host →
  webview `lang` message; the tab title follows) and the CodeLens refresh.
- **Panel.** `init` carries `lang`; `shell.mjs` marks each static string with
  its key (`data-i18n`, `data-i18n-title`, `data-i18n-aria`), so `panel.mjs`
  re-words the shell without reloading; dynamic text goes through `T(key)`.
  The webview answers `init` / `lang` with a `lang` message (what it rendered,
  for the E2E). The connection note is kept as a key and rendered per language.
- **Scan warnings** carry `key` + `args` next to `msg` (`msg` = the host's
  language at scan time), so any view re-renders them (`warningText(w, lang)`).
- **Adding a string:** add the key to both tables (same `{placeholders}`), use
  it through `t` / `T`. `ui-components/test/step-i18n.mjs` fails when a key is
  missing from either locale, when the placeholders differ, when code uses a key
  neither table has, or when Chinese text appears in the UI code itself.
- **Wording.** zh-TW keeps the designer's mockup wording; en is short, sentence
  case, VS Code style. English labels are longer than Chinese ones: the replay
  bar's hint was shortened (`{n} steps · press → to replay`) so it does not
  truncate at 720 px; check `step_map_shots.mjs --lang=en` (narrow widths) after
  adding a label.

Behaviour worth knowing when you change it:

- **Not run vs unknown.** A scanned step with no trace entry shows `本次未執行`
  (en: `Not run`) only when the trace is complete. A crashed, truncated or
  `summary` trace makes it `未知` (`Unknown`); a stale scan makes it `掃描過期`
  (`Outdated`) (decision D7).
- **Status is never colour alone.** Each status has a per-theme fill and ink
  token in `panel.css` (dark, light, high contrast), a glyph (✓ ✗ ! • ○ – ? ≈)
  and a word; NG and error cells and bars are hatched. Text inks are checked
  at ≥ 4.5:1 by the screenshot audit (`test/step_map_shots.mjs`).
- **Keys.** ← → replay (Shift = same step, Ctrl = iteration, N / Shift+N = NG,
  Home / End, Space = play, Esc = leave). Alt+arrows move the focused node
  (Shift = 32 px). Tab walks the toolbar, then every node in code order;
  Enter selects. `+` / `-` zoom, `0` fits.
- **Big runs.** Iteration grids cap at 6 rows × 12 cells (24 compact), with
  `+N`; toolbar and frame chips show first / last / focus ±1 / NG with a picker
  for the rest; the time bar collapses whole iterations (innermost first, never
  the playhead's) until it fits the panel width.
- **Replay holds live traces.** A trace that arrives during replay is kept
  (`新的執行結果 #N`) and shown when you leave replay. A cursor move never moves
  the playhead; a CodeLens click does.
- **No markers.** A script with no `XI_STEP` shows its `xi::use` instances as
  plain nodes (decision D9), from `instanceOverview(scan)` in `stepMapLens.ts`
  (the node badges use `useBadges(scan)` from the same file). Click a node to
  open the instance's webUI (`openInstance`); Alt+click jumps to its `xi::use`.
- **Images.** The panel asks for the `xi.show:<path>` channels at the focus
  (`subscribe`); the host forwards them to expose (debounced 120 ms, owner
  `vscode.stepMap`). A `show` message is drawn only when its `runUid` matches the
  trace on screen and its `site` is the node's site.
- **Live traces are `full`.** A live viewer always gets the whole trace; the
  script's `.level` only shapes the product path.

### Editor side (`stepMapDecorations.ts` + `stepMapLens.ts`)

What the editor shows for a script with `XI_STEP` markers (spec §6), on by
default, off with the setting `xinsp2.stepMap.codeLens`. The texts below are
zh-TW; with `xinsp2.stepMap.language` = en the same lenses read
`◉ 0.65 ms · NG (寬度) · slot[1] › part[1]`, `○ Not run`,
`↻ part ×2 (under slot[1]) · NG: 1` and so on (`lens.*` in `step-i18n.mjs`):

| Element | What |
|---|---|
| CodeLens above `XI_STEP` | the instance at focus: `◉ 0.65 ms · OK · slot[1] › part[0]`; `NG（寬度）` names the first failing check; `○ 本次未執行`, `– 此輪無（slot[2] › part[1]）`, `? 未知 · …` (truncated trace / crashed run), `~ 程式已修改 · 重新編譯後更新` (stale scan), `◌ 步驟 · 尚無執行結果` (no trace yet); replay: `▶` on the playhead's instance, `◌ 重播：尚未執行到此` after it |
| CodeLens above `xi::each` | `↻ part ×2（slot[1] 之下）· NG：1` (iterations under the focused parent, NG / 例外 counts) |
| CodeLens click | `xinsp2.stepMap.selectStep(tpl)`: opens the panel if it is closed, sets `view.sel`, sends `select {reveal: true, from: 'codelens'}` |
| Gutter | a status mark per marker line, shape + colour (● ok / ran, ◆ NG, ▲ 例外, ○ not run or not yet in replay, – none, dashed ○ unknown / stale); not-run marker lines dimmed |
| Selected step | whole-line `#4c9dff1f` + 3 px left bar over its static range |
| Replay playhead | whole-line `#ffad3b26` + amber bar; the editor scrolls only when the range is outside the viewport |
| Cursor | while the panel is open, the step whose range holds the cursor line becomes the selection (debounced 100 ms, `select {from: 'cursor'}`); a line outside every range changes nothing |
| Panel `reveal` | `host.requestReveal(file, line, endLine, preserveFocus)` → the editor reveals and bars the range |

The CodeLens is a viewer too: while a scanned script with markers is visible
the editor holds the `xi.steps` subscription (viewer id `editor`), so lenses
update without the panel. Focus = the panel's `view.focus`, else the verdict
step's chain (spec §5.3), reconciled per §5.1; while stale (a scanned file
changed since the last compile) the trace is joined through the compile-time
scan, so steps that ran keep their status (`· ~ 已修改`).

`InstanceCodeLensProvider` (`instanceCodeLens.ts`) renders these through its
lens-source registry (`registerLensSource`), so the instance / param lenses and
the step lenses share one provider. The pure half (`stepMapLens.ts`: texts,
focus, line → step, the D9 `instanceOverview(scan)` node list and
`useBadges(scan)` for the panel) is unit-tested by
`test/step_map_editor.test.mjs`; `test/e2e/step_map_editor.cjs` covers the live
editor and writes `docs/screenshots/step_map/editor_*.png`. The three step-map
E2E launchers (`runStepMap{Panel,Editor,Live}.mjs`) run their suite once per
language (`STEP_MAP_LANG=zh-TW|en` picks one); each run asserts the texts through
`step-i18n.mjs` and flips the setting once to prove the live switch.

**Pipeline Graph → instance overview (D9).** The old Pipeline Graph
(`xinsp2.openPipelineGraph`) and its dataflow capture are gone. A script with no
markers gets the panel's instance overview instead: `instanceOverview(scan)`
lists its `xi::use("…")` instances (first appearance, no wires); with markers
the instances are badges on the owning step nodes (`scan.steps[].uses`).

## Sending diagnostics (squiggles)

The extension owns one `DiagnosticCollection` named `'xinsp2'`. To add
a new source of diagnostics:

```ts
const diags = vscode.languages.createDiagnosticCollection('xinsp2-foo');
context.subscriptions.push(diags);
diags.set(uri, [new vscode.Diagnostic(range, message, severity)]);
```

The compiler diagnostics path is in `extension.ts`'s
`applyDiagnostics(diags, sourceCpp)` — copy that pattern (parses
`{file, line, col, severity, code, message}` from the backend's
`compile_and_load` reply, groups by file, dispatches to the
collection).

---

## Decorating + linking script symbols (`xi::use("…")`)

Two related features share one scanner (`scanUses` + the `USE_RE` regex over
`xi::use("name")`) and the `instanceMap` (name→plugin,
refreshed from each `instances` message):

- **Instance highlighting** — two `TextEditorDecorationType`s colour the instance
  name: known instances (in `instanceMap`) one way, unknown/typo'd names in
  `errorForeground` (catches typos). Refreshed on active-editor / text change and
  on the `instances` message. Decorations are the simplest route for colour you
  control; reach for semantic tokens only if you need theme-grammar integration.
- **Ctrl/⌘+click → webui** — a `DocumentLinkProvider` for `cpp` turns each known
  instance name into a link whose target is a `command:` URI
  (`command:xinsp2.openInstanceUI?<json-args>`). Clicking runs the command;
  `openInstanceUI` resolves the plugin from `instanceMap` when only the instance
  name is passed. `command:` URIs in `DocumentLink`s execute directly (no
  `isTrusted` dance needed, unlike markdown links).

---

## Hooking into project lifecycle events

`extension.ts` keeps `lastProjectFolder` updated on `cmd:open_project` /
`cmd:create_project`. To run code on project change, find that
assignment site and add your hook there (don't poll).

For "run on every save", the existing watcher pattern at
`onDidSaveTextDocument` is what to copy — debounce 250ms is the right
default.

---

## Settings (configurable)

Declare under `"contributes" → "configuration" → "properties"` in
`package.json`. Read at runtime:

```ts
const cfg = vscode.workspace.getConfiguration('xinsp2');
const port = cfg.get<number>('backendPort', 7823);
```

Existing settings: `backendPort`, `backendExe`, `autoStartBackend`,
`backendMode`, `feStatusFile`, `extraPluginDirs`, `remoteUrl`, `authSecret`,
`autoRespawn`, `sdkPath`, `toolboxPath`. Look at how each is read in `extension.ts` for the right
pattern.

---

## Backend ownership: managed vs attach

The extension can either **own** the backend process or **attach** to one
owned by the `xinsp-fe.exe` supervisor (the production frontend — see
[`../internals/fe-be.md`](../internals/fe-be.md)). This is the
`xinsp2.backendMode` setting:

- **`managed`** (default) — the extension spawns the backend and respawns it on
  crash (rate-limited 5/min). The dev inner-loop default.
- **`attach`** — a backend is already running (FE-owned on a line). The
  extension connects read/operator-only: it **never** spawns or respawns, and
  `xinsp2.restartBackend` just reconnects (the FE owns the process). On a
  dropped connection the health status bar shows `$(shield) xInsp2 · down`,
  signalling the FE is recovering (respawning) the backend.
- **`auto`** — `isPortOpen(port)` decides: attach if a backend is
  already listening, else managed.

**FE status channel (`xinsp2.feStatusFile`).** Inferring "backend down" from a
WS disconnect can't tell a transient respawn from a latched
`RespawnLimitExceeded`. Point this setting at the supervisor's `fe-status.json`
(the FE writes it next to its `--be-log`; see
[`../internals/fe-be.md`](../internals/fe-be.md)) and the extension polls
it (1.5s) to drive the health indicator from the FE's **true** state:
- `down (n/max)` — recovering, with the respawn budget (warning background);
- `$(error) xInsp2 · LATCHED` — the FE gave up; the tooltip carries the reason +
  last-crash forensics and the disconnect toast switches from "recovering" to
  "manual restart required" (error background);
- `offline` — cleanly stopped.
The live WS connection stays authoritative while connected; the file only drives
the indicator while disconnected. No file configured → falls back to the
disconnect-inference behavior above.

When adding lifecycle UI (anything that spawns/kills/restarts the backend),
**guard it with `attachMode`** so it can't fight the FE supervisor. The
respawn path (`_spawnAndWatch`) is only wired in managed mode; the status-bar
text and the crash messaging branch on `attachMode` too.

---

## Component status (the status channel)

Each plugin instance and the script can publish a sticky status string
(`xi::status(...)` / `xi::Plugin::status(...)`; see
[`../reference/ws-protocol.md`](../reference/ws-protocol.md) "Status channel"). The extension renders it:
the instance tree shows `<plugin> · <status>` per instance and the live script
status on the script item (`InstanceTreeProvider.setStatuses`; the item's
label follows the project's `script` name).

Wiring (in `extension.ts`): a retained `statusMap` is **re-pulled via
`cmd:status` on every `client.on('open')`** (the delivery guarantee), and the
`status` event updates it live. If you add another status consumer (e.g. a
status-bar element), feed it from the same `statusMap` and `refreshStatuses()`
so it survives reconnects — don't rely on the event alone.

---

## Core state views

`src/coreViews.ts` feeds the instance rows, the **Workflows** view and the
instance settings page. Texts and icons come from the `vscode`-free
`src/coreState.ts`; layers, edits, history and diff from `src/instanceConfig.ts`.

- **Refresh.** `get_health`, `list_workflows` and `open_project_warnings` are
  pulled on connect and on project / script changes. Between pulls the journal
  (`subscribe_events`: `instance_state`, `workflow`, `workflow_state`,
  `lifecycle`, `config`) updates the rows. Only lane counters (queue, drops) have
  no event: they are re-read every 2 s while the Workflows view is visible and a
  lane is active.
- **Settings and history page** (`instanceConfigPanel.ts` +
  `media/instance-config/`, opened by `xinsp2.openInstanceConfig`). The host sends
  plain state, the webview draws it; every confirm is a VS Code modal. `history`
  returns hashes only; a generation's def comes from `get_history_def`. On a backend
  without that command it is read from `<machine_dir>/history/defs/<hash>.json` (hash
  checked) or, when that folder is not reachable, from the `config` records of
  `audit_tail` (defs above 2048 bytes are truncated there and cannot be compared).
- **Open warnings** stay in `open_project_warnings` until the next open. A
  warning the user resolved is hidden here until then.
- **Read-only.** `xinsp2.readOnly` is true while another client holds the control
  seat. Put `&& !xinsp2.readOnly` on every menu entry that changes something;
  `xinsp2.takeControl` gets the seat back.
- **Older backend.** An "unknown command" reply removes only what needs the
  command: `xinsp2.noWorkflows` hides the view, the page drops its history section
  or its machine layer.
- A command called from a tree menu gets the tree *element*, not a name: use
  `instanceNameOf(arg)`.

---

## Run-outcome + compile-lifecycle events

Beyond the `status` channel, the extension consumes the run and compile
lifecycle events from [`../reference/ws-protocol.md`](../reference/ws-protocol.md)
(the `event` message type). The dispatch is the `client.on('json', …)` switch in
`extension.ts`; the outcome parsing/classification is factored into the pure,
`vscode`-free `src/runOutcome.ts` (mirrors the Python SDK's `RunOutcome`, so both
clients classify verdicts identically) and unit-tested in
`test/run_outcome.test.mjs` against the shared `protocol/fixtures/*.json` goldens.

| Event | UX |
|---|---|
| `hello` | Extension↔backend **version-skew** check. The `hello` data carries the backend `version` string and the WS `abi` stamp; `src/versionCompat.ts` (pure, `vscode`-free, unit-tested in `test/version_compat.test.mjs`) classifies it against the extension's declared expectations. **Compatible → silence.** Newer backend / unrecognized version → one output-channel line. Older backend or a differing `abi` stamp → a **warning notification** naming both versions + what to do, plus a persistent warning chip in the status bar while connected. It **never blocks** (pre-1.0, first-party — inform, don't lock out). Chip + one-shot warning clear on disconnect. |
| `run_result` | Rolling ok/ng/na/crashed tally in a status-bar item (`crashed`, `bad I/O` and `dropped` follow when not 0, each with its own count; error colour on a crash or bad I/O, warning colour on ng or a drop); verdict lines in the **xInsp2** output channel (OK lines rate-limited to avoid flooding a fast stream). Reset by **xInsp2: Reset Result Counts** (also a button in the Instances view title, and a click on the item) and on disconnect. |
| `run_error` | Distinct `ERROR` line in the output channel (fires *instead of* `run_finished` when inspect throws). |
| `run_finished` | Debug line with the inspect **compute** time (not cycle latency). |
| `state_dropped` | A **warning notification** — the developer must see that hot-reload dropped their persisted `xi::kv()` store on a kv-schema change (the event's `data` carries `"store":"kv"` plus the old→new schema versions). |
| `compile_started` / `compile_finished` | A spinner status-bar item across the cold-compile quiet window, then a transient ok/failed result. Covers recompiles the extension didn't initiate directly (file-watch save, restore auto-compile), which the local `busy` flag doesn't. |
| `unsaved_changed` | A status-bar item **n unsaved** whose tooltip lists the live values that are not saved (old → new); a click asks and saves them. Values that a restart has lost give one warning notification (`src/unsavedState.ts`). |
| `health_changed` | Live accelerator for the canonical **health/state contract** (`get_health`, schema `xi.health/1`). Refreshes a status-bar **health chip** (`$(pulse) health: <state>`; warning/error background on `degraded`/`fault`; tooltip lists the failing components + reason codes) and fires a **one-time** warning/error notification on *entering* `degraded`/`fault` — not on every event while it stays there. Parsing is the pure, `vscode`-free `src/healthState.ts` (`parseHealth` / `mergeHealthEvent`, unit-tested in `test/health_state.test.mjs`); the snapshot is pulled once on connect via `cmd:get_health` (the delivery guarantee). Feature-detected: an older backend answers `get_health` with an *"unknown command"* rsp, so the chip stays hidden and the extension keeps its prior behaviour (no version-sniffing). |

Unknown event names fall through the switch and are ignored (tolerant reader). To
add another verdict-driven affordance, feed it from the same `VerdictTally` /
`updateVerdictStatus()` rather than re-parsing `run_result`.

---

## Status bar items

Two patterns:
- **Persistent** (always shown) — create at `activate()`, set text /
  tooltip / command, call `.show()`. Hide via `.hide()` when
  irrelevant. See the project status item.
- **Transient toast** — `vscode.window.setStatusBarMessage(text, ms)`.
  Auto-dismisses.

---

## Building + reloading

Bundle: `node esbuild.mjs` from `vscode-extension/`.
Watch mode: `node esbuild.mjs --watch`.

Reload extension under a dev host: in VS Code with the extension
project open, press F5 (Run Extension), edit, save, then **Developer:
Reload Window** in the dev host.

---

## Where to look first

For each task type, the closest existing example to mimic:

| Task | Existing example |
|---|---|
| Add a command | `xinsp2.compile` in `extension.ts` |
| Add a setting | `xinsp2.backendPort` declaration + read |
| Add a tree provider | `workflowTree.ts` |
| Add a webview view | none ships today — follow the VS Code `WebviewViewProvider` API |
| Add a webview panel | `pluginBrowser.ts` / `imageViewerPanel.ts` |
| Plugin UI panel | The medium-template `ui/index.html` + the
  `xinsp2.openInstanceUI` handler in `extension.ts` |
| File watcher → compile | The auto-recompile-on-save block (search
  for `onDidSaveTextDocument`) |
| Status bar item | `verdictStatus` / `compileStatus` in `extension.ts` |
| Crash recovery hook | `intendedRunning` / respawn block in
  `extension.ts` |
