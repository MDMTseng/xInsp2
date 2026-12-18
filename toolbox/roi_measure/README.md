# roi_measure

Measure a single-channel u8 image selected by `roi.target`.
The definition uses the [xi.pose/1 ROI schema](../../docs/contracts/pose.md#roi-definition).
For example

```json
{"roi":{"target":"cam2","shape":"rect","x":40,"y":37,"w":6,"h":6,"follow":"part"}}
```

Supply `cam2` and the `pose/part/` entries from the same run. Set
`follow` to null for a fixed ROI. Missing or invalid poses, target
mismatches, shapes outside the image and shapes containing no pixel
centres fault. The plugin never clips the ROI. It samples original
pixels without resampling and emits `mean`, `min`, `max` as f64 in
intensity units (0–255), both directly and in
[report.data](../../docs/contracts/report.md).

Subscribe through expose to `ui/<instance>` for the selected image
as `img` and [overlay](../../docs/contracts/overlay.md) in one UI frame.
The results layer outlines the sampled region. The debug settings layer
holds the original geometry and its map to `img`. The V0 renderer ignores
that map. Metadata records the input key, follow name and ROI JSON string.
Affine ellipses use a 128-segment display outline and exact disk membership
for measurement.

## Edit an instance

Open a configured instance in VS Code to edit its
[geometry leaf](../pluginlets/controls/README.md). The editor draws a
separate outline using the template map in the same preview. See
[Edit the ROI on the image](../../docs/guides/plugin-conventions.md#edit-the-roi-on-the-image).
A successful measurement publishes the image with the ROI outline. A
fault publishes no image and no shapes. It sends status `na` and one line
saying why, and the viewer shows that line instead of the last good frame.
Use the numeric fields to repair an out-of-bounds ROI.

## Run the example

Build the backend and toolbox in Release. From the repository root run
`python tools/run_qa.py example_roi_measure`. The
[script](example/inspect.cpp) uses folder_source and [blob_pose](../blob_pose/README.md)
to teach on image 0 and measure an off-centre patch after translation
and rotations of +45° and −60°. The tracked mean stays at 220 while
the fixed mean drops to 0. Image 3 checks the blank-frame fault.
Run `python toolbox/roi_measure/example/generate.py` to regenerate the PNGs.
