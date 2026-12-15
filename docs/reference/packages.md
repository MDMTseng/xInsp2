# Packages

A package is a folder with [package.json](../../sdk/package.schema.json).
It can carry plugin source or binaries, pluginlets, contract documentation,
testsets and sample projects. The host checks declarations at discovery and
project open. It does no downloading, dependency resolution or per-frame checks.

## Manifest

```json
{
  "name": "example_pkg",
  "version": "1.0.0",
  "abi": ">=12 <14",
  "description": "Sample source plugin that checks for a frame and its size, with its own settings UI.",
  "plugins": ["probe"],
  "plets": ["plets/min_size"],
  "assets": [],
  "contracts": {
    "produces": ["xi.fault/1"],
    "consumes": ["xi.frame/1"]
  }
}
```

- Require a nonblank `name`, a SemVer `version` and an `abi` range. Version
  identifies a release. Only the ABI range gates host compatibility.
- Use a decimal ABI number for an exact match (`"12"`) or space-separated
  comparisons with `<`, `<=`, `>` or `>=`. All terms must match
  `XI_ABI_VERSION`. An empty, malformed or incompatible range skips the
  whole package before plugin certification or compilation. The error gives
  the package name, requested range and host ABI.
- List paths relative to the package root. Each `plugins` entry names a
  directory containing `plugin.json`. Each `plets` entry names a directory
  containing [`pluginlet.json`](plet-host.md#manifest) and a prebuilt UI. The
  backend only passes the `plets` list on; clients load them at run time for the plugins that
  list the plet under `pluginlets`, see [plet host API](plet-host.md). The `assets`
  list names files or directories for clients and tools. Clients read what both lists name
  with [`get_asset {package, name}`](ws-protocol.md#list_assets--get_asset--put_asset), and
  nothing else of the package. Unknown package keys are ignored.
- `contracts.produces` and `contracts.consumes` are both optional lists.
  The [contract conventions](../contracts/README.md) define identifiers
  and documentation paths.

## Discovery and diagnostics

On open, the host scans immediate children of `<project>/packages/`.
Project package plugins use the existing project compiler or prebuilt loader
(`"build":"cmake"` or `"prebuilt":true` in **plugin.json**). Global scans
look one level below each `plugins_dir` and register the listed folders through
normal plugin discovery and certification. Build global binaries before use.
Only listed plugin directories participate in an explicit package.

A bare plugin is an implicit single-plugin package. Existing loose project
plugins still use the project's `plugins` and `plugin_dirs` declarations.
A loose plugin supplies its own name, optional version and contracts.
The first provider of a plugin manifest name wins. Project entries precede
global entries, then folder names sort alphabetically with the full path as
a tie-breaker. When a declared package is involved, the later provider gets an
error for the duplicate and its copy is not loaded. Two loose plugins keep the
legacy rule (a project plugin shadows the global one) with only an `info`
message. The same folder reached twice (a project `plugins` ref into a global
root) is one plugin, not a duplicate. Other unique plugins remain eligible.
Closing the project restores global providers.
Reopen the project after changing its package declarations.

The host compares exact contract identifiers across participating packages
and loose plugins. A consumer of `xi.frame/1` with only a `xi.frame/2` producer
gets a warning. An unused producer gets an informational message. Neither
diagnostic blocks loading. These checks describe advertised support and
do not inspect pack contents.

The [list_plugins reply](ws-protocol.md#list_plugins) includes the latest
package report as a top-level `packages` array (declared packages only; loose
plugins are already in `data`). The Plugin Browser shows one line per package.
All of this runs on scan, project open and close; nothing is checked per run. A successful compatibility check does not guarantee a built
or loaded DLL. Check the plugin's `loaded` flag and ordinary build diagnostics.
See [Create a package](../guides/create-a-package.md) for a working example.

## MSVC debug files

The backend compiles source plugins with `/Od /Zi /RTC1` during development
and `/O2 /Zi` for export. It directs compiler symbols to
`<stem>_v<N>.<pid>.compile.pdb` in the build directory with `/Fd` and
removes this intermediate file after a successful link. Separate
backends can compile from the same working directory without competing for
`vc140.pdb`. CMake plugins use their own CMake build tree.

Scripts use `/Z7` to embed symbols in objects. Both PCH creation and reuse
pass the same `/Fd` path (`script.compile.pdb` in the script output directory)
so changing DLL versions preserves the PCH cache. For both scripts and
source plugins, the linker writes `<stem>_v<N>.pdb` beside the matching DLL
with `/DEBUG /PDB`. Use that file for debugging and crash reports.
