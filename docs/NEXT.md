# NEXT — pick up here

> **Scope:** the one page a fresh session reads to continue xInsp2 development.
> It *links*, it does not restate. Snapshot taken 2026-12-12 after the project
> was idle since 2026-07-31; every fact below was checked against the repo that
> day unless marked *(unverified)*. Refresh this page when you finish a work arc.

## 1. Where things stand

| Fact | Value (how verified) |
|---|---|
| Branch model | `master` == `polaris2_main` == `origin/master` == `origin/polaris2_main` @ the 2026-12-12 merges (see "Merged 2026-12-12"; was `cad2572`). The old "polaris never merges to master" rule ended when `polaris2_main` began merging into master (first `6cbb626`, 2026-07-22; last `c91b142`, 2026-07-31); `master` is the only line now. |
| C ABI | `XI_ABI_VERSION 13` (`backend/include/xi/xi_abi.h`) — v13: const pixels, status returns, kept exchange replies, int64 frame (v12 = THE CUT: plugin data plane = the `xi.pack@1` door only). Contract: [`reference/c-abi.md`](./reference/c-abi.md). |
| WS command surface | **48** commands in `g_cmd_table` (`backend/src/service_main.cpp:288`). Per-command handler/file map: [`backend/src/MAP.md`](../backend/src/MAP.md). |
| The gate | `python tools/gate.py` — 8 stages in order: `docs` → `build` → `sdk` → `ctest` → `fixtures` → `live` → `qa` → `fuzz` (`STAGE_ORDER`, `tools/gate.py:103`). CI runs the same script. Node/extension suites are **outside** the gate (see [`testing.md`](./testing.md)). |
| Downstream consumer | The measurement app lives in `../integration_test` (sibling of this repo): a calibrate → shape-match → measure lane that builds against the **main checkout** `../xInsp2` and plugins from `../plugins`. It does not edit xInsp2 — its friction arrives as bug reports/requests. Start at its `README.md`. Don't break the main checkout under it: work in a pool worktree (§5). |

## Merged 2026-12-12

The overnight 2026-12-11/12 work was merged into `master` with `--no-ff` (CT-approved) and pushed; `polaris2_main` was moved to the same commit. In merge order:

| Merge | Branch | What it brought |
|---|---|---|
| `5a72295` | `docs/pickup-2026-12` | All pickup doc work: links, roadmap truth-up, this page, two claim sweeps, review fixups. |
| `fe22b56` | `fix/omp-loader-lock-deadlock` | `openmp_max_threads` >= 2 or -1 no longer deadlocks `compile_and_load` (OpenMP warmup under the loader lock) + vcomp unload crash; `ws_openmp.test.mjs`. |
| `444941d` | `fix/wsclient-reconnect-race` | Extension reconnect race (newest `connect()` supersedes), `XiClient` busy-reject hang, `terminate()` on supersede. |
| `12f269c` | `fix/small-batch-2026-12` | `data_output` example `instances/out/` tracked, `qa_bad_tempdir` `geteuid`, `run_qa` UTF-8, new-project template emits `XI_INSPECT_ENTRY`, HMI demo ported off `VAR`, `ws_compile_degraded` self-contained, `iso_tempdir()` temp-leak fix. |
| `cd69326` | `feat/step-map` | Step map P0–P2 (`xi_step.hpp`, `xi.steps` transport via expose, VS Code Step Map panel + CodeLens, `<xi-step-map>` + HMI `steps` card, zh-TW/en UI); includes `exp/step-map-p1` and the webcomp work. Retires the Pipeline Graph (D9). Design: [`roadmap/step-map-and-hmi.md`](./roadmap/step-map-and-hmi.md); v1 gaps: [`roadmap/known-issues.md`](./roadmap/known-issues.md). |

The side branches (`exp/*`, `feat/step-map-p*`, `docs/pickup-*`, `fix/*` above, and the subsumed `docs/pickup-links`, `docs/pickup-roadmap`, `docs/pickup-next`, `docs/sweep2-components`, `docs/sweep2-internals`, `verify/pickup-2026-12`, `diag/omp-hang`, `review/fixes`) are local only and fully merged; deleting them is §3 item 10.

## 2. How to start a session

Read, in this order:

1. [`agent/collaboration-charter.md`](./agent/collaboration-charter.md) — philosophy + when to escalate to CT (frozen ABI/command surface, business logic in core, streaming boundary, deleting CT-added-but-unadopted things). Talk to CT in Chinese; code/commits/docs in English.
2. [`overview.md`](./overview.md) — the mental model (~20 min).
3. [`agent/NAVIGATION.md`](./agent/NAVIGATION.md) + [`backend/src/MAP.md`](../backend/src/MAP.md) — "find X → do Y" for the backend.
4. [`roadmap/known-issues.md`](./roadmap/known-issues.md) — what is still open.
5. The numbered design docs in [`new_gen/`](./new_gen/README.md) only as needed (14 = capability plane, 30 = blob plane, 37 = pluginlets, 25/26 = red-team ledger).

