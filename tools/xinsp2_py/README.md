# xinsp2 (Python SDK)

Thin synchronous client for the xInsp2 backend WS protocol. Designed to be
driven from a script — including AI agents using a code-execution sandbox
(Claude Code / Claude API). Spec: [`docs/reference/ws-protocol.md`](../../docs/reference/ws-protocol.md).

## Install

```bash
pip install -e tools/xinsp2_py
```

Backend must be running on `ws://127.0.0.1:7823/`. Two ways to get one:

- Inside VS Code, the xInsp2 extension auto-starts one when you open a
  project — nothing to do.
- Outside VS Code (CI, scripts, agent runs), launch it yourself in the
  background: `backend/build/Release/xinsp-backend.exe &`. The SDK
  doesn't start it for you. If you see `ConnectionRefusedError`, that's
  what's missing.

## Auth

If the backend was started with a shared secret (`--auth=<secret>` or the
`XINSP2_AUTH` env var), pass a matching credential. The check happens in the
WebSocket handshake, so a bad/missing one raises `AuthError` (a
`ConnectionError` subclass) immediately — it does not hang.

```python
from xinsp2 import Client, AuthError

# backend started: xinsp-backend.exe --auth=my-secret
with Client(token="my-secret") as c:            # auth_mode="bearer" (default)
    ...

# backend started: xinsp-backend.exe --auth=hmac:my-key
with Client(token="my-key", auth_mode="hmac") as c:  # key never sent on the wire
    ...
```

The mode is fixed by how the backend was started and is not negotiated — pick
`auth_mode` to match. The SDK will not silently fall back from `hmac` to
`bearer` (that would leak the key). `hmac` mode signs the current unix
timestamp, accepted within ±60 s; post-handshake frames are still plaintext, so
front a TLS reverse proxy on hostile networks.

## Quick start

```python
from xinsp2 import Client, dump_run

with Client() as c:
    c.compile_and_load(r"C:\path\to\inspection.cpp")
    c.set_param("sigma", 3.5)
    run = c.run(frame_path=r"C:\path\to\frame.jpg")

    print(f"run {run.run_id} took {run.ms} ms")
    print("verdict:", run.verdict)
    print("events:", run.events)

    snap = dump_run(run, "snapshots")
    print("dumped to", snap.folder)
```

This client is **generic and content-agnostic**. It drives
compile / set_param / run and reads back the run outcome (verdict,
timing, events). It does NOT collect or decode VARs or image previews —
that domain model now lives behind the owning plugin's own webUI. To talk
to a specific plugin instance generically, use `exchange_instance`.

## Snapshot format

```
snapshots/run-000017/
    report.json       run_id, ms, verdict, raw run data, event log
```

Designed so an AI agent can `Read` `report.json` for the run outcome.

## Patterns for AI workflows

- **Compile-fix loop**: catch `ProtocolError` from `compile_and_load`,
  parse the build log out of the message, edit, retry.
- **Param sweep**: loop over `set_param` + `run` + `dump_run`,
  `prefix="sweep_sigma_3p5"` to keep snapshots straight.
- **A/B**: drive the two variants yourself — `set_param` + `run` +
  `dump_run` with a distinct `prefix` per variant, then diff the snapshots.
- **Long-running observation**: `c.on_log(print)` to mirror backend logs
  to stdout while you drive runs.

## Capturing the VS Code UI

```python
from xinsp2 import screenshot
p = screenshot()             # %TEMP%/xinsp2_screenshot_<ms>.png
# or screenshot("./shot.png")
```

Wraps a PowerShell call to `System.Drawing.Graphics.CopyFromScreen`
(Windows only — same approach the e2e suites use). Captures the
entire primary display; assumes VS Code is visible.

## Reading `expose` frames (`xinsp2.xex1`)

Script data-out arrives as binary `XEX1` frames from the `expose` plugin. The
Client passes them through as raw bytes; `xinsp2.xex1` (stdlib only, not
imported by the Client) decodes them:

```python
from xinsp2.xex1 import subscribe, collect_frames, pull_latest
subscribe(c, ["station"])
c.run(frame_path=...)
for fr in collect_frames(c):          # {v, channel, seq, values, images, ...}
    print(fr["channel"], fr["values"])
```

This is the single Python decoder (golden-tested in `tests/test_xex1_frames.py`);
`qa/lib/xex1.py` re-exports it for the qa / example drivers.

Inspections run whenever a source emits. To count results of a burst, stop the source and
wait until the queues are empty:

```python
c.exchange_instance("cam0", {"command": "stop"})
c.wait_idle()                         # returns the last dispatch_stats
```

## What's NOT in scope

- Multi-client concurrency (single-client v1 backend).
- Async/await — sync is enough for scripted iteration; the read loop
  runs in a daemon thread and the public API is blocking.
- Plugin authoring (that's the C++ SDK at `sdk/`).
