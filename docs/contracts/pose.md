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
| `flipped` | bool, optional | True when the match is mirrored |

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

## Matchers and conventions

Status: draft for CT review.

**Several matches.** A matcher writes each match under
`pose/<name>/match/<i>/`, with `i` from 0 to n-1 in its own order. Each
match has the same five fields. It also writes the best match under the
fixed name `pose/<name>/`. Consumers that need one pose read the fixed name.
With no match, fault as above. The SDK writes and reads a match with
`write_match` and `read_match`, and `match_count` returns n (see below).

**Angle.** A producer that reports an angle uses degrees. A positive
angle turns from +X toward +Y, which is clockwise on screen. The pose
itself is always `to_cur`; the angle only helps build it.

**Origin.** Template coordinates are pixels of the taught template
image. `(0,0)` is the centre of its top-left pixel. A matcher that finds
the template centre `(tcx,tcy)` at `(x,y)` with angle `θ` and scale `s`
builds `to_cur = T(x,y) · R(θ) · S(s) · T(-tcx,-tcy)`.

Example. The template is 100 by 60, so `(tcx,tcy) = (49.5, 29.5)`. A match
is at `(320, 240)` with θ = 90 degrees and s = 1. Then
`to_cur = [0,-1,349.5, 1,0,190.5]`. The template corner `(0,0)` maps to
`(349.5, 190.5)`. The template centre maps to `(320, 240)`.

**Flipped matches.** A mirrored match is allowed. Its `to_cur` has a
negative determinant. Add the optional field `flipped` (bool, true when
mirrored). Readers that ignore it still get correct points from `to_cur`.
`to_cur` is the source of truth. The SDK's `Pose::flipped()` returns
`det(to_cur) < 0`. `write` and `write_match` add `flipped:true` for such a
pose and omit the field otherwise. `read` and `read_match` accept a
missing field but reject a `flipped` value that disagrees with `to_cur`.

**pose_register** is retired. Its old keys `pose_x`, `pose_y`,
`pose_angle` and `ref_*` are replaced by this contract. See
[upgrade](../guides/upgrade.md#pose-keys-to-xipose1) for the conversion.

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
`xi::pose::read` and `write` on PackIn and PackOut. For several
matches, `write_match(out, name, i, pose)` and `read_match(in, name, i)`
use `pose/<name>/match/<i>/`. `match_count(in, name)` counts indices
from 0 whose `ok` entry is present and stops at the first gap. All
three take the plain pose name and reject a name with a slash.
A consumer binds its pose with `bind(in, out, follow, target, &why)`.
An empty `follow` returns the identity pose. Otherwise it returns the
pose when its `target` equals the input image key. When the pose is
missing it faults with `missing_input`. When it is malformed or not ok
it faults with `kInvalidPose` (`invalid_pose`). When it belongs to
another image it faults with `kTargetMismatch` (`target_mismatch`). It
returns empty after a fault. The optional `why` gets the code and the
optional `detail` one readable line to use as the overlay reason. For an
empty `follow` the identity pose has an empty `ref`, so it is not valid
for `write()`. Do not forward it as a pose.
`compose(l,r)`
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
**Not following: no pose** and uses raw image coordinates. This fallback
applies only to editing. A measurement that requires the pose still faults.
