# xi.pose/1

A locator maps the image at teach time (the template) to the current
image. Each pose occupies five separate pack entries under
`pose/<name>/`. Use a nonempty, case-sensitive name without slash or
NUL. For example, `pose/part/to_cur` and `pose/fixture/to_cur` can
coexist. Consumers bind the name, independent of the locator instance.

| Suffix | Type | Meaning |
|---|---|---|
| `to_cur` | mp array of six f64 | Finite, invertible affine map from template to current pixels |
| `target` | string | Exact nonempty image key, e.g. `frame` or `cam2` |
| `ref` | string | Nonempty template identifier assigned by the producer |
| `score` | f64 | Finite quality value, scale defined by producer |
| `ok` | bool | True on success |

The array `[a,b,c,d,e,f]` is row-major, with the same convention as
[overlay space.to_parent](overlay.md#coordinates-and-grouping).
Integer coordinates are pixel centres. From template point `(x,y)`,
the current point is `(a*x+b*y+c, d*x+e*y+f)`. X increases rightward
and Y downward. Rigid motion is common, but similarity, shear and other
nonsingular affine transforms are legal.

On failed location return a [fault](fault.md) and omit the pose.
Never substitute identity or the last good pose. A fault invalidates
the whole pack. Reject missing or malformed fields and false `ok`.
When joining outputs, propagate failure before copying any entries.
Pair each pose with the image from the same run and verify that
`target` matches exactly. Re-teaching with a different template may
require new ROIs, even if the image key is unchanged.

## ROI definition

Store geometry in template pixels in the tool definition. For example

```json
{"target":"cam2","shape":"rect","x":40,"y":37,"w":6,"h":6,"follow":"part"}
```

Use `follow:null` or omit it for fixed image coordinates. Otherwise
use a pose name such as `part`. Require the bound pose on every run.

| Shape | Fields | After transformation |
|---|---|---|
| `rect` | Top-left edge `x,y`, positive `w,h` | Four-corner polygon, even under pure rotation |
| `rrect` | Centre `cx,cy`, positive `w,h`, angle `a` in radians from +X toward +Y | Four-corner polygon |
| `circle` | Centre `cx,cy`, positive radius `r` | Affine disk, an ellipse in general |
| `poly` | Flat `pts:[x0,y0,x1,y1,...]` of a simple polygon with nonzero area | Polygon with transformed vertices |

The [header-only SDK](../../backend/include/xi/xi_pose.hpp) exposes
`xi::pose::read` and `write` on PackIn and PackOut. `compose(l,r)`
applies `r` first. `invert` returns an empty optional on failure.
`apply` maps a point. `parse_roi` reads the object above. `transform`
checks the target and returns new geometry, leaving the template intact.
`Roi::fits(w,h)` requires the complete shape inside the image edges
`[-0.5,w-0.5] × [-0.5,h-0.5]`. `contains` includes the boundary and
tests ellipses in the inverse-mapped unit disk. See the
[locator workflow](../guides/plugin-conventions.md#roi-that-follows-a-locator).

## Editing a followed ROI

The [controls editor](../../toolbox/pluginlets/controls/README.md) maps each
template handle through `to_cur` for display. A live-view projection may
carry this validated map as `space.to_parent` in the template group with
the matching image key and pose name in overlay settings. The editor pins
the image and map at pointer-down, converts the pointer back to original
image pixels and applies `invert(to_cur)` before updating template geometry.
It writes once on release. Numeric edits always use template coordinates.
Any calibrated display in mm belongs to presentation via `meta.units`.

When a received image lacks a usable matching pose, the editor shows
**not following: no pose** and uses raw image coordinates. This fallback
applies only to editing. A measurement that requires the pose still faults.
