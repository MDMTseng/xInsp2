# Testing

Backend CTest `image_slot_guard` runs `python tools/check_image_slots.py` across
source files, embedded scripts and authoring examples. It rejects v12 image
adapter calls and direct legacy preview access. The ABI implementation and its
compatibility tests retain those slots until v13.

The `ctest` stage of `tools/gate.py` runs `python tools/test_xi_plugin_lint.py`,
`python tools/test_xi_batch.py` (the batch tool's stats / confusion / compare /
testset-loader units), `python tools/test_header_deps.py` (a touched header rebuilds, in every console codepage), `python tools/test_xi_repro.py` (save bundle reading, what
counts as complete, overlapping config changes, which instances are created, that every shipped plugin and template declares `external`,
status and exit code rules), `python tools/test_check_sdk_headers.py`,
`python tools/test_production_mode.py` (every command is in the refusal table or the allowed set; what `verify_bundle.py` calls the same), `python tools/test_native_dll_lint.py` and the advisory `python tools/xi_plugin_lint.py toolbox`
scan. The lint test also validates every toolbox, SDK example and SDK template
`plugin.json` against the schema. Backend CTest `plugin_load_checks` covers the
host side (unknown-key and native DLL warnings, and schema keys equal to the
host's list). `sdk_headers` runs `tools/check_sdk_headers.py` over
`sdk/headers.json`. The batch tool's live leg is `qa/qa_batch_tool` (run by `run_qa.py`): a
labeled synthetic testset through the CLI against the Release backend, plus the
proof that injected runs never reach `record_save`. The save bundle's live leg is
`qa/qa_save_bundle`: two workflows on one camera with OK and NG frames, a machine override, a
def change under load and a param change; `tools/xi_repro.py` must give the same code for
every frame and leave the live project and machine directory untouched. A tampered def or
image, a torn record and another plugin DLL must not pass, and an overloaded saver must
skip, count and report frames without holding up the line; a frame kept as JPEG is never
reproduced, and the same code with another message is reported; below the free-space floor it saves
nothing and says so. `qa/qa_save_bundle_hard` has the
conditions a replay cannot restore: a param tuned while frames flow, a changed capability
provider, a plugin rebuilt with the same def, a renamed instance, a gateway declared
`external`, a plugin that does not declare it, a def the plugin does not take, an unreadable frame, and a close in the middle of
the stream; configs that never came are taken from the history on the next open. No such frame may count as reproduced. `bundle_writer_test` (toolbox ctest)
covers the writer's losses, a close while frames still wait for their config, retention and a
full disk (with a made-up disk); `bundle_compress_test` the compressed frames, cut off at each
step; `bundle_random_test [first seed] [last seed]` writer, compressor and retention in random order: a frame is
kept as the most careful of its results says. See
[plugin conventions](guides/plugin-conventions.md) for strict mode.

This is the live picture of test surface, organisation, and how to run.
**Update on every test addition.** Replaces the older `TEST_PLAN.md` /
`TEST_REPORT.md` / `TestAudit.md` trio.

> **Note.** The VAR value-tracking, the
> `vars` wire message, the core binary image-preview frame, and the core
> `subscribe`/`unsubscribe` commands have been removed from the backend. Script
> data-out now goes through the shipped `expose` plugin (per-channel subscription
> over `exchange` + one atomic `XEX1` frame per record). Suites that
> exercised the old core paths (`ws_run_vars`, `ws_defect`, the
> vars/JPEG-preview assertions in `ws_comprehensive`) cover
> **removed** behavior and are legacy — to be retired or rewritten. They are
> listed below as they stand today. (`ws_preview` is already gone, and
> `test_protocol`'s vars/preview-header cases were deleted — see the comments at
> `backend/tests/test_protocol.cpp:94,116`.)
> (`runSubscribe`, a standalone launcher that exercised ONLY the removed
> `vars`/binary-preview/`subscribe`/`unsubscribe` core paths, has been deleted
> at THE CUT — v12 has no such core commands; per-channel preview now lives in
> the `expose` plugin, covered by the toolbox ctests `expose_pack_test` and
> `expose_script_push_test`, `toolbox/CMakeLists.txt:486,503`.)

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
                         plet-host.mjs / plet-source.mjs / pluginlet-mount.dom.mjs:
                         xi.plet-host/1 — version ranges, plets of packages (cached by hash),
                         artifact → bundled → automatic panel, errors kept apart;
                         fails when the example package's artifact is not rebuilt
ui-components/e2e/     ← Playwright, real Chromium + a live Release backend
                         (`npm run e2e`). hmi.spec.mjs: the demo dashboard —
                         verdict/yield/throughput/steps cards, live OK/NG, the
                         Steps map coloured from xi.steps (ok / NG / not run),
                         click → xi-step-select. plets.spec.mjs: the settings card
                         with a package's plet and every fallback, no backend
                         (PLETS_SCREENS=<dir> saves a PNG per state).
                         hmi-plets.spec.mjs: the same plet in the HMI over a live
                         backend: edited, updated while open, file gone, read error
```

---

## C++ unit tests

Toolbox origin coverage includes `cache_pack_test` (shared payloads, marker replacement and @4 copy fallback), `record_replay_pack_test` (real replay and
save DLLs, default skip and tagged opt-in), `record_save_pack_test`,
`expose_pack_test` and `data_output_save_test` (config-only save refusal).
`folder_source_test` drives the real folder_source and imgcodec DLLs over
generated folder and testset fixtures. It checks `inject`, `$file` and
`$label`, fault packs for bad items, the cursor, timed mode and concurrent use.
`qa/qa_pack_record_replay` checks the marker on the rebuilt display pack.
`qa/qa_cap_imgcodec_autoload` verifies frame-only injection with the real
decoder. The station driver checks that ring replay leaves the archive count unchanged.


Run all: `ctest --test-dir backend/build -C Release` (one ctest per
`backend/tests/test_<name>.cpp`, registered as `<name>` in
`backend/CMakeLists.txt`; `*_heavy` variants re-run a stress test with
`XINSP2_STRESS_SCALE` raised, label `stress`). Grouped by area:

| Area | Binaries (ctest name = file name minus `test_`) |
|---|---|
| Core runtime | `test_xi_core` (`xi::async`, `xi::Param`, `xi::Instance` registries, `await_all`, `Future<void>`), `test_reactive` (`xi::Derived<Out>` demand/dedup), `test_controls` (the `controls` pluginlet native half), `test_kv` / `test_kv_migrate` (`xi::kv()` container + hot-reload carry), `test_parallel_safety`, `test_omp_guard` (raw `#pragma omp` compile guard) |
| Pack / blob data plane | `test_xi_pack` (Pack container + self-describing blob plane), `test_pack_door` (host side of the `xi.pack@1` door), `test_script_pack` (`ScriptPackBuilder`), `test_pack_ledger_misattribution` (single-creator-tag invariants), `test_image_blob` (`xi/image` blob readers), `test_ingress` (`canonicalize_entry` / `canonicalize_into`), `test_pack_c` (prototype-scoped "Pack design C" net) |
| Image pool | `test_image_pool`, `test_image_pool_recycle` (size-class recycler), `test_image_pool_stress` |
| Codec / wire | `test_mp` / `test_mp_fixtures` / `test_canonical_xcheck` (canonical msgpack profile + golden fixtures), `test_yyjson`, `test_protocol` (`xi::proto` command parse + fixture parity), `test_sha256` (WS-auth bearer hashing) |
| Plugin ABI + lifecycle | `test_abi_freeze` (the `xi_host_api` freeze guard), `test_golden_plugin` (ABI compat vs `golden_plugin` + stale v9/v10 plugins), `test_pm_parse` (manifest parse), `test_plugin_exception` (C++ exceptions contained at the boundary), `test_plugin_teardown`, `test_lifecycle_asserts`, `test_set_def_race` / `test_prepare_concurrency` (CallScope gate), `test_fault_policy` (post-fault quarantine), `test_hot_reload_swap`, `test_owner_cancel_stress`, `test_certify` |
| Capability plane | `test_cap_plane`, `test_capability_handshake`, `test_cap_autoload`, `test_cap_provider_refcount`, `test_cap_reinit_race`, `test_cap_reload_window`, `test_interface_domains`, `test_preview_interface` |
| Dispatch / emit | `test_emit_gate` (ordered-emit gate), `test_wait` (`xi_wait.hpp`: precise sleeps and waits, no lost notification), `test_switch` (`xi_switch.hpp`: source and output switch, when an output must answer with a fault), `test_switch_rebuild` (an output switched off stays off through a fault reinit and a def the new object rejects, also one that races the command; what a reinit restores after a part of a def; what counts as proof that a def was taken: an instance out of service stays there when a commit fails, and a def whose asset nobody has is never the one to go back to; the answer to a delivery is kept before the next call enters) |
| Identity and audit | `test_identity_audit` covers policy, name caps, credential-source reporting, auto-seat eligibility, explicit-machine-dir check, Windows argv quoting, record serialization (incl. `run_id`). `ws_identity_audit` uses Python websocket-client against the built backend for the credential precedence matrix (file vs secret vs HMAC incl. wrong signature / missing / stale timestamp, env over CLI), missing explicit machine dir (exit 2), handshake, observer-role not auto-seated, seat and role checks, audited seat changes, refusals, the audit segment family on disk (journal envelopes) and a refused `cmd:run` (in-flight cap 1, compiles a tiny script) audited `ok:false` (skips without websocket-client). |
| Event journal | `test_event_journal` covers the envelope and gapless seq (4 concurrent producers), ring wrap with a paused writer (producer never blocks, one `journal_gap {from,to}` + counters), size rotation + retention of both families with `audit_truncated` written before the audit deletion, age retention at startup, a torn last line skipped, catch-up from disk once the ring moved on, replay across a restart (old boot, then the new boot's seq-1 `boot_boundary`), the kinds filter and `events.json` overrides; it prints the producer cost per event. Interleaving cases: a held ring slot with an active reader thread (the producer drops instead of waiting; prints max append latency), a catch-up cursor next to a writer stopped between taking records and flushing them (waits, then delivers them all), shutdown with a pending gap (the final drain persists `journal_gap`), rotation + ring lapping during a catch-up replay (gapless), injected audit flush failures (the aged audit segment survives until its `audit_truncated` notice is on disk; age retention on the timer), `boot_counter` ordering above legacy names, and a filtered cursor over 60k records (scan budget + stop flag). `ws_event_journal` (Python websocket-client, compiles a tiny script) checks `subscribe_events` from seq 1 (gapless, all kinds on the control seat), legacy `run_result` carrying the journal `seq`, `run_id` on both the `run_result` and the `control` record of `cmd:run`, live continuation, from N+1 on an observer (exact continuation, audit kinds withheld), the kinds filter, a slow subscriber (tiny receive buffer, `subscriber.max_events` 8) dropped and resumed by seq, and replay across a backend restart ending in `boot_boundary` (skips without websocket-client). |
| Plugin clients (P3) | `test_plugin_clients` covers attached pack refs (window count with and without a further attach, byte budget evicting oldest-first while the events stay, a pack over the whole budget, a dropped event giving its pack back, the id-only disk record and `expired` on catch-up and for an older boot, `pack_ref_bytes`), `xi.control@1` (reply routing, argument errors, stale tokens, `call` refused in an entry point and in a callback, timeout while queued vs. running, the outstanding bound, project-switch cancellation, destroy with outstanding requests and a blocked `call`, a wedged callback making `close` return false in bounded time, also across a rebind) and `xi.events@1` (filter, live / future / unknown-boot start, packs, `events_lost` + gapless resume, unsubscribe inside and outside a callback, a throwing callback), then 450 create/destroy cycles on three threads during delivery, replies and blocked calls with a pack producer running (no callback after close, no pack leak). Interleavings forced with latches: a provider DLL reloaded while an event callback is inside its capability; a callback reaching its own instance's rebuild; behind from the first event with all 32 slots in use; `unsubscribe` during the helper's `events_lost` callback; a fault in an `events_gap` callback; a fault of an object that is gone; a timed-out `unsubscribe` on its way into the callback while another thread subscribes again; an object of a closed project that a capability call pins, next to its namesake in the new one and a machine provider; close during an `on_reply`; a `call` that removes its own instance; commands around a project switch; teardown in the middle of a batch; endless replies next to events; the byte bound; pack releases off the producer thread and the backstop for a stuck writer. |
| Config history | `test_config_history` covers canonical JSON, the global `def_gen` counter, `(project, target)` identity, dedup by hash, persisted flips (named targets, removals), rollback lookup per project, a blob rename failure (no index entry, gen consumed) and a corrupt blob (refused on read, rewritten on put), the pre-compile script snapshot archived once per hash, torn `index.jsonl` / `workflows.jsonl` tails repaired + append + reopen, the exclusive lock, the `config` record cap, `reserve_workflows` / `append_workflows` (own generation per workflow, `used` + `cause` / `causes`, retired dependencies), no generation reuse after a failed write + crash + reopen, and retention: what is kept (newest per target, a blob and a script that only a workflow line names), the clear error for a pruned generation, changes made during a pass, a file size that cannot be read and an unreadable line (nothing they may name is deleted), a def read while a pass removes its generation, the size cap, a child process killed after every step of a pass, the background thread and `events.json`, and that `config_at` refuses instead of giving a part (a failed index or workflow write, also after later changes and a restart; a pruned def; a rename leaves no old name). `ws_config_history` (Python websocket-client, `config_swap_probe` + a compiled tier-1 probe + a script instance) checks that each mutating command writes exactly one config record and one index entry with the reply's `def_gen`: create/set/prepare+commit/rollback/rename/remove, exchange routing (only real changes, readonly skipped, reserved script commands), tier-1 rollback with an inspection in flight, script rollback + recompile replay, plugin-mismatch and cross-project rollback refused, persisted on save / working-copy commit with negatives across targets and projects, crash-recovered scratch, open/discard/load_project (duplicate targets), compile_and_load (archive once; a reload that clamps or drops a param is recorded with the new DLL's values), effective set_param values, a second backend on the same machine dir, `get_history_def` (a corrupt blob refused) and startup retention with the bounds of `events.json`. |
| Project assets | `test_assets` covers names, references at any depth, the store (streaming import, damage and repair, a crash at each step, pins against a running sweep), the tokens and handles of `xi.asset@1`, references in override layers, and blob retention (what a kept def names, newest version, pins, size cap, a def written during a pass, what an override names). `test_ws_assets.py` drives `toolbox/template_probe` through the backend: names and folder links, uploads and downloads in pieces, local path or bytes, seats, rollback across versions, a project copied to another machine, missing bytes, content the plugin refuses, a template the machine takes out, an override that waits while its version grows old, frames beside a slow rebuild, working copy with commit / discard / crash, machine layer, an instance without its asset that is renamed or made anew under a waiting override, a commit that cannot write or cannot store an asset, one killed at any point with torn files, one that an older backend left, a script's own instance refused a def without its asset and out of service when a loaded script lacks it, every toolbox plugin used, refused a def and recovered, edits in the folder, a plugin that writes, kills during puts, a save bundle run by `xi_repro.py` with and without its asset, and a large template switched under a running line (`test_ws_assets.py <exe> 16384` for 268 MB). |
| Unsaved live values | `ws_unsaved` (`backend/tests/test_ws_unsaved.py`, live backend that is always killed, never shut down): `save_project` saves every instance and the script values, or nothing when one cannot be read or written (the files are compared byte for byte); a `.xinsp_saving.json` of a save that was cut short is finished, but not over a later edit or another file; `get_unsaved` / `unsaved_changed` / `get_health` through set, set back, recompile, new source default, machine override, runtime key, recipe, create / rename / remove, working copy and commit; lost values are reported once and not put back. UI: `ui-components/e2e/hmi-unsaved.spec.mjs` (mocked backend, screenshots), `vscode-extension/test/unsaved_state.test.mjs` |
| Machine base override (P4a) | `test_machine_override` covers RFC 7386 merge-patch semantics (the RFC appendix examples: null deletes, nested objects merge, arrays/scalars replaced, non-object patch replaces), the machine-layer diff (per-key, equal-to-project drops, explicit null), the project-layer unmerge that `instance.json` gets, collision paths, dotted key removal, `split_layers` (an effective def back into both layers: shapes that differ, nulls) and the store (atomic write + read-back, traversal refused, which instance has which file, corrupt file reported). `ws_machine_override` (Python, a compiled verbatim-def plugin) checks `set_instance_def {layer:"machine"}` -> effective def + override file + `layers` view + `layer` on audit and index, `save_instance_config` / `commit_working_copy` write the project layer only, project-layer edits under an override, a program-update collision warning (machine wins), an orphan kept + reported, a plugin mismatch not applied (and refused on write), `rename_instance` keeping the override, a new instance of the old name getting its own, `clear_override` by key / whole / orphan, `create_instance` adopting a waiting override, and `rollback` writing both layers (one record, kept over save + reopen, tier-1 and staged; a rejected def or an unwritable override file leaves both layers unchanged). `ws_override_model` (Python, `switch_probe_plugin` and its staged build) runs random sequences of rename, create, remove, enable, disable, override edits and removed keys, clear, put_asset, defs of both layers that name an asset, parts of defs, refused defs, prepare with and without a commit, plugin faults with `on_fault: reinit`, rollback, save, commit, discard, a project file spoiled by hand, project switch, files that cannot be written or stored, and a backend killed at rest or in the middle of a command, against a small model in the same file, and compares every instance after each step. Before that, fixed sequences: a rollback over both layers killed at points before, in and after it and in the save that ends it, saved and discarded, with a commit that fails, and with the instance removed (both layers old or both new, and nothing kept once nothing can come back), and a def that names an asset nobody has once it runs (the commit fails, `get_health` says why). CI runs fixed seeds; for more: `python backend/tests/test_ws_override_model.py <backend> <switch_probe_plugin> <switch_probe_staged> --seeds 1-500`. |
| WS server | `test_ws_async_writer`, `test_ws_exclusive_bind`, `test_ws_teardown_race`, `test_ws_multi_conn` (seats, claim_control handoff, targeted vs broadcast routing + shared-owner release, per-connection backpressure isolation, connection cap) |
| Observability / health | `test_metrics`, `test_health`, `test_workflows` (P2b-1: workflow table parse + strict refusals (direction, output default, default JSON/kind, null export), the once-per-run I/O check over real packs (strict `f64`, `image` needs an `xi/image` descriptor), gapless `wf_seq` under 8 concurrent emitters, published state follows the highest `wf_seq` under 8 concurrent publishers, use-trace first-use / overflow / reset, index retire on removal + no inherited relation on recreation + compaction under churn; P2b-2: `$tag` matching, `frame_tag` on real packs, `fan_out` hands N subscribers the SAME pack handle with exactly N refs (no new pack, freed once), one subscriber takes no extra ref, per-subscriber drop_oldest independence, a throwing deliver releases the undispatched refs (review #16); P2b-3: call-chain cycle paths and trace attribution, the commit gate for untraced uses (waits, holds the commit up, refused, bounded), the call pool (helpers of calls polling `ready()` on a full pool, nested waits on a full pool, cancel reaching one call + its descendants, also one started after the cancel, per-run limit and independence, polling `ready()` on a full pool, the owner dying right after its drain, drain on unwind, thread restart), the commit gate (latched first use / first call / target growth / refusal and a hammer over definition pairs)), `test_crash_breadcrumb`, `test_diagnostics` (cl.exe / link.exe diagnostic parser), `test_project_versioning` (incl. the `workflows` block parser: duplicate keys rejected, malformed tag filters fail closed, `cpu_affinity` override replaces/clears, subscription-level `map` warning, legacy group `dispatch_threads` ignored, `create_project` resets the block) |
| FE supervisor | `test_qa_fault` / `test_qa_race` (respawn sliding-window + cap arithmetic), `test_qa_edge` (FE crash-report parser, the kept backend logs, crash-history JSONL, `fe_status` renderer), `test_qa_quarantine` (per-plugin crash attribution + auto-disable) |

Each file's header comment states what it proves; read it before extending.
(Older suites print `ALL TESTS PASSED`; newer ones just exit 0 — ctest keys on
the exit code.)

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
  headers), the legacy `xi_inspect_entry(int64_t)` entry (the current entry is the
  `XI_INSPECT_ENTRY(t, frame)` macro), the v12 THE CUT vocabulary (`xi::Record`,
  `xi::state(`, `xi::imread(`, `emit_record`, `t.meta(`, `TypedPack`,
  `PackSchema`, the removed soft-cancel and ambient-TLS names) and the five WS
  commands retired at v12 (checked against `g_cmd_table`). Intentional legacy
  mentions (the compat appendix in `write-a-script.md`, prose that documents a
  retirement) are opted out in `tools/.retired-terms-allow` with a reason. This is what would have caught a generated template still teaching
  the removed `VAR`/`EMIT` macros. Run standalone: `python
  tools/check_retired_terms.py`. Skipped only if no Python3 is found.
- `perf_*` — **best-case micro-throughput regression gates** (see *Performance
  baseline* below). Each metric is a best-of/minimum over repeated batches, so it
  catches a same-machine, same-backend slowdown in a hot inner op; it does **not**
  prove p99/tail or end-to-end latency. Each baseline carries an environment
  fingerprint (`xi.perf-baseline/1`): on a different CPU / JPEG backend / build
  type — or against a pre-fingerprint baseline — the gate **skips with a reason**
  rather than reporting a false regression.
- The other doc/contract gates registered as ctests (all also run standalone):
  `backend_map_check` (`tools/gen_backend_map.py --check` — `backend/src/MAP.md`
  is current), `doc_debt` (`tools/check_doc_debt.py`), `doc_links`
  (`tools/check_doc_links.py`), `contract_schema` (`contract/validate.py`),
  `contract_baseline` (`contract/baseline_gate.py`), `canonical_xcheck_py`,
  `codegen_equiv` (`contract/codegen/check_equiv.py`), `compat_manifest`
  (`node --test tools/compat_manifest.test.mjs`) and `contract_live`
  (excluded by `gate.py`'s ctest stage; run by its `live` stage).
- `template_selfcheck` — compile-only: renders every `sdk/templates` tier and
  compiles it with the plugin force-include (`/FI xi/xi_plugin_support.hpp`).
- `examples_gate` — compile-only: every script `*.cpp` under `qa/` (excluding
  co-located plugins and vendor code) is compiled exactly as the backend JIT
  would, so an example using a removed API fails the build.
- `script_selfcheck` — a compile-only guard that `xi_script_support.hpp` (force-
  included into every inspection script) stays **self-sufficient**. It compiles a
  TU that includes *only* that header; if the header ever needs a symbol it doesn't
  directly `#include` (e.g. relying on a transitive include a refactor later
  severs — as happened once with `xi::InstanceRegistry`), this goes red. The
  backend's own TUs don't catch it (they pull the header in from elsewhere), so
  this is the only automated check of the bare-script compile path.

---

## Node integration suites (`node --test`)

Run all: `cd vscode-extension && node --test test/*.test.mjs` (they launch
`build/Release/xinsp-backend.exe` — rebuild Release after a backend change;
`XINSP_BACKEND_EXE` points them at another build).
That runs the files in parallel; add `--test-concurrency=1` for a serial run.
Every backend a test spawns gets its own temp `--machine-dir` (`spawnBackend()` in
`test/helpers/client.mjs` and `ui-components/test/backend-exe.mjs`; `withMachineDir`
for a hand-rolled spawn), so parallel files never share the exclusive history lock
or write into `<bin>/../machine`. Pass `--machine-dir` yourself when a test reads
that state or needs it across a restart.

| Suite | Coverage |
|---|---|
| `protocol.test.mjs` | TS protocol mirror parses C++ fixtures |
| `health_state.test.mjs` / `run_outcome.test.mjs` / `version_compat.test.mjs` | pure TS models (`healthState.ts`, `runOutcome.ts`, `versionCompat.ts`) vs the shared `protocol/fixtures/*.json` goldens |
| `stop_all.test.mjs` | Stop All (`stopAll.ts`): every output confirmed off before the first source, failures reported, the list fetched anew and an incomplete one refused; the switch states in words |
| `core_state.test.mjs` / `instance_config.test.mjs` | view models of the Instances / Workflows views and the instance settings page (`npm run test:corestate`): state texts and icons, events, warnings, layers, edits, history rows, diff, older-backend replies |
| `ws_core_views.test.mjs` | the same models on a live backend: instance and workflow state from the journal, machine / project edits, collision + orphan warnings, stored defs, rollback, what an observer may read |
| `plet_panel_shots.mjs` (run by hand: `node test/plet_panel_shots.mjs [outDir]`) | the plet page in a real VS Code window on a live backend: a package's plet runs and stores an edit, a refused edit, a plet for another host API, one that throws, the bundled `controls`; a screenshot per state × theme × width |
| `backend_mode.test.mjs` | `resolveBackendMode` managed/attach/auto decision (FE/BE ownership) |
| `step_map_sources.test.mjs` | Step map host side, P2a (`src/stepMapSources.ts` + `src/stepMapDiagnostics.ts`, `--experimental-strip-types`, `npm run test:stepmap`): the `qa_steps` script + its `#include`d header collected in code order and scanned by site with the shared scanner (`ui-components/src/step-scan.mjs`); lexer edge cases (comments, strings, raw strings, char literals, digit separators, escapes → UTF-8, `u8`, concatenation); include resolution (quoted / `<…>` / `include_dirs`, root-bounded, `#if 0`); stale check (edited / unsaved / added / removed file since the last compile); Problems diagnostics (`xinsp2.steps`, per file, cleared on rescan). The phase-1 panel/model tests were deleted with the rail panel (step-map D12). |
| `step_map_editor.test.mjs` | Step map editor side, pure half (`src/stepMapLens.ts`, `npm run test:stepmap`), on the shared fixtures: CodeLens texts (status, ms, focused iteration, first failing check), default focus = verdict chain, §5.1 reconcile, `xi::each` lens counts, idle / stale / truncated / crashed, replay current + future, line → step, the D9 `instanceOverview` and `useBadges`. |
| `step_map_model.test.mjs` | Step map model (`ui-components/src/step-model.mjs`, P2b) against the shared fixtures (`protocol/fixtures/step-map/`) and the generated cases in `test/helpers/step_map_scenarios.mjs`: join by site, not run per site, unknown on crash / trunc / summary, stale on a stale scan (tpl fallback keeps values), helper + `#include`d header markers, `<async>`, the amber `check_failed_but_ok` verdict, focus reconcile, edges (one loop-back per scope, stubs), the §8.4 replay keys incl. the nested fall-back example, capped grids / chips / time bar on a 52-step × 30-slot run, the layout formatter (sorted keys, integers, raw UTF-8, orphans kept), auto layout (if / else / switch fan out, tall columns wrap) and the D9 instance overview |
| `step_map_panel.test.mjs` | Step map panel (P2b): the webview shell's CSP, the layout sidecar writer (`src/stepMapLayout.ts`: canonical, atomic, no BOM, orphans kept, lenient read), and the webview side of the contract §4 protocol in jsdom with the real esbuild bundle (ready → init, verdict focus + select, arrows → playhead, Esc → null, cursor vs CodeLens select during replay, chip focus, reveal, Alt+arrow → debounced `saveLayout`, live trace held during replay, `show` dropped for another run, reset, subscribe, stale / crash / amber, D9 overview) |
| `ws_client_reconnect.test.mjs` | `WsClient` (`src/wsClient.ts`) against an in-process single-client WS stand-in: an explicit `connect()` racing the reconnect loop converges to ONE connection; a superseding `connect()` fails the old connection's in-flight cmds fast (hard close — also against a half-dead peer that never answers the close frame, each cmd rejected exactly once); superseding an OPEN connection emits `close` synchronously, so consumers see close → open (never open → open) and the old socket's late close stays swallowed; `dispose()` hard-closes too (in-flight cmds reject at once, no `close` after dispose); supersede / `dispose()` clear the pending reconnect timer; a malformed URL (constructor throw) still surfaces as `close`, so the loop keeps retrying until `setUrl()` fixes it; a `503 single-client-busy` reject surfaces as `close` (no wedged CONNECTING socket) |
| `ws_basic.test.mjs` | ping / version / hello / shutdown / unknown |
| `ws_multi_client.test.mjs` | multi-client seats on a real backend: first connection controls / later ones observe (`?role=observer`), private replies, observer refusal, `claim_control` (plain / force / `control_changed` to everyone), observer leave vs controller leave, and expose's per-connection subscriptions (targeted frames, `readonly_commands` gating, `$conn` anti-spoof, cleanup on disconnect) |
| `ws_buffer_replay.test.mjs` | replay as plugin composition: a buffer plugin captures packs fed via `xi::use("buffer").process(pack)` and re-emits them on an exchange command (host no longer owns record/replay) |
| `ws_ordered_sink.test.mjs` | ordered output sink: a `"sink": true` plugin receives `use(<sink>).push(pack)` in frame-arrival order under parallel dispatch, host-stamped `$seq` strictly increasing |
| `ws_instance_state.test.mjs` | P2a instance state rows + `xi.health@1` via the `toolbox/health_probe` verification plugin: plugin self-report from a plugin thread → `get_health` row + one `instance_state` journal event with `seq` (repeats coalesced), `custom` token, caught crash → core `plugin_fault` a plugin `ok` cannot clear, remove → `removed:true`, `on_fault=reinit` → `stopping`/`starting`/`ready`, opt-in `fault_streak` on/off and its `instance.json` round-trip, a report from inside the initial `set_def` surviving open, a failed `open_project` keeping the surviving project's rows, plugin threads reporting non-stop while their instances are removed and the project is closed (DLL unloaded) and reopened, and a flapping flood (3 plugin threads flipping `ok`⇄`unavailable` every pass for 10 s via `spam` `flip:true`): `get_health` stays < 200 ms, the journal stays bounded with `coalesced` counts, final states exact |
| `ws_workflow_subs.test.mjs` | P2b-2 subscriptions with one free-running `mock_camera` (`tags: ["top","side"]`): a `workflows` block fans every frame out to two untagged subscribers (same count, each `wf_seq` unique + gapless), `tag`/`tags` subscribers partition the stream evenly, unlisted `main` gets nothing, a depth-1 `slow` subscriber drops (markers tagged `slow`, results + drops = every frame) while the fast ones never drop; `list_workflows` `subscriptions` / `lanes` / `running`, `dispatch_stats` `routing` + per-workflow blocks. Back-compat: no block → only `main`, routed by the source's `group` lane (`g1`, `max_parallel` 2), `subscriptions` `*`. Ordering by trigger id + source `seq` with worker completion inverted (`max_parallel` 2, `arrival`): identical trigger sequence to the serial subscriber, tagged subscribers get exactly their frames. Ownership: `image_pool_stats` `packs_live` + pool handles return to the idle baseline across drop_newest, a parked `block` producer, hot reload and project replacement while capturing. Lifecycle with active capture: `compile_and_load`, failed `open_project`/`discard_working_copy`/`load_project`, project switch, close, create — no `workflow`/`workflow_state` event precedes a reply and the expected transition follows it. Project switch unloads the previous script (nothing runs before the new one compiles); an undeclared subscribed workflow is listed in `unrouted_workflows` (compile reply + `dispatch_stats`) and gets no results. Source rename: subscriptions follow, live and in the saved block. `$timer`: only its subscribers tick, none = ticks discarded. One-shot cap (`max_inflight: 1`): every frame runs for all its subscribers or drops for all. `shutdown` with frames queued, parked and in flight: exit 0 and `teardown: packs_live=0 image_handles=0`. `close_project` unloads the script, and no script health / `@compile` status survives a switch |
| `ws_line_commands.test.mjs` | a streaming line under operator commands: one `run_result` per emitted frame and gapless `wf_seq` across set_instance_def / commit / rollback / instance CRUD / recompile, ordered sink, `run` next to a stream, frames queued over a script swap, partial commit (hold, refused `run`, which commits end it, `accept_partial_commit`), stale staged def, crashes and throws in an `/EHa` plugin vs health / `on_fault`, saved params after a restart (WS and `--project`) |
| `ws_config_hold.test.mjs` | no frame runs on a half-applied configuration: a partial commit next to a stuck run (takes 50 s), what does and does not repair a group (another edit, a def that cannot be read, a later commit of all), `load_project` while streaming and one that applies in part; every frame that comes while a hold ends is run or marked (40 turns next to a 100 us source); `run` next to a fast source (capacity, id order, reply first); a run that emits into its own `block` lane, depth 0 and 1, also from `xi::async` and from a staged sink |
| `ws_workflow_gate.test.mjs` | P2b-3 review fixes, forced with file latches (in-project plugins, `mock_camera`): a first use, a first call and target growth in the middle of a scoped commit, with the definition pairs each run saw, one history line per commit, and a run waiting longer than the watchdog budget; a swallowed `commit()` exception; the global fallback for a script lock; staged sink commands of failed calls; queue-full, `ready()`, cancel, fault input, untriggered call; empty selectors; a replaced instance; reload / close / shutdown while 40 calls are provably live. Round 2: a detached worker at a half-done commit, capability providers, a trace that overflows during the drain (1030 instances), and rollback with a stuck run (takes 50 s), an ignored commit, a def that cannot be read back and an unreadable override file |
| `ws_workflow_calls.test.mjs` | P2b-3 (needs `config_swap_probe`, `mock_camera`): `call` / `call_async` outputs, returned verdict and run id; `bad_io` (missing, mistyped, unset output), unknown workflow, recursion (direct, and a chain with an async link) and a callee crash as call results; cancel of one call leaves its sibling; 60 nested async calls on the bounded pool; a run that ends or crashes with 20 calls outstanding and leaked handles: none runs on, `packs_live` + image pool at baseline; a reload meanwhile; only `main` reports, uses attributed to the caller. `commit_group {workflow}`: held sets (through a called workflow, shared instance, not-yet-run workflow), the unaffected workflow publishing inside the barrier (journal order) and losing no frame, `switching` events; `wf_gen` of exactly the users moves on commit / `set_instance_def`, `workflows.jsonl` `used` + `cause`; a failed scoped commit holds all dispatch until that instance is consistent or `accept_partial_commit` |
| `ws_plugin_control.test.mjs` | P3 (needs `control_probe`, `config_swap_probe`): a plugin runs `set_instance_def`, `prepare_instance` + `commit_group` on other instances and reads their def back; error replies; `claim_control` / `subscribe_events` / `$conn` exchanges refused; `call` from a plugin thread works, inside `exchange` and `process` it errors, and a `commit_group` submitted from `process()` while frames stream completes; `control` + `config` records name `plugin:cp`; a plugin removing itself. `xi::result_attach` packs retained by the subscriber outliving the window and read back, replay with `expired` packs, a slow subscriber getting `events_lost` and catching up gaplessly, a crashing callback charged to the instance, `packs_live` and image handles back to baseline after close. `pack_ref_bytes` eviction. `on_fault=reinit` gives the new object a new token and ends the old subscription; a callback that does not return leaves `remove_instance` bounded and the DLL mapped. 25 create / rename / remove rounds plus DLL reload, project close / reopen and shutdown under a storm of requests and events, teardown at 0 packs / 0 handles. A machine provider (`control_probe` autoloaded) that subscribes and submits before the port opens, has commands in flight across project switches, and queues `open_project` behind `shutdown`; a client doing the same; a failed bind with that provider active. |
| `ws_workflows.test.mjs` | P2b-1 workflows with `toolbox/health_probe`: a legacy script is the single `main` (`list_workflows`, `health: unknown` before a run), `run_result` `workflow` + `prov {wf_seq, wf_gen}` with `wf_seq` gapless across runs and a script swap, a script with two `XI_WORKFLOW`s + an entry lists three with their I/O and journals `workflow` added/removed, `main` still runs and its use-trace fills `used` / the instance row's `used_by`, a `link_down` self-report moves `main` to `degraded` (`workflow_state` with `reason_code` `hp:link_down`) and back, `XI_WORKFLOW(main, XI_IN(image,img))` on `cmd:run` → `XI_SYS_BAD_IO` `missing_input:img` + state `error`, an unset declared output → `missing_output:n`, a clean run clears `error`, `XI_WORKFLOW(main)` + `XI_INSPECT_ENTRY` refused at load and the previous script still runs, and the swap's `workflow` events never precede the reply. Also: a plugin-free backend runs an output workflow on a plain `run`, strict `f64` (`5` → `bad_type`, `5.5` ok), a bad-I/O frame counts as `frames_error`, four malformed hand-written tables refused (direction, output default, bad default JSON, null export); parallel emission under `drop_oldest`/completion and `drop_newest`/arrival (unique + gapless `wf_seq` after sorting, same set in WS and journal, drops carry the run's `wf_gen`), `running` after a hot swap, removing a used instance → `hp:dependency_missing`, a recreated name not inheriting it, the next swap rebuilding the trace; and `shutdown` under a `health_probe` report storm exiting cleanly |
| `ws_trigger.test.mjs` | compile + timer ticks → multiple runs fire |
| `ws_trigger_metadata.test.mjs` | source-emitted event metadata rides the sealed pack end to end |
| `ws_run_inject.test.mjs` | `cmd:run` injects a sealed pack (frame + meta) |
| `ws_state.test.mjs` | cross-frame script state via `xi::kv()` persists across runs, hot reloads and param changes |
| `ws_compile_reload.test.mjs` | compile_and_load + version increment |
| `ws_compile_degraded.test.mjs` | failed mid-run compile keeps the last-good DLL and sets the sticky `@compile` status |
| `ws_reload_verify.test.mjs` | hot-reload preserves state, params, fresh code |
| `ws_lifecycle_resume.test.mjs` | dispatch goes on after a lifecycle op |
| `ws_openmp.test.mjs` | `"openmp_max_threads": 4` script: `compile_and_load` must reply (regression for the OpenMP warmup deadlocking `LoadLibraryExA` under the loader lock), then `_OPENMP` / cap / `xi::parallel_for` reduction reported via `xi::status` |
| `ws_crash.test.mjs` | null deref / div0 / array overrun → backend survives |
| `ws_plugins.test.mjs` | plugin scan + create_instance |
| `ws_packages.test.mjs` | Concurrent source builds sharing a working directory (no stray PDB), package ABI refusal, source and prebuilt loading (requires Release `golden_plugin`), contract logs, duplicate precedence, project switching, package files through `get_asset` (what is listed, pieces of one version, refusals) and the `pluginlets` of a compiled plugin |
| `ws_plugin_dirs.test.mjs` / `ws_plugin_dirs_compile.test.mjs` | `project.json` `plugin_dirs` + `plugins` coordinates, per-plugin `compile` flag |
| `ws_rebuild_plugins.test.mjs` | `build: cmake` plugins + `cmd:rebuild_plugins` |
| `ws_plugin_log_channel.test.mjs` | plugin WARN/ERROR logs forwarded to the WS `log` channel + recent-errors ring |
| `ws_cache_input.test.mjs` | a plugin caches its input pack across frames (refcount via the `xi.pack@1` vtable, zero copy) |
| `ws_na_propagation.test.mjs` | pack-plane fault path (`$fault`): script-built fault packs and propagation |
| `ws_commit_group.test.mjs` | orchestrator config swap: prepare/commit + drain barrier (`config_swap_probe`) |
| `ws_project.test.mjs` | save_project / load_project / open_project |
| `ws_persistence.test.mjs` | dispatch groups / runtime / instance `group` survive a save |
| `ws_owner_lock.test.mjs` | second-writer warning on an already-owned project |
| `ws_drop_lifetime.test.mjs` | `dispatch_stats`: the drop counter survives a reload, `reset_dispatch_stats` resets it but not the lifetime ones; `idle` |
| `ws_openmp.test.mjs` | `"openmp": true` compiles the script with `/openmp` |
| `ws_multi_file_script.test.mjs` | multi-file scripts via `#include`d headers |
| `ws_adversarial.test.mjs` | malformed JSON, huge payload, rapid-fire, path injection, double-start |
| `ws_commands.test.mjs` | start/stop, set_param, exchange_instance, etc.; the `create_project` starter `inspect.cpp` uses `XI_INSPECT_ENTRY` and compiles + runs as written |
| `ws_comprehensive.test.mjs` | compile fail, value verification, project open *(vars/JPEG-preview parts legacy)* |
| `ws_run_vars.test.mjs` | *(legacy — removed behavior)* run → vars round-trip |
| `ws_defect.test.mjs` | *(legacy — removed behavior)* `defect_detection.cpp` vars shape |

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
| `runProductionMode` | production mode: nothing compiled on save, the refusal, back to dev (screenshots: states × dark/light × two widths, `XI_SHOT_DIR`) |
| `runCrashDump` | backend crash → minidump + crash report survive with correct breadcrumbs |
| `runE2E` / `runJsonSourceUI` / `runHoverContract` / `runWebuiScreenshot` / `runStepMapEditor` / `runStepMapPanel` / `runStepMapLive` / `runTryExample` | launchers for the matching Extension Host suites below |
| `runPipeline` | launches `e2e/full_pipeline.cjs` directly (step-by-step screenshots) |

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
| `try_example.cjs` | `runTryExample.mjs` |
| `production_mode.cjs` | `runProductionMode.mjs` |
| `step_map_editor.cjs` | `runStepMapEditor.mjs` |
| `step_map_panel.cjs` | `runStepMapPanel.mjs` |
| `step_map_live.cjs` | `runStepMapLive.mjs` |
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
writes `live_hmi_{dark,hc}.png`.

Run `npx playwright test e2e/hmi-cards.spec.mjs` in `ui-components/` for
declared cards. The live station case requires a Release backend and the
toolbox example DLLs. The browser fixture uses the real blob manifest and
synthetic XEX1 frames for repeatable theme, projection, tab and origin tests.
Set `CARDS_SHOTS_DIR` to save desktop and narrow PNGs in light, dark and
high contrast. The model and DOM tests run with `npm test`.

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

**Core view screenshots** (`test/core_views_shots.mjs [outDir]`): the Instances and
Workflows views and the instance settings page in a real VS Code window (Playwright
from `ui-components/node_modules`, own user data dir) on a live backend. It edits,
clears an override, rolls back, loses and retakes control, asserts each step, and
saves every state in dark / light / high contrast, narrow and wide.
`--old-backend=<exe>` adds a backend without these commands; `--only=<scenario>`
runs one.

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

The **gated** perf ctests today are `perf_image_pool`, `perf_hotpath` and
`perf_pack` (`backend/CMakeLists.txt:920,1101,1118`; baselines in
`backend/tests/perf_baselines/`). Numbers from a recent sweep. Drift if you change ops / encoders. These are
**best-case micro-throughput** figures (best-of/minimum timing) — a floor for a
hot op on the reference machine, not a p99/tail or end-to-end latency budget.

The committed perf-gate baselines (`backend/tests/perf_baselines/*.txt`) each
carry an `xi.perf-baseline/1` environment fingerprint (cpu, logical_cores, os,
build_type, opencv, jpeg_backend, xinsp commit). (The `jpeg_backend` field and
the backend-aware `jpeg_<backend>_q85_1920x1080_us` key date from the retired
`perf_jpeg` gate.) A run whose fingerprint doesn't match the baseline (different
hardware/backend/build, or an old baseline with no fingerprint) is **skipped
with a reason**, not failed. Re-capture on a machine with
`-DUPDATE_BASELINE=ON` (see `backend/tests/perf_gate.cmake`).

**Core pinning (gate mode).** On a hybrid P/E-core CPU the gate medians were
bimodal from thread placement alone (`perf_hotpath` p50 2 µs vs 5-6 µs; the
slow mode shows whenever the bench threads spread over several physical cores,
even all-P-core ones). So every bench's `--gate` mode first calls
`xi_perf::pin_to_performance_cores(n)` (`backend/tests/perf_fingerprint.hpp`):
top `EfficiencyClass`, then the OS-preferred `SchedulingClass`, then the first
`n` physical cores (all SMT siblings) as a hard affinity mask. `bench_hotpath`,
`bench_image_pool` and `bench_jpeg` use 1 core; `bench_pack` uses 2 (its
closed-loop lane needs a second core: 8 µs on one). Thresholds are unchanged.
The bench prints `# perf-pin: ... logical processors: ...`; set
`XINSP_PERF_NO_PIN=1` to disable. Windows only (`TODO(linux)` stub prints
"unpinned"). Measured after the change: 10/10 consecutive `ctest -R perf_`
runs passed, `perf_hotpath` 2 µs on every run.

### JPEG encode (q=85)

*Not gated.* Since v12 the backend has no JPEG encoder (encode is the
`xi.jpeg.encode` capability in the imgcodec plugin); `bench_jpeg` now builds in
`toolbox/` as a manual dev bench with no ctest (`toolbox/CMakeLists.txt:648-660`).

| backend | per-encode | throughput |
|---|---:|---:|
| stb (no SIMD) | 17.30 ms | 120 MP/s |
| OpenCV imencode | 16.36 ms | 127 MP/s |
| **libjpeg-turbo** | **2.71 ms** | **765 MP/s** |

### Image ops (1920×1080)

*Historical.* These figures predate the OpenCV-free core; the backend no longer
ships an op library with an IPP/OpenCV/C++ dispatch — image ops live in plugins
(OpenCV via `xi_cv.hpp`). Kept for reference only.

| op | C++ only | OpenCV | **IPP** |
|---|---:|---:|---:|
| toGray (RGB→Gray) | 1.89 ms | 0.89 ms | **0.73 ms** |
| threshold | 1.09 ms | 0.59 ms | 0.68 ms |
| gaussian(r=3) | 26.83 ms | **1.16 ms** | 2.73 ms |
| sobel | 5.02 ms | 8.03 ms | 5.26 ms |
| erode(r=1) | 24.66 ms | 0.63 ms | **0.55 ms** |
| dilate(r=1) | 24.64 ms | 0.63 ms | **0.54 ms** |

(Historical dispatch order was **IPP → OpenCV → portable C++**, selected at compile.)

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
  Packs and image blobs pass **by refcounted handle** across in-process
  plugin boundaries (no serialize, no pixel copy — see `test_pack_door`,
  `ws_cache_input`), with bounded, refcounted ownership. `ImagePool::create`
  draws its pixel buffer from the **pixpool size-class recycler**
  (`xi_image_pool.hpp:60`, no zero-fill), and `release` returns it there — so
  steady-state output allocation is mostly recycled, but a cold size class or a
  burst still allocates. The measured cost (`bench_image_pool`) is small enough for
  target rates (its header explains why buffer reuse isn't worth it) — but this is
  *bounded, acceptable* allocation, **not** "zero allocation per frame".
- **The runtime timer / synthetic-source cadence is soft (best-effort), not
  guaranteed.** Timer ticks are paced by a deadline with high-resolution waits
  (`xi_wait.hpp`): the rate holds (1000 fps gives ~999 on the dev PC), but one tick can
  come late under load, and ticks missed behind a full `"block"` lane are not made up
  for. Not a guaranteed frame clock.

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
  (Windows-only; skips on non-`nt`.) `qa/qa_restart_truth/` covers what comes after a
  crash or a boot: sources start again or stay stopped, missing and silent ones show in
  `fe-status.json`, a long command is waited for and a hang is not, and a script or project
  that does not load can be repaired in place, and the logs of the last backends are kept. `qa/qa_restart_edges/` adds frames that no
  workflow takes, a script that is not there, a hang that holds the log lock, and bursts of commands. `--compat` with `XINSP_FE_EXE` /
  `XINSP_BACKEND_EXE` runs an older FE or backend against the new other half.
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
  `qa_timer_scope` (the process keeps the normal timer resolution, no loaded DLL can ask
  for another, `--timer-1ms` raises it), `qa_runtime_settings` (live `set_timer_fps`/`set_process_priority` + the
  `project.json` `runtime` block applied on open).
- **A result must not look good when something failed** — `qa/qa_result_truth/`: what
  `process()` returns for a missing, crashed, quarantined, door-less, sink and
  hard-failing instance (a fault pack with the reason and the name) against a door that
  had nothing to say and an empty input; `undelivered` in `run_result` and `get_health`
  for a sink that refused, crashed or is missing; the line `degraded` with that reason and name,
  also in the FE's mirror file, until the sink takes a pack, is switched off, rebuilt or removed;
  the open-time warning for outputs in
  completion order; a hung sink trips the watchdog, which names it, and waiting for
  earlier frames does not.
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
- **Pose and ROI** — backend ctest `pose` covers pack I/O and affine geometry.
  `python tools/run_qa.py example_roi_measure` checks teach, rotation, drift
  without correction, blank-frame failure and both overlay layers.
- **Controls geometry** uses backend ctest `controls` for draft isolation
  and validation. The ROI example also checks the instance schema and edits.
  In `ui-components`, run `npm test` for affine handle math and
  `npx playwright test e2e/controls-geom.spec.mjs` for the settings page
  with simulated webview messages. Set `XI_GEOM_SCREENS` to a directory
  to capture the light and dark, wide and narrow PNGs.
- **Overlay pluginlet (xi.overlay/1)** — ctest `overlay_plet_test` (builder entries,
  msgpack shape, limits + `meta.trunc`, demand gate, blob_analysis UI frame through
  real imgcodec + expose; prints unsubscribed vs subscribed cost). UI half:
  `toolbox/pluginlets/overlay/ui/lib/overlay.test.mjs` +
  `ui/widgets/xi-overlay-layer.test.mjs` (in ui-components `npm test`); browser render
  + screenshots: `ui-components/e2e/overlay.spec.mjs` (`OVERLAY_SCREENS=<dir>`).
- **roi_measure** — ctest `roi_measure_test`, built on the SDK harness
  `sdk/testing/xi_plugin_harness.hpp`. It covers a fixed and a pose-following ROI,
  the `xi::pose::bind` faults, the preview frame only while watched, and a fault's
  `na` + reason frame with no image. Live-view locking, `publish_overlay` and
  `publish_values` are covered by ctest `cap_ui_egress_test` (including RGBA previews).
  ctest `harness_staged_test` runs the harness's prepare / commit / drop wrappers
  on `config_swap_probe`.
- **OpenMP plugin unload** — `sdk/testing/tests/omp_probe` runs OpenMP work, built three
  ways: OpenMP in the plugin, only in a linked static library, only in a third-party
  DLL. ctests `harness_omp_test`, `harness_omp_static_test` and `harness_omp_dll_test`
  unload each while its OpenMP workers are alive and must exit 0 with the runtime
  still loaded. `qa/qa_omp_unload` does the same through a
  backend project reopen and close, then a clean shutdown. Both crash without the
  runtime pin in `xi_abi.hpp`.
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
- **Line invariants** — `qa/qa_line_invariants/` streams numbered frames through one
  workflow into an ordered sink while it sends `set_instance_def` / `commit_group` /
  stop / start: every frame is delivered or counted as dropped, the sink order holds,
  a crash in an in-project plugin reaches its health row, a renamed instance is
  `ready`. And the [accounting](reference/ws-protocol.md#event--backend-to-client) from outside: emitted == results + drop
  markers + `not_ready_lifetime` + `unrouted_lifetime`, with frames of every kind.
- **local_image_source auto mode** — `qa/qa_local_auto/` proves the reused
  "local" source self-emitting a folder on a timer (auto-update).
- **BE-served dashboard** — `qa/qa_get_dashboard/` proves that the deprecated `cmd:get_dashboard`
  still serves `<project>/dashboard[.<name>].json` (missing → found:false; path traversal
  blocked). The HMI reads the asset `dashboard.json` first (`test_ws_assets.py`, HMI e2e).
- **Export bundle (AOT, no toolchain)** — `qa/qa_export_bundle/` exports a
  project via `tools/export_bundle.py`, then runs the bundle backend with `--aot`
  and a **stripped PATH** (no `cl.exe`) and still inspects — proving prebuilt
  plugin/script DLLs load with no compiler on the target.
  It also removes a toolbox plugin, a package plugin and an asset from a bundle, with and without
  their entry in `deploy.json`: the open check and `verify_bundle.py` must fail although the repo has them.
- **Production mode, end to end** — `qa/qa_production_mode/` exports a project with a package, an
  encoded template, a licence plugin, an `auto_enable` output and a plugin that stands for real equipment. It
  verifies the bundle (same, another def, a missing frame, a script that pushes to the equipment), then
  runs it with a bare `PATH`: damaged and added files, outputs off, tuning kept over a restart,
  every way around the refusals (a plugin client, a working copy, `save_project`, another project), a commit cut
  short with a torn `project.json`, a working copy and a snapshot with other instances, the licence
  refused, unreachable, accepted again, and an answer that comes after the project was opened again, and production mode on the dev box and back. Units:
  CTest `deploy` (manifest, damage and tuning, encoded assets).
- **ImagePool throughput** — `backend/tests/bench_image_pool.cpp` (gated as
  `perf_image_pool`): create/release cost; its header records why buffer reuse isn't worth it.
- **Pack-plane per-frame cost** — `backend/tests/bench_pack.cpp` (gated as
  `perf_pack`): absolute ns/op for pack build, free, sealed typed reads and
  move-on-hop. It replaced `bench_record` / `perf_record`, which measured the
  Record in-process handoff and were removed with the Record data plane in THE
  CUT (ABI v12). `backend/tests/bench_hotpath.cpp` (`perf_hotpath`) measures the
  full emit → bus → lane → inspect → ordered-result span; `--gate` also prints
  (informational, not gated) the same scenario with a DECLARED workflow — one
  pack resolve + I/O check, the table entry, the reply resolve/check/release
  (no output / one `i64` output). `bench_hotpath --fanout` (manual, informational) runs 1 vs 3
  subscribers with the process pinned to 1 and to 3 performance cores, separating
  the fan-out's own cost from 3 lanes sharing one core. A frame settles only when
  every subscriber completed or dropped it (`--subscribers N` with a shallow
  queue no longer hangs). It links the engine's parts, not `service_*.cpp`:
  `node tools/bench_run_path.mjs` (manual, informational) drives a live backend exe
  with a blocking source through the whole run path, with `use()`, sync and async
  workflow calls and an attached image pack (`xi::result_attach`, against the same pack
  not attached), and compares two builds when given two `--exe=`.
- **Linux** build path is not in CI (`.github/workflows/ci.yml` runs only
  `windows-latest`). `gate.py` itself is platform-neutral (Ninja Multi-Config
  under g++) and `tools/setup-linux.sh` exists, but the Windows-first WS server,
  SEH usage and `cl.exe` compile driver make Windows the only gated platform.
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

**Private TEMP dirs — use `iso_tempdir()`.** A driver that points its backend's
`TEMP`/`TMP`/`TMPDIR` at a private dir must get it from
`qa/lib/backends.py: iso_tempdir("<fixed name>")` (`spawn_backend(tag=…)` does
this for you as `<tag>_iso`). The backend builds scripts in
`<dir>/xinsp2/<pid>/` — a ~210 MB `.pch` per backend — and only reaps the
`<pid>` dirs of dead backends **under the same dir** on startup. So the name
must be stable per driver/role, never per port or pid: `<tag>_iso_<port>` once
leaked ~230 MB per run (27 GB in one night). `iso_tempdir()` also sweeps dead
backends' build dirs at driver exit, so a normal run leaves nothing behind and a
hard-killed one leaves at most one build dir per name; it also prunes
`<dir>/xinsp2/crashdumps/` to the newest 10 files or the last 3 days. Two
concurrent runs of the same driver can share the **iso dir** safely (each backend
owns only its `<pid>` subdir; both reapers skip live pids). That does not make
the drivers themselves concurrency-safe: `qa_run_result` (`xi_rr_slow`) and
`qa_dispatch_groups` (`xi_dg_clampB`, ...) rmtree and rebuild fixed-name project
dirs under `%TEMP%`, so two concurrent runs of either wipe each other's project
mid-test (known limitation). Throwaway project copies under `%TEMP%` should be
removed at exit too (`atexit.register(shutil.rmtree, dst, True)`; in
`vscode-extension/test/*.mjs` use `tmpProject(prefix)` / `cleanupOnExit(dir)`
from `helpers/tmp.mjs`).

## How to add a new test

1. **C++ unit** → `backend/tests/test_<name>.cpp` + add to
   `backend/CMakeLists.txt` (model after the closest existing entry).
   `add_test(NAME <name> COMMAND test_<name>)` registers it for ctest.
2. **Node integration** → drop a new `*.test.mjs` under
   `vscode-extension/test/`. Use the existing
   `helpers/client.mjs` for spawning a backend: `withBackend(fn)` or
   `spawnBackend(args, {stdout, cwd})`, which start it on `--port=0` and read
   the real port back from its `listening on ws://host:PORT` stderr line.
   Never guess a random port — a 30000–50000 pick can land in a Windows
   excluded port range (Hyper-V/WinNAT reservations) or an in-use ephemeral
   port and flake with `failed to bind`. (The standalone `run*.mjs` launchers
   still pick random ports.)
3. **E2E** → add a `cjs` under `vscode-extension/test/e2e/`, dispatch
   from `e2e/index.cjs`, write a `runFoo.mjs` launcher. Use
   `journey_helpers.cjs` for screenshot + `editAndSave` patterns.
