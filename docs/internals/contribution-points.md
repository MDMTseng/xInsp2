# Contribution points

A contribution point names a place where a plugin can add UI. The plugin
declares content in [`plugin.json`](../reference/c-abi.md#71-contribution-points-and-capability-declarations).
A [pluginlet](../new_gen/37-pluginlet-model.md) can supply reusable behavior
through its host plugin. The backend passes the declarations to clients.

Only the instance settings panel opens plugin-authored HTML. It uses the
existing webview and instance exchange bridge. Shared surfaces select a
built-in renderer by name and pass it parameters. Bundle new renderers into
`ui-components` at build time. Never load renderer modules from plugin
folders at runtime. The settings page of one instance is different: it can
load the [plets](../reference/plet-host.md) a package brings.

The [three-way rule](../new_gen/31-ui-egress-and-plugin-ui.md#the-three-way-rule)
still applies. Return product data in the process result pack, push live
display data explicitly through `xi.ui.egress`, and pull initial panel state
through `exchange`. A declaration creates no data flow or per-run work.

## Rollout

1. Phase 1 mounts instance panels. The extension lists other declarations
   in the xInsp2 output channel for debugging.
2. Phase 2 shipped. The standalone HMI discovers cards for project instances
   and subscribes visible value, image and table views through expose.
   See the [card reference](../reference/hmi-cards.md) for source bindings,
   layout selection, projection and origin handling.
3. Phase 3 will add workbench overlay layers.
4. Assistants and tools will follow later.
