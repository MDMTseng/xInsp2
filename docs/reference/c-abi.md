# C ABI — plugin exports + host services

The complete, stable C contract between the host and a plugin DLL. Two halves:
the **exports a plugin provides** and the **`xi_host_api` services the host hands
back**. Canonical source: `backend/include/xi/xi_abi.h` (C) + the
`XI_PLUGIN_IMPL` macro in `xi_abi.hpp` (C++ helper). Pure C, so it stays stable
across compilers and versions.

You normally write a C++ class and let `XI_PLUGIN_IMPL` generate the C exports —
see [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) for the task tour;
this page is the exact contract.

---

## 1. Plugin exports

Every plugin DLL exports five mandatory C functions, plus the `xi.pack@1`
data-plane door:

```c
void* xi_plugin_create(const xi_host_api* host, const char* name);
void  xi_plugin_destroy(void* inst);
int   xi_plugin_exchange(void* inst, const char* cmd, char* rsp_buf, int rsp_buflen);
int   xi_plugin_get_def(void* inst, char* buf, int buflen);
int   xi_plugin_set_def(void* inst, const char* json);
/* data plane (v12): resolved by the host, NOT a fixed export — see §6.1 */
const void* xi_plugin_get_interface(const char* id, uint32_t version);
```

`XI_PLUGIN_IMPL(YourClass)` generates the five mandatory exports (plus the
`xi_plugin_abi_version` stamp — see §4); `XI_PLUGIN_PACK_DOOR(YourClass)`, placed
after it, generates `xi_plugin_get_interface` and wires the `xi.pack@1` door. A
class with these members:

```cpp
class MyPlugin {
public:
    MyPlugin(const xi_host_api* host, const char* name);
    void        process(xi::PackIn& in, xi::PackOut& out);   // the xi.pack@1 data-plane door
    std::string exchange(const std::string& cmd);
    std::string get_def() const;
    bool        set_def(const std::string& json);
};
XI_PLUGIN_IMPL(MyPlugin)                            // create/destroy/exchange/get_def/set_def
XI_PLUGIN_PACK_DOOR(MyPlugin)                       // publishes the xi.pack@1 door (§6.1)
```

