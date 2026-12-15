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
    configs/<sha256>.json    a config snapshot (xi.bundle-config/1)
    defs/<sha256>.json       the effective def of one instance or param
    scripts/<source_hash>/   the script's source tree
```

Every file in `frames/`, `configs/` and `defs/` is named after the SHA-256 of its bytes
and stored once: a thousand frames of one config name one snapshot, and workflows that
share a source share the frame. `<source_hash>` is the
[history](../reference/ws-protocol.md#config-history-and-rollback)'s hash of the tree: for
each file in path order its name, `\0`, its size in decimal, `\0`, its bytes. The folder
can move. One writer per folder at a time; a later session appends to it.

**Crash safety.** A file is complete on disk (temp file, flush, rename) before the record
that names it is appended. So a crash leaves at most a last line that is not valid JSON
and files no record names. A reader must report a line it cannot parse as a torn record
and check each file against its name. A writer that opens a folder ends a torn last line
before it appends.

## records.jsonl

Every record has `type`, `boot_id`, `seq` and `ts_ms` of the host event it comes from. A
reader ignores types and fields it does not know.

| `type` | Fields |
|---|---|
| `frame` | `result`: the [`run_result`](../reference/ws-protocol.md#event--backend-to-client) body unchanged (`code`, `msg`, `source`, `workflow`, `prov {wf_seq, wf_gen, script_generation}`, ...). `frame`, `config`: hashes. `skip`: why there is no frame or config. `note`: detail |
| `config` | `target`, `op`, `def_gen` of a config change. A change that landed while a frame ran explains why that frame gives another code later |

There is one `frame` record per live result, also when its image was not saved:

| `skip` | Meaning |
|---|---|
| `overload` | the writer was too far behind |
| `no_pack` | the script attached no pack |
| `pack_expired` | the host no longer held the pack |
| `dropped` | the run never happened: its queue dropped the frame |
| `no_config` | the config could not be resolved (no config history, or pruned) |
| `write_failed`, `shutdown` | not written: disk error, or the writer was stopping |

## configs/*.json (`xi.bundle-config/1`)

```json
{"schema": "xi.bundle-config/1",
 "script": {"source_hash": "<hash>", "main": "inspect.cpp"},
 "targets": [{"name": "det", "plugin": "blob_analysis", "def": "<hash>"},
             {"name": "$param:limit", "plugin": "", "def": "<hash>"}],
 "plugins": [{"name": "blob_analysis", "version": "", "dll_sha256": "<hash>"}]}
```

`targets` is every instance and script param that had a def, from
[`get_config_gen`](../reference/ws-protocol.md#get_config_gen). The defs are the effective
ones: a machine override is already merged in. A script-declared instance has no plugin.
`script` is `null` when the script ran from a prebuilt DLL. `dll_sha256` is `""` when the
DLL could not be read.