Build/test: [`../CONTRIBUTING.md`](../CONTRIBUTING.md) (first build + gate flags) → [`guides/build-and-run.md`](./guides/build-and-run.md) → [`testing.md`](./testing.md). Fresh machine: `tools/setup-windows.ps1`.

Build gotchas (Ninja vs VS generator, vcvars64, ccache, piping, perf ctests): [`guides/build-and-run.md` §3](./guides/build-and-run.md#3-build-from-source).

## 3. Decisions waiting on CT

Product calls — **don't decide them**; bring options. Each was checked as still open on 2026-12-12.

1. ~~**GraphCapture: re-hook vs retire.**~~ **Decided: retired** (CT via the step-map handoff, decision D9). `graph_capture`/`graph_snapshot`, `xi_graph_capture.hpp` and `ws_graph_capture.test.mjs` were deleted on `feat/step-map-p2c` with the Pipeline Graph; the step map replaces the view. Home: [`roadmap/known-issues.md`](./roadmap/known-issues.md).
2. **Toolchain build-time carve.** Proposal: a CMake profile `XINSP2_BUILD_TOOLCHAIN=OFF` that builds a production exe with no runtime compiler/JIT/PCH/hot-reload, i.e. a two-exe dev/prod split. That removes the compile-subprocess bug family from production. The Engine pimpl accessor seam it needs has landed. It is **parked as CT's call**. Doc 01 explicitly defers dev/commission/prod tiers ([`new_gen/01-xinsp3-architecture.md`](./new_gen/01-xinsp3-architecture.md)). No repo doc yet; this line is its only home until decided.
3. **Branch / worktree cleanup** (§5): delete the 277 merged local branches + 9 merged remote topic branches? Keep `polaris2_main` as an alias or retire it? Drop the main-checkout `stash@{0}` (2026-06-30, generated `hmi/lib/xi-components.esm.js`)?
4. **Report-envelope SDK header** `xi_pack_report.hpp` (0 consumers): adopt or delete. Note `xi_mp_build.hpp` is **no longer** consumer-free: since `1133db2` it is included by `xi_image_blob.hpp` → `xi_abi.hpp` (the blob read path), so it stays regardless. CT added them on purpose. Home: [`roadmap/burr-round2.md`](./roadmap/burr-round2.md) §Deferred, convention [`new_gen/27`](./new_gen/27-report-envelope-convention.md).
5. **Machine-autoload default.** Lib-plugin autoload is still deployment-gated (`--autoload-lib` / `XINSP2_AUTOLOAD_LIB`, default OFF; `service_main.cpp:661`). Since v12 deleted the core stb decode fallback, the open question is whether to promote it to declared config / default-on. Home: [`new_gen/14`](./new_gen/14-lib-plugin-capability-plane.md) "v12 formalization".
6. **Param search** ([`new_gen/38`](./new_gen/38-param-search.md)): design only, never scheduled. Build or park?
7. *(unverified — memory note only)* Two landed-but-revertable hardening choices were awaiting CT's ratification: the reinit-gate hot-path `shared_lock` and a stop-suppress wire-behaviour change. Confirm with CT whether they stand.
8. ~~**Step-map crash-trace delivery.**~~ **Resolved for live viewers** without a core change: a crashed run's trace goes out through expose `publish_diag`. The product-sink half (`record_save` / HMI NG log get no trace for a crash) is an accepted v1 gap in [`roadmap/known-issues.md`](./roadmap/known-issues.md).
9. ~~**Merge `exp/step-map-p1` as an experiment?**~~ **Decided: merged**, via `feat/step-map` (2026-12-12).
10. **Delete the merged overnight side branches** listed in "Merged 2026-12-12" above (none were pushed).
11. **Stale untracked `plugins/` / `examples/` dirs in pool worktrees** (pre-rename leftovers; they shadow `toolbox/`, so a backend started there logs "scanned 0 plugins"): present in `xr-01`, `xr-03`, `xr-05` (both dirs; `xr-09`'s were moved out on 2026-12-12) and `xr-04`, `xr-06` (`examples/` only, regenerated by qa runs). `xr-10` is detached at an old commit where they are tracked. Delete them?
12. **Re-measure the `perf_hotpath` baseline on this machine.** The gate's only red stage on 2026-12-12 was `perf_hotpath` (same commit measures ~6 µs vs the 2 µs baseline): environmental, not a regression. Re-confirmed at merge time: `cad2572` itself measured 6 µs in 3 of 4 runs. Re-baseline here, or keep the baseline and treat this box as noisy?

13. **Production-ready core (decided 2026-12-14; design written, waiting for go).** Roles: [`architecture-roles.md`](./architecture-roles.md). Supplement list: [`roadmap/README.md`](./roadmap/README.md#production-readiness-supplement-2026-12-14). Items 1–5 design: [`roadmap/production-ready-core.md`](./roadmap/production-ready-core.md); its "Open questions" need CT.

## 4. Engineering backlog (prioritized)

Charter-autonomous unless noted. One line each; the linked doc is the home.

1. **Quarantine + flakes:** [`../qa/qa_known_failing.txt`](../qa/qa_known_failing.txt) is empty since 2026-12-15 (`qa_reentrancy` came out), mechanism in [`ci-gate-known-failures.md`](./ci-gate-known-failures.md). The fuzz stage has a known WS-timeout flake (re-run `--only fuzz`) *(memory note)*, and `test_hot_reload_swap` flakes under `-j8` *(memory note, unverified)*. Left to do: flip the qa stage to `--strict`.
2. **v12 must-revisit** → [`new_gen/14`](./new_gen/14-lib-plugin-capability-plane.md) + [`new_gen/19`](./new_gen/19-hardening-backlog.md) §B/§C: V4 ext-type retain/release/dump hooks, V5 stable sealed-image identity, R2 capability-funnel metering in `dispatch_stats`, an optional consumer timeout on `xi_cap_v1.call`, and formally promoting/retiring the two interfaces.
3. **Red-team sweep is "ongoing, not closed":** rounds 2–10 recorded in docs 25/26 are fixed, and the next surfaces are listed in [`new_gen/26`](./new_gen/26-redteam-dataflow-round6.md) and the uncovered-areas list in [`roadmap/core-bug-hunt-2026-06.md`](./roadmap/core-bug-hunt-2026-06.md).
4. **Input image is writable shared memory** (read-only by convention only) → [`roadmap/known-issues.md`](./roadmap/known-issues.md) "Design — DO-LATER". The cheap fix is a const-input ABI, but it **needs an ABI bump, so escalate to CT**.
5. **ABI v13 / C4 prerequisite complete.** In-tree image users use `xi.pack@4` and expose uses `xi.preview@1` for v1 JPEGs. Removing the frozen v12 slots remains pending → [C ABI](reference/c-abi.md).
6. **Structural residue** from the burr rounds (`PluginManager::project()` snapshot split, v1 ambient-trigger ratchet over ~30 example scripts, CapMetrics) → [`roadmap/burr-round2.md`](./roadmap/burr-round2.md), [`roadmap/burr-round3.md`](./roadmap/burr-round3.md).
7. **Pre-existing backlog:** `extension.ts` `activate()` god-function (~2.3k lines), 14 ws-tests still defining their own `Client`, OpenCV still required at configure time with `C:/opencv` fallbacks, the `int` frame hint wrapping at 2^31 → [`roadmap/known-issues.md`](./roadmap/known-issues.md) bottom sections. (`ws_fallback_gate` is moot: the gate and its test were deleted at THE CUT.)
8. **Codegen orphan emitters** (`.gen.ts`/`_gen.py`, no consumer): adopt or drop them for all plugins at once → [`new_gen/19`](./new_gen/19-hardening-backlog.md) R3.
9. **Doc debt:** [`DOC_DEBT.md`](./DOC_DEBT.md) has 0 open entries; record new debt there (gated by `check_doc_debt.py`).
10. **Code findings from the 2026-12 doc sweep** (unfixed; correctness first: `data_output` emits invalid JSON / substring command match, `synced_stereo` fps busy-loop, dead `qa_edge` checks, then dead tests, stale config, stale comments) → [`roadmap/known-issues.md`](./roadmap/known-issues.md#2026-12-doc-sweep-findings-code-unfixed).

## 5. Branch & worktree inventory (2026-12-12)

Counts and slot assignments churn daily, so this section keeps only the durable facts. Re-inventory with:

```
git worktree list
git branch --no-merged master
git branch -r --no-merged master
```

- **Branches:** as of 2026-12-12 (before this pickup batch opened its `docs/*` / `verify/*` / `exp/*` branches) `git branch --no-merged master` and `git branch -r --no-merged master` were both **empty**: every older local and remote topic branch is merged debris. Tag: `v0.2.0`. CT's old `ct/deburr` branch (flagged in July as unmerged) no longer exists. Master carries deburr work (`1bdc092` and the merge `062b759` of `feat/backend-hardening-from-deburr`), but whether *all* of `ct/deburr` landed can't be checked now *(unverified)*.
- **Only commit not on master** (as of 2026-12-12): pool slot `xr-08`'s detached HEAD `0fd71f0` (2026-07-06, red-team N2/N3/N4 fix). Its content landed by an equivalent path: the `xi_mp.hpp` reserve clamp is on master at `:571`, and so is doc-14 rule 6. It is debris.
- **Worktree pool convention:** a fixed pool of 10 standing worktrees `.claude/worktrees/xr-01..xr-10`. Don't `git worktree add`/`remove` per task. Pick a free slot (one whose branch is merged or whose HEAD is detached at a merged commit; check with `git worktree list`) and run `git checkout -B <task-branch> master` there. Each slot keeps its own `build/` cache.
- **Pre-rename leftovers:** several slots carry untracked pre-rename `examples/` + `plugins/` dirs (the tree is now `toolbox/` + `qa/`). Which slots: §3 item 11.
- The **main checkout** sits on `polaris2_main` and is the downstream app's build source: don't work in it.

