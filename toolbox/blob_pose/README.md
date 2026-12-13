# blob_pose

Locate the largest 4-connected component of pixels strictly above
`threshold` in a single-channel u8 image. Equal areas favour the first
component in raster order. Defaults are

```json
{"target":"frame","pose":"part","threshold":128}
```

Use an integer threshold from 0 to 255. Process one template image with
the stream paused. The first successful detection returns a `not_taught`
fault and retains the centroid and angle for teaching. Exchange
`{"command":"teach","ref":"image0"}` and check `ok`. The optional ID
defaults to the instance name. The command records the latest completed
observation in the instance definition. Save that definition to reuse it
after reload. For example, the [demo](../roi_measure/example) teaches

```json
{"target":"cam2","pose":"part","threshold":100,
 "reference":{"ref":"image0","x":30,"y":40,"angle":0}}
```

The next process call emits [xi.pose/1](../../docs/contracts/pose.md)
under `pose/part/`. Each local frame translates to the binary centroid
and rotates by the principal angle in radians. The rigid map is
`current * inverse(reference)`. Score is 1 for every success.
Missing or mistyped images and empty masks (`no_blob`) fault and clear
the teach candidate. A failed teach leaves the saved reference intact.

Second moments identify an axis modulo 180°. The plugin chooses the
rotation nearest the taught angle. Use elongated parts and rotations
below 90° in magnitude. An isotropic blob has no reliable orientation
and uses zero when the two moments are exactly equal and covariance is zero.
