# ui_egress

Call `xi.ui.egress` with one UI pack per update. The producer returns after
replacing a retained slot. The timer flushes the latest pack per channel and
optional string `$key` at the configured `fps` (default 30). Unsubscribed
slots are discarded before serialization or encoding.

Each subscribed flush hands **one XEX1-v3 frame** to expose through
`xi.ui.sink`. A pack containing only values or overlays is a complete update.
The sink gets no pixels from an earlier update. A boolean `$probe: true`
remains a capability probe.

- `$channel` (default `ui/<egress instance>`) and `$seq` (default a local
  counter) become the channel and sequence in the frame header.
- The optional `image` blob becomes `img`, or the name in `$key`. The original
  `$key` survives alongside the Step Map compatibility alias `key`. Existing
  entries take precedence over aliases. If the desired image name is already
  occupied the preview keeps the name `image`.
- Other entries keep their keys, types and values, including `run_uid`,
  `site`, `$origin`, auxiliary blobs and [overlay](../../docs/contracts/overlay.md)
  entries. Use the **wire image name** as the overlay target. Read geometry
  and values from the same frame as the pixels.

The timer uses `xi.jpeg.encode` for u8 images (default quality 80), with
downscaling controlled by `downscale_mp`. An unavailable codec yields raw
pixels. JPEG input passes through and unsupported descriptors yield metadata.
With `encode: false` the entire input blob passes through. Only the preview
is cached, keyed by descriptor, payload and encoding policy. Inspect
`encodes` and `dedup_hits` via the `stats` exchange command.
