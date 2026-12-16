# xi.fault/1

A fault is a normal sealed pack. Presence of `$fault` signals failure even
if malformed. Writers supply a string reason code, optional string
`$fault_key` for the offending key and optional string `$fault_detail`
for a human explanation. Null handles are reserved for hard internal
failure. A valid NG inspection is a verdict, not a processing failure.

```cpp
if (!in.has("frame")) {
    out.fault(xi::contract::kMissingInput, "frame", "expected an image");
    return;
}
```

Use [SDK reason codes](../../backend/include/xi/xi_contract.hpp) for
contract violations such as `missing_input` and `wrong_type`. Other
failures can have producer-specific codes. Check `is_fault()` before
reading data. A [report](report.md) status can mirror this signal.

When `xi::use(name).process()` gets no result, the host side makes the fault: `$fault` is
one of the `instance_*` codes ([list](../guides/write-a-script.md#what-process-returns-when-there-is-no-result)),
`$fault_key` and `$src` are the instance name. A pack without entries is not a fault: the
plugin ran and had nothing to return.

In a script, `if (!pack)` is true for an empty pack and for a fault; `valid()` is true for a
fault, so it is the check for code that forwards packs.

`$src` identifies the immediate producer. `$prov` lists hops oldest
first, separated by `/`. On the process path the host short-circuits
a fault input, minting a new fault with the hop appended, preserving
reason, key, detail and available `$origin`, `$seq`, `$channel`, `$stream`, `$part`
and `$eof` metadata. See [pack mechanics](../internals/pack-plane.md).

The **producer** stamps `$seq` (i64) before sealing a pack for a sink.
Use `xi::run_id()` for the run's arrival identity. The host orders
delivery (under `result_order: "arrival"`) and does not stamp a sealed pack. A camera's plain `seq`
counter is independent. Preserve correlation on diagnostic output too.
