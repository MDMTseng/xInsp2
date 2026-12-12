# Testing

This is the live picture of test surface, organisation, and how to run.
**Update on every test addition.** Replaces the older `TEST_PLAN.md` /
`TEST_REPORT.md` / `TestAudit.md` trio.

> **Note.** The VAR value-tracking, the
> `vars` wire message, the core binary image-preview frame, and the core
> `subscribe`/`unsubscribe` commands have been removed from the backend. Script
> data-out now goes through the shipped `expose` plugin (per-channel subscription
> over `exchange` + one atomic `XEX1` frame per record). Suites that
> exercised the old core paths (e.g. `ws_run_vars`, `ws_preview`, the
> JPEG-preview assertions in `ws_comprehensive`, the preview-header rows in
> `test_protocol`, the *JPEG encode* note below) cover **removed** behavior and
> are legacy — to be retired or rewritten. They are listed below
> as they stand today; treat the old preview/vars/subscribe coverage as legacy.
> (`runSubscribe`, a standalone launcher that exercised ONLY the removed
> `vars`/binary-preview/`subscribe`/`unsubscribe` core paths, has been deleted
> at THE CUT — v12 has no such core commands; per-channel preview now lives in
> the `expose` plugin, covered by `ws_expose_sink`.)

---

## Enforcement — the gate (`tools/gate.py`)

Every gate below is only worth its green if something runs it. **One command
runs the enforced surface, in order, and fails on the first failure:**

```
python tools/gate.py
```

Stages: **docs** (the derive-from-source freeze guards) → **build** (backend
Release + shipped plugins) → **sdk** (compile `sdk/host_mock` + scaffold every
plugin template — easy/medium/expert, incl. their UI panels — with the real
`sdk/scaffold.mjs` and compile the result; needs a bare `node`, no npm) →
**ctest** (the full C++ suite — unit, integration, perf gates,
`script_selfcheck`, and the doc gates again; `contract_live` excluded, see
**live**) → **fixtures** (the protocol golden-fixture round-trip, `pytest
tools/xinsp2_py/tests`) → **live** (`contract/live_conformance.py`, the third
contract leg — live WS bytes vs schemas + the `contract/live-allowlist.json`
ratchet — run under the gate's own python with
`XINSP2_REQUIRE_SCHEMA_GATE=1`, so a missing dep fails instead of skipping) →
**qa** (the `qa/qa_*` sweep) → **fuzz** (the black-box fuzz smoke,
`tests/fuzz/run_smoke.py`).

This is the single source of truth for "what must pass," and CI is a thin
wrapper over it: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
provisions the Windows toolchain (MSVC + OpenCV) and calls `python
tools/gate.py`, so a local green and a CI green mean the same thing and cannot
drift. `--only` / `--skip` select stages; `--list` shows them; `--port` sets the
fuzz WS port (defaults to 7824 so it dodges the VS Code extension on a dev box).

