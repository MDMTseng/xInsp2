# Batch testing (U7)

Score an inspection against a labeled set of saved images: confusion matrix,
measurement distributions with Cpk, and an A/B diff between two runs. The user
guide is [`../guides/batch-testing.md`](../guides/batch-testing.md). The testset
format is [`xi.testset/1`](../contracts/testset.md).

## Constraints

- No core change. A batch run is `cmd:run` with `frame_path` + `meta`. The host
  already stamps `$origin:"inject"`, so `record_save` and the HMI counters skip it
  under the [origin contract](../contracts/origin.md).
- Verdicts come from `run_result`. Values come from the project's `expose`
  channels (`report` entry + top-level scalars), because `run_result` carries
  only `code` / `msg`.
- One item at a time, since `cmd:run` is serial by contract.

## Phase 1: CLI + static HTML (shipped)

`tools/xi_batch.py`: it connects to a backend or spawns one, claims the control
seat (asking before it forces), opens the project, then runs each item with a
per-item timeout and an abort after N consecutive failures. It writes
`batch-<ts>.json` (`xi.batch/1`) and an optional self-contained HTML report, and
diffs against an older result with `--compare`. Tests:
`tools/test_xi_batch.py` (pure logic, gate `ctest` stage) and
`qa/qa_batch_tool` (live, gate `qa` stage).

## Phase 2: workbench Batch tab (not built)

A Batch tab in the VS Code workbench over the same JSON:

- Pick a testset from `assets/testsets/`, run it, and watch the progress.
- A clickable confusion matrix and item list. Opening an item re-runs it with
  the same injection, so the step map and image viewers show that frame.
- Pin a result as the baseline and show flips and deltas against it after each
  re-run (the `--compare` data).
- Histogram per measurement with the LSL / USL markers.

Decided (2026-12-13): the tab spawns `xi_batch.py` and reads its JSON report.
The CLI's JSON is the contract between the two, so the statistics have one
implementation. A field the tab needs is added to the CLI output first.

Open questions for phase 2:

- Pausing continuous mode for a batch and resuming it afterwards. Today the
  user must stop the line.
- Whether a result should carry the script generation and the instance defs, so
  an A/B diff can show what changed between the two runs.
