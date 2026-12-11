# qa_func — FUNCTIONAL / LIFECYCLE test plan

Viewpoint: the *positive* wiring of the FE/BE split lifecycle — does the right
project/script get opened, compiled, started; does a degraded config (no
script) fail safe by staying up; can a client still attach; and is the FE
config surface (fe.json / CLI / --help) correct. Maps to
`docs/archive/fe-be-split-test-plan.md` §2 (AS-I*) and §3 FE-E9/FE-E10.

Complements (does NOT duplicate) the safety/respawn/orphan suites. When this
plan was written those were `examples/fe_supervisor` (crash storm, FE-E1),
`examples/fe_supervisor_healthy` (FE-E2 happy / FE-E3 orphan) and
`examples/plugin_crash_forensics` (BE minidump); all three were removed at THE
CUT (2026-07). Today the recover path is `qa/qa_recover` and the orphan /
crash-report edges are `qa/qa_edge`. This driver owns the autostart + config
functional surface.

All cases spawn their own exe on a free ephemeral port (`qa/lib/ports.py`
`free_port()`; the original fixed 7850-7869 band is gone), wait for the BE's
`autostart: ready` log marker, then name-guarded-kill it. (2026-12: the driver
has no explicit non-nt skip despite its docstring.)

| ID | Case | Pass criteria |
|---|---|---|
| AS-I1 | autostart happy path (`--project --script`) | be.log shows `autostart: open_project` then `compile_and_load`; WS port accepts; BE does not exit |
| AS-I2 | `--autostart-fps=10` starts continuous mode | log shows `autostart: start 10 fps`; a passive late client sees ≥3 unsolicited `run_finished` events in 2 s (timer pump live) |
| AS-I3 | `--script` override | starting with `--script=alt_inspect.cpp` compiles THAT file, not project.json's `inspect.cpp`; log names `alt_inspect.cpp`; the `script` value pulled from expose channel `"qa"` == 2 (default stamps 1) |
| AS-I4 | `--project` with no script (open-only) | log shows the `… open only` notice, no `compile_and_load`; **BE stays up**; late client `ping` succeeds |
| AS-I7 | late client attach | client connecting after autostart can `version` + `ping` + `run` (a `count` value surfaces on expose channel `"qa"`) — port not monopolised |
| FE-E9 | fe.json honoured + CLI override | A: FE with no flags reads `fe.json` (project/script/autostart_fps=8) → BE log shows open_project+compile_and_load+`start 8 fps`. B: same fe.json + CLI `--autostart-fps=0` → no `autostart: start` line (CLI wins) |
| FE-E10 | `xinsp-fe --help` | exit 0; prints `Usage: xinsp-fe`; lists `--project`/`--autostart-fps`/`--config`; spawns no backend |

Ports: each case calls `free_port()`. FE-E10 spawns nothing.

Fixtures:
- `project.json` + `inspect.cpp` + `instances/counter` (raw_thread_crash,
  armed:false → healthy) + `instances/expose` + `plugins/raw_thread_crash`
  (originally copied from fe_supervisor_healthy). Per frame the script drives
  `counter` through its `xi.pack@1` door and pushes `{count, script=1, frame}`
  as a `xi::ScriptPackBuilder` pack to `xi::use("expose").push(...)` on channel
  `"qa"`; the driver reads it back with `qa/lib/xex1.py` (`subscribe` /
  `pull_latest`).
- `alt_inspect.cpp` — identical but stamps `script=2` (the override target).
- `proj_noscript/project.json` — no `script`, no instances (open-only case).
- `_fe_cfg/` — scratch cwd the FE-E9 driver writes `fe.json` into at runtime.

Run: `python driver.py` (all) or `python driver.py AS-I2` (one).
