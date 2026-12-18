# Known issues / open bug list

> **Status:** experimental — a living open-bug list, not shipped behavior.
> **Last verified against:** `cad2572` (master, 2026-07-31), re-verified 2026-12.
> Every item below was re-checked against the code at that commit; file refs are
> current as of it. Fixed items keep a one-line pointer to the fixing commit.

## Open after the first real-camera trial (2026-12-17)

Found by three architecture reviews, two code reviews and a trial with four USB cameras. "Read" = found in code, not reproduced.

| Item | State | Where |
|---|---|---|
| An output with `xi::OutputSwitch` answers "taken" while its device is unplugged and only counts the pack as `blocked`. The line stays `running` unless the plugin reports `link_down`. | **fixed**: `push()` returns false, the plugin answers with a fault | `xi_switch.hpp` |
| A call that waited during a rebuild can enter the new instance although it refused its def, and judge with the plugin's defaults. | open, read | `service_guard.hpp`, `xi_cabi_adapter.hpp` |
| A null reply of a plugin clears its fault streak, so repeated hard failures look recovered. | **fixed**: a null reply counts as a fault | `service_sinks.cpp` |
| With more workers than watchdog slots (64) a delivery can run unwatched. | **fixed**: 256 slots, a start warning above 128 workers, `unwatched` count in `set_watchdog_ms` | `service_state.hpp`, `service_sinks.cpp` |
| The output name in the watchdog's last log line is copied without synchronisation. | **fixed**: one atomic id of an interned name per slot + a slot generation | `service_state.hpp` |
| `exchange` runs a command twice when the reply is larger than 64 KiB. | **fixed** (ABI v13): the reply is kept and fetched with `cmd == NULL` | `xi_abi.hpp`, `xi_cabi_adapter.hpp` |
| `emit_pack` returns nothing: a source does not learn that its frame was dropped. | **fixed** (ABI v13): returns `XI_EMIT_*` | `xi_abi.h` |
| A script DLL has no ABI version; an old one loads. | **fixed** (ABI v13): `xi_script_abi_version`, checked at load | `xi_script_loader.hpp` |
| Queues are limited in frames, not in bytes: 100 frames of 20 MP colour are about 6 GB. | open | `xi_project_model.hpp` |
| The exported HMI opens from `file://` and uses module scripts, which Chromium browsers usually block. | open, not tried | `tools/export_bundle.py`, `hmi/index.html` |
| A def change is written out once per command, and the copies differ (`load_project` skips the crash count). | **fixed**: machine override and `load_project` share `override_guarded_set_def_` (crash count, on_fault, state, staged def made obsolete); `set_instance_def` keeps its own copy with the same steps | `service_cmd_project*.cpp`, `service_cmd_override.cpp` |
| The supervisor empties the backend log at every respawn, so the log of the backend that died is lost. The crash history and dumps stay. | **fixed**: the last 5 are kept as `<be-log>.1` to `.5` | `xi_log_keep.hpp` |
| Commands that an output holds (`off_policy: "hold"`) are lost without a report when its instance is made new (fault reinit, plugin rebuild) or the backend ends. They are not sent again: whether the device got them is not known. | open, by design | `xi_switch.hpp` |
| `ws_override_model` failed once; 21 repeats passed. Cause unknown. | open | `vscode-extension/test`, ctest |

## Open at `cad2572` — summary

