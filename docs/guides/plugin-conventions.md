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
   Use `builder.inherit_origin(t.pack())` for each rebuilt pack.

## ROI that follows a locator

1. Run [blob_pose](../../toolbox/blob_pose/README.md) on the template
   image, then exchange `{"command":"teach","ref":"image0"}`. Save the
   resulting definition with the project.
2. Set [roi_measure](../../toolbox/roi_measure/README.md) to
   `{"roi":{"target":"cam2","shape":"rect","x":40,"y":37,"w":6,"h":6,"follow":"part"}}`.
   Keep the ROI in template coordinates. Use `follow:null` for a fixed ROI.
3. For each frame, check the locator output for faults and pass the five
   [pose entries](../contracts/pose.md) alongside the current image.
   In multi-image packs select the same key in both definitions. A pose
   for `frame` cannot correct an ROI on `cam2`. The
   [example script](../../toolbox/roi_measure/example/inspect.cpp) shows the join.

### Edit the ROI on the image

Open the tracked instance in VS Code and run a frame with expose enabled.
Check **Following part**. Drag the centre to move the ROI or a corner to
resize it. The round handle rotates an oriented rectangle or sets the
radius of a circle. Drag polygon vertices individually. Arrow keys nudge
the focused handle by one current-image pixel. Release to commit the edit.
Use the numeric fields for precise template coordinates, including angles
in radians. Save the project to retain changes across sessions.

The measured result stays read-only. Check the
[editing rules](../contracts/pose.md#editing-a-followed-roi) before
editing a frame marked **Not following: no pose**.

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
`get_preview` and interval polling in UI code. A top-level key outside the
schema is reported too; prefix notes with `_`. Use `tools/native_dll_lint.py` to find
[native DLL conflicts](write-a-plugin.md#shared-native-dlls) between plugins. Check behaviour and
declarations together during review.
