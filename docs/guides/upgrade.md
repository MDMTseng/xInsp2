# Upgrade notes

What an existing project, script or plugin has to change, newest first. Only changes that can
alter behaviour without a compile error, or that need an action, are listed.

## 2026-12-17

**Rebuild every script and plugin.** The new checks are in the headers, so an old DLL keeps the old behaviour.

### Scripts

| Change | What to do |
|---|---|
| `xi::use(name).process(...)` returns a **fault pack** when the instance is missing, crashed, quarantined or recovering. It used to return an empty pack, and a script that read `value_or(0)` could judge OK. | Check `if (!out) { xi::ng(9, std::string(out.fault_reason().value_or("no answer")).c_str()); return; }`. `!out` is true for a fault and for an empty pack. Replace `!out.valid()` by `!out`: `valid()` is true for a fault pack. |
| A value that decides the verdict | Read it as required. A missing value is NG, not 0. |
| `std::this_thread::sleep_for(1ms)` takes about 15.6 ms: the backend no longer sets a 1 ms timer for the whole process. | Use `xi::precise_sleep` (`<xi/xi_wait.hpp>`). `--timer-1ms` brings the old timer back; it can stop USB cameras, see below. |

### Projects

| Change | What to do |
|---|---|
| A source can start by itself after a boot or a crash (`auto_start`). It is off by default. | Set it per machine, in the [machine layer](../reference/ws-protocol.md#machine-base-overrides). A source that somebody stopped stays off. |
| `save_project` saves every plugin instance, all or nothing. It used to answer OK without them. | Nothing. Note that a **recipe** file now holds the instance defs too, so `load_project` applies them, camera settings included. |
| The line is `degraded` when an instance does not run, a source is off, silent or not inspected, or an output did not take a pack. | Expect an alarm where an old project looked healthy. The reason and the name are in [`get_health`](../new_gen/04-health-contract.md). |
| More than one worker and an output: results can leave in another order than the frames. The default did not change; the docs were wrong. | Set `parallelism.result_order` to `"arrival"` if an output counts parts. Opening the project warns. |
| A hang inside a command is ended at the command's deadline (60 s or more), not after 15 s. | Nothing. Update the supervisor and the backend together. |

### Plugins

| Change | What to do |
|---|---|
| Sources and outputs remember their switch; a source tells the host whether it is on. | Adopt `auto_start`, `switched_off` and `xi.source@1`: [plugin conventions](./plugin-conventions.md#switches). |
| Short sleeps | As for scripts. |
| `xi::OutputSwitch::push()` returns a `bool`. An output that is enabled but did not deliver used to answer "taken". | `if (!out_.push(cmd, send_)) out.fault("not_delivered", "plc");` in `process()`. The compiler warns where the result is ignored. See [outputs](./plugin-conventions.md#output-enabled--disabled). |
