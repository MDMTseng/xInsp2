# xi.frame/1

The primary input image key is `frame` (`xi::pack_contract::kFrame`).
Use an `xi/image` blob and read it with `in.image_blob("frame")`.
The [image descriptor](../reference/data-types.md) supplies the pixel
layout. Each operator documents its accepted formats. For example,
`mock_camera` emits RGB and `blob_analysis` requires one-channel `u8`.
Convert to grayscale before calling the detector and retain the key `frame`.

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
