# qa_param_state_isolation — cross-project param/state leak (Bug #8)

Deterministic regression for the project-switch leak of tuned `Param` values
(and persisted cross-frame state) into the next project's script.

## The bug (as originally found)

The backend keeps process-global replay shadows so an operator's work survives
a hot-recompile:

- the param cache — every accepted `cmd:set_param` value, replayed into the
  next compiled script so tuned sliders survive a recompile;
- the persisted script-state snapshot, restored after a recompile.

When the bug was found these were globals in `service_main.cpp`
(`g_param_cache`, `g_persistent_state_json` / `g_persistent_state_schema` — the
snapshot of the since-retired `xi::state()` channel), cleared in exactly ONE
place: the `unload_script` handler. The far more common `open_project` /
`close_project` switch path was never given the same reset — and neither unloads
the inspection script DLL (script lifecycle is independent of the project's
plugin DLLs). So switching from recipe A to recipe B would:

1. capture A's state snapshot (the old script is still live), then
2. replay A's cached param values over any same-named `Param` B declares
   (e.g. `thresh`), running B's inspections with A's tuned values — wrong
   pass/fail verdicts, no error surfaced.

## The fix (current code)

The shadows now live on the engine (`g_eng.param_cache`,
`g_eng.instance_def_cache`, and `g_eng.persistent_kv_bytes` /
`persistent_kv_schema` — the `xi::kv()` store, which replaced `xi::state()` at
v12; see `backend/src/service_state.hpp`). One primitive,
`reset_project_boundary_state_()` (`backend/src/service_sinks.cpp`), clears them
all on every project boundary — `open_project`, `close_project` and
`create_project`. (The `unload_script` WS command itself was retired at v12.)

## The test

`projA` and `projB` are two distinct projects whose `inspect.cpp` each declare
`static xi::Param<int> thresh{"thresh", 50, {0, 255}};`. The driver:

1. opens A, compiles it, `set_param thresh=200` → asserts effective value 200
2. opens B, compiles it → asserts effective `thresh == 50` (B's own default)

Effective values are read via `cmd:list_params` (reports each Param's live
value). PASS = step 2 reads 50. Pre-fix it read 200 (A's value leaked in).

```
python driver.py
```

TODO(linux): backend compile (cl.exe) is Windows-only; the driver has no
explicit non-nt skip yet.
