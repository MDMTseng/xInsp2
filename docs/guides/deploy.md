# Deployment topology — boot order, ownership, and the export bundle

> How an xInsp2 line runs on a production machine: who launches what, who may
> crash, and who knows the project folder. Pairs with
> [`fe-be.md`](../internals/fe-be.md) (FE supervisor). PLC I/O — and the
> "BE crashed → drive the line safe" action — are a comms plugin's job (its own
> sidecar process), NOT the FE/core.

## Boot order — FE is the root, not the HMI

```
OS boot / login
  └─ Windows Service (SCM) or Task Scheduler / a Job object        ← OS owns the root
        └─ xinsp-fe.exe        (the ONLY root; supervisor: monitor + respawn)
              └─ spawn xinsp-backend.exe --project=<DIR>
                      └─ BE self-opens the project → compiles/loads; dispatch is then on
        FE holds the BE in a Job Object (no orphans), monitors, respawns, and
        records crash history. "Go safe on a BE crash" is a comms plugin's own
        sidecar process (it watches the BE and signals the PLC on death) — not FE.

[separate, NON-critical]  operator panel
  └─ kiosk browser (msedge/chrome --kiosk --app=<url>) or an Electron shell
        └─ loads the HMI static artifact + WS-connects to ws://127.0.0.1:<be-port>
```

**Why FE is root, not Electron/HMI:** FE is the supervisor — it must be the most
resilient process. The HMI is the *least* critical layer (just a viewer); it must
never sit in the critical path. Putting a heavy, crash-prone Chromium at the root
would gamble the whole line on a browser shell.

### Who may die

