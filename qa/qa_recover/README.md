# qa_recover — FE supervisor recover-and-heal (Phase G, #92)

The FE's **give-up** path (a backend that crashes forever → respawn → hit the
cap → latch down) was proven by the former `fe_supervisor` example (removed at
THE CUT). This project proves the **happy exit** that path can't: a backend that
crashes a *few* times and then **recovers** must bring the FE back to a healthy,
un-latched state, and the FE must **not** hit the respawn cap (test plan FE-E5 /
safety property SP4).

(The old PLC "safe state" log lines — `ENTER SAFE STATE` / `CLEAR SAFE STATE` —
were removed 2026-06; the FE now just supervises. The recover transition shows up
as a `backend healthy` line after the last `respawning backend`, and
`fe-status.json` returning to `state=="healthy"`, `latched==false`. PLC line-safe
handling lives in the comms sidecar, see `docs/internals/comms-sidecar.md`.)

The `crash_then_heal` plugin (instance `healer`, `crash_count: 2`) crashes the
backend inside its first `crash_count` `process()` calls — uncatchably, via a raw
`std::thread` null-deref (same technique as `qa/qa_func/plugins/raw_thread_crash`)
— counting in a marker file that survives the process dying
(`XI_QA_RECOVER_MARKER`, inherited FE → backend → plugin). Once the threshold is
reached it returns normally forever, so the backend stays up. `inspect.cpp`
drives `healer` once per frame through its `xi.pack@1` door.

`driver.py` launches `xinsp-fe.exe --project=<this dir> --autostart-fps=4` on a
free port and asserts, from the FE log, `crash-history.jsonl` and
`fe-status.json` (both written next to `--be-log`):

- ≥1 crash-history record, all with `reason=="BackendExit"` (death detected),
- ≥1 `respawning backend` line,
- a `backend healthy` line **after the last** `respawning backend` — **the
  recover transition, the whole point** — and `fe-status.json` `state=="healthy"`,
  `latched==false`,
- **no** `staying down` / `RespawnLimitExceeded` and no `cap_hit` record
  (recovered before the cap),
- the marker counted **exactly** `crash_count` crashes,
- the backend is listening and the FE still running at the end; no orphan after
  shutdown.

```
python driver.py     # VERDICT: PASS
```

Windows-only today (process spawn / Job Object); the driver has no explicit
non-`nt` skip. See
[`docs/archive/fe-be-split-test-plan.md`](../../docs/archive/fe-be-split-test-plan.md)
"Phase G".
