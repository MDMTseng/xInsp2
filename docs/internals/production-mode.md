# Production mode in the host

User view: [`guides/deploy.md`](../guides/deploy.md). Wire: [`get_mode` / `set_mode`](../reference/ws-protocol.md#get_mode--set_mode).
Code: `backend/src/service_mode.cpp`, `backend/include/xi/xi_deploy.hpp`.

**One gate.** Every command passes `handle_command`: WebSocket clients, plugins through
`xi.control@1` and the `--project` autostart. `mode_refuses_` is called there, after the seat and
role checks. The table has two lists, refused (with what to do instead) and allowed. A command in
neither is refused, and `tools/test_production_mode.py` fails until it is in one.

**Second line.** In production mode the plugin manager never builds (`set_prebuilt_only`), so an
allowed command cannot start a compiler by a detour. A commit of a working copy, and whatever would
finish an interrupted one from its snapshot (`.xinsp_committed`), check it first (`strange_in_`): in a
bundle against the manifest, like the project itself (`deploy::check` with `copy`: the same instances
with the same plugins), in a source project against the project (`code_changes`). Another
program (`is_program`: code, build files, all of `plugins/` and `packages/`, and `project.json` beside
the params) or another instance set refuses it; data files beside the project do not. `save_project` takes only a `project.json`-like
file that is not code or a listed file of the bundle. A plugin can read the mode, not set it.

**Start of a bundle.** `bundle_start_` looks for `../deploy.json` from the exe, before the plugin
scan, and checks `bin/`, `plugins/` and `hmi/`. Damaged: no plugin folder is scanned. Whole: only
the bundle's `plugins/` is, and `--plugins-dir` is ignored. `bundle_may_open_` checks what
each open will load: it checks the snapshot of an interrupted commit, finishes that commit, then checks
`project/` and the working copy, if one is opened. Never the torn files before. The [contract](../contracts/deploy.md) has the rules. Files are hashed in parallel;
100 MB take a fraction of a second.

**Outputs and sources are off.** An export takes no machine folder with it, so no `auto_enable` or `auto_start` either. The
override of a `machine_only` key is stored per project id, which in a bundle includes the bundle's
id: the next release over an old `machine/` folder starts with its outputs off, and
`open_project_warnings` says that an `auto_enable` of another project was ignored. The marks of what an operator switched off
(`switched_off/`) are per project folder, without the bundle's id: they can only keep something off.

**A def that a plugin refuses** at open is no damage: the instance stays out of service with its def, and the
rest runs. An export refuses such a project, because it opens a copy of the finished bundle.

**Licence.** `license_begin_` asks on the control thread at open and at `set_mode production`.
`license_poll_`, in the main loop, starts the timed checks on a `g_eng.inflight` thread and takes
their answers on the control thread, where no commit is under way. Each answer carries the project
session it was asked in (`g_session`); one from before an open or a close is thrown away. A change goes through the
lifecycle quiesce: running frames end, and `dispatch_up_`, the one place where lanes come up, stays
down while the hold lasts. The hold is a bit beside the one of a
[partial commit](../reference/ws-protocol.md#commit_group), in the word that dispatch reads anyway
(`dispatch_hold_`), so it costs nothing per frame. A frame that arrives gets its `dropped` result
with the reason. When an inspection is stuck the lanes cannot end: no new run starts, and ending them is
tried again every 60 s.

**Decoding.** `assets::Store::set_encoded` maps the hash of an encoded file to the version it
stands for. The store calls the provider when it imports that version and checks the hash of the
decoded bytes. From then on it is a blob like any other: each acquire verifies the decoded bytes, and
a damaged blob is decoded again from the bundle. A
provider can be called inside `open_project`, where the plugin manager already holds its lock on
this thread; what a capability call needs of the manager there uses `lock_unless_loading_()`. Everything
in the manager that makes, configures or destroys instances takes its lock as `Building`, which marks
the thread.

**The mode is not kept.** A dev backend that restarts is in dev mode again, unless it is started
with `--mode=production`. A bundle is always in production mode.

**`xinsp-runner.exe`** is not part of this. It drives the legacy `xi_inspect_entry(int64_t)` only and
stays a test and CI tool. The backend is the one runtime.
