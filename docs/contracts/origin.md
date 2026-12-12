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

## S2 adoption checklist

This is a convention. Filtering and automatic forwarding are pending.

* `record_save` must skip or segregate non-live saves. It writes files
  through its pack door even though it lacks the ordered `sink` flag.
* `expose` is the ordered display sink. Preserve the tag for viewers
  and ensure downstream HMI counters exclude non-live results.
* `data_output` has a stub save operation. Apply the rule when enabling
  actual writes. Future PLC/comms sinks must suppress production signals.
  There is no production PLC sink in toolbox.
* On the source side, `cache` replay and `record_replay` need to mark
  re-emissions. Until producers and sinks adopt this convention, do not
  assume replay is isolated from live outputs.
