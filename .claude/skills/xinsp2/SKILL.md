---
name: xinsp2
description: A Python client (`tools/xinsp2_py`) that wraps the xInsp2 backend WS protocol — compile a C++ inspection script, run it on a frame, read the run outcome/verdict, and read script data-out from `expose` channels (XEX1 v3 frames, decoded by `qa/lib/xex1.py`); dump run reports to disk. Available when working on inspection scripts / plugins / projects in this repo. Use it, ignore it, or bypass it — whichever fits.
---

# xinsp2 — what's available

This is a **map**, not a recipe. Pick what helps; skip what doesn't.

## What exists

- **Python SDK** at `tools/xinsp2_py/` — sync `Client` over WebSocket. Wraps a few common commands (`compile_and_load`, `set_param`, `run`); everything else goes through `c.call(name, args)`. Source is one file (`client.py`, ~1k lines); read it if you want to know exactly what it does.
- **`dump_run(run, dir)`** — writes a run's outcome metadata to disk as `report.json` (run_id, ms, verdict, raw data, events). It does not hold images. Optional.
- **Script data-out** — the client no longer collects VARs. A script pushes a pack to the `expose` plugin (`xi::use("expose").push(pack)`, `$channel`); read it back with `qa/lib/xex1.py` (`subscribe` / `collect_frames` / `pull_latest` → `decode_xex1`). See `toolbox/expose/README.md`.
- **Raw protocol** in `docs/reference/ws-protocol.md`. The SDK is a convenience layer; if it gets in the way, talk to the WS directly.

## When the SDK is probably worth it

- You'll run multiple iterations and want to diff outcomes
- You need actual image output to verify, not just code-level reasoning
- A param sweep / A-B / regression check across frames

## When to skip it

- Pure code review / design discussion
- Single-shot "does this compile" — just edit and let the user hit run
- Anything where the user is already driving the UI

## Connection

Default URL `ws://127.0.0.1:7823/`. Backend is auto-started by the VS Code extension; if not running, `backend/build/Release/xinsp-backend.exe &` works. Install: `pip install -e tools/xinsp2_py`.

## Shape of a run

```python
from xinsp2 import Client
with Client() as c:
    c.compile_and_load(r"<abs path to .cpp>")
    run = c.run(frame_path=r"<abs path>")
    # run.data / run.verdict / run.outcome -> the run outcome (no VARs)

# script data-out: subscribe to an expose channel, then decode XEX1 frames
import sys; sys.path.insert(0, r"<repo>/qa/lib"); import xex1
xex1.subscribe(c, ["main"])                 # exchange_instance("expose", subscribe)
run = c.run()
frames = xex1.collect_frames(c)             # drained binary -> decoded v3 dicts
# or: xex1.pull_latest(c, "main")           # the latest frame, pulled on demand
```

`ProtocolError` from `compile_and_load` / `recompile_project_plugin`
carries only the *short* error string (e.g. `"compile failed"`). The
**full build log arrives separately as a `log` event**. To capture it,
register a handler before compiling:

```python
logs = []
c.on_log(lambda m: logs.append(m))
try:
    c.compile_and_load(path)
except ProtocolError:
    print("\n".join(m["msg"] for m in logs if m["level"] == "error"))
```

Or read the on-disk log: `%TEMP%\xinsp2\script_build\inspect_v*.log`.

If you see mojibake in the log on a Chinese-locale Windows, set
`VSLANG=1033` in the environment that started the backend — `cl.exe`
otherwise emits CP-950 messages.

## Project + live-tune flow (when you're working on a real project)

Driving a project (with `project.json` + instances + project-local
plugins) is two cmds, not one:

```python
c.load_project(r"<abs path to project folder OR project.json>")  # reattach instances
c.compile_and_load(r"<abs path to inspect.cpp>")                  # recompile script
run = c.run()
```

`load_project` does **not** auto-compile the inspection script. Cold
opens with N project-local plugins compile every plugin under cl.exe;
the SDK passes a 180 s timeout for these calls, but the first run of a
fresh project can still be slow.

To hot-reload one project plugin after editing its source (the live-
tune loop):

```python
c.recompile_project_plugin("local_contrast_detector")
# instances of that plugin are re-attached with their previous defs;
# next c.run() uses the new code.
```

## Things that worked before (not prescriptions)

- **Param sweep**: loop `set_param` + `run` + `dump_run(prefix=…)`, tabulate values from the decoded `expose` frames, only look at images for the interesting points.
- **A/B**: drive both variants client-side — `set_param` + `run` + `dump_run(prefix=…)` per variant, then diff the snapshots.
- **Compile-fix**: catch `ProtocolError`, edit the .cpp based on the build log, retry.
- **Live log mirror**: `c.on_log(print)` while iterating.

These are patterns observed to work, not the only way.

## Context vs disk

Image bytes in conversation context are expensive. `dump_run` writes only `report.json` (outcome metadata); if you need pixels, decode the `expose` frame and write the image yourself, then `Read` the file only when needed.

## Seeing the VS Code UI

`xinsp2.screenshot()` captures the primary display as a PNG (Windows
only — wraps `System.Drawing.Graphics.CopyFromScreen` via PowerShell;
same path the e2e tests use).

```python
from xinsp2 import screenshot
p = screenshot()      # writes %TEMP%/xinsp2_screenshot_<ms>.png
# ... or screenshot("./shot.png") for a fixed path
```

Use the **Read** tool on the returned path to view the image. Useful
when you're verifying that a slider you set actually moved, that an
overlay rendered correctly, or what state the plugin UI is in. Less
useful when the user can describe the screen themselves — ask first
rather than always grabbing.

Captures the entire primary screen, not just the VS Code window —
assumes VS Code is visible. If VS Code is minimised or the user
switched to another app, you'll get whatever else is on screen, which
is rarely what you want.

## Discovering plugins

`cmd:list_plugins` and `cmd:open_project` reply with each plugin's
metadata. If the plugin's `plugin.json` includes an optional
`"manifest"` block (params / inputs / outputs / exchange — see
`docs/reference/c-abi.md`), it lands as `plugin["manifest"]` in
the reply. Plugins without one still work; the field is just absent.

```python
plugins = c.call("list_plugins")
for p in plugins:
    if "manifest" in p:
        # params, inputs, outputs, exchange — read what's there
        ...
    else:
        # fall back to grepping plugin source / inferring from samples
        ...
```

Treat the manifest as a hint, not a contract — fields are free-form,
older plugins won't have one, and what's listed there can drift from
the implementation. If you need ground truth, read the source.

## Escape hatches

- Anything not wrapped → `c.call(name, args)`. Spec at `docs/reference/ws-protocol.md`.
- SDK getting in the way → use `websocket-client` directly, or any other WS client.
- Need to drive the VS Code UI → see `docs/guides/extend-the-ui.md` for command IDs (`xinsp2.imageViewer.applyOp`, etc.).

## Adjacent things this skill doesn't cover

- C++ plugin authoring → `sdk/GETTING_STARTED.md`
- VS Code extension internals → `docs/guides/extend-the-ui.md`
- Project file format → `docs/reference/instances.md`
- Test surface → `docs/testing.md`
