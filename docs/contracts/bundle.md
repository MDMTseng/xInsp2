# xi.bundle/1

A save bundle is a folder with inspected frames, their results and the config each ran
with. Nothing outside it is needed to run the frames again except the plugins
([what that covers](../guides/save-bundle.md#what-a-bundle-does-not-hold)).
Writer: [`record_save`](../../toolbox/record_save/README.md) (`bundle_dir`).
Reader: `tools/xi_repro.py`. The core does not know the format.

```
<bundle>/
    bundle.json              {"schema": "xi.bundle/1"}
    records.jsonl            one record per line, append-only
    frames/<sha256>.xex1     the attached pack, canonical XEX1-v3
    frames/<sha256>.xex1z    the same, compressed without loss
    frames/<sha256>.xex1j    the same, its images kept as JPEG: not the recorded pixels
    configs/<sha256>.json    a config snapshot (xi.bundle-config/1)
    defs/<sha256>.json       the effective def of one instance or param
    assets/<sha256>          a file that a def names ({"$asset":..,"sha256":..})
    scripts/<source_hash>/   the script's source tree
```

Every file in `frames/`, `configs/`, `defs/` and `assets/` is named after the SHA-256 of its bytes
and stored once (a compressed frame after the SHA-256 of its `.xex1`, see
[below](#compressed-frames)): a thousand frames of one config name one snapshot, and workflows that
share a source share the frame. `<source_hash>` is the
[history](../reference/ws-protocol.md#config-history-and-rollback)'s hash of the tree: for
each file in path order its name, `\0`, its size in decimal, `\0`, its bytes. The folder
can move. One writer per folder at a time; a later session appends to it. A writer counts and
removes only files named as above, and leaves others alone.

**Crash safety.** A file is complete on disk (temp file, flush, rename) before the record
that names it is appended. So a crash leaves at most a last line that is not valid JSON
and files no record names. `records.jsonl` itself is flushed to the disk once a second and
at `end`: a power loss can take the last second, and the recording then has no `end`. A reader must report a line it cannot parse as a torn record
and check each file against its name. A writer that opens a folder ends a torn last line
before it appends, and cuts off what a failed append of its own left behind.

**Compressing a frame** keeps one whole copy at any moment: the small file is written under
a `.tmp` name, flushed, read back and compared, then renamed, and only then the `.xex1` is
removed. So a frame can be there twice. A reader takes `.xex1`, else `.xex1z`, else
`.xex1j`.

A writer saves no frame before the `begin` of its recording is in `records.jsonl`: when the
settings change and that record cannot be written, the results until it can are `lost`.

**Nothing is missing silently.** Between a `begin` and its `end`, every `wf_seq` of a
workflow from its first record to its last has a `frame` record or lies in an `omitted`
range. A `wf_seq` with neither is lost, also without a marker. What a writer knows to be
lost it says with `lost`, and a recording that lost anything ends with `complete: false` or
without an `end`. A reader must not call such a bundle complete.

## records.jsonl

`frame` and `config` have the `boot_id`, `seq` and `ts_ms` of the host event they come
from. A reader ignores types and fields it does not know.

| `type` | Fields |
|---|---|
| `frame` | `result`: the [`run_result`](../reference/ws-protocol.md#event--backend-to-client) body unchanged (`code`, `msg`, `source`, `workflow`, `prov {wf_seq, wf_gen, script_generation}`, ...). `frame`, `config`: hashes. `skip`: why there is no frame or config. `note`: detail |
| `config` | a config change: `target`, `op`, `def_gen`, `ok`, `began_seq`, `wf_gens` ([meaning](../reference/ws-protocol.md#config-history-and-rollback)). A frame of a workflow in `wf_gens` with an older `wf_gen` and a `seq` >= `began_seq` overlapped it: no reader can know which values it saw |
| `uses` | `boot_id`, `script_generation`, `workflow`, `used`: the instances the workflow had used so far. `complete: false` = the list is a part. Written when it grows |
| `begin` | a recording starts: `ts_ms`, `ok_every`, `non_live` (the settings that decide what is recorded), `compress: {ok, ng}` (how its frames are kept: `off`, `lossless`, `jpeg:<quality>`; without it: as they are) |
| `lossy` | from here on the image of `frame` may be there only as JPEG: `codec`, `quality`. The files say what it is now |
| `end` | it ends: `ts_ms`, `reason`, `complete` |
| `resolved` | the config of the `config_pending` frames of `boot_id` + `workflow` + `wf_gen`, found later, also by a later recording: `config` (hash), or `lost`: why there is none any more |
| `omitted` | results that were not wanted: `reason` (`filtered`, `non_live`), `boot_id`, `workflow`, `from`..`to` (`wf_seq`, both included). Not a loss, except `low_disk`: wanted, but the disk was almost full. That recording is not `complete` |
| `lost` | host events without a record: `reason`, `boot_id`, `events`, `from_seq`[, `to_seq`]. `overload`: not even the event could be queued; `write_failed`; `shutdown`: cut when the time to finish was over; `events_lost`: the host ended the subscription, which fell behind. After the last one the writer resumes at `from_seq`: nothing is lost when a later record of that boot has a `seq` >= `from_seq`. With `closing: true` nothing follows |
| `pruned` | always the first line: `records` frames were removed by the size or age limit, `upto: [{boot_id, workflow, wf_seq}]` = where the rest starts; a hole before that is not a loss |

There is one `frame` record per wanted live result, also when its image was not saved:

| `skip` | Meaning |
|---|---|
| `overload` | the writer was too far behind |
| `low_disk` | it was waiting when the disk became almost full. Later ones are in an `omitted` range |
| `no_pack` | the script attached no pack |
| `pack_expired` | the host no longer held the pack |
| `dropped` | the run never happened: its queue dropped the frame |
| `no_config` | the config could not be resolved (no config history, or pruned) |
| `config_pending` | the host had not answered with the config when the frame was written; the project was closing, for example. The frame is there. A `resolved` record for its `wf_gen` has the config; without one it is still open |
| `write_failed`, `shutdown` | not written: disk error, or the writer was stopping |

## Compressed frames

`.xex1z` and `.xex1j` have one layout, little-endian. Reader and writer:
[`bundle_codec.hpp`](../../toolbox/record_save/bundle_codec.hpp).

| Offset | |
|---|---|
| 0 | `XBZ1` |
| 4 | u8 codec: `1` lossless, `2` with JPEG images. Refuse others |
| 5 | u8 JPEG quality, `0` with codec 1 |
| 6 | u16 number of regions |
| 8 | u64 size of the `.xex1` |
| 16 | 32 bytes SHA-256. Codec 1: of the `.xex1`, so it is the file's name. Codec 2: of this file without these 32 bytes |
| 48 | the regions, ascending, 32 bytes each: u64 offset in the `.xex1`, u64 size, u32 samples per row, u16 channels, u16 bytes per sample, u64 JPEG size |
| then | u64 size of a Zstandard frame, that frame, the JPEGs in region order |

A region is the pixels of an 8 or 16 bit image. The Zstandard frame has the bytes of the
`.xex1` in order, without the regions that have a JPEG size. A region in it is stored as
differences from a prediction, modulo 2^8 or 2^16: the average (rounded down) of the same
channel's left and upper sample; in the first row the left one, in the first pixel of a row
the upper one, in the very first pixel 0. 16 bit differences are folded (`0, -1, 1, -2, ...`
become `0, 1, 2, 3, ...`), then all low bytes come first and all high bytes after them.

An `.xex1j` keeps everything but its 8 bit mono and colour images exactly. Its pixels are not
what the script saw, so a reader must never call a run on them a reproduction.

## configs/*.json (`xi.bundle-config/1`)

```json
{"schema": "xi.bundle-config/1",
 "script": {"source_hash": "<hash>", "main": "inspect.cpp"},
 "targets": [{"name": "det", "plugin": "blob_analysis", "def": "<hash>"},
             {"name": "$param:limit", "plugin": "", "def": "<hash>"}],
 "assets": [{"name": "templates/a.png", "sha256": "<hash>", "size": 48213}],
 "plugins": [{"name": "blob_analysis", "version": "", "dll_sha256": "<hash>", "external": false}]}
```

`targets` is every instance and script param that had a def, from
[`get_config_gen`](../reference/ws-protocol.md#get_config_gen). The defs are the effective
ones: a machine override is already merged in, and a param has the value the script
accepted. A script-declared instance has no plugin. `assets` is every
[asset](../reference/assets.md) the defs name, at any depth; without the key there is none. A
config is written after its assets, so it never names one that was not copied. A reader that
finds one missing or with another hash must not run the frames. `@auto:<plugin>` is a machine
capability provider. `script` is `null` when the script ran from a prebuilt DLL.
`dll_sha256` is the DLL that ran, also when its folder has a newer one by now; `""` when the
host does not know it. `sink` and `external` are the plugin's
[declarations](../reference/c-abi.md#7-plugin-manifest--pluginjson); a missing one was not declared.