| Process | May crash? | Recovery |
|---|---|---|
| **FE** | no (it's the root) | OS service restarts it — last-resort backstop |
| **BE** | yes | FE catches → crash-history + rate-limited respawn (line-safe is the comms plugin's sidecar). A script that does not load is no reason to die: the BE [stays up for the repair](../internals/fe-be.md#a-boot-that-cannot-inspect) |
| **HMI / kiosk** | freely | reopen the browser; inspection keeps running |

> **Clean shutdown on abrupt exit.** The BE installs a console-control handler, so
> closing its console window, `Ctrl+C`/`Ctrl+Break`, logoff, and system shutdown all
> run the **same controlled teardown** as `cmd:shutdown` (plugin destructors fire —
> e.g. a comm/PLC plugin's "go-safe on close" — and no spurious crash minidump is
> written). For the window-close/logoff/shutdown class the OS grants only a short
> grace window (~5 s): a clean teardown completes within it in the normal case, but
> if an inspect is wedged the process still hard-exits (the FE respawns) rather than
> hang. This is orderly-exit best-effort, not a guarantee — the comms sidecar
> remains the line-safe backstop.

## Who knows the project folder

The project path is configured **once** (deployment layer) and flows **down** to BE
and stops there:

```
fe.json "project"  (or launcher --project)   ← single source of truth
        ▼
   xinsp-fe.exe ──spawn──► xinsp-backend.exe --project=<DIR>
                                 └─ the ONLY process that opens the folder
```

| Component | Needs the project folder? | How |
|---|---|---|
| **FE** | yes (decides which project) | `fe.json` `project` / launcher `--project` |
| **BE** | yes (the one that opens it) | FE passes `--project=<DIR>` |
| **HMI** | **no** | only the BE WS URL; it pulls the dashboard and data from BE |

The HMI's dashboard comes from the backend (the [asset](../reference/assets.md)
`<project>/assets/dashboard.json`, or `<project>/dashboard.json` as before), so the HMI is fully decoupled from the filesystem —
give it `ws://host:<be-port>/` and it's self-sufficient. Dev mirrors this: the VS
Code extension is the source (managed mode spawns BE with `--project`; attach mode
leaves it to FE). Rule everywhere: **whoever spawns BE passes it the project path.**

## Export bundle

An exported bundle is a folder that runs a project on another PC. The PC needs Windows x64 and a
browser for the HMI: no compiler, no OpenCV, no Node. A bundle cannot change its program. Values,
defs, assets and switches stay adjustable.

```
python tools/export_bundle.py <project> <out> --verify=<testset>
```

| Option | |
|---|---|
| `--verify=TESTSET` | run the testset on the project and on the bundle and compare, [see below](#is-it-the-same) |
| `--fps=N` | timer ticks of the line: 0 = `project.json` (default), -1 = none |
| `--plugins-dir=DIR` | another plugin folder of the dev box (repeatable) |
| `--with-plugin=NAME` | ship a plugin that no instance uses, e.g. one the script looks for (repeatable) |
| `--live=ws://…` | note in the manifest which config generations of a running dev backend this is, and warn about defs that it runs with another value |
| `--asset-encoder=CMD`, `--encoding=NAME` | [encoded assets](#encoded-assets-and-a-licence-check) |

The tool opens the project in a backend of its own on an empty machine folder, compiles it
optimized, and copies what it needs: the **saved** project. Then the finished bundle opens its copy, with its own backend, an
empty machine folder and no compiler. The export fails, and leaves no bundle, when an instance does not
run in either: an [asset](../reference/assets.md) that is not in the project folder, a def the plugin refuses. Unsaved values, and
[overrides](../reference/ws-protocol.md#machine-base-overrides) of the dev machine, are not in it.

```
<out>/
  deploy.json  every file with its hash, and what it was built from (contracts/deploy.md)
  bin/         xinsp-fe.exe, xinsp-backend.exe and all runtime DLLs (OpenCV, accelerators, VC++)
  plugins/     the shared plugins and packages the project uses
  project/     project.json, script.dll, instances/, assets/, plugins/ and packages/ with prebuilt DLLs
  hmi/         the static HMI
  fe.json, run.bat, README.txt
```

Sources, build folders and machine folders are left out. Start it with `run.bat`, or run
`bin/xinsp-fe.exe` as a service. `run.bat` and `fe.json` may be changed on the target, for example to put the
machine folder elsewhere: each `--be-arg` value is one backend argument and the FE quotes it, so
`--be-arg="--machine-dir=D:\Line 1\machine"` arrives intact. An explicit machine folder must
exist, or the backend refuses to start (exit code 2).

**First start on a machine.** The backend compares every file with `deploy.json`. If one is
missing, changed or too many, no plugin is loaded, no project opens, and health, HMI and log say which
file: copy the folder again. Every output and every source is off. Somebody enables and starts them,
or sets `auto_enable` / `auto_start` in this machine's override, at the machine. Without `auto_start` the
line waits for an operator after every restart; the HMI and `fe_status` say which source is off. See
[Switches](./plugin-conventions.md#switches).

**Later.** What operators change (params, defs) runs at once but is in memory only, until somebody saves
it: a restart, also the FE's respawn after a crash, loads the saved values again. The HMI shows how many values are
not saved and has a **Save** button for who holds the control seat ([below](#values-that-are-not-saved)). Saved values are
in `project/` and show as "tuned since the export". A new version of a template is written to
`project/assets/` at once; the def that names it is saved like any other. The program itself must stay as exported, at every start.

**The next release** is a new export. Replace `bin/`, `plugins/`, `project/`, `hmi/` and the files beside
them, and remove `.opened`. Keep `machine/`: it has the overrides, history and audit of the machine. Two things
to know: values tuned on the line are in the old `project/`, so bring them back to the dev project
first; and `auto_enable` and `auto_start` count for one bundle only, so outputs and sources are off again after an update. What an operator
switched off at this machine stays off as well, whatever the bundle.

Proof: `qa/qa_export_bundle/` and `qa/qa_production_mode/` run bundles with a bare `PATH`.

### Is it the same?

```
python tools/verify_bundle.py <bundle> --project <project> --testset <name or folder>
```

It runs the testset twice, on the project in dev mode and on a copy of the bundle in production
mode without a compiler, each with an empty machine folder. For each frame it compares code,
message, class and `reason_code`, and the config the result was made with, def by def. So it also finds
a project that has moved on since the export although no verdict changed. The report is `verify-<time>.json`.

| Exit code | |
|---|---|
| 0 | the same |
| 1 | something differs |
| 3 | nothing differs, but a frame did not run, or ran without an instance the script calls or pushes to that is not a sink: not verified |
| 2 | nothing was run |

No output is ever on. Sinks are not created, and what the script pushes to them is not compared; nor are instances whose plugin declares
`"external": true` in `plugin.json`, as with [`xi_repro.py`](save-bundle.md). `--create NAME` runs the
real one after all, twice. `--allow-undeclared PLUGIN` accepts a plugin that does not say.
Measurements that the script only pushes to `expose` are not compared; put what matters in the message.

### Production mode

A bundle is always in production mode. On the dev box the same mode is for trying how the line
will behave: in VS Code *xInsp2: Enter or Leave Production Mode*, on the wire
[`set_mode`](../reference/ws-protocol.md#get_mode--set_mode), at start `--mode=production` (`--aot` is the
same).

| | Dev | Production |
|---|---|---|
| compile the script, build plugins | yes | refused |
| add, remove or rename instances, other plugins | yes | refused |
| open another project | yes | refused |
| params, defs, commit, rollback, overrides, switches | yes | yes |
| `put_asset` (teach a template again) | yes | yes; like every change it is in the history and the audit |
| commit a working copy | yes | yes, unless it changes the program or the instance set |

VS Code hides what is refused and shows *Production* in the status bar. Saving a source file then
compiles nothing. The HMI shows the mode beside its connection state, so nobody leaves a line in dev mode
by accident. The mode ends when a dev backend restarts.

### Encoded assets and a licence check

Both are optional, and the platform has no scheme of its own. A project brings a `lib` plugin, and an
instance of it.

- **Assets.** `--asset-encoder=CMD` runs `CMD <src> <dst>` for each asset that a def names. On the
  target the plugin undoes it through [`xi.asset.decode`](../contracts/asset-decode.md). Read there what
  this protects and what not.
- **Licence.** A plugin that provides [`xi.license.check`](../contracts/license-check.md) is asked when
  the bundle opens its project, and again when it says so. After a no the running inspections end, then frames are
  dropped with the reason, and health and the HMI show it. Tuning goes on.

---

## Values that are not saved

`set_instance_def`, `set_param`, a recipe and a rollback change what runs, and the history, but no file of the project.
Nothing saves by itself. So that nobody finds out after a restart:

- The HMI shows **n unsaved** in the header. The list has each value as it is saved and as it runs, since when and
  by whom. **Save** writes all of them or none, and says which instance stopped it. It works in production mode.
  Whoever only observes sees the list and has to take control to save.
- VS Code shows the same in the status bar; a click lists and saves them. `get_health` has the number, for a monitor.
- When the backend starts again and a value that ran before was never saved, the HMI shows a bar with the old and
  the new value until somebody confirms it; it is also in the log, the open warnings and the event journal. The
  backend does not put it back: whoever knows whether it was right sets it again, or uses rollback.

A machine override is saved when it is set. Commands: [`get_unsaved`, `save_project`](../reference/ws-protocol.md#get_unsaved--accept_lost_values).

---

## Transactional project edits (working copy)

> **Status: BE core + FE auto-resume shipped (Increments 1–2).** The VS Code
> "Save Project / Discard" UI (Inc 3) builds on this.

When a project is opened in **working-copy mode**, the backend operates on a
scratch copy at `<project>/.xinsp_work` instead of the project itself. Everything that
is **saved** — instance configs, params, project.json, and (full copy) plugin/script
source — lands in the scratch. The canonical project on disk is **untouched
until an explicit commit**. Because the scratch is on disk, it also survives a
backend crash: on respawn the backend **resumes** it, so what was saved there
isn't lost. A value that was only set live (`set_instance_def`, `set_param`) is in
no file, also not in the scratch: save it with `save_project` / `save_instance_config`, or commit.

```
<project>/                     <- canonical (changes only on commit)
  project.json
  instances/<name>/instance.json
  plugins/<name>/...
  inspect.cpp
  .gitignore                   <- ".xinsp_*/" auto-added
  .xinsp_work/                 <- working copy (the BE actually runs on this)
    project.json   instances/   plugins/   inspect.cpp
  .xinsp_committed/            <- only while a commit is being written
```

### Lifecycle

| Action | Command | Effect |
|---|---|---|
| **Open** | `open_project { "path": DIR, "working_copy": true }` | If `.xinsp_work` exists → **resume** it (crash recovery / unsaved session). Else → **seed** it from the canonical project. The BE then runs entirely on the scratch. **If the seed copy fails** (disk full, a locked/permission-denied file), the open is **aborted** with an error and the partial scratch is **removed** — a torn seed that merely happens to carry `project.json` must never be accepted as authoritative, because the eventual `commit_working_copy` mirror would then **prune** the canonical files that only failed to copy in (silent data loss). Removing the partial scratch also stops a later crash-resume from adopting it. |
| **Save Project** | `commit_working_copy` | Drains the dispatch pool first (same as `discard`/`open` — it writes files the workers are reading). Saves every live def and param into the scratch; when one cannot be saved, nothing is committed. Copies the scratch to `.xinsp_committed`, writes the canonical project from that copy — adds, overwrites, **and deletes** files removed in the scratch (so e.g. a deleted instance propagates) — and deletes the copy once every file it wrote is on disk. If a crash, a power loss or a file in use cuts that short, the copy is still there, and the next commit, discard or `open_project` finishes the commit from it, without the edits made since. When a version of an [asset](../reference/assets.md) that a def names cannot be stored in the project, nothing is committed. |
| **Discard changes** | `discard_working_copy` | Delete the scratch, re-seed from the canonical project, reopen. Throws away uncommitted edits. A commit that was cut short is not uncommitted: it is finished first, and when that is not possible nothing is discarded. The scratch goes as a whole or not at all: when a file in it is in use, the command fails and nothing is discarded. After an update of a backend that was interrupted in a commit (`.xinsp_commit_pending`) it is refused until the working copy is committed: that is the only whole copy then. |

`open_project`'s response carries `"working_copy": true`, `"canonical_path"`, and
`"working_dir"` so a client (the VS Code extension) can target the scratch for
editing and show a "save" affordance.

**What's excluded** from seed/commit (`xi_working_copy.hpp` `is_excluded`): at the
project **root only**, everything that starts with `.xinsp_` (the folders above, the
`.xinsp_owner` file) and `.git`; and a `build/`
directory **only under `plugins/`** (plugin DLLs are recompiled in the scratch on
open; committing them back would clobber the canonical build). A user folder
named `build` elsewhere (e.g. under `instances/<x>/`) is copied normally.

### Headless / FE-supervised

Pass **`--working-copy`** alongside `--project` to autostart in working-copy mode:

```
xinsp-backend --port=7823 --project=C:\line\proj --working-copy
```

On a crash, the FE supervisor respawns the backend with the **same** flags; the
`.xinsp_work` scratch still exists, so the backend resumes what was last saved in it
rather than reverting to the pristine project. Values that were only live are lost, and
[reported](#values-that-are-not-saved). The FE forwards `--working-copy` (CLI or `fe.json` `"working_copy": true`)
to every backend it spawns, including respawns. Proven by
`qa/qa_working_copy/driver_fe.py` (FE seeds the scratch, an edit is saved,
the backend is hard-killed, the FE respawns it and the backend resumes the
scratch with the uncommitted edit intact).

### Notes & current limits

- The scratch lives **inside** the project (`.xinsp_work/`), so it persists
  across reboots and is auto-added to the project's `.gitignore`.
- Resume-if-present means a normal reopen of a project with an unsaved scratch
  **resumes** that scratch (you don't lose work). Use `discard_working_copy` to
  start clean from the canonical project.
- Full-copy mode assumes the editor and backend share a filesystem (the VS Code
  workspace edits the scratch files). A truly remote backend would need the
  scratch on the backend host — out of scope today.

Regression: `qa/qa_working_copy/` drives the whole lifecycle (seed →
isolation → crash-resume → commit → discard) against an on-disk `kv` instance.
