# Known issues / open bug list

> **Status:** experimental — a living open-bug list, not shipped behavior.
> **Last verified against:** 2026-06 hardening campaign (fixed items merged in
> `17384e4`). Items below are what's **still open**; re-verify before relying on any.

> **[2026-07-11] Core-simplification retirements.** Three structural changes
> closed several red-team finding *families* wholesale (the detailed analyses
> live in `docs/new_gen/25-redteam-dataflow-round2.md` /
> `docs/roadmap/core-bug-hunt-2026-06.md` and stay as history):
> - **RETIRED by `a293cfe` (finish A4 — explicit `RunContext`):** the red-team
>   **F4** relational marker (`g_trigger_ctx_`/`TriggerCtxScope`), the
>   **silent-result** guard (a worker verdict now reaches the run), **U3**'s
>   `g_run_id_` TLS + `xi_script_set_run_id` thunk, and the `spawn_worker`
>   propagation gap. **J4**'s `-6` push rejection is preserved, re-expressed
>   structurally (`result_slot == nullptr` / `owner_tid`).
> - **RETIRED by `93de38b` (cooperative-cancel layer removed):** the ticket-epoch
>   soft cancel incl. the **G3** TicketScope finding, the ticket-0 landmine, and
>   the **C1** verdict-safety machinery (the targeted wrong-PASS class vanishes —
>   a frame either completes as a normal verdict or the process hard-exits).
> - **RETIRED by `cba51fe` (TypedPack deleted):** every TypedPack-only finding
>   /perf item (one in-process container remains: `Pack`/`PackBuilder`).
>
> **Still open after the sweep** (surfaced by the QuiesceToken conversion,
> `1b88412`): (a) **create_project quiesce gap** — `cmd_create_project_` →
> `PluginManager::create_project` clears `project_.instances` (destroys live
> adapters) with no quiesce guard; (b) **open_project third evict site** — the
> `unload_live_module_()` consolidation / bare-`FreeLibrary` ban is deferred,
> leaving one more evict-before-unload site to converge in `open_project`.

Snapshot after the 2026-06 hardening campaign (two structural-review passes; the
fixed items merged to master in `17384e4`). This lists what's **still open**, ranked
within each group. Each is tagged with the design theme it belongs to:
A = invariant left to manual discipline at every call site · B = one fact in many
stores kept in sync by hand · C = lifetime/ownership across threads with no
structural owner · D = liveness/observability at the wrong boundary · E = a
load-bearing contract that lives only in a comment/convention.

## Correctness — latent / edge (real, but not currently reachable or needs a rare race)

