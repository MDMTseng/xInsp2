# data_output

An **example** plugin that models the *config/command surface* of a results
writer — nothing more. It exposes an `output_dir` / `format` / `auto_save`
config def via `get_def`/`set_def` and answers a small `exchange` command set.

## Stub status

`save` is **not implemented**. It does not write any file. Instead of returning
a success-looking def (which would silently lie to a caller/UI), the `save`
command returns the framework's structured error shape:

```json
{"error":"not_implemented","key":"save"}
```

built via `xi::contract::fault_json` — the same reason-code vocabulary used for
contract failures elsewhere, so a UI/driver sees one error shape across channels.

If you need results actually persisted to disk, use the **`record_save`** plugin,
which is the real writer. `data_output` exists only to demonstrate the config and
command surface a writer-style plugin exposes.

This plugin has **no data plane by design** — it publishes no `xi.pack@1` pack
door (`XI_PLUGIN_PACK_DOOR`) and overrides no `process()`, so there is nothing
to walk. For the generic-sink reference — a plugin that walks any producer's
pack with zero producer knowledge — see the **`expose`** plugin
(`toolbox/expose/src/expose.cpp`); for the real disk writer see `record_save`.

## Config (`get_def` / `set_def`)

| key          | type   | default    |
|--------------|--------|------------|
| `output_dir` | string | `./output` |
| `format`     | string | `csv`      |
| `auto_save`  | bool   | `true`     |

## Commands (`exchange`)

| command          | behaviour                                             |
|------------------|-------------------------------------------------------|
| `get_status`     | returns the current config def                        |
| `set_output_dir` | applies `output_dir`/`format`/`auto_save` from the payload, returns the def |
| `save`           | returns `not_implemented` (see above)                 |
| anything else    | `{"error":"unknown command"}`                        |

## Run origin

There is no pack door or external write. The save stub refuses every origin, so there is no non-live opt-in. Use `record_save` for tagged archives.
