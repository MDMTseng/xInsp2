# Step map — work-package contract

> **Status: frozen for P0 → P3 on `feat/step-map` (2026-12-12).** This page is
> what the parallel work packages code against. It implements the lead's plan
> decisions D1–D12 (after the six-lens review) on top of the
> [2026-12-12 decisions](../step-map-and-hmi.md#decisions-2026-12-12).
>
> - Types in code: [`vscode-extension/src/stepMapContract.ts`](../../../vscode-extension/src/stepMapContract.ts)
>   (types only).
> - Executable reference of the trace format: [`ui-components/src/step-trace.mjs`](../../../ui-components/src/step-trace.mjs)
>   (decoder, `normalizeTrace`, `escapeName`).
> - Shared fixtures, used by both the C++ ctest and the node tests:
>   [`protocol/fixtures/step-map/`](../../../protocol/fixtures/step-map/).
>
> To change anything here, ask the lead. The change lands in this page, the `.ts`
> file, the decoder and the fixtures in one commit, before the code that depends
> on it.
>
> **Amended at the wave-1 integration (2026-12-12)** with the lead's rulings on the
> packages' proposals: live viewers get `full` (§2.5), `verdict.warn`, `.max_steps`,
> `xi::iter_label()` (P0); §2.9 and the `show.site` field (P1); `block` / `cond`,
> the rule-1 owning statement, adjacent literals, two markers on a line, the
> `scan-*` fixtures, `host.stale` (P2a); `init.stale` / `init.sel`, `openInstance`,
> CodeLens as a viewer, `stepMapLens.ts` (P2c); sticky notes kept on re-layout,
> amber focus, the 75 % zoom floor (P2b).

## Contents

1. [Identity and path grammar](#1-identity-and-path-grammar)
2. [Trace `xi.trace/1`](#2-trace-xitrace1)
3. [Static scan output](#3-static-scan-output)
4. [Webview ↔ host protocol](#4-webview--host-protocol)
5. [Layout file](#5-layout-file)
6. [Work packages and file ownership](#6-work-packages-and-file-ownership)
7. [Shared fixtures](#7-shared-fixtures)

## 1. Identity and path grammar

**The site is the identity (D1).** A step is the marker *site*: its file and
line. The trace and the scan are joined by `siteKey = "<file>:<line>"`, never by
path. A path is a display and binding name. This keeps a marker in a helper or an
`#include`d header joined correctly, and compares route-edge direction only
within one file.

| Term | Form | Example |
|---|---|---|
| file | relative to the script folder, `/` separators, never absolute; a file outside the script folder is its basename | `inspect.cpp`, `inc/steps.hpp` |
| line | 1-based; ranges inclusive | |
| time | integer µs (`t0`, `dt`); wall clock `ts` in ms since the Unix epoch | |
| concrete step path | `scope[i]/…/name[#n][~k]` | `slot[1]/part[0]/量測` |
| template path (`tpl`) | `scope/…/name[#n]`; the layout key and the panel's node id | `slot/part/量測` |
| check path | `<step path>:<check name>` | `slot[1]/part[1]/判定零件:寬度` |
| binding pattern | `[*]` for any iteration | `slot[*]/判定零件:寬度` |

- **Reserved characters.** Step, scope and check names must not contain
  `/ [ ] # : ~ |`. The scan warns (`name-chars`). The runtime never fails on
  them: it escapes each reserved character and `%` as `%XX` (upper-case hex,
  `escapeName()`).
- **Flat steps.** Only `xi::each` / `xi::each_parallel` create a level.
- **`#n` (duplicate names).** Assigned **per site, in source order** by the
  consumer, never per execution: the n-th site (n ≥ 2) with the same name in the
  same scope template is `name#n`. Source order = file path (code-unit order), then
  line. The scan is authoritative; a consumer without a scan (HMI) numbers the
  sites the trace lists, which can differ when an earlier duplicate did not run.
- **`~k` (occurrence).** A site that executes again inside the same iteration
  (a plain `for`/`while` retry loop, or a helper called twice from one scope) has
  occurrence `k` (1-based) in the trace; the path shows `~k` for k ≥ 2. The scan
  warns on markers inside non-`each` loops (`marker-in-loop`).
- **Reserved scopes and steps.** `<async>`: markers, shows and checks on a worker
  thread without an installed scope (outside `xi::each_parallel` / `xi::StepScope`);
  its path segment has no index (`<async>/name`). `<root>`: a check or show before
  the first step.
- **Names are UTF-8** from plain `"…"` literals (scripts compile with `/utf-8`).
  `u8"…"` is `char8_t[]` in C++20 and does not compile in `XI_STEP`.
- **Not run** is computed by the frontend **per site**: scan sites with no trace
  entry. It is **suppressed** (the node shows `unknown`, or `stale`) when the
  trace is truncated, the run crashed (`crashed`), or the scan is stale (a scanned
  file changed since the last compile).

## 2. Trace `xi.trace/1`

### 2.1 Envelope

One JSON object per run, the `"trace"` string entry of an expose pack on channel
`xi.steps` (`$seq` = `xi::run_id()`), and of the product-path pack (§2.5). The
`"schema": "xi.trace/1"` field replaces the unreleased phase-1 `"v": 1`; the
phase-1 parsers reject it (no silent collision), and the phase-1 consumers in the
extension were deleted (D12). `<xi-step-map>` (HMI) adapts it explicitly (§6).

### 2.2 Fields

Compact: tables (files, scopes, sites, check sites) plus index-encoded entries.
Types: `TraceWire` in `stepMapContract.ts`.

| Field | Form | Meaning |
|---|---|---|
| `schema` | `"xi.trace/1"` | |
| `level` | `summary｜full` | §2.5 |
| `run` | int | `xi::run_id()` (restarts per backend process) |
| `run_uid` | string | unique across restarts: `<process start id hex>-<run>` |
| `ts` | int ms | wall clock at guard construction |
| `ref` | `{rec?, frame?}｜null` | frame / record reference (what to open or re-run) |
| `phash` | string | FNV-1a 32 (8 hex) of the param values this run used; `""` if unknown |
| `file` | int | index into `files` of the entry script |
| `files` | `string[]` | file table |
| `scopes` | `[name, parent]` | scope table, `parent` -1 at the root |
| `sites` | `[file, line, name, scope]` | step sites that **executed** in this run, each once; `scope` -1 at the root |
| `csites` | `[file, line, name, code, unit?]` | check sites (`line` of the `xi::check` call); `code` defaults to 1 |
| `iters` | `[scope, chain, label, s]` | every iteration of every `xi::each` with its verdict; `chain` = indices from the outermost scope; `label` = the iteration label set by `xi::iter_label("A1")` inside the iteration, or `null`. **Never truncated.** |
| `steps` | `[site, chain, k, t0, dt, s]` | **one entry per execution**, append order (sort by `t0`, stable, for the sequence); `chain` = indices of the site's scope chain (`[]` at the root); `k` = occurrence |
| `checks` | `[csite, step, v, op, lim, ok]` | `step` = entry index; `op` ∈ `le ge lt gt eq in_range is_true`; `lim` `[lo, hi]` for `in_range`, `null` for `is_true`; `ok` 0/1 |
| `vals` | `[step, key, v]` | scalar shows (number, string, bool, small number array) |
| `shows` | `[step, key, t, w?, h?]` | index of non-scalar shows, `t` ∈ `image｜geom`; the payload travels on `xi.show:<path>` (§2.6) |
| `verdict` | `{code, msg, src, step, check, warn?}｜null` | §2.4; `null` on a crashed run; `warn: "check_failed_but_ok"` (D13) |
| `trunc` | `{steps?, checks?, vals?, shows?}` | dropped counts; absent when nothing was dropped |
| `crashed` | `1` | the run threw; sent at once through expose `publish_diag` |

Status codes `s`: `0 ran · 1 ok · 2 ng · 3 error`.

| Status | Step | Iteration |
|---|---|---|
| `error` | an exception left the step | a step under it errored |
| `ng` | a check in the step failed, or the verdict's NG was written while it was open | a step under it is `ng` |
| `ok` | it has checks and all passed | a step under it is `ok` |
| `ran` | executed, no checks, no NG | otherwise |

Merge precedence: `error > ng > ok > ran`. There is **no `params[]`** in v1 (it
needs a core `Param::get` hook no phase builds); `phash` identifies the param set.

### 2.3 Truncation

The guard's arena has fixed capacity (§2.7). When it is full, ordinary entries are
dropped (the earlier ones are kept) and counted in `trunc`. These are **never
dropped**, from a reserved tail:

- the first failing check (also kept outside the arena, D4) and its step;
- every `error` step;
- the step the verdict points to;
- every iteration verdict (`iters` is a separate, uncapped-in-practice table).

### 2.4 Verdict (D4)

- The guard counts **every** verdict write of the run (`xi::ok/ng/result`,
  including on worker threads) through the `xi::detail` result observer. No hash
  table, no lost writes.
- `auto_verdict` (default on) writes **only if the script made zero verdict
  writes**:
  - a failing check → `xi::ng(code, msg)` from the **first failing check in
    execution order**, `src: "check"`;
  - no failing check → `xi::ok(1, "OK")`, `src: "auto"`.
- If the script wrote anything, the guard never writes (not even OK);
  `src: "script"`, `code`/`msg` = the script's last write. A mismatch with the
  first failing check (script OK + failing check, or script NG + all passed) is
  **logged** (WARN), not changed.
- `auto_verdict = false` and no script write → `src: "none"`, `code` 0, `msg` "".
- `verdict.step` = the step entry that was open when the deciding write happened
  (for `src: "check"`, the failing check's step). The UI selects that node, so an
  explicit NG from the script still points at a step. `verdict.check` = the first
  failing check's entry, if any.
- `msg` of a check verdict: `<check path> <v> <failed rule>`, the rule as in the
  template's `ruleText(op, lim, false)`: `> 0.22`, `∉ [5.80, 6.20]`, `≠ 2`. Example:
  `slot[1]/part[1]/判定零件:寬度 6.31 ∉ [5.80, 6.20]`.
- A crashed run writes no verdict (the host records `XI_SYS_CRASHED`) and runs no
  auto verdict on unwind.
- **Script OK + a failing check (D13).** The explicit verdict wins, loudly: the
  trace's verdict carries `warn: "check_failed_but_ok"` (the `run_result` cannot
  carry details without a core change), the UI marks the run amber
  (「check 失敗但判定 OK」) and focuses the failing check, and the guard logs it
  at most once per 2 s per check site. For the level and rate rules (§2.5) such a
  run counts as NG.

### 2.5 Levels, rate, product path (D3)

`XI_TRACE_RUN({...})` options (P0/P1):

| Option | Default | Meaning |
|---|---|---|
| `.auto_verdict` | `true` | §2.4 |
| `.level` | `xi::trace::summary` | `off｜summary｜full` for an OK run on the **product path**. A live viewer (anyone subscribed to `xi.steps`: the panel, CodeLens) always gets `full`. `off` is truly off: nothing is sent, not even for NG or a crash |
| `.full_on_fail` | `true` | an NG or error run is always `full` |
| `.ok_max_hz` | `10` | producer-side rate limit for OK runs; NG and error runs are always sent |
| `.product_sink` | none | an instance name: the guard also pushes the trace pack there every run (respecting level and rate), so `record_save` and the HMI NG log receive traces with nobody watching |
| `.max_steps` | `0` | step-entry cap of the arena (`0` = the built-in cap, 2048); `trunc` counts what is dropped (§2.3) |

`summary` = the full header and tables, `iters`, `verdict`, the first failing
check and its step, every `error`/`ng` step. `full` = everything. The `xi.steps`
expose push stays subscription-gated and is always `full`; with a viewer and a
product sink at different levels the guard encodes twice (one pack each).
`level: off` sends nothing but still writes the verdict. P3 recorded replay reads
the product-path packs; per-iteration images for replay are out of scope for v1
(values only).

**Known v1 gap: a crashed run's trace never reaches the product sink.** The host
drops a crashed run's staged pushes, and the crash path is the live
`publish_diag` only, so `record_save` and the HMI NG log get no trace for a crash
(accepted, lead ruling; see the design doc's known issues).

### 2.6 Transport, images, expose

- Gating: expose publishes an atomic **generation** through its interface; the
  script re-queries `subscribed` only when the generation changes (no exchange per
  probe). Subscriptions are ref-counted per `owner` with a `session` id (phase 1).
- `xi.show:<concrete step path>` image shows reuse the ui-egress path, gated by
  interned site ids and an integer matcher. Exact paths only: `[*]` wildcards are
  deferred to P4 (D13).
  Every image carries the `run_uid` and `seq` of its trace; a viewer never shows an
  image under another run's values. expose evicts a show channel's retained frame
  on unsubscribe.
- Crash path: `publish_diag` sends a preformatted buffer; no allocation on unwind.
- These expose additions (`subscribed` + generation, owner ref-count,
  `publish_diag`) are a recorded deviation from "one expose addition".
- The interface P0's header calls is §2.9.

### 2.7 Runtime state (P0, for reference)

Arenas come from a DLL-global pool, claimed atomically and capped; a
`thread_local` pointer names the current arena + scope. Every append checks a
run-generation stamp, so late async writes are dropped. An iteration opens in
`operator*` (no phantom `slot[N]`); `xi::each` owns rvalue ranges. No allocation on
the steady-state path; no subscriber → no build and no pixel copy.

### 2.8 Examples

`protocol/fixtures/step-map/template-sample/trace.json` (nested `xi::each`,
normalized: `run`, `run_uid`, `ts`, `t0`, `dt` zeroed), abridged:

```jsonc
{
  "schema": "xi.trace/1", "level": "full", "run": 0, "run_uid": "", "ts": 0,
  "ref": null, "phash": "", "file": 0,
  "files": ["inspect.cpp"],
  "scopes": [["slot",-1],["part",0]],
  "sites": [[0,10,"取像",-1],[0,20,"定位口袋",0],[0,24,"找零件",0],[0,29,"量測",1],
            [0,33,"判定零件",1],[0,37,"數量檢查",0],[0,41,"回報",-1]],
  "csites": [[0,34,"寬度",2],[0,38,"零件數",3]],
  "iters": [[0,[0],"A1",1],[1,[0,0],null,1],[1,[0,1],null,1],[0,[1],"A2",2], …],
  "steps": [[0,[],1,0,0,0],[1,[0],1,0,0,0],[2,[0],1,0,0,0],[3,[0,0],1,0,0,0],[4,[0,0],1,0,0,1], …],
  "checks": [[0,4,6.01,"in_range",[5.8,6.2],1], …, [0,13,6.31,"in_range",[5.8,6.2],0], …],
  "vals": [[0,"exposure_us",1200],[1,"score",0.94], …],
  "shows": [[0,"img","image",1280,960]],
  "verdict": { "code": -2, "msg": "slot[1]/part[1]/判定零件:寬度 6.31 ∉ [5.80, 6.20]",
               "src": "check", "step": 13, "check": 4 }
}
```

Decoded (`decodeTrace`): step 3 is `slot[0]/part[0]/量測`, `tpl` `slot/part/量測`,
`siteKey` `inspect.cpp:29`. `補光重拍` (line 15) has no entry: not run.

`crash/trace.json`: four steps, the last `[3,[0,0],1,0,0,3]` (`error`),
`"crashed": 1`, `"verdict": null`, iterations `slot[0]` and `part[0]` = error.

`trunc/trace.json`: an 8-entry step arena. Entries 0–7 plus the first failing
check's step (the verdict step) survive, `"trunc": {"steps": 12, "vals": 7,
"checks": 4}`, all 8 iterations kept.

**Size (measured, template sample, 21 executions):** expanded per-entry JSON
3,478 B; `xi.trace/1` 1,557 B (`gen-fixtures.mjs` prints both). Real encoder (P0,
ctest `xi_step`): the same run 1,525 B; 150 step entries + 50 checks + 100 vals
(`slot` × 3 steps) 7.1 KB at `full`, encoded and pushed in 25–39 µs.

### 2.9 Transport interface (P1 ↔ P0)

P1 ships the script side of the transport as `backend/include/xi/xi_step_transport.hpp`
(namespace `xi::step_tx`) plus the plugin-safe `xi_expose_gate.hpp`. P0's
`xi_step.hpp` calls it at the edges; it never touches the arena. All of it is
script API + plugin exchanges: no core change.

| P0 calls | When | Cost / effect |
|---|---|---|
| `Gate& g = gate(XI_STEP_SINK)` | once (cache the reference) | cold |
| `g.sync()` | once per run, at guard construction | one acquire load + compare; an exchange (`subscribed`, prefix `xi.`) only when expose's gen moved |
| `g.steps_wanted()` | at flush | as `sync()`; `true` without a gate word (fail open) |
| `g.any_show()` | every image show | one relaxed load; `false` → index entry only, no copy |
| `g.match_show(ShowSite{step, k, depth, scope[], idx[]})` | image show while `any_show()` | compares raw names to the escaped subscribed paths (no allocation); returns a `ShowMatch` (holds its snapshot) |
| `push_show_image(match, key, run, run_uid, site, img)` | a matched show | **the only pixel copy**: one pack to `xi.ui.egress` (`$channel`, `$key`, `$seq`, `run_uid`, `site`, image) |
| `plan_run(Policy{level, full_on_fail, ok_max_hz, product_sink}, Outcome, steps_wanted, Rate&, now_us)` | at flush | → `Plan{level, live_level, live, product}`; `level` is the product sink's, `live_level` is `full` whenever `live`; level `off` sends nothing; NG/error are never rate-limited; the rate slot is used only when something is sent |
| `build_trace_pack(json, run, run_uid, level, verdict)` + `push_trace(sink, pack)` | `plan.send()` | staged push to `XI_STEP_SINK` (`plan.live`, at `live_level`) and `product_sink` (`plan.product`, at `level`) |
| `format_diag(buf, cap, json, run, run_uid)` + `publish_diag(sink, buf, reply, cap)` | crashed run, during unwind | preformatted into P0's buffer, sent through the raw exchange door; no allocation on the script side |
| `format_run_uid(buf, cap, run)` | guard construction | `"<16 hex DLL nonce>-<run>"` (D13) |

Gate word (D5): expose answers `{command:"gate"}` with the address of a
never-freed `xi::ExposeGateWord {magic, dead, gen}` (process heap; it outlives the
instance and the DLL). `gen` bumps after every change of the subscribed set; a
destroyed instance sets `dead` and bumps `gen`, and the gate re-acquires.

Trace pack (live and product): `$channel "xi.steps"`, `$seq`, str `trace`, str
`level`, str `run_uid`, i64 `verdict` (the run's code; consumers filter or
coalesce without parsing the trace). A crashed run reaches only the live channel
(`publish_diag`); the host drops its staged pushes, so the product sink gets no
crashed traces in v1.

Image frame (ui-egress → expose → WS, XEX1-v3): channel `xi.show:<path>`,
`seq` = run, image entry named after the show key, str `key`, `run_uid`, `site`.
`site` is the **step's** `siteKey` (`file:line` of its marker). The decoder is
`step-trace.mjs` `showFromFrame`; `showBelongsTo(show, trace, siteKey?)` is the
D6 rule (same `run_uid` and `seq`, and the node's site when given).

`#n`: the runtime cannot know a site's source-order duplicate number, so the
matcher ignores `#n` in a subscription: `xi.show:slot[1]/量測#2` matches every
site named `量測` in `slot[1]` and publishes on that channel. The image's `site`
lets the viewer drop the other site's image; the panel's `show` message carries
`site` too (§4).

## 3. Static scan output

**One scanner (D7):** `ui-components/src/step-scan.mjs`, used by the extension
host, the webview and the export lint. Input: the sources from
`stepMapSources.ts` `collectStepSources()` (entry script + project `#include`
closure: quoted, `<…>` via `include_dirs`, bounded by the project root), with
files already made script-relative. Output: `ScanModel` (`stepMapContract.ts`).

```ts
interface ScanModel {
  v: 1; file: string; files: string[];
  steps:  { name; tpl; scope: string | null; file; line; endLine; uses: string[]; branch: boolean; loop: boolean; ord: number;
            block?: number; cond?: true }[];
  scopes: { name; tpl; parent: string | null; file; line; endLine; parallel: boolean }[];
  items:  { step: string /* tpl or "<root>" */; kind: 'check' | 'show'; name; code?: number; file; line }[];
  uses:   { instance; step: string | null; file; line }[];
  warnings: { code: ScanWarningCode; file; line; msg; key?; args? }[];
}
```

- **Warning text (D14):** `key` + `args` name the message in
  `ui-components/src/step-i18n.mjs` (`args` may nest `{key, args}`); `msg` is
  that text in the scanner's `opts.lang` (default zh-TW; the host passes its UI
  language). Views render `warningText(w, lang)`, so a language switch never
  needs a rescan. User names inside `args` are never translated.

- **Lexer:** based on phase-1 `maskSource` (comments and string contents blanked),
  aware of parentheses and the preprocessor; `#if 0` regions are ignored.
- **`xi::each`** is accepted only as `for (… : xi::each("name", …)) {`; any other
  form is a warning (`each-form`) and creates no scope.
- `line`/`endLine` of a step follow [spec §2.2](./spec.md#22-static-line-range-the-rule);
  a scope runs from its `for` line to its block's closing `}`. Rule 1 measures at
  the **statement that owns a block** (the `if`/`for`/`while`/`switch`/`try` line,
  an `else` chain with its `if`), not at the `{`, so Allman braces are not
  swallowed. More range ends in the same block: a `case`/`default` label (before
  it), `xi::step_end()` (on its line), and an unbraced body
  (`if (x) XI_STEP("a");`) ends with its own statement.
- **Literals.** Adjacent literals are joined as the compiler does
  (`"a" "b"` → `ab`); escapes are decoded to UTF-8.
- `(file, line)` of a step is its site: the join key to the trace.
- `name` carries `#n` (§1); `tpl` likewise.
- `uses`: `xi::use("…")` instances inside the step's range, unique, first-appearance
  order (they replace the Pipeline Graph, as node badges).
- `branch`: the marker sits in a nested C++ block of its scope (auto layout fans
  branches out side by side). `loop`: inside a non-`each` loop.
- `block` (branch steps only): one id per C++ block / `switch` arm / unbraced body
  the marker sits in; steps with the same id are one arm and stack in one column.
- `cond: true`: the marker sits in a later branch of an unknown `#if`/`#ifdef`
  (the scan follows the first branch's braces; the marker is kept).
- Warning codes: `name-not-literal`, `name-chars`, `duplicate-name`,
  `duplicate-scope`, `check-no-code`, `no-trace-run`, `item-before-step`,
  `each-form`, `marker-in-loop`, `unsupported-syntax` (raw strings, digit
  separators, markers from other macros, **two markers on one line** — `file:line`
  can no longer tell them apart), `unbalanced-braces`. They go to the
  Problems panel (collection `xinsp2.steps`) and the panel's toolbar count.
  Messages are in Traditional Chinese, like the rest of the step map UI.
- **Stale (`host.stale`).** `StaleTracker` (`stepMapSources.ts`) hashes the scanned
  texts when a compile finishes; `host.stale` is true while any scanned file
  (or an unsaved editor buffer) differs. It feeds `scan.stale` / `init.stale`.
  False until one compile has been seen in the session.

**Expected result for the template's sample** (`template-sample/scenario.cpp` →
`template-sample/scan.json`; P2a must match these fields exactly, extra fields
allowed):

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

No warnings. (The why-column is spec §2.2.)

## 4. Webview ↔ host protocol

All extension-side traffic goes through `StepMapHost` (`stepMapHost.ts`, D8). The
panel never talks to the backend. Node identity in messages = the scan `tpl`
(unique per site). Types: `HostToPanel`, `PanelToHost`.

Host → panel:

| `type` | Payload | When |
|---|---|---|
| `init` | `{file, scan, trace?, layout?, conn, stale, sel, lang, followNg}` | after `ready`; `stale` as in `scan`; `sel` = `host.view.sel` (a CodeLens click that opened the panel is not lost); `lang` = `zh-TW｜en` (D14); `followNg` = setting `xinsp2.stepMap.followNg` (spec §5.3) |
| `scan` | `{file, scan, stale}` | edit (debounced 300 ms), save, recompile; `stale` = a scanned file changed since the last compile |
| `trace` | `{trace: TraceWire, origin: live｜recorded, label?}` | new run (the panel coalesces to ≤ 10 Hz), recorded run opened; the panel decodes with `step-trace.mjs` |
| `layout` | `{layout}` | sidecar changed outside the panel |
| `select` | `{tpl｜null, reveal, from: codelens｜cursor}` | CodeLens click (`reveal` true: scroll the node into view) or editor cursor move (the host maps the line to a site through the scan, debounced 100 ms) |
| `conn` | `{conn: idle｜live｜nosink｜stale, note?}` | connection / subscription state; `stale` keeps the map, dimmed |
| `reset` | `{why}` | recompile, project switch, backend reconnect: drop trace state |
| `lang` | `{lang: zh-TW｜en}` | `xinsp2.stepMap.language` changed (D14): re-word every string; a `conn` with the note in the new language follows |
| `followNg` | `{on}` | `xinsp2.stepMap.followNg` changed (settings, another window, or the panel's own toggle written back) |
| `activity` | `{from: cursor}` | the editor cursor moved by keyboard / mouse in a scanned file (`host.noteActivity`; any line, also inside the selected step): pauses follow NG (spec §5.3) |
| `show` | `{runUid, seq, path, key, w, h, image, site}` | subscribed image arrived; `image` is a data URL; dropped unless `runUid` matches the shown trace, and (when `site` is set) unless `site` is the node's `siteKey` (§2.9 `#n`) |

Panel → host:

| `type` | Payload | Host action |
|---|---|---|
| `ready` | `{file}` | send `init` |
| `reveal` | `{file, line, endLine, preserveFocus}` | `host.requestReveal` → the editor side (`onDidRequestReveal`) reveals + bars the range |
| `saveLayout` | `{file, text}` | write the sidecar (text already formatted, §5) |
| `subscribe` | `{channels: ["xi.show:<path>", …]}` | `host.setShowChannels`: replace the panel's `xi.show` subscriptions, debounced 120 ms, sent to expose as subscribe / unsubscribe diffs (owner `vscode.stepMap`, the host's session); images that arrive become `show` |
| `openRecorded` | `{}` | recorded-run picker (after D3's product path) |
| `rerun` | `{ref}` | re-run the trace's frame (`ref` from the trace) |
| `focus` | `{focus: {scopeTpl: index｜null}}` | `host.setView({focus})`: CodeLens text follows the focused iteration |
| `select` | `{tpl｜null}` | `host.setView({sel})`: selection decoration |
| `playhead` | `{playhead: {pos, path, tpl, siteKey}｜null}` | `host.setView({playhead})`: replay decoration + CodeLens; `null` leaves replay |
| `openInstance` | `{instance}` | D9 overview node clicked: `xinsp2.openInstanceUI(instance)` opens that instance's webUI (Alt+click reveals its `xi::use` line instead) |
| `lang` | `{lang, probe}` | answer to `init` / `lang` (D14): the language rendered + a few rendered labels; logged for the E2E (`xinsp2.stepMap.__test`) |
| `followNg` | `{on}` | the toolbar's follow-NG toggle: write `xinsp2.stepMap.followNg` (workspace when a folder is open, else user) |

Panel → host view messages are throttled to 10 Hz during playback. The
`xi.steps` subscription is the host's (owner `vscode.stepMap`), acquired while any
viewer is open. Viewers: the panel (`'panel'`) and, by default, the CodeLens
(`'editor'`, while a scanned script with markers is visible; setting
`xinsp2.stepMap.codeLens` turns the lenses and this viewer off).
`host.hasViewer(id)` tells whether a viewer holds it (the cursor → `select` sync
runs only while the panel does). A live viewer always receives `full` traces (§2.5).

Panel behaviour fixed by the lead (P2b):

- An amber run (`warn: check_failed_but_ok`) opens on the failing check, not on
  `verdict.step`.
- Follow NG (spec §5.3): the follow and its 5 s pause live in the webview
  (`FOLLOW_PAUSE_MS` in `panel.mjs`); the host only carries the setting
  (`init.followNg`, `followNg` both ways) and editor cursor `activity`.
- First open auto-fits the map, never below 75 % zoom (readability); the user can
  zoom further out.
- Pure helpers shared by panel and editor live in `stepMapLens.ts` (no `vscode`
  import): CodeLens texts, focus, line → step, `instanceOverview(scan)` (the D9
  node list the panel draws) and `useBadges(scan)` (the `xi::use` badges per node).
- Deferred: a scope reveal message for an `xi::each` CodeLens click (it selects
  the scope's first step for now).

## 5. Layout file

`<script stem>.layout.json` next to the script (`inspect.layout.json`). Types:
`LayoutV1`. Example: `template-sample/layout.json`.

- Keys sorted at every level (code-unit order), integers only (round on write),
  2-space indent, UTF-8 without BOM, raw characters (no `\u` escapes), trailing
  newline.
- `nodes` keyed by `tpl` (with `#n`). Frames are never stored.
- A key with no scanned step is an **orphan**: kept in the file. (The re-attach
  UI and sticky notes are deferred, D10; `notes` is kept as read, also by
  「依程式排版」, which re-lays out the nodes only.)
- A step with no key: placed by auto layout, dotted until moved, written on the
  next save.
- Written 500 ms after the last drag; the host ignores the change event it caused.
- Missing file → auto layout (spec §9.3; `if/else/switch` branches side by side);
  the file is created on the first drag.

## 6. Work packages and file ownership

One owner per file. A package that must touch a file it does not own asks the
owner or the lead. Each package updates the docs for its work in the same commit,
and its `docs/testing.md` rows. Generated bundles (`hmi/lib/`,
`vscode-extension/media/xi-components.esm.js`) are never hand-merged: rerun
`npm run build` in `ui-components/` after a merge.

| WP | Scope | Owns (create / edit) |
|---|---|---|
| **P0′** (lead, done) | this contract; D12 deletions; `stepMapHost.ts` | `docs/roadmap/step-map-ui/contract.md`, `vscode-extension/src/stepMapContract.ts`, `protocol/fixtures/step-map/**` (P0 adds compile cases, §7), `vscode-extension/src/stepMapHost.ts` (later edits: P2b panel side, P2c editor side, reviewed by the lead) |
| **P0** header | §1 runtime rules, §2.3–2.5, §2.7: arena pool, `t0/dt`, scope stack, `xi::each`/`each_index`, `step_end`, `xi::step(name, fn)`, `~k`, escaping, `check`/`show` (index only), `XI_TRACE_RUN(opts)` + `XI_STEP_RUN` alias (one release), verdict counting + auto verdict, `ran/error`, `<async>`, `each_parallel`/`StepScope`, the C++ encoder of `xi.trace/1` | `backend/include/xi/xi_step.hpp`; `backend/include/xi/xi_result.hpp` (observer); `backend/tests/test_xi_step.cpp` + its CMake lines (incl. the fixture runner, §7); `docs/guides/write-a-script.md` § Step markers; design doc § Script API … Hot path cost |
| **P1** transport | §2.5 levels/rate/product path, §2.6 (generation gating, `xi.show` via ui-egress, `run_uid`/`seq` on images, eviction; wildcards deferred, D13), crash path, §2.9, E2E | `toolbox/expose/**`; `toolbox/ui_egress/**` (show path); `qa/qa_steps/**` (the P1 E2E); `hmi/demo/inspect.cpp`; `ui-components/src/step-trace.mjs` (+ `.d.mts`, `test/step-trace.mjs`) from here on; new `backend/include/xi/xi_step_transport.hpp`, `backend/include/xi/xi_expose_gate.hpp`, `backend/tests/test_xi_step_transport.cpp` + its CMake lines |
| **P2a** scan | §3 | `ui-components/src/step-scan.mjs` (+ `.d.mts`); `vscode-extension/src/stepMapSources.ts` (move the lexer out to `step-scan.mjs`); new `vscode-extension/src/stepMapDiagnostics.ts` (called from `stepMapHost.ts` `rescan()`, one line, lead review); `vscode-extension/test/step_map_sources.test.mjs`; new scan tests over `protocol/fixtures/step-map/*`; the scan-only cases `protocol/fixtures/step-map/scan-*` |
| **P2b** panel + layout | webview from `template.html` minus the code pane, §4 panel side, §5, the shared model (template § 3, join by site, not-run per site with the §1 suppression), D11 (themes, fit/zoom, capped grids, keyboard) | `vscode-extension/src/stepMapPanel.ts` (re-adds `xinsp2.openStepMap`, view type `xinsp2.stepMap`, serializer, `package.json` contribution for those two only); new `vscode-extension/media/step-map/**`; new `vscode-extension/src/stepMapLayout.ts`; new `ui-components/src/step-model.mjs` (+ `.d.mts`; pure, shared with the HMI later); panel tests + E2E; `docs/guides/extend-the-ui.md` § Step map |
| **P2c** editor + Pipeline Graph | CodeLens in `InstanceCodeLensProvider` (spec §6), decorations (selected, replay), cursor → `select`, Problems wiring; **remove the Pipeline Graph** with **D9's fallback**: a script with no `XI_STEP` markers gets an instance overview (the `xi::use` instances as plain nodes, no wires) in the step map panel (P2c supplies the node list from `scan.uses`, P2b renders it); dataflow edges are dropped; a separate core-minimization commit deletes the `graph_capture` / `graph_snapshot` core commands + docs | `vscode-extension/src/stepMapDecorations.ts`; new `vscode-extension/src/stepMapLens.ts` (pure); `vscode-extension/src/instanceCodeLens.ts`; `vscode-extension/src/extension.ts` (Pipeline Graph removal; the step map lines stay as P0′ left them); `vscode-extension/package.json` (except P2b's two contributions); backend `graph_capture`/`graph_snapshot` code + tests + `docs/reference/ws-protocol.md` rows; Pipeline Graph docs |
| **P3** route + replay | spec §7/§8 (route lines, in-memory replay of live runs); recorded replay only after P1's product path | after P2b merges: the P2b webview files and `ui-components/src/step-model.mjs` (edges, sequence nav) pass to P3 |

Kept: `<xi-step-map>` (`ui-components/src/components/xi-step-map.mjs`) and its
phase-1 model `ui-components/src/step-map.mjs`, as the seed of the P4 `flow` card
(rewritten on the new model in P4). Until then `parseTraceJson` **adapts** an
`xi.trace/1` trace explicitly (decoded with `step-trace.mjs`, flattened to one
`{p, f, l, s, x?}` per execution, `ng`/`error` → `ng`), so the HMI demo's steps
card stays live (integration fix, wave 1). Any other unknown shape is still
rejected.

Deferred (D10): `each_parallel` lanes on the time bar (`<async>` only), geometry
overlays, §14 perf targets beyond a measured budget, orphan re-attach UI and
sticky notes, P4 HMI.

Merge order into `feat/step-map`: P0 → P1 → P2a → P2c → P2b → P3 (the integrator
rebases where needed). P2a/P2b/P2c develop against the fixtures, not a live P0.

## 7. Shared fixtures

`protocol/fixtures/step-map/<case>/` (D7). The same files drive the C++ ctest
(`xi_step`) and the node tests, so both sides of the contract are tested against
one truth.

| File | Content |
|---|---|
| `case.json` | `{name, about, source, compile, input?, scan?, trace?, layout?, expect?}` |
| `scenario.cpp` | the script text. With `compile: true` it must compile in the ctest harness (only `xi_step.hpp` API + plain C++, data from `input`); with `compile: false` it is scan-only |
| `scan.json` | expected scan (fields of §3; extra fields allowed in the actual) |
| `trace.json` | expected `xi.trace/1`, stored **normalized**: `normalizeTrace()` zeroes `run`, `run_uid`, `ts`, `t0`, `dt` (order is in the arrays) |
| `layout.json` | a layout file in the §5 format |

- C++ side: P0's runner compiles every `compile: true` case into the test binary,
  runs it with `input`, normalizes and compares to `trace.json` byte for byte
  after a JSON parse.
- Node side: `ui-components/test/step-trace.mjs` decodes every case's trace; P2a
  compares its scan to `scan.json`; P2b feeds `trace.json` + `scan.json` to the
  model.
- `gen-fixtures.mjs` regenerates `template-sample`, `crash` and `trunc` from
  `template.html` (`compile: false`; the template's helpers are not real C++).
  P0 adds `compile: true` cases (at least: nested each with a skipped first
  duplicate, a retry loop `~k`, an exception, `<async>`, a verdict written by the
  script).

| Case | What |
|---|---|
| `template-sample` | `slot` × `part`, `補光重拍` not run, NG -2 on `slot[1]/part[1]` |
| `crash` | exception in `slot[0]/part[0]/量測` |
| `trunc` | an 8-entry arena; key entries kept |
| `template-run` (compile) | a compilable twin of the template sample (same marker / check lines, `#line` keeps `inspect.cpp`); must reproduce `template-sample/trace.json` |
| `template-trunc` (compile) | the twin with `input.max_steps: 8`; must reproduce `trunc/trace.json` |
| `template-crash` (compile) | the twin throwing in the first `量測`; must reproduce `crash/trace.json` (via `publish_diag`) |
| `dup-skip` (compile) | nested `xi::each`, two `量測` sites, the first never runs; an empty inner range |
| `repeat` (compile) | a retry loop (`對位~2`, `~3`) and a helper step called twice at the root and once per `slot` iteration |
| `async` (compile) | an unscoped `xi::async` task (`<async>/背景統計`) and a `StepScope` task (`slot[1]/子工作`) |
| `script-verdict` (compile) | the script writes `xi::ok` while a check fails: `src: script`, `warn: check_failed_but_ok` |
| `scan-*` (scan only, P2a) | the scanner's edge cases, each with a `scan.json` golden (`compile: false`, the C++ runner skips them): `scan-allman`, `scan-lexer`, `scan-each-forms`, `scan-helpers`, `scan-switch`, `scan-one-line`, `scan-macros`, `scan-multifile` (`#n` across files), `scan-loops-dups`, `scan-ifdef` (`cond`), `scan-namespace`, `scan-no-trace-run`. Regenerate after a reviewed scanner change: `UPDATE_SCAN_FIXTURES=1 node --test test/step-scan.mjs` in `ui-components/` |

The compiled template twin (`template-run`, `-crash`, `-trunc`) has its own
`template-run/scan.json`: its `回報` has no `xi::use` line, so its range and `uses`
differ from `template-sample/scan.json`.

A `compile: true` scenario is `#include`d by path into `backend/tests/test_xi_step.cpp`
(register it in `kScenarios` there) inside `XI_INSPECT_ENTRY(t, frame)`, where `t`
reads `input`: `t.image()` (`input.image` `[w, h]`), `t.slots()` (`input.slots`
`[{label, score, parts[]}]`), `t.nums("key")`, `t.num("key")`, `t.maybe_throw()`
(throws on call number `input.throw_at`); `input.max_steps` sets the step cap.