| Item | Verdict | Where |
|---|---|---|
| ~~GraphCapture recorder orphaned (`graph_snapshot` always empty)~~ | **resolved — retired** (step-map D9, 2026-12-12) | `graph_capture`/`graph_snapshot` + `xi_graph_capture.hpp` deleted with the Pipeline Graph |
| Shared input image still reachable as a mutable pointer | **fixed** (ABI v13: `image_data` and `Image::data()` are const) | `xi_abi.h` `image_data`; `xi_image.hpp:176` `data()` |
| Non-finite numbers on the JSON control plane | **unverified** (data plane resolved) | def / exchange / WS text JSON |
| Frame hint `int` wraps at 2^31 | **fixed** (ABI v13: `int64_t` on the `_tv` and workflow entries) | `xi_script.hpp` entry signatures; `xi_crash_dump.hpp:87` |
| New-project template emits the legacy v1 script entry | **fixed** `29c994c` | `xi_pm_project.hpp:58-60` |
| `extension.ts` `activate()` god-function | **open** | `vscode-extension/src/extension.ts:291-2639` |
| ws-test `Client` boilerplate duplication | **open** (14 files) | `vscode-extension/test/*.test.mjs` |
| OpenCV required at configure time, hard-coded fallback paths | **open (narrowed)** | `backend/CMakeLists.txt:186-199`, `sdk/cmake/xinsp2_plugin.cmake:44-66` |
| create_project quiesce gap | **fixed** `49fc578` | `service_cmd_project_lc.cpp:300` |
| open_project third evict site | **fixed** `49fc578` | `xi_pm_project.hpp` (`unload_module_locked_`) |
| ws_fallback_gate skipped | **moot** — gate + test deleted at THE CUT (`ca30c58`) | `xi_cabi_adapter.hpp:46-52` |
| God-files `service_main.cpp handle_command()` / `xi_plugin_manager.hpp` | **fixed** `5de1f10` / `245c11e` | — |
| Zombie `shm_*` ABI fields | **fixed** ABI v11 (`c62a141`) | — |
| Record-era items (per-field NA via `xi::Number`, sub-Record image drop, `frozen_` COW race) | **moot** — Record deleted at THE CUT | — |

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
> The two items this note used to list as **still open after the sweep**
> (surfaced by the QuiesceToken conversion, `1b88412`) are both **FIXED in
> `49fc578`** (2026-07-11, burr round 2 W1): (a) **create_project quiesce gap** —
> `cmd_create_project_` now holds `quiesce_dispatch_for_lifecycle_op_("create_project")`
> with `skip_resume()` (`backend/src/service_cmd_project_lc.cpp:300`) and
> `PluginManager::create_project` takes a `QuiesceToken`; (b) **open_project third
> evict site** — the previous-project unload loop in `PluginManager::open_project`
> goes through the one evict-then-free primitive `unload_module_locked_`
> (`backend/include/xi/xi_pm_project.hpp`).

Snapshot after the 2026-06 hardening campaign (two structural-review passes; the
fixed items merged to master in `17384e4`). This lists what's **still open**, ranked
within each group. Each is tagged with the design theme it belongs to:
A = invariant left to manual discipline at every call site · B = one fact in many
stores kept in sync by hand · C = lifetime/ownership across threads with no
structural owner · D = liveness/observability at the wrong boundary · E = a
load-bearing contract that lives only in a comment/convention.

## Correctness — latent / edge (real, but not currently reachable or needs a rare race)

- **Magic numbers and "change together" sites left open (v13 review, 2026-12-18).** The
  high-risk ones were fixed: named `XI_USE_*` codes (a crashed exchange is no longer
  reported as a name miss; held is one code), one kept-reply helper and one
  `kExchangeInitialCap` with a `static_assert` against the codes, stale v11/v12 text,
  and the ABI literal in `ws_packages` / `example_pkg` (now checked). Still open:
  - WS protocol `"abi":2` is written twice (`service_seat.cpp` hello,
    `service_cmd_project_lc.cpp` `cmd_version_`); `parseWsAbi` reads only the first.
  - Watchdog: the deadline sentinels (`0` free, `-1` arming, `INT64_MAX` parked) are
    unnamed literals in two files; "2 slots per worker" is written twice; the name
    table (1024 × 64 bytes) truncates names at 63 bytes (two outputs sharing a 63-byte
    prefix share an id) and, when full, silently reports "the inspect itself"; poll
    (100 ms) and grace (1000 ms) are literals.
  - Tests and clients match error text (`kStaleSuperseded`, "the previous def is live",
    "commit() failed", "built for ABI 12"); a machine-readable `code` field would let
    wording change freely.
  - No lint for stale `XI_ABI_VERSION (**N**)` / "currently vN" in docs.
  - Pinned twice on purpose (fails compile if one drifts): the 22 `xi.pack@1` entries and
    the 104-byte host table; only their doc mentions can drift.
  - `bundle_min_free_mb` 5120 is restated in two docs.
  - Hand-made JSON: `bad()` in `service_cmd_dispatch.cpp` concatenates unescaped text
    (constants only today); `xi_crash_dump.hpp` and `xi_pm_json.hpp` keep their own
    escapes.
  - `InspectTvFn` (loader) and the `XI_INSPECT_ENTRY` export signature are not tied at
    compile time; the legacy `int` entry still wraps at 2^31 runs.
  - `test_switch_rebuild` hardcodes the probe's 10-byte reply padding.

