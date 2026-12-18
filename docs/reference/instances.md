# Instances

How xInsp2 represents and manages plugin instances — read this if you touch
`cmd:create_instance` / `open_project` / `instance.json`, or you're tracing where
a piece of state lives.

## Plugin vs instance

- A **plugin** is a type — a DLL exposing the C ABI, registered once per backend
  start / rescan (`mock_camera`, `blob_analysis`).
- An **instance** is a configured use of a plugin in a project — a unique name,
  persisted JSON config, an on-disk folder, and a proxy the script calls via
  `xi::use("name")` (`cam0`, an instance of `mock_camera`).

A project may hold many instances of one plugin; each gets its own folder,
config, and identity.

## On-disk layout

```
<project>/
├── project.json        { name, script: "inspect.cpp", auto_respawn, watchdog_ms,
│                         parallelism, ... }
├── inspect.cpp
└── instances/
    └── cam0/
        ├── instance.json   { "plugin": "mock_camera", "config": { ... } }
        └── (whatever the plugin writes here)
```

`<project>/instances/<name>/` is per-instance scratch space — the plugin's
`host->instance_folder("cam0", buf, len)` (SDK: `xi::Plugin::folder_path()`) returns this path for calibration files, weights,
captured frames, anything bigger than the small `config` blob. Never auto-deleted.

## Lifecycle