(THE CUT (v12) deleted the Record `process` path — `xi_plugin_process` and the
`xi_record` containers are gone; the pack door is a plugin's sole data plane.)

Image sources are ordinary plugins too — they seal a frame pack and emit it via
`xi_pack_v1::emit_pack` (SDK: `xi::Plugin::emit(std::move(pack))`) from a worker
thread (see the `mock_camera` plugin); there is no separate source interface or
pull/`grab` model.

**Optional — why a call failed.** The exports above never let an exception or a crash
out of the plugin: they return their failure value (`""`, `-1`, `XI_PACK_NULL`, a null
instance). So that the host can tell a crash from a refusal, `XI_PLUGIN_IMPL` also
exports

```c
int xi_plugin_take_fault(uint32_t* code, char* what, int len);
/* 0 = the export returned normally, 1 = C++ exception (`what`), 2 = hardware fault (`code`) */
```

The host asks on the calling thread after a failure value (and after `commit`, which has
none) and handles the fault exactly like one it caught itself: error reply, health row,
`crash_count`, `on_fault`. This works for `/EHa` and `/EHsc` builds alike. The export is
additive (no ABI bump); a plugin built with an older SDK lacks it and, if built `/EHa`,
still hides a crash behind the failure value until it is rebuilt. A `catch (...)` in your
own code under `/EHa` also swallows hardware faults; catch `std::exception` subclasses
you expect instead. A plugin with a private C runtime (`/MT`) reports a hardware fault as
"non-std exception".

**Optional (ABI v7) — frame-perfect config swap.** A heavy-resource plugin (one
that loads big assets — model weights, templates, calibration — on a config
change) can opt into a two-phase swap so the load never stalls the pipeline:

```c
int  xi_plugin_prepare(void* inst, const char* def_json, const char* folder);  /* 0 = ok; def_json NULL = drop staging (v13) */
int  xi_plugin_commit(void* inst);                                             /* 0 = live (v13; was void) */
```

Override `prepare()` / `commit()` on your class and add `XI_PLUGIN_STAGED(MyPlugin)`
*after* `XI_PLUGIN_IMPL`. `prepare()` loads the new config's assets into a
**background staging slot**; the host calls it **UNGATED** (concurrent with
`process()`), so it must touch **only** the staging slot — never live state.
`commit()` then **atomically swaps** staging → live; the host calls it **gated**
(serialized vs `process()`, and under `commit_group` after draining dispatch).
`commit()` returns `bool` (export: `int`, 0 = live; v13). `false`, an exception or a
crash fails the commit; the reply carries the commit's own fault. The host then calls
`xi_plugin_prepare(inst, NULL, NULL)` (SDK: `bool drop_staged()`, which a staged plugin
**must** override — the default answers "not dropped", and `XI_PLUGIN_STAGED` fails to compile without the override) so the plugin forgets the staged
def; the def's assets stay pinned until that returns 0. The host never calls the commit
hook again until a fresh `prepare` succeeded: a commit spends its prepare before the
hook runs. A replacement `prepare` makes the earlier one ineligible before it starts; if it
fails, the host asks for a drop and keeps the assets of both defs pinned until the plugin
acknowledges. A crash in `commit()` (also from a `/EHsc` plugin) or in the drop is caught;
the commit's fault is the one reported. Staging is also dropped when the live def changed
after the prepare (a `set_def`, a def-changing exchange, including one a script sent while
something is staged): checked at commit, after the drain, from a revision the adapter
keeps, independent of the config history. A `commit_group` target with nothing freshly
prepared is a no-op: its hook is not called and its state (a quarantine too) stays. A replacement prepare cancels the earlier one as soon as
it starts, before its assets are checked (in the adapter and in the host's record). A
script instance's prepare belongs to the script load it was made on: after a reload it
must be prepared again; its assets stay pinned through the commit hook and the readback. A `commit_group` proves a target only with a fresh prepare;
the host no longer compares `get_def()` with the prepared def. Report in
`get_def()` what `commit()` made live.

**Hot-path cost (flagged).** While a prepare waits for its commit — from
`prepare_instance` until `commit_group`, possibly minutes — every script
`use(name).exchange()` on *that* instance makes two extra `get_def()` calls (before and
after) and one string compare, to tell whether the exchange moved the live def. Both are
needed: comparing only with the def at prepare would count a plugin that normalizes its
def as "moved" and make every commit fail. Other instances, and an instance with nothing
staged, pay nothing. The run watchdog adds, per inspect, one atomic CAS and three
atomic stores to arm a slot, and per staged delivery one atomic store of an interned
output-name id (a `thread_local` string compare on a repeated name).
Canonical pattern: hold the live config in a `std::atomic<std::shared_ptr<const
T>>` that `process()` reads lock-free, `prepare()` builds a new one, `commit()`
swaps the pointer. A plugin that omits these falls back to gated `set_def`
(prepare) / no-op (commit), so simple plugins need neither. The orchestrator
drives them via `prepare_instance` + `commit_group` → `reference/ws-protocol.md`,
`roadmap/config-bundles-and-orchestration.md`, and `toolbox/config_swap_probe/`.

*(THE CUT (v12) also deleted the optional `xi_plugin_record_schema` export —
the OQ-7b static Record field contract went with the Record plane and
`xi_record_schema.hpp`. The host no longer resolves the symbol; a plugin's
declared key/type contract now lives in `contract/plugins/<name>.decl.json`
and the codegen'd key headers.)*

**Optional — the plugin capability door `xi_plugin_get_interface` (polaris2
wave-2).** The **symmetric mirror** of the host's `get_interface`: a plugin
exports this to publish its OWN capabilities to the host, resolved via
`GetProcAddress` exactly like `prepare`/`commit` (ABI-additive —
the frozen `xi_host_api` is untouched):

```c
const void* xi_plugin_get_interface(const char* id, uint32_t version);
```

The host probes `xi_plugin_get_interface("xi.pack", 1)` → `const
xi_pack_proc_v1*` to learn a plugin does **pack-in/pack-out** on the v3
keyed-buffer Pack plane; `NULL` means the capability is absent (a plugin with no
data plane exports the symbol not at all, or returns `NULL` for that id). This is the
[synthesis §3](../new_gen/polaris2/00-synthesis.md) "pure door" dry run — a
plugin capability reached ONLY through a door rather than a new fixed export.

The matching **host** side is `get_interface("xi.pack", 1)` → `const
xi_pack_v1*`: the Pack value-type ABI (build / read / retain-release / emit a
Pack, all through an OPAQUE `xi_pack_handle` + accessor functions, never raw
struct layout). A pack plugin does NOT write these by hand — it overrides
`process(xi::PackIn&, xi::PackOut&)` and publishes the door with
`XI_PLUGIN_PACK_DOOR(Class)` after `XI_PLUGIN_IMPL`. Since THE CUT (v12) deleted
the Record `process` path, this door is the plugin's sole data plane. A contract failure
(missing/wrong entry) is a normal sealed pack stamped with a `$fault` reason
code (`contract/canonical-profile-notes.md` § "Pack-shaped fail-loud"), not
`XI_PACK_NULL` (which is reserved for a hard internal failure). The exact
vtables (incl. the capability plane that rides the same door) are in **§6**
below; see also `docs/new_gen/07-uniform-keyed-buffer-plane.md`,
`docs/new_gen/08-polaris2-main-plan.md` (Wave 2), and the pilot pair
`toolbox/mock_camera` (pack-mode emit) + `toolbox/blob_analysis` (pack door).

### Lifecycle

```
scan plugin.json → LoadLibrary → resolve exports → ABI-version load gate (§4)
  → xi_plugin_create(host, name)              once per instance
  → xi_plugin_set_def(saved_config)           if persisted
  ── per cycle: process (xi.pack@1 door) / xi_plugin_exchange ──
  → xi_plugin_get_def(buf,len)                on project save
  → xi_plugin_destroy(inst)                   on remove / close / shutdown
```

The plugin **survives script reload** (only the script DLL reloads).

---

## 2. Function-by-function contract

**`xi_plugin_create(host, name)`** — once per instance. Cache `host`; `name` is
the instance name (`"cam0"`). Return your opaque instance pointer. The macro
wraps it in `try { … } catch (…) { return nullptr; }`, so a throwing constructor
fails the load cleanly (host logs "factory returned null", skips the instance,
the project still opens).

**`xi_plugin_destroy(inst)`** — mirror of create; free what create allocated.

> **Exceptions never cross the ABI boundary.** `XI_PLUGIN_IMPL` (and
> `XI_PLUGIN_STAGED`) wrap **every** per-call export body in `try { … } catch
> (…)`, so a C++ exception thrown from your `process` / `exchange` / `get_def` /
> `set_def` / `prepare` / `commit` / destructor is caught **inside the plugin's own
> runtime** and converted to a safe sentinel — the host is never unwound through.
> This matters most for a **prebuilt** plugin built against a different MSVC runtime
> than the host: unwinding a C++ exception across the DLL boundary is UB, and this
> in-plugin catch is what makes the boundary effectively `noexcept`. On a caught
> throw: the pack door returns `XI_PACK_NULL` (hard failure), `exchange`/`get_def` return an empty
> result, `set_def`/`prepare` return the "rejected" sentinel, and the throw is
> logged to stderr. It is still a **bug** to throw out of an export — this is
> defense-in-depth, not a supported error channel; return a clean error/`false`
> instead. (The host ALSO guards its own call sites, so a same-runtime throw was
> already survivable; this closes the cross-runtime UB gap.)

**The pack door — `process(PackIn&, PackOut&)`** — the hot path, once per cycle.
It is published by `XI_PLUGIN_PACK_DOOR` and invoked through
`xi_plugin_get_interface("xi.pack", 1)` → `xi_pack_proc_v1::process` (a borrowed,
sealed input pack in; a new sealed output pack out), **not** a fixed `xi_plugin_*`
export.
- **Read** entries by key through `PackIn`. `in.image_blob("frame")` returns a
  zero-copy `xi::ImageBlobView` over an `xi/image` blob (dims + `dt` + a borrowed
  payload span, valid for the call); `in.blob(k)` is the raw descriptor+payload
  view; `in.i64_or` / `in.f64` / `in.str` / `in.bin` / `in.mp` read the typed
  scalars and nested trees. Getters are **fail-closed** — absent or wrong-tag ⇒
  `nullopt`, never coerced.
- **Build** the output through `PackOut`. The zero-copy image path is
  `out.blob_mint(desc, desc_len, payload_len, &payload)` → fill the payload in
  place → `out.adopt_blob(k, h)` → `image_release(h)` your mint ref;
  `out.blob(k, desc, desc_len, payload, n)` is the copying convenience.
  `out.i64` / `out.f64` / `out.str` / `out.boolean` / `out.bin` /
  `out.mp` add typed entries. The door seals it into a **new** `xi_pack_handle`
  the host takes ownership of (and releases).
- **Don't release the input handle** (host owns it for the call) **or the output
  handle** (host owns it after return). A contract failure (missing input, wrong
  type) is a normal sealed pack carrying a `$fault` entry (`out.fault(code, key,
  detail)`); `XI_PACK_NULL` is reserved for a hard internal failure.

Zero-copy: a plugin that **produces new pixels** writes them straight into a
minted blob payload (`blob_mint` → `adopt_blob`), so nothing is memcpy'd on the
way out. To forward an unchanged input blob, pass the borrowed
`PackIn::Blob::handle` to `out.adopt_blob(k, b->handle)` on @5 (§6.1c).
When the handle is null on @4, copy with
`out.blob(k, b->desc, b->desc_len, b->payload, b->payload_len)`.

**`xi_plugin_exchange(inst, cmd, rsp, len)`** — generic JSON-in/JSON-out RPC, for
UI button clicks and `xi::use("name").exchange(...)`. Return `> 0` = bytes
written (excl. NUL); `< 0` = buffer too small, `|value|` = bytes needed. Since
v13 the plugin **keeps** that reply and the host calls again with `cmd == NULL`
and a big enough buffer to take it, so the command runs once (`XI_PLUGIN_IMPL`
does this; a hand-written export returns 0 for a `NULL` cmd it has nothing for).
Rules for the kept reply: it belongs to the calling **thread**, and the fetch
comes next on that thread. One reply is pending per thread: a new command drops
an unfetched one. `exchange(inst, NULL, NULL, 0)` drops it (the host calls this
when it cannot allocate the buffer). A fetch on another thread gets 0. The same
rules hold for `xi_script_exchange_instance` and the script's `xi::use(name).exchange`;
a fetch with nothing kept answers **0** (an empty reply) everywhere. One implementation serves every
producer and consumer: `xi_kept_reply.hpp`. The script surfaces answer with named codes
(`XI_USE_*` in `xi_abi.h`: `ENOENT` -1, `ECRASHED` -2, `EQUARANTINED` -3, `ENODOOR` -4,
`ESINK` -5, `EOFFTHREAD` -6, `EHELD` -7, `ENOTTAKEN` -8); a crashed exchange is
`ECRASHED` (not a name miss) and a held instance is `EHELD` for process, push and
exchange alike. A kept reply's `-size` never falls in that range: every caller starts
with a `kExchangeInitialCap` (64 KiB) buffer, checked by a `static_assert`. Convention: return the post-command `get_def()` so a UI/script gets a
single mutate-and-observe round-trip. For the unknown-command fallthrough use
`xi::Plugin::exchange_unknown_command(name)` → `{"error":"unknown_command",
"command":"<name>"}` (a misspelled command otherwise looks like a successful
no-op).

**`xi_plugin_get_def`** — persisted config read (on save). Same `<n / -needed>`
byte-count return contract as `exchange`. **`xi_plugin_set_def`** — config write
(on load / `cmd:set_instance_def`) — returns **`0` on success, `<0` on failure**;
it is NOT a byte count (the `XI_PLUGIN_IMPL` macro maps `bool set_def` → `0`/`-1`).
Keep the JSON small (hundreds of bytes); for bigger data use
`host->instance_folder()`.

---

## 3. The host API — `xi_host_api`

The host hands every plugin a `const xi_host_api*` at construction; null-check
tail fields (an older host may leave them `nullptr`). New capabilities arrive as
carved `get_interface` interfaces, not new struct fields (§6).

| Group | Fields | Notes |
|---|---|---|
| Image pool | `image_create` / `image_addref` / `image_release` / `image_data` / `image_width`/`height`/`channels`/`stride` | Refcounted opaque `uint64` handles; see below. `image_data` returns `const uint8_t*` since v13: write a fresh output through `xi.imaging_rw@1.image_write`. |
| Logging | `log(level, msg)` | 0=debug … 3=error → backend stderr. Any thread. SDK: `xi::Plugin::log_debug/log_info/log_warn/log_error(msg)` cover all four levels. |
| Status | `set_status(source, text)` | Push a status line to the FE status channel → `reference/ws-protocol.md`. |
| Instance | `instance_folder(name, buf, len)` | Per-instance scratch dir, created before `create()`; never auto-deleted. **UTF-8** since v13: size buffers in bytes, decode before a wide Windows API (SDK: `xi::Plugin::folder()` returns a `std::filesystem::path`). |
| Binary push (v8) | `emit_binary(data, len)` | Push an opaque binary frame straight to connected WS clients. The host is a dumb byte pipe — the **frame format is the plugin's contract with its UI** (self-describe: channel/key + payload). Intended for the `expose` plugin shipping one atomic `XEX1` frame (values + JPEG images) per channel (no base64, no poll). Thread-safe from a worker; null on a pre-v8 host. SDK: `xi::Plugin::emit_binary(...)`. See `toolbox/expose`. |
| Preview | `xi.preview@1` → `compress(px, w, h, c, quality, out, cap)` | Returns bytes written, negative required capacity, or zero. Expose resolves this once for XEX1-v1 and skips image encoding if absent. XEX1-v3 uses `xi.jpeg.encode` with raw fallback. Both paths share imgcodec's content cache. The v9 `compress_image` field was deleted at v13. |
| Capability door (v10) | `get_interface(id, version)` | Resolve a carved, independently-frozen interface (`xi.pack` / `xi.imaging` / `xi.imaging_rw` / `xi.emit` / `xi.log` / `xi.preview` @1, `xi.emit`@2 (scatter-gather owned binary emit), `xi.emit`@3 (the same, **targeted** at chosen WS connection ids — `emit_binary_owned_to`; see `reference/ws-protocol.md` "Seats"), plus the `xi.pack`@4 self-describing blob supplement — §6.1b — and its `xi.pack`@5 superset (borrowed `get_blob_handle`, §6.1c); the retired `@3` answers NULL — and `xi.cap` / `xi.cap.provider` @1, `xi.health` @1 (plugin service self-report, §6.4), `xi.control` @1 (plugin-issued backend commands, §6.5) and `xi.events` @1 (event subscription, §6.6), `xi.asset` @1 (project assets, §6.7), `xi.source` @1 (what a source declares, §6.8); see `get_interface` in `xi_image_pool.hpp:1050-1080`) or the capability planes (§6). The v12 data plane + dispatch verb both ride this door, not a struct field. |

**Dispatch (the pack plane, not a struct field).** A source emits a frame with
`xi_pack_v1::emit_pack(emitter, id, pack, ts)` — the one dispatch verb (v13:
returns `XI_EMIT_OK` or why the frame was dropped, see §6.1), on the
`xi.pack@1` plane resolved through `get_interface("xi.pack", 1)`, not a raw
`xi_host_api` slot. It seals a frame pack and hands it over; the host dispatches
one inspection, and the script reads it via `t.pack()` inside
`XI_INSPECT_ENTRY(t, frame)`. SDK
helper: `xi::Plugin::emit(std::move(pack))` (fills `name()` for you). →
`internals/dispatch.md`, §6.1.

**Image decode is no longer a host slot.** THE CUT (v12) evicted the v1
`read_image_file` field; decoding an image file is now the `xi.image.decode`
capability (provider: `toolbox/imgcodec`, stb_image behind it), reached through
the `xi.cap` funnel (§6.2). The dead `shm_*` block (v6 placeholders) and the
in-process yyjson doc slots (`doc_chunk_*`, `doc_retain`/`release`/`refcount`)
were removed at v11 and v12 respectively.

### Image pool — the refcount contract

Images are **refcounted handles**, never raw `malloc`/`free`. `image_create`
returns a handle at refcount 1 whose pixels are **64-byte aligned but
UNINITIALISED** (CT ruling 2026-07: the size-class recycler — `pixpool` in
`xi_image_pool.hpp` — hands a recycled buffer back as-is, no per-create memset,
so it carries the previous image's bytes; the producer overwrites what it
exposes, and a partial-paint producer must clear the regions it does not
write); `image_addref` increments, `image_release`
decrements (freed at 0; invalid handles are no-ops). `image_stride(h)` is
`width*channels` (no padding — SIMD-safe). Ownership rules:
- **Input pack entries** are borrowed views for the `process()` call; the input
  pack is owned by the host. A handle you hold yourself (e.g. one you created
  with `image_create`) is yours: `image_addref` to share, `image_release` when
  done (at the latest in `destroy`; leaked owner-tagged images are swept then).
- **Minted output blobs**: `blob_mint` returns a handle carrying *your* ref;
  `adopt_blob` makes the pack take its own ref, so release yours right after.
  The sealed output pack itself transfers to the host on return — don't release it.
- Sealed packs are immutable and refcounted like image handles
  (`xi_pack_v1::retain`/`release`).

(The full image table + wiring is generated by `make_host_api()` in
`xi_image_pool.hpp`.)

---

## 4. ABI version + load gate

`XI_ABI_VERSION` is **13** (`backend/include/xi/xi_abi.h`). The struct was
append-only through v5; v6 broke that to remove the retired dispatch fields; v7
added only OPTIONAL *plugin* exports (not `xi_host_api` fields); v8 then v9
**appended** `emit_binary` and `compress_image`; v10 appended `get_interface`
(the capability-query door). v11 took the authorized "retire the monolith"
break — it **removed** the five dead `shm_*` slots and stopped publishing the
whole-table `xi.legacy` view. v12 is **THE CUT**: the Record `process` path is
deleted (a plugin's data plane is the `xi.pack@1` door only), `read_image_file`
is evicted to the `xi.image.decode` capability, and the in-process doc slots +
the record-emit verb are removed. v13 makes pixels read-only, deletes
`compress_image` and the `xi.pack@1` image slots, and adds status returns (table
below). Each layout break raised `XI_ABI_MIN_COMPAT`
(now **13**), so **every pre-v13 plugin is refused at load** (rebuild required —
all first-party plugins are rebuildable in-tree). Within the compatible range the
gate only refuses a plugin asking for a *newer* ABI than the host. History:

| ver | added |
|---|---|
| 1 | image pool, trigger bus, SHM (slots removed entirely in v11), `read_image_file` |
| 2 | emit/fetch resource hooks + `set_safe_state` (both removed in v6) |
| 3 | in-process doc allocator `doc_chunk_*` (γ) |
| 4 | in-process doc refcount `doc_retain`/`doc_release`/`doc_refcount` (γ-4) |
| 5 | `emit_trigger_record` — trigger metadata doc (superseded by v6) |
| 6 | dispatch collapsed to a single record-emit host verb (deleted at v12 → `xi_pack_v1::emit_pack`); `emit_trigger`, `emit_resource`, `fetch_resource`, `fetch_image`, `emit_dispatch` REMOVED (no v4 compat — rebuild all plugins). Multi-cam = gathering plugin; replay = the `cache` plugin (`toolbox/cache`, class `BufferReplay`; demo `toolbox/cache/example`). |
| 7 | optional plugin exports `xi_plugin_prepare(inst,def,folder)` + `xi_plugin_commit(inst)` for frame-perfect config swap (opt in via `XI_PLUGIN_STAGED`; prepare ungated, commit gated). PLUGIN exports, not host-api fields — no struct shift, older plugins still load. |
| 8 | `emit_binary(data, len)` appended to `xi_host_api` — plugin→WS binary push (e.g. the `expose` plugin's live `XEX1` frames). Additive (last field); v6/v7 plugins still load on a v8 host. |
| 9 | `compress_image(px,w,h,c,q,out,cap)` appended — host-side JPEG encode through an N-rotate content-hash cache (global dedup). Additive; older plugins still load on a v9 host. |
| 10 | `get_interface(id, min)` appended (last field) — the capability-query door for carved per-capability interfaces (`xi.imaging` / `xi.doc` / `xi.emit` / `xi.log` / `xi.preview` @1). Additive; older plugins still load. |
| 11 | **Layout break** (`docs/internals/adr-001-host-api-freeze.md` Phase 4): the five dead `shm_*` slots removed and the whole-table `xi.legacy` query retired. `XI_ABI_EXPECTED_SIZE` → 176 (22 function pointers); `XI_ABI_MIN_COMPAT` raised 6 → 11, so every pre-v11 plugin is now **refused** (rebuild required). |
| 12 | **THE CUT** (authorized break): the Record `process` path is deleted — a plugin's data plane is the `xi.pack@1` door (`xi_plugin_get_interface("xi.pack",1)` → `xi_pack_proc_v1`) only; the host `process` export and the record-emit host verb are gone (sources emit a sealed pack via `xi_pack_v1::emit_pack`). `read_image_file` evicted to the `xi.image.decode` capability; the in-process doc heap/refcount (`doc_chunk_*`, `doc_retain`/`release`/`refcount`) removed with the Record dispatch path. `XI_ABI_EXPECTED_SIZE` → **112** (14 function pointers); `XI_ABI_MIN_COMPAT` raised 11 → 12, so every pre-v12 plugin is now **refused** (rebuild required). |
| 13 | **Break** (`docs/roadmap/abi-v13.md`, porting: `docs/guides/upgrade.md`): `image_data` (host table and `xi.imaging@1`) returns `const uint8_t*`; `compress_image` deleted (use `xi.preview@1`); `xi.pack@1` loses `builder_add_image` / `builder_adopt_image` / `get_image` (22 entries) and `emit_pack` returns `XI_EMIT_*`; `xi_plugin_commit` returns `int`; `xi_plugin_prepare(inst, NULL, NULL)` drops staging; an exchange reply that does not fit is kept and fetched with `cmd == NULL`; `instance_folder` is UTF-8. Script DLLs: `xi_inspect_entry_tv` / workflow entries take an `int64_t` frame and every script exports `xi_script_abi_version` (checked at load). `XI_ABI_EXPECTED_SIZE` → **104** (13 function pointers); `XI_ABI_MIN_COMPAT` → 13. |

**The load gate** (a plugin failing it is refused at load with a clear error,
then `FreeLibrary`'d):
- **ABI version** — `xi_plugin_abi_version()` is bounded on **both** ends: a
  plugin asking for a version *newer* than the host is refused, and so is one
  *older* than `XI_ABI_MIN_COMPAT` (currently **13** — v13, earlier the v12 CUT, layered on
  the v11 `shm_*` removal). A pre-v12 (or pre-versioning, treated as v1) plugin
  would dereference `xi_host_api` at stale offsets — and speaks the deleted Record
  `process` path — so it is refused rather than loaded with a warning. Bump
  `XI_ABI_MIN_COMPAT` on every future breaking layout change.

(The v3–v11 **yyjson layout** gate — `xi_yyjson_abi()` — was removed at THE CUT
along with the in-process yyjson doc path: the pack plane crosses the ABI as an
opaque handle and needs no layout stamp, so there is no second gate and
`"json_fallback"` no longer applies to a data plane.)

> **Migration note (v6).** "Rebuild all plugins" also covers your **native
> tests**: the plugin certification suite (`xi/xi_baseline.hpp` + `xi/xi_cert.hpp`
> — `xi::baseline::load_symbols` / `run_all`, `xi::cert::certify`) was removed
> with the cert gate. A test that used it must resolve the plugin's C-ABI exports
> directly: `LoadLibrary` the DLL, then `GetProcAddress` for `xi_plugin_create` /
> `xi_plugin_destroy` / `xi_plugin_get_interface` (the `xi.pack@1` door — drive
> `xi_pack_proc_v1::process` for the data plane; + `get_def`/`set_def`/`exchange`
> as needed), and assert behaviour with `xi/xi_test.hpp` (which survives). See
> `sdk/examples/counter/tests/test_counter.cpp` for the pattern.

---

### Bumping the ABI — checklist

Change these together (the ones marked *checked* fail a build or test when missed):

1. `xi_abi.h`: `XI_ABI_VERSION`, and for a break `XI_ABI_MIN_COMPAT` and
   `XI_ABI_EXPECTED_SIZE` (*checked*: `static_assert`s).
2. `test_abi_freeze.cpp` pins and its header comment; `test_golden_plugin.cpp`
   (*checked*).
3. `tools/compat-matrix.json` and the README compatibility table (*checked* by
   `compat_manifest.test.mjs`); `toolbox/_packages/example_pkg/package.json` `abi`
   range (*checked*).
4. The bump table above, `docs/roadmap/abi-vN.md`, `docs/guides/upgrade.md`; an
   interface changed in place only in a break, recorded here (ADR-001 addendum).
5. Version text in `ws-protocol.md` (`XI_ABI_VERSION (**N**)`), `NEXT.md`,
   `repository-map.md` (not checked: search for the old number).
6. Script DLLs follow `XI_ABI_VERSION` through `xi_script_abi_version`; a bump makes
   every script recompile (they are compiled from source on load).
7. External plugins (`xInsp/plugins`, ports) rebuild against the new tree.

The WS protocol version is separate: `xi::proto::kWsProtocolAbi`
(`xi_protocol.hpp`).

## 5. Pack at the boundary

THE CUT (v12) deleted the Record container (`xi_record` / `xi_record_out` and the
in-process yyjson doc). A plugin's data plane is the **Pack**: a sealed,
immutable, refcounted `xi_pack_handle` that crosses the ABI as an **opaque handle
+ accessor functions** — never a raw C struct layout (raw layout + a hot-reload
skew is silent corruption). A source emits one with `xi_pack_v1::emit_pack`; a
processor reads a borrowed input pack and returns a new sealed output pack through
the `xi_pack_proc_v1` door. The full value-type ABI — build / read /
retain-release / emit — is **§6.1** below.

---

## 6. The `get_interface` planes — pack + capabilities (polaris2)

Everything in this section rides `get_interface` in one direction or the other
— **zero new `xi_host_api` slots**, so the host struct and the freeze
guard are untouched. Canonical source: `xi_abi.h` (the vtables) +
`xi_pack_abi.hpp` / `xi_cap_abi.hpp` (the host implementations).

### 6.1 `xi.pack@1` (host door) — the Pack value-type ABI

`host->get_interface("xi.pack", 1)` → `const xi_pack_v1*`. Resolve once (at
`create`) and cache — the vtable address is process-stable. The pack crosses the
ABI as an **opaque handle** + accessor functions (spans in / spans out), never
raw struct layout. Two handle types:

- `xi_pack_handle` — a **sealed, immutable, refcounted** pack
  (`retain`/`release`, the Pack analogue of `image_addref`/`image_release`).
  `XI_PACK_NULL` = no pack / hard failure.
- `xi_pack_builder` — a pre-seal, single-owner builder; `builder_seal`
  **consumes** it into a pack handle (refcount 1, caller owns);
  `builder_abandon` drops an unsealed one (releasing any handles it minted).

Entry type tags cross as `XI_PACK_TAG_*` and match `xi::PackTag` 1:1 — surviving
values frozen: `I64`=0, `F64`=1, `STR`=2, `BIN`=3, `MP`=5, `BOOL`=6
(**appended**, pack-plane hardening — earlier values never move), and `BLOB`=8
(**appended**, self-describing blob plane / spec 30). The retired `IMAGE`=4 and
`TENSOR`=7 are **permanent gaps** (spec 30 deleted the image/tensor special
case; every non-scalar payload is a self-describing `BLOB` now, and `xi/image` is
a convention type in its descriptor). v1 has no accessor that returns a raw
`BLOB` value; a v1-era generic walker sees the tag and skips it — the
`xi.pack@4` supplement, §6.1b, surfaces it (v13 deleted the v1 image slots that
were adapters over it).

```c
typedef struct xi_pack_v1 {
    /* builder (produce) */
    xi_pack_builder (*builder_new)(void);
    void (*builder_add_i64)(xi_pack_builder b, const char* key, int64_t v);
    void (*builder_add_f64)(xi_pack_builder b, const char* key, double v);
    void (*builder_add_str)(xi_pack_builder b, const char* key, const char* s, int32_t len);
    void (*builder_add_bin)(xi_pack_builder b, const char* key, const void* data, int32_t len);
    /* v13: builder_add_image / builder_adopt_image deleted (use xi.pack@4/@5 blobs) */
    void (*builder_add_mp)(xi_pack_builder b, const char* key, const void* mp, int32_t len);
    xi_pack_handle (*builder_seal)(xi_pack_builder b);      /* consumes b */
    void (*builder_abandon)(xi_pack_builder b);

    /* accessors (consume a sealed pack) */
    int32_t     (*count)(xi_pack_handle f);
    const char* (*key_at)(xi_pack_handle f, int32_t i, int32_t* len);
    int32_t     (*tag_at)(xi_pack_handle f, int32_t i);        /* XI_PACK_TAG_*, -1 OOB */
    int32_t     (*tag_of)(xi_pack_handle f, const char* key);  /* -1 if absent */
    int32_t     (*get_i64)(xi_pack_handle f, const char* key, int64_t* out);
    int32_t     (*get_f64)(xi_pack_handle f, const char* key, double* out);
    int32_t     (*get_str)(xi_pack_handle f, const char* key, const char** ptr, int32_t* len);
    int32_t     (*get_bin)(xi_pack_handle f, const char* key, const void** ptr, int32_t* len);
    /* v13: get_image deleted (read the "xi/image" blob via xi.pack@4 get_blob) */
    int32_t     (*get_mp)(xi_pack_handle f, const char* key, const void** ptr, int32_t* len);

    /* lifetime */
    void (*retain)(xi_pack_handle f);
    void (*release)(xi_pack_handle f);

    /* emit into host dispatch; v13: returns XI_EMIT_* */
    int32_t (*emit_pack)(const char* emitter, xi_trigger_id id,
                         xi_pack_handle f, int64_t ts);

    /* ---- ADDITIVE TAIL (pre-cutover): the BOOL entry type ---- */
    void    (*builder_add_bool)(xi_pack_builder b, const char* key, int32_t v);
    int32_t (*get_bool)(xi_pack_handle f, const char* key, int32_t* out);
} xi_pack_v1;
```

Contract points:

- **Getters are fail-closed.** Every getter returns 1 on success and 0 when the
  key is absent **or** its stored tag differs from the requested type — no
  silent coercion (an i64 `0`/`1` entry is *not* a bool). `str`/`bin`/`mp`
  payloads are **borrowed** spans into the pack's slab / pool buffer,
  valid until the caller's last `release` of the handle. `key_at` returns a
  borrowed, **not NUL-terminated** span (keys live raw in the slab); `count` +
  `key_at` + `tag_at` are the generic-enumeration primitives a
  producer-agnostic consumer (`expose`, `record_save`) walks.
- **`builder_add_mp` trusts.** It is for canonical bytes built by
  `xi::mp::Writer` / a trusted producer. Foreign/untrusted msgpack must go
  through the host ingress canonicalizer first
  ([`../internals/pack-plane.md`](../internals/pack-plane.md) § Ingress).
- **`emit_pack`** — a source hands a sealed pack to dispatch. The host takes
  its **own** ref for the async event, so the caller may `release` immediately
  after. `id == XI_TRIGGER_NULL` mints a fresh id; `ts == 0` stamps host-now.
  Returns (v13) `XI_EMIT_OK` (0) when at least one queue took the pack — with
  `drop_oldest` an older frame may have made room; its drop is in its own
  run_result — else why nothing took it: `XI_EMIT_NOT_READY` (no script, or the
  project is being replaced), `XI_EMIT_UNROUTED` (no workflow subscribes this
  source or its `$tag`), `XI_EMIT_QUEUE_FULL` (`drop_newest`, or a `block` lane
  fed by its own run), `XI_EMIT_HELD` (a command holds dispatch),
  `XI_EMIT_STOPPED` (the queue is stopping), `XI_EMIT_EINVAL` (null/dead pack).
  The status costs nothing extra on the hot path. It stamps **nothing** — no
  `$src`/`$prov` (an emitted pack's entry set is the producer's contract; the
  door-hop stamp is described in
  [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) → "The pack door").
- **The additive tail + growth doctrine.** `builder_add_bool`/`get_bool` are
  appended **after** every original field, so no existing offset moves — a
  consumer built against the shorter v1 sees an identical prefix. This was
  legal only because `xi.pack@1` had not shipped beyond the tree; `xi.pack@1`
  is now **frozen at that tail** — all later growth shipped as the
  `xi.pack@4` supplement (§6.1b) per the freeze doctrine (field order frozen
  forever within a published version). This is no longer a doctrine on trust:
  both `xi_pack_v1` and `xi_pack_v4` are pinned by a build-time guard — a
  `static_assert` on each vtable's size + last-field offset in `xi_abi.h`, and
  a per-field `{offset, type}` snapshot in `test_abi_freeze.cpp` (the same
  discipline that guards `xi_host_api`). A mid-struct insert that would
  silently rewire an already-compiled pack plugin's function pointers now fails
  the build instead. NULL-check the tail entries when
  consuming a foreign table. A canonical bool entry is the single msgpack byte
  `0xc2`/`0xc3` (tag `XI_PACK_TAG_BOOL`); `v` is 0/1 and `get_bool` writes 0/1.
- **Reserved `$`-keys.** `$fault`/`$fault_key`/`$fault_detail` (fail-loud
  contract failures), `$src`/`$prov` (provenance), `$seq` (ordering identity),
  `$origin` ([run origin](../contracts/origin.md)), `$channel` (routing) — one home in `xi_pack_contract.hpp`; semantics in
  [`../internals/pack-plane.md`](../internals/pack-plane.md).

The host fault short-circuit copies `$origin` alongside `$seq` and `$channel`.
Normal plugin results carry only the origin their producer supplies.
`ScriptPackBuilder::inherit_origin(in)` is an SDK convenience with no ABI change.

**The plugin-published mirror** (probed by the host, §1): `xi_pack_proc_v1` —
`xi_pack_handle (*process)(void* inst, xi_pack_handle input)`. Input is
borrowed (host owns it); the return is a **new** sealed pack the host takes
ownership of. `XI_PACK_NULL` signals hard internal failure only; a contract
failure is a normal sealed `$fault` pack. Authored via
`process(PackIn&, PackOut&)` + `XI_PLUGIN_PACK_DOOR` — see
[`../guides/write-a-plugin.md`](../guides/write-a-plugin.md).

### 6.1b `xi.pack@4` (host door) — the self-describing blob supplement

`host->get_interface("xi.pack", 4)` → `const xi_pack_v4*`; NULL on a host with
no blob plane (null-check and fall back to v1-only behavior). **The retired
`xi.pack@3`** (tensors, user-typed `type_id` blobs, `adopt_bin`) and the
never-existed `@2` both answer **NULL forever** — spec 30 replaced the per-type
supplement with one uniform **self-describing blob**. **Additive supplement, not
a replacement**: resolve it *alongside* v1 — lifetime (`retain`/`release`),
scalar entries, `emit_pack` and the generic `count`/`key_at`/`tag_at` walk
stay v1 verbs (the v1 image adapter slots were deleted at v13), and both vtables operate on
the **same** builder/handle ids. SDK plumbing: `xi::Plugin::pack4_iface()`, the
`PackIn`/`PackOut` blob verbs, and script-side `ScriptPack::get_blob` /
`ScriptPackBuilder::add_blob`/`add_image_blob` null-check it for you.

A **blob** is a pool buffer whose head describes its own payload
(`'XBD1'` magic + `u32 desc_len` + a canonical-msgpack **descriptor map** + zero
pad + a 64B-aligned **payload**). The descriptor's convention key `"t"` names the
type (`"xi/image"`, `"toolbox/type"`); the host validates only the canonical head
(the `blob_head_validate` seam), never the keys — **the core owns no type space**.

```c
typedef struct xi_pack_v4 {
    /* Mint a self-describing buffer: write the head from `desc` (a canonical
       msgpack map, `desc_len` bytes) and expose the 64B-aligned payload region
       (`payload_len` bytes) via *payload_out for IN-PLACE fill (camera DMA).
       Returns the pool handle (caller owns it until adopt+seal; then release its
       own ref — adopt addref'd), XI_IMAGE_NULL on a bad descriptor/length/OOM. */
    xi_image_handle (*blob_mint)(const void* desc, int32_t desc_len,
                                 int64_t payload_len, void** payload_out);
    /* Adopt an already-minted buffer as a Blob entry (validates the head,
       addrefs — the pack co-owns). Zero-copy. */
    int32_t (*builder_adopt_blob)(xi_pack_builder b, const char* key,
                                  xi_image_handle h);
    /* Mint + copy convenience: build a blob from `desc` + `payload` and add it. */
    int32_t (*builder_add_blob)(xi_pack_builder b, const char* key,
                                const void* desc, int32_t desc_len,
                                const void* payload, int64_t payload_len);
    /* Blob read: the descriptor map bytes + the 64B-aligned payload span, both
       borrowed. Out params each optional. 0 unless the entry is a valid BLOB. */
    int32_t (*get_blob)(xi_pack_handle f, const char* key,
                        const void** desc, int32_t* desc_len,
                        const void** payload, int64_t* payload_len);
    /* Ordinal walk: the i-th directory row (borrowed non-NUL key span, tag,
       `external` storage flag), insertion order like v1 key_at. 0 if OOB. */
    int32_t (*entry_at)(xi_pack_handle f, int32_t i, xi_pack_entry* out);
} xi_pack_v4;
```

What it adds over v1 (and why v1's shape could not express it):

- **Self-describing blobs** (`XI_PACK_TAG_BLOB`, always EXTERN) — the one
  non-scalar entry kind. `blob_mint` → fill the 64B-aligned payload in place →
  `builder_adopt_blob` is the **zero-copy producer path** (camera DMA lands at
  `base+payload_off`); `builder_add_blob` is the copy convenience.
  `get_blob` returns the descriptor + payload, both zero-copy. Decode the
  descriptor with any msgpack reader — its `"t"` key names the type. A v1-era
  generic walker sees `XI_PACK_TAG_BLOB` and skips the entry.
- **`xi/image` is a convention type** carried in a blob's descriptor
  (`{"t":"xi/image","w","h","c","dt"}`). `tag_of` an image entry reports
  `XI_PACK_TAG_BLOB`. Scripts use `ScriptPackBuilder::add_image` (u8) or
  `add_image_blob` (explicit dtype) and read `ScriptPack::image_blob`. Plugins
  use `PackOut::blob` or `blob_mint` plus `adopt_blob` and read
  `PackIn::image_blob`. (The v1 `builder_add_image` / `builder_adopt_image` /
  `get_image` adapters over it were deleted at v13.)
- **Ordinal-explicit iteration** — `entry_at(i)` (the whole directory row —
  borrowed non-NUL-terminated key span, `tag`, `external` storage flag — in
  **one** call per index; same insertion order as v1 `key_at`/`tag_at`). The
  retired `@3` `type_id` field is gone (a blob's type lives in its descriptor).

Contract points: every getter is fail-closed like v1 (1 = success, 0 = absent
key / wrong tag / dead handle / invalid blob head); every builder verb
**returns** 1 = entry added, 0 = refused (invalid descriptor, dead
builder/handle, pool exhausted) — nothing is added on 0. Borrowed spans follow
v1's rule: valid until the caller's last `release` of the pack handle. Field
order frozen from birth; a change ships as the next version.

### 6.1c `xi.pack@5` (host door) — borrowed blob handles

`host->get_interface("xi.pack", 5)` returns a `const xi_pack_v5*` or NULL.
The first five slots match frozen @4. The sixth slot is
`xi_image_handle (*get_blob_handle)(xi_pack_handle, const char* key)`.
It returns `XI_IMAGE_NULL` for missing keys, non-blobs and invalid inputs.
Adding @5 left the host table unchanged.

The handle identifies the same immutable buffer as `get_blob`. The read
takes no reference. Keep the pack alive while using the borrow and never
release the borrow itself. To keep a separate reference, call `image_addref`
before releasing the pack and pair it with `image_release`. A successful
`builder_adopt_blob` takes its own reference through abandon or, after
seal, the output pack's lifetime. Refusal takes none. On @4-only hosts
copy the descriptor and payload with `builder_add_blob`.

### 6.2 The capability plane — `xi.cap@1` / `xi.cap.provider@1`

Lib plugins (capability providers with no data plane — nothing routes to them)
register **named, pack-door-shaped** capabilities; consumers call them by name
through the host forwarding funnel. Both directions ride `get_interface`:

```c
/* provider: get_interface("xi.cap.provider", 1) */
typedef struct xi_cap_provider_v1 {
    int32_t (*register_capability)(const char* name, xi_cap_handler_fn handler, void* self);
    int32_t (*unregister_capability)(const char* name, void* self);
} xi_cap_provider_v1;

/* consumer: get_interface("xi.cap", 1) */
typedef struct xi_cap_v1 {
    int32_t (*call)(const char* name, xi_pack_handle in, xi_pack_handle* out);
    int32_t (*available)(const char* name);   /* cheap 1/0 existence probe */
} xi_cap_v1;

typedef xi_pack_handle (*xi_cap_handler_fn)(void* self, xi_pack_handle input);
```

- **Name-only registry, versioning inside the pack.** Names carry no version
  (`"xi.jpeg.encode"`, not `name@version`). Semantic versioning rides the
  reserved i64 entry `"$v"` in the *request pack* — the provider dispatches on
  it internally and answers an unsupported `$v` with a sealed `$fault` pack
  naming its supported range; an absent `$v` means the documented default. A
  request whose only entry is bool `"$probe": true` is a version/feature probe
  (answer: str `"$versions"`, no work done). `get_interface`'s version
  parameter versions only the transport vtables, frozen like every other
  published interface.
- **Registration is a lifecycle act.** It is attributed to the **calling
  instance** via the thread's owner context (so identity costs no parameter)
  and is legal only from lifecycle code — `create` / `set_def` / `prepare` /
  `commit` / `exchange` / `destroy` — never from inside a data-plane door or a
  capability handler (refused `XI_CAP_REG_ECONTEXT`). Same-owner re-register
  **overwrites** (the `reinit` rebuild path); a name held by another live
  instance is refused (`XI_CAP_REG_ETAKEN` — provider identity is
  configuration, not a race to the slot). The registry is swept per owner on
  destroy/rebuild, like leaked image handles and pack refs.
- **Handlers must be thread-safe.** Funnel calls arrive concurrently from
  multiple dispatch threads with **no** host serialization (no `CallScope`,
  unlike the gated instance doors) — an ABI-contract requirement. The handler
  runs under the lib instance's owner guard, so its pool/pack allocations are
  attributed (and swept) like any other entry point. Pack ownership matches
  the door: input borrowed, output a new sealed pack; on `XI_CAP_OK` the
  **caller owns `*out`** (release via `xi_pack_v1.release`); on any error
  `*out` is `XI_PACK_NULL`.
- **`call()` result codes** (the funnel verdicts):

  | rc | name | meaning |
  |---|---|---|
  | 0 | `XI_CAP_OK` | `*out` is the provider's sealed answer (caller owns) |
  | −1 | `XI_CAP_EUNKNOWN` | no provider under this name / bad args |
  | −2 | `XI_CAP_ECRASHED` | handler faulted mid-call — charged to the **lib** instance (its `on_fault` policy has run) |
  | −3 | `XI_CAP_EQUARANTINED` | providing instance quarantined, or being rebuilt after a fault — handler not entered |
  | −4 | `XI_CAP_ESHAPE` | provider entry unusable (no adapter / null handler) |
  | −5 | `XI_CAP_EREENTRY` | refused: the target instance is already being called **on this thread** (per-thread acyclicity — both directions: a plugin calling a capability its own instance provides, and a handler calling back up its own chain). Refused before any lock, plugin code or pending `reinit`, so the CallScope deadlock dies at the door. |
  | −6 | `XI_CAP_EINTERNAL` | the handler returned `XI_PACK_NULL` — its declared **hard internal failure** sentinel (a *contract* failure is instead a normal sealed `$fault` pack). Surfaced as an error so `OK` never means a null `*out`. |

  Registration codes: `0` OK, `−1` `XI_CAP_REG_EINVAL` (null/empty name or
  handler), `−2` `XI_CAP_REG_ECONTEXT`, `−3` `XI_CAP_REG_ETAKEN`.

  > **Result-code namespaces are per-vtable.** The integers above belong to
  > `xi_cap_v1.call` alone. The script use-door's pack `process()` has its own
  > namespace where **−5 means "target is an ordered sink — use `push()`"**,
  > not reentrancy (its −1…−4 also differ in wording: no instance / crashed /
  > quarantined / no pack door). Never compare raw codes across funnels; each
  > vtable documents its own.

- Cross-thread concurrency is deliberately *not* flagged by the reentrancy
  stack (providers contract to be thread-safe); only same-thread cycles are.
- Exemplar: `toolbox/imgcodec` — the first lib plugin (`"lib": true`,
  `reentrant: true`, `on_fault: refuse`), registering `xi.jpeg.encode` +
  `xi.image.decode` in its constructor and unregistering in its destructor.

### 6.4 `xi.health@1` — plugin service self-report

A plugin reports its own **service** state (link down, session lost, device
gone) into the instance's row of the [`xi.health/1`](../new_gen/04-health-contract.md#instance-state-rows-p2a)
registry. Additive host interface (no ABI bump); NULL on an older host or a host
that did not install it (the headless runner).

```c
/* get_interface("xi.health", 1) */
#define XI_HEALTH_OK          0
#define XI_HEALTH_DEGRADED    1
#define XI_HEALTH_FAULT       2
#define XI_HEALTH_UNAVAILABLE 3
typedef struct xi_health_v1 {
    uint64_t (*self)(void);                           /* token for the calling instance */
    int32_t  (*report)(uint64_t self, int32_t service,
                       const char* reason_code, const char* detail);
    int32_t  (*set_custom)(uint64_t self, const char* token);   /* "" clears */
} xi_health_v1;
```

- **`self()`** reads the caller from the thread's owner context, the same
  attribution `xi.cap.provider@1` uses, so it must be called inside a plugin
  entry point (`create`, `set_def`, `exchange`, `process`, …); outside one it
  returns 0. The token stays valid until the instance is destroyed, so the
  plugin's own threads (a reconnect loop) may call `report` with it later. An
  `on_fault=reinit` rebuild keeps the token; remove, rename, hot reload,
  rebuild and project close destroy the instance and the token goes stale.
  Tokens are never reused, so a late report from a removed or unloaded instance
  returns `-1` and never reaches a re-created instance of the same name. A
  report made inside the initial `set_def` (before the instance is listed) is
  kept.
- **Return codes**: `0` applied or coalesced, `-1` stale/unknown token (no
  effect; also returned for a report made inside the factory call itself, before
  the instance is live), `-2` bad argument (service out of range).
- **`report`** is for service outages. A fault in one frame still travels as an
  [`xi.fault/1`](../contracts/fault.md) pack and does not touch health. Identical
  repeats cost a compare and emit nothing, so reporting `XI_HEALTH_OK` every
  frame is fine. `reason_code` is a short machine token (≤ 64 bytes kept),
  `detail` free text (≤ 512 bytes kept, cut on a UTF-8 character boundary); both
  are dropped for `XI_HEALTH_OK`.
- **Worst wins.** The host keeps the plugin's value and its own fill-in (crash,
  quarantine, prepare/load failure, `fault_streak`) in separate slots and serves
  the worse one (`ok < degraded < fault < unavailable`; a tie goes to the host).
  A plugin cannot clear a host-set crash or quarantine by reporting OK; those
  clear through the existing remedies (commit, reinit, reload).
- **`set_custom`** sets a free sync token (`calibrating`, `homing`) the host
  passes through without meaning.

C++ helper (`xi_abi.hpp`):

```cpp
xi::HealthSelf hs_;                       // plugin member
bool set_def(const std::string&) override { hs_.bind(host()); return true; }
// ... later, from any thread:
hs_.report(XI_HEALTH_UNAVAILABLE, "link_down", "camera unplugged");
hs_.report(XI_HEALTH_OK);                 // recovered
hs_.set_custom("homing");
```

`toolbox/health_probe` is the verification plugin the WS tests drive.

### 6.5 `xi.control@1` — a plugin as a control client

A recipe, gateway or PLC plugin issues backend commands from inside the process.
Additive host interface (no ABI bump); NULL on an older host and in the headless
runner.

```c
/* get_interface("xi.control", 1) */
typedef void (*xi_control_done_fn)(void* ctx, int32_t ok, const char* rsp_json, int32_t len);
typedef struct xi_control_v1 {
    uint64_t (*self)(void);                 /* token for the calling instance */
    int32_t  (*submit)(uint64_t self, const char* cmd_json, xi_control_done_fn done, void* ctx);
    int32_t  (*call)(uint64_t self, const char* cmd_json, xi_control_done_fn on_reply, void* ctx,
                     int32_t timeout_ms);
} xi_control_v1;
```

A command is a [WS command](./ws-protocol.md) without its envelope:
`{"name":"set_instance_def","args":{"name":"cam0","def":{...}}}`. It runs on the
control thread between client messages, in submission order, through the **same
command table, role check and audit** as a client's, as principal
`plugin:<instance>` with role `control`. The reply is the whole WS reply object.

- **No control seat is needed**, and a plugin cannot take it: `claim_control` is
  refused. So are `subscribe_events` / `unsubscribe_events` (use `xi.events@1`).
- **`submit`** queues and returns; legal on every thread, also inside `process()`.
  `done` (may be NULL) runs once, with `ok` = `1` (reply ok), `0` (reply error) or
  `XI_CTRL_ECANCELLED`; only when `submit` returned 0.
- **`call`** blocks, and is only for threads the plugin started itself. Inside any
  plugin entry point (`process`, `exchange`, `set_def`, constructor, destructor),
  any host callback and any script run it returns `XI_CTRL_EDEADLK` at once: the
  command may have to wait for exactly that call (`commit_group` drains dispatch,
  `set_instance_def` waits for the instance's gate, and the control thread may be
  the caller). `on_reply` (may be NULL) is called only when `call` returns 1 or 0.
- **Threads.** Two kinds of callback, with different rules:

  | | `done`, `on_event` | `on_reply` |
  |---|---|---|
  | runs on | the instance's **delivery thread**, a host thread of its own | the thread that called `call`, inside `call` |
  | overlaps | never another `done` / `on_event` of the instance; runs concurrently with `process()` and the plugin's own threads | anything, also another thread's `on_reply` |
  | relative to the request | never inside `submit`, but possibly before `submit` has returned; submitted from a delivery callback, on that same thread after the callback returned | before `call` returns |
  | crash / exception | caught, charged to the instance | not caught: goes to the caller of `call` |

  `done` replies and events take turns: a plugin that never stops submitting still
  gets its events.
- **Project switch.** A command belongs to the project it was submitted under. What an
  instance that survives the switch (a machine provider) submitted before or during it
  is cancelled, never run against the new project; instances of the new project may
  submit from their first `set_def` on. Only a live instance is a client: an object
  that was removed or whose project was closed, but that a capability call still keeps
  alive, gets `XI_CTRL_ECANCELLED` for everything. Once shutdown teardown begins nothing runs any
  more: queued commands are cancelled, new ones get `ESTALE`.
- **Machine providers** (`autoload`) are made after the journal and this interface are
  connected and before the port opens, so their first `set_def` (the `--lib-config`
  entry, else `{}`) may already submit and subscribe. A command runs when the main loop starts; a `--project`
  autostart is a project switch and cancels it.
- **What the host cannot detect.** Waiting in `process()` for a `done()`, joining a
  thread that is in `call()`, or calling while holding a lock `process()` needs
  blocks the same way. `call` then ends with its timeout (default 10 s).
- **Codes** (`submit` returns 0 when accepted; `call` returns 1 / 0 like `done`):

  | Code | Meaning |
  |---|---|
  | `-1` `XI_CTRL_EINVAL` | not `{"name": string, "args"?: object}` |
  | `-2` `XI_CTRL_ESTALE` | unknown token, its instance is gone, or the backend is shutting down |
  | `-3` `XI_CTRL_EDEADLK` | `call` on a thread that must not wait |
  | `-4` `XI_CTRL_EBUSY` | more than 256 outstanding commands of this instance, or more than 64 MiB of commands and undelivered replies of all instances together (one command: 16 MiB) |
  | `-5` `XI_CTRL_ECANCELLED` | dropped before it ran (project switch, instance gone, shutdown), or (`call`) the instance is being destroyed: whether the command ran is then unknown |
  | `-6` `XI_CTRL_ETIMEDOUT` | `call` timed out; the command was withdrawn and never ran |
  | `-7` `XI_CTRL_EINPROGRESS` | `call` timed out while the command was running; it completes, its reply is dropped |

- **Token and lifetime.** As `xi.health@1`: take the token in an entry point (it is
  0 in the constructor and destructor), use it from any thread. It goes stale when
  the instance is destroyed (remove, rename, reload, rebuild, project switch,
  shutdown) **and on an `on_fault=reinit` rebuild**, since the object is a new one.
  Before the plugin object is destroyed the host drops its outstanding commands,
  wakes a blocked `call` and waits for a running callback, `on_reply` included; after
  that **no callback reaches the object**, so free your `ctx`s in the destructor and
  join your threads there. A command already running completes; its reply is dropped.
- **A callback that never returns** delays the destroy by at most ~2 s. The host
  then leaks the instance, keeps the DLL loaded and logs an error, because code in
  it is still running. (A reinit is refused instead; a later destroy waits for that
  callback again.)

C++ helper: `xi::ControlClient` in `xi_control.hpp`
([guide](../guides/write-a-plugin.md#issuing-commands-and-following-events--xicontrol1-xievents1-optional)).

### 6.6 `xi.events@1` — in-process event subscription

The host event journal ([`subscribe_events`](./ws-protocol.md#subscribe_events--unsubscribe_events))
for a plugin: image saving, SPC, MES, a PLC handshake. NULL on an older host.

```c
/* get_interface("xi.events", 1) */
typedef void (*xi_event_fn)(void* ctx, const char* evt_json, int32_t len, xi_pack_handle pack);
typedef struct xi_events_v1 {
    uint64_t (*self)(void);                 /* the same token as xi.control@1 */
    int32_t  (*subscribe)(uint64_t self, const char* from_boot, uint64_t from_seq,
                          const char* kinds_csv, xi_event_fn on_event, void* ctx, uint64_t* sub_id);
    int32_t  (*unsubscribe)(uint64_t self, uint64_t sub_id);
    int32_t  (*active)(uint64_t self, uint64_t sub_id);
} xi_events_v1;
```

- **Start.** No `from_boot` and `from_seq` 0 = live only. `from_seq` N = from that
  seq of the running boot. `from_boot` + `from_seq` = replay that boot from disk,
  then every later one, then live; store `(boot_id, last seq + 1)` to resume
  across a restart without a gap. `kinds_csv` filters (`"run_result,config"`; empty
  = all, the audit kinds included).
- **Delivery.** One envelope per call, in `seq` order, on the instance's delivery
  thread (§6.5 "Threads"). No dispatch or control thread ever
  runs or waits for one. Attribution only: no per-instance gate is held.
- **Falling behind.** The subscriber has no queue of its own; it reads the
  journal. From its start on it may fall at most `subscriber.max_events`
  (`events.json`, default 4096; counted over all kinds) further behind the head than
  it was at its best: 0 for a live-only start, the remaining distance for one that is
  catching up, however long that is. Past that it gets one `{"boot_id":..,"kind":"events_lost","data":{"resume_from":N,"lag":M}}`
  notice and the subscription **ends**, its slot free. Subscribing again from
  `resume_from` (allowed inside the callback; `xi::EventSubscription` does it) misses
  nothing that is on disk.
- **`events_gap {from_boot_id}`** is the other notice: the requested boot is no
  longer on disk, delivery starts at the oldest record kept. Notices have no `seq`.
- **Attached packs.** `pack` is the pack the script attached with
  [`xi::result_attach`](../guides/write-a-script.md#xiresult_attachpack--hand-the-result-pack-to-a-saver),
  **borrowed** for the call. Retain it (`xi.pack@1`) to keep it: your ref survives the
  journal's. `XI_PACK_NULL` = nothing attached, or no longer held, in which case the
  envelope says `"pack":{"id":N,"expired":true}`. Like every consumer ref, a retained
  pack is not swept on destroy: release it in your destructor.
- **The instance goes** (destroy, reinit, reload, shutdown). What was journaled before is
  still delivered, for at most 1 s; `xi.control@1` is closed by then. If that is not
  enough, the last callback is an `events_lost` notice with `"closing":true`: a plugin that
  must account for every event records it.
- **`unsubscribe`**: no callback starts after it returns. It waits for a running one at
  most ~2 s (`XI_EVENTS_EBUSY` = still running); on the delivery thread it returns at
  once. Destroy, reload and shutdown end subscriptions by themselves (lifetime rules
  of §6.5).
- **`active`**: `1` = it delivers, or one of its callbacks is running right now; `0` =
  it has ended (`events_lost`, a fault, `unsubscribe`) or never existed;
  `XI_EVENTS_ESTALE`.
- **Codes:** `-1` `XI_EVENTS_EINVAL` (null callback, unknown kind), `-2`
  `XI_EVENTS_ESTALE`, `-3` `XI_EVENTS_ENOENT`, `-4` `XI_EVENTS_EBUSY` (also: more than
  32 subscriptions), `-5` `XI_EVENTS_EHOST`.

A crash or exception in a `done()` / `on_event` callback is caught: the instance gets
`plugin_fault` in its health row and a `recent_errors` entry, and the subscription the
callback was for ends, whether it was a record or a notice. The `on_fault` policy is not applied (it belongs to calls the host makes into the
data plane).

`toolbox/control_probe` is the verification plugin for both.

### 6.7 `xi.asset@1` — project assets

Open and write the [project assets](assets.md) that a def names. Additive host interface (no ABI
bump); NULL on an older host.

```c
/* get_interface("xi.asset", 1) */
typedef struct xi_asset_v1 {
    uint64_t (*self)(void);                 /* token for the calling instance */
    int32_t  (*open)(uint64_t self, const char* name, const char* sha256, uint64_t* handle);
    int32_t  (*path)(uint64_t handle, char* buf, int32_t len);
    int32_t  (*close)(uint64_t handle);
    int32_t  (*put)(uint64_t self, const char* name, const char* media_type,
                    const void* data, int64_t size, const char* file,
                    char* sha256_out, uint64_t* handle,
                    xi_control_done_fn done, void* ctx);
} xi_asset_v1;
```

- **`self()`**: call it in a plugin entry point other than the factory (else 0). The token is
  valid on any thread until the instance is destroyed or rebuilt. Files that the replaced object
  opened stay until the instance is gone.
- **`open`** pins the bytes of one reference. It finds them by `sha256`; the name is for messages.
  **`path`** gives the file: UTF-8, absolute, read-only, without an extension. It returns the
  length, `-needed` for a short buffer, 0 for an unknown handle. The file stays until `close`.
- **`put`** stores `data`, or the file at `file`, and returns the hash and a handle. It then queues a
  [`put_asset`](ws-protocol.md#list_assets--get_asset--put_asset) of the principal
  `plugin:<instance>`. `done` follows the rules of
  [`submit`](#65-xicontrol1--a-plugin-as-a-control-client). The name has its new version when
  `done` says so; a def may name the hash at once.
- **Return codes**: 0, or `XI_ASSET_` + `EINVAL` (bad argument), `ESTALE` (token), `ENOENT` (no such
  bytes), `EIO`, `EBUSY` (the command was not accepted), `EHOST` (no command queue:
  `xinsp-runner`).
- `open` and `put` hash files: do not call them in `process()`.

C++ helper: `xi::AssetClient`, `xi::Asset` and `xi::AssetRef` in `xi_asset.hpp`
([how to use it](assets.md#in-a-plugin)). `toolbox/template_probe` is the verification plugin.

### 6.8 `xi.source@1` — what a source declares

A source says whether it is on, whether it should be, and how long it can normally be silent.
The host compares that with the frames that arrive and shows what does not fit as the `source`
component of [`get_health`](ws-protocol.md#get_health). It never starts, stops or restarts
anything. Additive host interface (no ABI bump); NULL on an older host or in the headless runner.
[`xi::SourceSwitch`](../guides/plugin-conventions.md#source-on--off) does all of this.

```c
/* get_interface("xi.source", 1) */
typedef struct xi_source_v1 {
    uint64_t (*self)(void);        /* the token of xi.health@1 */
    int32_t  (*accepting)(void);   /* 1 = a loaded script takes what is emitted now */
    int32_t  (*declare)(uint64_t self, int32_t on, int32_t expected, int32_t max_gap_ms);
} xi_source_v1;
```

- **`self()`** as in [§6.4](#64-xihealth1--plugin-service-self-report).
- **`accepting()`** is cheap and can be called from any thread. While it is 0 an emitted frame is
  only counted (`not_ready_lifetime`), so a source that starts by itself waits for it.
- **`declare()`** stores the three values; call it again when one changes, from any thread.
  `expected` without `on` for 3 s of a running line is `source_off`; `on` without a frame for
  longer than `max_gap_ms` (0 = not declared) is `source_silent`. The main loop checks this
  four times per second. Time in which the line was not up does not count. Each `declare()` starts
  one new interval, at most one until the next frame: a def change may reconnect a camera.
- A source that makes frames which no workflow takes is `not_inspected`, whether it declares
  anything or not: no declared workflow subscribes to it, or no tag filter lets a frame through
  (20 frames and 3 s without one).
- **Return codes**: `0` stored, `-1` stale/unknown token, `-2` `max_gap_ms` < 0.

### 6.3 Optional script-DLL exports (polaris2)

The script DLL's optional exports grew alongside the pack plane. Like every
script thunk they are resolved by `GetProcAddress` and **optional** — an older
script lacks them and the host degrades as noted (canonical list:
`xi_script_loader.hpp`; the exporting side is generated by
`xi_script_support.hpp` when the script uses the matching header).

**Required since v13:** `int xi_script_abi_version(void)` returns the
`XI_ABI_VERSION` the script was built against; the loader refuses a DLL without
it or with another value ("recompile the script"). The force-included
`xi_script_support.hpp` emits it; a hand-built script DLL writes
`XI_SCRIPT_ABI_STAMP();` (`xi_script.hpp`). `xi_inspect_entry_tv(const
xi_trigger_view*, int64_t frame)` and the workflow entries take a 64-bit frame
(the legacy entry without a trigger view keeps `int`). `xi_script_exchange_instance`
keeps a reply that does not fit and hands it out on a call with `cmd_json ==
NULL`, like a plugin's exchange.

| Export | Purpose | Absent ⇒ |
|---|---|---|
| `xi_script_set_use_pack_callback` | Host wires the `xi::use(name).process(ScriptPack)` pack-door callback (gate P2). | `process(ScriptPack)` yields a fault pack `instance_no_host` |
| `xi_script_set_use_push_pack_callback` | Host wires the `xi::use(sink).push(pack)` staged-push thunk. | pack push not wired |
| `xi_script_set_run_ctx_callbacks` | Host wires the explicit per-run **RunContext** thunks (A4): get/set propagation for xi-spawned workers plus the `run_id` / `frame_path` read thunks behind `xi::run_id()` / `xi::current_frame_path()` (ordering — `run_id` is the value a producer stamps as `"$seq"` before seal). Replaces the retired ambient-TLS `xi_script_set_run_id` (U3) setter. | `xi::run_id()` reads 0, `current_frame_path()` reads `""` |
| `xi_script_kv_get` / `xi_script_kv_set` | The kv channel (U2) — the script's sole cross-frame state store: the store crosses as **canonical-msgpack bytes with explicit lengths** — never NUL-terminated (msgpack contains NULs). `get` uses the grow-and-retry convention (bytes written, or `-needed`); `0` = the store is empty. | the script has no kv state store |
| `xi_script_kv_schema_version` | The kv schema stamp (`XI_KV_SCHEMA(N)`). | schema treated as 0 |
| `xi_script_kv_change` | Typed migration hook across a hot-reload (old bytes + schemas in, migrated bytes out, same `-needed` convention); declining (≤ 0) drops the prior store. | prior kv store dropped on schema mismatch |
| `xi_script_workflows(void)` → `const xi_wf_table*` | The workflow table (P2b-1, `xi_workflow_abi.h`): one `xi_wf_desc {name, io[], n_io, fn}` per `XI_WORKFLOW`, each I/O row `{dir, type, key, default_json}` with the generic pack types (`image`/`json`/`str`/`i64`/`f64`/`bool`/`bytes`/`blob`). Emitted by `xi_workflow.hpp` itself (only scripts that include it). Validated ONCE at load, strictly (version, names, types, direction ∈ {in, out}, duplicate keys, no default on an output, an input default must be valid JSON of the declared kind, none for `image`/`blob`/`bytes`); an export that returns NULL is malformed (absent export ≠ null result). A malformed table, or a table with `main` **and** an `xi_inspect_entry[_tv]`, fails the load. The host activates exactly the validated snapshot (the export is not called again). A table with `main` is an entry on its own. Entry fn: `int32_t fn(const xi_trigger_view*, int64_t frame, xi_pack_handle* out)` (v13: 64-bit frame), `*out` = a sealed reply the host owns. | the script is the single workflow `main` (its `xi_inspect_entry[_tv]`) |
| `xi_script_set_workflow_calls(const xi_wf_calls*)` | Host hands over the table behind `xi::workflow(..).call` / `call_async` (P2b-3, `xi_workflow_abi.h`): `call`, `start`, `get`, `ready`, `cancel`, `release`, the `XI_WF_CALL_*` outcome codes and the result struct (`out` passes one pack ref to the sink). Emitted by `xi_workflow.hpp`. Process-stable pointer; later members are appended under `version`. | calls return `XI_WF_CALL_NO_RUN` `no_workflow_calls` |
| `xi_script_set_result_attach_callback` | Host wires `xi::result_attach(pack)` (`int32_t(xi_pack_handle)`: 1 = attached). Emitted by `xi_script_support.hpp`. | `result_attach` returns `false` |
| `xi_script_omp_warmup(void (*install)(void))` | OpenMP pool warmup (B2) — exported only by `/openmp` builds; the host calls it right after `LoadLibraryExA` returns (never from static init: a parallel region in `DllMain` deadlocks on the loader lock). Pre-spawns the team and runs the host-supplied `install` (the host's SEH translator, which outlives the script DLL) on each pool worker, skipping thread 0. | no warmup; first parallel region spawns the team |

---

## 7. Plugin manifest — `plugin.json`

The offline lint uses the [SDK plugin schema](../../sdk/plugin.schema.json)
for conventions v1. The table below describes backend loading behavior.

The schema lists every top-level key and the lint rejects any other. The host
is lenient: when it loads a plugin with an unknown top-level key it ignores the
key and logs one warning for that plugin, with the nearest known name
(`'reentrent' (did you mean 'reentrant'?)`). The plugin still loads. Keys that
start with `_` are free-form notes, and `$schema` is accepted for editors. Keys
inside `manifest` and `contributes` are not checked at load.

```json
{ "name": "my_plugin", "description": "...", "dll": "my_plugin.dll",
  "factory": "xi_plugin_create", "has_ui": false,
  "manifest": { "inputs": [], "outputs": [] } }
```

| Field | Meaning |
|---|---|
| `name` (req) | Registered name; what `xi::use("...")` resolves against. |
| `dll` (req) | DLL filename relative to the folder; `<name>.dll` by convention. |
| `description` / `factory` / `has_ui` | Tree label / create symbol (default `xi_plugin_create`) / serve `ui/index.html` as the webview. |
| `reentrant` (alias `thread_safe`) | `process`/`exchange`/`get_def`/`set_def` are safe to call concurrently on one instance. Default `false` = host serializes per instance (so a parallel dispatch pool is safe by default). Set `true` only if internally thread-safe. **Which type are you + the caveats** (T0 stateless-free, T1 host-protected, T2 lock-it-yourself, T3 double-slot): see [`guides/write-a-plugin.md`](../guides/write-a-plugin.md) → "Concurrency & config-change safety". |
| `json_fallback` | **Omit from conventions v1 manifests.** The backend still parses this legacy field. The v12 Record removal deleted the corresponding load gate (`xi_cabi_adapter.hpp`). |
| `sink` (alias `"role": "sink"`) | **Ordered output sink.** A script feeds it with `xi::use("<this instance>").push(pack)`; the push is NOT run inline during the inspect — the host **stages** it and flushes it AFTER the inspect, inside the ordered-emit gate, so a crashed run delivers nothing. The side effects (comm → PLC, `expose` push) land in **frame (arrival) order** only when the lane has one worker or `result_order: "arrival"`; the default `"completion"` delivers as the workers finish, and opening such a project warns. Fire-and-forget: the script gets no reply. The host looks at the answer once: a `$fault` pack or `XI_PACK_NULL` means the sink did not take it, and the run's `run_result` names it in `undelivered`. `process()` on a declared sink is rejected fail-loud (returns a fault pack `instance_is_sink` + a warn-once; `docs/new_gen/17`). Before sealing, the producer stamps `"$seq"` with `xi::run_id()` (the frame's arrival id, == the run's wire `run_id`) for correlation; a dropped frame simply never arrives (no head-of-line gap). The shipped `expose` plugin uses this; see `sdk/examples/comm` for a comm/PLC example. |
| `external` | `true` = an instance works with something outside the backend process: a PLC, a device, a network peer, another system, or files it finds or writes itself (an image folder, a log). A file its def names, like a model, does not count. `false` = it does not. The host does nothing with it; a tool that runs a project offline (`tools/xi_repro.py`) does not create an `external` instance, like a `sink`. **Declare it**: a plugin that says neither is not created there either. Not implied by `sink` alone, since a gateway can also answer `process()` or `exchange()`. |
| `build` (alias `prebuilt`) | `"source"` (default) = backend compiles the plugin's `.cpp` with `cl.exe`. `"cmake"` (or `"prebuilt": true`) = the plugin owns its build (own `CMakeLists.txt`, for external libs / CUDA); the backend loads the prebuilt `<name>.dll` and `cmd:rebuild_plugins` runs its CMake. See `guides/write-a-plugin.md` (External libraries & CUDA). |
| `abi_version` | The `XI_ABI_VERSION` compiled against — written only into a plugin.json that `cmd:export_project_plugin` **synthesizes** (`xi_plugin_export.hpp:137`; a source `plugin.json` is copied as-is). Informational: the load gate (§4) reads the DLL's `xi_plugin_abi_version()` export, not this field. |
| `version` | Optional release version of a loose plugin ([packages](packages.md)). |
| `pluginlets` | Names of the pluginlets the plugin opts into. Read by the C++ build, the UI build and the clients. |
| `contracts` | `{"produces": [...], "consumes": [...]}`: versioned pack contracts, compared across plugins at scan and project open ([packages](packages.md#discovery-and-diagnostics)). |
| `native_deps` | Array of `{"name", "version"}`: shared native DLLs the plugin resolves by name. The host warns at load when another version is already loaded. See [Shared native DLLs](../guides/write-a-plugin.md#shared-native-dlls). |
| `lib` | `true` marks a **capability provider** with no data plane (§6.2) — nothing routes to it; consumers reach it by capability name. |
| `autoload` | Lib-provider *eligibility* for one machine-level instance at service boot; takes effect only when the deployment opts in (`--autoload-lib` / `XINSP2_AUTOLOAD_LIB`). A project-declared instance displaces it. See `toolbox/imgcodec/plugin.json`. |
| `readonly_commands` | Array of exchange `command` names an **observer** WS seat may send through `exchange_instance` (multi-client seats, `reference/ws-protocol.md` "Seats"). List only commands that change no shared project / instance / inspection state; a command that only edits the *caller's own per-connection view state* (e.g. `expose` `subscribe`) qualifies. Any other exchange from an observer is refused by the core with an error naming the missing flag. Absent = the plugin is control-seat only. Re-read on reload like the other flags. Every command NOT listed is bracketed by two `get_def` calls for config history (`reference/ws-protocol.md` "Config history and rollback"), so list status/polling commands here. |
| `machine_only` | Array of top-level def keys that belong to **this machine**, not to the project (for example `auto_enable`). The core ignores them in `instance.json` (an `open_project` warning says so) and in recipes, refuses a project-layer `set_instance_def` or `prepare_instance` that changes one, never writes them into the project, and leaves them alone in a `rollback`. The [machine override](ws-protocol.md#machine-base-overrides) is the only place they are read from, and it keeps them per project: a value set in one project is ignored, with a warning, in another. The names are literal (a dot is part of the name). In a rebuild or reinit the live values go to the new object. Keys named in `manifest.sticky` are state and not configuration. With one the plugin reports, as a string, what somebody decided: the id of the process = decided (an [output](../guides/plugin-conventions.md#output-enabled--disabled) was switched off), `""` = taken back; other texts say nothing. The host keeps the mark for each instance until the plugin reports `""`, also across a restart ([where](ws-protocol.md#machine-base-overrides)), and puts it (with the id of the running process) in the first def of every new object of it; when an object cannot be asked, the next one gets the mark. They count as `machine_only` without being listed. A plugin with `machine_only` keys always gets a first `set_def`. `get_instance_def {layers:true}` lists them as `machine_only`. The core knows nothing about the meaning of any of these keys. |
| `manifest.runtime` | Array of top-level def keys that `get_def` reports about the running object and that are no configuration: a counter, a position, a state, a `readout` of a `Controls` panel (`record_save` `count`). When an instance was out of service, the core reads the def back and takes a key that still has its default, although another value was sent, as a sign that the def was not taken; these keys are left out of that. A value that nobody can set belongs here, or better only in the status. |
| `conn_events` | `true` opts in to the **connection-close notice**: when a WS connection closes the host calls `exchange({"command":"$conn_closed","conn":<id>})` on every live instance of the plugin so it can drop that connection's state (subscriptions, viewport…). The host also stamps `"$conn":<id>` as the first key of every `exchange_instance` cmd that came from a WS client (connection 0 / absent = no WS origin). Pair with `xi.emit@3` `emit_binary_owned_to` to send frames only to chosen connections. See `toolbox/expose`. |
| `on_fault` | Per-plugin post-fault default: `reuse` (default) / `reinit` / `refuse`; an `instance.json` `on_fault` overrides it per instance. See `guides/write-a-plugin.md` → "After a caught crash". |
| `contributes` | Optional UI declarations. See section 7.1. |
| `provides` / `requires` strings | Advertised and requested capabilities. Missing strings only warn at load time. |
| `requires` / `optional` objects | Host interface handshake using `{"iface": "<id>", "min": N}`. A `requires` entry the host's `get_interface` can't satisfy refuses the load with a reason; `optional` never gates (null-check at runtime). (`xi_cabi_adapter.hpp`, `plugin_caps_compatible`.) |
| `manifest` (object) | Machine-readable tunables + IO surface (`params`/`inputs`/`outputs`/`exchange`), passed through verbatim for tooling/agents. |

> **Flags are top-level only, and re-read on every reload.** `reentrant`/
> `thread_safe`, `sink`/`role`, `on_fault`, `factory` (and the inert `json_fallback`) are parsed as **top-level
> JSON keys** — a `"reentrant":true` buried inside the nested `manifest` example or a
> description string is **not** honoured. They are re-parsed on **all** load paths
> (full open, cl.exe hot-recompile, cmake Rebuild), so toggling one + Save/Rebuild
> changes the live dispatch behaviour (e.g. `reentrant:false` immediately re-enables
> per-instance serialization). Closing/switching a project also frees **every**
> plugin it loaded — externals and manifest-renamed plugins included — so the next
> project never reuses a stale DLL handle.

**`manifest.params` validation** (on `cmd:open_project`): each instance's
`config` is walked against the declared params; mismatches emit an
`open_project_warnings` entry (`unknown_config_key` / `type_mismatch` /
`out_of_range` / `not_in_enum`). Warnings-only — the bad value still flows to
`set_def` (which defaults it); a typo never blocks project load. Plugins without
`manifest.params` skip validation.

### 7.1 Contribution points and capability declarations

The backend forwards these optional top-level declarations without interpreting
renderer parameters.

```json
{
  "name": "inspection",
  "description": "Measure parts and display their scores",
  "dll": "inspection.dll",
  "factory": "xi_plugin_create",
  "has_ui": true,
  "manifest": {
    "inputs": [{ "key": "frame", "type": "image" }],
    "outputs": [{ "key": "score", "type": "double" }]
  },
  "contributes": {
    "panel": { "entry": "ui/settings.html", "title": "Inspection settings" },
    "cards": [
      { "id": "score", "title": "Score", "kind": "value",
        "source": { "key": "score" }, "contract": "xi.report/1" },
      { "id": "live", "title": "Preview", "kind": "image",
        "source": { "channel": "preview" } }
    ],
    "layers": [{ "id": "boxes", "title": "Defects", "contract": "xi.overlay/1" }],
    "assistants": [{ "id": "teach", "title": "Teach", "kind": "guide" }],
    "tools": [{ "id": "measure", "title": "Measure" }]
  },
  "provides": ["inspection.score@1"],
  "requires": ["xi.ui.egress@1", { "iface": "xi.pack", "min": 1 }]
}
```

Each contribution point is optional. `panel.entry` is an HTML path relative
to the directory containing `plugin.json`. A declared panel works on its own.
Keep `has_ui: true` for legacy clients, which open `ui/index.html`. That is
also the fallback when no panel is declared and `has_ui` is true. Without
`panel.title`, the tab shows the instance and plugin names.

The other points take arrays of objects with string `id` and `title`.
Cards require a built-in `kind` (`value`, `image` or `table`) and a `source`
with a string `key` or `channel` plus any renderer parameters. Their optional
`contract` is `xi.report/1`. Layers require `contract: "xi.overlay/1"`.
Assistants require a string `kind`. Tools need only the common fields.
See [Contribution points](../internals/contribution-points.md) for rollout.

`provides` and string entries in `requires` use `name@version`. On successful
DLL load or reload the manager checks exact declarations on loaded plugins
(including the plugin being loaded), host interfaces at the requested numeric
version, and live capability registrations. The registry exposes names only,
so a live registration satisfies the name without verifying payload versions.
A missing capability logs a warning. Providers loaded later can satisfy it.
Declarations neither register handlers nor cause providers to load. Existing
`{ "iface": "...", "min": 1 }` entries in the same `requires` array retain
their mandatory host interface checks.

---

## Legacy C++ ABI — removed

There is no longer a C++-ABI fallback. The loader resolves the manifest's
`factory` symbol (default `xi_plugin_create`) and always calls it as the C ABI
`void* (const xi_host_api*, const char*)`, wrapping the result in a
`CAbiInstanceAdapter` (`xi_pm_load.hpp`, `make_adapter_guarded_`); the old
`xi::InstanceBase* xi_plugin_create(const char*)` shape would also fail the
`xi_plugin_abi_version` ≥ 13 gate (`XI_ABI_MIN_COMPAT`). Use `XI_PLUGIN_IMPL`.

## See also

- [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) — the task tour.
- [`data-types.md`](./data-types.md) — Pack / Image / typed I/O at the boundary.
- [`instances.md`](./instances.md) — instance load / persist / teardown.
- `backend/include/xi/xi_abi.h` + `xi_abi.hpp` — canonical headers.