- ~~**OpenMP script load deadlocked with `"openmp_max_threads"` >= 2 (or -1)**~~
  **(FIXED 2026-12-12, branch `fix/omp-loader-lock-deadlock`).** The B2 pool
  warmup (a `#pragma omp parallel` in `xi_script_support.hpp`) ran from a
  namespace-scope initializer, i.e. inside `DllMain` under the loader lock; vcomp
  workers block on that lock for `DLL_THREAD_ATTACH` while the master waits at the
  join barrier, so `LoadLibraryExA` never returned and `compile_and_load` hung.
  The warmup is now the optional export `xi_script_omp_warmup`, called by
  `xi::script::load_script` after the load returns (absent = skipped; the cap
  itself is still applied at load — `omp_set_num_threads` spawns no threads).
  Follow-on found by the new test: freeing the last `/openmp` script unloaded
  `vcomp140.dll` under its live pool threads (access violation); the loader now
  pins the OpenMP runtime once loaded. Tests: ctest `omp_script_load`,
  `ws_openmp.test.mjs`. Rule: never spawn threads from a script DLL's static init.
  **Residual — re-export old AOT bundles:** the deadlock lives in the compiled
  `script.dll`, not the loader. An AOT bundle (`xinsp-runner`) exported before
  this fix ships a `script.dll` whose static init still runs the parallel
  warmup, so it hangs on load under any runner/backend when its project set
  `"openmp_max_threads"` >= 2 or -1. Re-export such bundles from a fixed build.
  Second follow-on (same branch): the warmup used to install the script DLL's own
  inline SEH translator on the pool workers, which outlive the DLL now that vcomp
  is pinned, so after unload a fault on a worker called unmapped code. The host
  now passes its own installer (`xi_script_omp_warmup(install)`), and thread 0
  (the host's loading thread) is left alone. Covered by `omp_script_load`.
  Observed while testing it: vcomp keeps a separate worker pool per master
  thread, so the warmup only pre-arms the loading thread's pool. Raw regions
  started from run/lane threads get fresh, untranslated workers (crash_dump
  path), which is one more reason the raw-`#pragma omp` guard steers authors to
  `xi::parallel_for`.
- **OpenMP runtime is pinned only by the SCRIPT loader** (open, low; found in the
  2026-12-12 review of `fix/omp-loader-lock-deadlock`). A cmake-mode plugin
  (`"build":"cmake"`) built with `/openmp` can be the only holder of
  `vcomp140.dll` when no OpenMP script is loaded. `rebuild_plugins` / plugin unload
  (`xi_pm_load.hpp`) then frees vcomp under its parked pool threads: the same
  access violation the script path fixed by pinning. Fix: hoist the pin loop from
  `xi::script::load_script` into a shared helper and also call it after the plugin
  `LoadLibraryExA` (`xi_pm_manager_core.hpp`).
- ~~**F4 — lane group config is a copy, not a live view**~~ **(FIXED 2026-06-27 —
  made self-consistent.)** `lane_for_` used to mix the lane's *copied* `cfg.name`
  with a *live* read of `project_.default_group`. It now reads
  `g_default_group_snapshot`, captured under `g_lanes_mu` in `spawn_group_pool_`
  alongside the lane set — so routing can never reference a group name absent from
  `g_lanes`. Still unreachable today (groups are load-only; `open_project` quiesces +
  respawns), but the routing is now consistent *by construction* rather than relying
  on that external invariant — the safe shape for when a runtime "reconfigure groups"
  command is added. Routing correctness covered by `ws_commit_group`.
- ~~**F5 — working-copy "who is authoritative" has no lock**~~ **(FIXED 2026-06-27 —
  advisory.)** `open_project` now drops a `.xinsp_owner` stamp (pid + wall-ms) at the
  canonical root (new leaf `xi_owner_lock.hpp`; excluded from the seed/commit via
  `xi::wc::is_excluded`). If a *live* different process already holds the stamp, the
  open emits a `warn` log + a `recent_errors` entry ("project may already be open in
  another backend (pid N)…"). Strictly advisory — a stale stamp (dead pid, e.g. a
  crashed backend) is silently taken over, never refused, so it can't wedge a project.
  Cross-platform liveness probe (`OpenProcess`/`WaitForSingleObject` on Windows,
  `kill(pid,0)` + `TODO(linux)`). Test: `ws_owner_lock.test.mjs` (two live backends,
  second is warned).

## Observability — unattended-PC signal gaps

- ~~**P1-3 — plugin `host->log` / stderr reaches no operator channel.**~~ **(FIXED
  2026-06-27).** `make_host_api`'s `api.log` still prints to stderr but now also calls
  through an installed `xi::log_sink()` (new leaf `xi_log_sink.hpp`, same pattern as
  `xi_status_sink`/`xi_binary_sink`). service_main forwards **WARN/ERROR** to a live
  WS `log` event, and **ERROR** into the `recent_errors` ring (`source:"plugin"`);
  DEBUG/INFO stay stderr-only to avoid flooding. Covers both plugin and script host
  APIs (both built via `make_host_api`). Hot-path cost: one relaxed atomic load +
  level branch per `log()` call (rare; WARN/ERROR only build a message). Test:
  `ws_plugin_log_channel.test.mjs`.
- ~~**P1-4 — mid-run recompile failure runs the old def with no persistent degraded
  flag**~~ **(FIXED 2026-06-27).** The host now publishes a sticky `@compile` status
  component: `text=="ok"` after a good `compile_and_load`, `"degraded: …"` after a
  failed attempt (compile error / bad DLL / out-of-tree prebuilt), cleared back to
  `ok` on a successful recompile. It rides the retained status map, so a status poll
  (and a *reconnecting* operator) sees the degraded state even though the `ok:false`
  reply only reached the calling client; the entry's `seq`/`ts_ms` give the
  running-def generation + recency. Unifies boot-degraded and mid-run degraded onto
  one marker (autostart compiles through the same handler). Test:
  `ws_compile_degraded.test.mjs`.
- ~~**P1-7 — script `status()` dropped when no client is connected.**~~ **(CLOSED
  2026-06-27 — already covered, premise stale.)** `set_status_internal` (the sink
  behind `xi::status()`/`status_cb`) *always* writes the retained `g_status` map
  under lock regardless of any connected client, and *always* mirrors the text into
  the crash breadcrumb `last_status`; only the live push event is client-gated. So
  status is NOT dropped with no client — it's re-pulled on every reconnect (the same
  retained-map mechanism P1-4 uses) and survives a crash via the crash report. The
  only uncovered sub-case is a *graceful* backend restart (in-memory map lost), but a
  freshly-respawned backend has no meaningful prior status, so the "stamp to
  fe-status" idea buys little. No code change.
