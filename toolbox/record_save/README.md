# record_save

Saves inspection results to disk, in one of two ways or both: packs the script hands it
(below), or a [save bundle](#save-bundle) of every result. Its data plane is the `xi.pack@1` pack door
(`XI_PLUGIN_PACK_DOOR`, docs/new_gen/10 gate P3): each sealed pack it receives
is written as **one `<base>.xex1` file — the canonical XEX1-v3 dump**. (The
Record-era door that wrote `<base>.json` + `<base>_<key>.bmp` was deleted at
v12 with the Record data plane.)

`<base>` is `naming_rule` rendered with `{count}` (6-digit, zero-padded, the
NEXT capture number) / `{timestamp}` (`%Y%m%d_%H%M%S`, local time). A rendered
base that is empty or contains `/`, `\`, `..` or `:` is refused (no write
outside `output_dir`). The file is written atomically (temp + rename); `count`
advances **only** after a successful write.

record_save is **open-schema** (no `_keys`): it persists whatever entries a pack
carries, without producer knowledge, via the generic `count()/key_at()/tag_at()`
walk (doc 07 §2 self-description).

## Config (`set_def` / instance `config`)

| key           | type   | default          | notes |
|---------------|--------|------------------|-------|
| `output_dir`  | string | `""`             | created on demand; resolved against the **backend's** working directory |
| `naming_rule` | string | `frame_{count}`  | `{count}` / `{timestamp}` tokens |
| `record_non_live` | bool | `false` | Save tagged non-live packs in the configured directory. By default only absent or explicit `live` passes, and skips leave the file count unchanged. |
| `enabled`     | bool   | `false`          | the sink writes nothing until enabled |
| `bundle_dir`  | string | `""`             | folder of a save bundle; `""` = none. Relative to the backend's working directory |
| `bundle_queue` | int   | `64`             | frames that may wait for the bundle writer (1..4096); each holds its images in memory |
| `bundle_ok_every` | int | `1`             | `1` = every OK result, `0` = none, `N` = every Nth of a workflow. Other classes are always saved |
| `bundle_max_mb` | int  | `-1`             | size limit of the folder, oldest frames first; `-1` = 50 GB but at most a tenth of the disk, `0` = none |
| `bundle_max_age_days` | int | `0`         | age limit; `0` = none |
| `bundle_min_free_mb` | int | `5120`       | with less free on the disk no frame is saved; `0` = no floor |
| `bundle_compress_ok` | string | `lossless` | what becomes of the saved frames of OK results: `off`, `lossless`, or `jpeg:<1..100>` (never counts as reproduced). Another text is refused, and the whole def with it: nothing changes |
| `bundle_compress_ng` | string | `lossless` | the same for every other class |

`get_def` also reports the read-only `count`. The sink checks the incoming
pack only. Cache replay arrives marked [`replay`](../../docs/contracts/origin.md).

## Commands (`exchange`)

| command           | payload          | effect |
|-------------------|------------------|--------|
| `set_output_dir`  | `value` (string) | set `output_dir` |
| `set_naming_rule` | `value` (string) | set `naming_rule` |
| `set_enabled`     | `value` (bool)   | set `enabled` |
| `reset_count`     | —                | `count = 0` |
| `set_bundle_dir`  | `value` (string) | set `bundle_dir` |
| `bundle_status`   | —                | replies `{"bundle":{active, dir, records, frames, skipped, skipped_by, filtered, lost, config_pending, pruned, bytes, queued, max_bytes, free_bytes, low_disk, error, compressed, compress_saved_bytes, compress_waiting, compress_paused, compress_error}}`; `active` is true until the last record of a session is written, also when saving was just switched off; `max_bytes` is the limit in force, `0` = none |

Every other command replies with the current def.

## Save bundle

With `enabled` and `bundle_dir` set, every live `run_result` is recorded with the pack the
script attached (`xi::result_attach`) and the config it ran with, as
[`xi.bundle/1`](../../docs/contracts/bundle.md). Guide:
[save and reproduce](../../docs/guides/save-bundle.md). The script does not call this
instance: it subscribes to `xi.events@1` and asks for the config with `get_config_gen`
through `xi.control@1`, at the first result of each generation. `config_pending` counts the
frames of the folder whose config never came (the project closed first). For those the
writer looks in `<machine>/history` when it opens the folder: a generation that this
project has there, recorded by the same boot, is asked for again and written as a
`resolved` record; one that the history's retention removed is given up.

`on_event` only queues; a writer thread encodes, hashes and writes, so no dispatch thread
ever waits. `skipped_by` counts records without an image by reason. While frames are
skipped for `overload`, and for 3 s after, the instance is `degraded` (`bundle_overload`);
a write error or an unresolved config shows as `bundle_write_failed` until a frame is
saved again. `lost` counts events without any record; the bundle has a `lost` marker for
them and its `end` is not `complete`. On destroy the writer gets 2 s for what is queued, the
rest is counted in one marker. A disk call that has not returned 2 s later is left behind
with its thread (the DLL then stays loaded) and finishes the marker when it can.
`record_non_live` applies here too. Use one instance per folder.

The writer looks at the disk when it opens the folder and then once a second. Below
`bundle_min_free_mb` results are only counted (`skipped_by.low_disk`) and written as
`omitted` ranges, the instance is `degraded` (`bundle_low_disk`), and the recording does not
end `complete`. It goes on when a tenth more than the floor is free. Retention counts and
removes only files with the names the writer gives. Reasons for the defaults:
[guide](../../docs/guides/save-bundle.md#record). The pack door (`output_dir`) has no limit
and no floor: the script decides what it writes there.

### Compression

A frame is written raw first. `FrameCompressor` (`bundle_compress.hpp`) then works through
them, one at a time, on its own thread: lowest CPU and I/O priority, and between steps of half
a megabyte it stops while frames wait to be saved or the rest of the machine is more than 70 % busy. It
shares no lock with the writer. It only writes `<hash>.xex1z.tmp` (or `.xex1j.tmp`), flushes
it, reads it back and compares; the writer renames it and removes the raw file, so it alone
decides what a frame is kept as. The order of the steps leaves a whole copy at any of them
([contract](../../docs/contracts/bundle.md)).

- The queue holds 4096 frames. What is beyond, and what an earlier start left, is found by
  looking through the folder and `records.jsonl`, which the same thread does. Each frame is kept
  as the recording it is from said (`begin.compress`). `compress_waiting` counts all of them.
- **One rule**: results that share a frame share its file, and the most careful setting of all
  of them counts (`off`, `lossless`, then the higher JPEG quality). A result adds its setting
  whatever the frame is doing: waiting, being compressed, removed by retention and saved again.
  The writer looks at the rule again right before it removes the raw file.
- When the copy cannot be written (full disk), the raw frame stays, `compress_error` says so
  and it is tried again after 10 s. It does not start with less free space than the frame
  plus 64 MB. None of this makes the instance `degraded`: nothing is lost.
- A raw file that is not what its name says stays as it is, and `compress_error` names it.

The format is Zstandard level 1 on the differences from a left/upper prediction
(`bundle_codec.hpp`). Measured on 5 MP images with sensor noise (compression ratio, MB/s to
compress on one thread, filter included; i7-13700H):

| | no filter: LZ4 | Zstd 1 | Zstd 3 | average filter: LZ4 | **Zstd 1** | Zstd 3 | Zstd 6 |
|---|---|---|---|---|---|---|---|
| mono8 | 1.05x 990 | 1.43x 860 | 1.68x 200 | 1.18x 250 | **2.36x 220** | 2.07x 130 | 2.16x 60 |
| mono8, +12 dB gain | 1.00x | 1.35x 1200 | 1.37x 240 | 1.00x | **1.86x 310** | 1.79x 150 | 1.77x 70 |
| 12 bit in 16 | 1.68x 330 | 1.82x 280 | 1.82x 270 | 1.95x 360 | **2.17x 290** | 2.18x 280 | 2.18x 210 |
| RGB8, debayered | 1.13x 430 | 1.36x 240 | 1.81x 110 | 1.65x 130 | **2.85x 100** | 2.70x 100 | 2.82x 40 |

A left-only filter is 0 to 5 % larger, the median (JPEG-LS) one is half as fast and no
smaller. Zstandard is vendored in `vendor/zstd` (BSD). JPEG is the repository's stb. Own
images: `bundle_compress_test measure <folder of .xex1 files>`.

## The ack pack

The door's output pack is the receipt:

| outcome | entries |
|---------|---------|
| written | `saved:true`, `count`, `base_name` (`<base>.xex1`), `format:"xex1.v3"`, `bytes` |
| refused | `saved:false`, `reason` (`non_live`, `disabled`, `no output_dir set`, `create_directories failed: …`, unsafe `naming_rule`, `write failed …`) |

## The `.xex1` v3 format

The `.xex1` file is **the canonical XEX1-v3 frame, verbatim** — magic `XEX1`
followed by a canonical max-width msgpack map:

```
{ "v":3, "channel":<str>, "seq":<int>, "frame":{ <key>:[<tag>, <value>], ... } }
```

The reserved `$channel` / `$seq` entries are lifted to the top-level
`channel` / `seq` fields (only when the pack actually carried them); every other
entry lands in `frame` as a **`[tag, value]` pair** — `tag` is the entry's
pack-plane `XI_PACK_TAG_*` (i64 0 / f64 1 / str 2 / bin 3 / mp 5 / bool 6 /
blob 8; 4 and 7 are the retired IMAGE/TENSOR gaps), `value` is the canonical
bytes: scalars/str/bin as their canonical value, nested msgpack verbatim, and a
**blob** (spec 30 — `xi/image` included) as its ENTIRE self-describing buffer
(magic + descriptor + pad + payload) inlined as one `bin` (memory == wire).
The dump skips an unknown tag; the loader refuses one.

> **Why the tag (v3 vs the v2 draft).** The tagless v2 draft dumped bare values,
> so on readback an image descriptor was indistinguishable from a genuine nested
> map of the same shape — the loader guessed by shape (the P1 bonus finding).
> v3 puts the tag on the wire (+14 bytes/entry in the max-width profile), so the
> entry type is recovered exactly. The version bump makes stale readers fail
> closed; the v2 draft never shipped beyond the polaris2 line and is refused by
> the loader (see docs/new_gen/13-replay-file-migration.md).

**This is not a private record format.** The bytes are produced by the *same*
encoder the `expose` plugin pushes on the wire — `toolbox/expose/src/xex1_encode.hpp`
(the byte codec) driven by `xex1_pack_dump.hpp` (the generic pack walk). record_save
and expose share ONE implementation, held byte-identical by the goldens in
`protocol/fixtures/binary/` (the `xex1_fixtures` ctest). So **disk ≈ wire ≈ memory**
(doc 07): the persisted file is the canonical dump, provable by copy, not
re-serialization (`xex1_v2_identity_test`).

## Reading a dump back (replay)

The parse/build split (one parse, two build sites):

* `toolbox/expose/src/xex1_pack_parse.hpp` — the **plugin-safe parse**: magic +
  version gate, the untrusted-disk ingress edge, the tagged entry walk. Used by
  the `record_replay` source plugin (which rebuilds through the host `xi.pack@1`
  builder and emits into the graph).
* `toolbox/expose/src/xex1_pack_load.hpp` — the **host-side build**: parse +
  `xi::PackBuilder` into a sealed `xi::Pack` (tests, host tooling):

```cpp
xi::xex1::LoadResult r = xi::xex1::load_pack_v3_file(path);
if (r.ok) { /* r.pack, r.channel, r.seq */ }
```

**Disk is untrusted** (doc 07 "Ingress"). A dump file may be truncated, forged, or
a foreign artifact, so the parser does **not** feed the bytes straight to
`add_mp` (which trusts its input). The whole body first goes through
`xi::ingress::canonicalize_entry` — the one blessed edge: bounded nesting,
declared-vs-actual length checks, string-keyed + duplicate-key rejection, and a
refusal to import a forged pool-handle `ext` (a fabricated pointer into the pool).
On top of that, the v3 parser **enforces tag/value agreement** (a tag that
contradicts its value's msgpack kind refuses the whole file) and **blob head
validation** (a blob entry must be a `bin` whose bytes pass `blob_head_validate`
— magic, descriptor length in bounds, canonical descriptor map, payload offset
in range — and stay under the 1 GiB pool cap, so a forged descriptor cannot make
the pack builder read out of bounds). Only trusted, canonicalized
bytes are spliced into the rebuilt pack.

The entry **tag rides the wire** in v3, so load-back recovers every entry's type
exactly — the v2 draft's guess-by-shape (and its one ambiguous case) is gone.

The replay **source** is `toolbox/record_replay` — it closes the
record → save → replay loop (`record_replay_pack_test` proves the replayed packs
byte-identical to the originals). Migration for pre-v3 files:
docs/new_gen/13-replay-file-migration.md.

## Tests

`toolbox/record_save/tests/record_save_pack_test.cpp` (ctest
`record_save_pack_test`) drives the real DLL's pack door: it persists a
multi-entry pack (scalars + nested msgpack + image), asserts the file bytes equal
the shared encoder's output, loads it back through the untrusted-disk ingress and
asserts entries + image pixels are identical (channel/seq lifted), checks a
truncated file is refused, and checks the image pool + pack registry return to
baseline.

`bundle_writer_test` drives the bundle writer under trouble: filter, full queue, torn
append, a folder that cannot be opened, a stalled disk at close, a close while frames wait
for their turn or for the config, retention, foreign files in
the folder, a disk that runs full and is emptied (`BundleCore::space` stands for the disk).
`bundle_compress_test` has the compressed frames: every image kind and cut or changed files, a
copy of the folder at each step of a swap, a damaged raw file, no room for the copy, a
backlog on a busy machine, shared frames, retention, a folder from before.
`bundle_random_test [first seed] [last seed]` runs results, settings, retention, failing disk steps
and reopens in random order and checks the rule below for every frame. End to end:
`qa/qa_save_bundle` and `qa/qa_save_bundle_hard`.

End to end: `example/` (`python tools/run_qa.py example_record_save`),
`toolbox/example/` (failures-only capture), and `qa/qa_pack_record_replay/`.
