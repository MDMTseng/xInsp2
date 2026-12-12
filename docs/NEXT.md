# NEXT — pick up here

> **Scope:** the one page a fresh session reads to continue xInsp2 development.
> It *links*, it does not restate. Snapshot taken 2026-12-12 after the project
> was idle since 2026-07-31; every fact below was checked against the repo that
> day unless marked *(unverified)*. Refresh this page when you finish a work arc.

## 1. Where things stand

| Fact | Value (how verified) |
|---|---|
| Branch model | `master` == `polaris2_main` == `origin/master` == `origin/polaris2_main` @ `cad2572` (`git rev-parse`). The old "polaris never merges to master" rule ended at the 2026-07-31 cutover (merge `c91b142`); `master` is the only line now. |
| C ABI | `XI_ABI_VERSION 12` (`backend/include/xi/xi_abi.h:164`) — v12 = THE CUT: Record path deleted, plugin data plane = the `xi.pack@1` door only. Contract: [`reference/c-abi.md`](./reference/c-abi.md). |
| WS command surface | **50** commands in `g_cmd_table` (`backend/src/service_main.cpp:289`). Per-command handler/file map: [`backend/src/MAP.md`](../backend/src/MAP.md). |
| The gate | `python tools/gate.py` — 8 stages in order: `docs` → `build` → `sdk` → `ctest` → `fixtures` → `live` → `qa` → `fuzz` (`STAGE_ORDER`, `tools/gate.py:103`). CI runs the same script. Node/extension suites are **outside** the gate (see [`testing.md`](./testing.md)). |
| Downstream consumer | The measurement app lives in `../integration_test` (sibling of this repo): a calibrate → shape-match → measure lane that builds against the **main checkout** `../xInsp2` and plugins from `../plugins`. It does not edit xInsp2 — its friction arrives as bug reports/requests. Start at its `README.md`. Don't break the main checkout under it: work in a pool worktree (§5). |

## 2. How to start a session

Read, in this order:

1. [`agent/collaboration-charter.md`](./agent/collaboration-charter.md) — philosophy + when to escalate to CT (frozen ABI/command surface, business logic in core, streaming boundary, deleting CT-added-but-unadopted things). Talk to CT in Chinese; code/commits/docs in English.
2. [`overview.md`](./overview.md) — the mental model (~20 min).
3. [`agent/NAVIGATION.md`](./agent/NAVIGATION.md) + [`backend/src/MAP.md`](../backend/src/MAP.md) — "find X → do Y" for the backend.
4. [`roadmap/known-issues.md`](./roadmap/known-issues.md) — what is still open.
5. The numbered design docs in [`new_gen/`](./new_gen/README.md) only as needed (14 = capability plane, 30 = blob plane, 37 = pluginlets, 25/26 = red-team ledger).

Build/test: [`../CONTRIBUTING.md`](../CONTRIBUTING.md) (first build + gate flags) → [`guides/build-and-run.md`](./guides/build-and-run.md) → [`testing.md`](./testing.md). Fresh machine: `tools/setup-windows.ps1`.

**Build gotchas not yet written down in the guides** (doc gap — fold into `guides/build-and-run.md` when next touched):

- `gate.py` configures `backend/build` with **Ninja Multi-Config** (`tools/gate.py:171`), but the guides show `cmake ... -A x64` (Visual Studio generator). Mixing them makes gate wipe the build dir on the generator switch (`_ensure_fresh_cache`). Set `XINSP2_CMAKE_GENERATOR="Visual Studio 17 2022"` to keep VS.
- Ninja does not set up MSVC itself: the shell must have the **vcvars64** environment (INCLUDE/LIB/PATH) or the build fails with `C1083 cannot open 'windows.h'`. Import vcvars into a PowerShell session; `cmd.exe /c` from Git Bash tends to hang.
- ccache (`backend/CMakeLists.txt`, optional) keys on absolute source path, so every worktree has its own cold cache.
- Never pipe `cmake --build`/`ctest` into `tail` (masks the exit code). Check that ctest's "Test project" line names *your* worktree — a stale `build/` can point at another checkout.
- Perf-labelled ctests (`perf_hotpath`, …) false-fail when the machine is loaded; re-run alone before calling it a regression.

## 3. Decisions waiting on CT

Product calls — **don't decide them**; bring options. Each was checked as still open on 2026-12-12.

