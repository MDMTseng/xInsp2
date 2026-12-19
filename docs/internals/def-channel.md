# DefChannel: one owner per instance for def changes

`backend/include/xi/xi_def_channel.hpp`. Every instance has one: a plugin instance in its
`CAbiInstanceAdapter`, a script instance in the service's per-load map
(`service_cmd_dispatch.cpp`, `script_chan_`; a script reload starts an empty map).

| State | Meaning | Next |
|---|---|---|
| Idle | nothing staged, no pins | prepare → Preparing |
| Preparing | the prepare hook runs ungated, next to `process()`; what was staged is gone | ok → Staged; fail/throw/crash → Idle (fault rule) |
| Staged | def, project layer, asset pins and `base` held | commit → Committing; drop or obsolete → Idle |
| Committing | the commit hook runs gated at the drained barrier | ok → Idle (pins become the live pins; proves the target); fail → Idle + fault rule |

`live_seq` counts every change of the live def that is not the channel's own commit:
`set_def`, a rollback, an exchange command not in plugin.json `readonly_commands`
(scripts declare none), and the service's `staged_def_superseded_` for any other
path (machine override, recipe, load_project). A staged entry is eligible iff
`state == Staged && base == live_seq`, computed in one place (`take_for_commit`).

Ordering: `begin_prepare` stores Preparing (seq_cst) before it reads `live_seq`; an
exchange loads the state (seq_cst) after its plugin call, in a scope guard, and bumps
unless Idle. Either the exchange sees the prepare and makes it stale, or its change
happened before the prepare began. A command that changes the def and then throws still
bumps.

Commit result (`CAbiInstanceAdapter::last_commit()`): `Ok` (committed, proves the target),
`NotStaged` (nothing eligible: no hook call), `Stale` (dropped, the plugin is told). The
reply's `stale` code comes from the result and the channel's `why()`: `superseded`,
`failed`, `rollback`.

Fault rule (B1): a prepare or commit that fails, throws or crashes is recorded, the
channel goes Idle and its pins go, no further plugin call is made, and the instance's
`on_fault` policy applies. Commit is never called without a fresh prepare, and a fresh
prepare overwrites the slot, so a dirty slot cannot go live.

Script instances are unstaged: `prepare_instance` applies the def at once under the
workflow barrier and the channel holds it Staged; `commit_group` proves it.

Hot path: `process()` never touches the channel. Tests: `test_def_channel` (the table and
an exchange-vs-prepare stress), `test_switch_rebuild` (also a prepare that throws, std
and not std: the channel ends Idle), `ws_config_history`, `ws_rollback_overtaken` (a live
edit between a rollback's prepare and commit stays live; the rollback answers not done),
`readonly_commands_*` (toolbox: a readonly command leaves `get_def()` unchanged).