- **Staged defs: windows left open on purpose (ABI v13, 2026-12-18).**
  Plugins are trusted, so these are documented rather than fixed. The full fix is to
  serialize def changes with processing (a deferred design topic).
  Each item below is a narrow case of that.
  - *A plugin crash during prepare/drop cleanup* (`xi_cabi_adapter.hpp`, prepare failure
    path, `drop_after_failure_`, `drop_staged`). Trigger: the plugin faults (SEH or throw) in
    `prepare` and again in the drop that follows, or in `drop_staged`. The order in which
    the fault is recorded and the pins are released is not hardened: the instance can be
    left Faulted with its pins still held until the next acknowledged drop.
  - *An exchange racing an ungated prepare, or mutate-then-throw* (`exchange` in the
    adapter). Trigger: a script exchange runs at the same moment as an (ungated)
    `prepare`, or a command changes the live def and then throws. The def revision is not
    bumped in that case, so a commit can go ahead on a prepare whose base moved.
  - *The hold is lifted for a moment while a fault group is replaced after a drain timeout*
    (`service_cmd_dispatch.cpp` coverage step, `service_dispatch.cpp` group replacement).
    Trigger: `commit_group` times out draining, and a new partial failure replaces an
    existing fault group. Between dropping the old group and recording the new one, a
    frame can pass without the hold.
  - *Watchdog first snapshot, same-millisecond deadlines* (`service_main.cpp`, the
    overrun scan). Trigger: two calls arm the same slot within the same millisecond
    around the watchdog's first snapshot. The scan can pair one call's deadline with the
    other's generation and name the wrong output (it never trips a healthy frame: the
    recheck still has to see the same deadline after the grace period).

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
  made self-consistent.)** (P2b-2 review fix: `lane_for_` is now `resolve_lane_`,
  run once per routing-snapshot publish, not per emit.) `lane_for_` used to mix the lane's *copied* `cfg.name`
  with a *live* read of `project_.default_group`. It now reads
  `g_default_group_snapshot` (now `g_eng.default_group_snapshot`,
  `backend/src/service_dispatch.cpp:150`), captured under the lanes mutex in `spawn_group_pool_`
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

