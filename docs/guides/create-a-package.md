# Create a package

1. Copy [example_pkg](../../toolbox/_packages/example_pkg) into
   `<project>/packages/example_pkg/`. Keep `package.json` directly in that folder.
2. Replace `probe/` with your [plugin](write-a-plugin.md) folders and list
   their relative paths in `plugins`. For a prebuilt plugin, set
   `"prebuilt":true` and put the DLL named by `dll` beside `plugin.json`
   or in its `build/` subdirectory.
3. Set the name, version and supported host ABI. Declare the contracts the
   package supplies and needs. Include any new contract docs in `contracts/`.
   List optional pluginlets and sample assets under `plets` and `assets`.
4. Run `python tools/xi_plugin_lint.py <project>/packages/example_pkg --strict`
   from the repository root. Fix any reported paths, manifests or missing docs.
5. Open the project and check **Plugin Browser** for the package version and
   errors. The Output log shows contract warnings. To share a built package
   globally, place its folder directly inside a global plugin root and rescan.

See the [package reference](../reference/packages.md) for discovery order and
ABI range syntax.
