# Step map panel — UI spec

> **Status: in progress on `feat/step-map` (P2 + P3).** Written 2026-12-12. The
> interfaces (trace v1, scan output, message protocol, layout file, file ownership)
> are frozen in [`contract.md`](./contract.md); where this spec and the contract
> differ, the contract wins. This is the detailed UI spec for the code
> map panel (P2 + P3 in [`../step-map-and-hmi.md`](../step-map-and-hmi.md#implementation-plan)).
> The script API, trace transport and HMI binding are specified in that doc; this
> file covers only what the VS Code panel shows and how it behaves.
>
> **Template:** [`template.html`](./template.html) is a single file with no
> dependencies. Open it in a browser to try everything below on a sample with two
> nested loops (`slot` × `part`). It reads the same data formats the real panel will
> receive. §16 lists what it leaves out.

## Contents

0. [Scope](#0-scope)
1. [Panel layout](#1-panel-layout)
2. [Inputs and derived model](#2-inputs-and-derived-model)
3. [Nodes](#3-nodes)
4. [Scope frames](#4-scope-frames)
5. [Focus and selection](#5-focus-and-selection)
6. [Code ↔ map navigation](#6-code--map-navigation)
7. [Route line](#7-route-line)
8. [Replay](#8-replay)
9. [Layout sidecar and auto layout](#9-layout-sidecar-and-auto-layout)
10. [Live, recorded and stale](#10-live-recorded-and-stale)
11. [Webview message protocol](#11-webview-message-protocol)
12. [Visual tokens](#12-visual-tokens)
13. [Accessibility](#13-accessibility)
14. [Performance](#14-performance)
15. [Acceptance checklist](#15-acceptance-checklist)
16. [What the template covers](#16-what-the-template-covers)
17. [Changes to the design doc](#17-changes-to-the-design-doc)

---

## 0. Scope

The panel is a **view of the script**, never an editor of its structure:

- one node per `XI_STEP` marker, placed freely on a 2D canvas, **not wired**;
- one dashed frame per `xi::each` scope, nested like the loops;
- values, status and timing come from the last run's trace (`xi.steps`);
- an optional route line shows execution order; a scrubber replays the run.

Moving nodes changes only `inspect.layout.json`. Nothing in the panel writes to the
script. Editing happens in VS Code's own editor; the panel follows it.

Words used below:

| Term | Meaning | Example |
|---|---|---|
| step template | a marker in the source, identified by its template path | `slot/part/量測` |
| step instance | one execution of a template in a run, identified by its concrete path | `slot[1]/part[0]/量測` |
| scope | an `xi::each` loop | `slot`, `slot/part` |
| iteration | one pass of a scope under a concrete parent | `slot[1]/part[0]/` |
| focus | one chosen iteration per scope | `slot[1] › part[0]` |
| position | an index into the run's step sequence (replay) | `13 / 21` |

## 1. Panel layout

```
┌ VS Code editor (inspect.cpp) ┐┌ Step map panel ─────────────────────────────────────────────┐
│  ◉ 0.65 ms · OK · slot[1]›…  ││ toolbar: file · run · verdict · warnings · focus chips · ⋯   │
│  XI_STEP("量測");            ││┌ map ───────────────────────────────────────────────────────┐│
│  ...                          │││  nodes, frames, notes, route overlay (scrolls / zooms)     ││
│                               ││└────────────────────────────────────────────────────────────┘│
│                               ││ replay: controls · nested time bar                           │
│                               ││ details: step @ focus | all iterations      │ image viewer   │
└───────────────────────────────┘└─────────────────────────────────────────────────────────────┘
```

- The panel opens with `ViewColumn.Beside` and `retainContextWhenHidden: true`
  (replay state and scroll survive tab switches).
- Regions, top to bottom: toolbar (auto height), map (fills), replay (auto), details
  (resizable, default 230 px). The image viewer docks to the right of the details
  (template: not included, §16).
- Minimum useful width 720 px. Below 900 px the details switch to one column.

### 1.1 Toolbar

| Item | Content |
|---|---|
| File and run | `inspect.cpp` · `run #1042` · total ms (last step end) |
| Verdict | `OK` or `NG -2` + message, colored. Hover shows the full message. |
| Warnings | stale scan (§10.3), steps in the trace that the scan does not know, scan warnings count |
| Focus chips | one chip row per scope: `焦點 slot [0][1][2] › part [0][1]` (§5) |
| Buttons | `跟隨 NG` (toggle, §5.3; `已暫停跟隨` pill while paused) · `執行路徑` (toggle, §7) · `依程式排版` (§9.3) · `版面 JSON` · `資料` (debug: scan + trace) |
| Recorded runs | `開啟紀錄…` (§10.2) and a `LIVE` / `REC <name>` badge |

## 2. Inputs and derived model

Three inputs. The panel derives everything else.

### 2.1 Scan model (host → panel)

Built by the extension from the script and its `#include` closure (see the design
doc, [Static scan](../step-map-and-hmi.md#static-scan-extension)). The full type is
`ScanModel` in [contract §3](./contract.md#3-static-scan-output); the fields the
template uses:

```jsonc
{
  "file": "inspect.cpp",
  "steps": [
    { "name": "量測", "tpl": "slot/part/量測", "scope": "slot/part",
      "line": 29, "endLine": 31, "uses": [], "branch": false }
  ],
  "scopes": [
    { "name": "part", "tpl": "slot/part", "parent": "slot", "line": 28, "endLine": 35 }
  ],
  "warnings": [ { "line": 15, "msg": "…" } ]
}
```

- `tpl` is the scope names plus the step name, joined with `/`. Step and scope names
  must not contain `/`, `[` or `]` (scan warning).
- `branch` is true when the marker sits in a nested C++ block of its scope (an
  `if`/`else`/`switch` body). Used only by auto layout (§9.3).
- Steps and scopes are in source order. Every step and scope carries `file`
  (script-relative).
- A duplicate name in one scope becomes `name#2` (source order) with a warning.

### 2.2 Static line range (the rule)

A step's range starts at its marker line. It ends at the **first** of:

1. the line before the next step marker or `xi::each` that starts **inside the same
   innermost C++ block** as this marker. If that next item is nested deeper (inside
   an `if` block, say), the range ends before the line that **opens the outermost of
   those deeper blocks**;
2. otherwise the line before the closing `}` of the innermost C++ block holding the
   marker.

Trailing blank lines are then dropped. Comments and string contents are ignored for
markers and braces. Sample (the template's `inspect.cpp`):

| Step | Range | Why it ends there |
|---|---|---|
| `取像` | 10–12 | the next marker (`補光重拍`, L15) is inside the `if` block opened on L14 |
| `補光重拍` | 15–16 | the `if` block closes on L17 |
| `slot/定位口袋` | 20–22 | next marker L24 (blank L23 dropped) |
| `slot/找零件` | 24–26 | the nested `xi::each("part")` starts on L28 |
| `slot/part/量測` | 29–31 | next marker L33 |
| `slot/part/判定零件` | 33–34 | the `part` block closes on L35 |
| `slot/數量檢查` | 37–38 | the `slot` block closes on L39 |
| `回報` | 41–42 | the entry function closes on L43 |

Scope range: the `for` line of `for (… : xi::each(…)) {` → the line of its block's
closing `}` (for `xi::each_parallel("n", r, [&](…) { … })`: the statement's line →
the lambda's `}`).

How the scanner (`ui-components/src/step-scan.mjs`, P2a) reads the two rules; the
sample is unchanged by every point:

- **"Opens" = the statement that owns the block.** Rule 1 ends before the first line
  of the `if`/`for`/`while`/`switch`/`try` statement (an `else` chain belongs to its
  `if`), not before the `{`. With Allman braces (`if (!img)` / `{`) the `if` line is
  not swallowed. A next marker or `xi::each` in the same block is measured the same
  way: before its statement's first line (a multi-line `for (…` header included).
- **More boundaries in the same block:** a `case`/`default` label (the range ends
  before it); `xi::step_end()` (the range ends *on* its line).
- **An unbraced body** (`if (x) XI_STEP("a");`) ends with its statement.
- **`xi::step("n", [&]{ … })`:** its line → the lambda's closing `}`.
- **Never before the marker:** a one-line body `{ XI_STEP("m"); }` is `m`–`m`.
- **Blank** = empty after removing comments, preprocessor lines and `#if 0` code.

Known limits of the scan (warn, do not guess): markers produced by other macros and
unqualified `each(`/`step(` under `using namespace xi` (`unsupported-syntax`); `xi::each`
in any other form (`each-form`, no scope); a branch after the first of an unknown
`#if`/`#ifdef` keeps its markers (`cond: true`) but not its braces. Raw strings and
digit separators are lexed correctly.

### 2.3 Trace (transport → panel)

Trace schema v1 from the design doc ([Trace schema](../step-map-and-hmi.md#trace-schema)).
The panel uses:

The wire format is `xi.trace/1` (compact tables + index-encoded entries); the
panel decodes it with `ui-components/src/step-trace.mjs` and uses the decoded
fields:

| Decoded field | Use |
|---|---|
| `steps[] {path, tpl, siteKey, f, l, chain, k, t0, dt, s}` | the sequence (one entry per execution), status, timing; **`siteKey` joins to the scan** (decision D1), `l` for the stale check |
| (not-run) | not in the trace: scan sites with no entry → dimmed nodes, route stubs; suppressed (unknown / stale) when `trunc`, `crashed` or the scan is stale |
| `checks[] {path, step, name, v, op, lim, ok, code}` | node rows, details |
| `iters[] {tpl, prefix, label, s}` | frame chips, grids and time-bar groups (iteration verdicts, labels) |
| `vals[] {path, k, v}` | node rows, details |
| `shows[] {path, k, t, w, h}` | which concrete paths have images (viewer subscriptions) |
| `verdict {code, msg, src, step, check, path}` | toolbar; initial focus and selection (§5.3, `verdict.path`); `null` on a crashed run |
| `trunc`, `crashed`, `runUid`, `ts`, `ref` | toolbar warning; crash banner; run label; re-run |

There is no `params[]` in v1 (decision D2); the details panel shows no params.
Parallel lanes (`w`) are deferred (D10).

### 2.4 Layout (sidecar → panel)

`inspect.layout.json`, keyed by template path (§9).

### 2.5 Derived model

| Name | Built from | Definition |
|---|---|---|
| sequence | `steps` | sorted by `t0`; each entry gets index `i`, `chain` = `[[scope, idx], …]`, `tpl`, `prefix` |
| byPath | sequence | concrete path → entry, with its `vals` and `checks` joined |
| instances | sequence | template path → entries in order |
| iteration index | sequence | `"<parent concrete prefix>|<scope name>"` → sorted iteration indices. `"|slot"` → `[0,1,2]`, `"slot[1]/|part"` → `[0,1]` |
| first order | sequence | template path → 1-based order of its first execution (route numbers) |
| edges | sequence + scan | distinct transitions, classified (§7.1) |
| iteration verdict | checks + steps | for a concrete prefix: `error` if a step under it errored, else `ng` if a check under it failed, else `ok` if any check passed, else `ran` |

Status precedence wherever several statuses merge into one color: `error` > `ng` >
`ok` > `ran` > `notrun`.

## 3. Nodes

### 3.1 Anatomy

```
┌───────────────────────────────┐
│ ● 判定零件                 L33 │  status dot (or order number when the route shows) · name · marker line
│ 0.04 ms · slot[1]›part[1]      │  ms of the instance at focus · focus label
│ ✗ 寬度            6.31 > 6.20 │  up to 3 rows: vals first, then checks
│ comm                           │  badges: xi::use instances in the range
│      ┌──┬──┐                   │
│ slot0│■ │■ │                   │  iteration grid (§3.3)
│ slot1│■ │■ │                   │
│ slot2│■ │  │                   │
└───────────────────────────────┘
```

- Width 196 px, height by content. Title is ellipsized; the full template path and
  range are in the tooltip.
- Value rows: `k  v`. Check rows: `✓ name  v` when passing, `✗ name  v > lim` when
  failing; for `in_range` show only the violated bound. The full rule is in the
  details panel.
- More than 3 rows: show 3 and a `+n` line. Images (`shows` of type image) appear as
  one 64 px thumbnail under the rows when the viewer has the pixels (subscribed).

### 3.2 States

| State | When | Look |
|---|---|---|
| ok / ng / ran / error | the instance at focus has that status | dot color (§12) |
| none | the step ran, but not in the focused iteration (`part[1]` under a slot with one part) | dot `none`, text `此輪無 · slot[2]›part[1]` |
| not run | template has no instance in this run (scan − trace) | dashed border, darker fill, text `本次未執行` |
| selected | `sel` = this template | accent border + 2 px glow |
| replay current | the playhead's entry is this node's instance at focus | amber border + 3 px glow |
| replay future | replay is on and the instance at focus is after the playhead, or missing | `filter: grayscale(1) brightness(.5)` (opaque, so route lines do not show through) |

### 3.3 Iteration grid

Shows every instance of the template at a glance and is a focus picker.

- **Depth 0** (no scope): no grid.
- **Depth 1**: one row, one 12 px cell per iteration of the scope.
- **Depth ≥ 2**: the innermost two levels **under the focused outer levels**. Rows =
  iterations of the second-innermost scope, columns = iterations of the innermost
  scope. Row label `slot0`. Rows have different lengths (each slot has its own part
  count); missing cells are dashed outlines.
- Cell color = the instance status. Outline: white = focus, amber = replay current.
- Click a cell → focus that iteration path (§5). Hover → concrete path + status + first value.
- Over 24 columns: cells shrink to 6 px; over 48: the row becomes a heat strip
  (worst status per bucket) and clicking opens the iteration list in the details.

## 4. Scope frames

- A frame is the bounding box of its member nodes and child frames, plus 18 px
  padding and a 28 px header. Computed bottom-up (innermost first). Frames are never
  stored in the layout.
- Header: `↻ part ×2 slot[1] 之下 [0] [1]`.
  - `×n` = number of iterations under the focused parent;
  - `… 之下` shown for nested scopes (the count depends on the parent focus);
  - chips: one per iteration; red when its iteration verdict is `ng`/`error`; white
    outline = focus; amber outline = contains the replay position. Click → focus.
- Dragging the header moves every member (nested frames included). Dragging inside
  the frame body pans the canvas (not the frame).
- A scope with no executed iteration still has a frame if it has members (empty
  chip list, `×0`).

## 5. Focus and selection

### 5.1 Focus

Focus is **one index per scope**, keyed by the scope's template path:
`{ "slot": 1, "slot/part": 0 }`. It decides which instance every node, the details
and the image viewer show.

Reconcile after every change (parents before children): if a scope's focused index
does not exist under its parent's focused iteration, take the largest existing index
below it, else the first; if the scope has no iterations there, its focus is `null`
and its member nodes show state `none`.

### 5.2 What changes focus

| Source | Effect |
|---|---|
| chip in toolbar or frame header | that scope's index; children reconciled |
| cell in a node's grid | the whole chain of that cell's path |
| row in the details' iteration table | the whole chain of that row's path |
| image viewer: click an overlay | the chain of the step that drew it |
| replay position | the chain of the current entry |

While replay is on, the first three **move the playhead** instead: to the same step
template in the chosen iteration if it exists, else to the iteration's first entry.

### 5.3 Initial state

On the first trace: focus = the chain of `verdict.step` (the failing check's step,
or the step open when the script wrote its NG); selection = that step. On OK runs: focus = all
zeros, no selection. A new live trace keeps the current focus and selection
(reconciled), so the view does not jump while the line runs — except under
**follow NG** below.

**Follow NG** (`跟隨 NG` / `Follow NG`, toolbar toggle, default on, setting
`xinsp2.stepMap.followNg`). When on, a new **live** trace whose verdict is NG,
amber (a check failed but the script wrote OK) or crashed moves the view to its
failing site — the same target as the first trace above: the failing check's
step (amber), else `verdict.step`, else the crashed run's error step. It selects
that node, sets focus to its chain (the failing iteration / slot), so the details
show its values and the failing check, scrolls the node into view, and posts
`reveal` (editor follows, D8) when the site changed. It does not move the view:

- on OK runs (`none` / idle verdicts included);
- in replay (the trace is held, §8.6) or while a recorded run is shown (§10.2);
- for **5 s** (a constant, not a setting) after a manual interaction: any
  pointer press or key in the panel, a CodeLens click, or a keyboard / mouse
  move of the editor cursor in a scanned file (host `activity`). The toolbar then
  shows a subtle `已暫停跟隨` / `Follow paused` pill next to the toggle. A failing
  run during the pause is not caught up later; the next one follows.

Turning the toggle on while a failing live run is shown jumps to it at once.
Off = the keep-focus behaviour above.

### 5.4 Selection

One step template (or none). Set by clicking a node, a CodeLens, a code line (via the
editor cursor), or by the replay position. Shown on the node (accent), in the editor
(range decoration) and in the details panel.

## 6. Code ↔ map navigation

| From | To | VS Code API |
|---|---|---|
| click node | reveal and highlight the step range in the editor; do not move the cursor or take focus | `editor.revealRange(range, InCenterIfOutsideViewport)` + a decoration |
| details `在編輯器開啟` | as above, plus put the cursor on the marker line and focus the editor | `window.showTextDocument(doc, {selection, preserveFocus: false})` |
| editor cursor moves | select the step whose range holds the line (debounced 100 ms); a line outside every step range clears nothing | `onDidChangeTextEditorSelection` → the host maps line → site → `select` message |
| CodeLens above a marker | select that node, scroll the map to it | `InstanceCodeLensProvider` (extend) |
| CodeLens above `xi::each` | `↻ part ×2（slot[1] 之下）· NG：1`. Click → frame into view | same |
| replay position | amber range decoration + gutter mark; editor scrolls only if the range is outside the viewport | decoration type `cur` |

CodeLens text for a step: `◉ 0.65 ms · OK · slot[1] › part[0]` (instance at focus),
`○ 本次未執行`, or `– 此輪無（slot[2] › part[1]）`. CodeLenses refresh on focus,
trace and replay changes (`onDidChangeCodeLenses`), throttled to 10 Hz during
playback.

Decorations:

- selected range: background `#4c9dff1f`, whole line;
- replay range: background `#ffad3b26`, gutter bar amber;
- not-run marker lines: text opacity 0.6 (optional).

## 7. Route line

The route line shows **execution order**. It is not a data wire: it is off by
default, draws above the nodes with `pointer-events: none`, and is derived only from
the trace.

### 7.1 Edges

Edges are the **distinct transitions** between consecutive sequence entries,
`A.tpl → B.tpl`, each with a count `n` and `first` (index of its first traversal).
Plus stubs for not-run steps. Classification:

| Kind | Rule | Drawn as |
|---|---|---|
| forward | B's marker line is after A's | straight line between box borders, arrow at the visible middle |
| loop-back | B's marker line is at or before A's | dashed path around the **innermost scope frame holding both**: down from A to the frame's bottom padding, along it to the left padding, up to B's center row, into B's left side. Arrows on the bottom segment and at B. Label under the bottom segment: `↻ 下一個 part · 回頭 2 次` |
| not-run stub | template not executed; from the nearest executed step before it in code order | grey dotted line, label `本次未執行` |

With nesting this gives one loop-back per scope (`part` inside the `part` frame,
`slot` around the `slot` frame), plus the enter/exit edges (`找零件 → 量測`,
`判定零件 → 數量檢查`). Steps that a loop can skip (a slot with zero parts) simply
add their own forward edge (`找零件 → 數量檢查`).

### 7.2 Order numbers

When the route shows, each node's status dot becomes its first-execution order
number on the status color. Not-run nodes keep the plain dot.

### 7.3 States

| Mode | Edge look |
|---|---|
| route on, no replay | all edges normal (`#7ab6ff`, 1.6 px; loop-backs dashed `6 4`) |
| replay | edges with `first ≤ position` normal; others at opacity 0.2; the edge into the current position amber 2.6 px. A current loop-back label shows the target iteration: `↻ 下一個 part → part[1]` |

The route shows automatically during replay, whatever the toggle says.

## 8. Replay

### 8.1 Sequence

The positions are the sequence entries (sorted by `t0`). The sample has 21:
`取像`, slot 0 (7), slot 1 (7), slot 2 (5), `回報`.

### 8.2 Time bar

A Gantt strip of nested groups over the positions:

```
          ┌ slot 0 ──────────────────┐┌ slot 1 ✗ ─────────────────┐┌ slot 2 ✗ ──────────┐
          │           ┌part 0┐┌part 1┐│           ┌part 0┐┌part 1 ✗┐│           ┌part 0┐ │
 ▮ ▮▮▮▮▮▮ ▮▮▮▮▮ ▮▮▮▮▮▮ ▮  ▮▮▮▮ ▮ ▮ ...                                              ▮
 取像 定位口袋 找零件 量測 判定 ...                                                    回報
```

- Group = one iteration; label `slot 1`, `✗` and red when its verdict is NG; amber
  when it holds the playhead. Groups nest like the scopes. Bars of all depths share
  one bottom line.
- Bar = one position. Color = status. Width: **time** mode ∝ `dt` with a 6 px
  minimum; **equal** mode = same width for all. Toggle `寬度：時間 / 等寬`.
- Bars after the playhead: opacity 0.3. Playhead bar: 2 px amber ring.
- Tooltip: `13. slot[1]/part[1]/量測 · 0.65 ms · 已執行`.

### 8.3 Zoom

Clicking a group label zooms the bar to that iteration (`只看 slot[1]` + `全部`).
Zoom is a concrete prefix. Moving the playhead outside the zoom resets it to all.
When the run has more than 200 positions, groups narrower than 40 px collapse into
one bar per iteration (worst status); clicking such a bar zooms into it.

### 8.4 Controls and keys

| Control | Key | Action |
|---|---|---|
| ▶ / ❚❚ | Space | play from the playhead (from the start if at the end), 650 ms per position; any other navigation stops playback |
| ‹ › | ← → | previous / next position |
| ◁ 同步驟 / 同步驟 ▷ | Shift+← / Shift+→ | previous / next position of **the same step template** (walk one step across all iterations) |
| ⇤ 輪 / 輪 ⇥ | Ctrl+← / Ctrl+→ (⌘ on macOS) | start of the previous / next iteration at the **innermost** scope of the current position; when that scope has no more iterations under its parent, the next scope out |
| ◁ NG / NG ▷ | Shift+N / N | previous / next position with status `ng` or `error` |
| — | Home / End | first / last position |
| 結束重播 | Esc | leave replay (focus and selection stay where they are) |
| drag or click on the bar | — | pointer capture; the position nearest to the pointer x |

When replay is off, the first navigation key enters it: forward keys at the first
position (or the first NG for `N`), backward keys at the last.

Example from the sample, starting at `slot[1]/part[0]/判定零件`: Ctrl+→ goes to
`slot[1]/part[1]/量測`; Ctrl+→ again finds no `part[2]` under `slot[1]`, so it goes
out one level to `slot[2]/定位口袋`.

### 8.5 What follows the playhead

| Element | Update |
|---|---|
| focus | the chain of the current entry |
| selection | the current entry's template |
| nodes | current ring; future dim; values **as of this position**: instances after the playhead are not shown |
| frames, chips, grids | amber outline on the iteration and cell that hold the playhead |
| route | traversed edges bright, current edge amber |
| editor | amber range + CodeLens of the current iteration |
| image viewer | the image of the current iteration; overlays only from steps at or before the playhead in that iteration |
| details | the current entry; its row in the iteration table marked |
| position text | `14 / 21 · slot[1]/part[1]/判定零件 · t=10.27 ms` |

### 8.6 Live updates during replay

A new live trace does **not** replace the one being replayed. The toolbar shows
`新的執行結果 #1043 — 結束重播以查看`; Esc switches to it.

### 8.7 Parallel scopes (`xi::each_parallel`)

- Entries overlap in time. The sequence stays sorted by `t0`.
- The time bar draws the parallel group with one lane per worker (`w` field, §2.3),
  stacked; the group label spans the lanes.
- `同步驟` and `輪` navigation use **iteration index order**, not time order, so they
  stay predictable.
- The route line draws the scope's internal edges once (as for a sequential loop)
  and labels the loop-back `↻ part ×8 · 平行`.

## 9. Layout sidecar and auto layout

### 9.1 File

`inspect.layout.json` next to the script; format in the design doc
([Layout sidecar](../step-map-and-hmi.md#layout-sidecar)). Writer rules:

- keys sorted, integers only, 2-space indent, trailing newline (stable diffs);
- written 500 ms after the last drag ends; the host ignores the file-change event it
  caused itself;
- an external change (git checkout) is sent to the panel as `layout`.

### 9.2 Missing and orphan keys

- A step with no key gets a position below its code-order predecessor (+150 px), is
  drawn with a dotted outline until moved, and is written on the next save.
- A key with no step (renamed or deleted step) is an **orphan**. The details panel
  lists orphans with `重新連結到…` suggestions: same scope, nearest marker line, most
  similar name. Orphans are kept in the file until re-attached or discarded.

### 9.3 Auto layout (`依程式排版`)

The default for a script without a sidecar, and the reset action:

- one column, code order top to bottom, 22 px between nodes;
- each scope level indents 32 px; opening a scope adds 18 + 28 px (frame padding +
  header) before its first node, closing adds 18 px;
- a `branch` step (§2.1) goes **beside** its predecessor (same row, to the right),
  so the main route does not pass through it;
- notes are cleared.

This mirrors the code's indentation, which is what a new user expects. Hand layouts
replace it as the script grows.

### 9.4 Notes

Sticky notes from `notes[]` are drawn under the nodes. Double-click empty canvas →
new note; drag to move; double-click to edit; Delete to remove. Not executed or
bound to anything.

## 10. Live, recorded and stale

### 10.1 Live

The panel subscribes to `xi.steps` and shows the latest trace. At production rates,
traces arriving faster than 10 Hz are coalesced (keep the newest).

### 10.2 Recorded runs

`開啟紀錄…` asks the host for a list of stored traces (record_save output, HMI NG
log). The toolbar badge shows `REC <name>`; live traces are ignored until
`回到即時`. `以目前參數重跑` re-runs the stored frame through the existing replay
path and opens its new trace.

### 10.3 Stale scan

If a trace entry's line `l` differs from the scan's marker line for the same template,
the script changed since that run. Toolbar warning: `掃描與執行紀錄的行號不同（N 步）`.
Values still show (paths are names, not lines). Entries whose template the scan does
not know are listed in the warning and skipped on the map, but kept in the time bar.

## 11. Webview message protocol

The tables below are the template's original subset, kept for reference. The
**frozen** protocol (decision D8) is [contract §4](./contract.md#4-webview--host-protocol):
the host maps cursor moves to `select` (no `cursor` message; a keyboard / mouse
move also sends `activity`, which only pauses follow NG, §5.3), adds `conn`,
`reset` and `followNg`, and the panel reports `focus`, `select` and `playhead` back so CodeLens
and decorations follow it. All extension traffic goes through `stepMapHost.ts`.

Host → panel:

| `type` | Payload | When |
|---|---|---|
| `init` | `{file, scan, trace?, layout?}` | panel opened, after `ready` |
| `scan` | `{file, scan}` | document changed (debounced 300 ms) or saved |
| `trace` | `{trace, origin: "live" \| "recorded", label?}` | new run, recorded run opened |
| `layout` | `{layout}` | sidecar changed outside the panel |
| `cursor` | `{file, line}` | editor cursor moved (debounced 100 ms) |
| `show` | `{path, key, w, h, image, overlays}` | subscribed image arrived (viewer) |

Panel → host:

| `type` | Payload | Host action |
|---|---|---|
| `ready` | `{file}` | send `init` |
| `reveal` | `{file, line, endLine, preserveFocus}` | reveal + decorate the range (§6) |
| `saveLayout` | `{file, text}` | write the sidecar |
| `subscribe` | `{channels: ["xi.show:slot[1]/part[0]/量測", …]}` | update expose subscriptions to the focused paths (debounced 120 ms) |
| `openRecorded` | `{}` | show the recorded-run picker |
| `rerun` | `{traceRun}` | re-run the stored frame with current params |

The template implements `ready`, `reveal`, `saveLayout` and `subscribe` (logged to the
console outside VS Code) and accepts `source` (raw text; it scans locally),
`trace`, `layout` and `cursor`.

## 12. Visual tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0d1014` | canvas |
| `--panel` / `--panel2` | `#151a20` / `#1a2028` | nodes, bars / buttons |
| `--line` / `--line2` | `#252d37` / `#323c49` | separators / borders |
| `--ink` / `--ink2` / `--ink3` | `#e1e7ee` / `#a3aebb` / `#8a95a4` | text levels |
| `--acc` | `#4c9dff` | selection, focus ring |
| status `ok` | `#3ddc84` | |
| status `ng` | `#ff6b78` | |
| status `ran` | `#6f9bd1` | ran, no checks |
| status `error` | `#c58cff` | exception in the step |
| status `notrun` | `#6f7b8b` | |
| `cur` | `#ffad3b` | replay playhead everywhere |
| route | `#7ab6ff` | route line |

Inside VS Code, map `--bg`, `--panel`, `--ink*` and `--acc` to the theme variables
(`--vscode-editor-background`, `--vscode-sideBar-background`,
`--vscode-foreground`, `--vscode-focusBorder`); keep the status colors and `cur`
fixed so they mean the same in every theme and on the HMI.

> **As built (P2b, D11):** every colour is a token in
> `vscode-extension/media/step-map/panel.css`. Neutrals map to `--vscode-*`
> variables; each status has a per-theme **fill** (dots, cells, bars) and **ink**
> (status as text) for dark, light and high contrast, the hues kept, every ink
> ≥ 4.5:1 on its background (audited by `test/step_map_shots.mjs`). The values
> in the table above are the dark theme's fills.

Sizes: node 196 px wide, radius 8; frame padding 18, header 28, radius 10; grid cell
12 px; time-bar bar 18 px high; fonts: UI 13 px, values 11.5 px monospace.

## 13. Accessibility

- Status is never color only: dots carry a text label in the tooltip and the details;
  check rows carry ✓ / ✗; NG iterations carry `✗` in group labels.
- The time bar is `role="slider"` with `aria-valuenow`, `aria-valuemax` and
  `aria-valuetext` = position + path; all §8.4 keys work when it has focus.
- Nodes are focusable (Tab order = code order); Enter selects, **Alt+arrow** keys
  move the node by 8 px (Shift = 32 px) as an alternative to dragging. Plain
  arrows are the replay keys of §8.4 everywhere in the panel (D11).
- The details region is `aria-live="polite"` so screen readers announce the selected
  step during replay.

## 14. Performance

| Situation | Target |
|---|---|
| Scan of a 2,000-line script | < 20 ms on the host |
| Trace → full render, 50 templates × 70 iterations (3,500 entries) | < 30 ms |
| Playback / scrubbing | ≥ 30 fps: re-render only node classes, route and the bar's classes, not node contents, while scrubbing |
| Drag | frames and route recomputed per frame; layout written once at the end |
| Memory per trace | keep the last 1 live trace + up to 5 opened recorded traces |

The template re-renders everything on each change; fine for the sample, not for the
3,500-entry case.

## 15. Acceptance checklist

Scan

- [ ] The ranges in §2.2 match exactly for the template's sample.
- [ ] Markers in comments and strings are ignored; non-literal names warn.
- [ ] Duplicate names in one scope become `name#2` with a warning.

Map

- [ ] One node per marker, one frame per `xi::each`, nested frames for nested loops.
- [ ] Not-run steps show dashed with `本次未執行`.
- [ ] Changing focus updates every node, CodeLens, frame chip and the details.
- [ ] Focus to a slot with fewer parts clamps the part focus; a slot with none shows `此輪無`.
- [ ] Grid cells, chips and table rows set focus; drag moves nodes; header drag moves the whole frame.

Navigation

- [ ] Node click reveals the range without stealing editor focus.
- [ ] Moving the editor cursor selects the owning node.
- [ ] A marker in a helper / `#include`d header joins by site and is never shown as not run when it ran.

Route

- [ ] Off by default; one loop-back per scope; stubs to not-run steps; counts correct.

Replay

- [ ] All keys in §8.4 behave as described, including the nested fall-back example.
- [ ] Future nodes dim; values shown as of the position.
- [ ] Group zoom works and resets when the playhead leaves it.
- [ ] Chip clicks during replay move the playhead to the same step in that iteration.

Added by the plan review (D11)

- [ ] Light, dark and high-contrast themes: per-theme status tokens, text contrast ≥ 4.5:1; status never colour only.
- [ ] Fit-to-view and zoom; iteration grids capped with "+N more"; the time bar is virtualized or clamped (no page overflow).
- [ ] Auto layout fans `if`/`else`/`switch` branches out side by side.
- [ ] Keyboard: arrows = replay navigation, Alt+arrows = move node, Tab reaches every node.
- [ ] 50+ steps × 30 slots stays usable; helper-function markers; stale scan; an aborted (crashed) run; parallel `<async>` entries.

Layout

- [ ] Sidecar written with sorted keys and integers; survives hot reload.
- [ ] Renamed step → orphan → re-attach keeps its position.
- [ ] Auto layout places `if` branches beside their predecessor.

## 16. What the template covers

| Area | In the template | Not in the template |
|---|---|---|
| Scan | markers, scopes, brace matching, §2.2 ranges, `xi::use` badges, duplicate and non-literal warnings | multi-file, `xi::step(name, fn)` scoped form, `xi::show`/`xi::check` item list, params, `.code` warnings |
| Map | nodes, states, iteration grid (depth 1 and 2), nested frames with chips, drag nodes and frames, notes (display only) | thumbnails, canvas pan/zoom, keyboard node moves, `+n` rows, compressed grids |
| Focus | per-scope focus, reconcile, chips / cells / table rows | image overlay clicks |
| Code | stand-in pane with CodeLens-like rows and range highlights | VS Code decorations and CodeLens (§6) |
| Route | edges from transitions, forward / loop-back / stub, order numbers, replay states | parallel labels |
| Replay | nested time bar, time / equal widths, zoom, all §8.4 keys, play | collapsing large runs, parallel lanes, live-trace hold |
| Details | step at focus, values, checks, params, all iterations | param editing, orphan re-attach |
| Host | message bridge stub, localStorage stand-in for the sidecar | recorded runs, stale banner beyond the line check, subscriptions to real channels |
| Data | sample trace generated in the page, `資料` dialog shows scan + trace | — |

Code layout in `template.html` (search for these headers): `1. Inputs`,
`2. Static scan`, `3. Model`, `4. Render`, `5. Interaction`, `6. Host bridge`.

## 17. Changes to the design doc

Two refinements found while building the template. Both are folded into
[`../step-map-and-hmi.md`](../step-map-and-hmi.md) (Semantics details):

1. **Static ranges respect C++ blocks.** The runtime boundary stays "next executed
   marker in the same scope". The static line range (for navigation, decorations and
   CodeLens) follows §2.2, so `取像` does not swallow the `if (!img) {` line of the
   branch after it.
2. **Entering `xi::each` closes the parent's open step.** Without this, `找零件`
   would stay open while the `part` loop runs and its `dt` would include all part
   iterations. Time between the loop start and the first inner marker belongs to the
   scope, not to a step.