- **Step map: a crashed run's trace never reaches the product sink** (v1 gap,
  accepted 2026-12-12). `XI_TRACE_RUN` sends a crashed run's partial trace only
  through expose `publish_diag` (live viewers). The host drops a crashed run's
  staged pushes, so `.product_sink` (`record_save`, the HMI NG log) gets no
  trace for a crash. Fix options: a `publish_diag`-style exchange into the
  product sink during unwind, or a core hook that keeps a crashed run's staged
  pushes. See [the design doc](./step-map-and-hmi.md#channels-over-the-existing-expose-plugin)
  and [contract §2.5](./step-map-ui/contract.md#25-levels-rate-product-path-d3).

- **Step map: other v1 gaps** (accepted 2026-12-12, merged with `feat/step-map`;
  details in [the design doc](./step-map-and-hmi.md#phase-1-as-built--review-follow-ups-and-phase-2-backlog)):
  - *Dead viewer holds its subscription.* If a viewer's connection dies and nobody
    reconnects, expose keeps its owner ref until the next client subscribes, so
    each run builds and pushes an unread trace (~1.2 µs/run instead of the gated
    49 ns). Later option: a passive core connection-generation query.
  - *Static scan only.* Step sites come from the static source scanner
    (`ui-components/src/step-scan.mjs`, D7), not from the DLL: across `#if` /
    `#ifdef` the scan follows the first branch, so a marker in the branch that was
    actually compiled can show as unmatched. The web `<xi-step-map>` has no scan
    and shows a step only after it has run once (or was seeded via `markers`).
  - *Deferred by D10:* `each_parallel` time-bar lanes, geometry overlays, orphan
    re-attach UI, P3 route line / scrubber / recorded replay, P4 HMI flow cards
    and export lint, `xi::step_summary`.

- **Input image is a writable shared pool buffer, read-only only by convention**
  (theme B, pixel level) — **still open, narrowed.** After dedup, multiple consumers
  alias the *same* handle; a plugin doing an in-place op on its input (e.g.
  `cvtColor(in,in,…)`) silently corrupts the frame for every other consumer. Since
  `02c09ed` (2026-07-02) there is an opt-in typed discipline: the
  `xi.imaging_rw@1` interface (`image_read` → `const uint8_t*`; `image_write` →
  NULL for a shared handle, `backend/include/xi/xi_abi.h`) and the C++
  `xi::Image::read()` / `write()` accessors (`backend/include/xi/xi_image.hpp:158-167`).
  But the legacy always-mutable paths remain — `xi_imaging_v1::image_data` /
  `xi_host_api::image_data` and `xi::Image::data()` (`xi_image.hpp:176`) — so
  nothing *forces* the discipline. Closing it = retire the mutable accessors (ABI
  bump + migrate any in-place plugin); full per-frame COW stays rejected
  (speed-first).
- ~~**canon-dedup mapping rebuilt independently on backend + each client**~~
  **(MOOT).** This concerned the `vars` frame +
  binary preview dedup path, which has been removed from core (script data-out moved
  to the shipped `expose` plugin). Left here for history; revisit only if the `expose`
  plugin reintroduces backend-side per-image dedup.
- **Non-finite sentinel / json-escape replicated per producer-consumer** (theme A) —
  **data plane resolved; JSON control plane unverified.** The original concern was
  the Record/JSON data plane (per-plugin `io.hpp` + JS re-implementations; a bare
  `NaN` token dropped the whole frame). That plane is gone: packs are canonical
  msgpack, where every float is float64 and NaN is normalized to one quiet-NaN
  pattern (`backend/include/xi/xi_mp.hpp:106-112`; JS mirror
  `ui-components/src/canonical-mp.mjs`), and no per-plugin `io.hpp` exists in
  `toolbox/` or `sdk/`. What was **not** re-verified: whether a non-finite value in
  a JSON *control-plane* payload (plugin `get_def` / `exchange` replies, WS text
  events) is still emitted as a bare token. Cheap guard if it is: a debug-build
  assert in the yyjson write path.
- ~~**GraphCapture recorder orphaned at THE CUT (v12) — `graph_snapshot` always
  empty**~~ **RESOLVED 2026-12-12: retired.** `GraphCapture::record()` had no call
  site since v12 (it hung off the deleted Record `use()->process()` path), and
  making edges real would have needed zero-copy pack-handle adoption. CT chose the
  step map over the Pipeline Graph (decision D9), so `graph_capture` /
  `graph_snapshot`, `backend/include/xi/xi_graph_capture.hpp`, the extension's
  Pipeline Graph view and `ws_graph_capture.test.mjs` were deleted (step-map P2c,
  core-minimization commit). Dataflow edges are not replaced; the step map shows
  `xi::use` instances as node badges, or as an instance overview for a script
  without markers.

## Minor / residual

- ~~**F7** — `TriggerEvent` drop-paths release by hand~~ **(FIXED 2026-06-27).**
  `enqueue_to_lane_` — the multi-exit move-or-release path — now uses a
  `TriggerEventReleaser` RAII guard (`backend/src/service_dispatch.cpp:200`;
  release-by-default, `dismiss()` on hand-off to a queue). Drop paths exercised by
  `ws_drop_lifetime`.
- ~~**F8** — `spawn_group_pool_` doesn't assert "already stopped"~~ **(FIXED
  2026-06-27).** It now asserts `g_eng.lanes.empty()` at entry
  (`backend/src/service_dispatch.cpp:356`) + leaves a stderr BUG breadcrumb in
  release builds before clearing.
- ~~**ws_fallback_gate.test.mjs is skipped → the yyjson-layout gate is unguarded by
  CI**~~ **(MOOT at THE CUT).** The gate itself no longer exists: the
  `xi_yyjson_abi` export was deleted at v12 (`backend/include/xi/xi_abi.hpp:959`),
  `json_fallback` is parsed but vestigial (`backend/include/xi/xi_cabi_adapter.hpp:46-52,105`),
  and the test file was deleted in `ca30c58` (2026-07-04). Nothing left to guard.
- **Frame hint `int` wraps at 2^31 frames** (~248 days @ 100 fps, ~25 days @ 1 kfps)
  — **still open.** Both script-entry ABIs still take `int frame`: v2
  `xi_inspect_entry_tv(const xi_trigger_view*, int frame)` (authored via
  `XI_INSPECT_ENTRY(t, frame)`, `backend/include/xi/xi_use.hpp:1052`) and legacy v1
  `xi_inspect_entry(int frame)` (`backend/include/xi/xi_script.hpp`); the crash
  breadcrumb `last_frame` is `int` too (`backend/include/xi/xi_crash_dump.hpp:87`).
  Diagnostic only — the wire `run_id` and the breadcrumb `last_run_id` are int64 and
  correct. Widen with the next script-entry ABI change (a new symbol, since the
  entry is versioned by symbol presence).

## Bounded-in-practice (audited 2026-06-27 tax-when-unused sweep — left as-is)

- **`TriggerBus::source_last_emit_mono_us_` has no age-based eviction**
  (`backend/include/xi/xi_trigger_bus.hpp:185,244-255`). A map keyed by emitter
  source name, stamped every emit. It can't be TTL-evicted because its whole purpose
  is per-source staleness reporting (`source_emit_ages_us` → "which camera
  stalled"). Since `cd89e4f` (2026-06-30, bug-hunt #17) it is cleared by
  `TriggerBus::reset()` at every project/script lifecycle boundary, and the no-op
  `evict_stale()` was removed. Within one session it is bounded by the stable source
  set; only a plugin churning *distinct* source names per frame would grow it, and
  plugins are trusted.
- **Per-run hot path audited clean**: graph_capture was not on the run path at all
  (since deleted, see the orphaned-recorder item); result()/status() fire only when the script uses
  them; EmitTurn/watchdog gated; crash breadcrumbs ~100-200ns and necessary. No
  tax-when-unused worth gating. (The headless-run snapshot/emit idea is moot: the
  `vars`/preview emit path was removed from core; script data-out is the `expose`
  plugin, which only encodes a channel when it has a subscriber.)

## Won't fix (under current policy)

- ~~`frozen_` non-atomic on the Record COW path~~ — **moot:** `xi::Record` and its
  COW machinery were deleted at THE CUT (v12); no `frozen_` remains in
  `backend/include` or `sdk/`.
- ~~Per-connection subscription set (multi-client preview stomp)~~ — **done**
  (multi-client WS seats): the WS server takes up to 16 connections (one control seat,
  N observers), the core stamps each exchange with `$conn` and tells opted-in plugins
  when a connection closes, and `expose` keeps its subscriptions per connection and
  sends frames only to the subscribers (`xi.emit@3`). See
  [`multi-client-ws.md`](multi-client-ws.md).
- Verifying plugin self-declared `reentrant` / `XI_PLUGIN_STAGED` — plugins are
  trusted; this would be a hostile-plugin defense.

## Residual backlog (predates the 2026-06 campaign; re-verified at `cad2572`)

- **God-file refactors** — partly done. ~~`service_main.cpp handle_command()`~~
  **fixed** `5de1f10` (2026-07-02: dispatch table; `handle_command` is now ~15
  lines, `backend/src/service_main.cpp:350`). ~~`xi_plugin_manager.hpp`~~ **fixed**
  `245c11e` (2026-07-02: split into `xi_pm_*.hpp`; the umbrella is 57 lines).
  **Still open:** `vscode-extension/src/extension.ts` `activate()` spans lines
  291-2639 (~2350 lines of a 3094-line file).
- ~~Per-field NA does not propagate through `xi::Number::value()` / `require()` on a
  nested `$na`~~ — **moot:** the Record typed-I/O layer was deleted at THE CUT; the
  pack plane's poison marker is `$fault`, propagated by the host funnel
  ([`../new_gen/15-pack-fault-semantics.md`](../new_gen/15-pack-fault-semantics.md)).
- ~~Nesting a sub-Record drops its images~~ — **moot:** Record deleted at THE CUT.
- **ws-test `Client` boilerplate** — **still open, smaller.** 14 files under
  `vscode-extension/test/*.test.mjs` still define their own `class Client`; 18
  already import `helpers/client.mjs`. Migrate the rest.
- ~~Zombie `shm_*` ABI fields~~ — **fixed** at ABI v11 (`c62a141`, 2026-07-01; see
  the version history at `backend/include/xi/xi_abi.h:164`).
- **OpenCV is still required at configure time, with hard-coded fallback paths** —
  **still open, narrowed.** The backend binaries no longer link OpenCV (only the
  opt-in `xi_opencv` interface target does; doc 35), and an explicit `OpenCV_DIR`
  (CMake var or env) is honored. But `backend/CMakeLists.txt:186-199` and
  `sdk/cmake/xinsp2_plugin.cmake:44-66` still `find_package(OpenCV REQUIRED …)`
  with only `C:/opencv/...` fallbacks, so a fresh external checkout without
  `OpenCV_DIR` set fails to configure.

## 2026-12 doc-sweep findings (code, unfixed)

Found by the 2026-12 doc sweeps (docs were fixed; the code below was not). Each
line re-verified at the pickup-2026-12 integration. Correctness first.

**Correctness**

- `toolbox/data_output/data_output.cpp:23-25` — `get_def` `snprintf`s `output_dir` into JSON unescaped (`C:\out` → invalid JSON); `:43-56` — `set_def`/`exchange` dispatch by substring `find` (any `"save"` token anywhere triggers `save`).
- `toolbox/synced_stereo/synced_stereo.cpp:86` — `set_def` doesn't clamp `fps` (`set_fps` clamps 1..120 at `:57-58`), so `fps>1000` makes `1000/fps` = 0 ms at `:173` → busy loop; `set_fps` without `value` silently keeps the old fps (`:56`).
- `toolbox/imgcodec/imgcodec.cpp:241-249` — a non-`u8` `xi/image` blob falls through to `missing_input` instead of `wrong_type`.
- `sdk/templates/medium/src/plugin.cpp:75` — `COLOR_BGR2GRAY` on RGB-ordered pool pixels (should be `COLOR_RGB2GRAY`; convention in `reference/data-types.md`).
- `toolbox/expose/plugin.json` manifest — `params: []` though expose takes `frame_wire_v3` / `preview_compress` / `preview_quality` (`src/expose.cpp:274-293`); `exchange` omits `control` / `viewport` / `clear` / `get_latest` (`:207-264`).

**Dead tests & fixtures**

- `qa/qa_edge/driver.py:148-152` — QE-O1 looks for the deleted `qa/fe_supervisor_healthy` and silently falls back to the qa_edge dir (no project); `:172-176`, `:244-249` — QE-O2 / QE-L1 assume that dir is an armed crasher project, which doesn't exist, so the respawn-backoff and crash-storm paths are never exercised (QE-O2 degenerates into a second QE-O1; QE-L1 measures an idle FE).
- `qa/qa_watchdog/inspect.cpp:21`, `qa/qa_recover/inspect.cpp:22` — `push` to `"expose"` without declaring an expose instance (`project.json` `instances: []`) → no-op (returns false + a use-miss warning); the drivers' docstrings claim a non-nt SKIP that the code doesn't implement.
- `vscode-extension/test/e2e/hover_contract.cjs:32` + `webui_screenshot.cjs` — open the deleted `qa/blob_tracker` → dead tests.
- No `stale_plugin_v11` fixture (`backend/CMakeLists.txt:341-344` builds only v9/v10) → the v11→v12 refusal is untested beyond the version arithmetic.

**Stale config**

- `trigger_policy` block in 12 `qa/*/project.json` + 6 `toolbox/*/example/project.json` (host ignores it: `xi_pm_project.hpp:442-444`).
- Legacy `void xi_inspect_entry(int)` in 29 `qa/` `.cpp` files (22 of them `inspect.cpp`), kept alive only by the loader's compat fallback (`backend/include/xi/xi_script_loader.hpp:140-144`).
- Deprecated `instance.json` `"isolation"` key in 52 `instance.json` files across 30 qa/toolbox projects.
- 41 `qa/` test dirs have no `README.md` (list: `for d in qa/*/; do [ -f $d/README.md ] || echo $d; done`).

**Stale comments**

- `backend/include/xi/xi_pm_project.hpp:337` (parses `trigger_policy`), `backend/include/xi/xi.hpp:26` (`use("expose").process(rec)` — it's `push(pack)`), `backend/include/xi/xi_use.hpp:443` (`VAR`), `:639` (`emit_record'd`), `backend/include/xi/xi_metrics.hpp:101` ("staged, not on master").
- `backend/src/service_cmd_dispatch.cpp:89` ("rsp before vars"), `backend/src/service_cmd_observability.cpp:306-316` (`dropped_oldest`/`dropped_newest` — the reply emits `dropped` / `dropped_lifetime`).
- `backend/tests/golden_plugin.cpp:3` (says ABI 11; current is 12), `toolbox/mock_camera/mock_camera.cpp:7-9` (`mock_camera.dll`; manifest says `xi-mock_camera.dll`), `toolbox/CMakeLists.txt:175` (dead `examples/preview_sink_demo`).
- Dead code: `toolbox/json_source/json_source.cpp:38,120` (`json_set_path` / `apply_patch`, no callers outside each other).
- Record / `current_trigger` era: `toolbox/cache/src/cache.cpp:11`, `toolbox/record_replay/record_replay.cpp:25`, `toolbox/json_source/json_source.cpp:5,184`, `toolbox/lut_owner/example/plugins/lut_client/src/lut_client.cpp:52`.
- `toolbox/ui_egress/ui_egress.cpp:208` — `notify_one` after a push never flushes early: the timer's `wait_for` predicate (`:223`) only checks `!run_`, so the wake just re-waits.