The **qa** stage honors a quarantine
([`qa/qa_known_failing.txt`](../qa/qa_known_failing.txt)) so the gate
is usable on a base that still has pre-existing broken examples: a quarantined
test runs but its failure is a loud, non-fatal `KNOWN-FAIL`, while a quarantined
test that *passes* is fatal (the list can't rot green). `run_qa.py --strict`
ignores it. Mechanism and current contents:
[`docs/ci-gate-known-failures.md`](ci-gate-known-failures.md).

The **fuzz smoke is wired here on purpose and nowhere else.** It was built "to
be wired into CI as a build-breaking net" (`tests/fuzz/README.md`) — this gate
is that wiring. It is deliberately *not* a ctest: it spawns a real backend over
WS and coordinates the single-client port by timing, so it belongs with the
integration sweep, not the deterministic unit ctests. The Node suites
(`vscode-extension/test/*.test.mjs`) are likewise **not** in the gate — they
need `npm install`; run them separately (below).

---

## Where the tests live

```
backend/tests/         ← C++ unit + integration tests (ctest)
vscode-extension/test/
  ├── *.test.mjs        ← Node integration suites (`node --test`)
  ├── run*.mjs          ← E2E launchers (drive a real backend)
  └── e2e/              ← VS Code Extension Host suites (@vscode/test-electron)
ui-components/test/    ← component + WS-shim suites (`cd ui-components && npm test`;
                         list in package.json). e.g. xi-step-map.dom.mjs: XEX1
                         decoder copy == expose webUI's, a real xi.steps frame →
                         rendered statuses, reconnect/stale, click event, HMI card,
                         subscription lifetime (owner per element, session per
                         socket, unsubscribe on removal / client swap)
                         step-trace.mjs: the xi.trace/1 decoder against the shared
                         step-map fixtures (protocol/fixtures/step-map/: nested
                         each, crash, trunc key entries, #n per site, ~k, escaping)
                         + the transport helpers on REAL backend frames
                         (test/fixtures/step-{trace,show}.xex1 from qa_steps:
                         pack tags, show image tags, same-run pairing rule)
                         step-scan.mjs: the static step scanner (contract §3)
                         against every fixture case's scan.json (template-sample =
                         the spec §2.2 table; scan-* = the edge cases: Allman,
                         lexer, each forms, helpers, switch, one-line bodies,
                         macros, multi-file #n, loops/duplicates, #ifdef,
                         namespace, no XI_TRACE_RUN), CRLF = LF, qa_steps, 20k
                         lines in budget. Regenerate scan-* goldens after a
                         reviewed change: UPDATE_SCAN_FIXTURES=1
ui-components/e2e/     ← Playwright, real Chromium + a live Release backend
                         (`npm run e2e`). hmi.spec.mjs: the demo dashboard —
                         verdict/yield/throughput/steps cards, live OK/NG, the
                         Steps map coloured from xi.steps (ok / NG / not run),
                         click → xi-step-select
```

---

## C++ unit tests (master)

Run all: `ctest --test-dir backend/build -C Release`

| Binary | Coverage |
|---|---|
| `test_xi_core` | `xi::async`, `xi::Var`, `xi::Param`, `xi::Instance` registries; `await_all`, `Future<void>`, ASYNC_WRAP |
| `test_record` | yyjson-backed `Record`; path expressions (`a.b[0].c`), image bag, default returns; γ-4 refcount + COW, cross-ABI share/adopt, zero-copy input cache |
| `test_protocol` | `parse_cmd`, `Rsp` / `VarItem` / preview header serialization; fixture parity with TS side |
| `test_image_pool` | 16-shard refcounted pool; concurrent create/release/data; 20 MP allocation |
| `test_image_pool_stress` | high-volume concurrent pool churn; refcount integrity under load |
| `test_sha256` | SHA-256 digest vectors (WS-auth bearer hashing) |
| `test_diagnostics` | cl.exe / link.exe diagnostic parser (error / warning / fatal / note shapes) |
| `test_qa_fault` / `test_qa_race` | FE respawn sliding-window + cap arithmetic; forensics carried on the cap event |
| `test_qa_edge` | FE crash-report parser (`xi_crash_report.hpp`): good / threads[] fallback / no-minidump / corrupt / last-wins, against crafted fixtures; crash-history JSONL builder; FE status renderer (`fe_status`): healthy/latched snapshots, last_event forensics, path escaping |

All exit with `ALL TESTS PASSED`.

**Non-C++ gates in the same ctest run:**
- `doc_coverage` (`tools/check_doc_coverage.py`) — a freeze guard for
  developer-facing docs. Derives the public surface (plugin/script C-ABI exports
  the host resolves, the authoring `XI_*` macros, and the WS commands) from the
  source of truth and **fails** if any item is undocumented in `docs/guides` or
  `docs/reference` (internal residue + `docs/archive` deliberately don't count) and
  not listed in `docs/.doc-coverage-allow` with a reason. This is what stops a new
  export/command/macro from shipping while the guides lag. The **WS-command** half
  parses the exact command set from the `g_cmd_table` dispatch table in
  `service_main.cpp` (one `{"name", handler}` entry per command) and requires each
  to appear in `docs/reference/ws-protocol.md` (or a guide) marked as a command —
  as a heading, a backtick token, or a `cmd:<name>` reference (a bare English word
  in prose is not enough). The extractor **self-checks**: it aborts loudly if it
  can't find the `g_cmd_table` block or extracts fewer than 40 commands, because it
  previously grepped the old `if (name == "...")` god-chain that the dispatch-table
  refactor deleted — so it silently matched **zero** commands and enforced nothing
  until this guard was added. Run standalone: `python tools/check_doc_coverage.py`
  (prints the extracted export/macro/command counts). Skipped only if no Python3 is
  found.
- `retired_terms` (`tools/check_retired_terms.py`) — the mirror of `doc_coverage`.
  Where `doc_coverage` fails if a **live** symbol is undocumented, this fails if a
  **retired** API token appears on a **blessed copy-paste surface** — the place
  readers copy from: `docs/guides`, `docs/reference`, `docs/overview.md`,
  `README.md`, and the generated-project `inspect.cpp` template in the VS Code
  extension. It enforces the tokens it re-verifies as genuinely gone against
  `backend/include/xi` each run — `VAR(` / `EMIT(` (macros removed from the SDK
  headers) and the legacy `xi_inspect_entry(int)` entry (the current entry is the
  `XI_INSPECT_ENTRY(t, frame)` macro). Intentional legacy mentions (the compat
  appendix in `write-a-script.md`, prose that documents the retirement, the
  extension's VAR-chip graph parser) are opted out in `tools/.retired-terms-allow`
  with a reason. This is what would have caught a generated template still teaching
  the removed `VAR`/`EMIT` macros. Run standalone: `python
  tools/check_retired_terms.py`. Skipped only if no Python3 is found.
- `perf_*` — **best-case micro-throughput regression gates** (see *Performance
  baseline* below). Each metric is a best-of/minimum over repeated batches, so it
  catches a same-machine, same-backend slowdown in a hot inner op; it does **not**
  prove p99/tail or end-to-end latency. Each baseline carries an environment
  fingerprint (`xi.perf-baseline/1`): on a different CPU / JPEG backend / build
  type — or against a pre-fingerprint baseline — the gate **skips with a reason**
  rather than reporting a false regression.
- `script_selfcheck` — a compile-only guard that `xi_script_support.hpp` (force-
  included into every inspection script) stays **self-sufficient**. It compiles a
  TU that includes *only* that header; if the header ever needs a symbol it doesn't
  directly `#include` (e.g. relying on a transitive include a refactor later
  severs — as happened once with `xi::InstanceRegistry`), this goes red. The
  backend's own TUs don't catch it (they pull the header in from elsewhere), so
  this is the only automated check of the bare-script compile path.

---

## Node integration suites (`node --test`)

Run all: `cd vscode-extension && node --test test/*.test.mjs`

| Suite | Coverage |
|---|---|
| `protocol.test.mjs` | TS protocol mirror parses C++ fixtures |
| `backend_mode.test.mjs` | `resolveBackendMode` managed/attach/auto decision (FE/BE ownership) |
| `step_map_sources.test.mjs` | Step map host side, P2a (`src/stepMapSources.ts` + `src/stepMapDiagnostics.ts`, `--experimental-strip-types`, `npm run test:stepmap`): the `qa_steps` script + its `#include`d header collected in code order and scanned by site with the shared scanner (`ui-components/src/step-scan.mjs`); lexer edge cases (comments, strings, raw strings, char literals, digit separators, escapes → UTF-8, `u8`, concatenation); include resolution (quoted / `<…>` / `include_dirs`, root-bounded, `#if 0`); stale check (edited / unsaved / added / removed file since the last compile); Problems diagnostics (`xinsp2.steps`, per file, cleared on rescan). The phase-1 panel/model tests were deleted with the rail panel (step-map D12). |
| `step_map_editor.test.mjs` | Step map editor side, pure half (`src/stepMapLens.ts`, `npm run test:stepmap`), on the shared fixtures: CodeLens texts (status, ms, focused iteration, first failing check), default focus = verdict chain, §5.1 reconcile, `xi::each` lens counts, idle / stale / truncated / crashed, replay current + future, line → step, the D9 `instanceOverview` and `useBadges`. |
| `step_map_model.test.mjs` | Step map model (`ui-components/src/step-model.mjs`, P2b) against the shared fixtures (`protocol/fixtures/step-map/`) and the generated cases in `test/helpers/step_map_scenarios.mjs`: join by site, not run per site, unknown on crash / trunc / summary, stale on a stale scan (tpl fallback keeps values), helper + `#include`d header markers, `<async>`, the amber `check_failed_but_ok` verdict, focus reconcile, edges (one loop-back per scope, stubs), the §8.4 replay keys incl. the nested fall-back example, capped grids / chips / time bar on a 52-step × 30-slot run, the layout formatter (sorted keys, integers, raw UTF-8, orphans kept), auto layout (if / else / switch fan out, tall columns wrap) and the D9 instance overview |
| `step_map_panel.test.mjs` | Step map panel (P2b): the webview shell's CSP, the layout sidecar writer (`src/stepMapLayout.ts`: canonical, atomic, no BOM, orphans kept, lenient read), and the webview side of the contract §4 protocol in jsdom with the real esbuild bundle (ready → init, verdict focus + select, arrows → playhead, Esc → null, cursor vs CodeLens select during replay, chip focus, reveal, Alt+arrow → debounced `saveLayout`, live trace held during replay, `show` dropped for another run, reset, subscribe, stale / crash / amber, D9 overview) |
| `ws_client_reconnect.test.mjs` | `WsClient` (`src/wsClient.ts`) against an in-process single-client WS stand-in: an explicit `connect()` racing the reconnect loop converges to ONE connection; a superseding `connect()` fails the old connection's in-flight cmds fast (hard close — also against a half-dead peer that never answers the close frame, each cmd rejected exactly once); superseding an OPEN connection emits `close` synchronously, so consumers see close → open (never open → open) and the old socket's late close stays swallowed; `dispose()` hard-closes too (in-flight cmds reject at once, no `close` after dispose); supersede / `dispose()` clear the pending reconnect timer; a malformed URL (constructor throw) still surfaces as `close`, so the loop keeps retrying until `setUrl()` fixes it; a `503 single-client-busy` reject surfaces as `close` (no wedged CONNECTING socket) |
| `ws_basic.test.mjs` | ping / version / hello / shutdown / unknown |
| `ws_buffer_replay.test.mjs` | replay as plugin composition: the `cache` plugin (instance `buffer` in `buffer_replay_demo`) captures + re-emits records (host no longer owns record/replay) |
| `ws_ordered_sink.test.mjs` | ordered output sink: `"sink": true` plugin (builds `sdk/examples/comm`) receives `use(sink).process()` in frame-arrival order under `dispatch_threads=4`, host-stamped `$seq` strictly increasing |
| `ws_expose_sink.test.mjs` | `expose` plugin: `xi::use("expose").process(rec)` (record tagged with `"$channel"`) → one atomic `XEX1` `emit_binary` frame per subscribed channel + `subscribe`/`unsubscribe`/`get`/`list_channels` exchange commands, content-hash image dedup |
| `ws_run_vars.test.mjs` | *(legacy — removed behavior)* run → vars round-trip with image gid |
| `ws_preview.test.mjs` | *(legacy — removed behavior)* binary preview frame format |
| `ws_trigger.test.mjs` | compile + start continuous mode → multiple runs fire |
| `ws_state.test.mjs` | `xi::state` persists across reload |
| `ws_compile_reload.test.mjs` | compile_and_load + version increment |
| `ws_crash.test.mjs` | null deref / div0 / array overrun → backend survives |
| `ws_plugins.test.mjs` | plugin scan + create_instance |
| `ws_cache_input.test.mjs` | γ-4 v4-4 end-to-end: a real plugin caches its input doc across frames (zero-copy); frame N reads frame N-1's input back |
| `ws_project.test.mjs` | save_project / load_project / open_project |
| `ws_defect.test.mjs` | `defect_detection.cpp` end-to-end |
| `ws_reload_verify.test.mjs` | hot-reload preserves state, params, fresh code |
| `ws_adversarial.test.mjs` | malformed JSON, huge payload, rapid-fire, path injection, double-start |
| `ws_commands.test.mjs` | start/stop, set_param, exchange_instance, etc. |
| `ws_comprehensive.test.mjs` | compile fail, value verification, JPEG preview, project open |
| `ws_fixturing.test.mjs` | test-fixture helpers and backend-lifecycle helpers |
| `ws_io_field.test.mjs` | typed I/O field extraction and NA propagation per-field |
| `ws_io_mutate.test.mjs` | typed I/O mutation: `set_param` + `exchange_instance` wiring |
| `ws_io_stress.test.mjs` | high-volume typed I/O round-trips under concurrency |
| `ws_multi_file_script.test.mjs` | multi-file script headers (`#include`d `.cpp` sources) |
| `ws_na_propagation.test.mjs` | NA backbone: NA input → NA output propagation at plugin boundary |
| `ws_region.test.mjs` | region-typed I/O (ROI, mask, polygon) |
| `ws_types.test.mjs` | nominal type system: named I/O types, type-compatibility checks |
| `ws_types_cv.test.mjs` | OpenCV-typed I/O (cv::Mat wrapper types) |

---

## E2E runners (`vscode-extension/test/run*.mjs`)

Each launcher spawns a real backend, drives WS commands, asserts on disk
and protocol artifacts. Run individually, e.g.:

```
cd vscode-extension && node test/runUserJourney.mjs
```

| Runner | What it proves |
|---|---|
| `runMulticam` | `synced_stereo` gathering plugin emits one record carrying left+right (same `seq`) |
| `runWatchdog` | watchdog kills runaway inspect; backend stays alive |
| `runRemoteAuth` | `--auth` bearer gate, 401 on bad/missing, constant-time compare |
| `runHeadlessRunner` | `xinsp-runner.exe` produces JSON report from a project |
| `runUserJourney` | full 10-step real-user flow (24 screenshots) |
| `runProjectPluginJourney` | in-project plugin create / edit / typo / fix / instance / export (12 screenshots) |
| `runImageViewerJourney` | plugin + interactive image viewer pan/zoom/fit/1:1/tool ops (18 screenshots, scripted via `xinsp2.imageViewer.applyOp`) |
| `runUxStates` | UX state transitions (welcome → project → instance) |
| `runCrashDump` | backend crash → minidump + crash report survive with correct breadcrumbs |

---

## VS Code Extension Host suites

Located at `vscode-extension/test/e2e/`. Launched by the matching
`run*.mjs`. Each suite drives the editor via `vscode.commands.executeCommand`
and asserts on tab state, tree contents, and disk artifacts. Suites
capture screenshots via `Win32 PrintWindow` for human spot-checks.

| Suite | Launcher |
|---|---|
| `index.cjs` | dispatches by `XINSP2_E2E_SUITE` env |
| `user_journey.cjs` | `runUserJourney.mjs` |
| `project_plugin_journey.cjs` | `runProjectPluginJourney.mjs` |
| `image_viewer_journey.cjs` | `runImageViewerJourney.mjs` |
| `full_pipeline.cjs` | `runE2E.mjs` |
| `json_source_ui.cjs` | `runJsonSourceUI.mjs` |
| `ux_states.cjs` | `runUxStates.mjs` |
| `hover_contract.cjs` | `runHoverContract.mjs` |
| `webui_screenshot.cjs` | `runWebuiScreenshot.mjs` |
| `step_map_editor.cjs` | `runStepMapEditor.mjs` |
| `step_map_panel.cjs` | `runStepMapPanel.mjs` |
| `step_map_live.cjs` | `runStepMapLive.mjs` |
| `viewer_run.cjs` | opens the viewer panel and asserts the rendered layout |
| `journey_helpers.cjs` | shared utilities (`editAndSave`, `makeShooter`, etc.) |

`hover_contract.cjs` opens `qa/blob_tracker`, lets the managed
backend connect, and asserts that hovering `xi::use("det")` resolves to the
plugin's copyable Inputs/Outputs/Params contract (read-only — it never
recompiles the plugin, so it can run alongside a backend that already has
`blob_centroid_detector.dll` loaded). **Known gap:** its fixture
`blob_tracker` (and the `blob_centroid_detector` plugin) was deleted in THE CUT
(ABI v12) and `qa/blob_tracker` does not exist, so this test and
`webui_screenshot.cjs` currently have no fixture to open.

`webui_screenshot.cjs` opens the same project, runs `xinsp2.openInstanceUI`
for the `det` instance, asserts the webview panel tab actually opened (via
`vscode.window.tabGroups`), and PrintWindow's the dev-host into
`screenshot/webui_*.png` for a human spot-check. Also read-only.

`step_map_editor.cjs` covers the step map's editor side (P2c) without a
backend: the launcher makes a throwaway workspace with the template sample
(`protocol/fixtures/step-map/template-sample/scenario.cpp` as `inspect.cpp`) and a
`remoteUrl` on a dead port, so nothing is spawned or attached. Through
`__test__.stepMapHost()` it feeds the fixture scan (until the P2a scanner finds
steps) and the fixture traces, and asserts: a CodeLens per `XI_STEP` and
`xi::each` with the spec §6 texts (idle, NG, not run, focus, replay, crash,
stale after an edit); CodeLens click → `select {reveal: true}`; cursor → select
while the panel holds a viewer, and no change on a line outside every range;
the panel `reveal` path. It screenshots six states × Dark Modern / Light Modern /
High Contrast at 1400 px, plus NG and replay at 960 px, into
`docs/screenshots/step_map/editor_<state>_<theme>_<width>.png`
(`STEP_MAP_SHOTS_DIR` overrides, `STEP_MAP_NO_SHOTS=1` skips).

The Pipeline Graph suites (`pipeline_graph.cjs`, `graph_capture.cjs`,
`graph_multi.cjs`, `show_icon.cjs`) were deleted with the Pipeline Graph
(step-map P2c, decision D9).

`step_map_panel.cjs` covers the step map panel host side (P2b) in a real VS
Code on `qa/qa_steps`: `xinsp2.openStepMap` opens one `Step Map` tab, the
webview's `ready` gets `init`, `reveal` scrolls `inspect.cpp` without taking
focus, `saveLayout` writes `inspect.layout.json` canonically (the host's own
write is ignored, an external edit is forwarded as `layout`), `focus` /
`select` / `playhead` land in `host.view`, and closing the panel clears the
playhead. The webview cannot be driven from the extension host, so the panel's
messages are injected through the hidden `xinsp2.stepMap.__test` command; the
webview side is `step_map_panel.test.mjs`. Screenshots in dark, light and high
contrast: `screenshot/step_map_panel_*.png`.

`step_map_live.cjs` is the whole step map against a real Release backend (the
integration test of wave 1): `runStepMapLive.mjs` copies
`test/fixtures/step_map_live` (the template sample as a real script, param `mode`
0 OK · 1 NG · 2 amber · 3 crash, images on 取像 / 定位口袋, a marker in a header)
and `step_map_nomarker` (no `XI_STEP`) to a fresh `%TEMP%\xi_stepmap_live_iso`
(removed afterwards; `STEP_MAP_KEEP_ISO=1` keeps it), compiles, opens the panel
and asserts: a live viewer gets `full` although `.level` is `summary`; NG, amber
(`verdict.warn`) and crash (`publish_diag`) traces reach host + panel; the
panel's `subscribe` reaches expose and step images come back as `show` with
`run_uid` + `site`; stale = `host.stale` (an unsaved edit, cleared by undo); the
D9 overview and `openInstance`; follow NG (spec §5.3): OK, OK, NG moves
`host.view.sel` / `focus` to the failing step, a keyboard cursor move pauses it,
and it resumes after 5 s (`follow_{before,after,paused}_<lang>_<theme>.png`:
zh-TW dark, en light; `STEP_MAP_FOLLOW_COPY=<dir>` copies them). Screenshots (panel + CodeLens + gutter, the whole
window) for ok / ng / replay / amber / crash / stale / overview × dark / light /
high contrast → `docs/screenshots/step_map/live_<state>_<theme>.png`
(`STEP_MAP_SHOTS_DIR` overrides, `STEP_MAP_NO_SHOTS=1` skips). The HMI half:
`HMI_SHOTS_DIR=<dir> npx playwright test e2e/hmi.spec.mjs` in `ui-components/`
writes `live_hmi_{dark,hc}.png` (the HMI is dark-only).

**Step map UI language (D14).** `runStepMapPanel.mjs`, `runStepMapEditor.mjs`,
`runStepMapLive.mjs` and `hmi.spec.mjs` run once per language (zh-TW, then en;
`STEP_MAP_LANG=zh-TW|en` or `HMI_LANG` picks one). Each run sets
`xinsp2.stepMap.language` (the HMI: `?lang=`), asserts the panel, CodeLens and
Problems texts through `ui-components/src/step-i18n.mjs`, and flips the setting
once to prove the live switch. Their dark + light shots are also saved as
`docs/screenshots/step_map/i18n_<state>_<lang>_<theme>.png` (editor:
`i18n_editor-<state>_…`, HMI: `i18n_hmi_<lang>_{dark,hc}.png`); the en runs shoot
dark + light only. `test/step_map_shots.mjs --lang=en` renders the panel states
in English (`p2b_*_en.png`) for an overflow check. `ui-components/test/step-i18n.mjs`
(in `npm test`) fails on a key missing from either locale.

**Step map screenshots** (`test/step_map_shots.mjs`, not an E2E): the real
webview bundle in Chromium (Playwright from `ui-components/node_modules`) with
VS Code theme variables, fed host messages for 22 states (empty, no markers,
D9 overview, scanned, OK, NG, amber, aborted, trunc, stale, disconnected,
helper markers, `<async>`, if/else/switch fan-out, 52 steps × 30 slots,
zoom, route, replay, held trace, keyboard) × dark / light / high contrast, plus
720 px and 1500 px widths for three of them →
`docs/screenshots/step_map/p2b_*.png`. It also audits every status ink on
screen (WCAG ≥ 4.5:1 against the composited background), page overflow and
page errors, and exits 1 on any finding (`p2b_audit.json`).

---

## Performance baseline (1920×1080 RGB)

Numbers from a recent sweep. Drift if you change ops / encoders. These are
**best-case micro-throughput** figures (best-of/minimum timing) — a floor for a
hot op on the reference machine, not a p99/tail or end-to-end latency budget.

The committed perf-gate baselines (`backend/tests/perf_baselines/*.txt`) each
carry an `xi.perf-baseline/1` environment fingerprint (cpu, logical_cores, os,
build_type, opencv, jpeg_backend, xinsp commit). The JPEG metric key is
**backend-aware** (`jpeg_<backend>_q85_1920x1080_us`) because turbojpeg / OpenCV /
IPP / stb differ by 2–5×, so a machine running a different encoder is not a
regression. A run whose fingerprint doesn't match the baseline (different
hardware/backend/build, or an old baseline with no fingerprint) is **skipped
with a reason**, not failed. Re-capture on a machine with
`-DUPDATE_BASELINE=ON` (see `backend/tests/perf_gate.cmake`).

### JPEG encode (q=85)

| backend | per-encode | throughput |
|---|---:|---:|
| stb (no SIMD) | 17.30 ms | 120 MP/s |
| OpenCV imencode | 16.36 ms | 127 MP/s |
| **libjpeg-turbo** | **2.71 ms** | **765 MP/s** |

### Image ops (1920×1080)

| op | C++ only | OpenCV | **IPP** |
|---|---:|---:|---:|
| toGray (RGB→Gray) | 1.89 ms | 0.89 ms | **0.73 ms** |
| threshold | 1.09 ms | 0.59 ms | 0.68 ms |
| gaussian(r=3) | 26.83 ms | **1.16 ms** | 2.73 ms |
| sobel | 5.02 ms | 8.03 ms | 5.26 ms |
| erode(r=1) | 24.66 ms | 0.63 ms | **0.55 ms** |
| dilate(r=1) | 24.64 ms | 0.63 ms | **0.54 ms** |

Dispatch order: **IPP → OpenCV → portable C++** (selected at compile).

### What these numbers do and don't claim

Precise wording so the baselines aren't over-read:

- **Dispatch groups give worker-capacity isolation, not full isolation.** A
  group bounds how many workers a source class can occupy (its lane / `max_parallel`),
  so one source can't starve another of *dispatch slots*. Groups still **share**
  CPU cores, memory bandwidth, the allocator + `ImagePool`, the OpenCV/OpenMP
  thread pools, any shared non-reentrant plugin instance, I/O, and the
  same-process failure domain (a crash in one takes the process down). Treat a
  group as a capacity lane, not a sandbox.
- **Image lifecycle is zero-copy across plugin boundaries, not zero-allocation.**
  Records and images pass **by pointer / refcounted handle** across in-process
  plugin boundaries (no serialize, no pixel copy — see `test_record`,
  `ws_cache_input`), with bounded, refcounted ownership. But `ImagePool::create`
  currently **allocates** a fresh pixel buffer and memsets it (first-touch page
  faults), and `release` frees it — so output allocation is **per-image unless a
  buffer is reused**. The measured cost (`bench_image_pool`) is small enough for
  target rates (its header explains why buffer reuse isn't worth it) — but this is
  *bounded, acceptable* allocation, **not** "zero allocation per frame".
- **The runtime timer / synthetic-source cadence is soft (best-effort), not
  deadline-accurate.** The timer source and `set_timer_fps` path schedule via
  **relative sleeps**, so the effective rate drifts under load and is not a hard
  real-time deadline. Use it as a best-effort cadence source, not a guaranteed
  frame clock.

---

## Known limitations / gaps

- **Plugin / script crashes kill the backend.** Process isolation +
  SHM were removed 2026-05; all plugins and scripts run in-process.
  The replacement safety net is crash diagnosability (minidumps +
  per-thread breadcrumbs + PDB symbolication, see
  `docs/guides/debug.md`). `docs/archive/ipc-shm.md` documents
  the removed mesh for historical reference only.
  The end-to-end crash-storm regressions (`plugin_crash_forensics`: raw-thread
  crash → minidump + `last_phase` breadcrumb; `fe_supervisor`: FE respawn,
  `down` latch at the cap, no orphan) were deleted in THE CUT (ABI v12) and have
  no direct replacement yet. What still covers the net: `backend/tests/test_qa_edge.cpp`
  (ctest `qa_edge` — the FE crash-report parser + **crash-history** JSONL,
  `xi_crash_history.hpp`, incl. negative cases) and `qa/qa_recover/` (a live FE +
  backend that crashes then heals: crash-history records + the FE **status
  channel**, `xi_fe_status.hpp` → `fe-status.json`, returning to `healthy`).
  (Windows-only; skips on non-`nt`.)
- **PLC comms as a plugin** (the `xinsp-comms` gateway + `xi::comms` were removed;
  see `docs/archive/comms-gateway.md`). Line-safe-on-crash is no longer brokered by
  the core or the FE: a comms plugin spawns its **own sidecar process** that holds
  the PLC link, watches the backend process handle, and signals the PLC to go
  line-safe when the backend dies (the `set_safe_state` ABI verb + the FE
  PLC-delivery sink were removed 2026-06).
- **Script external DLL** (`project.json` `include_dirs` + `link_libs`): its
  end-to-end regression (`script_external_dll`) was deleted in THE CUT; no
  current test covers it.
- **Phase G stress + race** (#92; see
  `docs/archive/fe-be-split-test-plan.md` "Phase G"). Beyond the `test_qa_fault` /
  `test_qa_race` units above: `qa/qa_recover/` proves the **recover-and-clear** transition
  (a backend that crashes a few times then heals → FE clears `down` back to
  `healthy`, never hits the cap — the `crash_then_heal` plugin counts crashes in a
  respawn-surviving marker). (The `qa_soak` full-stack FE+BE+gateway soak was
  retired with the comms gateway.)
- **Burst-parallelism safety** — `backend/tests/test_set_def_race.cpp` proves the
  declared-reentrancy model through the real CallScope admission gate: a
  **non-reentrant** instance (cap=1) serializes all entry points, so a `set_def`
  can never race an in-flight `process()` on the same instance (0 torn reads),
  while a **`reentrant: true`** one runs ungated (races — the plugin must guard
  itself). `backend/tests/test_prepare_concurrency.cpp` adds the ABI v7 staging
  contract (`prepare` ungated, `commit` gated). Guards against a regression that
  lets a `set_def` into a non-reentrant instance while `process()` is in flight.
  `qa/qa_reentrancy/` demonstrates the same model end-to-end (`python
  driver.py` → VERDICT: PASS) — a 4-thread pool pokes serial / parallel / capped
  probe instances and asserts max concurrency 1 / ≥2 / 1.
- **Plugin dependency-DLL base-name clash** — the `dll_version_clash` experiment
  (Windows loader's one-module-per-base-name rule) was deleted in THE CUT; the
  rule itself is documented in `docs/guides/write-a-plugin.md`.
- **Per-worker watchdog** — `qa/qa_watchdog/` proves the inspect watchdog
  now fires under `dispatch_threads > 1` (it tracks a deadline slot per worker,
  not one global slot) and that a hard trip (inspect still wedged after the
  grace window — the cooperative soft-cancel phase is retired)
  makes the backend **exit** with `0x5744` for the FE to respawn — rather than
  `TerminateThread` a worker (which would leak the per-instance lock). The N=1
  path + WS contract is covered by `vscode-extension/test/runWatchdog.mjs`.
  Windows-only; skip on non-`nt`.
- **Project working copy** — `qa/qa_working_copy/` proves the
  transactional `<project>/.xinsp_work` scratch (`open_project working_copy:true`
  + `commit_working_copy` / `discard_working_copy`). Drives the full lifecycle on
  an on-disk `kv` instance: seed → edits isolated to the scratch (canonical
  untouched) → **crash** (hard-kill) + restart resumes the scratch (uncommitted
  edits survive) → commit pushes to the canonical project → discard reverts to
  the committed state. `driver_fe.py` adds the FE layer: the supervisor forwards
  `--working-copy`, and a hard-kill of the backend → FE respawn resumes the
  scratch with the uncommitted edit intact. See
  `docs/guides/deploy.md`. Windows-only; skip on non-`nt`.
- **Result ordering** — `qa/qa_pack_order/` proves
  `parallelism.result_order: "arrival"`. The same uneven-timing script runs
  under both modes with `dispatch_threads=4`: **completion** reorders (out-of-order
  `run_id`s on the wire), **arrival** emits in frame-arrival order (zero
  inversions) while compute still runs parallel. Windows-only; skip on non-`nt`.
- **Dispatch groups (per-group lanes)** — Windows-only regressions for the
  `parallelism.groups` model (see `docs/internals/dispatch.md` cheat-sheet):
  `qa_dispatch_groups` (gating + clamp + warnings), `qa_two_group_paths` (two
  sources route to two lanes, zero cross-routing), `qa_group_parallelism` (peak
  running == `max_parallel`, 1/2/4, + arrival ordering), `qa_group_stress` (8
  groups × 4 workers, 20/s burst, near-saturation), `qa_cpu_affinity` (a bound
  group only runs on its core mask), `qa_min_interval` (rate cap 20/s→10/s),
  `qa_runtime_settings` (live `set_timer_fps`/`set_process_priority` + the
  `project.json` `runtime` block applied on open).
- **Per-run Result** — `qa/qa_run_result/` proves the `run_result` event
  (verdict code + message, dropped→`XI_SYS_DROPPED`, reserved-band warning).
- **Step map transport (P1)** — `qa/qa_steps/` is the end-to-end test of the
  Step Map transport against a live backend (contract §2.5/§2.6/§2.9): an
  `xi.trace/1` trace on `xi.steps` (`$seq` = run = `run_id`, `run_uid`, pack tags
  `level`/`run_uid`/`verdict`, Chinese names, a marker in an `#include`d header,
  decoded by `ui-components/src/step-trace.mjs` through node); auto verdict from
  the first failing check (`run_result` -2, full on NG) and a script-written
  verdict; a crashed run's trace through expose `publish_diag` before the next run
  starts, exactly once; the gate word (20 subscribed runs make zero `subscribed`
  re-queries, an unsubscribe exactly one, the next run after a resubscribe is
  traced); level off/summary/full and the OK-run rate limit (NG always sent);
  the product path (every trace reaches `record_save` with nobody watching); and
  step images on `xi.show:<path>` through ui-egress (no egress push = no pixel
  copy without a subscriber; exactly the subscribed step's image, tagged with the
  run's `seq`/`run_uid`/site; evicted from expose on unsubscribe). `XI_STEPS_DUMP_FRAMES=1` re-captures the real
  frames in `ui-components/test/fixtures/step-{trace,show}.xex1`. Unit level:
  ctest `xi_step_transport` (`backend/tests/test_xi_step_transport.cpp`: show-path
  parse/match, the gate with zero exchanges and zero allocations in steady state,
  dead-word re-acquire, fail-open/closed without a gate, `plan_run` levels + rate,
  `format_diag` round-trip without allocation, ns per probe); `expose_pack_test`
  (F) gate word + (G) show-channel retention/eviction; `cap_ui_egress_test` RUN
  TAGS.
- **Step library, unit level (Step Map P0)** — ctest `xi_step`
  (`backend/tests/test_xi_step.cpp`, built `/openmp`) for `xi_step.hpp` and its
  `xi.trace/1` encoder: the **shared fixtures** (every `compile: true` case in
  `protocol/fixtures/step-map/` is compiled in, run with its `input` and compared
  to its `trace.json` after normalization; the template twin reproduces the lead's
  `template-sample` / `trunc` / `crash` traces; `XI_FIXTURE_WRITE=1` rewrites a
  case's own `trace.json`), the design's Test plan 1–8 (flat boundaries + `dt`,
  `step_end`, scoped `xi::step`; not-run branch; nested `xi::each`, `break`,
  empty / owned rvalue range, no phantom iteration; duplicate sites, helper in two
  scopes, `~k`; C++ and SEH exception → `error` + `publish_diag` with zero
  allocations on unwind; auto verdict D4/D13 incl. `check_failed_but_ok`;
  `each_parallel` / `StepScope` / `<async>`, late async writes dropped), spec §17
  boundaries, name escaping, 8 dispatch threads + the 16-arena pool cap, demand
  gating through the P1 transport's gate word (no exchange while `gen` is still;
  a dead word / no word fails open), levels (default `summary` for an OK run) /
  rate limit / product sink, subscribed `xi.show:<path>` image packs to a fake
  `xi.ui.egress` provider (incl. a short SSO channel name), zero allocations
  over 200 steady-state runs, and a microbench printed against the design's Hot
  path cost table. The same fixtures are decoded by `ui-components/test/step-trace.mjs`.
- **local_image_source auto mode** — `qa/qa_local_auto/` proves the reused
  "local" source self-emitting a folder on a timer (auto-update).
- **BE-served dashboard** — `qa/qa_get_dashboard/` proves `cmd:get_dashboard`
  serves `<project>/dashboard[.<name>].json` (missing → found:false; path traversal
  blocked) so the HMI needs only the WS URL.
- **Export bundle (AOT, no toolchain)** — `qa/qa_export_bundle/` exports a
  project via `tools/export_bundle.py`, then runs the bundle backend with `--aot`
  and a **stripped PATH** (no `cl.exe`) and still inspects — proving prebuilt
  plugin/script DLLs load with no compiler on the target.
- **ImagePool throughput** — `backend/tests/bench_image_pool.cpp` (gated as
  `perf_image_pool`): create/release cost; its header records why buffer reuse isn't worth it.
- **Pack-plane per-frame cost** — `backend/tests/bench_pack.cpp` (gated as
  `perf_pack`): absolute ns/op for pack build, free, sealed typed reads and
  move-on-hop. It replaced `bench_record` / `perf_record`, which measured the
  Record in-process handoff and were removed with the Record data plane in THE
  CUT (ABI v12). `backend/tests/bench_hotpath.cpp` (`perf_hotpath`) measures the
  full emit → bus → lane → inspect → ordered-result span.
- **Linux** build path untested (Windows-first WS server, SEH usage,
  `cl.exe` compile driver).
- **Multi-client server** deliberately deferred to S6.

---

## Running the `qa/qa_*` suite

`python tools/run_qa.py [filter]` runs every `qa/qa_*/driver.py`
sequentially, aggregates `VERDICT: PASS|FAIL|SKIP`, and exits non-zero on any
failure (CI-gate usable). `python tools/run_qa.py group` runs only the
folder-name matches; `--list` lists without running; `--timeout=N` caps each.
Tests run one at a time (each spawns its own backend on its own port and some
share project-plugin DLL paths). Windows-first; drivers SKIP on non-`nt`. It is
the **qa** stage of `tools/gate.py`; run it standalone when iterating on one
example, run the gate before merging.

## How to add a new test

1. **C++ unit** → `backend/tests/test_<name>.cpp` + add to
   `backend/CMakeLists.txt` (model after the closest existing entry).
   `add_test(NAME <name> COMMAND test_<name>)` registers it for ctest.
2. **Node integration** → drop a new `*.test.mjs` under
   `vscode-extension/test/`. Use the existing
   `helpers/<helpers files>` for spawning a backend.
3. **E2E** → add a `cjs` under `vscode-extension/test/e2e/`, dispatch
   from `e2e/index.cjs`, write a `runFoo.mjs` launcher. Use
   `journey_helpers.cjs` for screenshot + `editAndSave` patterns.
