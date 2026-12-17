# FE / BE split — supervisor + crash history

**Shipped design-of-record.** Process isolation + the SHM mesh were removed
2026-05 — every plugin (cameras included) runs **in-process** in the backend (BE)
compute core. The trade was deliberate (*a dead plugin means a dead pipeline
regardless of isolation*), but a deployed line still needs something to keep the
backend running when the BE dies. That's the **frontend supervisor (FE)**,
`xinsp-fe.exe`: it owns the BE process lifecycle; the BE owns all compute.

The FE is a **pure restart-supervisor + crash-history recorder**. It does **not**
broker line safety — driving the PLC to a safe state on a BE crash is the job of a
**comms plugin's own sidecar process** (see [Line safety](#line-safety) below),
not the core or the FE.

## The boundary

```
   xinsp-fe.exe  (supervisor)
     spawn → monitor → on death: read crash report → record history → respawn (rate-limited)
        │ CreateProcess + Job Object (kill-on-close)
        ▼
   xinsp-backend.exe  (compute core)
     --project/--script/--autostart-fps → self open → compile (dispatch is then on); all plugins
     in-process; fatal crash → minidump + JSON crash report, then exit
```

- **BE = compute.** All plugins + the inspection script, in-process. A fatal fault
  writes a minidump + JSON crash report (`SetUnhandledExceptionFilter`) and exits.
- **FE = lifecycle.** No image processing, never loads a plugin. Spawns the BE
  under a Job Object (kill-on-close), watches it, reads the crash report on death,
  records crash history, respawns (rate-limited).

## Line safety

The FE no longer brokers PLC safe-state. Instead, a **comms plugin spawns its own
sidecar process** that holds the PLC link, watches the backend process handle, and
signals the PLC to go line-safe if the backend dies. Because the sidecar is a
separate process owning the PLC connection, it survives a BE crash and reacts
independently of the core and the FE — neither core nor FE is on the safety path.
See [`comms-sidecar.md`](./comms-sidecar.md) for the full pattern (lifecycle,
the handle-watch primitive, and cross-platform notes).

## Backend headless autostart

So the FE needs no WS client (there is no C++ WS client — the server is
server-only), the BE self-runs a project from the command line: after binding its
WS port, `service_main` synthesizes the same wire commands a client would send.

| Flag | Effect |
|---|---|
| `--project=DIR` | `open_project` at boot |
| `--script=PATH` | script to `compile_and_load` (default: `project.json` `script`) |
| `--autostart-fps=N` | N>0: synthetic timer ticks at N fps; N<0: none; 0 (default): `runtime.timer_fps` of project.json. Dispatch is on either way |

The WS port stays open so a UI can attach later; reply frames are no-ops while no
client is connected.

## Liveness detection (three layers)

A backend can fail without crashing — it can hang. The FE catches that with three
independent budgets, each watching a different boundary:

