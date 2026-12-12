# xi.frame/1

The primary input image key is `frame` (`xi::pack_contract::kFrame`).
Use an `xi/image` blob and read it with `in.image_blob("frame")`.
The [image descriptor](../reference/data-types.md) supplies the pixel
layout. Each operator documents its accepted formats. For example,
`mock_camera` emits RGB and `blob_analysis` requires one-channel `u8`.
Convert to grayscale before calling the detector and retain the key `frame`.

## UI projection

These fields specify the planned live-view projection. Today's viewer
does not guarantee them. Keep them with the projected image in the same
UI frame so an [overlay](overlay.md) can use full-resolution coordinates.

| Field | Meaning |
|---|---|
| `w`, `h` | Original image width and height before projection |
| `crop` | `{x,y,w,h}` in original pixels, top-left offset and extent before resizing |
| `scale` | Positive uniform resize factor from crop pixels to delivered pixels, including downsampling |

A full-size view uses crop `(0,0,w,h)` and scale 1. For a crop at
`(100,50)` with extent `800 x 600` and scale 0.5 the delivered raster is
`400 x 300`. Subtract the crop offset before scaling. For pixel-centre
coordinates use `(x - crop.x + 0.5) * scale - 0.5` and likewise for y.
