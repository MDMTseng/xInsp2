# Step map + HMI binding — design

> **Status: in progress on `feat/step-map` (P0 → P3).** Written 2026-12-11 from the
> NodeUXLab UX study as a proposal; a phase-1 slice (flat `XI_STEP` + status nodes +
> click-to-code, see [Phase 1 as built](#phase-1-as-built--review-follow-ups-and-phase-2-backlog))
> was merged in from `exp/step-map-p1`. The 2026-12-12 handoff supersedes the old
> "phase 1 = status only" limit; the full plan P0 → P3 is now the work. Decisions
> taken on 2026-12-12 are in [Decisions (2026-12-12)](#decisions-2026-12-12); where
> they differ from the text below, the decisions win. The interfaces the parallel
> work packages code against (trace v1 JSON, static-scan types, webview protocol,
> layout file, file ownership) are fixed in
> [`step-map-ui/contract.md`](./step-map-ui/contract.md).
>
> Checked against xInsp2 `master` at `cad2572` (2026-07-31). Every API name prefixed
> `XI_STEP` / `xi::step*` / `xi::each` / `xi::show` / `xi::check` is **new and
> proposed**; everything else (`xi::ScriptPackBuilder`, `xi::use("expose").push`,
> `xi::ok/ng/result`, `xi::Param`, `xi::run_id`, `xi::async`, `dashboard.json`) is
> existing API, cited as it is today.
>
> Mockups of every option discussed (A–H) are in
> [`step-map-mockups/`](./step-map-mockups/README.md) (screenshots + static HTML; open
> `index.html` in a browser): board **G** (code map) and board **H** (HMI). See
> [Appendix B](#appendix-b--ux-options-studied).
>
> The code map panel has a detailed UI spec and a runnable single-file template in
> [`step-map-ui/`](./step-map-ui/spec.md) (nested `slot` × `part` sample, route line,
> replay with nested navigation).

## Summary

Keep the script the single source of truth (locked decision: *no graph-authoring
editor*). Add **one marker** to the script language and derive three views from it:

1. **`XI_STEP("name")`** marks a region of `inspect.cpp`. `xi::each("slot", rois)`
   marks a loop scope. `xi::show` / `xi::check` attach values, images and pass/fail
   checks to the current step.
2. **Code map** (VS Code panel): every step is a node on a free 2D canvas. Nodes are
   **not wired**; they show status, ms, values, thumbnails from the last run. Click a
   node → jump to code; move the cursor → the node lights up. An optional hidden
   **route line** shows execution order, and a **scrubber** replays the run step by
   step. Positions live in a sidecar `inspect.layout.json`.
3. **HMI**: `dashboard.json` cards bind to **step paths** (`slot[*]/判定:瑕疵2`)
   instead of hand-named expose channels. NG reasons, per-slot statistics, the flow
   page and the role-gated parameter page all come from the same trace.

v1 needs **no core change**: a script-side header, the existing `expose` plugin, the
existing `xi::result` verdict, and extension/HMI work. Two optional core additions
(RunContext step slot, `run_result.details`) are listed as later phases.

## Why

### The gap today

- The script is opaque while it runs. The viewer shows expose channels; the pipeline
  graph (`extractPipelineNodes`, a regex over `xi::use("…")`) shows which instances
  exist, not *what ran where, with what values, and how long it took*.
- The production HMI lost per-run values/images when `VAR` was removed. Today only
  the verdict / yield / throughput / groups cards work; everything else needs a
  hand-named `"$channel"` pack and the plugin's own webUI
  ([`production-hmi.md`](./production-hmi.md), [`../../hmi/README.md`](../../hmi/README.md)).
- There is no shared address between "a block of code", "a number on the operator
  screen", "an NG reason in MES" and "a tunable parameter".

### Evidence from a real VisionMaster project

A real VisionMaster export (4 procedures, B5S part, 3 machine copies) was analyzed
from 10 angles ([Appendix A](#appendix-a--visionmaster-export-findings)). The short
version:

- Of 37 script modules only ~12 are image algorithms (~8 distinct). The rest are
  JSON report packing (8), config parsing (7), plumbing (7), one-liners (3).
- ~72% of the 1,964 wires decompose composite values (an image = 4 wires, a pose =
  10, an ROI = 5) or route graphics. The node graph was mostly busywork.
- Loop "groups" are mostly not loops (9 of 12 are just containers). Results come
  back as parallel arrays matched by index; NULLs silently fall out.
- mm/px, OK/NG encodings and report formats are hard-coded per script and drift
  between copies. Five real bugs were found by reading the graph.

What the engineer actually lacked was **structure you can see**, **a config layer**
and **a reporting contract**, not a dataflow editor. A code-first framework already
removes the decomposition and plumbing; this design adds the visibility.

## Decisions (proposed)

| # | Decision | Why |
|---|---|---|
| D1 | **Markers, not blocks.** `XI_STEP("name")` starts a step; it ends at the next step marker in the same scope or when the scope ends. | `{ }` blocks trap variables; markers add one line and change no C++ semantics. |
| D2 | **Steps are flat within a scope.** C++ blocks (`if`, helper `{}`) do not nest steps. Only `xi::each` creates a child scope. Names must not contain `/ [ ]`. | Simple, predictable paths; a skipped `if` branch is just a step that did not run. |
| D3 | **The step name is the ID.** Path = scope chain + name, e.g. `slot[1]/分割 ONNX`. Names are UTF-8 literals. | Stable across edits; readable in HMI, MES and logs. |
| D4 | **Layout in a sidecar** (`inspect.layout.json`), keyed by template path (`slot/分割 ONNX`, no index). | Code stays clean; delete the file and nodes fall back to code order. |
| D5 | **Static scan + runtime trace.** The extension finds steps and line ranges by scanning source; values, timing and status come from the last run. | Nodes exist before the first run; not-run branches still show. |
| D6 | **Code map is read-only for structure.** Dragging moves nodes; it never edits code. | Honors "no graph-authoring editor". |
| D7 | **HMI binds step paths.** `dashboard.json` stays the split-pane tree (kiosk: no overlap). Only the flow page reuses the free layout, read-only. | One address space for engineer view, operator view and reports. |
| D8 | **No core change in v1.** Header + expose + `xi::result` + extension + HMI. (expose got three additions, not one: see Decisions (2026-12-12).) | Ships without touching the host; core additions wait until v1 shows they are needed (P5). |

## Decisions (2026-12-12)

Taken by CT and the lead when work started on `feat/step-map`, then amended the
same day by the lead's plan decisions D1–D12 after a six-lens review of the plan
(rows marked **D…**). They win over any older text on this page or in
[`step-map-ui/spec.md`](./step-map-ui/spec.md). The interfaces that follow from
them are frozen in [`step-map-ui/contract.md`](./step-map-ui/contract.md).

| # | Decision |
|---|---|
| Q1 | `xi_step.hpp` stays in `backend/include/xi/`. |
| Q2 | Steps are flat; only `xi::each` nests. The phase-1 `"a/b"` name grouping is removed. |
| **D1** | **The site (file + line) is the identity**; trace and scan join by site, paths are display/binding names. `#n` is assigned per site in source order (never per execution); a repeat execution within one iteration is occurrence `~k`. Names may not contain `/ [ ] # : ~ \|` (scan warns, runtime escapes). A check is addressed `step:check`. |
| Q3 / **D4** | `auto_verdict` is on by default and writes **only if the script made zero verdict writes** in the run (every write counted through the `xi::detail` observer, workers included): first failing check → NG, else OK. If the script wrote anything, auto never writes; a mismatch is logged. The verdict records the step open at the deciding write. [Contract §2.4](./step-map-ui/contract.md#24-verdict-d4). |
| Plan | The handoff supersedes the old "phase 1 = status only" limit: P0 → P3 is the work. The Pipeline Graph is removed and replaced by the P2 panel. |
| **D9** | Pipeline Graph fallback: a script with no markers shows its `xi::use` instances as plain nodes; dataflow edges are dropped; the `graph_capture`/`graph_snapshot` core commands are deleted (P2c, separate commit). |
| **D10** | Deferred for the first release: `each_parallel` time-bar lanes, geometry overlays, §14 perf targets beyond a measured budget, orphan re-attach UI and sticky notes, P4 HMI. Recorded replay waits for the D3 product path. |
| **D12** | The phase-1 rail panel, `openStepMap`/`stepMapEditor` and the extension's phase-1 trace consumers are deleted (P0′). `<xi-step-map>` stays as the seed of the P4 `flow` card. |
| Guard | `XI_TRACE_RUN(opts)`; `XI_STEP_RUN` stays as an alias for one release. |
| Trace / **D2** | `xi.trace/1` (field `"schema"`, distinct from phase-1 `"v":1`): per execution with `t0`/`dt`, compact (site/scope/file tables + index-encoded entries), status `error` instead of `x:1`, `crashed`, `trunc` that never drops key entries (first failing check, error steps, verdict step, iteration verdicts), header fields for P4 (`ts`, `run_uid`, `ref`, `phash`, iteration labels). **No `params[]`** in v1. |
| **D3** | A trace exists with nobody watching: `.level` off/summary/full (default summary, full on NG/error), a producer-side rate limit for OK runs, and a product-path push (`.product_sink`) for `record_save` and the HMI NG log. Replay shows values only in v1. |
| notRun | Not in the trace. The frontend computes it per site (scan − trace), and suppresses it when the trace is truncated, the run crashed, or the scan is stale. (Load-time registration cannot work: a function-local static initializes on first execution.) |
| `<async>` | A marker, show or check on a worker without an installed scope goes to the `<async>` scope. |
| State / **D5** | Per-run state lives in an arena from a DLL-global pool (claimed atomically, capped); a `thread_local` pointer holds the current arena + scope (not a `run_id`-keyed table); appends check a run-generation stamp. expose gating re-queries only on a generation change (the expose gate word, [contract §2.9](./step-map-ui/contract.md#29-transport-interface-p1--p0)); `xi.show` gating uses interned site ids, exact paths only (`[*]` deferred to P4, D13). Iterations open in `operator*`; `xi::each` owns rvalue ranges. No allocation and no auto verdict on unwind. |
| **D6** | `xi.show` images reuse the ui-egress path, carry `run_uid` + `seq`, and expose evicts a show channel's retained frame on unsubscribe. |
| **D7** | One scanner module (`ui-components/src/step-scan.mjs`) for the host, the webview and the export lint; `xi::each` only as `for (… : xi::each(…)) {`; `#if 0` ignored; shared JSON fixtures for the C++ ctest and the node tests (`protocol/fixtures/step-map/`). |
| **D8** | The webview ↔ host protocol is frozen (incl. `focus`/`select`/`playhead` from the panel, `select` from the host); the extension side lives in `stepMapHost.ts`, so the work packages do not all edit `extension.ts`. |
| **D11** | UX acceptance additions: per-theme status tokens (≥ 4.5:1), never colour only, fit + zoom, capped grids, a virtualized time bar, branch fan-out in auto layout, keyboard (arrows = replay, Alt+arrows = move node, Tab reaches every node), extra §15 cases. |
| expose | Kept from phase 1: `subscribed` + generation `gen`, owner ref-counted subscriptions, and `publish_diag`. **Deviation** from "one expose addition" (D8 / Channels): ref-counting because several viewers (map, HMI) subscribe the same channels and one closing must not cut the other; `publish_diag` because the host drops a crashed run's staged pushes, so without it a crashed run's partial trace never arrives. |
| Literals | `XI_STEP("…")` takes a plain UTF-8 literal (`/utf-8`); `u8"…"` is `char8_t` in C++20 and does not compile. |
| Tests | P0 unit tests + microbench in `backend/tests/test_xi_step.cpp` (ctest `xi_step`); `qa/qa_steps/` becomes the P1 end-to-end test. |

## Concepts

| Term | Meaning |
|---|---|
| **Step** | A marked code region. Has a name, a file, a line range, a scope. |
| **Scope** | The run root, or one iteration of an `xi::each`. Scopes nest. |
| **Path** | `scope/…/step`, concrete (`slot[1]/判定`) or template (`slot/判定`, `slot[*]/判定`). |
| **Item** | Something attached to a step, addressed `step:name`: a check (`slot[1]/判定:瑕疵2`) or a show (`slot[1]/分割 ONNX:mask`); the binding key (`check` / `show` / `val`) says which. `#` is only the duplicate-site suffix. |
| **Trace** | Per-run record: steps entered (t0, dt, status), checks, shows index, param reads. |
| **Layout** | Node positions, frame positions and sticky notes for the code map. |

## Script API (proposed)

```cpp
#include <xi/xi_step.hpp>

xi::Param<double> d1Max{"slot.d1_max", 0.20, {0.15, 0.25}};
xi::Param<double> d2Max{"slot.d2_max", 0.22, {0.15, 0.25}};

// slotRois, locate, segment, classRatio, black_like: the script's own data and helpers.
XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();                       // first line: owns the run's trace + verdict
  auto f = t.pack();

  XI_STEP("取像");
  auto sl = f.image_blob("SL");
  auto dl = f.image_blob("DL");
  xi::show("SL", sl);  xi::show("DL", dl);

  if (!dl) {
    XI_STEP("DL 缺幀補黑");            // a step that may not run
    dl = black_like(sl);
  }

  for (auto& slot : xi::each("slot", slotRois)) {   // scope: slot[0], slot[1], …
    XI_STEP("定位口袋");
    auto pocket = locate("pocket", sl, slot);
    xi::show("pocket", pocket.frame);   // geometry → overlay in the viewer/HMI

    XI_STEP("定位零件 SL");
    auto partSL = locate("part", sl, pocket);
    XI_STEP("定位零件 DL");
    auto partDL = locate("part", dl, pocket);

    XI_STEP("分割 ONNX");
    auto seg = segment("topSeg", dl, partDL);
    xi::show("mask", seg.color);

    XI_STEP("類別面積");
    auto ratio = classRatio(seg.label);
    xi::show("ratio", ratio);

    XI_STEP("判定");
    xi::check("有零件", partSL && partDL,          {.code = 3});
    xi::check("瑕疵1",  ratio[1], xi::le(d1Max),   {.code = 1});
    xi::check("瑕疵2",  ratio[2], xi::le(d2Max),   {.code = 2});
  }

  XI_STEP("回報");
  xi::use("comm").push(xi::step_summary("slot"));   // per-slot verdicts as a pack (not built yet)
}
```

P0 status (`feat/step-map-p0`): everything above is built in
[`backend/include/xi/xi_step.hpp`](../../backend/include/xi/xi_step.hpp) except
`xi::step_summary` and geometry shows (D10); user guide:
[`write-a-script.md` § Step markers](../guides/write-a-script.md#step-markers-xi_step).

### Reference

| API | Semantics |
|---|---|
| `XI_TRACE_RUN(opts?)` | RAII guard, first statement of the entry. Claims a per-run arena; at scope exit closes the open step, writes the verdict (if `auto_verdict` and the script wrote none, [contract §2.4](./step-map-ui/contract.md#24-verdict-d4)) and sends the trace. Options: `.auto_verdict` (true), `.level` (`xi::trace::summary`), `.full_on_fail` (true), `.ok_max_hz` (10), `.product_sink`, `.max_steps` (0 = 2048). `XI_STEP_RUN()` is an alias for one release. |
| `XI_STEP("name")` | Expands to a function-local `static constexpr` site `{"" "name", __FILE__, __LINE__}` plus a call that marks it. A **plain** `"…"` UTF-8 literal (scripts compile `/std:c++20 /utf-8`; a `u8"…"` literal is `char8_t` in C++20 and does not fit — the `"" name` concatenation rejects it at compile time). Closes the current step of the current scope, opens a new one. The literal is required (the static scan reads it). |
| `xi::step_end()` | Optional explicit close (time after it is attributed to the scope, not a step). |
| `auto v = xi::step("name", [&]{ … return x; })` | Scoped form for a step that returns a value or must end exactly. Same path rules. |
| `xi::each("name", range)` | Range adaptor. `begin()` closes the parent scope's open step; the iterator's `operator*` opens iteration *i* (no phantom iteration past the end), `operator++` closes it (its open step). The adaptor's destructor closes the last iteration (covers `break` and exceptions, which mark the open step `error`). Yields elements by reference; an rvalue range is owned. `xi::each_index()` gives *i*; `xi::iter_label("A1")` labels the iteration. |
| `xi::each_parallel("name", range, fn)` | Like `xi::parallel_for`, but each task runs with its iteration scope installed (see [Async](#async-and-workers)). |
| `xi::show("key", value)` | Attaches to the current step. Types: number, bool, string (≤ 63 bytes), small number array (≤ 8), `xi::Image` (an index entry; pixels only for a subscribed `xi.show:<path>`). Geometry (pose/frame, box, polyline, points) is deferred (D10). Cheap when nobody watches (see [Cost](#hot-path-cost)). |
| `xi::check("name", value, rule?, opts?)` | Records value, limit, pass. `rule`: `xi::le/ge/lt/gt/eq/in_range/is_true`; a bare bool needs no rule. `opts`: `{.code = n, .unit = "mm"}`. Returns the pass bool. |
| `xi::step_summary("scope")` | Pack with one row per iteration: verdict, first failing check, values of checks. For comm/MES. **Not built in P0.** |
| `xi::step_context()` / `xi::StepScope s(ctx)` | Capture the current scope and install it on another thread (manual async). |

### Semantics details

- **Boundaries.** A step covers from its marker to the next marker *executed* in the
  same scope, `xi::step_end()`, or the scope end. C++ blocks do not matter at run
  time. Entering a nested `xi::each` also closes the parent scope's open step, so a
  step's time does not include the inner loop. The static line range (navigation,
  decorations) additionally stops at C++ block boundaries: exact rule in
  [`step-map-ui/spec.md` §2.2](./step-map-ui/spec.md#22-static-line-range-the-rule).
- **Not-run steps.** A step whose site did not execute this run is not in the
  trace; consumers compute not-run per site (scan − trace) and dim the node, except
  when the trace is truncated, the run crashed or the scan is stale (then the node
  shows unknown / stale).
- **Duplicates.** Two markers with the same name in one scope: the static scan warns
  and the consumer numbers the *sites* in source order (`name#2`). Layout keys use
  the same suffix. The trace and the scan join by site (file + line), not by name.
- **Repeats.** A site that executes again inside one iteration (a retry loop, a
  helper called twice from the same scope) has occurrence `~2`, `~3`… in its path.
- **Helper functions.** A marker inside a helper called from two scopes gets two
  paths (the caller's scope differs) and one site.
- **Exceptions.** On unwind, the open step is marked `error`, and `XI_TRACE_RUN`
  still sends a partial trace (`crashed:1`) from its destructor through expose
  `publish_diag` (a crashed run's staged pushes are dropped by the host).
  SEH-translated crashes end as `XI_SYS_CRASHED` in `run_result` as today. The
  partial trace is best effort.
- **Hot reload.** Paths are names, not line numbers, so layout and HMI bindings
  survive edits. The trace carries `file:line` per step so the extension can detect
  a stale scan and rescan.

### Verdict mapping (auto_verdict)

At flush (decisions Q3 + D4; exact table in
[contract §2.4](./step-map-ui/contract.md#24-verdict-d4)):

- The guard counts every verdict write the script made in the run (`xi::ok/ng/result`,
  worker threads included) through the `xi::detail` result observer.
- **Zero script writes:** the first failing check in execution order →
  `xi::ng(code, "<path>:<check> <value> <failed rule>")`, e.g.
  `xi::ng(2, "slot[1]/判定:瑕疵2 0.31 > 0.22")` → `run_result` code `-2`; no failing
  check → `xi::ok(1, "OK")`.
- **Any script write:** the guard writes nothing (not even OK). A mismatch with the
  checks is logged as a WARN.
- The trace's verdict records the step that was open at the deciding write, so an
  explicit NG still selects a node.
- `.code` is the stable NG sub-class that PLC/MES see. A check without `.code`
  gets `1` and a static-scan warning ("NG code not declared").
- `XI_TRACE_RUN({.auto_verdict = false})` turns the automatic write off.

### Async and workers

The host already propagates one `RunContext` onto `xi::async` / `xi::parallel_for`
/ `xi::spawn_worker` workers, so `xi::run_id()` is correct on any thread
([`../../backend/include/xi/xi_async.hpp`](../../backend/include/xi/xi_async.hpp)).
The step library keeps its per-run state in an arena the `XI_TRACE_RUN` guard
claims from a DLL-global pool; a `thread_local` pointer names the current arena + scope (one TLS read on
the hot path, trivially destructible for hot reload). On workers it needs the
**current scope**, which the RunContext does not carry:

- **v1 (no core change):** `xi::each_parallel` creates the tasks itself and installs
  each iteration's scope. For ad-hoc `xi::async`, capture with `xi::step_context()`
  and install with `xi::StepScope`; workers append to the arena with an atomic
  index. Markers, shows or checks on a worker that has no scope go to the
  `<async>` scope and the static scan flags them.
- **Phase 5 (core):** add one opaque "user slot" pointer to `RunContext` that
  `RunCtxScope` already copies. The step library stores its scope there and every
  `xi::async` inherits it automatically.

## Data out

### Channels (over the existing `expose` plugin)

- **Trace channel** `xi.steps`: one pack per run, built with `xi::ScriptPackBuilder`,
  `"$channel" = "xi.steps"`, `"$seq" = xi::run_id()`, and a compact JSON `trace`
  string ([schema below](#trace-schema)). Small: well under 2 KB for 50 steps × 3
  iterations.
- **Show channels** `xi.show:<concrete path>` (e.g. `xi.show:slot[1]/分割 ONNX`): one
  pack per executed step that has shows, holding that step's shows (images +
  values). Consumers subscribe to the concrete paths they display (the code map: the
  focused iteration; HMI: the bound ones).
- **Subscription-gated building.** Building a pack copies image pixels, so the
  library must know whether anyone listens *before* building. Needed from `expose`:
  a cheap `subscribed` query (exchange command returning the subscribed channel set
  + a generation counter). Phase 1 also added owner ref-counted subscriptions and
  `publish_diag`; both are kept, as a recorded deviation from "one addition" (see
  [Decisions (2026-12-12)](#decisions-2026-12-12)).
- **Gate word (D5).** expose answers `{"command":"gate"}` once with the address
  of a never-freed `xi::ExposeGateWord {magic, dead, gen}`
  ([`xi_expose_gate.hpp`](../../backend/include/xi/xi_expose_gate.hpp)); `gen`
  bumps after every change of the subscribed set, and a destroyed instance sets
  `dead` and bumps `gen`. `xi_step.hpp` reads it through the P1 transport
  (`xi::step_tx::Gate`, [`xi_step_transport.hpp`](../../backend/include/xi/xi_step_transport.hpp)):
  one acquire load per run, and `{"command":"subscribed","prefix":"xi."}` only when
  `gen` moved. No gate word: `xi.steps` fails open, show channels fail closed.
  Show images go through ui-egress, tagged with the run's `seq` + `run_uid` + step
  site; expose evicts a show channel's frame on unsubscribe. The script-side calls
  are [contract §2.9](./step-map-ui/contract.md#29-transport-interface-p1--p0).
- **Levels.** A live viewer (subscribed to `xi.steps`: the panel or the CodeLens)
  always gets a `full` trace. `.level` (default `summary`, `full` on NG / error)
  applies to the product path (`.product_sink`) — production with nobody
  watching. `.level = off` is truly off: nothing is sent, NG and crashes included.
- **Known v1 gap — crashed runs on the product path.** A crashed run's trace goes
  out only through expose `publish_diag` (live). The host drops the run's staged
  pushes, so `record_save` / the HMI NG log never receive a crashed run's trace.
  Accepted for v1 (lead ruling, 2026-12-12); also in
  [known issues](./known-issues.md).

### Trace schema

`xi.trace/1`, frozen in [contract §2](./step-map-ui/contract.md#2-trace-xitrace1)
(decision D2): compact tables (files, scopes, executed step sites, check sites,
iterations with their verdicts) plus index-encoded entries, one step entry per
execution with `t0`/`dt` in µs, header fields `run_uid`, `ts`, `ref`, `phash`,
`trunc` that never drops key entries, and `crashed`. No `params[]` and no `notRun`
(the frontend computes not-run per site). Examples (nested `xi::each`, a crash, a
truncated run) are the shared fixtures in
[`protocol/fixtures/step-map/`](../../protocol/fixtures/step-map/).

### Hot path cost

Budget, to be measured with [`hotpath-perf.md`](./hotpath-perf.md) style
microbenchmarks:

| Operation | Target | Measured (P0, ctest `xi_step`, Release, best of 200) |
|---|---|---|
| `XI_STEP` (close + open, steady_clock read, arena append) | < 100 ns | 31–46 ns (same with `xi.steps` subscribed) |
| `xi::check` | < 150 ns | 22–31 ns |
| `xi::show` scalar | < 100 ns | 17–19 ns |
| `xi::show` image, not subscribed | < 50 ns (index entry only, no copy) | 13–20 ns, 0 pixel copies |
| Trace flush, no subscriber | build skipped; verdict only | whole run with 3 markers 0.3–0.4 µs, 0 allocations |
| Trace flush, subscribed | < 50 µs for 150 step entries | 25–39 µs (150 steps + 50 checks + 100 vals, 7.1 KB, `full`) |

Per-run storage is an arena from a DLL-global pool of 16, allocated on first use
and reused; no allocation on the steady-state path (asserted with an allocation
counter over 200 runs, and over a crashed run's unwind). The steady_clock read is
about 15–19 ns of the marker cost. Ranges are the best of 200 repetitions over
several test runs on the dev machine (load varies).

## Static scan (extension)

- Tokenize `inspect.cpp` and project sources that `gatherScriptTexts()` already
  returns, skipping comments. Then find:
  - `XI_STEP("…")`, `xi::step("…"`, `xi::each("…"`, `xi::each_parallel("…"`;
  - `xi::show("…"`, `xi::check("…"` and the `.code = n` that follows;
  - `xi::use("…")` (the existing `USE_RE`).
- Scope regions: an `xi::each` scope is the `for` statement's brace block (brace
  matching on the token stream).
- Step line range: [`step-map-ui/spec.md` §2.2](./step-map-ui/spec.md#22-static-line-range-the-rule)
  (stops at C++ block boundaries).
- One scanner module, `ui-components/src/step-scan.mjs` (D7), for the host, the
  webview and the export lint. Output (all files of the script): `ScanModel` in
  [contract §3](./step-map-ui/contract.md#3-static-scan-output): `steps`, `scopes`,
  `items`, `uses`, `warnings`.
- `xi::use("x")` calls inside a step's range become **badges on that step's node**.
  That keeps everything the old pipeline graph showed (instances and their
  plugins), now placed where it is used.
- Warnings in the Problems panel:
  - non-literal step name;
  - a reserved character (`/ [ ] # : ~ |`) in a step, scope or check name;
  - a marker inside a non-`each` loop (repeats get `~k`);
  - `xi::each` in any form other than `for (… : xi::each(…)) {`;
  - duplicate name in a scope (→ `#2`);
  - `xi::check` without `.code`;
  - step markers without `XI_TRACE_RUN`;
  - shows or checks before the first step (attributed to `<root>`).

## Layout sidecar

`inspect.layout.json` next to the script, written by the code map, sorted keys,
integers only (diff-friendly):

```json
{
  "v": 1,
  "nodes": {
    "取像": { "x": 14, "y": 60 },
    "DL 缺幀補黑": { "x": 14, "y": 232 },
    "slot/定位口袋": { "x": 206, "y": 84 },
    "slot/判定": { "x": 558, "y": 250 },
    "回報": { "x": 558, "y": 466 }
  },
  "notes": [ { "x": 206, "y": 466, "w": 300, "text": "SL / DL 兩路平行。" } ]
}
```

- Scope frames are not stored: a frame is the bounding box of its members (+ padding),
  so dragging a frame moves its members.
- New steps get a position after their code-order predecessor.
- Orphans (a key with no step after a rename) are listed in the panel with
  "re-attach to…" suggestions (same scope, nearest line, most similar name).

## Code map panel (VS Code webview)

Replaces the current Pipeline Graph panel (`xinsp2.openPipelineGraph`). Mockup:
board **G**. Detailed UI spec (nesting, focus, route rules, replay keys, message
protocol, acceptance checklist) and a runnable template:
[`step-map-ui/`](./step-map-ui/spec.md). This section is the summary.

**Layout:** the editor stays VS Code's own editor; the panel opens beside it with the
canvas on top, image viewer and details below.

**Nodes** (one per step template):

- name, status dot (ok / ng / ran / not run / error), ms for the focused iteration;
- 1–3 key values (first shows/checks), a thumbnail from a subscribed image show;
- an iteration strip (one square per iteration, colored by verdict);
- instance badges from `xi::use` in the step.

**Scope frames:** `xi::each` scopes are dashed frames around their member nodes, with
iteration chips (`0 1 2`, NG in red) and per-iteration ms. Nested `xi::each` gives
nested frames.

**Focus path:** a single focus (e.g. `slot[1]`, or `slot[1] › part[0]` when nested)
drives the values on every node, the image overlays and the details panel.

**Navigation, both ways:**

- click a node → `revealRange` on its line range and highlight it;
- move the editor cursor → the node owning that line lights up;
- CodeLens above each marker: `◉ 2.3 ms · OK · slot 1`, clicking it selects the
  node. Extend the existing `InstanceCodeLensProvider`.
- The viewer legend lists each overlay with the step that drew it (`口袋框 ← 定位口袋`);
  clicking it selects that step.

**Details panel:** path, ms, the step's shows and checks with values for the focus,
and the params read in this step (from the trace) with their source layer
(default / product / machine). Engineers can edit inline.

**Layout tools:** drag nodes, drag a frame (moves members), sticky notes, "reset
to code order".

**Route line (hidden by default).** A toggle (and on hover of a frame label) overlays
the execution order without making it a wire:

- a thin line through node centers in the order the last run executed them, with an
  arrow at each segment's middle and the order number on each node;
- a dashed loop-back arc per `xi::each` (`next slot ×3`);
- a dashed stub to not-run steps from the step before them (`if (!dl)`);
- drawn above the nodes, pointer-events off, nodes dimmed slightly while it shows.

**Scrubber (run replay).** A slider under the canvas over the run's flattened step
sequence. For the example: `取像`, 6 steps × 3 slots, `回報` = 20 positions.

- A Gantt strip above the slider: one segment per position, width ∝ ms, colored by
  status, iteration boundaries labeled.
- Dragging highlights the current node (ring), dims steps not reached yet, and shows
  the route line up to here.
- It also sets the focus to that position's iteration, highlights the code range,
  and shows the image and overlays as of that step.
- ▶ plays at a fixed interval; ←/→ step one position; Esc leaves replay.
- Clicking a Gantt segment jumps there.
- Works on the live run and on recorded runs (below).

**Recorded runs:** load the `xi.steps` trace kept by the record/replay plugins
(`toolbox/record_save`, `toolbox/record_replay`) or by the HMI's NG log, and replay
it the same way. Re-running the stored frame with current params uses the existing
replay path.

## HMI integration

Mockup: board **H**. Builds on [`production-hmi.md`](./production-hmi.md); the
split-pane tree, Run/Compose modes and card web-component contract stay.

### Binding schema (additions to a card's `bind`)

```jsonc
{ "card": { "type": "image",
            "bind": { "show": "取像:DL" },
            "overlays": [ { "show": "slot[*]/定位口袋:pocket" },
                          { "show": "slot[*]/分割 ONNX:mask" },
                          { "check": "slot[*]/判定", "style": "verdict-box" } ] } }

{ "card": { "type": "step-value", "bind": { "check": "slot[*]/判定:瑕疵2" } } }
{ "card": { "type": "step-value", "bind": { "val": "slot[*]/類別面積:ratio", "index": 2 } } }
{ "card": { "type": "pareto",     "bind": { "result": true }, "config": { "window": "shift" } } }
{ "card": { "type": "scope-rate", "bind": { "scope": "slot", "check": "slot[*]/判定" } } }
{ "card": { "type": "ng-log",     "bind": { "result": true } } }
{ "card": { "type": "flow",       "bind": { "layout": "inspect.layout.json" } } }
{ "card": { "type": "params",     "config": { "roles": true } } }
```

`[*]` = every iteration; `[1]` = a fixed one. The HMI subscribes to `xi.steps`
(always, small) and to the `xi.show:*` channels for bound shows only.

### New cards

| Card | Source | Shows |
|---|---|---|
| `step-value` | trace `checks` / `vals` | per-iteration values, limit, pass color; rebindable in Compose via a picker listing every path with its live value (images greyed out: they belong on image cards) |
| `pareto` | `run_result` code + message | NG count by check name over a window; system fails (`≤ -990000`) in their own bar; click → `ng-log` filtered |
| `scope-rate` | trace `checks` per iteration | NG count/rate per iteration index (slot 0/1/2). Finds fixture/position problems. |
| `ng-log` | `run_result` + stored trace/frames | list of NG runs (time, run, slot, reason, value/limit); detail shows that run's step values; "replay" (technician+), "open in code map" (engineer) |
| `flow` | static scan + layout + trace | the code map, read-only, no code links for operators |
| `params` | trace `params` + param metadata | params grouped by the step that reads them; role-gated edit; pending → apply to machine layer; audit list |

The existing `verdict`, `yield`, `throughput`, `groups` cards are unchanged.
`yield` excludes system fails (as [`run-result.md`](./run-result.md) recommends).

### Compose and roles

- Roles: **operator** (view, operator-level params), **technician** (+ exposure and
  thresholds, replay), **engineer** (+ Compose, code links, every param).
- Only engineers enter Compose. Authentication is out of scope for v1 (open
  question).
- **Lint at export:** `tools/export_bundle.py` resolves every `dashboard.json` binding
  against the static scan of the bundled script. An unknown path fails the export,
  so a renamed step cannot ship as a blank card.

## Parameters and recipe layers

- **Metadata.** Extend `xi::Param` with an optional meta block, backward compatible:
  `xi::Param<double> d2Max{"slot.d2_max", 0.22, {0.15, 0.25}, {.label = "瑕疵2 上限",
  .unit = "", .step = 0.01, .role = xi::role::operator_}};`. The fallback is the same
  fields in `project.json` per param key, if touching the core `Param` header is
  unwanted.
- **Where it is used.** (Not in v1: needs a core `Param::get` hook, D2; the trace
  carries only `phash`.) `Param::get()` would record `(key, current step template)` once per
  run into the trace. The HMI and code map show params next to the steps that read
  them, so nobody has to remember where `slot.d2_max` matters.
- **Layers.** default (code) → product → machine (station) → run override, the
  instrument × product model of
  [`config-bundles-and-orchestration.md`](./config-bundles-and-orchestration.md).
  HMI edits write the **machine** layer through the same prepare/commit path, and
  take effect on the next run.
- **Audit.** `audit.jsonl` in the project: time, role (+ user if available), key,
  old → new, layer, reason. Shown in the HMI params page and the code map details.

## Phase 1 as built — review follow-ups and phase-2 backlog

> History of the phase-1 slice (`exp/step-map-p1`, merged into `feat/step-map`).
> Names and rules here are as built then (`XI_STEP_RUN`, per-site trace, `x:1`,
> last-write-wins NG colouring); the [2026-12-12 decisions](#decisions-2026-12-12)
> replace them for P0 → P3.

An independent review of the phase-1 slice (2026-12-12) found 1 HIGH, 6 MEDIUM
and 10 LOW issues.

**Fixed on the branch:**
- **Stale panel state.** The panel no longer keeps old state after a backend
  restart, a project switch or a recompile. It drops all state on those events,
  the latest arrival wins with no run-id watermark, and the crash banner can be
  dismissed and says which run it is from.
- **NG attribution.** It now follows the host's last-write-wins verdict,
  including the reserved band.
- **Parallel code.** Markers and verdicts in parallel code are never attributed:
  `xi::in_parallel_region()` covers the `parallel_for` depth on the calling
  thread plus `omp_in_parallel()`. Worker verdicts are correlated by run context.
- **Marker cost.** The marker is O(1) and allocation-free on every path: a
  per-site slot, a per-run stamp, and a one-branch unarmed path after its single
  warning.
- **Tests.** Added `parallel_for` × dispatch tests, truncation with NG +
  exception sites, an allocation counter on all paths, and E2E crash-respawn and
  project-switch cases.
- **Truncation slot clobber.** Fixed.
- **Phantom sibling sources.** Fixed.
- **Includes.** `include_dirs` and `<…>` includes are now followed.
- **Matching.** It never guesses (now by step path, see the architecture round).
- **Nested guard inside OpenMP.** It is now inert.
- **Unsubscribe on close.** Removed.
- **Prefilter window.** Widened.
- **Extension WS client.** Fixed a pre-existing double-`connect()` race, which
  left a respawned backend unreachable.

**Phase 1 UI pass (same branch):**
- **Crash visibility (was M4), first fix: host log at guard time** (superseded by
  `publish_diag`, see the architecture round below). No ABI, core
  or hot-path change; the extra work runs only on the crash path. During
  unwinding, the `XI_STEP_RUN()` guard writes the crashed run's trace as one
  WARN `host_api->log` line: `xi.steps: run N threw in step "…" (file:line)
  trace={…}`. The log path is not staged, so it reaches WS clients at once. That
  covers crash loops and hot reloads too. The Step Map draws the crashed run from
  it immediately. The `xi.steps` channel format is unchanged, and the carried
  copy still rides the next run for log-less subscribers (HMI / webUI).
  - **Options rejected.** A "deliver on crash" push flag, or flushing
    diagnostics-only sinks for crashed runs, would change the host's
    crashed-run invariant or the ABI. Marking the "last active step" from
    `run_error` would be a guess, because the extension has no data for it.
  - **Limits.** A crash trace above 16 KB logs only the throwing step. The line
    also appears in the backend log and the extension output channel, once per
    crashed run. A fault that kills the process (an unrecoverable stack
    overflow) may not unwind far enough to log.
- **Panel.** A node rail in code order (the step-path group boxes were removed
  on 2026-12-12, decision Q2). Status uses
  shape + glyph as well as colour, and theme variables
  (light / dark / high contrast). The header shows the run, the summary and a
  connection pill. The cursor node is outlined. There is an empty state with a
  how-to.
- **Robustness.** A disconnect keeps the last map, greyed and labelled stale. A
  `WebviewPanelSerializer` restores the panel after a reload. Traces map by
  step path (see the architecture round below), so a moved project or a moved
  line still maps. Project-relative `script` paths are resolved with `path.resolve`.
- **Combined view (was L10).** Resolved: the panel no longer lays a carried
  crash's "threw" mark over a newer run. The crashed run is shown as itself, then
  only as a banner.

**Architecture round (review `rv-arch`, 2026-12-12):**
- **Path is the identity.** Trace schema `v:1` is now defined as: `"p"` (the
  step path) is the node identity; `"f"`/`"l"` are only the jump target. Both
  consumers (the VS Code panel and `<xi-step-map>`) key nodes by `p`. `"f"` is
  sent relative to the script folder (the folder of the `XI_STEP_RUN()` file),
  or as a basename for a file outside it, so no absolute build path is
  broadcast. The same path at two sites is one node: red if either site is, and
  it jumps to the first site in code order. (Superseded on `feat/step-map`:
  duplicates get `#2`, see [Decisions (2026-12-12)](#decisions-2026-12-12).)

- **Hook hygiene.** The single public `xi::g_result_hook_` slot (the last
  installer silently won) is now `xi::detail::add_result_observer()`: a fixed
  table of 4 observers per script DLL, registration idempotent, never replaced.
  If the table is full, `XI_STEP_RUN()` warns once and the map colours no NG
  step. The stale "first NG" comment is fixed (the rule is last-write-wins).
  No ABI change (`XI_ABI_VERSION` stays 12).
- **Experimental.** `xi_step.hpp` is marked `EXPERIMENTAL — API may change` in
  its header and in write-a-script. `XI_STEP_SINK` (default `"expose"`) and the
  `xi.steps` channel belong to this script-library layer, not to the core: the
  header is built only on public script API.

- **Single source.** The VS Code panel now imports the shared model
  `ui-components/src/step-map.mjs` (and through it `xex1.mjs`) instead of its own
  fold and decoder copy (`xex1Decoder.js` is deleted; esbuild bundles the
  import). Both views therefore have the same rules: one node per path, the
  newest arrival is shown (a crashed run as itself), an older crash is a banner,
  and a node's threw mark comes from the shown run only, so the web ⚠ is no
  longer sticky. The only decoder drift test left guards `xex1.mjs` against the
  expose webUI's self-contained copy.

- **Crash path: structured, immediate, plugin layer.** Verified first: a
  script's `xi::use(sink).exchange()` from inside a crashing run is delivered
  inline (host `use_exchange_cb` → `inst->exchange()` → the plugin's
  `emit_binary`), unlike `push()`, which is staged and dropped with the run
  (`qa_steps` asserts the crashed trace arrives before the next run starts).
  So `expose` got a `publish_diag` exchange command (subscription-gated, pushed
  at once, not stored for pull) and the guard sends the crashed run's trace
  through it. Both UIs consume it from the channel. The JSON-in-log contract is
  gone: the WARN line is now a short human summary (run, step, file:line,
  escaped name), throttled to one line per 2 s per step with a skipped count.
  The next-run carry is removed. With `dispatch_threads>1` the newest run id
  wins in both views (an older crash only updates the banner), and the web ⚠
  clears on the next good run. No core or ABI change.

- **Demand gating.** A normal run builds and pushes its trace only while
  `xi.steps` is subscribed. The script asks expose's new `subscribed` exchange
  query (the design's "one expose addition"; it returns the flag plus a `gen`
  counter) and caches the answer per script DLL: "yes" 250 ms, "no" 50 ms, one
  refreshing thread at a time, fail-open for a sink that does not know the
  query. The `xi.ui.sink` `$probe` was not reused because the cap plane is not
  addressed by instance name (`XI_STEP_SINK` is). Measured (ctest `xi_step`,
  Release): cached check 16 ns/run, a whole gated run with 3 markers 49 ns and
  0 allocations, versus about 1.2 µs to build and push when subscribed. A
  crashed run is not gated by the cache (expose gates `publish_diag` itself).
- **Subscription lifetime (hardening round).** expose ref-counts
  subscriptions per `owner` (one per viewer). *(Superseded by multi-client WS seats:
  the core now stamps `$conn` on each exchange and sends `$conn_closed` to expose
  when a connection closes, so a dead viewer's refs are dropped at once — the
  `session` heuristic and the "known gap" below no longer exist; see
  [`multi-client-ws.md`](multi-client-ws.md).)* Historical text follows.
  Each client connection had a `session` id, and the first call from a new session
  dropped older sessions' owners. The core was single-client and told plugins
  nothing about disconnects. The VS Code panel unsubscribes when it is closed (not when
  hidden, so it never comes back showing a stale run as Live). `<xi-step-map>`
  unsubscribes in `disconnectedCallback` and on a client swap. Once the last
  viewer leaves, the gate goes off within the 250 ms "yes" TTL (qa_steps §8,
  expose_pack_test (E)). **Known gap, accepted:** if a viewer's connection dies
  and nobody reconnects, its ref is held until the next client connection
  subscribes. Until then each run builds and pushes a trace nobody receives:
  about 1.2 µs per run instead of the gated 49 ns. This was chosen over a core
  change (core minimization). Option for later, only if this cost ever matters:
  a passive core connection-generation query (for example
  `get_interface("xi.conn",1)->generation()`, bumped on WS open/close). expose
  would tag owners with it and drop stale ones at the next probe.

**Deferred: phase 2 / core decisions**
- **Crash-safe delivery on the channel.** Resolved without a core change by
  `publish_diag` (architecture round above). Still open: the crash path builds
  `std::string`s during unwinding; an SEH fault that corrupted the heap could
  fault again there. Build into a preallocated buffer.
- **Run-scoped step state.** Key the per-run state off the A4 run context (already
  propagated to workers) instead of `thread_local`, with a lock-free worker append
  buffer. This makes `xi::each`, worker markers and async checks attributable,
  and replaces the hash-slotted worker-verdict correlation, which a rare collision
  between concurrent inspects can defeat.
- **The DLL emits its own site table.** Today the extension regex-scans sources.
  Instead, the DLL could emit its `XI_STEP` sites (e.g. via a named section or an
  export read after compile). That removes:
  - `#if` / `#ifdef` blindness: a marker in a disabled block shows grey;
  - template / generic-lambda instantiations sharing one `(f,l)`: they surface as
    "unmatched";
  - stale-scan heuristics.
- **Nested `XI_STEP_RUN()` on an `xi::async` worker** still arms there, and its
  push is rejected off-thread (-6, logged). It needs run-scoped state, above.
- **A raw `#pragma omp parallel` without `/openmp`.** The pragma is ignored and
  the code runs inline, so its markers count as normal code. This is consistent
  with running serially.
- **Ref-counted `expose` subscriptions.** Done (subscription lifetime, above);
  Only the accepted dead-connection-no-reconnect gap is left (about 1.2 µs per
  run until the next connection; see above for the core-signal option).
- **Per-node history strip.** The last N runs per node, so an intermittent NG
  shows without watching every run.
- **Pre-filter layout dependency.** The extension's frame pre-filter looks for the
  channel name in the first 512 bytes of the frame. A long-header test would pin
  this down.

## Phase 1 web component (`<xi-step-map>`)

Built on `exp/step-map-webcomp` for the HMI and any web page
([`../../ui-components/README.md`](../../ui-components/README.md#step-map--xi-step-map)).
Since wave 1 the runtime sends `xi.trace/1`; `step-map.mjs` `parseTraceJson`
adapts it to the flat phase-1 shape (one node per concrete path, `ng`/`error` →
red, `x:1` on the step an exception left) until P4 rewrites the card on
`step-model.mjs`. Same green / red / grey, same owner-keyed
subscribe / unsubscribe-on-removal rule as the panel. It differs from the panel because a web page has no source and
no editor:

- **No static scan.** Nodes are the sites seen in traces this session, plus any a
  host seeds with `markers`. A step that never ran is not shown until it runs
  once; after that it turns grey on runs that skip it. The phase-2 "DLL emits its
  own site table" item would close this gap (the element could seed from it).
- **Click** emits `xi-step-select` `{path, file, line}` instead of opening code.
- **No grouping.** Nodes are flat (the phase-1 `"a/b"` name grouping was removed
  on 2026-12-12, decision Q2).
- **Stale.** On a dropped connection the map is kept but dimmed and dashed until a
  trace arrives on the new connection.

Demo: `node hmi/serve.mjs` runs `hmi/demo` (now `XI_STEP`-marked, with an `expose`
instance); the Overview tab has a `steps` card. Screenshot:
[`../screenshots/step_map_web_hmi.png`](../screenshots/step_map_web_hmi.png).

## Implementation plan

| Phase | Deliverable | Touches | Done when |
|---|---|---|---|
| **P0** | `xi_step.hpp` header + unit tests, no transport (trace to an in-memory sink) | `backend/include/xi/xi_step.hpp`, `backend/tests/test_xi_step.cpp` | tests in [Test plan](#test-plan) 1–8 pass; microbench meets the table above |
| **P1** | Transport + verdict | header, `toolbox/expose` (already has `subscribed`, ref-counted owners, `publish_diag`), `qa/qa_steps/` (E2E) | `xi.steps` trace visible in the existing expose webUI; `run_result` carries the auto verdict |
| **P2** | Static scan + code map panel (nodes, frames, focus, navigation, CodeLens, layout sidecar, instance badges); split P2a scan / P2b panel + layout / P2c editor + Pipeline Graph removal, ownership in [contract §6](./step-map-ui/contract.md#6-work-packages-and-file-ownership) | `vscode-extension/src/` (new `stepMap*.ts`, extend `instanceCodeLens.ts`, remove the Pipeline Graph) | click node ↔ code works both ways; layout survives hot reload and rename-with-reattach |
| **P3** | Route line + scrubber + recorded-run replay | extension | scrubbing a 20-position run highlights nodes/code/image in sync; recorded trace replays |
| **P4** | HMI: path bindings, new cards, Compose picker, roles, params page, audit, export lint | `hmi/`, `ui-components/`, `tools/export_bundle.py` | board H flows work against a live backend; export fails on an unknown path |
| **P5** (optional core) | RunContext user slot (auto scope on `xi::async`); `run_result.details` (structured failed checks instead of message parsing) | core | `xi::async` inside a step attributes correctly without `StepScope`; pareto/scope-rate stop parsing messages |

## Test plan

1. Flat steps: boundaries, `step_end`, scoped `xi::step(name, fn)` returning a value.
2. Not-run branch has no trace entry (consumers compute scan − trace); runs on the
   next frame add it.
3. Nested `xi::each` paths (`slot[1]/part[0]/…`), `break` mid-loop, empty range.
4. Duplicate names (`#2`), helper function called from two scopes.
5. Exception inside a step → `error` + partial trace flushed; verdict = framework's.
6. Auto verdict: first failing check in execution order; no `.code` → 1 + warning;
   worst-wins (an explicit script NG is never overridden; conflicts logged);
   `auto_verdict=false` leaves `xi::result` to the script.
7. `xi::each_parallel` and `StepScope` attribute correctly; unscoped async → `<async>`.

Tests 1–8 are ctest `xi_step` (`backend/tests/test_xi_step.cpp`); `qa/qa_steps/` is
the P1 end-to-end test against a real backend.
8. Cost: no subscriber → no pixel copy (allocation counter), microbench targets.
9. Static scan vs runtime: line ranges equal; comments/strings ignored; non-literal
   name warned.
10. Layout: hot reload keeps positions; rename → orphan → reattach.
11. HMI export lint: unknown binding path fails `export_bundle.py`.
12. Unicode names round-trip through JSON, channels, `run_result` message, layout keys.

## Open questions for CT

Q1–Q3 are answered in [Decisions (2026-12-12)](#decisions-2026-12-12). Q5's
`subscribed` query exists; prefix/wildcard subscribe waits until P3 measures a need.

1. **Where does `xi_step.hpp` live?** (Decided: `backend/include/xi/`.) It is a header-only script library over
   public API (pack builder, `use().push`, `xi::result`, `run_id`), not a plugin
   contract. Options: next to the other script headers in `backend/include/xi/`
   (recommended: scripts already include from there), or plugin-owned under the
   layering rule (`plugins/<x>/include/xi/`), which ties it to `expose`.
2. Flat steps (D2) vs C++-scope nesting. Flat is proposed; nesting only via `xi::each`.
3. `auto_verdict` default on? (Proposed on; off for scripts with custom verdict logic.)
4. Require `.code` on every check (error instead of warning) for production bundles?
5. `expose` changes: the `subscribed` query; prefix/wildcard subscribe
   (`xi.show:slot[*]/…`) instead of subscribing each concrete path.
6. Async: is the v1 `each_parallel` + `StepScope` enough until the P5 core slot?
7. `run_result.details` (P5) vs a fixed message format parsed by the HMI.
8. Param metadata in code (extend `xi::Param`) vs `project.json`.
9. HMI roles: PIN per role, OS user, or out of scope?
10. Trace retention for the NG log: how many NG frames + traces, where stored
    (record_save?), retention policy.

## How to start on the dev machine

1. Q1–Q3 are decided: see [Decisions (2026-12-12)](#decisions-2026-12-12).
2. P0 first: rework `xi_step.hpp` + `backend/tests/test_xi_step.cpp` against an
   in-memory sink. The trace schema is already frozen in
   [`step-map-ui/contract.md`](./step-map-ui/contract.md), so P2 can run in parallel.
3. Then P1 (one `expose` command) and P2 (extension), which give the first visible
   result: the code map of a real script.

---

## Appendix A — VisionMaster export findings

Source: `workflow_export_20261212` (B5S, procedures 側視1 / 底檢 / 柔震定位 / 頂檢處理,
three `M_頂部檢驗` machine copies, a 208 KB / 3,983-line global script). Analyzed by
ten passes: per-procedure (4) and per-angle (6).

**Size**

| Procedure | Processing modules | Script modules | Share |
|---|---|---|---|
| 側視1 | 75 | 9 | 12% |
| 底檢 | 25 | 4 | 16% |
| 柔震定位 | 38 | 6 | 16% |
| 頂檢處理 | 59 | 12 | 20% |

(14 global modules per procedure excluded: camera, queue, comms, globals, trigger.)

**What the scripts do:** 37 scripts incl. machine copies. 12 image algorithms (~8
distinct), 8 JSON report builders, 7 config parsers, 7 data plumbing, 3 one-line
logic.

**Wires:** 1,964 total. ~975 decompose existing composite values (image → 4, pose
→ 10, ROI → 5). 439 route graphics field by field. Array indexing is native (67
uses), so scripts were not needed for "pick a field".

**Recurring needs → where this design answers them**

| Need seen in the export | Answer |
|---|---|
| Composite values flow whole (image, pose, ROI, line, match) | C++ values; `xi::show` geometry |
| Pose with a coordinate frame; ROI relative to a part (側視 has 6 nested frames, 20+ nodes each storing a reference snapshot) | script-side types; overlays carry image coordinates |
| Expression ops (conditional, midpoint, projection, signed distance, filter, argmax, group-sum, `??`, format) | plain C++ |
| Group exit: one record per element, order kept, failures as explicit missing values; auto-clear per run | `xi::each` scopes + per-iteration trace + `step_summary` |
| Config layers (product / machine / run), units, no hard-coded mm/px | param metadata + recipe layers |
| Reuse instead of copies (3 corner copies, 2 line-point copies, 3 `M_` copies drifted) | functions; machine layer instead of copying procedures |
| Typed report, one OK/NG encoding, px→mm at the boundary | auto verdict + `step_summary` + `run_result` |
| Built-ins: ONNX seg + class stats, burr/contour deviation, point set → line extremes, flat-field, Sobel | plugins (out of scope here) |
| In-editor debugging: test images, replay, per-step results, iteration focus, run only item k | code map + scrubber + recorded runs |

**Suspected bugs (verified against the export source)**

1. `M_頂部檢驗` (all three copies): `CAM = "top"` but `MMPP_DEFAULT = 0.012407f`,
   the bottom camera's value. The same procedure's report script uses `0.00632`.
   Dormant today (the parsed MMPP feeds nothing), wrong once wired.
2. 頂檢 "inspect only slot k": guard is `inspOnly > 3`, so k = 3 passes, but slots
   are 0–2.
3. 頂檢 data set 1: clear condition `isIdx0` is `[0] == 3`, never true in a 0..2
   loop; it only works because of the per-run auto-clear.
4. 底檢 display: the Y-distance text color is bound to `XDist_OK` although `YDist_OK`
   exists. X OK + Y NG shows Y as OK (display only; the report is right).
5. 柔震定位: the fixture's scale is bound to constant 1 while the match searches
   scale, so ROIs do not follow part size (may be intentional).

Reported by sub-passes but not line-verified: "only slot k" writes into report slot 0;
22 links read disabled modules; "光源勻化" returns immediately (image passes through
unchanged). One reported Sobel-width bug was a misnamed variable, not a bug.

## Appendix B — UX options studied

Interactive boards on the NodeUXLab design canvas; screenshots and static snapshots in
[`step-map-mockups/`](./step-map-mockups/README.md).

| Board | Option | Verdict |
|---|---|---|
| A | Auto-lifting arrays (Aurora-style `T[]` ports, `×12 › ×2` badges) | Fine for one or two levels; depth becomes counting brackets. |
| B | Scope frames (`for each` regions with exit modes: collect, all, count, =2) | Clear structure and reduction points; costs canvas space. |
| C | Sub-program drill-in (rectified object view per level) | Good for reuse; hides the whole. |
| D | Object tree (find → measure → judge per level) | Closest to a spec sheet; weak for cross-object math. |
| E | Scope wires + dropdown binding + enterable groups (VisionMaster-style) | Tidy canvas; hidden dependencies break silently. |
| F | Input adaptors (pick field / compose fields / fx expression, save as var) | Solves the decomposition pain of E; unnecessary once the flow is code. |
| **G** | **Code map: `XI_STEP` = node, unwired, values/images, click ↔ code** | **Chosen for xInsp2** (this doc). Keeps 2D spatial memory without maintaining wires. |
| **H** | **HMI bound to step paths, roles, NG log, params** | **Chosen**; the same trace as G. |

Route line and scrubber (this doc, code map section) came after G was built and are
specified here, not yet mocked.
