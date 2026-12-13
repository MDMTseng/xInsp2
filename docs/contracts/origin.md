# xi.origin/1

`$origin` is a top-level string. Absence means `live` for compatibility.

| Value | Meaning |
|---|---|
| `live` | Normal production run |
| `replay` | Reprocessing a buffered or recorded pack |
| `inject` | Manually supplied test input |
| `trial` | UI-only evaluation of draft settings on a cached input |

The source marks non-live input. Producers building downstream packs
must preserve the marker before seal, including on sink pushes. A new
trigger id does not turn a replay into a live run. A sealed pack cannot
be relabelled in place. Trial output stays on the UI channel.

External side effects must skip non-live data or tag it separately so
it never triggers production actions, archives or yield counts. Treat
unknown explicit markers conservatively. Also check [faults](fault.md).

## S2 implementation

| Path | Behaviour |
|---|---|
| `mock_camera`, `synced_stereo` | Live, marker absent |
| `cmd:run` with an injected pack, `json_source` | Stamp `inject`, overriding user input |
| `folder_source` | Stamp `inject` on every frame and fault pack, with `$file` and `$label` from the [testset](testset.md) |
| `record_replay` | Replace any stored marker with `replay`, including on corrupt-file faults |
| WS [`run_result`](../reference/ws-protocol.md) | Copy the trigger's marker into `data.$origin` once per run, including failed and dropped results. Omit it for unmarked packs and triggerless runs |
| `record_save` | Skip non-live before file creation or counting. Set `record_non_live: true` to save tagged XEX1 files |
| `expose` | Display all origins and preserve the field for viewers |
| `data_output` | No pack door or writer. Every save request returns `not_implemented` |

**Cache limitation.** BufferReplay re-emits the original sealed handle.
The frozen blob reader returns borrowed bytes without an adoptable handle.
Until the host supports sharing a blob between builders, check the emitting
cache instance with `t.primary_source()` and set `$origin` to `replay` on
rebuilt packs, as in the [station](../../toolbox/example/inspect.cpp).
Passing the raw cache pack to a writer can still record a replay as live.

Call `builder.inherit_origin(t.pack())` once before sealing each derived pack,
including sink pushes. Use the original trigger across intermediate calls.
Normal `process()` results have no automatic metadata inheritance. The host
copies the marker when short-circuiting a fault. The helper preserves unknown
strings and maps wrong types to the non-live sentinel `unknown`.

The [HMI](../reference/hmi-cards.md) excludes non-live results from yield
and throughput, even when no matching frame is visible. Future PLC sinks
must suppress non-live actions. No production PLC sink ships here.