| Command | What happens |
|---|---|
| `open_project` | Read `project.json` (respawn/watchdog/parallelism), scan `instances/`, for each: read `instance.json`, look up the plugin (instances of `lib` plugins first, so that others can call them while they load), build a `CAbiInstanceAdapter` via `xi_plugin_create(host, name)`, apply `config` via `set_def`, register. **Skip-bad-instance**: any failure records an `OpenWarning` and continues — the project opens with the survivors (read them via `cmd:open_project_warnings`). |
| `create_instance` | Validate name (unique, non-empty), create the folder, `xi_plugin_create(host, name)`, register, then write the initial `instance.json` from `get_def()` (a write failure unregisters it again and fails the command — `xi_pm_instances.hpp`). |
| `save_project` | For each instance: `get_def()` → `instance.json`, and the script values → `project.json`. All files or none, also over a crash (`xi_save_set.hpp`). An instance whose def cannot be read or written stops the save and is named ([details](ws-protocol.md#save_project--load_project--open_project)). |
| `remove_instance` | Unregister (proxies start erroring), `xi_plugin_destroy`. **Folder kept by default** (recreate with the same name to resume); arg `delete_folder: true` wipes it. |
| `close_project` | `xi_plugin_destroy` all, clear registry, tear down the dispatch lanes, and unload (`FreeLibrary`) **every plugin this project loaded** (`project_loaded_plugins_`, `PluginManager::close_project` in `xi_pm_project.hpp`) so the next project loads its own DLLs. |
| Backend shutdown | `~PluginManager` `FreeLibrary`s every DLL explicitly (surfaces leaks under tools). |

## Registry

`xi::InstanceRegistry` (`xi_instance.hpp`) stores instances as
`shared_ptr<InstanceBase>`; the host-side lookup behind the script proxy
(`xi::use("...")`) holds a copy for the duration of a call, so the instance
survives a hot-reload or close-project mid-call.

```cpp
class InstanceBase {                                   // xi_instance.hpp (abridged)
    virtual const std::string& name() const = 0;
    virtual const std::string& plugin_name() const = 0;
    virtual std::string        get_def() const;
    virtual bool               set_def(const std::string&);
    virtual std::string        exchange(const std::string& cmd);
    virtual bool               prepare(const std::string& def, const std::string& folder);
    virtual void               commit();
};
```

The data plane is not on `InstanceBase`: the pack door is
`CAbiInstanceAdapter::run_pack_door(xi_pack_handle)`.

`CAbiInstanceAdapter` (`xi_cabi_adapter.hpp`) is the one adapter — it holds the
`void*` instance + the resolved DLL function pointers. All instances run
in-process in the backend's address space.

## `instance.json` schema

Recognised top-level keys (anything else ignored, no error):

| Key | Type | Req | Notes |
|---|---|---|---|
| `plugin` | string | yes | The plugin this instance is bound to. |
| `config` | object | no | Passed verbatim to `set_def(json)` after construction. The plugin's [`machine_only`](c-abi.md#7-plugin-manifest--pluginjson) keys are left out (with an open warning): they come from the machine override only. When it names an [asset](assets.md#references-in-a-def) that is not there, or the plugin returns false for it or crashes on it, the instance does not run, with an open warning. The config stays as it is, also in a save, until a def is accepted. |
| `max_concurrency` | number | no | Per-instance concurrency cap under a parallel dispatch pool. Honoured only for a **reentrant** plugin (`plugin.json reentrant: true`); `0`/absent = unlimited; a non-reentrant plugin is always 1. |
| `group` | string | no | Dispatch group this source instance's triggers route to (a `project.json` `parallelism.groups[].name`). `""`/absent = `default_group`. Round-tripped by save. **Ignored for routing when `project.json` has a `workflows` block** (P2b-2: frames go to the workflows that subscribe to this instance — see below). |
| `on_fault` | string | no | Per-instance override of the plugin's `on_fault` default (`reuse` / `reinit` / `refuse`). See [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) → "After a caught crash". |
| `health` | object | no | `{"fault_streak": N}` (N ≥ 1): opt-in inferred outage — N consecutive `xi.fault/1` or null replies from the pack door set core `degraded`/`fault_streak` on the instance state row; a good (non-null, non-fault) reply clears it. Absent/0 = off. See [`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md#instance-state-rows-p2a). |
| `override_key` | string | no | Written by `rename_instance`: the name this instance was created with. Its [machine override](ws-protocol.md#machine-base-overrides) is `<machine-dir>/overrides/<override_key>.json`. Its config history goes by this name too. Absent = the folder name. When two instances ask for the same file (a folder copied by hand), one gets it and the other one its own, with an open warning. |
| `machine_layer` | string | no | Written after a [rollback](ws-protocol.md#rollback) that also changed the machine override: which state of that override this def belongs to. Leave it as it is. |
| `isolation` | string | no | **Deprecated, ignored** (any value) with a one-time warning — all instances run in-process (process isolation + SHM removed 2026-05; see [`../internals/fe-be.md`](../internals/fe-be.md)). |

`config` need **not** match `get_def()`'s shape — `set_def` ignores unrecognised
keys (so live telemetry in `get_def` like `frames_processed` has no place in the
seeded config). Treat `config` as "fields set at project-create time", `get_def`
as "everything the UI panel renders".

**Manifest validation** (on `open_project`): `config` keys are cross-checked
against the plugin's declared `manifest.params`; typos / type / range errors
surface in `cmd:open_project_warnings` (warnings-only, never blocks load — bad
keys default in `set_def`). Four kinds + details in
[`c-abi.md`](./c-abi.md) §7.

## Triggers

A source instance is an ordinary plugin that seals a pack and emits it
(`xi::PackOut f = new_pack(); … emit(std::move(f));` — the
`xi_pack_v1::emit_pack` door) from a worker thread; each emitted pack
dispatches one inspection, which the script reads from the trigger view
(`t.pack()`). There is no bus correlation — multi-camera capture is a
"gathering" plugin that emits one pack carrying N named image entries. Full
mechanics in [`../internals/dispatch.md`](../internals/dispatch.md).

**Subscriptions (P2b-2).** A `project.json` `workflows` block makes workflows
subscribe to source instances by name (`"subscribe": [{"source": "cam0",
"tag": "top"}]`): one emit fans out to every subscribing workflow (one shared
pack, one ref each — no copy), each on its own lane. One physical camera is ONE
source instance subscribed by many workflows; a source may stamp the reserved
`$tag` str key so a subscription with `tag`/`tags` takes only matching frames.
Without the block, `main` takes every frame (legacy). Full reference:
[`../guides/write-a-script.md`](../guides/write-a-script.md#workflows-block--subscriptions-and-tag).

## See also

- [`c-abi.md`](./c-abi.md) — what plugins export + consume.
- [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) — the task tour.
- `xi_plugin_manager.hpp` (+ the `xi_pm_*.hpp` split: `xi_pm_project.hpp`, `xi_pm_instances.hpp`, `xi_pm_load.hpp`) / `xi_cabi_adapter.hpp` / `xi_instance.hpp` — sources.
