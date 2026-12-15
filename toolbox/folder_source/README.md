# folder_source

A test-input **source**. It emits image files from a folder or from a project
[testset asset](../../docs/contracts/testset.md) (`xi.testset/1`) as
[`xi.frame/1`](../../docs/contracts/frame.md) packs, marked as non-live input.
Use it to run a labelled image set through an inspection and correlate each
result with its file and expected label.

## Emitted pack

| Key | Type | Meaning |
|---|---|---|
| `frame` | `xi/image` blob | The decoded image (1, 3 or 4 channels, `u8`). Absent on a fault pack |
| `$origin` | str | Always `inject` ([xi.origin/1](../../docs/contracts/origin.md)): sinks and counters skip it |
| `$file` | str | Item path relative to the folder or testset root, `/`-separated, UTF-8 |
| `$label` | str | The testset label. Omitted when the item has none |
| `index` | i64 | Item index in this source's list |
| `acq` | map | The [`acq`](../../docs/contracts/frame.md#acq-the-settings-really-used) object of the testset item, unchanged. Omitted when the item has none |

An item that cannot be served still emits a sealed pack with the same
metadata plus [`$fault`](../../docs/contracts/fault.md), and the cursor moves
past it:

| `$fault` | `$fault_key` | Cause |
|---|---|---|
| `missing_file` | `$file` | The file does not exist (a listed testset file that is missing) |
| `read_failed` | `$file` | Empty or unreadable file |
| `too_large` | `$file` | File over 1 GiB |
| `invalid_item` | `$file` | testset.json entry with no `file`, or a path that leaves the testset folder |
| `no_decoder` | `frame` | No `xi.image.decode` provider is loaded |
| `decode_failed` | `frame` | The decoder rejected the bytes (corrupt file, unsupported format) |

## Item list

- **Testset**: when `<path>/testset.json` exists, or `path` names that file,
  the list is its `items`, in file order. Files on disk that are not listed are
  ignored. A listed file that is missing stays in the list, keeping indices
  aligned with testset.json, and faults when it is emitted.
- **Folder**: otherwise every `.png .bmp .jpg .jpeg .tif .tiff` file under
  `path`, recursively, sorted by relative path (byte order of the UTF-8 path).
  Items have no label.
- **`pattern`** narrows either list: a glob with `*` and `?`, ASCII
  case-insensitive, matched against the file name, or against the whole
  relative path when the pattern contains `/`. Invalid testset entries stay
  listed so they get reported.

A relative `path` resolves against the **project folder** (the parent of this
instance's `instances/<name>/` folder), so `assets/testsets/<name>` works as
written. Without a project it resolves against the backend's working directory.
The list holds at most 1,000,000 items. A larger folder is truncated with a
warning. Path or pattern changes rescan immediately. Use `rescan` after editing
files on disk.

Decode goes through the `xi.image.decode` capability. Add an `imgcodec`
instance to the project or start the backend with `--autoload-lib`. The
current provider (`imgcodec`, stb_image) does not decode TIFF, so `.tif` items
fault with `decode_failed` until a provider that does is loaded. 16-bit files
arrive as 8-bit.

## Driving

All three modes share one cursor. `position` is the next item, and `current` is
the last emitted item.

- **Pack door tick** (`xi::use("src").process(pack)`): emits the next item. An
  i64 `index` entry in the tick pack emits that item instead. The door output is
  empty and the item arrives as the next trigger, as with `record_replay`.
- **Exchange**: commands below. `next` and `seek` emit immediately.
- **Timed**: set `fps` > 0 and send `start`. A worker emits at that rate until
  `stop`, `fps` 0, or the end of the list when `loop` is off. Use trigger-only
  dispatch (`start {fps:-1}`) so the inspection runs once per item.

## Config (`set_def`, exchange `configure`)

| Key | Default | Effect |
|---|---|---|
| `path` | `""` | Folder, testset folder or testset.json path |
| `pattern` | `""` | Optional glob (see above) |
| `loop` | `false` | Wrap to item 0 after the last item |
| `fps` | `0` | Timed-mode rate after `start` (max 1000). 0 = on demand only |

A key with the wrong type rejects the whole call. `set_def` returns false, and
`configure` replies `error:"wrong_type"` with `key`.

## Exchange

Every reply carries the status fields: `path pattern loop fps mode root name
description total position current current_file current_label streaming frames
faults missing invalid truncated list_error warnings decoder`.

| Command | Args | Reply extras |
|---|---|---|
| `status` / `get_status` | — | — |
| `list` | `offset` (0), `limit` (200, max 5000) | `items: [{index, file, label, state, error?}]`, `state` is `ok`, `missing` or `invalid` |
| `next` | — | `ok`, `emitted: {index, file, label, fault?}`. Fails with `reason` `end`, `empty` or `no_list` |
| `seek` | `index`, `emit` (true) | As `next`. With `emit:false` only the cursor moves. `reason:"out_of_range"` leaves it unchanged |
| `rewind` | — | Cursor to 0, nothing emitted |
| `rescan` | — | Re-reads the folder or testset.json and resets the cursor |
| `configure` | `path`, `pattern`, `loop`, `fps` | As `set_def` |
| `start` / `stop` | — | `start` fails with `reason:"fps_not_set"` when `fps` is 0 |

`status`, `get_status` and `list` are `readonly_commands`, so an observer seat
may send them.

## Cost and threading

Per frame the source reads the file once and adopts the decoder's blob
into the emitted pack (@4-only hosts copy it). It has no preload and no cache. The host
serializes `process`, `exchange` and `set_def`. The timed worker shares the list
and cursor under one mutex. An emission works on a snapshot of the list, so a
rescan during a decode is safe.

## UI

`ui/index.html` shows the source settings, the current item, Prev / Next /
Rewind / Start / Stop, and a paged item list. Click a row to seek to it. The
panel refreshes from exchange replies and has no polling. Use Refresh to update
it while timed mode runs.

## Tests

- ctest `folder_source_test` (toolbox build): real DLLs and generated
  fixtures, including a non-ASCII folder, labels, missing, invalid and corrupt
  items, seek, loop and end, timed mode, a concurrency hammer, no decoder, and
  pool balance.
- Example: `python tools/run_qa.py example_folder_source` ([example/](example/README.md)).
