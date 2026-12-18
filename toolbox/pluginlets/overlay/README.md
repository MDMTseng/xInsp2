# overlay pluginlet

Result geometry for an image, drawn by the UI and never painted into
pixels or written to the product. It implements the
[xi.overlay/1](../../../docs/contracts/overlay.md) contract and follows the
pluginlet model of
[doc 37](../../../docs/new_gen/37-pluginlet-model.md). It is parasitic: it
has no owner identity and registers no capability, so its work is billed
to the host plugin. The background design is the V0 phase of
`docs/roadmap/overlay-api.md` on branch `docs/overlay-api`.

| File | Role |
|---|---|
| `pluginlet.json` | Manifest (halves, contract, build entries) |
| `contract.ts` | Types and key strings, the single source for both halves |
| `overlay.hpp` | Native builder `xi::pluginlet::Overlay` |
| `ui/lib/overlay.mjs` | Decode, describe, draw ops, Canvas paint, hit-test, draw hooks |
| `ui/widgets/xi-overlay-layer.mjs` | The `<xi-overlay-layer>` and `<xi-overlay-legend>` custom elements |
| `ui/overlay.ui.mjs` | UI entry `mountOverlayLayer` |
| `tests/overlay_plet_test.cpp` | ctest `overlay_plet_test` |
| `tests/fixtures/blob-frame.xex1` | A real blob_analysis UI frame, used by the demo and e2e |

## Native half

Include the header the same way `blob_analysis` does
(`#include "../pluginlets/overlay/overlay.hpp"`) or as
`<overlay/overlay.hpp>` through `xi_use_pluginlet`.

```cpp
std::optional<xi::pluginlet::Overlay> ov;
std::vector<xi::pluginlet::LiveView::Extra> extras;
view_.publish_lazy([&] {                    // runs only while a viewer is subscribed
    auto& o = ov.emplace();
    o.src("my_plugin", name()).setting("threshold", t)
     .layer("results", "Results").role("bbox", "Bounds")
     .target(xi::pluginlet::LiveView::kImage, w, h);
    o.rect("7", "bbox", "results", x0 - 0.5, y0 - 0.5, x1 - x0 + 1, y1 - y0 + 1)
     .st(pass).v("area", area).label("#7");
    extras = o.live_view_extras<xi::pluginlet::LiveView::Extra>();
    return xi::pluginlet::LiveView::Input{img, handle, {}, nullptr, origin,
                                          extras.data(), extras.size()};
});
```

* Prim calls take an object id, a role and a layer, then the geometry.
  Use one id for every prim of one result object. The returned handle
  chains `st`, `v`, `label` and the `style` setters (`stroke`, `fill`,
  `width`, `dash`, `alpha`). Use it at once, since the next add can move
  the prim.
* Coordinates are target pixels at full resolution, and an integer is a
  pixel centre. A box around pixels `a..b` therefore starts at `a-0.5`
  with width `b-a+1`.
* `finish()` returns the three entries (`$v` as i64, `meta` and `draw` as
  canonical msgpack). `write(pk, builder)` adds them to a pack builder.
  `live_view_extras<T>()` adapts them for live-view. The host chooses the
  type, so the two plets never include each other.
* `point(..., marker, r)` and `points(..., marker, r)` take an optional
  marker radius `r` in screen pixels, one for all points of a `points`
  prim. 0 keeps the viewer default (5 for `point`, 3 for `points`). Use
  it for markers that must stand out, such as calibration corners:
  `o.points("corners", "corner", "results", xy, n, xi::pluginlet::mk::ring, 6)`.
* Limits are 4096 prims and 100000 points. The builder simplifies a
  polyline at 0.5 px before dropping it, clips ids to 32 bytes and labels
  to 64 bytes on UTF-8 boundaries, rounds coordinates to 0.01 px and drops
  non-finite geometry. Drops are counted in `meta.trunc`.
* A failed run sends no shapes. Call `status(St::ng, "why")` (or
  `St::na`) instead of adding prims. It sets `meta.status` and a one-line
  `meta.reason`. Line breaks and tabs become spaces and the line is
  clipped to `Limits::max_reason` (160 bytes). `status(St)` alone sets
  no reason.

  ```cpp
  o.layer("results", "Results").target(xi::pluginlet::LiveView::kImage, w, h);
  if (!found) o.status(xi::pluginlet::St::na, "no match above 0.60");
  ```

  When the run has no image to show (a fault, no frame), send the entries
  alone with `LiveView::publish_values(extras, n)`. It uses the same channel
  and `$seq` counter as `publish`, sends only while a viewer is subscribed,
  and invalidates the image dedup, so the next `publish` resends even
  unchanged pixels. The HMI image card then shows an empty box with the
  reason line.

  ```cpp
  xi::pluginlet::Overlay o(host, "ui/" + name());
  o.status(xi::pluginlet::St::ng, "camera timeout");
  auto extras = o.live_view_extras<xi::pluginlet::LiveView::Extra>();
  view_.publish_values(extras.data(), extras.size());
  ```

For the usual case (the input image plus an overlay), use
`LiveView::publish_overlay<Overlay>(in, im, key, build)`. It passes the
image's blob handle for zero copy, forwards `$origin`, and calls `build`
only while a viewer is subscribed. It returns false and skips the frame
when another publish is in progress.
`publish_overlay_values<Overlay>(build)` is the version for a failed run
with no image, using `publish_values`.

