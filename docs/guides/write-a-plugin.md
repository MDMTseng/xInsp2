# Adding a plugin

A plugin is a C++ DLL that exports a small C ABI (`xi_plugin_create`,
`xi_plugin_destroy`, `xi_plugin_exchange`, `xi_plugin_get_def`,
`xi_plugin_set_def`, plus the `xi.pack@1` data-plane door published by
`xi_plugin_get_interface`). The backend loads it at project-open time and the
inspection script reaches it via `xi::use("instance_name")`.

> **Why you're writing a plugin — the project's spine.** xInsp2 is built on three
> non-negotiable principles ([README → Core principles](../../README.md#core-principles--the-spine-do-not-drift),
> the canonical statement): **speed-first, minimal core, functionality-first as
> plugins.** The core is a deliberately *dumb hub* — it holds zero domain knowledge;
> every capability (detectors, cameras, I/O, history, analytics, even orchestration)
> is a plugin composed over the existing ABI. What this means for you as a plugin
> author:
> - **Your plugin owns its domain logic + state** — not the core, not the script.
>   The script just wires; the core just dispatches. Keep the smarts in here.
> - **Respect the hot path** — `process()` runs per frame. Zero-copy (images ride
>   the pack as pool handles — don't copy them), no I/O or allocation you can
>   avoid, measure before trading throughput for convenience.
> - **A feature that feels like it needs a core change almost never does.** Reach
>   for plugin composition first; the platform stays minimal precisely so it stays
>   fast and stable. If you truly hit a wall, ask for the *smallest* host primitive
>   — never a feature baked into the core.

xInsp2 supports **two authoring paths** with the same C ABI on the
output side. Pick by audience:

- **In-project** — fastest iteration, plugin lives inside an inspection
  project, hot-rebuild on save. Best for project-specific operators.
- **Standalone** — plugin lives in its own folder + git repo, builds
  out-of-tree, distributable. Best for reusable operators you'll share.

Both produce the same shape of output. You can prototype in-project
then export to standalone when you're ready to share.

> **Before you ship:** skim [`plugin-caveats.md`](./plugin-caveats.md) — the
> non-obvious gotchas (reentrancy/locking, the `prepare`/`commit` staging
> contract, image-handle refcounts, and the UI patterns: keep UX flow in the
> webui not C++, and don't reimplement geometry in JS).

The repo ships reference plugins to crib from: `toolbox/` (source/sink/processor
basics — `mock_camera`, `blob_analysis`, `data_output`, `json_source`,
`record_save`, `cache`, `synced_stereo`, `expose`) and richer worked examples under
`qa/*/plugins/`.

---

## Path 1 — in-project (recommended for getting started)

### 1. Open a project in VS Code

If you don't have one:
- Command palette → **xInsp2: Create Project** → pick a folder.

### 2. Generate the plugin scaffold

- Command palette → **xInsp2: New Project Plugin…**
  (or the file-code (📄) action in the **Instances & Params** view's `⋯` menu).
- Pick a starting point. The picker lists three **templates** (rendered from
  `sdk/templates/`) and, under a separator, every **example** under
  `sdk/examples/`:
  | Starting point | What it shows |
  |---|---|
  | **Easy** (template) | Pass-through. ~30 lines, every method has a tutorial comment |
  | **Medium** (template) | Image processor (threshold + binary output) with UI panel + inline image preview (pan / cursor-zoom) |
  | **Expert** (template) | Stateful synthetic source with a worker thread + UI start/stop controls |
  | *From an example* (`sdk/examples/*`) | Copies a worked example (e.g. `comm`, `invert`, `histogram`, `trigger_source`) as your starting code |
- Type a plugin name (lowercase + underscores, e.g. `roi_filter`).

> **From-an-example copies with rename.** Picking an example copies its single
> `.cpp` into `plugins/<name>/<name>.cpp`, renames the C++ class (the
> `XI_PLUGIN_IMPL(...)` class → PascalCase of your name) and the `plugin.json`
> `name`/`dll`, and **preserves the example's manifest flags** (`sink`,
> `reentrant`, `manifest`, …). The example's standalone `CMakeLists.txt` is
> dropped — an in-project source plugin is compiled by the backend
> (`compile: true`), not built standalone.

The extension drops files at `<project>/plugins/<name>/`:

```
plugins/<name>/
├── plugin.json          ← manifest
├── src/plugin.cpp       ← your code
└── ui/index.html        ← (Medium / Expert) plugin UI panel
```

…**and declares it in `project.json`** — plugins are loaded from explicit
declarations, not by scanning the folder (see *How plugins are declared* below).
The command adds `plugins.<name> = { "path": "<name>", "compile": true }` for you,
where `./plugins` is the default search root. The backend then compiles the plugin
in-place with debug-friendly flags (`/Od /Zi /RTC1`), so you can attach a debugger.

### 3. Edit + save = hot reload

`Ctrl+S` on the .cpp triggers a recompile. Output:
- Successful compile → backend reloads the plugin in ~1 second; any
  instances using it survive (their `set_def` state is replayed).
- Compile error → red squiggle on the offending line; Problems panel
  shows the cl.exe error.

### 4. Create an instance

Plugin is the *type*; an instance is a *configured use*. To use the
plugin from your inspection script:

- Click the `+` (Add Instance) button in the **Instances & Params** view
  and pick your plugin. Pick a name (e.g. `det0`).
- Open the instance UI (gear icon next to the instance) → tune fields.
- In your `inspect.cpp`:
  ```cpp
  auto out = xi::use("det0").process(input);
  if (out.is_fault()) return xi::ng(9, std::string(*out.fault_reason()).c_str());
  ```

`xi::use` returns a proxy; `process()`, `exchange()`, `get_def()`,
`set_def()` all forward into the plugin instance.

### 5. Export when ready to share

- Plugin Browser → the **Export** button on your project plugin
  (or command palette → **xInsp2: Export Project Plugin…**) → pick a
  destination folder.
- The extension does a Release rebuild, then copies
  `plugin.json + <name>.dll + <name>.pdb` (and `ui/` if present) into
  `<dest>/<name>/`. That folder is now a standalone plugin you can drop
  into any other project.

---

## Path 2 — standalone

When you want a plugin with its own repo + CI / distributable to
others.

### 1. Scaffold

```bat
node <xinsp2>\sdk\scaffold.mjs C:\dev\my_plugins\foo
```

(`scaffold.mjs` also accepts `--template easy|medium|expert` (default easy),
rendering from `sdk/templates/`.)

### 2. Build

```bat
set XINSP2_ROOT=C:\dev\xInsp2
cmake -S C:\dev\my_plugins\foo -B C:\dev\my_plugins\foo\build -A x64
cmake --build C:\dev\my_plugins\foo\build --config Release
```

### 3. Tell xInsp2 to load it

One of:
- VS Code setting `xinsp2.extraPluginDirs = ["C:\\dev\\my_plugins"]`
- CLI flag `xinsp-backend.exe --plugins-dir=C:\dev\my_plugins`
- **`project.json` `plugin_dirs` + `plugins`** — see below (the portable, in-project way)
- Bundle it in a **package** under `<project>/packages/<pkg>/` (or directly under a
  global plugins dir) — see [Create a package](create-a-package.md)

The backend's plugin scanner picks up any subfolder with a
`plugin.json`, and any subfolder with a `package.json` (its listed plugin dirs).

#### How plugins are declared (`plugin_dirs` + `plugins`)

**Every** plugin a project uses — local OR external — is declared in `project.json`.
There is **no auto-discovery**: a folder under `./plugins` does nothing until it's
listed. This keeps a project self-describing and portable, and lets you pick exactly
which plugins a project loads (handy when you keep a toolbox of many plugins).

```jsonc
{
  // ordered SEARCH ROOTS. Keep these portable: relative paths (resolved against
  // the project folder), ${ENV} expansion, and ~ — NOT absolute machine paths.
  // Falls back to ["./plugins"] when omitted; set it and you get exactly your
  // roots (re-add "./plugins" yourself if you still want the local folder).
  "plugin_dirs": ["./plugins", "${XINSP2_PLUGIN_PATH}", "../shared-plugins"],

  // plugin DECLARATIONS. Each `path` is looked up in each root, first match wins
  // (like $PATH / a makefile search path). `compile` (per-plugin) decides whether
  // the resolved folder is cl.exe-compiled / built + trusted, or just registered.
  "plugins": {
    "myop":    { "path": "myop", "compile": true },   // local: ./plugins/myop, source -> compiled
    "blob":    { "path": "vision/blob_detect" },       // external: prebuilt / build:cmake
    "matcher": { "path": "author/toolbox4/matcher" }
  }
}
```

A **local** plugin is just a declaration whose `path` resolves under `./plugins`
(no `./` needed) — there's nothing special about the project folder. **xInsp2: New
Project Plugin** writes the declaration (with `compile: true`) for you.

The split is the point: **coordinates** (`plugins`) are committed and portable;
the **machine-specific** absolute location lives in an env var (`XINSP2_PLUGIN_PATH`)
or a relative checkout layout — never hard-coded in the committed file. On a new
machine: clone the project + the plugin repos, set one env var (or keep them in a
consistent relative location), and it resolves. An unresolved coordinate is
surfaced as an open warning listing every root searched. Resolution runs in the
backend (so headless / FE runs work too); project-local `plugins/<name>` of the
same name win over resolved ones.

By default a resolved plugin is only **registered** — it must already be built
(prebuilt DLL) or be `build: cmake`. To develop a **toolbox of source plugins**
out-of-tree and have them compile + hot-reload like in-project ones, set
`"compile": true` **per plugin**:

```jsonc
{ "plugin_dirs": ["../my-plugin-toolbox"],
  "plugins": {
    "edge": { "path": "edge_detect", "compile": true },   // WIP source — compile it
    "blob": { "path": "blob" }                             // prebuilt / build:cmake — register only
  } }
```

A `compile: true` entry's resolved folder is treated exactly like a
`<project>/plugins/` one: a source plugin is `cl.exe`-compiled, a `build: cmake`
one is built by **Rebuild Plugins**, and either way it's **trusted** (no cert) and
shows in the Plugin Browser as a project plugin you can recompile / rebuild from VS
Code. It's per-plugin (each entry decides); a project-level
`"plugin_dirs_compile": true` sets the default for entries that omit `compile`.
Off by default because compiling writes a `build/` into the resolved folder — fine
for a toolbox you own, not for a read-only shared registry.

#### Editing the declarations from VS Code — **Plugin Browser**

You don't have to hand-edit `project.json`. **xInsp2: Plugin Browser** (the 🔍
button in the **Instances & Params** view's `⋯` menu, or the command palette) is
the single plugin-management surface — a GUI over exactly the `plugin_dirs` +
`plugins` model above:

- **Added plugins** — every declaration in `plugins`, with its resolved `path`, a
  live loaded ● dot + **×N used** count, a per-plugin **compile** checkbox, and
  **Remove**. Project plugins also get **Rebuild** (cmake) / **Export**, and any
  discovered plugin gets **Reveal** (open its folder in the file explorer).
- **Browse** — one collapsible folder tree per search root in `plugin_dirs` (or
  `./plugins (default)` when none is set). A folder holding a `plugin.json` is a
  plugin node with **Add** (already-declared ones show **✓ added**); nested
  toolbox layouts (`author/toolbox/plugin`) expand too. **Add** writes a `plugins`
  entry, defaulting `compile` to `true` when the folder has `.cpp`/`CMakeLists`
  (source/cmake) and `false` for a prebuilt-only folder. Each root has **Reveal**
  and (when user-added) **Remove**.
- **+ Add folder…** — pick a folder to append to `plugin_dirs` (relativised to
  `./…` when possible so the project stays portable, else an absolute path).

Every action writes `project.json` and reopens the project, so it takes effect
immediately; the backend's save round-trips these declarations, so nothing you set
here gets erased on the next save.

### 4. Iterate

Nothing watches a standalone plugin's DLL: rebuilding it by hand does **not**
hot-reload it. While the backend has it loaded, Windows locks the DLL, so your
`cmake --build` cannot even overwrite it. `rescan_plugins` also leaves
already-loaded DLLs alone. Pick one of these loops instead:

- **Recommended:** set `"build": "cmake"` in the plugin's `plugin.json` and run
  **xInsp2: Rebuild Plugins** (WS `rebuild_plugins`). It unloads the plugin, runs
  your CMake build and loads the new DLL
  ([below](#the-build--reload-loop--xinsp2-rebuild-plugins)).
- Set `"compile": true` on its `plugins` entry to get the in-project
  `cl.exe` Save → recompile loop (see `plugin_dirs` above).
- Close the project (which unloads its plugins) or restart the backend, rebuild,
  then reopen.

Plugins are trusted and load straight through — there is no certification step.

---

## External libraries & CUDA (cmake plugins)

The in-project path compiles your `.cpp` with `cl.exe` and auto-supplies only
xInsp2 + OpenCV + the plugin's own `include/`. To link a **third-party import lib**
or build **CUDA** (`.cu` → `nvcc`), the plugin needs to own its build. Declare that
in `plugin.json`:

```jsonc
{ "name": "my_cuda_op", "build": "cmake" }   // alias: "prebuilt": true
```

A `build: cmake` plugin is **never** compiled by the backend. It can live right
inside `<project>/plugins/<name>/` (so you keep the instance UI + script wiring +
`xi::use()` of other plugins) **and** carry its own `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.16)
project(my_cuda_op CXX C CUDA)              # add CUDA here, or enable_language(CUDA)
set(CMAKE_CXX_STANDARD 20)
include($ENV{XINSP2_ROOT}/sdk/cmake/xinsp2_plugin.cmake)

xinsp2_add_plugin(my_cuda_op plugin.cpp kernels.cu)   # creates the DLL target
# ...then any standard CMake on the `my_cuda_op` target:
find_package(CUDAToolkit REQUIRED)
target_link_libraries(my_cuda_op PRIVATE CUDA::cudart)
target_link_libraries(my_cuda_op PRIVATE C:/sdk/lib/foo.lib)   # any external lib
target_include_directories(my_cuda_op PRIVATE C:/sdk/include)
```

The output DLL is named `<name>.dll` (next to the CMakeLists, the
`xinsp2_add_plugin` default). **Ship its dependency DLLs** (`cudart64_*.dll`, your
SDK's `.dll`) **next to that DLL** — the backend loads plugins with
`LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR`, which searches the plugin's own folder (plus
the app dir + System32) but deliberately **not** `PATH`/CWD (see *Can I ship extra
dependency DLLs* below).

### The build / reload loop — `xInsp2: Rebuild Plugins`

You don't run cmake by hand. The **xInsp2: Rebuild Plugins** command (and the
backend `rebuild_plugins` WS cmd) does, for every `build: cmake` plugin:

1. **Skips** plugins whose sources are all older than their built DLL — so a CUDA
   plugin you didn't touch keeps its GPU context (nothing is reloaded needlessly).
2. For a changed plugin: **unloads** it first (this is mandatory — Windows can't
   overwrite a *loaded* DLL, and cmake emits a fixed-name DLL), snapshotting each
   instance's saved state.
3. Runs the plugin's **cmake** build (configures `build/` on first run).
4. **Loads** the rebuilt DLL and re-creates the instances with their state restored.

If a plugin's worker thread or CUDA context isn't torn down cleanly in its
destructor, the old DLL won't actually unload — the command **reports that plugin
as failed** ("DLL did not unload … NEW code is NOT active") rather than silently
running stale code. Clean up threads / `cudaDeviceReset()` in your destructor.

If the rebuild **fails to unload** the old module (stale worker thread / GPU
context), it is reported failed and the change-gate is **left unstamped** — so the
*next* Rebuild still sees the plugin as changed and retries the reload, instead of
deciding "unchanged" and running stale code forever.

> A `build: cmake` plugin needs its DLL built before it can load. On first
> `open_project` it shows a "build:cmake plugin not built yet — run 'Rebuild Plugins'" warning; run the
> command once and it loads.

> **Manifest flags are re-read on every reload.** `reentrant` (alias `thread_safe`),
> `sink` / `role`, `on_fault`, and `factory` (plus the now-inert `json_fallback`) are re-parsed from
> `plugin.json` on **all** load paths — full `open_project`, the `Ctrl+S` cl.exe hot-recompile,
> *and* the cmake **Rebuild** — not just the first open. Toggle `"reentrant": true`
> → `false` and Save/Rebuild, and the host immediately starts serializing that
> instance again (the dispatch admission cap follows the live flag); flip a plugin
> to `"sink": true` and its packs are delivered after the inspect. These flags
> are honoured **only as top-level keys** in `plugin.json` — a `"reentrant":true`
> written inside a nested `manifest` example block or a description string is
> ignored (it does **not** disable serialization).

> **A sink must say when it failed.** The script never sees a sink's answer, but the host
> does: when the PLC, disk or server did not take the pack, call `out.fault("link_down", ...)`
> in `process()`. The run's `run_result` then names the instance in `undelivered`, and the line is
> `degraded` until the sink takes a pack again. Do not answer with a fault because the
> operator switched the output off: that is no failure.
> [`xi::OutputSwitch`](./plugin-conventions.md#output-enabled--disabled) decides this for you: its `push()` returns false when a fault is due. A sink
> that queues and sends later answers before it knows, so it reports through
> [`xi.health@1`](#reporting-your-own-service-state--xihealth1-optional) instead.

> **Closing or switching projects frees every plugin the project loaded.** That
> includes compile:false externals resolved from `plugin_dirs` **and** plugins
> whose manifest `name` differs from their folder name — each is unloaded
> (`FreeLibrary`) and dropped from the registry, so the next project's same-named
> plugin loads *its own* DLL rather than reusing a stale handle.

---

## Shared native DLLs

**One process can load only one DLL per base name** when the DLL is resolved by
name, which is how a normal import (linking `foo.lib`) works. All plugins share
the backend process. If two plugins bring different versions of
`onnxruntime.dll`, `opencv_world4100.dll` or a camera SDK DLL, the first one
loaded wins. The other plugin runs on the wrong version and may fail to load,
crash, or give wrong results.

Declare the shared DLLs your plugin needs in `plugin.json`, whether you bundle
them or expect them on the machine:

```json
"native_deps": [
  { "name": "onnxruntime", "version": "1.17" },
  { "name": "opencv_world4100", "version": "4.10.0" }
]
```

- `name` is the DLL base name. `.dll` is optional and case does not matter.
- `version` is the file version shown in the DLL's Properties dialog. Leading
  components are enough: `1.17` accepts `1.17.x.y`.

Check a set of plugin folders before you deploy them together:

```bash
python tools/native_dll_lint.py <plugins dir> [<another dir> ...]
```

It compares the file version and content hash of every DLL beside a plugin DLL
(plugin folder and `build/`) and the declared versions. It exits with 1 when one
name has two versions or two different builds.

The host runs a lighter check just before it loads a plugin DLL. It logs a
warning when a bundled or declared DLL is already loaded from another path with a
different version, then loads the plugin anyway. This check is Windows only for now.
Nothing runs per frame.

To resolve a conflict, pick one of these:

1. Use the same DLL build in all plugins.
2. Link the dependency statically.
3. Give your copy its own file name and link against that name.
4. Load your copy yourself by **absolute path** (`LoadLibraryEx`, then
   `GetProcAddress`). Windows then treats it as a separate module.

## What a plugin looks like (Medium template, abbreviated)

For new toolbox work, follow [plugin conventions v1](plugin-conventions.md).
The standalone Medium template still uses its own `gray` key.

The **Easy** template is an empty pass-through (`process()` with no body). The
**Medium** template is the first one with real pixel work — read an `xi/image`
blob, threshold it into a freshly minted output blob (`sdk/templates/medium/src/plugin.cpp`):

```cpp
#include <xi/xi_mp.hpp>         // xi::mp::Writer — the blob descriptor
#include <xi/xi_contract.hpp>   // xi::contract reason codes for out.fault()

class MyPlugin : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    void process(xi::PackIn& in, xi::PackOut& out) override {
        auto src = in.image_blob("gray");                 // zero-copy xi/image blob view
        if (!src) { out.fault(xi::contract::kMissingInput, "gray"); return; }
        const int w = src->width, h = src->height;

        xi::mp::Writer dw;                                // {"t":"xi/image","w","h","c","dt"}
        dw.map(5);
        dw.key("t");  dw.str("xi/image");
        dw.key("w");  dw.int_(w);
        dw.key("h");  dw.int_(h);
        dw.key("c");  dw.int_(1);
        dw.key("dt"); dw.str("u8");
        void* pp = nullptr;                               // mint the OUTPUT buffer
        xi_image_handle bh = out.blob_mint(dw.bytes().data(), (int32_t)dw.bytes().size(),
                                           (int64_t)w * h, &pp);
        if (!bh || !pp) { out.fault("no_blob_plane", "binary"); return; }

        cv::Mat dst = xi::as_cv_write_blob(pp, w, h, 1, "u8");   // write view over the payload
        cv::threshold(xi::as_cv_read(*src), dst, 128.0, 255.0, cv::THRESH_BINARY);
        out.adopt_blob("binary", bh);                     // pack addrefs the buffer
        host_->image_release(bh);                         // drop our mint ref
    }
};

XI_PLUGIN_IMPL(MyPlugin)
XI_PLUGIN_PACK_DOOR(MyPlugin)     // publishes the xi.pack@1 data-plane door
```

`xi::Plugin` is the base; `XI_PLUGIN_IMPL` generates the C ABI exports and
`XI_PLUGIN_PACK_DOOR` publishes the pack door the host runs per frame.

### Concurrency & config-change safety — which plugin type are you?

The host can call `process()` while the operator is changing your config
(`set_def` / the orchestrator's `prepare`+`commit`). Whether that's safe — and
whether *you* have to do anything about it — depends on two independent choices:
**are you reentrant?** and **do you keep mutable state?** The host has one
admission gate per instance (the "CallScope"): for a **non-reentrant** plugin
(the default) it serializes `process`/`set_def`/`exchange`/`get_def` so they never
overlap; for a **reentrant** plugin (`"reentrant": true` in `plugin.json`, for
per-instance parallelism) it does **not** — concurrency is then your problem.

Find your row — most plugins are T0 or T1 and write **zero** concurrency code:

| Type | You are… | What you must do |
|---|---|---|
| **T0** | reentrant **and** stateless / immutable config (e.g. a pure `gray→blur`) | Nothing. No shared mutable state ⇒ no races even at full parallelism. Fastest. |
| **T1** | non-reentrant with a mutable config (the common case, e.g. a threshold you tune live) | Nothing. The host serializes `set_def` vs `process` for you — a live param change can't tear a frame. |
| **T2** | reentrant **and** you mutate shared state across concurrent `process()` calls (accumulators, caches, counters) | **Lock it yourself.** Reentrancy means N `process()` run at once; the host won't serialize them. This is *your* lock, about process-vs-process — unrelated to config swaps. |
| **T3** | any of the above **plus** a config change that reloads heavy assets you don't want to stall the pipeline | Implement the double-slot `prepare`/`commit` below (`XI_PLUGIN_STAGED`). Orthogonal to T0–T2: it composes with whichever you are. |

**Caveats that bite:**

- **"Reentrant ⇒ must lock" is false.** A *stateless* reentrant plugin (T0) needs
  no lock — that's the cheapest, fastest plugin you can write. The lock (T2) is
  only for shared *mutable* state touched during `process()`.
- **`binarize(threshold)` is NOT stateless.** `threshold` is set by `set_def` and
  read by `process` — that *is* racy mutable state. As non-reentrant (T1) the host
  protects it; as reentrant you'd be T2 and must guard it.
- **The lock-free escape hatch.** If you want T2's throughput *without* a lock:
  put **all** mutable state behind a single `std::atomic<std::shared_ptr<const T>>`
  and make `process()` a pure read of it (swap a fresh immutable snapshot on
  change). Then reads never tear and you need no mutex — this is exactly the T3
  double-slot shape, doing double duty.
- **`prepare` runs UNGATED.** The host calls `prepare()` *concurrent* with
  `process()` on purpose (so the load doesn't stall the pipeline) — so `prepare`
  must touch **only** the staging slot, never live state. That contract is yours
  the moment you add `XI_PLUGIN_STAGED`; `commit()` is the only part the host gates.

### Heavy config changes — frame-perfect swap (optional)

If a config change reloads **big assets** (model weights, templates, calibration)
and you don't want that load to stall the running pipeline, opt into the two-phase
swap: override `prepare()` / `commit()` and add `XI_PLUGIN_STAGED(MyPlugin)` after
`XI_PLUGIN_IMPL`. `prepare(def, folder)` loads the new assets into a **background
staging slot** — the host calls it *concurrent with* `process()`, so it must touch
**only** staging, never live state. `commit()` then **atomically swaps** staging →
live. The canonical lock-free shape: keep the live config in a
`std::atomic<std::shared_ptr<const T>>` that `process()` reads, build a new one in
`prepare()`, swap the pointer in `commit()`. Omit all this and a config change is a
plain (host-serialized) `set_def` — fine for light plugins. The orchestrator drives
it via `prepare_instance` + `commit_group`; see `toolbox/config_swap_probe/` for a
complete example and [`../reference/c-abi.md`](../reference/c-abi.md) §1.

The files themselves are [project assets](../reference/assets.md#in-a-plugin). The def names one
by name and hash, the host checks that it is there, and `xi::AssetClient::open` gives a path to
bytes that do not change. Do not put a model or an image into the def itself, and do not store an
absolute path in it.

### Parts of a def

`set_def()` and `prepare()` may get a part of a def. These rules hold for each **top-level** key:

| In the def | Means |
|---|---|
| the key is not there | keep the value you have |
| the key has a value | that is the whole new value. What a nested object does not have is at its default, not at what it was |
| the key is `null` | it was taken out of the configuration: back to your default |

```cpp
exposure_ = xi::def_value(d["exposure"], exposure_, 10.0);   // <xi/xi_json.hpp>: live value, default
```

- **`get_def()` reports every key, also one at its default.** The host asks a new object once, before
  its first def. When somebody takes a key out later (a machine override, a rollback), you get that
  default as a normal value, so a plugin that reports all its keys rarely sees a `null`.
- **What `get_def()` says after a def is what counts.** The host reads it back, and restores
  exactly that after a fault. A key you do not report is lost there.
- **Return false for a def you cannot use** (wrong values, a file you cannot read), and keep what
  you have. If it is the first def of a new object (a project opens, a plugin is rebuilt, a
  `reinit`), the host takes the instance out of service: no `process()`, no `exchange()`,
  `failed` in `get_health`. The def is kept, also in a save, until somebody sets one that you take.
  It never runs with your defaults instead. So do not return false for a key you do not know, nor
  for a missing one: an instance that nobody configured is saved with your defaults, and has to
  load again.

### After a caught crash — `on_fault` policy (optional)

The host **catches** a fault (an access violation, a throw) in any entry point —
`process()`, `exchange()`, `set_def()`, `get_def()`, `prepare()`, `commit()` — so one bad frame can't take the backend down: the fault is logged, the
instance is marked `degraded` in the health contract (`get_health`), the frame is
dropped, and — by default — **the same instance is reused for the next frame**.
That is exactly right for a **stateless** operator. But if your plugin faults
*midway through mutating persistent state* (a half-updated model, a container
resized but not filled), reusing it means the next frame reads inconsistent state
and can produce a silently-wrong result. `on_fault` lets you choose what happens:

| `on_fault` | After a caught fault | Use it when |
|---|---|---|
| `reuse` *(default)* | logged + `degraded`; instance stays in service | your `process()` holds no cross-frame state that a mid-fault could corrupt (stateless operators — most plugins) |
| `reinit` | the instance is **torn down and re-created + re-prepared from its last committed config**, dropping in-flight state; after 3 consecutive rebuild failures it escalates to `refuse` | you keep mutable state across frames (accumulators, trackers, a loaded model) whose invariants a mid-fault could break |
| `refuse` | the instance is **pulled from service**: subsequent `process()` calls fail fast (never entering your code) and it shows `failed`/`quarantined` in `get_health`, until an operator re-enables it | a wrong-but-not-crashing result is worse than no result — better to stop the station than pass a bad part |

Declare it as a **per-plugin default** in `plugin.json`:

```json
{ "name": "blob_tracker", "reentrant": false, "on_fault": "reinit" }
```

and override it **per instance** in `instance.json` (`"on_fault": "refuse"`) when
one deployment of the plugin needs a different posture. Absent/unknown ⇒ `reuse`,
so existing plugins are unaffected. Like the other dispatch flags it is honoured
**only as a top-level key** and is re-read on reload.

The rebuild runs on the host's control thread, because your `set_def()` may load a model. The
lines do not wait for it. A frame that comes meanwhile is not given to the instance: `process()`
returns a fault pack with `$fault: "instance_recovering"`, `push()` returns false, a capability
call returns `XI_CAP_EQUARANTINED`. They are counted as `skipped_recovering` in `get_health`. In a
script, check `is_fault()` before you read a result. The frame that crashed gets
`instance_crashed`, and one for a `refuse`d instance `instance_quarantined`: see
[what `process()` returns when there is no result](write-a-script.md#what-process-returns-when-there-is-no-result).
A pack pushed to such a sink is named in the run's `undelivered`.

A `reinit` rebuild rides the same lifecycle as a plugin reload — it re-runs your
`xi_plugin_create` + restores the last committed config, so **anything your
constructor/`set_def` rebuilds is restored, and anything only mutated during
`process()` is dropped** (that's the point). To **re-enable** a `refuse`-d
instance, re-commit its config (`set_instance_def` / `commit_group`) — the same
action an operator takes to push a corrected config. See
[`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md) and the
`get_health` reason codes in [`../reference/ws-protocol.md`](../reference/ws-protocol.md).

### Reporting your own service state — `xi.health@1` (optional)

A camera that lost its link, a PLC session that dropped, a device that went
away: these are **service outages**, not bad frames. Report them through
`xi.health@1` and they show up in your instance's row of `get_health` (`service`,
`origin: plugin`, your `reason_code`) and as an `instance_state` event on the
host event stream, so an HMI or a line controller sees them without polling your
`get_status`.

```cpp
class Camera : public xi::Plugin {
    xi::HealthSelf hs_;   // the token, usable from any thread once bound
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { hs_.bind(host()); /* ... */ return true; }
    void on_link_lost()  { hs_.report(XI_HEALTH_UNAVAILABLE, "link_down", "GigE timeout"); }  // reconnect thread
    void on_link_back()  { hs_.report(XI_HEALTH_OK); }
};
```

- Bind inside an entry point (`set_def`, `exchange`, `process`; not the factory
  call itself). The token stays valid until the instance is destroyed (a reinit
  keeps it; remove/rename/reload/rebuild do not).
- Repeats are free: reporting `XI_HEALTH_OK` every frame is a compare.
- One bad frame is still an `xi.fault/1` pack, not a health report.
- You cannot clear the host's own verdict (a caught crash, a quarantine) by
  reporting OK; the host keeps the worse of the two.
- `hs_.set_custom("homing")` publishes a free sync token the host passes through.
- Without your code, an instance can opt in to an inferred outage:
  `instance.json` `"health": {"fault_streak": N}` marks it `degraded` after N
  consecutive fault-pack replies. A `XI_PACK_NULL` reply counts as a fault
  (see "Faults, not nulls"); only a normal pack ends the streak.

Full contract: [`../reference/c-abi.md`](../reference/c-abi.md#64-xihealth1--plugin-service-self-report).

### Issuing commands and following events — `xi.control@1`, `xi.events@1` (optional)

A gateway that switches recipes, or an image saver that follows every result, does not
need a WebSocket client inside the plugin. `<xi/xi_control.hpp>` has a helper for each.

**What a recipe switch does to the line.** Every `set_instance_def` holds the whole
line once, and frames run with a mix of old and new defs between two of them. For more
than one instance use `prepare_instance` for each and one `commit_group`: one short
hold, and no frame sees half a recipe. Frames that arrive meanwhile queue under the
lanes' `queue_depth`; what does not fit comes out as a `dropped` `run_result`, so size
the queue for the hold times the frame rate. If the `commit_group` reply is
`"status":"partial"` dispatch is **held**: send the recipe again, or roll back the
instances that took it, and it goes on by itself. Wait for the reply before
you tell the PLC that the recipe is active.

```cpp
#include <xi/xi_control.hpp>

class Saver : public xi::Plugin {
    xi::ControlClient     ctl_;       // members: they live as long as the plugin object
    xi::EventSubscription results_;
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string&) override {
        ctl_.bind(host());                       // any entry point, not the constructor
        if (!results_.active())
            results_.subscribe(host(), "run_result", [this](const xi::HostEvent& e) { on_result(e); });
        return true;
    }
    void on_result(const xi::HostEvent& e) {     // a host thread, concurrent with process()
        if (e.pack == XI_PACK_NULL) return;      // nothing attached, or already expired
        pack_iface()->retain(e.pack);            // ours now: hand it to a writer thread,
        enqueue_for_writing(e.pack);             // which calls release() when it is on disk
    }
    void switch_recipe(const std::string& def) { // any thread, also from process()
        ctl_.submit(xi::ControlClient::command("set_instance_def", "{\"name\":\"det0\",\"def\":" + def + "}"),
                    [this](const xi::ControlReply& r) { if (!r.ok()) log_error(r.rsp); });
    }
};
```

- Any [WS command](../reference/ws-protocol.md) works. It is audited as
  `plugin:<instance>` and needs no control seat.
- **Never wait for a reply inside `process()`, `exchange()` or `set_def()`**, nor for
  a thread that does: the command may be waiting for you. `ctl_.call(...)` blocks and is
  for threads you started yourself; anywhere else it returns `XI_CTRL_EDEADLK`.
- Callbacks of one instance never overlap each other, but run concurrently with
  `process()`: lock what they share, and keep them short. A slow one delays only
  your own events. If it falls too far behind you see an `events_lost` event and the
  helper resumes from the right place, so no event is skipped; attached packs may have
  expired by then.
- An exception or crash in your callback ends that subscription (`active()` turns
  false, so the pattern above starts it again) and marks the instance `plugin_fault`.
- A command belongs to the project it was submitted under: a project switch answers the
  waiting ones with `XI_CTRL_ECANCELLED`.
- Before your destructor runs, the events journaled so far are still delivered, for at most
  1 s; what did not make it is announced by a last `events_lost` notice with
  `"closing":true`. Nothing is delivered once the destructor starts. Join your threads and release the
  packs you retained there. `ctl_.call(...)` returns `XI_CTRL_ECANCELLED` then, so a
  thread blocked in it can be joined.
- The helpers need a new `bind()` / `subscribe()` after a reload or an
  `on_fault=reinit` rebuild; doing it in `set_def` covers both.

Every plugin says in `plugin.json` whether it works with something outside the backend (a
PLC, a light, another system, files of its own):
[`"external": true` or `false`](../reference/c-abi.md#7-plugin-manifest--pluginjson). An
offline replay creates only those that say `false`. The templates write it (`true` for the expert one, the place for a
camera; `sdk/scaffold.mjs --external true|false` chooses): change it when the code changes.

`toolbox/record_save` (`bundle_writer.hpp`) is a complete saver: a bounded queue, skipped
frames counted and reported as `degraded`, a marker for everything lost, and the config of each frame through
[`get_config_gen`](../reference/ws-protocol.md#get_config_gen).

Packs come from [`xi::result_attach`](./write-a-script.md#xiresult_attachpack--hand-the-result-pack-to-a-saver)
in the script. Full contract: [`../reference/c-abi.md`](../reference/c-abi.md#65-xicontrol1--a-plugin-as-a-control-client) §6.5, §6.6;
working example: `toolbox/control_probe`.

### Image ops

xInsp2 doesn't ship its own operator library — the plugin-dev force-include
`xi_plugin_support.hpp` pulls in `<xi/xi_cv.hpp>` and with it
`<opencv2/opencv.hpp>` (the `xi.hpp` umbrella itself is CV-free), and plugins
call `cv::*` directly. A small set of helpers make it zero-copy across the ABI while
encoding the **read-only-input / writable-output invariant** in the types:

| Helper | Purpose |
|---|---|
| `xi::as_cv_read(img)` | Non-owning `cv::Mat` view for **READING** an image — pass it as a cv:: **source**. Reads through `Image::read()` (the const, blessed input accessor). Use for every INPUT. |
| `xi::as_cv_write(img)` | Non-owning `cv::Mat` view for **WRITING** a writable OUTPUT — pass it as a cv:: **destination**. Empty Mat (a loud cv:: error, not silent corruption) if `img` is an input view rather than a writable output. |
| `xi::as_cv_mat(img)` | Legacy always-mutable view (kept for existing code). Prefer `as_cv_read` / `as_cv_write` so read-vs-write intent is visible. |
| `Plugin::pool_image(w, h, c)` | Allocate a fresh **writable OUTPUT** slot in the host's ImagePool and return a refcounted `xi::Image` whose `write()` (and `as_cv_write()`) point straight at pool memory. Use it for scratch images. For output, mint a blob and fill its payload directly. |
| `xi::as_cv_read(ImageBlobView)` / `xi::as_cv_write_blob(payload, w, h, c, dt)` | The blob-plane counterparts: a read view over an input `in.image_blob(key)`, and a write view over a `PackOut::blob_mint` payload. This is the **zero-copy output path** (mint → write in place → `adopt_blob`), typed by the descriptor's `dt`. |

> **Input is read-only — enforced, not just documented.** A trigger/input image
> (`in.image_blob("frame")`) is a zero-copy view over pool memory **aliased across
> consumers**. Writing into it corrupts every other consumer's input. The type
> system now backs the rule: an input Image's blessed accessor is the const
> `read()` (and `as_cv_read`), while `write()` / `as_cv_write` yield a mutable
> pointer **only** for a freshly-created output (`pool_image` / `output_image`) —
> on an input they return null / an empty Mat. At the ABI this is the
> `xi.imaging_rw@1` interface (`image_read` / `image_write`, where `image_write`
> returns null for a shared handle). **Never** do an in-place cv:: op on an input;
> always `as_cv_read(src)` → a separate output (a `blob_mint` payload via
> `as_cv_write_blob`, or a `pool_image` via `as_cv_write`).

> **A `pool_image` slot is UNINITIALISED memory.** The pool no longer zero-fills
> a fresh buffer (a recycled slot carries a previous image's bytes). **Fully
> overwriting the output is the producer's responsibility.** A whole-frame op
> (`cv::threshold`, `cv::cvtColor`, a full paint loop) is fine — it writes every
> pixel. But a **partial** paint (drawing shapes/text onto a "blank" canvas,
> filling a sub-region) must `memset`/clear the bytes it does not write first, or
> the stale pixels ride onto the wire and into recorded frames. The same holds
> for a minted blob payload (`blob_mint` / `PackOut::blob_mint`): its payload is
> uninitialised; only the blob **head pad** stays deterministically zero (wire
> determinism).

Don't hand-roll Image⇄Mat copies or the RGB↔BGR flip — `<xi/xi_cv.hpp>` ships the
canonical helpers: `xi::to_cv(img)` (owning copy), `xi::from_cv_mat(mat)` /
`xi::to_image(mat)` (Mat→owning Image), plus `xi::as_cv_read(ImageBlobView)` /
`xi::as_cv_write_blob(...)` for blobs. (There is no encode helper in the SDK
headers: to JPEG-encode a preview yourself, convert RGB→BGR first — see below — or
call the `xi.jpeg.encode` capability.)

Pattern:

```cpp
auto s = in.image_blob("src");                           // zero-copy xi/image view
if (!s) { out.fault(xi::contract::kMissingInput, "src"); return; }
xi::mp::Writer dw;                                       // same descriptor shape as the input
dw.map(5);
dw.key("t");  dw.str("xi/image");
dw.key("w");  dw.int_(s->width);
dw.key("h");  dw.int_(s->height);
dw.key("c");  dw.int_(s->channels);
dw.key("dt"); dw.str("u8");
void* pp = nullptr;
xi_image_handle bh = out.blob_mint(dw.bytes().data(), (int32_t)dw.bytes().size(),
                                   (int64_t)s->width * s->height * s->channels, &pp);
if (!bh || !pp) { out.fault("no_blob_plane", "blurred"); return; }
cv::Mat dst = xi::as_cv_write_blob(pp, s->width, s->height, s->channels, "u8");
cv::GaussianBlur(xi::as_cv_read(*s), dst, {0, 0}, 2.0);  // writes every pixel
out.adopt_blob("blurred", bh);                           // pack addrefs
host_->image_release(bh);                                // drop the mint ref
```

**Pixel order is RGB**, not OpenCV's default BGR. The `xi.image.decode`
capability (provided by the `imgcodec` plugin) decodes with stb_image, which
emits RGB-ordered pixels; that order flows through the host pool unchanged. When
you hand a Mat to `cv::cvtColor`, use `cv::COLOR_RGB2*` (e.g. `RGB2GRAY`, `RGB2HSV`),
**not** `BGR2*`. Mixing them up is a silent failure — red and blue
swap, hue values land 120° away from where they should be, and the
plugin still "works", just on the wrong colour. Corollary:
`cv::imencode` / `cv::imwrite` expect **BGR**, so before encoding an RGB
overlay to a JPEG preview, `cv::cvtColor(rgb, bgr, cv::COLOR_RGB2BGR)`
first — otherwise the preview's colours are R/B-swapped.

**Refcounts.** `pool_image()` returns an `xi::Image` that holds the pool
handle's ref via its internal `shared_ptr` — storing it in a local or
copy-constructing it does the right thing, and the ref drops when the last copy
goes out of scope. The one manual step is on the blob path: `blob_mint()` hands
you a handle carrying **your** ref; `adopt_blob()` makes the pack take its own
`addref`, so you `host_->image_release(bh)` once finished with the buffer.
See `toolbox/mock_camera` for a source pack and `toolbox/blob_analysis` for
a mask borrowed by live-view through a synchronous publish.

For the API contracts in detail, see
[`docs/reference/c-abi.md`](../reference/c-abi.md).

### Building a richer output — nested structures

Scalars and images are pack entries by key. A *variable-length* or *nested*
result set (an array of objects, a sub-record) goes in as **one nested
canonical-msgpack entry** — msgpack does the nesting, so you need no
flattened-key convention and no hand-rolled JSON string. Build it with
`xi::mp::Writer` and add it with `out.mp(key, bytes, len)`:

```cpp
xi::mp::Writer mw;
mw.array((uint32_t)blobs.size());               // an array of per-blob maps
for (auto& b : blobs) {
    mw.map(3);
    mw.key("area");    mw.int_(b.area);
    mw.key("cx");      mw.float_(b.cx);
    mw.key("contour"); mw.array((uint32_t)b.contour.size());   // nested array
    for (auto& [px, py] : b.contour) {
        mw.map(2);
        mw.key("x"); mw.int_(px);
        mw.key("y"); mw.int_(py);
    }
}
out.mp("blobs", mw.bytes().data(), mw.bytes().size());
```

A consumer reads it back with `xi::mp::Reader` over the byte span `in.mp("blobs")`
returns. `toolbox/blob_analysis` is the worked example — it packs its whole
per-blob array, each blob's contour polygon included, into a single `"blobs"`
entry. Prefer contract-generated key constants
(`contract/plugins/<name>.decl.json` → `<name>_keys.gen.h`) over string literals
so producer and consumers can't drift. See
[`reference/data-types.md`](../reference/data-types.md).

### The pack door — your plugin's data plane

Your plugin's data plane is the **Pack** — a sealed, immutable keyed buffer
(`key → typed entry`; an image is just an entry) that crosses the ABI as an
opaque handle ([`../internals/pack-plane.md`](../internals/pack-plane.md)). You
override one method and publish one macro:

```cpp
class BlobAnalysis : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    // The pack door: sealed pack in (borrowed), entries out.
    void process(xi::PackIn& in, xi::PackOut& out) override {
        auto gray = in.image_blob("frame");               // zero-copy xi/image view
        if (!gray) {
            out.fault(xi::contract::kMissingInput, "frame",
                      "blob_analysis(pack): required xi/image 'frame' is missing");
            return;                                      // fault = a NORMAL pack
        }
        const int  thresh = (int)in.i64_or("threshold", 128);
        const bool invert = in.bool_or("invert", false); // reads BOOL, or legacy i64 0/1
        // ... threshold into a pooled mask and count blobs. Let live-view
        // borrow the mask for display, then release the mint reference. ...
        out.i64("blob_count", (int64_t)count);
        out.boolean("pass", count > 0);                  // a real BOOL entry
    }
};
XI_PLUGIN_IMPL(BlobAnalysis)
XI_PLUGIN_PACK_DOOR(BlobAnalysis)     // publishes xi_plugin_get_interface("xi.pack", 1)
```

`XI_PLUGIN_PACK_DOOR` goes *after* `XI_PLUGIN_IMPL`; it exports the door the host
probes (`xi_plugin_get_interface("xi.pack", 1)`) to learn your plugin speaks
packs. A plugin with no data plane — a pure lib/capability provider (see below) —
simply doesn't add it. The worked exemplars: `toolbox/blob_analysis` (processor
door, contract-generated keys), `toolbox/expose` (a **generic sink** — walks any
pack with
`in.count()` / `in.key_at(i)` / `in.tag_at(i)` without knowing its producer),
`toolbox/mock_camera` (pack-mode emit), `toolbox/record_replay` (replay
source).

**Faults, not nulls.** A *contract* failure (missing input, wrong type) is a
**normal sealed pack** carrying `$fault` — that's what `out.fault(code, key,
detail)` writes (reuse the `xi::contract` reason codes) — so the caller always
gets a pack to route. `XI_PACK_NULL` is reserved for hard internal failure (the
macro glue returns it if your door throws). A fault input never reaches you at
all: the host short-circuits it, minting a propagated fault pack with your hop
appended — so your door body can assume a non-fault input.

**`$src`/`$prov` are stamped for you — at the door.** On every **non-empty**
door output the glue stamps, *before seal* (sealed packs are immutable):
`$src` = your instance name, `$prov` = the input's chain + your hop
(`"cam0/det0"` style, oldest→newest). To override, call `out.src(...)` /
`out.prov(...)` — those exact methods, not a raw `out.str("$src", ...)`; the
glue detects only them. An **untouched** `PackOut` seals *empty* and gets no
stamp — empty is the door's absence sentinel, and stamping identity onto
nothing would turn absence into presence.

**What `emit()` does NOT stamp.** A pack *source* (`auto p = new_pack(); …
emit(std::move(p));`) gets **no** automatic `$src`/`$prov` — an emitted pack's
entry set is the producer's contract (`record_replay` must re-emit disk dumps
byte-identical; a gatherer's published shape must not grow surprise entries).
Want attribution on an emitted pack? Call `p.src(name())` yourself. Same for
ordering: the host can't stamp `"$seq"` into a sealed pack, so a producer that
wants seq-correlation adds its own `p.i64("$seq", …)` before seal — a source
plugin stamps its own frame counter. (`xi::run_id()` is a *script*-side helper,
`<xi/xi_io.hpp>`, wired by the script runtime; it is what a script producer
stamps via `ScriptPackBuilder::add_i64("$seq", xi::run_id())`, and it is not
available to a plugin's capture thread, which runs outside any inspection.)

**Bool entries.** `out.boolean()` writes a real BOOL-tagged entry (the additive
v1 tail; on a host without the tail it degrades to i64 0/1). Reads are
fail-closed per tag — `in.boolean()` won't coerce an i64 — so when you accept
both eras, read with `in.bool_or(key, def)`, which tries BOOL then legacy
i64 0/1.

**Structured results** (arrays, nested objects) go in as **one nested
canonical-msgpack entry**: build with `xi::mp::Writer`, add with `out.mp(key,
bytes, len)` — see how `blob_analysis` packs its per-blob array (contours
included) into a single `"blobs"` entry. And prefer contract-generated key
constants (`contract/plugins/<name>.decl.json` → `<name>_keys.gen.h`) over
string literals, so producer and consumers can't drift.

**Lib plugins — capability providers (the imgcodec pattern).** A plugin whose
job is a *service* other plugins call (an encoder, a decoder, a model runner)
doesn't need a data plane at all: register **named capabilities** instead.
From lifecycle code (constructor is fine — never from inside a door), resolve
`host->get_interface("xi.cap.provider", 1)` and register a pack-door-shaped
handler per capability name (`"xi.jpeg.encode"`); unregister in your
destructor. Consumers call it by name via `get_interface("xi.cap", 1)` →
`call(name, in, &out)`. Handlers **must be thread-safe** (the funnel does not
serialize them), version via the `"$v"` entry *inside* the request pack, and
answer a bool `"$probe": true` request with a `"$versions"` string doing no
work. `toolbox/imgcodec` (`"lib": true`, `reentrant: true`,
`on_fault: refuse`) is the reference; the exact vtables + result codes are in
[`../reference/c-abi.md`](../reference/c-abi.md) §6.

### Test `process()` headlessly — `xi_run_plugin`

The host-mock CLI `sdk/host_mock/xi_run_plugin.cpp` (built by
`sdk/host_mock/CMakeLists.txt`) has been ported to the v12 pack door: it loads
your DLL with the real ImagePool host API + host-side pack ABI, creates one
instance, optionally applies `--def <json>`, builds an input pack from
`--image [key=]<file>` (stored as `xi/image` blobs; key defaults to `frame`) and
`--meta <json>` scalars, drives `xi_plugin_get_interface("xi.pack", 1)`, and
dumps the output pack (scalars listed, image entries written as PNG to
`--out-dir`). `--runs <n>` repeats the door for stateful plugins; `--dump-def`
prints `get_def()` and exits. A `XI_PACK_NULL` result exits 1, a `$fault` pack
exits nonzero. A plugin with no pack door is refused.

```bat
xi_run_plugin my_op.dll --image frame=part.png --meta "{\"threshold\":90}" --out-dir out
```

For end-to-end coverage through a live backend, the `qa/qa_*` drivers (e.g.
`qa/qa_use_pack_door`) run a real project against your plugin's pack door, and
`xi_test.hpp` covers the pure-C++ core of a `build:cmake` plugin without any
host at all.

---

## Plugin lifecycle & threading contract

Every plugin C-ABI export runs in a specific **lifecycle state**, on a specific
**thread**, under a specific **serialization guarantee**, and with a specific
**ambient-context** rule. None of this was written down before — and an unwritten
contract is exactly what produced the parallel-region context bugs (a worker thread
the plugin spawns does *not* inherit the host's thread-local image-pool owner).
This section **is** that contract, source-verified against `xi_abi.h` and
`xi_cabi_adapter.hpp` (line numbers below were taken at ABI v12 and have drifted; search by name).

**The states an instance moves through:**

- **pre-create** — the DLL is loaded and ABI-gated, but no instance object exists yet.
- **live** — the instance exists; the host may call it. Config ops, `process`, and
  the staging swap all happen here.
- **destroyed** — `destroy` has run; no further call is legal.

**The serialization gate (`CallScope`).** The adapter wraps most entry points in a
per-instance admission gate (`struct CallScope`, `xi_cabi_adapter.hpp:664`; cap from
`effective_cap_()`: 1 when non-reentrant, `max_concurrency` — 0 = unlimited — when
reentrant). For a **non-reentrant**
plugin (the default) the gate admits **one** call at a time *across*
`process` / `exchange` / `get_def` / `set_def` / `commit` — so a live config change
can't tear an in-flight `process`. A **reentrant** plugin (`"reentrant": true`)
lifts the gate (up to `max_concurrency`, or unlimited) and owns its own locking.
`prepare` is the one entry that runs **outside** the gate on purpose.

**The ambient-context rule.** While a call runs, the adapter holds an
`ImagePool::OwnerGuard` (`xi_cabi_adapter.hpp:382,396,411,446,478,495`, and `:320`
around destroy) so any image the plugin allocates via `host->image_create` is
tagged to this instance and swept on destroy. That owner tag is **`thread_local`**
— it lives only on the thread the host called you on. A worker thread you spawn
inside `process` (`std::thread`, OpenMP body) does **not** inherit it: images it
creates are tagged `owner=0` (anonymous — outside the per-owner leak sweep). A
plugin has no ambient trigger/run state to read (the run identity — the host
`RunContext` — is a script-runtime concept); everything a `process` call needs
arrives in its input pack, so capture values from it by value into your threads.

### The contract table

| Export | Legal state | Thread | Serialization | Ambient context |
|---|---|---|---|---|
| `xi_plugin_abi_version` | pre-create (load gate) | control thread, before any instance exists | n/a (pure constant) | none |
| `xi_plugin_create` | pre-create → live | control thread (`create_instance` / `open_project` / rename / rebuild) — never a dispatch worker | implicit: the instance isn't visible to dispatch until `create` returns | `ImagePoolOwnerScope` / `OwnerGuard` active — ctor images are owner-tagged & swept (`xi_pm_instances.hpp:97,245`, `xi_pm_load.hpp` `make_adapter_guarded_`). |
| `process` (xi.pack@1 door) | live | the thread running the inspection that called `xi::use(...).process()` — a **dispatch worker** (`service_sinks.cpp:287`, `run_pack_door`); for a `sink`, staged & flushed in the ordered-emit gate (`service_sinks.cpp:130`) | **gated** by `CallScope` — serialized per instance **unless** `reentrant=true` (`run_pack_door`, `xi_cabi_adapter.hpp:441-462`) | `OwnerGuard(owner_id_)` set by the adapter (`:446`). `thread_local` — does **not** cross into threads you spawn. |
| `xi_plugin_exchange` | live | the caller's thread — control thread for a UI `exchange_instance` (`service_cmd_dispatch.cpp`, `cmd_exchange_instance_`), or the inspect thread for a script `xi::use().exchange()` | **gated** by `CallScope` (`xi_cabi_adapter.hpp:406-429`) | `OwnerGuard(owner_id_)` (`:411`). |
| `xi_plugin_get_def` | live | control thread (project save) | **gated** by `CallScope` (`xi_cabi_adapter.hpp:377-389`) | `OwnerGuard(owner_id_)` (`:382`). |
| `xi_plugin_set_def` | live | control thread (load / `set_instance_def` — `service_cmd_project.cpp:147`, `cmd_set_instance_def_`) | **gated** by `CallScope` (`xi_cabi_adapter.hpp:391-404`) — serialized vs `process` | `OwnerGuard(owner_id_)` (`:396`). |
| `xi_plugin_prepare` (v7, opt) | live (background) | control thread (`prepare_instance` — `service_cmd_dispatch.cpp:364`) | **UNGATED — no `CallScope`** — runs **concurrent with `process`** so the load never stalls the pipeline (`xi_cabi_adapter.hpp:476-484`; `xi_abi.h` version-history entry 7 and the `xi_plugin_prepare` block at `:946`) | `OwnerGuard(owner_id_)` only (`:478`). **Contract: touch the staging slot ONLY, never live state.** |
| `xi_plugin_commit` (v7, opt) | live | control thread (`commit_group` — `service_cmd_dispatch.cpp:460`) | **gated** by `CallScope` (`xi_cabi_adapter.hpp:490-498`); under `commit_group`, dispatch is drained first, so uncontended | `OwnerGuard(owner_id_)` (`:495`). |
| `xi_plugin_destroy` | live → destroyed | control thread (`remove_instance` / close / rebuild / shutdown), in `~CAbiInstanceAdapter` (`xi_cabi_adapter.hpp:313-350`) | **not** gated, but the host removes the instance from dispatch first, so no `process` can be in flight | `OwnerGuard(owner_id_)` around `destroy_fn_` (`:320`) so the dtor's own releases are attributed; the dtor then runs `release_all_for(owner_id_)` to sweep leaked images (`:345`). |

> "Control thread" = whichever backend thread is servicing the WS command (or
> `open_project` / shutdown). The point that matters is the **gate**, not the exact
> thread: `process` is the only export that runs on a dispatch worker, and config
> ops are serialized against it for a non-reentrant instance.

> The two v7 exports (`prepare` / `commit`) exist only if the plugin opted in with
> `XI_PLUGIN_STAGED`. Without them, a heavy config change is a plain gated `set_def`
> (see *Heavy config changes* above). The asymmetry is the whole point:
> **`prepare` is ungated and concurrent with `process`; `commit` is gated.** That is
> sound only because `prepare` touches the staging slot alone.

> **Debug builds machine-check this contract (G3.2).** The one transition the gate
> *cannot* make safe is a **same-thread re-entry** into a non-reentrant instance's
> own gated export — a plugin's `process()` body calling back into the host to run
> `set_def()` / `commit()` / `process()` on **its own instance**. `CallScope`
> (cap = 1) would then wait on a slot this very thread already holds → a silent
> **deadlock**. In `Debug` (behind `#ifndef NDEBUG`, compiled to nothing in
> Release) the adapter detects that re-entry and raises a **loud, catchable**
> lifecycle-contract violation (aborts by default; tests swap in a recorder) instead
> of hanging. The two named illegal cases are *"`set_def()` during `process()`"* and
> *"out-of-order lifecycle (`process` before `commit`)"*. A `reentrant: true`
> instance lifts the gate and owns its locking, so its re-entry is **not** flagged.
> Don't call the host back into your own non-reentrant instance from inside a gated
> export; do the work directly or declare the plugin reentrant.

### Parallelism invariants (for plugin authors)

These hold regardless of plugin type (T0–T3) and mirror the script-side rules in
[`write-a-script.md`](./write-a-script.md):

1. **Ambient context is `thread_local` and lives on the host's call thread.** A
   thread you spawn inside `process` (or any export) does **not** inherit the
   image-pool owner tag. Read what you need from the input pack on the host
   thread and capture it by value into the worker.
2. **A pool image created on a worker thread you spawn is tagged `owner=0`**
   (anonymous) — thread-safe and fine on the happy path (balanced refcounts), but
   **outside** the per-owner leak sweep that runs on `destroy`. To keep it
   attributed, allocate on the host's call thread (where the adapter's
   `OwnerGuard` is active) and hand the handle to the worker. (`ImagePool::OwnerGuard`,
   `xi_image_pool.hpp:519`, is host-internal — there is no plugin-side ABI to set
   the owner tag from your own thread.)
3. **A C++ exception must not cross a `#pragma omp` region boundary** — OpenMP
   requires it caught inside the same structured block. Catch inside, set a flag,
   rethrow on the call thread.
4. **`process` may run concurrently with `prepare`.** If you exported
   `XI_PLUGIN_STAGED`, `prepare` runs with no gate while `process` is in flight — so
   `prepare` must write only the staging slot and `process` must read only live
   state. The canonical lock-free shape (atomic `shared_ptr<const Config>`) gives you
   this for free.
5. **OpenMP and unloading.** The host unloads plugin DLLs on project close or
   reopen and on `rebuild_plugins`. OpenMP worker threads outlive the parallel
   region. If the unload drops the last reference to the OpenMP runtime
   (`vcomp140.dll`, `libomp`), those threads run unmapped code and the process
   crashes. The SDK handles this for you, however the OpenMP gets in: your own
   code, a static library you link, or a third-party DLL. `XI_PLUGIN_IMPL` pins
   every known OpenMP runtime that is loaded (vcomp, libomp, libiomp5) at the
   first `xi_plugin_create`. `XI_PLUGIN_PACK_DOOR` pins again once after the
   first `process()`, which covers a library that loads its runtime on first
   use. A pinned runtime stays loaded for the life of the process, while your
   DLL still unloads. You need no code and no `OMP_WAIT_POLICY` setting. A
   runtime with an unknown module name is pinned only when the file with
   `XI_PLUGIN_IMPL` is itself compiled with OpenMP.
6. **Reentrancy is about `process`-vs-`process`, not config swaps.** The `CallScope`
   gate already serializes config ops (`set_def` / `commit`) against `process` for a
   non-reentrant instance; opting into `reentrant=true` is what makes N `process`
   calls overlap, and then shared mutable state is your responsibility.

(These restate, plugin-author-side, the host invariants in the archived core fix
plan, [`../archive/core_fix_plan-2026-07.md`](../archive/core_fix_plan-2026-07.md)
§6 and §20.)

---

## Common questions

**Where does instance state persist?**
Each instance gets `<project>/instances/<name>/`. The host calls
`get_def()` on save, hands the JSON to `set_def()` on load. For larger
data (calibration images, ML weights), write to that folder — `folder_path()`
(a `xi::Plugin` member wrapping `host->instance_folder(name, buf, len)`) returns
the path.

**What's the on-disk instance shape, and how are instances loaded?**
`<project>/instances/<name>/instance.json` is `{ "plugin": "<plugin-name>",
"config": { … } }`. On `open_project` the backend **auto-discovers** every
`instances/*` folder and creates the instance; its `config` object is passed
**verbatim as the `set_def` JSON root** (so design `set_def` to parse exactly what
you put under `config`). (Instance auto-discovery from `instances/` is unrelated
to plugins, which are declared explicitly — see *How plugins are declared* above.)
Full lifecycle: [`reference/instances.md`](../reference/instances.md).

**How do I show a UI?**
Set `"has_ui": true` in `plugin.json`, ship a `ui/index.html`. It runs
in a webview; talk to your plugin via
`vscode.postMessage({ type: 'exchange', cmd: <jsonStr> })`. The extension
forwards to your plugin's `exchange()` and posts the response back as
`{ type: 'status', ... }`.

**How do I emit images (camera / source)?**
A source is an ordinary plugin: build a **Pack** carrying the frame (and any
routing/context metadata — a `seq` counter, a command id, a recipe — the script
needs) and hand it to the host with `emit(std::move(f))` from a worker thread.
Each emitted pack dispatches one inspection. See `mock_camera` for a working
synthetic source.

Spawn that worker with **`xi::spawn_worker`** (`<xi/xi_thread.hpp>`), not a raw
`std::thread`: it installs the per-thread SEH translator + a top-level catch, so a
stray fault in your grab loop is contained to the worker instead of taking the
whole backend down. Mint each frame as an `xi/image` blob, paint it **in place**,
and emit it with `new_pack()` + the `emit()` member — the same blessed
produce-and-hand-over path `process()` uses. (The shipped `mock_camera` and
`synced_stereo` sources follow exactly this pattern — see
`mock_camera.cpp` `add_image_blob_`.)

```cpp
xi::PackOut f = new_pack();                        // host-side pack builder
f.i64("seq", seq);                                 // rides along as an entry

xi::mp::Writer dw;                                 // {"t":"xi/image","w","h","c","dt"}
dw.map(5);
dw.key("t");  dw.str("xi/image");
dw.key("w");  dw.int_(w);
dw.key("h");  dw.int_(h);
dw.key("c");  dw.int_(3);
dw.key("dt"); dw.str("u8");
void* pp = nullptr;
xi_image_handle bh = f.blob_mint(dw.bytes().data(), (int32_t)dw.bytes().size(),
                                 (int64_t)w * h * 3, &pp);
if (bh && pp) {
    uint8_t* px = static_cast<uint8_t*>(pp);
    // ... paint every pixel of px (the payload is uninitialised) ...
    f.adopt_blob("frame", bh);                     // pack addrefs the buffer
    host_->image_release(bh);                      // drop our mint ref
}
emit(std::move(f));                                // seals + hands to host dispatch
```

`new_pack()` opens a builder on the host's `xi.pack@1` plane; `emit(PackOut&&)`
seals it and forwards to `xi_pack_v1::emit_pack` with the plugin's own `name()`
as the emitter (so a source can't pass the wrong emitter name). `id` defaults to
`XI_TRIGGER_NULL`, which makes the host mint a fresh trigger id; `ts` 0 means
host-now. The blob path is zero-copy (camera DMA / paint straight into the
payload). `emit()` deliberately stamps
**nothing** — an emitted pack's entry set is the producer's contract
(`record_replay` re-emits disk dumps byte-identical), so stamp `seq` / `$src`
yourself if you want them.

The metadata rides as ordinary pack entries and the script reads it back off the
trigger's pack — inside `XI_INSPECT_ENTRY(t, frame)`,
`t.pack().get_i64("seq")` / `t.pack().image_blob("frame")` — no side-channel queue (see
[`write-a-script.md`](./write-a-script.md)). Multi-camera capture is a "gathering"
plugin that emits one pack carrying N named images. See
[`docs/internals/dispatch.md`](../internals/dispatch.md).

All plugins run in-process (cameras included), so `emit()` always reaches the
real backend dispatcher — no special config is needed for source plugins. (A
legacy `"isolation"` field in `instance.json` is accepted but ignored with a
one-time deprecation warning; see
[`docs/reference/instances.md`](../reference/instances.md).)

**Crash isolation?**
All plugins run in-process — a plugin crash CAN take the backend down
with it. The protections are:

1. An SEH wrapper around every `process()` call. An access violation,
   null deref, divide-by-zero, etc. inside the plugin is caught and
   surfaced as a per-call error — the backend keeps running.
2. What SEH can't catch (stack overflow, heap corruption) crashes the
   backend; the extension auto-respawns it and a crash report +
   minidump is written for diagnosis. See
   [`debug.md`](./debug.md).

Process isolation + SHM were removed 2026-05; crash diagnosability
(minidumps + per-thread breadcrumbs + PDB symbolication) is the
replacement safety net.

**Can I ship extra dependency DLLs with my plugin?**
Yes — drop them inside the plugin folder, next to `<name>.dll`. The backend
loads plugins with `LoadLibraryEx(..., LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR)`, so a
plugin's own folder is searched for its dependency DLLs (the backend's app dir —
where OpenCV/turbojpeg/IPP live — and System32 are still searched; CWD and PATH
are not). Two plugins that ship the same DLL name can clash. See
[Shared native DLLs](#shared-native-dlls).

**My plugin won't load.** Check:
1. Backend stderr — usually says exactly which symbol failed to
   resolve.
2. The plugin's `origin` in `list_plugins` (shown in the Plugin Browser) —
   `project` means built from `<project>/plugins/` (or a `compile: true`
   declaration), `global` means loaded from a plugins dir; mismatched
   expectations often surface here.


---

## Instance UI conventions

A plugin's instance UI is plain HTML the plugin ships in `ui/index.html`, loaded
into a VS Code webview (see [`extend-the-ui.md`](./extend-the-ui.md) for the
host wiring; the `exchange()` contract is covered above).

> **Building the UI:** the [`xi-components`](./plugin-ui.md) web-component library
> gives you a slider/viewer/teach-editor/dashboard toolkit + runnable playground
> pages — start at [`plugin-ui.md`](./plugin-ui.md). The conventions below keep
> whatever UI you build **automatable**.

These conventions keep that UI **automatable** — by the
plugin UI test harness today, and by any generic param-tuning tooling later.

### `data-param` / `data-action` — stable, name-keyed selectors

Element `id`s are author-chosen and arbitrary (`#thr`, `#close`), so a test or a
generic tool can't find "the control for param `threshold`" without reading the
HTML. Tag each control with the **canonical name** instead:

- **`data-param="<param_name>"`** on each input that edits a parameter. The value
  must match the param's name in the plugin's `exchange()` status JSON (e.g.
  `data-param="close_radius"`, not the `#close` id).
- **`data-action="<action>"`** on each button (`apply`, `reset`, `start`, `stop`).

```html
<input type="range" id="close" data-param="close_radius" min="0" max="12">
<button id="apply" data-action="apply">Apply</button>
<button id="reset" data-action="reset">Reset</button>
```

Keep your `id`s — `data-param`/`data-action` sit alongside them and don't change
your own JS. The new-plugin scaffolds (`sdk/templates/{medium,expert}`) already
emit these; `qa/qa_local_auto/plugins/local_image_source/ui/index.html` is a
small worked example.

#### Why

It decouples *selectors* from *ids*, makes the manifest param list the single
source of truth a test can enumerate, and lets a generic harness drive **any**
plugin's UI without per-plugin HTML spelunking:

```js
// helpers.cjs — resolve by param name, not id:
h.setParam('inst0', 'close_radius', 8);   // → [data-param="close_radius"]
h.action('inst0', 'apply');               // → [data-action="apply"]
```

(`h.setInput('inst0', '#close', 8)` / `h.click('inst0', '#apply')` still work for id-targeting when
you need it.)

### Driving the UI in a test

Plugin UI tests live in `<plugin>/tests/test_ui.cjs` and run via
`node sdk/testing/run_ui_test.mjs <plugin-folder>` (cold-starts VS Code) or the
**xInsp2: Run Plugin UI Tests** command. The `h` helper drives the real webview
DOM and can screenshot:

```js
module.exports = { async run(h) {
    const proj = h.tmp();
    await h.createProject(proj, 'demo');
    await h.useProjectPlugin(proj);          // compile this plugin from source (see below)
    await h.addInstance('inst0', 'my_plugin');
    await h.openUI('inst0', 'my_plugin');
    h.shot('opened');                        // → tests/screenshots/NN_opened.png
    h.setParam('inst0', 'threshold', 200);
    h.action('inst0', 'apply');
    await h.sleep(150);
    await h.getStatus('inst0');
    h.expectEq(h.lastStatus.threshold, 200, 'threshold round-trips through the UI');
}};
```

### Instantiating an example/source-only plugin: `useProjectPlugin`

Plugins that ship **source but no built DLL** (all the `qa/` plugins)
can't be instantiated via the scan path — there's no DLL to load. Call
**`h.useProjectPlugin(projectFolder)`** right after `createProject`: it copies
the plugin's source into `<project>/plugins/<name>/` and reopens the project, so
the backend compiles it as a project plugin. This is the supported way to
UI-test a source-only example plugin.
