# Debugging guide

The most common failure modes in xInsp2 and how to chase them down. The
backend is built to keep running through plugin / script crashes, so
"the backend died" is news worth investigating.

---

## Levels of crash isolation

```
   user script DLL                     plugin DLL
   ────────────────                    ─────────────
   XI_INSPECT_ENTRY body               process( )
        │                                   │
        │ SEH translator                    │ SEH translator
        │ → seh_exception                    │ → seh_exception
        │                                   │
        ▼                                   ▼
   ── caught at the call site (service_inspect.cpp, service_sinks.cpp, cmd handlers) ──
        │
        ▼
   error reply / log / crash report (still running!)
```

What's caught:
- Null pointer deref (`ACCESS_VIOLATION`)
- Integer divide by zero
- Array bounds exceeded (when triggered by `_RTC*` checks)
- Illegal instruction
- C++ `throw` from any layer

Also caught (best effort):
- **Stack overflow** on an inspect / plugin call — translated like any other SEH
  fault (a `SetThreadStackGuarantee` reserve lets the handler run), then the
  guard page is re-armed with `_resetstkoflw` (`xi_seh.hpp`
  `recover_seh_stack`). If the guard page cannot be restored the backend
  hard-exits (`0x5744`) for the supervisor to respawn rather than run more code
  on a holed stack.

What's NOT caught:
- **Heap corruption** — write past buffer end may corrupt host memory
  silently; eventually crashes somewhere unrelated.
- **Plugin worker thread without `xi::spawn_worker`** — translator is
  per-thread; a raw `std::thread` segfault is uncaught.

---

## When the script crashes

### Symptom: a `run_error` event / `script crashed after …` error log

`cmd:run` itself still replies `ok:true` (the rsp is sent before the detached
inspect runs); the crash arrives as a `run_error` event plus an error `log` line
(also in `cmd:recent_errors`).

1. Check the **Output panel** in VS Code for the full error line:
   ```
   [xinsp2] script crashed after 12ms: 0xC0000005 (...)
   ```
2. Open the file → look for unguarded dereferences or out-of-range
   indexing on the line you most recently changed.
3. If it's reproducible: attach the VS Code C++ debugger to
   `xinsp-backend.exe` and set a native breakpoint on the suspect line.

### Symptom: backend just disappears

Most likely **heap corruption**, a fault on a raw `std::thread`, a stack
overflow whose guard page could not be re-armed, or a watchdog hard trip.

- Check the auto-respawn — the extension restarts the backend after ~1.5 s
  (rate-limited per minute; it pauses and asks for **Restart Backend** when hit).
