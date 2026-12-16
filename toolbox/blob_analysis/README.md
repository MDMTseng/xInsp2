# blob_analysis

Threshold + connected-component analysis. Given a single-channel u8 image it
returns each blob's area, centroid, bounding box and contour.

The data plane is the `xi.pack@1` pack door (`XI_PLUGIN_PACK_DOOR`): the plugin
reads a sealed input pack through `PackIn` and writes its result into a
`PackOut`. It follows the **plugin data contract**
([docs/new_gen/02-plugin-data-contract.md](../../docs/new_gen/02-plugin-data-contract.md))
in its pack form: keys named once, fail-loud required inputs reported as a
normal sealed pack carrying `$fault`
([docs/new_gen/15-pack-fault-semantics.md](../../docs/new_gen/15-pack-fault-semantics.md)).

Schema v3 keeps [the frame contract](../../docs/contracts/frame.md).
Update the old input key to `frame` and convert RGB to grayscale first.
Version 3 removes the `binary` output. Scripts should read `blob_count`,
`threshold_used` and `blobs`. The mask is a display preview and JPEG
compression can change its pixel values.

## Mask preview

Load `expose` and `imgcodec` in the project. Open the detector panel or
subscribe to `ui/<instance>` on expose. Live-view sends the threshold mask
as the `img` JPEG preview with [projection fields](../../docs/contracts/frame.md)
and the matching `blobs` array in one XEX1-v3 frame. The panel draws
contours in original coordinates. Identical views are deduplicated.

The same frame carries [xi.overlay/1](../../docs/contracts/overlay.md)
entries from the [overlay pluginlet](../pluginlets/overlay/README.md).
Each blob is one object whose id is its index in `blobs`. It has a
`bbox` rect with `st:"ok"`, `v` values `area`, `cx` and `cy`, a label
`#i A=area`, and an informational `centroid` cross. Both draw on the
`img` target in original pixels on the `blobs` layer. `meta.settings`
records the threshold, area limits and invert flag that produced them.
The HMI image card draws this overlay. The overlay is built only inside
live-view's subscribed path and never reaches the product pack.

Detection always needs the mask. It thresholds directly into a pool blob.
Only a subscriber triggers hashing and encoding. The codec request adopts
the same handle for an unscaled full frame. Cropping or resizing creates
a packed raster. Preview delivery is best effort and concurrent inspections
can skip a busy preview. Missing UI providers do not affect the result.

## Keys — one source of truth

Every pack key this plugin reads or writes is declared **once** in
[`../../contract/plugins/blob_analysis.decl.json`](../../contract/plugins/blob_analysis.decl.json),
from which `contract/codegen/gen_contract.py` generates
`contract/codegen/generated/plugins/blob_analysis_keys.gen.h` (the
`xi::blob::keys::` constants, plus `xi::blob::kSchemaVersion`). The plugin's
reader and writer compile from those constants, so a key rename can't drift.
(The table below is generated from the decl too — see `blob_analysis_keys.md`.)

| Direction | Key | Type | Notes |
|-----------|-----|------|-------|
| input  | `frame`      | `xi/image` blob, 1-channel `u8` | **required** |
| input  | `threshold` | i64  | optional; falls back to the instance def (default 128) |
| input  | `min_area`  | i64  | optional; falls back to the instance def (default 10) |
| input  | `max_area`  | i64  | optional; falls back to the instance def (default 999999) |
| input  | `invert`    | bool | optional; falls back to the instance def (default false) |
| output | `blob_count`     | i64   | |
| output | `threshold_used` | i64   | |
| output | `blobs`          | nested canonical msgpack | array of maps: `area`, `cx`, `cy`, `min_x`, `min_y`, `max_x`, `max_y`, `contour_points`, `contour` (`[{x,y},...]`) |

A per-frame parameter rides **in the pack**; the instance def (`set_def` /
`instances/<name>/instance.json` `config`: `threshold`, `min_area`, `max_area`,
`invert`) is only the fallback used when the pack doesn't carry the key
(`in.i64_or(key, def)`).

## Using it from a script

Build the input with `xi::ScriptPackBuilder`, call the instance through
`xi::use(name).process(pack)`, and read the result pack. Use the key names from
`blob_analysis_keys.gen.h` (the strings below match it):

```cpp
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>   // xi::ok / xi::ng

XI_INSPECT_ENTRY(t, frame) {
    // ... a single-channel u8 image: w, h, pixels ...
    xi::ScriptPackBuilder b;
    b.add_image_blob("frame", w, h, 1, "u8", pixels, (int64_t)w * h);
    b.add_i64("threshold", 90);    // per-pack: wins over the instance def
    b.add_i64("min_area", 25);

    xi::ScriptPack out = xi::use("det0").process(b.seal());

    // Fail-loud: a missing/mis-typed `frame`, or a det0 that is missing or crashed, comes
    // back as a NORMAL sealed pack carrying $fault — check it before reading results.
    // The count is required: a missing one is not 0.
    const auto count = out.get_i64("blob_count");
    if (out.is_fault() || !count) {
        xi::ng(1, std::string(out.fault_reason().value_or("no blob_count")).c_str());
        return;
    }
    const long long n = *count;
    // out.get_mp("blobs") is the nested per-blob array — walk it with
    // xi::mp::Reader (see example/inspect.cpp for the ~30-line walk).
    xi::ok(1, ("blobs=" + std::to_string(n)).c_str());
}
```

## Failure shape

A contract failure is a normal sealed pack (`PackOut::fault`) carrying:

| key | value |
|-----|-------|
| `$fault`        | reason code |
| `$fault_key`    | offending key (`frame` / `binary`) |
| `$fault_detail` | human-readable detail |

Codes the door emits: `missing_input` (no `xi/image` `frame`), `wrong_type`
(`frame` not single-channel `u8`), `no_blob_plane` (host lacks the `xi.pack@4`
blob plane, so the internal `binary` mask cannot be minted). Unknown extra input keys are ignored.

## Exchange commands

| command | payload | effect |
|---------|---------|--------|
| `set_threshold` / `set_min_area` / `set_max_area` | `value` (number) | set the def fallback |
| `set_invert` | `value` (bool) | set the def fallback |
| anything else | — | returns the current def |

Every command replies with the current def JSON; a `set_*` with a missing or
mis-typed `value` returns a `missing_input` / `wrong_type` fault JSON.

## Tests

There is no plugin-local test exe any more (the Record-era
`test_blob_analysis.cpp` was deleted at v12). The pack door is covered by
`toolbox/tests/pack_pilot_test.cpp` and `toolbox/tests/use_pack_door_test.cpp`
(`ctest -C Release -R "pack_pilot_test|use_pack_door_test"` from the toolbox
build dir), and end to end by `example/` (`python tools/run_qa.py
example_blob_analysis`), `qa/qa_pack_pilot/`, `qa/qa_use_pack_door/` and
`qa/qa_pack_param_modulation/`.
