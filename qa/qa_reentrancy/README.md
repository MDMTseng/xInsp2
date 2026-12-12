# qa_reentrancy — declared reentrancy + per-instance concurrency cap

Proves the safety + sizing model for the parallel dispatch pool
(`parallelism.dispatch_threads > 1`). The `concurrency_probe` plugin reports the
max number of dispatch workers seen inside its own `process()` at once.

`driver.py` runs one continuous session at `dispatch_threads=4` (set in
`project.json` → `parallelism`); `inspect.cpp` drives three instances every frame
through their `xi.pack@1` doors (`xi::use(name).process(pack)`), and the driver
reads each probe's accumulated counters afterwards via `exchange_instance`
`{command:"stats"}`:

| Instance | Plugin | Declares | Expected max concurrency |
|---|---|---|---|
| `serial`   | `concurrency_probe`    | (not reentrant)            | **1** — host serializes per instance |
| `parallel` | `concurrency_probe_rt` | `reentrant: true`          | **≥ 2** — runs concurrently |
| `capped`   | `concurrency_probe_rt` | `reentrant` + instance.json `max_concurrency: 1` | **1** — per-instance cap holds |

The `parallel` instance sets `config.rendezvous_ms: 500`: a caller that is alone
in `process()` waits up to that long for a second caller, so "≥ 2" does not hinge
on two workers happening to overlap inside an 8 ms sleep. If the host serialized
the instance, nobody can enter, the wait times out and `maxc` stays 1, so the
check still fails for the right reason (verified by forcing `max_concurrency: 1`
on `parallel`: `maxc_parallel=1`, FAIL).

So a plugin is **safe by default** (unflagged → serialized), opts into
parallelism with `reentrant: true`, and a reentrant instance can be **sized** with
`max_concurrency` (the non-reentrant lock is just the M=1 case of that cap).

```
python driver.py     # VERDICT: PASS
```

Windows-only (plugin/script compile via cl.exe); the driver has no explicit
non-`nt` skip. See
`docs/guides/write-a-script.md` (Parallel dispatch) and
`docs/reference/instances.md` (`max_concurrency`).
