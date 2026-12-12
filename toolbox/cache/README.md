# cache (BufferReplay)

Replay as plugin composition: the plugin-side buffer/replay store. Its
`xi.pack@1` door (`process(PackIn&, PackOut&)`) **retains** the incoming sealed
pack in a bounded ring; an exchange command re-emits a buffered pack with a
fresh trigger id so the script re-runs on it — the HDevelop-style hot-param
loop (buffer a frame, tune a Param, `replay_last` to re-inspect the SAME frame
with the new value, no camera re-grab).

```cpp
// in the inspect script
XI_INSPECT_ENTRY(t, frame) {
    auto p = t.pack();
    xi::use("buffer").process(p);   // retain this frame's sealed pack (no pixel copy)
    // ... inspect with a tunable xi::Param ...
}
// then, from the UI / a driver (cmd as an OBJECT, not a string):
//   exchange_instance("buffer", {"command":"replay_last"})
```

## Open payload, typed control surface

cache replays **whatever** pack it captured — it is producer-agnostic by design,
so the buffered payload is an **open schema** (docs/new_gen/02, like
`record_save` / `expose`). There is deliberately no typed view over the buffered
data.

What *is* a fixed, declarable vocabulary is its **command** surface, its ring
**config**, and the small capture **ack**.

## Keys — one source of truth

Every control key is named **once** in [`src/cache_keys.h`](./src/cache_keys.h);
the plugin's own readers and the typed view ([`src/cache_io.h`](./src/cache_io.h))
compile from it.

| Surface | Key | Type | Notes |
|---------|-----|------|-------|
| config  | `capacity`  | int  | ring size (settable; default 16, min 1) |
| config  | `count`     | int  | current ring occupancy (read-only) |
| config  | `packs`     | int  | retained sealed packs (read-only; `== count` since v12 — kept for driver/UI compat) |
| config  | `replaying` | bool | a timed replay is in flight (read-only) |
| command | `command`   | string | `replay_last` / `replay_all` / `replay` / `replay_timed` / `stop_replay` / `clear` / `set_capacity` |
| command | `n`         | int  | `replay_last` count (default 1) / `replay_timed` limit (last n) |
| command | `index`     | int  | **required** for `replay` |
| command | `speed`     | double | `replay_timed` pacing scale (default 1.0; >1 faster) |
| command | `value`     | int  | **required** for `set_capacity` |
| ack     | `buffered`  | i64  | ring size after a capture (the door's output pack) |

Schema version: `xi::cache::kSchemaVersion` (currently **1**). A config built
against a different version is rejected by `set_def`; an absent stamp (legacy
persisted def / the plugin.json default) is tolerated.

## Failure shape

A recognized command missing a required payload fails loud rather than silently
doing nothing:

```json
{ "error": "missing_input", "key": "index", "expected_type": "int" }
```

(`wrong_type` when the payload is present but not a number.) Unknown commands
fall through to `get_def()` — the driver "status" idiom.

## Using it from a driver

`cache_io.h` types the control vocabulary (`Config`, `Command`, `Status`):

```cpp
#include "cache_io.h"

host.set_def(buf, xi::cache::Config().capacity(32));
// hot-param re-inspect: replay the last buffered frame under a new Param
host.exchange(buf, xi::cache::Command::replay_last(1));
host.exchange(buf, xi::cache::Command::replay_timed(2.0));   // paced x2, background

auto st = xi::cache::Status{ host.get_def(buf) };            // capacity/count/packs/replaying
```

The capture ack is a pack: read `buffered` with the pack accessors (e.g.
`xi::use("buffer").process(p).get_i64("buffered")` in a script).

## Pack retention

Since v12 the ring holds ONE currency: every entry is a **retained reference to
a sealed host Pack**.

- **Capture**: the door `retain`s the incoming sealed pack into the ring and acks
  `{buffered: N}`. Retaining a sealed pack keeps it **and its pool image
  handles** alive *beyond the frame that produced it* — the whole point of a
  buffer/replay store on the pack plane.
- **Replay** re-emits the **same sealed pack handle** through the host emit door
  (`emit_pack`) with a **fresh trigger id** — **zero pixel copy**.
  `replay_last` / `replay_all` / `replay` emit back-to-back; `replay_timed`
  replays on a background worker paced by the original inter-capture gaps
  (scaled by `speed`), one loop over the ring in capture order. `stop_replay`
  (and `clear`) cancel it.
- **Eviction / `clear` / `set_capacity` shrink / teardown** all `release` every
  retained pack — dropping the ring's owning ref, which frees the sealed pack
  and its pool buffers when no live consumer remains.

**Zero-copy is proven, not asserted** (`tests/test_cache_pack.cpp`): the
replayed event carries the *identical* handle the ring holds, and
`ImagePool::cumulative().live_now` is **unchanged** across a replay.

### Retention safety

A retained pack outliving its producer is safe by construction:
`ImagePool::release_all_for` (the producer-destroy owner sweep) drops **exactly
one ref per entry** rather than force-freeing — an image a cache pack still holds
(refcount > 1) survives, orphaned to the anonymous owner and freed by its last
holder; the static-teardown `g_image_pool_alive` guard means even a pack
destroyed after the pool is gone releases safely.

The PackRegistry does **not** sweep a consumer's retained refs:
`PackRegistry::release_all_for` reclaims only a creator's leaked seal ref
(`backend/include/xi/xi_pack_abi.hpp:57-70`); every `retain` is an untracked
++rc. A pack-retaining plugin that forgets to release leaks until process exit
(diagnosed via `live_frames()` / the teardown count), so cache releases every
ring entry in `~BufferReplay`, and the `replay_timed` worker releases the refs it
took. The regression test lives in
`backend/tests/test_pack_door.cpp` (owner-sweep section).

## Tests

`tests/test_cache_pack.cpp` (ctest `cache_pack_test`) drives the real DLL:
capture N packs → ring stats + the `PackRegistry` / `ImagePool` oracles climb by
N; eviction and `clear` release; **zero-copy** replay (same sealed handle, fresh
id, stable pool live-count, identical image bytes); and destroy releases
everything back to baseline. (The Record-era `test_cache.cpp` was deleted at
v12.) Run via `ctest -C Release -R cache_pack_test` from the toolbox build dir.

End to end: `example/` (`python tools/run_qa.py example_cache` — asserts a
replay run arrives with the camera stopped).

## Run origin

Replay retains the original sealed handle and marker. Check the cache emitter and stamp `$origin:"replay"` on rebuilt outputs as in the example. Sending the original handle directly to a writer can count replay as live. See the [ABI limitation](../../docs/contracts/origin.md#s2-implementation).
