# synced_stereo

Synthetic stereo camera: a **gathering source** that grabs both cameras and
emits `left` + `right` together under a single trigger. Multi-camera sync needs
no bus policy — the frames are correlated because they ride the same container.
Left is vertical stripes, right is horizontal, both stamped with the same `seq`
in their top-left pixels so a script can verify they came from the same event.

Since THE CUT (v12) the sealed `xi.pack@1` **Pack** is the sole emit currency:
each tick builds ONE sealed Pack carrying the `left` and `right` image entries
plus the `seq` entry, all under a single trigger. Because one emission carries
BOTH images under one trigger, synced_stereo is the showcase for the Pack: a
single sealed container with two image entries *is* the gathering semantic —
no bus correlation policy, just colocation in one immutable container.
Each image is a self-describing `xi/image` blob (320×240, 1-channel `u8`)
minted in the pool, painted in place, and adopted zero-copy (`blob_mint` +
`adopt_blob`); a host without the `xi.pack@4` blob plane cannot run the emit
path.

Being a **source**, it publishes no pack door and has no `process()` input —
frames come from its own capture thread (`start`) or from `fire`. Its
script/UI-facing
contract is its **config** (`get_def`/`set_def`), its **commands** (`exchange`),
and the two-image **frame pack** it emits. It follows the plugin data contract
([docs/new_gen/02-plugin-data-contract.md](../../docs/new_gen/02-plugin-data-contract.md))
on those surfaces.

## Keys — one source of truth

Every key name is declared **once** in
[`../../contract/plugins/synced_stereo.decl.json`](../../contract/plugins/synced_stereo.decl.json),
from which `contract/codegen/gen_contract.py` generates `synced_stereo_keys.gen.h`
(the `keys::` constants the plugin compiles against). (The decl's
`has_both()` composite and typed `fire(n)` builder fed the Record-era
`_io.gen.h`, retired at v12; only the key constants are generated now.)

| Surface | Key | Type | Notes |
|---------|-----|------|-------|
| config  | `fps`       | int  | default 10; `set_fps` clamps to [1, 120] (`set_def` does not clamp) |
| config  | `running`   | bool | read-only (`get_def` only) |
| config  | `ticks`     | int  | read-only (`get_def` only) — frames emitted |
| command | `command`   | string | `start` / `stop` / `fire` / `set_fps` |
| command | `value`     | int  | new fps for `set_fps` (absent → fps unchanged; no fault) |
| command | `n`         | int  | frame count for `fire` (default 1, clamped to [1, 10000]; emitted synchronously) |
| output  | `left`      | `xi/image` blob | vertical stripes |
| output  | `right`     | `xi/image` blob | horizontal stripes |
| output  | `seq`       | int  | correlation counter (also stamped into both images) |

Schema version: `xi::synced_stereo::kSchemaVersion` (currently **1**). A
`set_def` carrying a mismatched `_schema` stamp is rejected with a precise
error naming both versions (an absent stamp — a legacy persisted
`instance.json` — is tolerated).

## Using it from a driver / script

```python
# tools/xinsp2_py client
c.exchange_instance("stereo", {"command": "start"})          # free-run at fps
c.exchange_instance("stereo", {"command": "fire", "n": 4})   # headless: emit 4 pairs
```

Every command replies with the def (`running` / `fps` / `ticks`); an unknown
command is ignored and also returns the def. In the script, each dispatched
trigger carries ONE sealed pack — `t.pack()` with entries `{seq, left, right}`;
read the images with `image_blob("left")` / `image_blob("right")`.

## Tests

The end-to-end proof is `qa/qa_pack_stereo/`: one `fire` produces exactly ONE
trigger carrying ONE sealed pack whose entries are exactly `{left, right, seq}`
with both images' pixel-stamped `seq` equal to the pack's `seq` entry (the
gathering invariant); `example/` (`python tools/run_qa.py
example_synced_stereo`) adds the expose leg. See
`docs/new_gen/12-pack-parity-matrix.md`.
