# `cache` plugin — frame ring buffer + replay

The `cache` plugin (class `BufferReplay`, `toolbox/cache/src/cache.cpp`) is the
plugin-side **capture/replay store**. It buffers the last *N* incoming sealed
packs (images + metadata entries) in a bounded ring and re-emits a buffered one
on command, so a script can re-inspect a frame it already saw **without the
source re-grabbing**.

This is the HDevelop-style **hot-param re-inspect loop**: buffer a frame, tune a
`Param`, replay to re-run `inspect()` on the *same* frame with the new value.

Since capture/replay is a plugin (not a host facility), the ring lives entirely
behind the `xi.pack@1` door + `exchange()` surface — **zero core involvement**.

## Wiring

Add an instance of plugin `cache` and feed it live frames from the inspect
script via `xi::use(...)`:

```cpp
// inspect.cpp
XI_INSPECT_ENTRY(t, frame) {
    const std::string src = t.primary_source();      // live source, or "buffer" on replay
    if (src != "buffer")                             // don't re-buffer a replayed frame
        xi::use("buffer").process(t.pack());         // capture the current sealed pack
    // ... inspect t.pack() ...
}
```

The `src != "buffer"` guard is recommended: a replayed pack is emitted with the
cache instance's own name as its emitter (`emit_pack(name(), …)`,
`cache.cpp` `emit_entry_`), so without it every replay re-buffers itself and the
ring fills with duplicates. (The shipped `toolbox/cache/example/inspect.cpp`
omits the guard — fine for its one-shot driver, not for an interactive loop.)

Instance config (`instances/<name>/instance.json` or `project.json`):

```json
{ "plugin": "cache", "config": { "capacity": 16 } }
```

`capacity` (int, default 16; the manifest declares 1..1024 — an out-of-range
value is an `open_project` warning, and the plugin itself only clamps `< 1` to 1)
bounds the ring; the oldest entry is
evicted once it is exceeded.

## Contract

### `process(pack) -> {"buffered": <ring size>}`
RETAINS the incoming sealed pack into the ring (zero pixel copy — a retained
sealed pack keeps itself and its pool image handles alive beyond the frame that
produced it), evicting (= releasing) the oldest beyond `capacity`.

### `exchange({...}) -> get_def()`
Every command returns the post-mutation `get_def()`:
`{"capacity": N, "count": <ring size>}`.

| Command | Effect |
|---|---|
| `{"command":"replay_last","n":k}` | re-emit the last `k` buffered packs (default 1, clamped to ring size), oldest-first, **back-to-back** |
| `{"command":"replay_all"}` | re-emit every buffered pack, oldest-first, back-to-back |
| `{"command":"replay","index":i}` | re-emit the pack at ring index `i` |
| `{"command":"replay_timed","speed":s,"n":k}` | **TIMED replay** — re-emit the buffered packs (all, or the last `k`) on a background thread, paced by the ORIGINAL inter-capture gaps, scaled by `speed` (>1 faster, default 1.0). Returns immediately; `get_def().replaying` is `true` until it finishes |
| `{"command":"stop_replay"}` | cancel an in-flight timed replay |
| `{"command":"clear"}` | cancel any timed replay and empty the ring |
| `{"command":"set_capacity","value":v}` | resize the ring (evicts oldest if it shrinks) |

`get_def()` reports `{"capacity", "count", "replaying"}`; poll `replaying` to
detect when a `replay_timed` run has drained.

### Timed vs back-to-back
`replay_all`/`replay_last` fire as fast as dispatch accepts them — good for the
hot-param re-inspect loop (you want the answer immediately). `replay_timed`
reproduces the **arrival cadence** (each capture's gap, optionally time-scaled) —
good for exercising load/timing behaviour (queue pressure, overflow) against a
recorded traffic shape. Neither reproduces byte-identical ordering; that is
on-disk deterministic replay, a separate feature.

Re-emission re-emits the **same sealed pack handle** (zero copy) through the
pack emit door, with the cache instance's name as the source and a **fresh**
trigger id + `ts = now` (a replay is a new dispatch event, not a byte-copy of
the original arrival — see the record-replay design notes if you need
id/timestamp fidelity, which is a separate feature).

## Reference example

`toolbox/cache/example/` is the runnable reference project:
- `inspect.cpp` — retains each live frame into instance `buffer`
  (`xi::use("buffer").process(p)`), computes a `mean` verdict that depends on
  the tunable `bright_limit` Param, and `push()`es a pack to the `expose` sink on
  channel `"cache"`.
- `driver.py` — end-to-end check: streams the `cam` instance, **stops** it,
  sends `buffer` a `replay_last`, and asserts a further `run_result` arrives —
  with the camera stopped that run can only have come from the ring. Spawns its
  own backend on a free port.

Run it:

```
python tools/run_qa.py example_cache
```

(or `python toolbox/cache/example/driver.py` directly). Ring bounds, eviction,
zero-copy replay and teardown release are covered against the real DLL by
`toolbox/cache/tests/test_cache_pack.cpp` (ctest `cache_pack_test`).

## Scope

The `cache` plugin is an **in-memory** ring — it does not persist to disk and
does not preserve original trigger ids / arrival timestamps on replay. For
on-disk capture and replay use the `record_save` + `record_replay` plugins
(`toolbox/record_save`, `toolbox/record_replay`; regression
`qa/qa_pack_record_replay/`); `cache` covers the practical "buffer the last N
frames and re-inspect" need.
