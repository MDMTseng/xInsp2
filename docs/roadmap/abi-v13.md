# ABI v13 migration checklist

**Blocked on scheduling the external `../plugins` port.** CT decided to ship
the C4 changes together with that batch so plugin authors port and rebuild
once. Keep the host at v12 until then. The in-tree image migration is complete.

Evidence below refers to `e5440b62`. Bare header names are relative to
`backend/include/xi/`. The [current ABI reference](../reference/c-abi.md)
describes the shipping contract.

## Release gates

- **Pending — rebuild all plugin DLLs.** `xi_abi.h:164,171,176` sets both
  version bounds to 12 and pins the 64-bit host table to 112 bytes.
  Raise both bounds to 13 and update the layout checks in `xi_abi.h:605–620,936–947`
  with the slot removals. The loader rejects older binaries below the minimum
  (`xi_cabi_adapter.hpp:53–70`).
- **Already enforced — check package manifests.** `xi_packages.hpp:78–87`
  checks the declared `abi` range against the host. Discovery skips a package
  pinned to `"12"` on v13. A range such as `">=12 <14"` already admits 13,
  so the DLL check still matters. Port and test the binaries before declaring
  v13 support. See the [package rules](../reference/packages.md)
  (`docs/reference/packages.md:26–32`).

## Interface changes

### Make input pixels const — pending

Both `xi.imaging@1` and `xi_host_api` return writable `uint8_t*` from
`image_data` for every valid handle (`xi_abi.h:253,260–264,736`). Make reads
const and remove the SDK's mutable shortcuts (`xi_abi.hpp:121,145–146,643–655`
and `xi_image.hpp:126,158–177`).
Plugins must use `xi.imaging_rw@1.image_write` explicitly for writes
(`xi_abi.h:286–289`). Allocate a separate output for shared inputs. The
existing write path returns null unless the handle has a single owner
(`xi_image_pool.hpp:464–479`).

### Widen the inspection frame — pending

The loader types both entry points with `int` (`xi_script_loader.hpp:45,49`).
The script macro exports that width (`xi_use.hpp:1051–1055`), and
`backend/src/service_inspect.cpp:92,184,236–238` passes the same hint to the
crash breadcrumb and script. Use `int64_t` throughout the v2
`xi_inspect_entry_tv` path, including `last_frame` and its two `%d` formatters
(`xi_crash_dump.hpp:87,536,571`). Rebuild script DLLs and AOT bundles.
Update handwritten entry points and any plugin helpers that narrow the frame.

### Delete the three xi.pack@1 image slots — in-tree callers migrated

Remove `builder_add_image`, `builder_adopt_image` and `get_image`
(`xi_abi.h:463–466,489`), host adapters (`xi_pack_abi.hpp:289,314,434`)
and SDK wrappers (`xi_abi.hpp:221,225,404`).
External plugins should use `xi.pack@4` blob reads and copies or forward a
borrowed `xi.pack@5` handle via `builder_adopt_blob` while the source pack
lives (`xi_abi.h:568–577,583–602`). The handle path is available.
`tools/check_image_slots.py:7–21,29–36` guards against reintroducing callers
while allowing the frozen definitions and tests until the bump.

### Remove the compression fallback — pending

The host field `xi_host_api.compress_image` (`xi_abi.h:832`) and
`xi.preview@1` share an implementation (`xi_image_pool.hpp:763–765,797–798`).
Delete the field and the legacy branch of `xi::Plugin::compress()`
(`xi_abi.hpp:616–627`). Use the SDK helper or resolve `xi.preview@1` directly
and handle an unavailable encoder.

### Let `commit` return a status — pending

`xi_plugin_commit` is `void`, and the export `XI_PLUGIN_STAGED` generates swallows an
exception (`xi_abi.hpp`), so the host cannot tell a failed commit from a good one. On
v12 it compares `get_def()` with the prepared def (`check_commit_` in
`service_cmd_dispatch.cpp`), which can only warn when a plugin normalizes its def.
Change the export to `int xi_plugin_commit(void* inst)` (0 = live, as
`xi_plugin_prepare`), return nonzero from the macro's catch blocks, and drop the
comparison. In the same change, define how the host drops a staged def (v12 has no way to
say it, so after a failed rollback the host skips `commit()`: `StagedDef::abandoned`).

### Return UTF-8 instance folders — pending

Windows currently narrows the filesystem path through the ANSI code page
with `.string()` before registration (`xi_pm_project.hpp:722,803`,
`xi_pm_instances.hpp:78,240`). The registry stores those bytes unchanged
(`xi_instance_folders.hpp:24–26,34–37`) and `xi_host_api.instance_folder`
copies them verbatim (`xi_image_pool.hpp:736–743`). Preserve UTF-8 from the
native path through the callback. Plugins should count bytes for buffer sizing
and decode UTF-8 before calling wide Windows APIs. Remove ANSI conversions.

## Additive interfaces planned (not v13 gates)

[`production-ready-core.md`](./production-ready-core.md) adds only
`get_interface` ids and additive contract fields, so none of it needs a
version bump or blocks v13. They are listed here because the external port is
the natural time for plugins to adopt them:

- `xi.health@1` — plugin self-report of service state (`self` / `report` /
  `set_custom`). **Shipped on v12 (P2a)**: [`../reference/c-abi.md`](../reference/c-abi.md#64-xihealth1--plugin-service-self-report) §6.4.
- `xi.control@1` — in-process control commands through the WS command table
  and role gate (`self` / `submit` / `call`). **Shipped on v12 (P3)**:
  [`../reference/c-abi.md`](../reference/c-abi.md#65-xicontrol1--a-plugin-as-a-control-client) §6.5.
- `xi.events@1` — in-process subscription to the host event journal, with the packs
  attached by `xi::result_attach`. **Shipped on v12 (P3)**:
  [`../reference/c-abi.md`](../reference/c-abi.md#66-xievents1--in-process-event-subscription) §6.6.
- Contracts: `xi.health/1` row fields (instance rows shipped in P2a; `used_by` and `kind: workflow` shipped in P2b-1), `xi.run-outcome/1` `workflow` + `prov`
  + system code `XI_SYS_BAD_IO` (**shipped on v12, P2b-1**), `xi.frame/1` optional `acq`, reserved pack key
  `$tag`, new `xi.event/1`.
- Script side (not the plugin ABI): an optional workflow-table export from
  `XI_WORKFLOW` (**shipped on v12, P2b-1**: `xi_script_workflows`,
  [`../reference/c-abi.md`](../reference/c-abi.md#63-optional-script-dll-exports-polaris2) §6.3) plus host thunks for `xi::workflow(...).call` / `call_async` (**shipped on v12, P2b-3**: `xi_script_set_workflow_calls`), and
  `xi_script_set_result_attach_callback` behind `xi::result_attach` (**shipped on v12, P3**).
  The workflow entry takes the same `int32_t frame` as `xi_inspect_entry`, so it
  widens with it at v13. Script DLLs rebuild anyway at v13 (the `int64_t` frame change).

## Manifest warnings — pending

Warn at plugin load when `plugin.json` contains `trigger_policy`, `isolation`
or `json_fallback`. Remove these keys from plugin manifests. They add no
dispatch, process or serialization behavior. The parser reads `json_fallback`
but the ABI check discards it (`xi_pm_parse.hpp:307–315`,
`xi_cabi_adapter.hpp:46–52`). The existing handling of `trigger_policy` in
project config and `isolation: "process"` in instance config is separate
(`xi_pm_project.hpp:446–448,814–825`). No toolbox plugin manifest still
declares these keys.
