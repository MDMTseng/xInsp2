# xi.report/1

[The SDK](../../backend/include/xi/xi_pack_report.hpp) defines an optional
`report` entry containing a nested MessagePack map. Adoption is voluntary.
No toolbox consumer currently requires it.

| Path | Type and meaning |
|---|---|
| `status.state` | String `ok`, `ng`, `na` or `fault`. The reader maps unfamiliar or missing states to `unknown`. |
| `status.value` | i64 verdict index (default 1 for `ok`, explicit for `ng`, 0 for `fault`) |
| `status.msg` | String message, possibly empty |
| `status.elapsed_us` | Optional i64 microseconds, omitted for negative writer arguments |
| `data` | Optional producer-defined map of scalars, maps and arrays |

For example, the following shows the decoded map. The producer defines
the measurement names, units and tolerance representation. The SDK
standardizes no such fields inside `data`.

```json
{
  "status": {"state":"ok", "value":1, "msg":"", "elapsed_us":52},
  "data": {"diameter":{"value":8.03,"unit":"mm","min":7.95,"max":8.05}}
}
```

With `xi::ReportOut`, open `data()` at most once, close it, stamp one of
`ok`, `ng` or `fault` last, then call `finish()`. The reader understands
`na` but the writer has no `na()` helper. A fault also stamps top-level
`$fault` and mirrors the detail (or code) into `msg`. Check
`xi::ReportIn::is_fault()` even when `has_report()` is false. Status and
data views borrow the input pack and missing fields are optional.
Keep images and overlays outside the report.
