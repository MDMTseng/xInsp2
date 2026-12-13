# Toolbox plugin conventions v1

Use these rules for new plugins and migrations. The lint validates
`plugin.json` offline against the [SDK plugin schema](../../sdk/plugin.schema.json).

For distribution with other plugins, pluginlets or assets, see the
[package format](../reference/packages.md).

## Declare the interface

```json
{
  "name": "measure",
  "description": "Measure the part in a monochrome frame",
  "dll": "xi-measure.dll",
  "factory": "xi_plugin_create",
  "has_ui": false,
  "manifest": {
    "inputs": [{"key":"frame","type":"image"}],
    "outputs": [{"key":"diameter","type":"double"},{"key":"report","type":"mp"}]
  },
  "contracts": {
    "produces": ["xi.report/1","xi.fault/1"],
    "consumes": ["xi.frame/1"]
  }
}
```

Include all five identity and UI fields shown above. `has_ui` must be
boolean. Use `manifest.inputs` and `manifest.outputs` arrays of fixed
pack entries, with non-empty `key` and `type` strings. Optional metadata
such as `required:false` or `doc` can clarify conditional entries. List
known fields across commands, replies and emissions. Use `[]` where
there are no fixed keys (for example, cache accepts arbitrary packs).
Keep capability signatures and configuration in their own sections.
Omit `json_fallback`. The optional top-level `contracts` declaration
advertises supported shapes independently of the key list. When present,
include both `produces` and `consumes` as arrays of versioned contract IDs.
See the [pack contract catalogue](../contracts/README.md).

## Process a frame

1. Read the primary image from `frame` with `in.image_blob("frame")`.
   Validate channels and dtype. The blob_analysis schema v2 rename from
   `gray` requires callers to update the key even for monochrome images.
2. Report contract errors with `out.fault(xi::contract::kMissingInput, "frame")`
   or `xi::contract::kWrongType` as appropriate and return immediately.
   See [fault semantics](../contracts/fault.md).
3. Return measured values and [report](../contracts/report.md) only in
   product results. Send debug images and [overlays](../contracts/overlay.md)
   on the UI pack path with the matching frame. Never paint product images.
   Source packs can naturally contain images. The [blob_analysis](../../toolbox/blob_analysis/README.md)
   v3 detector sends its threshold mask through live-view.
4. Before sealing a pack for `push`, stamp `$seq` with `xi::run_id()`
   and preserve [origin](../contracts/origin.md). Sinks must check both
   `$origin` and `$fault` before acting. Skip or segregate non-live
   output and route faults as failures, never successful production.
   Use `builder.inherit_origin(t.pack())` for each rebuilt pack. Check the
   [cache exception](../contracts/origin.md#s2-implementation) before recording.

## Declare trial support

In the root of the controls `$schema`, declare `"trial":"rerun"` for
safe stateless re-evaluation or `"trial":"next_frame"` for stateful
operators that need fresh input. This is a planned UI convention.
For rerun, exchange `{command:"trial",def,trial_seq}` with a draft,
evaluate only the matching cached frame, and emit a UI-only pack with
`$origin:"trial"` and its original `$seq`. Keep the live definition
unchanged until Apply. See the [pluginlet model](../new_gen/37-pluginlet-model.md).

## Check a plugin

Run `python tools/xi_plugin_lint.py toolbox` or pass a single plugin
directory. Warnings include file and line. Use `--strict` to fail on
warnings. The scan flags legacy pack APIs, preview encoding in
`get_preview` and interval polling in UI code. Check behaviour and
declarations together during review.