```cpp
view_.publish_overlay<xi::pluginlet::Overlay>(in, *im, key, [&](auto& o) {
    o.src("my_plugin", name()).layer("results", "Results")
     .target(xi::pluginlet::LiveView::kImage, im->width, im->height);
    o.rect("7", "bbox", "results", x, y, w, h).st(pass);
});
```

### Demand gate and cost

There are two ways to build only when someone watches:

1. Build inside live-view's lazy source, as above. Live-view probes
   `xi.ui.sink` once per run anyway, so the overlay adds **zero** work when
   nobody is subscribed. This is what `blob_analysis` does.
2. Use `Overlay{host, "ui/<instance>"}` (or `Overlay::demanded`) on its
   own. It makes one subscription probe, and with no subscriber every call
   returns early without allocating.

Measured by `overlay_plet_test` (Release, this dev PC, 2026-12-13):

| Path | Cost |
|---|---|
| blob_analysis 640×480, 7 blobs, unsubscribed | ~3.0–4.1 ms/run, no overlay work (the lazy source is not entered) |
| same, subscribed (mask JPEG encode + overlay + frame) | ~0.4–0.7 ms more per run |
| inactive builder: ctor + layer + target + rect + point | ~75–100 ns |
| `Overlay::demanded` probe, unsubscribed | ~0.9–1.0 µs |
| active build, 500 blobs (1000 prims) + `finish()` | ~0.5–1.0 ms, draw entry 167 KB |

The blob run itself is dominated by labelling. The figures vary run to run
by about 30 %.

## UI half

`ui/lib/overlay.mjs` is DOM-free and unit-tested:

* `overlayFromFrame(frame)` decodes a decoded XEX1 frame or a values map.
  It returns `null` without `$v` 1 and drops malformed groups or prims,
  counting them in `invalid`.
* `overlayOps(o, target, options, view)` returns screen-space ops plus
  `drawn` and `skipped`. `drawOps(ctx, ops)` paints them with a dark halo
  under every stroke and pills behind labels.
* `hitTest(o, target, x, y, options, view)` returns the topmost visible
  object id at an image point, or null.
* `describe(o, target, options)` returns the layers, roles, objects with
  their worst verdict, status counts, settings and unsupported count,
  plus `verdict` (`meta.status`) and `reason` (`meta.reason` as one
  trimmed line, or null).
* `registerDrawHook(kind, fn)` adds a custom kind (tier 1.5). Hooks are
  bundled at build time and cannot replace built-in kinds.

A view maps image to screen as `sx = (x + 0.5) * scale + offsetX`.

**Options:** `layers` and `roles` (id to boolean), `ngOnly`, `keepContext`
(fade instead of hide), `labels` (`auto`, `on` or `off`), `labelLimit`,
`highlight` (an object id), `roleColor` and `lineScale`. Layers marked
`debug` start hidden. In `auto` mode, labels are shown for up to 60
labelled prims, clamped inside the view, and a label that would overlap
another label or the legend is dropped.

**Colour precedence:** `roleColor[role]`, then the verdict colour (`ok`,
`ng`, or neutral for `na`), then `style.stroke`, then
`meta.roles[role].style.stroke`, then a role default, then `accent`.
NG prims are also dashed and thicker, and their labels start with ✕, so
colour is never the only cue. Colours come from the `--xi-ov-*` custom
properties, mapped to VS Code theme colours in `vscode-theme.css`.

**`<xi-overlay-layer>`:** set `overlay` (or `frame`), `target`, `options`
or `setOptions(patch)`, and optionally `view`. The element box is assumed
to be the full target image unless `view` is set. With the `legend`
attribute it shows a summary chip with toggles for layers, roles, labels
and NG only. Below 520 px it collapses to the summary chip. With the
`interactive` attribute a click highlights the object and fires
`overlay-pick` with `{id, seq}`. Legend changes fire `overlay-options`.
An in-image legend can cover prims, so a host with chrome should place
`<xi-overlay-legend>` outside the image and set `legend.layer = layer`.
The layer then renders its chips there. The HMI image card does this.
When `meta.reason` is set the layer shows it as one line at the bottom
left of the image, after a bold `NG` or `NA` tag. A long line ends in an
ellipsis and the full text is in the tooltip. The HMI image card mounts
the layer for such a frame even when it has no draw group.
Point markers are capped to about 40 % of their object's box (shorter
screen side), so a cross never dominates a small blob.
`mountOverlayLayer(host, opts)` wraps the element. It returns `null` when
called by the generic pluginlet runtime without a frame, since there is no
image to draw on.

The HMI image card (`ui-components/src/dashboard/channel-cards.mjs`) mounts
the layer automatically. See
[hmi-cards.md](../../../docs/reference/hmi-cards.md).

## Tests

```
toolbox:        cmake --build build --config Release && ctest -C Release -R overlay_plet_test
ui-components:  npm test        (overlay.test.mjs, xi-overlay-layer.test.mjs, channel-cards)
browser:        npx playwright test e2e/overlay.spec.mjs   (OVERLAY_SCREENS=<dir> saves PNGs)
fixture:        OVERLAY_DUMP=<path> build/Release/overlay_plet_test.exe
```

## Not in V0

`xi.ui.egress` size cap, editing
handles and `geom` leaves (V2), rendering `mask` and `space` chains,
debug-layer demand through the expose control store, and the trial re-run
convention.
