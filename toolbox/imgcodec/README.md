# xi.imgcodec — the first official lib plugin (capability plane pilot)

This is a **lib plugin** (docs/new_gen/14): a capability provider, **not** a
pipeline stage. It has **no data plane** — it never emits, nothing routes to
it, and it publishes no pack door. On create it registers two capabilities
with the host; consumers never see this DLL or its vtable — they resolve
`host->get_interface("xi.cap", 1)` and **call by capability name** through the
host forwarding funnel (SEH-gated, fault charged to *this* instance, per-thread
reentrancy refused with -5).

## Capabilities

Registry is **name-only**; versioning rides *inside* the request pack:
`$v` (i64, default 1), `$probe: true` (bool) answers `$versions` with no work,
an unsupported `$v` answers a normal sealed `$fault` pack naming the range.

### `xi.jpeg.encode` (versions: 1)

| direction | entries |
|---|---|
| in | `xi/image` blob `image` (1/3/4-channel `u8`), i64 `quality` (optional, clamped 1..100, default = config `quality`), `$v`/`$probe` |
| out | bin `jpeg`, i64 `cache_hit` (1 = served from cache), i64 `encodes` (lifetime encode count), i64 `hits` |

**Dedup memo cache** — keyed by the image's *content* identity (FNV-1a over
pixels + dims) + quality, FIFO-bounded by config `cache_max`. The same sealed image requested by N consumers is encoded
**once**; everyone gets byte-identical bytes. `exchange {"command":"stats"}`
exposes `encodes` vs `hits` so tests can *prove* dedup.

### `xi.image.decode` (versions: 1)

| direction | entries |
|---|---|
| in | bin `data` — PNG / JPEG / BMP / TGA / GIF / PSD / HDR / PIC (stb_image); optional i64 `raw` (1 = keep the file's native channel count) |
| out | `xi/image` blob `image` (1/3/4-channel `u8`) + i64 `w` / `h` / `c`; with `raw:1` a 2-channel gray+alpha file comes back as bin `pixels` + `w`/`h`/`c` instead (without `raw` it is re-decoded to RGB) |

The host's former `read_image_file` slot was **evicted at v12 (THE CUT)**; this
capability is its replacement: the host's image-file loader delegates decode
here (stb fallback when no provider is live) and passes `raw:1` so the eviction
is byte-for-byte (`cap_imgcodec_host_test`).

## Encoder choice

`xi::encode_jpeg` (`backend/include/xi/xi_jpeg.hpp`): libjpeg-turbo's direct
SIMD path when built with `-DXINSP2_HAS_TURBOJPEG=ON` (the SAME opt-in the
backend uses; wired in `toolbox/CMakeLists.txt`), else stb_image_write
(vendored, compiled in via `backend/src/stb_impl.cpp` — the record_save
pattern; deterministic bytes, zero external dependencies).

polaris2 ENCODE eviction: the SIMD encoder **left core and landed here**. The
host's preview `compress_sink` delegates to `xi.jpeg.encode`, so consolidating
turbojpeg into this lib plugin keeps preview-encode perf parity with the old
in-core path — and at v12 core drops `XINSP2_HAS_TURBOJPEG` entirely, leaving
`imgcodec` the sole encode engine. Same key/params as the core encoder ⇒
byte-identical output engine-for-engine; the swap is invisible to consumers —
the point of the capability boundary.

## Contracts

- **Thread-safe by contract**: the funnel does not serialize handler calls.
- **Fail-loud**: missing/mis-typed inputs answer a sealed `$fault` pack
  (`missing_input` / `wrong_type` / `encode_failed` / `decode_failed` /
  `unsupported_version`); `XI_PACK_NULL` only on hard internal failure.
- **Needs `xi.pack@4`** (the blob door): a host without it gets no
  capabilities registered (status line says so).
- **`on_fault: refuse`**: a faulted codec quarantines (consumers see -3)
  rather than serving from possibly-corrupt state; re-commit config to
  re-enable.
- Unregisters on destroy; the host's owner sweep backstops it regardless.

## Config and commands

| key (`set_def`) | default | effect |
|---|---|---|
| `quality` | 85 | JPEG quality when a request carries none (clamped 1..100) |
| `cache_max` | 32 | dedup memo cache capacity (entries, FIFO; min 1) |
| `encode_max_concurrent` | 0 | cap on simultaneous real encodes (0 = unlimited; cache hits never wait) |

`exchange`: `{"command":"stats"}` → `{encodes, hits, decodes, cache_entries,
registered}`; `{"command":"clear_cache"}` → `{ok:true}`.

## plugin.json markers

`"lib": true` is informational: create **one** instance; don't wire it into any
pipeline. `"autoload": true` marks it eligible for machine-level autoload (only
when the deployment opts in with `--autoload-lib` / `XINSP2_AUTOLOAD_LIB`).

## Tests

ctest (toolbox build dir): `cap_imgcodec_test` (dedup + round-trip against the
real DLL), `cap_imgcodec_host_test`, `cap_jpeg_encode_host_test`; live service:
`qa/qa_cap_imgcodec/`, `qa/qa_cap_imgcodec_autoload/`, `qa/qa_jpeg_preview/`;
example: `python tools/run_qa.py example_imgcodec`.
