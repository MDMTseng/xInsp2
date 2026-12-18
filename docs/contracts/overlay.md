# xi.overlay/1

The vocabulary of the [overlay pluginlet](../../toolbox/pluginlets/overlay/README.md).
Its native builder (`xi::pluginlet::Overlay`) writes these entries and its
renderer (`<xi-overlay-layer>`) draws them. The host plugin puts
the projection and its target image in **one UI pack** on `ui/<instance>`
with the same `$seq`. Never put overlay geometry in the product report
or burn it into image pixels. A readout can carry a copy of `report`.
Independent latest-frame channels could mix results from different runs.

Use the prefix `plet/xi.overlay/` with three entries. `$v` is integer 1,
`meta` and `draw` are nested canonical MessagePack. A decoded example
omitting the sibling `frame` blob follows.

```json
{
  "$channel":"ui/blob0", "$seq":42,
  "plet/xi.overlay/$v":1,
  "plet/xi.overlay/meta":{
    "src":{"plugin":"blob_analysis","instance":"blob0"},
    "settings":{"threshold":128}, "units":{"area":"px2"}, "status":"ok",
    "layers":[{"id":"results","label":"Results"}],
    "roles":{"bbox":{"label":"Bounds"}}
  },
  "plet/xi.overlay/draw":[
    {"target":"frame","w":640,"h":480,"prims":[
      {"k":"rect","id":"7","role":"bbox","layer":"results","st":"ok",
       "x":10,"y":20,"w":8,"h":6,"v":{"area":48},"label":"#7"}
    ]}
  ]
}
```

## Coordinates and grouping

Each `draw` group names a sibling image `target`, its original `w,h`,
an array `prims` and optional `space`. Subpixel coordinates refer to
the full-resolution target. Integer positions are pixel centres.
Apply the [frame projection](frame.md) only when displaying the image.

For a derived target specify `space:{id,parent,to_parent:[a,b,c,d,e,f]}`.
The six numbers form a row-major 2 by 3 affine map. Parent coordinates
are `x' = a*x + b*y + c` and `y' = d*x + e*y + f`. Compose parent
maps to the camera original (root). For example, a crop starting at
`(80,20)` has `{"id":"roi","parent":"cam0","to_parent":[1,0,80,0,1,20]}`.
Ignore this transform on the target itself. Without a known mapping,
draw only on that target.

For a [pose-following ROI](pose.md), the settings group can carry template
geometry with `space.to_parent` equal to the pose's `to_cur`. Put the
corrected result in current image coordinates in a separate group.

## Objects

Every primitive has `k` (kind), `id` (object), `role` (open semantic
class such as `edge`, `fit`, `roi`, `centroid`, `outlier` or `dimension`)
and `layer` (a declared layer id). Use one id for a contour, box and
centroid that share a table row and selection. Optional fields are

* `st` for `ok`, `ng` or `na` styling. Omission is informational.
* `v` for named numeric or string values, and `label` for display text.
* `style` for suggestions `stroke`, `fill`, `width`, `dash`, `alpha`.
  Colours are `#rrggbb` or tokens `ok`, `ng`, `warn`, `neutral`,
  `accent`, `accent-2` through `accent-8`. Stroke widths and marker
  sizes use screen pixels.

| Kind | Geometry (question mark means optional) |
|---|---|
| `point`, `points` | `x,y` or flat `pts:[x,y,...]`, `mk?` (dot, cross, x, ring), `r?` marker radius in screen pixels (default 5 for `point`, 3 for `points`) |
| `line` | `x0,y0,x1,y1,arrow?` |
| `polyline` | Flat `pts`, `closed` |
| `rect` | Top-left `x,y,w,h` |
| `rrect` | `cx,cy,w,h,a` with angle in radians from +x toward +y |
| `circle`, `arc` | `cx,cy,r`, plus `a0,a1` for arcs |
| `text` | `x,y,text,anchor?` |
| `mask` | `ref` naming a sibling raster blob, `x?,y?,cmap?,alpha?` |

Custom kinds use a registered draw hook. Skip and count unsupported
kinds. Result primitives are read-only. Interactive edit handles come
from current definition geometry, separate from the measured result.

## Metadata and limits

`meta` carries `src:{plugin,instance}`, a flat `settings` snapshot from
the run, `units` by value key, overall `status`, an optional one-line
`reason` (see below), `layers` in drawing
order (`id,label,debug?`), and `roles` by role id (`label,style?`).
When dropping data include `trunc:{prims,points}` counts.

The native builder enforces 4096 primitives and 100000 points. It
simplifies a polyline at 0.5 px (Douglas-Peucker) before dropping it,
rounds coordinates to 0.01 px and drops non-finite geometry. It clips
`id` to 32 UTF-8 bytes and `label` and `text` to 64 each at character
boundaries. Dropped primitives and points are counted in `meta.trunc`.

## Base plugins (first batch)

Status: draft for CT review.

Base plugins draw results only as `xi.overlay/1` shapes. They do not
output a `result` image with shapes painted on it. Build the shapes
only when someone is watching, as the builder's demand gate does.

Any `meta.status` may carry `meta.reason`, one line of text that the
viewer shows. A run that could not compute (a [fault](fault.md): input
missing, pose missing, camera timeout) sends no shapes, sets
`meta.status` to `na` and gives the reason. A fault is never `ng`.
`ng` is only for a reject the plugin computed. The reason is at most
160 UTF-8 bytes, without control characters. The native builder and the
viewer both enforce this. With the native builder, call
`status(St::na, why)` and send the overlay alone with
`LiveView::publish_overlay_values`. Such a frame has no image. The HMI
image card and the live-view widget then show no earlier pixels, and
the overlay layer shows the line.

## Transport and current gaps

Both `LiveView::Input::extras` and [ui_egress](../../toolbox/ui_egress/README.md)
send the overlay and its sibling values in one XEX1-v3 frame. Use
`target:"img"` for the default preview, or the actual wire image name for
a keyed preview. Egress forwards nested MessagePack bytes unchanged on
every flush, even when reusing a JPEG. A frame without an image carries
no implied association with previous pixels. Egress imposes no additional
size cap. The producer reports truncation in `meta.trunc`.

The V0 renderer has these gaps:

* It skips and counts `mask`, like an unknown kind.
* It ignores `space` and draws a group only on its own target.
* It only lists and toggles a layer marked `debug`, which is hidden by
  default. The builder has no debug-layer demand gate yet.
