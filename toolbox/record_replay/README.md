# record_replay

The replay **source** (docs/new_gen/10 gate P3) — `record_save`'s mirror. Reads
canonical `.xex1` (XEX1-v3) dumps from a directory and emits each one back into
the graph as a **sealed Pack** through the host `xi.pack@1` door, closing the
loop:

```
record_save  (sink):    sealed pack --shared dump-->  <base>.xex1
record_replay (source): <base>.xex1 --shared parse--> sealed pack -> emit
```

## Fidelity (the P3 parity guarantee)

The file is parsed by `toolbox/expose/src/xex1_pack_parse.hpp` — the same
untrusted-disk edge the host-side loader uses (magic/version gate, ingress
canonicalization, tagged entry walk, tag/value agreement + blob-head
validation enforced). Blob entries (`xi/image` included) are rebuilt through the
`xi.pack@4` blob door, byte-identical. The reserved `$channel`/`$seq` entries are restored **first** (from
the frame header the sink lifted them into), then every frame entry in wire
order, each rebuilt by its on-wire `XI_PACK_TAG_*`.

Every emitted pack, including a corrupt-file fault, carries `$origin:"replay"`.
The source replaces any stored marker. Payload entries and pixels retain
their values. A new dump includes the replay marker, so file bytes can differ.
The real-DLL test verifies that record_save skips these packs by default
and writes the tagged bytes when explicitly enabled.

Note on copies: file bytes → pack arena / image pool is one unavoidable ingress
copy (disk bytes are untrusted and pool handles are host-minted); after
`seal()` the pack flows through dispatch zero-copy (handle only).

## Driving model

record_replay is a **pull source**: its `xi.pack@1` door (`XI_PLUGIN_PACK_DOOR`)
is the tick. Each door call (`xi::use("replay").process(pack)` from the script,
or a host tick) replays the **next** file (lexicographic order) by emitting it as
a sealed pack via `new_pack()` + `emit()` — the same emit path mock_camera /
json_source / synced_stereo take. The emitted pack lands as the *next* trigger;
the door's own output pack is empty (the source ack) and the tick input is
ignored. Progress is visible through `get_def` / `get_status`
(`position` / `total`).

Nothing is emitted when `enabled` is false, `dir` is empty, or the files are
exhausted with `loop:false` (the source simply stops). A parse failure
(truncated/forged/tagless-v2-draft file), or an entry that cannot be rebuilt, emits a sealed `$fault` pack instead
(fail loud: code `bad_replay_file`, `$fault_key` `file`, detail = the parser's
reason, plus a `file` entry naming it); the cursor still advances, so one bad
file cannot wedge a replay loop. Pre-v3 files are refused by design — see
`docs/new_gen/13-replay-file-migration.md`.

## Config

| Key | Default | Meaning |
| --- | --- | --- |
| `dir` | `""` | directory scanned for `*.xex1` and a save bundle's `*.xex1z`, `*.xex1j` (non-recursive); of a frame that is there twice only the best |
| `loop` | `false` | wrap to the first file after the last |
| `enabled` | `true` | gate |

Exchange commands: `{"command":"rewind"}` (rescan + restart),
`{"command":"set_dir"|"set_loop"|"set_enabled", "value":...}`, `get_status`.
`{"command":"emit_file","value":"<path>"}` emits that one dump at once, whatever `dir`, the
cursor and `enabled` say, and replies `{"emitted":true,"trigger_id":"<hex>"}` or
`{"emitted":false,"error":"..."}`. The id is new for every call; the `run_result` of that frame
has the same `trigger_id`. With `"sha256":"<hash>"` the bytes it parses must have that hash; of
a [compressed frame](../../docs/contracts/bundle.md#compressed-frames) these are the unpacked
ones. A JPEG frame cannot have it: it is checked against its own checksum, and the reply has
`"lossy":<quality>`. It
emits the whole dump or nothing, no `$fault` pack either: a corrupt file, or an image that
cannot be allocated, is only an error. `the file is missing` means just that; a file that is
there but cannot be opened (in use, a virus scanner) is tried for a second and has its own error.
`tools/xi_repro.py` drives a replay with it.
Every other command replies with the def, which also reflects `position`/`total` for
progress display.

## Tests

`tests/record_replay_pack_test.cpp` (ctest `record_replay_pack_test`); end to
end: `example/` (`python tools/run_qa.py example_record_replay`) and
`qa/qa_pack_record_replay/`.
