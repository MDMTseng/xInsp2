# Create a package

1. Copy [example_pkg](../../toolbox/_packages/example_pkg) into
   `<project>/packages/example_pkg/`. Keep `package.json` directly in that folder.
2. Replace `probe/` with your [plugin](write-a-plugin.md) folders and list
   their relative paths in `plugins`. For a prebuilt plugin, set
   `"prebuilt":true` and put the DLL named by `dll` beside `plugin.json`
   or in its `build/` subdirectory.
3. Set the name, version and supported host ABI. Declare the contracts the
   package supplies and needs. Include any new contract docs in `contracts/`.
   List sample assets under `assets`.
4. Run `python tools/xi_plugin_lint.py <project>/packages/example_pkg --strict`
   from the repository root. Fix any reported paths, manifests or missing docs.
5. Open the project and check **Plugin Browser** for the package version and
   errors. The Output log shows contract warnings. To share a built package
   globally, place its folder directly inside a global plugin root and rescan.

## Bring your own settings UI

A package can carry a plet: a UI that clients load from the package, without a new build
of VS Code's extension or the HMI. `plets/min_size` in the example is one.

1. Copy `plets/min_size/`, rename it, and set `name` and `version` in its
   `pluginlet.json`. List the folder under `plets` in `package.json`.
2. List the plet's name under `pluginlets` in the `plugin.json` of each plugin that
   uses it. Leave `has_ui` false: a plugin with its own HTML page shows that instead.
3. Write `mount(el, ctx)` in `ui/`. It reads and writes the instance's settings through
   `ctx.client`. Take colours from the `--xi-*` variables so that it fits light, dark
   and high contrast. See the [plet host API](../reference/plet-host.md).
4. Build the file that clients load, and commit it. This needs `npm install` in
   `ui-components/` once:

   ```bash
   node ui-components/scripts/build-plet.mjs <project>/packages/example_pkg/plets/min_size
   ```

5. Run the lint of step 4 above. It also checks the plet: manifest, paths, that the
   artifact exists, exports `mount` and imports nothing.
6. Open the instance from the **Instances** view. After a change, build again, then
   close and open the page. If the plet cannot be used, the page says why and shows
   the automatic settings panel. A warning about two packages with the same plet is in
   the xInsp2 output log.

If numbers, switches and lists are enough, you need no plet of your own: use
[`controls`](../../toolbox/pluginlets/controls/README.md).

See the [package reference](../reference/packages.md) for discovery order and
ABI range syntax.
