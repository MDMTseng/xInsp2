# qa_watchdog — per-worker watchdog + exit-on-hard-trip

The inspect watchdog (`--watchdog=MS`) used to track a **single** deadline slot
and was **disabled** when `parallelism.dispatch_threads > 1` — a wedged worker
under a parallel pool went undetected. Two changes (burst-parallelism item #1):

1. **Per-worker:** the watchdog now tracks a deadline **slot per in-flight
   inspect**, so it protects every dispatch worker under N > 1.
2. **Hard trip exits for respawn:** an inspect that overruns its budget gets a
   1 s grace (a merely-slow frame that finishes in time is left alone); if the
   same inspect is still running after the grace, the backend **exits** with
   `WATCHDOG_EXIT_CODE` (`0x5744`, `backend/src/service_state.hpp`) so the FE
   supervisor respawns a clean one. It never `TerminateThread`s a worker — that
   would leak the per-instance lock (deadlocking the instance) and risk heap
   corruption. (The former soft cooperative-cancel phase was removed; nothing
   a script polls can stop a wedged frame short of the hard trip — see
   `backend/src/service_main.cpp`, "P2.4 watchdog".)

`driver.py` runs the backend directly (`--watchdog=500`) on this project
(`project.json` sets `dispatch_threads=4`); `inspect.cpp` is a runaway inspect
(an infinite busy loop that never returns). The driver asserts the backend exits
on its own with `0x5744` and that `be.log` carries `watchdog HARD trip`.

```
python driver.py     # VERDICT: PASS
```

The equivalent N=1 path (and the WS-level contract) is covered by the extension
test `vscode-extension/test/runWatchdog.mjs`. Windows-only (plugin/script
compile); the driver has no explicit non-`nt` skip. See
`docs/guides/write-a-script.md` (Parallel dispatch).