- Check the dump directory `%TEMP%\xinsp2\crashdumps\` (also listed by
  `cmd:crash_reports`) for a JSON report + minidump:
  - `<timestamp>.json` — exception code, faulting module,
    and a `context` block (the faulting thread's `last_cmd` /
    `last_script` / `last_instance` / `last_plugin` / `last_phase` /
    `last_run_id` / `last_frame`).
  - A `threads` array lists EVERY dispatch thread's breadcrumb at
    crash time (not just the faulting one), each tagged
    `faulting: true|false`. Under `dispatch_threads > 1` this tells
    you which of the N concurrent inspects actually faulted and what
    the others were doing — the single-global breadcrumb used to
    blame whichever thread wrote last.
  - `last_phase` ∈ {`reset`, `inspect`, `done`} pinpoints the inspect
    lifecycle stage.
  - `<timestamp>.dmp` — minidump for WinDbg / VS.
    Captured with DataSegs + ThreadInfo + IndirectlyReferenced +
    UnloadedModules so the dump is self-contained (globals like the
    breadcrumb table and `recent_errors` ring are inside it; a
    just-FreeLibrary'd plugin still appears in the module list).

**Symbolicating the script frame.** Inspect scripts compile with
`/O2 /Z7` + linker `/DEBUG`, emitting a versioned `inspect_vN.pdb`
beside the DLL in `%TEMP%/xinsp2/<backend-pid>/script_build/` (per-PID so
co-resident backends never share a build dir). WinDbg / VS resolve
the script's stack frames to file:line as long as that PDB is still
present (the `_vN` retention keeps the PDB paired with the live DLL).

On the next start the extension toasts "xInsp2 recovered: previous session
crashed (`<code>`) in `<module>`…", naming the offending DLL.

### Recovering state

After a backend crash + auto-respawn:
- The extension calls `cmd:open_project` with `lastProjectFolder` to
  reload your project.
- `xi::kv()` state is **in-memory only** (by design — doc 16): the host
  carries it across hot reloads, but a backend crash + respawn starts it
  empty. A script that needs crash-durable values must persist them
  itself (e.g. a file under its project folder) at safe checkpoints.

---

## When a plugin crashes

### Symptom: a plugin fault on `det0` (`run_error`, `get_state` `crash_count` climbing)

A crash in `set_def` counts too, whichever command gave the def (`set_instance_def`,
a machine override, a `load_project` recipe): the crash count climbs, `on_fault`
applies and the instance state turns `Faulted`.

- Open the plugin's source. Check the bounds on inputs you read from
  the pack door's `xi::PackIn` (often a missing image entry or wrong
  dimensions — prefer the optional-returning reads and `fault()` over
  assuming a key is present).
- The host doesn't unload the plugin on crash; what happens next is the
  instance's `on_fault` policy (`reuse` default / `reinit` / `refuse`). After a
  fix, reload the code with `cmd:recompile_project_plugin` (project plugin) or
  `cmd:rebuild_plugins` (`build: cmake` plugin) — `cmd:rescan_plugins` only
  re-discovers plugin folders and does not reload an already-loaded DLL.

### Symptom: plugin's `process()` runs forever (UI freezes)

The host's **watchdog** is **off by default** (`watchdog_ms` = 0). Enable it with
`--watchdog=MS`, `cmd:set_watchdog_ms`, or per-project (the extension's
`project.json` `watchdog_ms`, pushed via `set_watchdog_ms`; the FE arms
`--watchdog=60000` by default). It times each inspect, and then the delivery of its
outputs with the same budget: the log line says `delivery to output '<name>'` when a sink
hung. It has one phase:
overrun → 1 s grace → hard exit. A frame that returns during the grace yields a
normal verdict; if the inspect is still wedged after the grace, the backend
**exits** (`_Exit`) for the FE supervisor to respawn — it does not kill the
worker thread, and there is no cooperative soft-cancel phase.

Fix by:
- Adding loop bounds in your plugin / op.
- Bumping the watchdog if the operation legitimately takes longer.

---

## When the build fails

`cmd:compile_and_load` errors flow into the **Problems panel** as
proper VS Code diagnostics. Each `cl.exe` / `link.exe` line gets parsed
into `{ file, line, col, severity, code, message }` (see
`xi::script::parse_diagnostics`).

If the Problems panel doesn't update:
1. Make sure the file is in-buffer (not just modified on disk). The
   extension hooks `onDidSaveTextDocument`; an external edit + save
   has to come through the editor.
2. Check the Output panel for the raw cl.exe text.
3. `Ctrl+Shift+P` → **xInsp2: Compile Script** to force a manual
   rebuild.

---

## When tests fail

See [`docs/testing.md`](../testing.md) for the full test surface.

Useful patterns when a test is unhappy:

- **C++ unit test failed** → run the binary directly:
  `backend\build\Release\test_<name>.exe` — first-failing assertion's
  file/line is on stderr.
- **Node integration test failed** → `node --test
  vscode-extension\test\<name>.test.mjs` — these launch
  `backend\build\Release\xinsp-backend.exe`, so rebuild Release first.
- **E2E test failed** → re-run the launcher, check
  the repo-root `screenshot/` folder (`<prefix>_NN_<label>.png`) for the UI
  state at each step.

---

## Useful diagnostics commands

| Command | Purpose |
|---|---|
| `cmd:crash_reports` | List recent crash reports as JSON |
| `cmd:clear_crash_reports` | Wipe the crash report directory |
| `cmd:set_watchdog_ms` | Change watchdog timeout at runtime — the reply echoes the `{ms, trips}` snapshot |
| Status bar at bottom-left | Backend connection state + WORK indicator |

In the extension's command palette:

- **xInsp2: Restart Backend** — manual respawn if auto-respawn rate
  limit was hit.
- **xInsp2: Rescan Plugins** — re-discover plugins after fixing a bad
  build / missing DLL.

Instances skipped on `open_project` (bad plugin / missing DLL / etc.) surface
as a `warn` log in the Output panel (the backend also answers the
`open_project_warnings` command with the same list).

---

## Attaching a debugger

The script DLL is compiled `/O2 /Z7` + `/DEBUG` (versioned PDB beside the
DLL; the fast-dev compile uses `/Od /Z7` for step-friendly code); project
plugins in dev mode are `/Od /Zi /RTC1`. To break in your code:

1. Open the relevant `.cpp` in VS Code.
2. **Run and Debug** → **C++ Attach** → pick `xinsp-backend.exe`.
3. Set a breakpoint.
4. Trigger via `cmd:run` (extension's Run button).

Plugins built in-project use `CompileMode::PluginDev` (`/Od /Zi
/RTC1`), so debug symbols are accurate.
