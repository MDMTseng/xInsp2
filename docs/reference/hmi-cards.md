# HMI card reference

The standalone HMI joins `list_plugins` to the `instances` message from
`list_instances` by plugin name. A declaration selects a renderer bundled
in `ui-components`. It cannot load code or cause the backend to publish a pack.

## Plugin declaration

The [plugin schema](../../sdk/plugin.schema.json) accepts the following
fragment in `plugin.json`.

```json
{
  "contributes": {
    "cards": [
      { "id": "diameter", "title": "Diameter", "kind": "value",
        "source": { "channel": "station", "key": "diameter" }, "contract": "xi.report/1" },
      { "id": "preview", "title": "Station image", "kind": "image",
        "source": { "channel": "station", "key": "frame" } },
      { "id": "results", "title": "Measurements", "kind": "table",
        "source": { "channel": "station" }, "contract": "xi.report/1" }
    ]
  }
}
```

Choose unique IDs within a plugin. Supply a key, a channel or both.
The channel defaults to the instance name. A literal `{instance}` in a channel
expands to that name, for example `ui/{instance}`. Use the channel the producer
actually publishes. The [toolbox station](../../toolbox/example/inspect.cpp)
pushes `blob_count` and `frame` to `station` through `view`, which matches
the [blob detector declarations](../../toolbox/blob_analysis/plugin.json).
A project that uses another channel can hide these defaults and bind its own
cards in the layout.

`source.sink` selects the expose instance. By default the HMI prefers an
expose instance named `expose`, then the first expose instance. Keep channel
names unique across sinks because the binary broadcast identifies the channel
only. Visible viewers have separate owners and share one WebSocket session.
Switching tabs releases hidden owners. Expect the next push after subscribing.

## Renderers

| Kind | Data in an [XEX1 frame](ws-protocol.md#the-expose-plugin-script-data-out) |
|---|---|
| `value` | Looks up `source.key` (default `value`) first in `report.data`, then at the top level. Accepts a number, text or a measurement map. |
| `table` | Shows one row per measurement in `report.data`. With a key, selects a map or array at that key using the same lookup as `value`. An array item can supply `name`. Missing limits and status appear as a dash. |
| `image` | Selects the named image or, without a key, prefers `frame` then the first image. Supports raw u8 gray/RGB/RGBA, JPEG previews and JPEG bytes at the selected key. |

The [report contract](../contracts/report.md) leaves measurements to producers.
The dashboard recognizes `{"value":8.03,"unit":"mm","min":7.95,"max":8.05}`.
Either numeric bound enables an inclusive comparison with a visible OK or NG
label. The optional `contract` documents the data shape. The renderer does
not infer a per-measurement verdict from overall report status.

Send [projection fields](../contracts/frame.md) alongside the image. The
display fits the original `w` by `h` area and places the raster at the crop
offset. Explicit crop dimensions take precedence over dimensions inferred
from delivered size divided by `scale`. A full image fills the fitted area.
When the frame also carries [xi.overlay/1](../contracts/overlay.md)
entries with a draw group whose `target` names the shown image, the card
draws them with the overlay pluginlet's `<xi-overlay-layer>` over the
fitted area. A failed run's frame with no shapes but a `meta.reason`
also mounts the layer, which shows that line. A frame with no image
and a `meta.reason` (a fault, `LiveView::publish_overlay_values`) shows an
empty box with the line, never the previous pixels. The box keeps the
last image's shape. Set the card config `overlay` to `false` to hide it, or to
`{"legend":true,"interactive":true,"options":{"ngOnly":true}}` to show
the toggle bar above the image (never over it), enable click selection
and set initial options. The card
reuses the layer across frames, so toggles persist.
For a native live-view producer sending bare JPEG bytes, set
`source.liveView: true` on one channel only. Bare frames carry no channel ID,
so the viewer ignores them when multiple such channels are visible.

## Instance settings

The `settings` card shows one instance's settings with the [plets](plet-host.md) its
plugin declares, else with the automatic panel:
`{"card":{"type":"settings","bind":{"instance":"blobs"},"config":{"title":"Blobs"}}}`.
It is never added by itself. While the HMI observes, the settings are visible but cannot
be changed; a refused change is said on the card. Plets that a package brings are loaded
through the backend, and drawn again [when the package changes](plet-host.md#where-clients-get-the-files).

## Project dashboard

Each declaration has the address `instance/id`. Without a `contributions`
list the HMI appends all unplaced declarations after the layout. Specify the
list to select and order them, or use `[]` to hide all unplaced declarations.
A leaf can place a declaration inside any split or tab. An inline placement
takes precedence over the append list.

```json
{
  "layout": {
    "dir": "row",
    "children": [
      { "card": { "type": "verdict" } },
      { "card": { "contribution": "det/count" } }
    ]
  },
  "contributions": ["det/frame"]
}
```

For a direct binding use `{"card":{"type":"value","bind":{"channel":"station","key":"blob_count","sink":"view"},"config":{"title":"Count"}}}`.
The HMI accepts `?theme=light`, `dark` (default) or `hc` and `?lang=zh-TW`
or `en`. Titles remain as written.

## Packs that an output did not take

When a run's `run_result` names instances in [`undelivered`](ws-protocol.md), the verdict card shows
them under the verdict (`Not delivered: plc0`), and the yield card counts such runs. Neither changes
the verdict or the yield. While the output goes on refusing, the header pill shows it too
(`health: degraded — instance "plc0": degraded (undelivered)`).

## Production counters

Yield and throughput count terminal `run_result` events. Missing
[`$origin`](../contracts/origin.md) means live. Any explicit marker other
than `live` excludes the result. A tagged frame received by a visible card
can also exclude a result by `run_id`. Set `source.seqIsRunId: true` only
when the publisher uses the run ID as `$seq`, as the toolbox station does.
Sequence numbers otherwise have no guaranteed relationship to runs.

The HMI remembers 512 recent yield results and 512 excluded IDs to handle
out-of-order delivery. Throughput removes late matches in its rolling window.
An unmarked result without a matching tagged frame remains live. The HMI
does not subscribe to hidden channels to infer origin.