- ~~**P1-8 — drop/high-watermark counters reset at `cmd:start`.**~~ **(FIXED
  2026-06-27).** `dispatch_stats` now also reports `dropped_lifetime` and
  `queue_depth_high_watermark_lifetime` — process-global accumulators (like
  ImagePool's `total_created_`) bumped at the drop / enqueue sites and never reset by
  `cmd:start` (the per-lane counters still reset because lanes are recreated on spawn).
  A monitor can answer "total drops over uptime" across run/restart boundaries. Test:
  `ws_drop_lifetime.test.mjs` (induces real drops with queue_depth=1 + an 80ms inspect,
  confirms per-run resets while lifetime survives stop/start).

## Design — DO-LATER (real impact, needs design / has a cost)

- **Input image is a writable shared pool buffer, read-only only by convention**
  (theme B, pixel level). After dedup, multiple consumers alias the *same* handle and
  `image_data()` hands back a writable pointer with no COW — a plugin doing an
  in-place op on its input (e.g. `cvtColor(in,in,…)`) silently corrupts the frame for
  every other consumer. Full per-frame COW violates speed-first; the
  low-cost path is a const-input ABI (`image_data` returns const for inputs, output
  forced through `image_create`) — needs an ABI bump + migrating any in-place plugin.
- ~~**canon-dedup mapping rebuilt independently on backend + each client**~~
  **(MOOT).** This concerned the `vars` frame +
  binary preview dedup path, which has been removed from core (script data-out moved
  to the shipped `expose` plugin). Left here for history; revisit only if the `expose`
  plugin reintroduces backend-side per-image dedup.
- **Non-finite sentinel / json-escape replicated per producer-consumer** (theme A).
  C++ is mostly centralized, but each plugin's `io.hpp` + the JS side re-implement it;
  a new producer that forgets the sentinel emits a bare `NaN` token and the whole
  frame is dropped. Cheap guard: a debug-build assert in the yyjson write path that
  fires on a bare `NaN`/`Inf` token; longer-term a single shared helper.
- **GraphCapture recorder orphaned at THE CUT (v12) — `graph_snapshot` always
  empty** (theme D). The `graph_capture`/`graph_snapshot` command surface, the
  `xi::GraphCapture` singleton, and its edge-reconstruction algorithm
  (`xi_graph_capture.hpp`) are all intact and wired to the dispatch table, but
  `GraphCapture::record()` has **no call site**: it used to be invoked on the
  Record `use()->process()` path, which was deleted at v12 (pack-door only). The
  funnel is now `use_pack_process_cb` (`service_sinks.cpp`). Re-wiring is NOT a
  simple call-site add — edge reconstruction keys on **image-handle identity**
  (A's output handle later reused as B's input → A→B), but `ScriptPackBuilder::add_image`
  is copy-only (no zero-copy pool-handle adoption), so a script-side re-add mints a
  fresh handle and the lineage is lost. So even a wired recorder would populate
  `ran` but produce **zero edges** for any script-chained pipeline. Making it real
  needs zero-copy pack-handle adoption — a data-plane feature, deliberately not
  built here. Kept (not removed) because the surface + algorithm are the intended
  re-enable point once pack adoption lands. Test `ws_graph_capture.test.mjs` is
  cleanly `skip`ped with this reason. **DECISION FLAGGED for coordinator:** re-hook
  the recorder + add zero-copy pack adoption, or formally retire graph-capture.

## Minor / residual

- ~~**F7** — `TriggerEvent` drop-paths release by hand~~ **(FIXED 2026-06-27).**
  `enqueue_to_lane_` — the multi-exit move-or-release path — now uses a
  `TriggerEventReleaser` RAII guard (release-by-default, `dismiss()` on hand-off to a
  queue). Forgetting is now leak-free instead of leak-prone, and a move leaves `ev`
  empty so a missed dismiss can't double-free. The teardown drain and the
  `!launched` detached-run path are straight-line single releases (no early-exit
  risk), left as-is. Drop paths exercised by `ws_drop_lifetime`.
- ~~**F8** — `spawn_group_pool_` doesn't assert "already stopped"~~ **(FIXED
  2026-06-27).** It now `assert`s `g_lanes.empty()` at entry (callers must
  `stop_dispatch_pool_` first) + leaves a stderr BUG breadcrumb in release builds
  (where `assert` is compiled out) before clearing — so a future caller that skips
  the stop can't silently double-spawn two worker sets on one source.
