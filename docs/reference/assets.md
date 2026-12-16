# Project assets

An asset is a file a project needs beside its defs: a model, a template image, a calibration
file, the HMI dashboard. The core knows its name, its bytes and their SHA-256, and nothing
else. What an asset means is agreed between plugins and tools in a
[contract](../contracts/README.md#assets), for example [`xi.model/1`](../contracts/model.md) or
[`xi.template/1`](../contracts/template.md). How the host does it:
[`../internals/assets.md`](../internals/assets.md).

## Where assets are

| Place | Content |
|---|---|
| `<project>/assets/<name>` | The newest version of each name, as a normal file. Edit, copy and check it in like any other |
| `<project>/assets/.pinned/<sha256>` | Older versions that a def of the project still names. Written and removed by the host; do not edit |
| `<machine-dir>/assets/<name>` | The machine layer: files of this machine, for [overrides](ws-protocol.md#machine-base-overrides) |
| `<machine-dir>/history/assets/<sha256>` | Every version, once per content, read-only |

A project folder is complete: every version its defs name is in it. A copy, an export bundle
or a commit of the working copy needs nothing else. A commit that cannot store one of them commits
nothing, and an export opens its result to check it. In an export bundle the files may be
[encoded](../contracts/asset-decode.md); names, hashes and commands stay those of the decoded bytes.

**Names** are relative paths with `/`, at most 200 bytes of UTF-8. Refused are `..`, absolute
paths, `\ : * ? " < > |`, control characters, a component that starts with a dot or a space or
ends with one, and the device names of Windows (`con`, `nul.txt`, `com1`). Two names that differ
only in case are refused too, and so is a folder link that leads out of `assets/`.

## Read and write over WebSocket

Commands: [`list_assets`, `get_asset`, `put_asset`](ws-protocol.md#list_assets--get_asset--put_asset).

- `put_asset` writes the file in `<project>/assets/`, or in the working copy when one is open.
  There `commit_working_copy` makes it permanent and `discard_working_copy` drops it.
- Each new content of a name is a version with a `def_gen` in the
  [config history](ws-protocol.md#config-history-and-rollback), target `$asset:<name>`, with
  who wrote it. The same content again is no new version.
- A file changed in the folder by hand is noticed when the project is opened, and recorded as a
  version with `op: "open_project"`. This covers names that were put or referenced before.
  Other files (a [testset](../contracts/testset.md) with thousands of images) are listed, but
  not hashed or recorded.
- To go back to an older version of a name, use `put_asset {name, sha256}` without bytes.

Files that a [package](packages.md) lists are read with the same `get_asset`, but they are not
assets of the project: no version, no `put_asset`, no reference in a def.

## References in a def

```json
{"threshold": 0.5, "model": {"$asset": "models/det.onnx", "sha256": "9f2c..."}}
```

An object with the key `$asset`, at any depth of a def, is a reference. `sha256` is required: it
says which bytes, the name is for people. This is the only rule of the core, and it is the same
for every plugin.

- **A def keeps its bytes.** Putting a new version of a name changes nothing that runs. To use
  it, set a def with the new hash. `rollback`, `get_config_gen`, a save bundle and the working
  copy all get the exact bytes of that def.
- **Checked before the plugin sees it.** `set_instance_def`, `prepare_instance`, `load_project`
  and `rollback` look for the bytes in the store, then in the project folder, then in the
  machine's `assets/`. When they are not there, the command fails and the running config stays.
- **Bytes missing when a project opens**, or content that the plugin cannot use: that instance does not run. `get_health` says `failed`
  with `reason_code: "asset_missing"` (`prepare_failed` when the plugin refused it),
  `open_project_warnings` says why, and a script
  that calls the instance gets no answer. There is no fallback to a newer version or to the
  plugin's defaults. The def is kept, also by a save. Put the content back, under any name, then
  set the def again.
- **Machine overrides** can replace a reference. Name and hash go together: a reference in an
  override is taken as a whole, never merged with the project's.
- **Switch a large asset** with `prepare_instance` and `commit_group`. The plugin loads it in
  `prepare`, beside the running inspection, and swaps a pointer in `commit`.

- **A plugin that makes its own reference** (it teaches a template in a command, or adds one to the
  def it takes) gets it kept as well. When nobody has those bytes, the command that set or
  committed the def fails, `get_health` says `asset_missing`, and after a fault or a reinit the
  instance gets the def before it. Put the asset first, then name it.

Instances that a script declares itself follow the same rules: a def whose bytes are missing is
refused before the script sees it. When a script is loaded and the saved def of its instance lacks its
bytes, the instance is out of service: `get_health` says `failed` / `asset_missing`, and every use of
its `xi::Instance<T>` handle throws (the run ends with that error) instead of working with the default
in the source. The def is kept, also by a save, until another one is set. A script cannot open an asset.

## In a plugin

The plugin gets the def unchanged, with the reference in it. It asks the host for a path:

```cpp
#include <xi/xi_asset.hpp>

struct Model { xi::AssetRef ref; xi::Asset file; /* the loaded session */ };
xi::AssetClient assets_;
std::atomic<std::shared_ptr<const Model>> live_, staged_;

std::shared_ptr<const Model> load_(const std::string& def) {
    assets_.bind(host());                         // in any entry point but the constructor
    auto ref = xi::AssetRef::from(xi::Json::parse(def)["model"]);
    if (!ref) return nullptr;
    auto m = std::make_shared<Model>();
    m->ref = *ref;
    m->file = assets_.open(*ref);                 // pinned while `file` lives
    if (!m->file) return nullptr;
    // load m->file.path(): read-only, named after its hash, without an extension
    return m;
}
```

- **`get_def()` returns the reference as it came** (`ref.json()`), not the bytes and not a path.
  The host learns from it which versions are in use.
- The file exists and does not change as long as the `xi::Asset` lives. Keep it with the loaded
  object when the library maps the file; otherwise drop it after loading.
- `open` and `put` read whole files: do not call them in `process()`.
- A plugin that makes an asset (it teaches a template) calls `put`. The bytes are stored when it
  returns, and the reference it gives can go into the def at once. The new version in the
  project and its history entry follow as a `put_asset` command of the principal
  `plugin:<instance>`.

C interface: [`xi.asset@1`](c-abi.md#67-xiasset1--project-assets). Example:
[`toolbox/template_probe`](../../toolbox/template_probe/template_probe.cpp).

## What stays, what goes

The [retention](ws-protocol.md#config-history-and-rollback) of the history removes old versions,
oldest first, when they are older than `history.max_age_days`, or when all stored versions
together are larger than `history.max_asset_bytes` (default 20 GiB, `0` = no limit; in
[`events.json`](ws-protocol.md#event-journal-files-and-eventsjson)). These stay, also when that
means going over the limit:

- the newest version of each name,
- what a def in the history names, live or old, as long as that generation is kept,
- what a [machine override](ws-protocol.md#machine-base-overrides) names, also while no instance uses it,
- what an instance uses now or has staged, and what was used in the last 10 minutes.

Without the config history (a second backend on the same machine directory) assets work from the
project folder: versions have no `def_gen`, and older ones are not kept.
