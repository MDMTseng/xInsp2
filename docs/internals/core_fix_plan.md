# Core Fix Plan — open residue

**Status (2026-07-01, updated):** the Parts I–IV plan is **implemented**, and the
2026-07 core top-5 follow-ups (**G3.2, G4/OQ-5, OQ-7a, OQ-7b, A4**) have since **landed on
`master`** (`d7af0c0`..`f7b3b3a`, plus ws-doc `9df4fe2`). The full plan — the
evergreen analysis *and* the landed remediation — is archived verbatim at
[`../archive/core_fix_plan-2026-07.md`](../archive/core_fix_plan-2026-07.md). This file
tracks only what is **still open**.

> **`§`-number citations resolve to the archive.** Every `core_fix_plan.md §N` reference
> across the source, tests, and docs points at the archived full plan
> (`../archive/core_fix_plan-2026-07.md`), which keeps all `§1`–`§28` anchors intact. No
> reference was rewritten in the split.

**What landed** (see the archive for detail + the git log / tests for proof):
- **Part I** — parallel-region context safety: A1 fail-loud, A2 `trigger_snapshot()`,
  **A4 explicit-trigger entry** (`xi_inspect_entry_tv(const xi_trigger_view*, int)` +
  the `XI_INSPECT_ENTRY(t, frame)` macro — the host passes a self-contained trigger,
  the ambient thread_local seam is gone from the user contract; legacy
  `xi_inspect_entry(int64_t)` still supported), B1 `xi::parallel_for`, B2 load-time OMP
  warmup, C1/C2/C3 owner propagation (`test_parallel_safety`, `xi_parallel.hpp`,
  owner thunks).
- **Part II** — core minimization + host-API evolution: Phases 0–4, i.e. freeze guard +
  golden plugin → `get_interface` door → `xi.preview` carve → per-domain interfaces →
  **retire the monolith (ABI v11 大破大立)**.
- **Part III** — plugin-management hardening: G1 subprocess certify, G2 per-plugin
  culprit stamp + quarantine, G3.1 lifecycle×thread contract docs.
- **Part IV** — tooling: T0.1 sanitizers (ASan live), T0.2 salvaged fuzz smoke, T0.3 perf
  gates, T1.1/T1.2 clang-cl in-process libFuzzer + UBSan, and the §28 race nets
  (`test_emit_gate`, `test_hot_reload_swap`, `test_owner_cancel_stress`).
- **2026-07 core top-5** (landed after the archive split):
  - **G3.2** — debug illegal-transition asserts in `CAbiInstanceAdapter` (`49f63f1`).
  - **G4 / OQ-5** — opt-in `code_change`-style state-migration hook (`62d8b9a`).
  - **OQ-7a** — minimal observability export: `cmd:metrics` + latency histogram
    (`cc7ff1a`, documented in `docs/reference/ws-protocol.md` at `9df4fe2`).
  - **OQ-7b** — opt-in static cross-plugin Record field contract (`c5fe591`;
    Record-era — the Record plane was deleted at THE CUT, v12; the pack-plane
    successor is the `contract/` decl + codegen system, see
    [`typed-io.md`](typed-io.md)).
  - **A4** — explicit-trigger entry `xi_inspect_entry_tv` + `XI_INSPECT_ENTRY(t, frame)`
    (`7e4c48d`; legacy `xi_inspect_entry(int64_t)` still supported).
- **2026-07-11 contraction (this branch):**
  - **A4 finished** (`a293cfe`) — per-run identity (run_id / frame_path / verdict
    routing) moved off ambient thread_local onto ONE explicit host-side
    `RunContext` (RAII `RunContextScope`), propagated by `xi::async` /
    `xi::parallel_for` (pointer; they join) and `xi::spawn_worker` (worker-owned
    by-value snapshot, `result_slot = nullptr`). Retires the F4 relational marker
    (`g_trigger_ctx_` / `TriggerCtxScope` / trigger_ctx thunks), the
    silent-result guard (a worker verdict now reaches the run), and U3's
    `g_run_id_` TLS + `xi_script_set_run_id` thunk; J4's `-6` push rejection is
    preserved, re-expressed structurally. Off-run reads fail loud (Debug abort /
    Release warn-once + sentinel). Frozen ABI untouched; `xi_trigger_view`
    gained `run_id`/`frame_path`.
  - **Cooperative-cancel layer retired** (`93de38b`) — the ticket-epoch
    soft-cancel (incl. the G3 TicketScope and the C1 verdict-safety machinery)
    is gone; the watchdog is one phase (overrun → grace → hard `_Exit`+respawn)
    and `cancellation_requested()` is token-only (per-task `CancelToken`,
    `Future::cancel()`).
  - **TypedPack deleted** (`cba51fe`) — `Pack`/`PackBuilder` is the only
    in-process container (script-side `ScriptTypedPack` unaffected).

---

## Still open

| Item | From | State | Flips / unblocks when |
|---|---|---|---|
| **§28 action 2 — Linux CI lane → real TSan** (also unlocks UBSan/libFuzzer at scale). | archive §28 | **Blocked on `OQ-1`.** Windows has no reliable TSan; the race nets currently lean on ASan + `XINSP2_STRESS_SCALE`. | User stands up a Linux CI lane. |
| **OQ-7 residual — WS protocol *negotiation*.** (The other two OQ-7 gaps — metrics/latency histograms and the Record static schema contract — landed as **OQ-7a**/**OQ-7b** above.) | archive §21, §27.5 | Backlogged; "don't gold-plate" (archive Invariant §27.5). | A concrete need appears (e.g. a client-compat break). |
| **Bus-level deterministic replay** — journal tap in `TriggerBus::emit`, preserving original trigger ids / arrival timestamps (logical + gate/credit modes). Spec drafted; **not implemented**. | replay design notes (2026-07) | Deferred. Pack-level on-disk record/replay now exists as plugins: `record_save` (sink → `.xex1`) + `record_replay` (source; byte-lossless round-trip incl. `$channel`/`$seq`, `toolbox/record_replay/README.md`), and the `cache` plugin covers in-memory "buffer last N + re-inspect". What is still missing is arrival-timing / trigger-id fidelity at the bus. | Determinism/audit becomes a stated requirement. |

### Deliberate non-gaps (recorded so they aren't re-chased)
- **A4 in-repo example migration** — the SDK entry, host wiring, loader, and compat
  fallback all landed and are proven (`test_parallel_safety` A4 cases + a real
  force-include compile of a migrated script exporting `xi_inspect_entry_tv`). Older
  scripts were **intentionally left on the legacy `xi_inspect_entry(int64_t)` path**
  — the loader still falls back to it (`xi_script_loader.hpp:143-166`), so bulk
  migration is churn, not a fix. (At this writing, 29 `.cpp` files under `qa/`
  still use the legacy entry — e.g. `qa/crash_tests/*` — and 24 use
  `XI_INSPECT_ENTRY`.) New scripts should use `XI_INSPECT_ENTRY(t, frame)`.
- **GroupLane deque / drop-policy** race — covered black-box by the r8 surge tests; the
  EmitGate primitive it feeds now has a dedicated probe (archive §28 Tier-1).
- **status coalesce map** — a mutex-guarded map (`g_eng.status` under
  `g_eng.status_mu`) in `backend/src/service_result.cpp` (`set_status_internal`); already the solved lock pattern, not header-isolatable, covered
  black-box by the `qa_*` WS tests (archive §28 Tier-3). Not gold-plated with an exe-linked harness.

---

Decisions and their trail live in
[`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md); the frozen-ABI rule in
[`adr-001-host-api-freeze.md`](adr-001-host-api-freeze.md).