- **Boot hang** (`--boot-timeout-ms`, default 60 s): the BE bound its port but never
  reached `autostart: ready` (or [`degraded`](#a-boot-that-cannot-inspect)). Respawn.
- **Serving-loop wedge** (`--heartbeat-stale-ms`, default 15 s): the BE writes a
  monotonic heartbeat from its serving loop; if it stalls while the port still
  accepts TCP, a synchronous WS handler has wedged `srv.poll()`. Respawn, unless the BE said
  that it [works on a command](#a-command-that-takes-long).
- **Dispatch-worker wedge** (`--watchdog-ms`, default 60 s): the serving-loop
  heartbeat keeps advancing even when a dispatch **worker** is deadlocked inside a
  plugin's `process()` — so on an unattended line the inspection could silently
  stop while the FE shows healthy. The FE arms the BE's per-inspect watchdog
  (`--watchdog=N`, off in the bare BE), which times each inspect on the worker
  itself (every run), and the delivery of its outputs with a budget of its own; the
  watchdog is **one phase**:
  overrun → grace window → hard `_Exit`, and the FE respawns. (The former
  cooperative soft-cancel phase — the ticket-epoch cancel the watchdog used to
  arm before exiting — was retired 2026-07-11, commit `93de38b`. Wire deltas: a
  frame that exceeds its budget but returns during the grace is a **normal
  trusted verdict** — there is no `no_verdict`/`watchdog_cancelled` result
  anymore; a genuinely wedged frame hard-exits and respawns instead of
  soft-aborting.) Generous by default so a legitimately
  long frame isn't killed; `--watchdog-ms=0` disables it (e.g. a dev stepping a
  long inspect). The arming is the *supervised-deployment* fail-safe — the bare BE
  default stays off.

The thread that decides this takes no lock, logs nothing and allocates nothing: a wedged plugin may
hold the lock of `stderr`. The log line, the `fault` health and the event are written by a second
thread (`xi_last_words.hpp`), and the process ends after at most 3 s whether they got out or not.

All three end in the same place: respawn, rate-limited by the consecutive-failure
cap, which latches `"down"` when exhausted.

### A command that takes long

Commands run on the serving loop. Some may take longer than the heartbeat window and be fine: a
def change waits up to 50 s for the runs to end, a camera reconnects, a compiler runs. So after a
command has run for a second, the BE writes **once** into the heartbeat file that it is busy:

```
1234 busy 59000 set_instance_def
```

The FE then waits for at most that many ms. A command that overruns its deadline is a hang, and the
BE is killed like before. The beats themselves still come from the serving loop only; a helper thread
(`service_heartbeat.cpp`) writes this line and never beats, so it cannot hide a hang. A command
that is done also beats (at most once per second), because a client can send many short ones that
run in one turn of the loop. The file is replaced as a whole; a sample that the FE cannot read is
no beat and leaves the last deadline as it is. Deadlines:
15 min for commands that compile, 3 min for those that wait for runs, else 60 s
(`--command-budget-ms`). `fe_status` shows `busy: {command, until_ms}`, or null.

An older FE reads the first number, so it sees one more beat and keeps its 15 s; an older BE never
writes the rest. Reader: `fe/include/xi/xi_heartbeat.hpp`.

### A boot that cannot inspect

When the **script does not load** (a compile error, a missing DLL, or a file that `--script` or
`project.json` names and that is not there), a respawn repairs nothing. The BE
logs `autostart: degraded - script ...` and stays up, and the FE leaves it up: `fe_status` says `state:
"degraded"`, `reason: "ScriptNotLoaded"`, and an operator can connect and compile. When the
**project did not open** the FE tries again, because the cause can pass (a network drive that is not
there yet, a lock of the process before). The last try before the cap stays up as well, with
`reason: "ProjectNotOpen"`. Neither counts towards the cap any more once the BE has been up for the
recovery time, and neither ends the FE. As soon as the line inspects, the state is `healthy`. A project that names no script and has none
is opened and `healthy`: nobody asked for an inspection.

Sources start by themselves after all this only with
[`auto_start`](../guides/plugin-conventions.md#source-on--off). `qa/qa_restart_truth` checks it all.

## BE canonical health, mirrored to the FE (without a WS client)

The core-owned health/state contract (`get_health` + `health_changed`, schema
`xi.health/1`; [`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md))
is a **WS** surface — and the backend accepts exactly **one** WS client, a slot
reserved for the operator HMI / VS Code extension (review 09). If the FE opened a
client to read `get_health`, it would steal that slot and lock the real UI out.
The FE also stays dependency-light (no WS client/server at all).

So the FE does **not** consume the WS contract. Instead the BE **mirrors just its
top-level health** into a tiny file the FE already polls — the same
*file-not-socket* pattern as the heartbeat and `fe-status.json`:

- **BE side** (`--health-file=PATH`, passed by the FE): on **every**
  `health_changed` — and only then, a lifecycle/fault-rate write, **never per
  frame** — the health registry's notifier writes
  `{"state","since_ms","last_reason","component","sources_off","ts_ms"}` atomically (tmp +
  rename). This is the whole projection the FE needs: the top-level state, when it was entered,
  what holds it there (the reason, e.g. `plugin_fault` / `compile_error` / `load_failed` /
  `source_off` / `undelivered`, and the component it belongs to; empty when nothing is wrong), and the sources that
  are off, also when somebody switched them off. The full
  component list stays on the WS `get_health` for the UI that holds the slot.
  (`service_health.cpp` `write_health_mirror_`; `xi_health.hpp` `mirror_json`.)
- **FE side**: each liveness probe, when the port is up, the FE reads that small
  file (`xi_be_health.hpp` `parse_be_health`) and republishes `fe-status.json`
  **only when the mirrored state changes** — so the FE write stays lifecycle-rate
  too. `fe_status` then carries a `be_health` object
  (`{state, since_ms, last_reason, component, sources_off}`, or `null` before the first read) **alongside**
  the FE's own process-level fields (`state`, `backend_pid`, respawn budget, last
  death). The FE's `state` (`starting`/`healthy`/`degraded`/`down`/`stopped`) is process
  liveness; `be_health.state` is the BE's own view of itself
  (`running`/`degraded`/`fault`/…). On a BE death the FE drops `be_health` (a gone
  process is not "running"); the respawned BE rewrites `boot`→`running` and the
  next healthy poll re-reads it.

**Why a mirror file, not the WS contract or a new socket:** it keeps the single WS
client slot free, keeps the FE dependency-light, reuses machinery both sides
already have (the BE writes small status files; the FE polls them), and the
lifecycle-only write keeps the hot path untouched. The FE never becomes a WS
client.

The **headless runner** (`xinsp-runner`) consumes the same contract differently:
it drives the BE **in-process** (no WS), so it drives the health registry directly
through its lifecycle (`project_loaded` → script `ok`/`failed` → `running` →
`degraded` on the first caught inspect crash), logs every `health_changed` to its
execution log, and stamps the **final state** into `summary.health` of its JSON
report — a crashed-then-degraded run is visible in the artifact without replaying
the per-frame log.

## Crash history + UI modes

- **FE owns the crash-history timeline** (respawn events, reasons, forensics over
  time); **BE owns the per-crash artifacts** (minidump + JSON report). Reading and
  symbolicating a report is in [`../guides/debug.md`](../guides/debug.md).
- **The backend log** (`--be-log`) belongs to the running backend: the FE empties it before every
  start. It first renames the old one to `<be-log>.1` to `.5`, the oldest of them is replaced: **the
  file time says which is the newest, not the number**. Best effort: one that another program holds
  open (Windows) is not kept, and the restart does not wait for it. Where no new file can be made
  (POSIX), the old log gets its name back and is emptied.
- **`fe_status`** is the FE's status channel (`fe-status.json`): the value a UI
  reads instead of inferring state from a WS disconnect. On a respawn cap the
  status latches `"down"` carrying the death reason + forensics.
- **VS Code modes** (`resolveBackendMode`): *managed* — the extension spawns the
  FE which spawns the BE; *attach* — connect to an already-running BE; *auto* —
  decide by what's reachable. The target is FE-as-single-supervisor with UIs
  spawning the FE and attaching.

## See also

- [`../guides/debug.md`](../guides/debug.md) — crash reports + minidumps + attach.
- [`../guides/deploy.md`](../guides/deploy.md) — production boot order + bundle.
- `backend/src/fe_main.cpp` / `fe/include/xi/xi_crash_history.hpp` / `xi_fe_status.hpp` / `xi_be_health.hpp` / `xi_log_keep.hpp` — sources.
- `../new_gen/04-health-contract.md` — the health/state contract the mirror projects.
