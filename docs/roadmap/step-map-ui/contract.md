# Step map — work-package contract

> **Status: frozen for P0 → P3 on `feat/step-map` (2026-12-12).** This page is
> what the parallel work packages code against. The types are also in code:
> [`vscode-extension/src/stepMapContract.ts`](../../../vscode-extension/src/stepMapContract.ts)
> (types only). Golden data: [`fixtures/`](./fixtures/). To change anything here,
> ask the lead; the change lands in this page, the `.ts` file and the fixtures in
> one commit, before the code that depends on it.

Background: [`../step-map-and-hmi.md`](../step-map-and-hmi.md) (design,
[decisions of 2026-12-12](../step-map-and-hmi.md#decisions-2026-12-12)),
[`spec.md`](./spec.md) (panel UI), [`template.html`](./template.html) (reference
implementation).

## Contents

1. [Conventions](#1-conventions)
2. [Trace v1](#2-trace-v1)
3. [Static scan output](#3-static-scan-output)
4. [Webview message protocol](#4-webview-message-protocol)
5. [Layout file](#5-layout-file)
6. [Work packages and file ownership](#6-work-packages-and-file-ownership)
7. [Fixtures](#7-fixtures)

## 1. Conventions

| Term | Form | Example |
|---|---|---|
| concrete path (`p`, `path`) | scope chain with indices + step name | `slot[1]/part[0]/量測` |
| template path (`tpl`) | scope names + step name; the layout key | `slot/part/量測` |
| file | relative to the script folder, `/` separators, never absolute; a file outside the script folder is its basename | `inspect.cpp`, `inc/steps.hpp` |
| line | 1-based; ranges inclusive | |
| time | integer µs | |

- **Steps are flat.** Only `xi::each` / `xi::each_parallel` create a level. A step
  or scope name must not contain `/`, `[` or `]`; the scan warns (`name-chars`)
  and the runtime keeps the name as written (no splitting, no grouping).
- Names are UTF-8 from plain `"…"` literals (scripts compile with `/utf-8`).
  `u8"…"` is `char8_t[]` in C++20 and does not compile in `XI_STEP`.
- **Duplicates get `#k`.**
  - Scan: the k-th marker with the same name in the same scope template, in
    source order, gets `name#k` (k ≥ 2), with a `duplicate-name` warning.
  - Runtime: the k-th execution of the same name inside one scope instance gets
    `name#k` (k ≥ 2). This also covers a helper called twice from one scope.
  - The two agree for straight-line code. When they can differ (a skipped first
    duplicate), a consumer maps a trace entry to a scan step by
    `(scope tpl, base name, f, l)`; otherwise by `tpl`.
- **`<async>`.** A marker, show or check on a worker thread with no installed
  scope (outside `xi::each_parallel` / `xi::StepScope`) goes under the reserved
  scope `<async>`: `p = "<async>/name"`. A show or check before the first step
  goes to the step `<root>`.
- **`notRun` is not in the trace.** Consumers compute it: scan step templates
  that have no instance in the trace. (A function-local static registers only
  on first execution, so the library cannot know unexecuted markers.)

## 2. Trace v1

One JSON object per run, the `"trace"` string entry of the expose pack on channel
`xi.steps` (`$seq` = `xi::run_id()`). Built by `backend/include/xi/xi_step.hpp`.
This schema replaces the unreleased phase-1 `v:1` (per-site, deduplicated, no
time, `x:1`).

| Field | Type | Meaning |
|---|---|---|
| `v` | `1` | schema version |
| `run` | int | `xi::run_id()` |
| `file` | string | the entry script (file of `XI_TRACE_RUN`) |
| `steps[]` | `{p, f, l, t0, dt, s, w?}` | **one entry per execution**, in append order; consumers sort by `t0` (stable) to get the sequence |
| `steps[].f` / `.l` | string / int | marker file and line (jump target, stale-scan check) |
| `steps[].t0` / `.dt` | int µs | start since the guard was constructed / duration |
| `steps[].s` | `ok｜ng｜ran｜error` | see below |
| `steps[].w` | int | worker lane inside `xi::each_parallel` (optional, P3) |
| `checks[]` | `{p, n, v, op, lim?, ok, code, unit?}` | `op` ∈ `le ge lt gt eq in_range is_true`; `lim` is `[lo, hi]` for `in_range`, absent for `is_true`; `code` defaults to 1 |
| `vals[]` | `{p, k, v}` | scalar shows (number, string, bool, small number array) |
| `shows[]` | `{p, k, t, w?, h?}` | index of non-scalar shows, `t` ∈ `image｜geom`; the payload travels on `xi.show:<p>` only while subscribed |
| `params[]` | `{id, p, v}` | first read per step **template** per run (`p` is a tpl) |
| `verdict` | `{code, msg, src}` or `null` | the final verdict; `src` ∈ `check｜script｜auto`; `null` on a crashed run |
| `trunc` | `1` | the arena filled; later entries were dropped, earlier kept |
| `crashed` | `1` | the run threw; this trace was published at once via expose `publish_diag` |

**Step status.**

| `s` | When |
|---|---|
| `error` | an exception left the step (unwinding passed through it) |
| `ng` | a check in this step failed, or the script wrote an NG `xi::result` while the step was open |
| `ok` | the step has checks and all passed |
| `ran` | executed, no checks, no NG |

Merge precedence (iteration verdicts, heat strips): `error > ng > ok > ran`
(`> notrun` in the UI).

**Verdict (auto_verdict, default on, worst-wins).** At guard exit:

| Script's own `xi::result` (read via the `xi::detail` result observer) | Failing check | Written | `src` | Log |
|---|---|---|---|---|
| none | none | `xi::ok(1, "OK")` | `auto` | — |
| none | first failing, execution order | `xi::ng(code, msg)` | `check` | — |
| OK | none | nothing (script's OK stays) | `script` | — |
| OK | yes | `xi::ng(code, msg)` | `check` | WARN: conflict |
| NG | none | nothing (script's NG stays) | `script` | WARN: conflict |
| NG | yes | nothing (script's NG stays) | `script` | — |

`msg` of a check verdict: `<p>#<n> <v> <failed rule>`, the rule as in the
template's `ruleText(op, lim, false)`: `> 0.22`, `∉ [5.80, 6.20]`, `≠ 2`.
`XI_TRACE_RUN({.auto_verdict = false})` writes nothing; `verdict` then reports
the script's result (`src: "script"`) or `null`. A crashed run writes no verdict
(the host records `XI_SYS_CRASHED`).

**Runtime state.** The guard owns a preallocated arena; a `thread_local` pointer
holds the current arena + scope. `xi::each_parallel` / `xi::StepScope` set it on
workers, which append with an atomic index. No allocation on the steady-state
path; no subscriber → no trace build and no pixel copy.

**Transport and expose.** Unchanged from phase 1 and kept: `subscribed` (with a
generation `gen`) gates the build; subscriptions are ref-counted per `owner` with
a `session` id; a crashed run's trace goes out through `publish_diag`, because
the host drops a crashed run's staged pushes. The design doc records these as a
deviation from "one expose addition".

### Example: nested `xi::each` (excerpt of `fixtures/trace.sample.json`)

```jsonc
{
  "v": 1, "run": 1042, "file": "inspect.cpp",
  "steps": [
    { "p": "取像",                    "f": "inspect.cpp", "l": 10, "t0": 0,     "dt": 380,  "s": "ran" },
    { "p": "slot[0]/定位口袋",        "f": "inspect.cpp", "l": 20, "t0": 395,   "dt": 2100, "s": "ran" },
    { "p": "slot[0]/找零件",          "f": "inspect.cpp", "l": 24, "t0": 2510,  "dt": 1380, "s": "ran" },
    { "p": "slot[0]/part[0]/量測",    "f": "inspect.cpp", "l": 29, "t0": 3905,  "dt": 600,  "s": "ran" },
    { "p": "slot[0]/part[0]/判定零件", "f": "inspect.cpp", "l": 33, "t0": 4520,  "dt": 40,   "s": "ok" },
    // … 15 more …
    { "p": "回報",                    "f": "inspect.cpp", "l": 41, "t0": 14770, "dt": 180,  "s": "ran" }
  ],
  "checks": [
    { "p": "slot[1]/part[1]/判定零件", "n": "寬度", "v": 6.31, "op": "in_range",
      "lim": [5.8, 6.2], "ok": false, "code": 2 }
  ],
  "vals":   [ { "p": "slot[0]/定位口袋", "k": "score", "v": 0.94 } ],
  "shows":  [ { "p": "取像", "k": "img", "t": "image", "w": 1280, "h": 960 } ],
  "params": [ { "id": "part.w_min", "p": "slot/part/判定零件", "v": 5.8 } ],
  "verdict": { "code": -2, "msg": "slot[1]/part[1]/判定零件#寬度 6.31 ∉ [5.80, 6.20]", "src": "check" }
}
```

`補光重拍` has no entry: it is not-run (scan − trace).

### Example: an exception (`fixtures/trace.error.json`)

```json
{
  "v": 1, "run": 1043, "file": "inspect.cpp", "crashed": 1,
  "steps": [
    { "p": "取像", "f": "inspect.cpp", "l": 10, "t0": 0, "dt": 380, "s": "ran" },
    { "p": "slot[0]/定位口袋", "f": "inspect.cpp", "l": 20, "t0": 395, "dt": 2100, "s": "ran" },
    { "p": "slot[0]/找零件", "f": "inspect.cpp", "l": 24, "t0": 2510, "dt": 1380, "s": "ran" },
    { "p": "slot[0]/part[0]/量測", "f": "inspect.cpp", "l": 29, "t0": 3905, "dt": 212, "s": "error" }
  ],
  "checks": [], "vals": [], "shows": [], "params": [],
  "verdict": null
}
```

The phase-1 `x:1` (per step and top level) is gone: the step is `s:"error"`, the
run is `crashed:1`.

### Example: truncated (`fixtures/trace.trunc.json`)

```json
{
  "v": 1, "run": 1044, "file": "inspect.cpp", "trunc": 1,
  "steps": [ { "p": "取像", "f": "inspect.cpp", "l": 10, "t0": 0, "dt": 380, "s": "ran" } ],
  "checks": [], "vals": [], "shows": [], "params": [],
  "verdict": { "code": 1, "msg": "OK", "src": "auto" }
}
```

The verdict is still computed from every check, including those whose entries were
dropped.

## 3. Static scan output

Produced on the host by P2a from `inspect.cpp` plus its `#include` closure
(phase-1 `collectStepSources`: quoted, `<…>` via `include_dirs`, bounded by the
project root), after `maskSource` (comments and strings blanked). Types:
`ScanModel` in `stepMapContract.ts`.

```ts
interface ScanModel {
  v: 1; file: string; files: string[];
  steps:  { name; tpl; scope: string | null; file; line; endLine; uses: string[]; branch: boolean; ord: number }[];
  scopes: { name; tpl; parent: string | null; file; line; endLine; parallel: boolean }[];
  items:  { step: string /* tpl or "<root>" */; kind: 'check' | 'show'; name; code?: number; file; line }[];
  params: { key; file; line }[];
  uses:   { instance; step: string | null; file; line }[];
  warnings: { code: ScanWarningCode; file; line; msg }[];
}
```

- `line`/`endLine` of a step follow [spec §2.2](./spec.md#22-static-line-range-the-rule);
  of a scope, the `xi::each(` line to its block's closing `}`.
- Steps and scopes in code order (entry file first, then includes in first-seen
  order); `ord` is the index in `steps`.
- `uses`: `xi::use("…")` instances inside the step's range, unique, first-appearance
  order. These replace the Pipeline Graph (badges on nodes).
- `branch`: the marker sits in a nested C++ block of its scope (auto layout only).
- A marker in an `#include`d header that is called from several scopes is
  scanned once, in the scope where its text sits; runtime paths may differ (the
  trace's `f`/`l` still map it).
- Warning codes: `name-not-literal`, `name-chars`, `duplicate-name`,
  `duplicate-scope`, `check-no-code`, `no-trace-run`, `item-before-step`,
  `each-no-brace`, `unsupported-syntax` (raw strings, digit separators, markers from
  other macros), `unbalanced-braces`. They go to the Problems panel
  (`xinsp2.steps` collection) and to the panel toolbar count.

**Expected result for the template's sample** (`fixtures/inspect.cpp` →
`fixtures/scan.expected.json`; P2a's test must match these fields exactly, extra
fields allowed):

| tpl | scope | line–endLine | branch | uses |
|---|---|---|---|---|
| `取像` | — | 10–12 | no | |
| `補光重拍` | — | 15–16 | yes | |
| `slot/定位口袋` | `slot` | 20–22 | no | |
| `slot/找零件` | `slot` | 24–26 | no | |
| `slot/part/量測` | `slot/part` | 29–31 | no | |
| `slot/part/判定零件` | `slot/part` | 33–34 | no | |
| `slot/數量檢查` | `slot` | 37–38 | no | |
| `回報` | — | 41–42 | no | `comm` |

| scope tpl | parent | line–endLine |
|---|---|---|
| `slot` | — | 19–39 |
| `slot/part` | `slot` | 28–35 |

No warnings. (The why-column for each range is in spec §2.2.)

## 4. Webview message protocol

Spec §11, plus the additions marked **+** (host robustness kept from phase 1, and
editor sync for CodeLens/decorations). Types: `HostToPanel`, `PanelToHost`.

Host → panel:

| `type` | Payload | When |
|---|---|---|
| `init` | `{file, scan, trace?, layout?, conn}` | after `ready` |
| `scan` | `{file, scan}` | document changed (debounced 300 ms) or saved |
| `trace` | `{trace, origin: "live"｜"recorded", label?}` | new run (coalesced to ≤ 10 Hz), recorded run opened |
| `layout` | `{layout}` | sidecar changed outside the panel |
| `cursor` | `{file, line}` | editor cursor moved (debounced 100 ms) |
| `show` | `{path, key, w, h, image, overlays}` | subscribed image arrived; `image` is a data URL |
| **+** `select` | `{tpl, reveal}` | CodeLens click: select the node, scroll it into view |
| **+** `conn` | `{conn: "idle"｜"live"｜"nosink"｜"stale", note?}` | connection state; `stale` keeps the map, dimmed |
| **+** `reset` | `{why}` | recompile, project switch, backend respawn: drop trace state |

Panel → host:

| `type` | Payload | Host action |
|---|---|---|
| `ready` | `{file}` | send `init` |
| `reveal` | `{file, line, endLine, preserveFocus}` | reveal + decorate the range |
| `saveLayout` | `{file, text}` | write the sidecar (text already formatted, §5) |
| `subscribe` | `{channels: ["xi.show:<path>", …]}` | replace this panel's expose subscriptions (owner-keyed), debounced 120 ms |
| `openRecorded` | `{}` | recorded-run picker |
| `rerun` | `{traceRun}` | re-run the stored frame |
| **+** `view` | `{sel, focus, replay: {path, tpl} ｜ null}` | throttled 10 Hz; drives CodeLens text, the selection decoration and the replay decoration |

`file` in every message uses the file convention (§1); the host resolves it.
The `xi.steps` subscription itself is the host's (owner `vscode-stepmap`), not the
panel's.

## 5. Layout file

`<script stem>.layout.json` next to the script (`inspect.layout.json`). Types:
`LayoutV1`.

```json
{
  "nodes": {
    "slot/定位口袋": { "x": 276, "y": 96 },
    "取像": { "x": 24, "y": 64 }
  },
  "notes": [ { "text": "…", "w": 200, "x": 24, "y": 610 } ],
  "v": 1
}
```

- Keys sorted at every level (code-unit order, as `Object.keys(...).sort()`),
  integers only (round on write), 2-space indent, UTF-8 without BOM, raw
  characters (no `\u` escapes), trailing newline.
- `nodes` keyed by `tpl`, including `#k` suffixes. Frames are never stored.
- A key with no scanned step is an **orphan**: kept in the file until
  re-attached or discarded in the panel.
- A step with no key: placed below its code-order predecessor (+150 px), dotted
  until moved, written on the next save.
- Written 500 ms after the last drag; the host ignores the change event it caused.
- Missing file → auto layout (spec §9.3); the file is created on the first drag.

## 6. Work packages and file ownership

One owner per file. A package that must touch a file it does not own asks the
owner (or the lead). Each package updates the docs for what it changes in the same
commit.

| WP | Scope | Owns (create / edit) | Must not touch |
|---|---|---|---|
| **P0** header | arena + `thread_local` state, `t0/dt`, scope stack, `xi::each`/`each_index`, `step_end`, `xi::step(name, fn)`, `#k`, `check`/`show` (index only), `XI_TRACE_RUN(opts)` + `XI_STEP_RUN` alias (one release), auto verdict (§2), `ran/error`, `<async>`, `each_parallel`/`StepScope` | `backend/include/xi/xi_step.hpp`; `backend/include/xi/xi_result.hpp` (observer table only); `backend/tests/test_xi_step.cpp` + its CMake lines; `docs/guides/write-a-script.md` § Step markers; design doc § Script API, Semantics, Verdict, Async, Trace schema, Hot path cost | anything under `vscode-extension/`, `ui-components/` |
| **P1** transport | trace v1 on `xi.steps`, `xi.show:<path>` packs (gated), `run_result` carries the verdict, crashed-run path, E2E | `toolbox/expose/**` (only if needed); `qa/qa_steps/**` (becomes the P1 E2E); `hmi/demo/inspect.cpp`; the golden frames `ui-components/test/fixtures/xi_steps_frame.bin` + `vscode-extension/test/fixtures/xi_steps_frame.bin`; in `ui-components/src/step-map.mjs` **only** `parseTraceJson` / `parseStepTrace` / `traceFromFrame` / `threwStep` + the minimal `StepModel.apply`/`nodes` compat so the phase-1 views stay green on the new trace | the panel, the new model file |
| **P2a** scan | §3: tokenizer/brace matching after `maskSource`, §2.2 ranges, scopes, items, params, uses, `#k`, warnings, Problems diagnostics | new `vscode-extension/src/stepMapScan.ts` (moves `maskSource`, `scanIncludes`, `collectStepSources`, … out of `stepMap.ts`; `stepMap.ts` keeps re-exports until P2b deletes it); new `vscode-extension/src/stepMapDiagnostics.ts`; new `vscode-extension/test/step_map_scan.test.mjs` | `extension.ts` (P2c wires the diagnostics) |
| **P2b** panel + layout | webview from `template.html` minus the code pane, §4 protocol, §5 layout read/write + orphans, the shared model (template § 3), host panel wiring (keep phase-1 robustness: owner subscribe, unsubscribe on close, stale on disconnect, reset on recompile/project switch, serializer) | new `vscode-extension/media/step-map/` (panel `html`/`js`/`css`); new `vscode-extension/src/stepMapPanel.ts` (moves the Step Map host block out of `extension.ts`, which keeps one `registerStepMap(...)` call); new `vscode-extension/src/stepMapLayout.ts`; new `ui-components/src/step-model.mjs` (+ `.d.mts`, pure, shared with the HMI later); `vscode-extension/src/stepMap.ts` (non-scan part; delete when done); `vscode-extension/test/step_map.test.mjs`; `vscode-extension/test/e2e/step_map.cjs`; `docs/guides/extend-the-ui.md` § Step Map | header, scan internals, CodeLens |
| **P2c** editor | CodeLens in `InstanceCodeLensProvider` (spec §6), decorations (selected, replay), cursor → `cursor` message, Problems wiring, **remove Pipeline Graph** (`xinsp2.openPipelineGraph`, `extractPipelineNodes`, `renderPipelineGraphHtml`, `captureGraphEdges`, their `__test__` API entries and `package.json` contributions; `scanUses`/`USE_RE` stay if still used by the instance hover) | `vscode-extension/src/instanceCodeLens.ts`; new `vscode-extension/src/stepMapEditor.ts`; `extension.ts` **except** the Step Map block P2b moves; `vscode-extension/package.json`; docs for the removed Pipeline Graph | webview files, scan internals |
| **P3** route + replay | spec §7/§8, recorded traces (`toolbox/record_*`) | after P2b merges: the P2b webview files and `ui-components/src/step-model.mjs` (edges, sequence nav) pass to P3 | — |
| **P0′** (lead) | this contract | `docs/roadmap/step-map-ui/contract.md`, `vscode-extension/src/stepMapContract.ts`, `docs/roadmap/step-map-ui/fixtures/**` | — |

Merge order into `feat/step-map`: P0 → P1 → P2a → P2c → P2b → P3 (the
integrator rebases where needed). P2a/P2b/P2c develop against the fixtures, not
against a live P0.

Shared docs (`docs/roadmap/step-map-and-hmi.md`, `spec.md`, `docs/testing.md`):
each package edits only the sections about its own work; `docs/testing.md` rows
belong to whoever adds the test.

## 7. Fixtures

| File | What | Used by |
|---|---|---|
| `fixtures/inspect.cpp` | the template's sample script | P2a scan test |
| `fixtures/scan.expected.json` | template `scanSource` output on it | P2a (exact on listed fields) |
| `fixtures/trace.sample.json` | 21 executions, `slot` × `part`, NG -2 | P2b/P2c/P3 |
| `fixtures/trace.error.json` | crashed run, `s:"error"` | P2b (crash banner), P1 |
| `fixtures/trace.trunc.json` | `trunc:1` | P2b |
| `fixtures/inspect.layout.json` | the template's default layout, written per §5 | P2b |
| `fixtures/gen-fixtures.mjs` | regenerates the first four from `template.html` | — |