- **ws_fallback_gate.test.mjs** is skipped (no no-export fixture) → the yyjson-layout
  gate is unguarded by CI.
- **`xi_inspect_entry(int frame)` hint wraps at 2^31 frames** (~248 days @ 100 fps,
  ~25 days @ 1 kfps). Diagnostic only — the wire `run_id` is int64 and correct, and
  the crash breadcrumb `last_run_id` is now int64 too (fixed). Widening the *frame
  hint* to int64 is deferred because it's the user-facing script entry signature
  (every script + every doc example + the new-project template write
  `void xi_inspect_entry(int frame)`); not worth a script-ABI churn for a hint that
  only goes negative after months of 24/7 uptime. Do it with the next script-ABI bump.

## Bounded-in-practice (audited 2026-06-27 tax-when-unused sweep — left as-is)

- **`TriggerBus::source_last_emit_mono_us_` never evicts** (xi_trigger_bus.hpp). A map
  keyed by emitter source name, stamped every emit; `evict_stale()` is a deliberate
  no-op. It can't be TTL-evicted because its whole purpose is per-source staleness
  reporting (`source_emit_ages_us` → "which camera stalled") — evicting a stale source
  erases exactly the stall signal. Bounded in practice by the stable source set (a
  fixed camera/emitter roster); only a plugin churning *distinct* source names per
  frame would grow it, and plugins are trusted. Same posture as the g_status case.
- **Per-run hot path audited clean**: graph_capture OFF = one relaxed atomic load;
  result()/status() fire only when the script uses them; EmitTurn/watchdog gated;
  crash breadcrumbs ~100-200ns and necessary. No tax-when-unused worth gating. (The
  one latent idea — a fully headless run, zero clients connected, still did
  per-run snapshot/emit work for nobody — is now moot: the `vars`/preview emit
  path was removed from core entirely; script data-out is now the `expose` plugin,
  which only encodes a channel when it has a subscriber.)

## Won't fix (under current policy)

- `frozen_` non-atomic on the Record COW path — the refcount itself is correct
  (copy `fetch_add` relaxed, release `fetch_sub` acq_rel); `frozen_` only races under
  the unsupported "same Record instance touched by two threads" usage. Atomizing it
  doesn't fix the real UB, only TSan noise. Revisit only if parallel doc-sharing
  becomes a real path.
- ~~Per-connection subscription set (multi-client preview stomp)~~ — moot:
  deployment is single-client, and the core `subscribe`/preview path was removed
  from core; `expose` tracks its channel subscriptions plugin-side.
- Verifying plugin self-declared `reentrant` / `XI_PLUGIN_STAGED` — plugins are
  trusted; this would be a hostile-plugin defense.

## Pre-existing backlog (still open, predates the campaign)

- God-file refactors: `extension.ts activate()`, `service_main.cpp handle_command()`,
  `xi_plugin_manager.hpp`.
- Per-field NA does not propagate through `xi::Number::value()` scalar downgrade
  (reads as 0) / `require()` on a nested `$na` — needs NA-lifting in `io.hpp`.
- Nesting a sub-Record drops its images (`Record::set(key, subRec)` copies JSON, not
  `images_`) — warns once today; proper fix needs namespacing.
- ~19 ws-test files redefine their own `Client` boilerplate — migrate to
  `helpers/client.mjs`.
- Zombie `shm_*` ABI fields (5 fns, always null) pad the struct; removing them shifts
  every later pointer — now guarded by the `xi_abi.h` `static_assert`, so removal
  must bump `XI_ABI_VERSION`.
- OpenCV discovery hardcodes `C:/opencv` paths (fresh external checkout fails).
