# Plet host API (`xi.plet-host/1`)

> **Scope:** what a plet's UI gets from the page that mounts it, how it is built and
> shipped, and which version a client picks. Current version: **1.0.0**
> (`PLET_HOST_VERSION` in
> [`ui-components/src/plet-host.mjs`](../../ui-components/src/plet-host.mjs)).

A plugin lists plets by name in `plugin.json`: `"pluginlets": ["min_size"]`. A client
that shows the instance mounts their UI. The UI is a file that a
[package](packages.md) brings; a client needs no rebuild for it. This is a contract of
the clients only: the backend passes `pluginlets` and the packages' `plets` through, serves
the files, and knows nothing else about it.

## The module

`ui.artifact` is one self-contained ES module:

```js
export async function mount(el, ctx) {
  const def = await ctx.client.getInstanceDef(ctx.instance);
  // draw into el
  return { refresh() {}, destroy() {} };   // both optional; return null to decline
}
```

- `el` is an empty element of the page, for this plet alone. Use a shadow root to keep
  your CSS and the page's apart.
- Import nothing at run time. `import` of a package name or a second file fails.
- Throwing from `mount` is a failed load (below). After `mount` returned, errors are
  yours to handle.
- `refresh()` is called when the stored settings may differ from what is shown, for
  example after a refused write. `destroy()` is called before the element goes away.

| `ctx` | |
|---|---|
| `hostApi` | Version of this API that the client has, e.g. `"1.0.0"`. |
| `instance` | Name of the instance the page was opened for. |
| `client.getInstanceDef(name)` | Promise of its settings ([`get_instance_def`](ws-protocol.md)). |
| `client.setInstanceDef(name, def)` | Change settings ([`set_instance_def`](ws-protocol.md)). Send every setting, without the `$` keys. Rejects when the backend refuses; the client tells the user, so catch it and wait for `refresh()`. |
| `client.exchangeInstance(name, cmd)` | Send the plugin a command; promise of its reply as an object. |

Pass `ctx.instance` as `name`. A client may refuse any other.

**Theme.** Colours and font are CSS custom properties on the page, also inside a shadow
root: `--xi-fg`, `--xi-bg`, `--xi-border`, `--xi-accent`, `--xi-muted`, `--xi-ok`,
`--xi-ng`, `--xi-warn`, `--xi-font`. Always give a fallback: `var(--xi-accent, #3b82f6)`.

**Custom elements.** Names are global to the page. `build-plet.mjs` makes your
definitions skip a name that exists, so the page's element stays. Give your own elements
a name with your own prefix. The `xi-*` elements are not part of this API.

Not in 1.0: live frames and the touch keypad. The `live-view` and `overlay` plets need a
frame from their host, so they decline here; the HMI image card and plugin pages mount
them directly.

## Manifest

The keys of `pluginlet.json` that clients read
([schema](../../sdk/pluginlet.schema.json)):

```json
{
  "name": "min_size",
  "version": "1.0.0",
  "pletApi": "^1.0",
  "ui": { "artifact": "dist/min_size.mjs" },
  "build": { "ui": { "entry": "ui/min_size.mjs", "widgets": [] } }
}
```

`pletApi` is the range of this API that the UI runs on: one or more of `^1.2`, `~1.2`,
`>=1.1`, `<2`, `1.2` (any 1.2.x), separated by spaces, which must all hold. A new
minor version only adds; a new major version may break. `build.ui` is for the build:

```bash
node ui-components/scripts/build-plet.mjs <plet folder>
```

It bundles `entry` and `widgets` (Svelte is compiled) into `ui.artifact` and fails when
the result is not self-contained. `halves.ui.symbol` names the mount function when it is
not `mount`. Any other tool that writes such a module works too. Commit the artifact: a
package is used without a build.

The plets under `toolbox/pluginlets/` have both forms. Clients bundle their source;
`npm run build:plets` in `ui-components/` makes the artifacts. A `controls` artifact has
its own widget registry: what the page registered with `registerWidget()` is not in it.

## What a client loads

For each name in `pluginlets`:

1. The plets of that name in the loaded packages whose `pletApi` this client satisfies,
   highest version first. When more than one package brings it, the others are named in
   the log. Equal versions: the first package.
2. The bundled plet (`controls`, `overlay`, `live-view`).

The first that loads and mounts is used. Everything that was tried before it, or could
not be used, is said above the plet: "min_size 2.0.0 (package next_gen): needs host API
^2.0, this client has 1.0.0." When none is left only that text is shown, and the other
plets still mount. When no plet mounted at all, the page shows the automatic settings
panel below the reason. A plet of a package with an error is not used.

`mountPluginlets` does steps 1 and 2, `mountInstancePanel` adds the automatic panel.

## Where clients get the files

A client gives `mountPluginlets` a **plet source**
([`plet-source.mjs`](../../ui-components/src/plet-source.mjs)): `list()` and `url(entry)`.

`backendPletSource(client, packages)` is the one that every client uses. It reads the folders in the
`plets` of `list_plugins`' `packages`, each `pluginlet.json` and the artifact through the backend
with [`get_asset {package, name}`](ws-protocol.md#list_assets--get_asset--put_asset), so it makes no
difference on which machine the backend is. It first asks for the hash of an artifact and fetches
the content only when the client does not have it.

| Client | Where the artifact is kept |
|---|---|
| HMI (the [`settings` card](hmi-cards.md#instance-settings)) | An object URL per hash, as long as the page is open |
| VS Code (an instance whose plugin has pluginlets and no page of its own) | `<sha256>.mjs` in the extension's storage, checked when it is written, deleted after 30 days without use |

**Updates.** An open page looks again whenever the backend sends an `instances` message (a client
connected, or the project was opened again) and, in VS Code, when the page is opened again from the
list. When the plugin, its `pluginlets`, a plet's manifest or the hash of its artifact is another
one, the page is drawn again; otherwise it stays untouched. A new file in a folder that
`package.json` lists already is found this way. A change of `package.json` itself needs the project
opened again or a `rescan_plugins`.

**Not available.** A file that is gone, a package with an error or a broken connection is a plet that
could not be used: its reason is shown and the next in the list above is tried.

In VS Code the webview imports the file by its webview URI. The page's Content Security
Policy allows that with `script-src ${webview.cspSource}`, and `localResourceRoots` names
the folder where the extension keeps the artifacts. Importing a `blob:` URL was tested too: this policy refuses it, and
it would need `blob:` in `script-src`.
