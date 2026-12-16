# xi.frame/1

The primary input image key is `frame` (`xi::pack_contract::kFrame`).
Use an `xi/image` blob and read it with `in.image_blob("frame")`.
The [image descriptor](../reference/data-types.md) supplies the pixel
layout. Each operator documents its accepted formats. For example,
`mock_camera` emits RGB and `blob_analysis` requires one-channel `u8`.
Convert to grayscale before calling the detector and retain the key `frame`.

## `acq`: the settings really used

A source may add an optional top-level map `acq` with the settings this image was really
taken with: what the device reported, not what was asked for. The source defines the
content. The core neither reads nor checks it, and a consumer must accept that the map or
any key is missing. This holds for every image source: a camera, a replay, a file reader.

These keys are a convention, so that tools and people recognise them. Use them when they
fit, add your own, and nest a map for a device group.

| Key | Meaning |
|---|---|
| `exposure_us` | Exposure time in microseconds |
| `gain` | Gain as the device reports it |
| `width`, `height`, `offset_x`, `offset_y` | Sensor region in pixels |
| `pixel_format` | The device's format name |
| `light` | Lighting channel, or a map of it |
| `device_ts_us` | Device timestamp in microseconds |
| `temperature_c` | Sensor temperature |

[`xi_frame.hpp`](../../backend/include/xi/xi_frame.hpp) writes and reads it, in a plugin
and in a script:

```cpp
xi::frame::write_acq(out, [&](xi::mp::MapBuilder& a) { a.add("exposure_us", 1200.0).add("gain", 2.0); });
if (auto a = xi::frame::read_acq(in))
    if (auto us = a->f64("exposure_us")) use(*us);   // nullopt: the source did not say
```

`mock_camera` writes the gain, size and rate of each frame. `record_replay` restores the
saved entry unchanged. `folder_source` copies the `acq` object of a
[testset item](testset.md). Changing a setting is a config change of the source instance,
not a write to `acq`.

## UI projection

Live-view 0.2 sends an XEX1-v3 frame on `ui/<instance>`. Its `img` blob
uses the JPEG preview arm. The following sibling entries in the same
frame describe the projection for [overlays](overlay.md). The preview's
own width and height describe the delivered raster. Other producers,
including [ui_egress](../../toolbox/ui_egress/README.md), may omit projection
fields. With no projection metadata, display the full delivered raster.
Egress converts only the optional `image` blob into a preview, preserving
all siblings in the same frame. Its default wire name is `img`.

| Field | Meaning |
|---|---|
| `w`, `h` | Original image width and height before projection |
| `crop` | `{x,y,w,h}` in original pixels, top-left offset and extent before resizing |
| `scale` | Positive uniform resize factor from crop pixels to delivered pixels, including downsampling |

Live-view intersects the viewport with the source bounds. An empty
intersection produces no frame. The long edge sets the uniform scale.
Raster dimensions round down to whole pixels with a minimum of one.

A full-size view uses crop `(0,0,w,h)` and scale 1. For a crop at
`(100,50)` with extent `800 x 600` and scale 0.5 the delivered raster is
`400 x 300`. Subtract the crop offset before scaling. For pixel-centre
coordinates use `(x - crop.x + 0.5) * scale - 0.5` and likewise for y.