1. **GraphCapture: re-hook vs retire.** The `graph_capture`/`graph_snapshot` commands and `xi_graph_capture.hpp` are wired, but `GraphCapture::record()` has no call site since v12, so `graph_snapshot` is always empty (`ws_graph_capture.test.mjs` is skipped). Options: (a) re-hook on the pack funnel + build zero-copy pack-handle adoption (the known-issues framing); (b) a provenance-driven recorder off the `$src`/`$prov` stamps, which needs no adoption feature *(proposed in a prior session, not written in the repo)*; (c) retire the surface (removes 2 commands = frozen-surface change). Home: [`roadmap/known-issues.md`](./roadmap/known-issues.md) ("GraphCapture recorder orphaned").
2. **Toolchain build-time carve.** Proposal: a CMake profile `XINSP2_BUILD_TOOLCHAIN=OFF` that builds a production exe with no runtime compiler/JIT/PCH/hot-reload, i.e. a two-exe dev/prod split. That removes the compile-subprocess bug family from production. The Engine pimpl accessor seam it needs has landed. It is **parked as CT's call**. Doc 01 explicitly defers dev/commission/prod tiers ([`new_gen/01-xinsp3-architecture.md`](./new_gen/01-xinsp3-architecture.md)). No repo doc yet; this line is its only home until decided.
3. **Branch / worktree cleanup** (§5): delete the 277 merged local branches + 9 merged remote topic branches? Keep `polaris2_main` as an alias or retire it? Drop the main-checkout `stash@{0}` (2026-06-30, generated `hmi/lib/xi-components.esm.js`)?
4. **Report-envelope SDK headers** (`xi_mp_build.hpp`, `xi_pack_report.hpp`; still 0 consumers): adopt or delete. CT added them on purpose. Home: [`roadmap/burr-round2.md`](./roadmap/burr-round2.md) §Deferred, convention [`new_gen/27`](./new_gen/27-report-envelope-convention.md).
5. **Machine-autoload default.** Lib-plugin autoload is still deployment-gated (`--autoload-lib` / `XINSP2_AUTOLOAD_LIB`, default OFF; `service_main.cpp:661`). Since v12 deleted the core stb decode fallback, the open question is whether to promote it to declared config / default-on. Home: [`new_gen/14`](./new_gen/14-lib-plugin-capability-plane.md) "v12 formalization".
6. **Param search** ([`new_gen/38`](./new_gen/38-param-search.md)): design only, never scheduled. Build or park?
7. *(unverified — memory note only)* Two landed-but-revertable hardening choices were awaiting CT's ratification: the reinit-gate hot-path `shared_lock` and a stop-suppress wire-behaviour change. Confirm with CT whether they stand.

## 4. Engineering backlog (prioritized)

Charter-autonomous unless noted. One line each; the linked doc is the home.

