# Upgrade notes

What an existing project, script or plugin has to change, newest first. Only changes that can
alter behaviour without a compile error, or that need an action, are listed.

## ABI v13

**Rebuild every plugin and every script.** The backend refuses a plugin built for ABI 12
(`xi_plugin_abi_version` below 13) and a script DLL without the new version stamp. In-tree
plugins, the SDK templates and examples are ported; the steps below are for your own code.
The full list is in [`roadmap/abi-v13.md`](../roadmap/abi-v13.md); the contract in
[`reference/c-abi.md`](../reference/c-abi.md) §4.

### Plugins (C++ SDK)

| Change | Before (v12) | After (v13) |
|---|---|---|
| Input pixels are read-only. `host->image_data()` and `xi::Image::data()` return `const uint8_t*`; `HostImage::data()` has no mutable overload. | `uint8_t* p = img.data(); p[i] = 0;` | Write only into an output you own: `uint8_t* p = img.write();` (`nullptr` on an input view), or `image_write(h)` on a fresh `image_create` handle. A filled `blob_mint` payload: wrap it with `xi::Image::view_rw(w, h, c, (uint8_t*)payload)`. |
| `xi.pack@1` image slots are gone. | `out.image("img", w, h, c, px);` / `out.adopt_image(...)` / `in.image("img")` | `out.blob(...)` with an `xi/image` descriptor, or `blob_mint` + `adopt_blob`; read with `in.image_blob("img")`. |
| `compress_image` field is gone. | `host->compress_image(px, w, h, c, q, out, cap)` | `compress(px, w, h, c, q, out, cap)` (SDK, `xi.preview@1`). It returns 0 when the host has no encoder: skip the preview. |
| `commit()` returns a status, and staging can be dropped. | `void commit() override { swap(); }` | `bool commit() override { swap(); return true; }` — return `false` when the staged def did not go live. Override `bool drop_staged()` to forget what `prepare()` staged (return `true` when it did; `XI_PLUGIN_STAGED` does not compile without the override). |
| `emit()` returns why a frame was dropped. | `emit(std::move(out));` | `int rc = emit(std::move(out));` — `XI_EMIT_OK`, or `XI_EMIT_NOT_READY` / `_UNROUTED` / `_QUEUE_FULL` / `_HELD` / `_STOPPED` / `_EINVAL`. Ignoring it is allowed. |
| `instance_folder` is UTF-8. | `std::filesystem::path(folder_path())` | `folder()` (a decoded `std::filesystem::path`). |

### Plugins with hand-written C exports

```c
/* v12 */
void xi_plugin_commit(void* inst) { swap(inst); }
int  xi_plugin_exchange(void* inst, const char* cmd, char* rsp, int len) {
    /* ... */ if (len < n + 1) return -n;   /* host ran the command again */
}

/* v13 */
int xi_plugin_commit(void* inst) { return swap(inst) ? 0 : -1; }
int xi_plugin_prepare(void* inst, const char* def, const char* folder) {
    if (!def) { drop_staging(inst); return 0; }   /* the host drops a staged def */
    /* ... */
}
int xi_plugin_exchange(void* inst, const char* cmd, char* rsp, int len) {
    if (!cmd) return copy_kept_reply(inst, rsp, len);   /* second call: no command */
    /* ... */ if (len < n + 1) { keep_reply(inst, reply); return -n; }
}
```

`xi_plugin_abi_version()` must return 13. `xi_pack_v1::emit_pack` returns `int32_t`,
`image_data` returns `const uint8_t*`.

### Scripts

| Change | What to do |
|---|---|
| The frame number is 64-bit: `XI_INSPECT_ENTRY(t, frame)` gives an `int64_t frame`, `XI_WORKFLOW` bodies `wf.frame` is `int64_t`. | Nothing, unless you store it in an `int` (warning C4244): use `int64_t`. |
| A script DLL exports `xi_script_abi_version`. | Recompile (the backend does it on open). A hand-built script DLL that does not get `xi_script_support.hpp` force-included writes `XI_SCRIPT_ABI_STAMP();` once. |
| `xi::Image::data()` is read-only. | `img.write()` on an image you made. |

### Manifests

`plugin.json` keys `trigger_policy`, `isolation` and `json_fallback` do nothing; the backend
warns at load. Remove them. A package `"abi"` range must admit 13 (`">=13 <14"`).

## 2026-12-17

**Rebuild every script and plugin.** The new checks are in the headers, so an old DLL keeps the old behaviour.

### Scripts

| Change | What to do |
|---|---|
| `xi::use(name).process(...)` returns a **fault pack** when the instance is missing, crashed, quarantined or recovering. It used to return an empty pack, and a script that read `value_or(0)` could judge OK. | Check `if (!out) { xi::ng(9, std::string(out.fault_reason().value_or("no answer")).c_str()); return; }`. `!out` is true for a fault and for an empty pack. Replace `!out.valid()` by `!out`: `valid()` is true for a fault pack. |
| A value that decides the verdict | Read it as required. A missing value is NG, not 0. |
| `std::this_thread::sleep_for(1ms)` takes about 15.6 ms: the backend no longer sets a 1 ms timer for the whole process. | Use `xi::precise_sleep` (`<xi/xi_wait.hpp>`). `--timer-1ms` brings the old timer back; it can stop USB cameras, see below. |

### Projects

| Change | What to do |
|---|---|
| A source can start by itself after a boot or a crash (`auto_start`). It is off by default. | Set it per machine, in the [machine layer](../reference/ws-protocol.md#machine-base-overrides). A source that somebody stopped stays off. |
| `save_project` saves every plugin instance, all or nothing. It used to answer OK without them. | Nothing. Note that a **recipe** file now holds the instance defs too, so `load_project` applies them, camera settings included. |
| The line is `degraded` when an instance does not run, a source is off, silent or not inspected, or an output did not take a pack. | Expect an alarm where an old project looked healthy. The reason and the name are in [`get_health`](../new_gen/04-health-contract.md). |
| More than one worker and an output: results can leave in another order than the frames. The default did not change; the docs were wrong. | Set `parallelism.result_order` to `"arrival"` if an output counts parts. Opening the project warns. |
| A hang inside a command is ended at the command's deadline (60 s or more), not after 15 s. | Nothing. Update the supervisor and the backend together. |

### Plugins

| Change | What to do |
|---|---|
| Sources and outputs remember their switch; a source tells the host whether it is on. | Adopt `auto_start`, `switched_off` and `xi.source@1`: [plugin conventions](./plugin-conventions.md#switches). |
| Short sleeps | As for scripts. |
| `xi::OutputSwitch::push()` returns a `bool`. An output that is enabled but did not deliver used to answer "taken". | `if (!out_.push(cmd, send_)) out.fault("not_delivered", "plc");` in `process()`. The compiler warns where the result is ignored. See [outputs](./plugin-conventions.md#output-enabled--disabled). |

## Pose keys to xi.pose/1

Status: draft for CT review.

The pose_register plugin is retired. Its flat keys `pose_x`, `pose_y`,
`pose_angle` (live) and `ref_x`, `ref_y`, `ref_angle` (taught) become one
[xi.pose/1](../contracts/pose.md) pose. Build both as rigid maps
`M = T(x,y) · R(angle)`, with the angle in degrees from +X toward +Y.
Then `to_cur = M_live · invert(M_ref)`. Use `xi::pose::compose` and
`xi::pose::invert` from `xi_pose.hpp`. Missing live keys mean a fault,
not identity.