1. **New-project template writes a retired entry** *(one-line fix)*: `xi_pm_project.hpp:58-60` still generates `void xi_inspect_entry(int frame)`, the v1 form the docs and `check_retired_terms.py` treat as retired; it should emit `XI_INSPECT_ENTRY(t, frame)` like every `qa/` script. → [`roadmap/known-issues.md`](./roadmap/known-issues.md). (The former top item, the `create_project` quiesce gap + `open_project` third evict site, is **fixed** in `49fc578`.)
2. **Quarantine + flakes:** `qa_reentrancy` is still quarantined → [`../qa/qa_known_failing.txt`](../qa/qa_known_failing.txt), mechanism in [`ci-gate-known-failures.md`](./ci-gate-known-failures.md). The fuzz stage has a known WS-timeout flake (re-run `--only fuzz`) *(memory note)*, and `test_hot_reload_swap` flakes under `-j8` *(memory note, unverified)*. The goal is an empty quarantine with the qa stage flipped to `--strict`.
3. **v12 must-revisit** → [`new_gen/14`](./new_gen/14-lib-plugin-capability-plane.md) + [`new_gen/19`](./new_gen/19-hardening-backlog.md) §B/§C: V4 ext-type retain/release/dump hooks, V5 stable sealed-image identity, R2 capability-funnel metering in `dispatch_stats`, an optional consumer timeout on `xi_cap_v1.call`, and formally promoting/retiring the two interfaces.
4. **Red-team sweep is "ongoing, not closed":** rounds 2–10 recorded in docs 25/26 are fixed, and the next surfaces are listed in [`new_gen/26`](./new_gen/26-redteam-dataflow-round6.md) and the uncovered-areas list in [`roadmap/core-bug-hunt-2026-06.md`](./roadmap/core-bug-hunt-2026-06.md).
5. **Input image is writable shared memory** (read-only by convention only) → [`roadmap/known-issues.md`](./roadmap/known-issues.md) "Design — DO-LATER". The cheap fix is a const-input ABI, but it **needs an ABI bump, so escalate to CT**.
6. **@1 image adapter slots** (`builder_add_image`/`adopt_image`/`get_image`, deprecated, warn-once): hard retirement deferred to the xInsp3 cutover → [`reference/c-abi.md`](./reference/c-abi.md) (xi.pack@1 section).
7. **Structural residue** from the burr rounds (`PluginManager::project()` snapshot split, v1 ambient-trigger ratchet over ~30 example scripts, CapMetrics) → [`roadmap/burr-round2.md`](./roadmap/burr-round2.md), [`roadmap/burr-round3.md`](./roadmap/burr-round3.md).
8. **Pre-existing backlog:** `extension.ts` `activate()` god-function (~2.3k lines), 14 ws-tests still defining their own `Client`, OpenCV still required at configure time with `C:/opencv` fallbacks, the `int` frame hint wrapping at 2^31 → [`roadmap/known-issues.md`](./roadmap/known-issues.md) bottom sections. (`ws_fallback_gate` is moot: the gate and its test were deleted at THE CUT.)
9. **Codegen orphan emitters** (`.gen.ts`/`_gen.py`, no consumer): adopt or drop them for all plugins at once → [`new_gen/19`](./new_gen/19-hardening-backlog.md) R3.
10. **Doc gaps:** move the §2 build gotchas into [`guides/build-and-run.md`](./guides/build-and-run.md). [`DOC_DEBT.md`](./DOC_DEBT.md) has 0 open entries; record new debt there (gated by `check_doc_debt.py`).
11. **Stale fixtures / manifests found by the 2026-12 doc sweep:** `vscode-extension/test/e2e/hover_contract.cjs` + `webui_screenshot.cjs` open the deleted `qa/blob_tracker` (no fixture → dead tests); `qa/multi_source_surge/project.json` still carries a removed `trigger_policy` block; `toolbox/cache/plugin.json` still describes itself in `emit_record` terms.

## 5. Branch & worktree inventory (2026-12-12)

- **Branches:** 277 local + 12 remote-tracking. `git branch --no-merged master` and `git branch -r --no-merged master` are both **empty**, so every branch is merged debris. Prefixes: `polaris2/*` 85, `fix/*` 30, `polaris/*` 24, `feature/*` 10, `refactor/*` 9, `packv3/*` 9, `feat/*` 8, `integrate/*` 7, 33 `worktree-agent-*`, `pool/slot07..10`, and others. Remote topic branches (all merged): `feat/reactive-uiview`, `feat/report-envelope`, `feature/core-roadmap`, `polaris2/linux-build`, `refactor/{core-min-dispatch-and-docs,emitter-pull-model,remove-shm-stage2,yyjson-dom}`, `review/core-roadmap-v11-2026-07`. Tag: `v0.2.0`. CT's old `ct/deburr` branch (flagged in July as unmerged) no longer exists. Master carries deburr work (`1bdc092` and the merge `062b759` of `feat/backend-hardening-from-deburr`), but whether *all* of `ct/deburr` landed can't be checked now *(unverified)*.
- **Only commit not on master:** pool slot `xr-08`'s detached HEAD `0fd71f0` (2026-07-06, red-team N2/N3/N4 fix). Its content landed by an equivalent path: the `xi_mp.hpp` reserve clamp is on master at `:571`, and so is doc-14 rule 6. It is debris.
- **Worktree pool convention:** a fixed pool of 10 standing worktrees `.claude/worktrees/xr-01..xr-10`. Don't `git worktree add`/`remove` per task. Pick a free slot and run `git checkout -B <task-branch> master` there. Each slot keeps its own `build/` cache. Today `xr-05` holds the integration branch `docs/pickup-2026-12`, `xr-07` (`polaris2/ui-blob-hardening`) sits on a merged branch, and `xr-06`/`xr-08`/`xr-10` are detached at merged or superseded commits, so those are reusable. `xr-01`..`xr-04` hold this pickup batch's `docs/pickup-*` / `verify/pickup-2026-12` branches. `xr-09` (master, the verify slot) carries ~220 MB of untracked pre-rename `examples/` + `plugins/` leftovers (the tree is now `toolbox/` + `qa/`), safe to delete. The **main checkout** sits on `polaris2_main` and is the downstream app's build source: don't work in it.
