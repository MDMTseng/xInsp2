# Roadmap & status

A **thin** status: what's shipped (by area, linking to the doc that describes it —
never restating), the locked-in decisions, and the not-scheduled sketches in this
folder. This replaces the old `status.md` single-source-of-truth that drifted by
re-describing other docs.

## Shipped (master)

Last verified against `cad2572` (2026-07-31; checked 2026-12). Each row was
confirmed in code / `git log`; the linked doc is the home — this table does not
restate it.

| Area | Where it's documented |
|---|---|
| P0a — machine directory, principals, roles and command audit | [WS protocol](../reference/ws-protocol.md#machine-directory-and-authjson) |
| P0b — config choke point, `def_gen`, content-addressed history, script archive, `rollback` | [WS protocol](../reference/ws-protocol.md#config-history-and-rollback) |
| P4a — machine base override (`<machine-dir>/overrides/`, `set_instance_def {layer}`, `clear_override`, `get_instance_def {layers}`, collision / orphan warnings) | [WS protocol](../reference/ws-protocol.md#machine-base-overrides) |
| P4b — `xi.frame/1` `acq`, save bundle `xi.bundle/1` (`record_save`), `get_config_gen`, offline reproduction (`tools/xi_repro.py`) | [Guide](../guides/save-bundle.md), [bundle](../contracts/bundle.md), [`acq`](../contracts/frame.md#acq-the-settings-really-used) |
| P1 — host event journal `xi.event/1` (ring, segments + retention, `subscribe_events` catch-up, backpressure; audit moved onto it) | [WS protocol](../reference/ws-protocol.md#subscribe_events--unsubscribe_events), [files](../reference/ws-protocol.md#event-journal-files-and-eventsjson) |
| C ABI **v12** (`XI_ABI_VERSION 12`, `backend/include/xi/xi_abi.h`), plugin loading, instances | [`../reference/c-abi.md`](../reference/c-abi.md), [`../reference/instances.md`](../reference/instances.md) |
| **Pack plane** — the one plugin data plane (`xi.pack@1` door via `get_interface`; sources `emit_pack`); images/tensors as tag-8 self-describing blobs (spec 30, `xi.pack@4`); `$fault` propagation; producer-stamped `$seq` | [`../internals/pack-plane.md`](../internals/pack-plane.md), [`../reference/data-types.md`](../reference/data-types.md), [`../internals/data-layer.md`](../internals/data-layer.md), [`../new_gen/30-self-describing-blob-plane.md`](../new_gen/30-self-describing-blob-plane.md) |
| Typed I/O + contract codegen over sealed packs | [`../internals/typed-io.md`](../internals/typed-io.md) |
| Dispatch funnel (one emit → one run), dispatch groups, **ordered sinks** (`"sink": true` staged `push()` flushed in arrival order, `result_order`) | [`../internals/dispatch.md`](../internals/dispatch.md) §4, [`../new_gen/17-pack-ordering-semantics.md`](../new_gen/17-pack-ordering-semantics.md) |
| **Capability plane** — lib plugins as host-forwarded capability providers (`xi.cap@1` / `xi.cap.provider@1`), `--autoload-lib` + `--lib-config` | [`../new_gen/14-lib-plugin-capability-plane.md`](../new_gen/14-lib-plugin-capability-plane.md), [`../reference/c-abi.md`](../reference/c-abi.md) §6.2, [`../reference/lib-plugin-config.md`](../reference/lib-plugin-config.md) |
| **`imgcodec`** lib plugin — JPEG encode/decode capabilities (owns turbojpeg; core sheds OpenCV + its in-core encoder) | [`../../toolbox/imgcodec/README.md`](../../toolbox/imgcodec/README.md), [`../new_gen/34-jpeg-turbo-encode.md`](../new_gen/34-jpeg-turbo-encode.md), [`../new_gen/35-core-sheds-opencv.md`](../new_gen/35-core-sheds-opencv.md) |
| **`expose`** plugin — the script data-out sink (VAR replacement; subscribe-by-channel push + pull of one atomic `XEX1` frame) | [`../../toolbox/expose/README.md`](../../toolbox/expose/README.md), [`../guides/write-a-script.md`](../guides/write-a-script.md) |
| UI egress (`xi.ui.egress` / `xi.ui.sink` caps) | [`../internals/ui-egress.md`](../internals/ui-egress.md), [`../new_gen/31-ui-egress-and-plugin-ui.md`](../new_gen/31-ui-egress-and-plugin-ui.md) |
| **Pluginlets** — native + UI reuse units (`controls`, `live-view`), `xi_use_pluginlet`, runtime auto-mount | [`../new_gen/37-pluginlet-model.md`](../new_gen/37-pluginlet-model.md), `toolbox/pluginlets/` |
| `xi-*` web-component library, auto-webui from control descriptors, teach tools | [`../guides/plugin-ui.md`](../guides/plugin-ui.md), [`webui-and-ui-export.md`](webui-and-ui-export.md) |
| **Health contract** (`xi.health/1`: `get_health` + `health_changed`, mirrored to the FE; P2a instance state rows + `xi.health@1` plugin self-report) | [`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md), [`../internals/fe-be.md`](../internals/fe-be.md) |
| FE/BE supervisor + crash history; PLC line-safe as a comms plugin's sidecar | [`../internals/fe-be.md`](../internals/fe-be.md), [`../internals/comms-sidecar.md`](../internals/comms-sidecar.md) |
| WS API — **48** commands (incl. `get_instance_def`, `cmd:run` frame/meta injection, `commit_group`) | [`../reference/ws-protocol.md`](../reference/ws-protocol.md), generated table in [`../../backend/src/MAP.md`](../../backend/src/MAP.md) |
| Per-run result (`xi::result` + `run_result` event) | [`run-result.md`](run-result.md), [`../guides/write-a-script.md`](../guides/write-a-script.md) |
| Script surface: `XI_INSPECT_ENTRY`, `xi::kv` cross-frame state, `xi::async` / `parallel_for` with explicit `RunContext`, hot reload, DLL versioning | [`../guides/write-a-script.md`](../guides/write-a-script.md), [`../reference/c-abi.md`](../reference/c-abi.md) §6.3 |
| Sharded refcounted ImagePool (+ size-class pixel recycling), SEH crash isolation, one-phase watchdog, auto-respawn, atomic JSON writes, skip-bad-instance, compile diagnostics | [`../internals/fe-be.md`](../internals/fe-be.md), [`../guides/debug.md`](../guides/debug.md), [`hotpath-perf.md`](hotpath-perf.md) (C-1) |
| In-project plugins (incl. `"build":"cmake"`), hot reload, export-plugin, SDK scaffold, plugin webviews | [`../guides/write-a-plugin.md`](../guides/write-a-plugin.md) |
| Working copy (transactional scratch + commit + crash-resume) | [`../reference/ws-protocol.md`](../reference/ws-protocol.md) (`open_project` `working_copy`) |
| Capture / replay / record as plugins (`cache`, `record_save`, `record_replay`) | [`../reference/plugin-cache.md`](../reference/plugin-cache.md), [`../internals/pack-plane.md`](../internals/pack-plane.md) |
| Project assets + **testset** (`xi.testset/1`, S3) and the `folder_source` test-input source (`$origin:"inject"`, `$file` / `$label`) | [`../contracts/testset.md`](../contracts/testset.md), [`../../toolbox/folder_source/README.md`](../../toolbox/folder_source/README.md) |
| Versioned project assets: `list_assets` / `get_asset` / `put_asset`, `$asset` references in defs, `xi.asset@1`, [`xi.template/1`](../contracts/template.md), [`xi.model/1`](../contracts/model.md) | [`../reference/assets.md`](../reference/assets.md), [`../internals/assets.md`](../internals/assets.md) |
| Frame-perfect config swap verbs (`prepare`/`commit`, ABI v7) + `commit_group` drain barrier | [`../reference/c-abi.md`](../reference/c-abi.md), [`config-bundles-and-orchestration.md`](config-bundles-and-orchestration.md) (partially shipped) |
| [Declared HMI cards](../reference/hmi-cards.md) | [Contribution points phase 2](../internals/contribution-points.md) |
| Production HMI v1 + AOT export bundle (`--aot`, `tools/export_bundle.py`) | [`production-hmi.md`](production-hmi.md), [`../guides/deploy.md`](../guides/deploy.md) |
| Always-on dispatch, plugin switches (source on/off, output enable), `machine_only` def keys | [`../internals/dispatch.md`](../internals/dispatch.md), [`../guides/plugin-conventions.md`](../guides/plugin-conventions.md#switches) |
| Linux (aarch64/GCC) headless backend (merged `d5d73b1`, 2026-07-22) | [`linux-port.md`](linux-port.md) |
| Backend slim — `service_internal` god-header split, Engine pimpl, lifecycle TU split, generated backend map + agent navigation card (merged `c91b142`) | [`../../backend/src/MAP.md`](../../backend/src/MAP.md), [`../agent/NAVIGATION.md`](../agent/NAVIGATION.md) |

**15 plugins** ship under `toolbox/` (each with a `plugin.json`: blob_analysis,
cache, config_swap_probe, controls_demo, data_output, expose, imgcodec,
json_source, lut_owner, mock_camera, record_replay, record_save, synced_stereo,
template_probe, ui_egress), plus 2 pluginlets under `toolbox/pluginlets/` and a composed example
project in `toolbox/example/`. SDK demo plugins live under `sdk/examples/`. Full
test surface: [`../testing.md`](../testing.md).

## Removed (don't look for these)

- **The started / stopped state** (2026-12): `cmd:start` / `cmd:stop` are no-ops that reply
  `{"deprecated":true}`; the one-shot queue, `parallelism.max_inflight` and `run_mu` are
  gone. Stop the sources instead.
- **THE CUT — the Record data plane** (ABI v11 → **v12**, 2026-07-04; `ca30c58`,
  `3cab985`, `e4312c1` and siblings). Deleted: `xi::Record` + its COW /
  `DocRegistry` / pooled-doc (γ-4 doc refcount) machinery, the `emit_record` host
  slot + `doc_*` slots, the `xi.doc@1` interface, `xi::state()` (successor:
  `xi::kv()`), the `read_image_file` host slot (evicted to the `xi.image.decode`
  capability), the in-core JPEG encoder path (now the `imgcodec` lib plugin), the
  `xi_yyjson_abi` export + yyjson-layout load gate (`json_fallback` is parsed but
  vestigial). The plugin data plane is the `xi.pack@1` door only. Runbook:
  [`../new_gen/20-v12-execution-checklist.md`](../new_gen/20-v12-execution-checklist.md).
- **Five zero-caller WS commands** retired at THE CUT (55 → 50; ledger truth-up
  `6a41293`) — see [`../new_gen/11-command-usage-ledger.md`](../new_gen/11-command-usage-ledger.md).
- **`VAR` / `EMIT` + the core `vars` / preview / `subscribe` transport** (2026-06)
  — script data-out is the `expose` plugin. The extension's VAR-chip graph parser
  was deleted last (`cad2572`).
- **Zombie `shm_*` ABI fields + the `xi.legacy` monolith** (ABI v11, `c62a141`).
- **Process isolation + SHM mesh** (2026-05) — all plugins run in-process; see
  [`../internals/fe-be.md`](../internals/fe-be.md). The `instance.json` `isolation`
  field is accepted-but-ignored.
- **cJSON, the explored MessagePack/CWPack wire, the `xinsp-comms` gateway** — see
  [`../internals/data-layer.md`](../internals/data-layer.md) (data) +
  [`../internals/comms-sidecar.md`](../internals/comms-sidecar.md) (PLC is a plugin;
  line-safe is its own sidecar process).
- **The multi-verb dispatch surface** (2026-06, ABI v6) — `emit_trigger` /
  `emit_resource` / `fetch_image` / `fetch_resource` / `emit_dispatch`, trigger-bus
  correlation policies, the host record/replay recorder, and the legacy
  `xi::ImageSource` + `grab()` pull-model. (Its v6 successor `emit_record` was in
  turn deleted at THE CUT; sources now `emit_pack`.) See
  [`../internals/dispatch.md`](../internals/dispatch.md).
- **Plugin certification** (cert.json / baseline / certify-on-load gate /
  `recertify_plugin`) — plugins now load trusted (speed-first); no cert gate or UI.
- **FE-brokered PLC safe-state** (the `--safe-state` flag + `set_safe_state` ABI
  verb + FE→PLC delivery sink) — replaced by a comms plugin's crash-watching
  sidecar; see [`../internals/comms-sidecar.md`](../internals/comms-sidecar.md).
- **ws commands `preview_instance` / `process_instance` / `compare_variants`** —
  redundant with `cmd:run`.
- **In-process `TypedPack<Schema>` / `TypedPackBuilder` / `PackSchema`** (2026-07-11,
  `cba51fe`) — the second in-process pack container, 0 production consumers.
  `Pack`/`PackBuilder` is the one container; the *script-side* `ScriptTypedPack`
  (key-based, `xi_use.hpp`) is unrelated and lives on. See
  [`../internals/pack-plane.md`](../internals/pack-plane.md).
- **Cooperative-cancel layer** (2026-07-11, `93de38b`) — the ticket-epoch
  soft-cancel (`arm_cancel`/`begin_inspect`/cutoff, the `xi_script_set_global_cancel` /
  `xi_script_inspect_begin` thunks, the `no_verdict`/`watchdog_cancelled` emit).
  The watchdog is one phase (overrun → grace → hard `_Exit`+respawn); per-task
  `CancelToken` + `Future::cancel()` + token-only `cancellation_requested()` kept.
- **Ambient per-run TLS + guard family** (2026-07-11, `a293cfe`) —
  `g_trigger_ctx_`/`TriggerCtxScope`, the silent-result guard, `g_run_id_` TLS +
  `xi_script_set_run_id`. Replaced by ONE explicit host-side `RunContext`
  (propagated by `xi::async`/`xi::parallel_for`/`xi::spawn_worker`); off-run
  reads fail loud. See [`../reference/c-abi.md`](../reference/c-abi.md) §6.3.
- **ui-components "export mode A" status-monitor bundle** (`monitor.mjs` /
  `build-monitor`) — built 2026-06-25, deleted with the vars/preview strip
  (`738830d`); export mode B (`ui-components/export/create-webapp.mjs`) remains.

## Decision log (locked-in)

- **Everything over WS framing** (no BPG). Backend is a standalone exe (no N-API).
- **No graph-authoring editor.** The script is the source of truth. (The
  read-only Pipeline Graph view was removed with step-map P2c; the step map's
  code map is read-only for structure, decision D6.)
- **C++ via MSVC `cl.exe`**, versioned DLL naming for Windows lock survival. No
  Cling/ClangREPL.
- **Stable C ABI; no C++ types cross the boundary.**
- **Dependency-free host** — only yyjson + stb_image_write vendored; OpenCV / IPP /
  turbojpeg optional.
- **VS Code is the IDE; no in-house editor. Headless backend** drives from any WS
  client.

## Production-readiness supplement (2026-12-14)

The gap list from the 2026-12-14 platform-roles review (13-vendor survey,
one production-line analysis, three independent reviews). Roles and
principles: [`../architecture-roles.md`](../architecture-roles.md). Status
codes: **D** = discussed / accepted, **T** = tentatively agreed. Item 1's instance state table is shipped (P2a); workflows: P2b-1 shipped (table, discovery, state, result tags), P2b-2 shipped (subscriptions, `$tag`, zero-copy fan-out, per-workflow lanes), P2b-3 shipped (`call`/`call_async`, workflow-scoped `commit_group`). Item 2 is shipped (P0a + P0b); items 4 and 5 are shipped (P1, P3). Items 1–5 have one combined design:
[`production-ready-core.md`](./production-ready-core.md).

| # | Item | Layer | Status | CT decision / note |
|---|---|---|---|---|
| 1 | State model: instance state table (`xi.health@1` self-report + core fill-in), **workflows**, result tags (per-workflow seq, `prov`), shared instances | core, contract | D | P2a shipped: instance state rows, `xi.health@1`, core fill-ins, opt-in `fault_streak`, `instance_state` journal kind ([`../new_gen/04-health-contract.md`](../new_gen/04-health-contract.md#instance-state-rows-p2a)). P2b-1 shipped: `XI_WORKFLOW` table export + once-per-run I/O check (`XI_SYS_BAD_IO`), `list_workflows` + `xi::workflows()`, `workflow`/`workflow_state` journal kinds, `run_result` `workflow` + `prov {wf_seq, wf_gen}`, runtime use-trace → `used_by` + workflow health ([`../reference/ws-protocol.md`](../reference/ws-protocol.md#list_workflows)); P2b-2 shipped: `project.json` `workflows` block (subscribe + `$tag` filter), zero-copy fan-out, one lane per workflow ([`../guides/write-a-script.md`](../guides/write-a-script.md#workflows-block--subscriptions-and-tag)); P2b-3 shipped: `xi::workflow(..).call`/`call_async`, `commit_group {workflow}` holding only the touched workflows, `wf_gen` advancing on a used def change ([`../guides/write-a-script.md`](../guides/write-a-script.md#calling-a-workflow--call--call_async)). Workflow = named script function with declared typed I/O (`XI_WORKFLOW`; none = `main`). Triggered by subscribing to sources (zero-copy fan-out, per-workflow lane) or called (`call`/`call_async`, per-call cancel). Core owns workflow state, seq, health propagation (runtime use-trace), switch scope; no aggregation, no pairing. BE death = comms sidecar. Primitives only, no per-trigger guarantee. |
| 2 | Auth + core-written audit + config history / rollback | core | T | P0a and P0b shipped. |
| 3 | Machine base override + per-frame actual settings + save bundle | core, contract, tools | D | P4a (machine override) and P4b (actual settings, save bundle, offline reproduction) shipped. Core merge of a per-machine override of **any** instance def; program updates don't overwrite it. Actual settings = optional `xi.frame/1` metadata filled by the source. Acceptance = offline verdict reproduction. |
| 4 | Host event stream (seq + `boot_id`, persisted, pack refs, N+1 catch-up) | core | D | P1 shipped: journal, segments + retention, `subscribe_events`, backpressure. P3 shipped: packs attached with `xi::result_attach` (window + `pack_ref_bytes` budget) and `xi.events@1` in-process subscriptions ([`../reference/c-abi.md`](../reference/c-abi.md#66-xievents1--in-process-event-subscription)). |
| 5 | `xi.control@1` — plugins issue control commands in-process | core | D | Same command table + seat/role allow-list + audit. Permissions: open all now, tighten later. P3 shipped: `submit` / `call`, principal `plugin:<instance>` ([`../reference/c-abi.md`](../reference/c-abi.md#65-xicontrol1--a-plugin-as-a-control-client)). |
| 6 | Project asset read/write entry + `xi.model/1`, `xi.template/1`; assets switch with prepare/commit | core, contract | shipped 2026-12-15 | [`project-assets.md`](./project-assets.md) has what differs from the design and what is open. `get_dashboard` stays one release as an alias. |
| 7 | Runtime-only deploy: precompiled script, encrypted assets, licence-check hook | core hook, tools | shipped 2026-12-16 | `export` (no compiler, checked against its manifest, verified against the project) and production mode on the dev box. Guide: [`../guides/deploy.md`](../guides/deploy.md); open points: [`export-and-production-mode.md`](./export-and-production-mode.md). |
| 8 | Plets into the SDK + version negotiation; third-party UI renderers loaded at runtime | SDK, clients | D ([design](./plets-in-packages.md)), shipped ([reference](../reference/plet-host.md)) except for moving the official plets into a package | Plets ship in a **package** and load at runtime; core/clients know only "plets a package brought". |
| 9 | Shared native DLL rules (ORT, OpenCV, camera SDKs) + lint | SDK, tools | T | Shipped: the one-DLL-per-base-name rule, optional `native_deps`, `tools/native_dll_lint.py` and a load-time host warning ([`../guides/write-a-plugin.md`](../guides/write-a-plugin.md#shared-native-dlls)). Linux leg of the host warning open. |
| 10 | Schema completion, reject unknown keys; split SDK headers from core headers | SDK, tools | T | Shipped: complete `plugin.schema.json` that rejects unknown keys (the host only warns), and `sdk/headers.json` + `tools/check_sdk_headers.py`. Follow-up: move the plugin-facing headers into their own include folder once in-flight branches land. `expose` and `json_source` still include the core headers `xi_pack.hpp` / `xi_ingress.hpp`, so the ingress path needs a plugin-facing form first. |
| 11 | External plugin migration (contracts, `xi.pose/1`, overlay off the result image, manifests) | plugin | T | Do it with the [v13](./abi-v13.md) port, so plugins port once. |
| 12 | First official plugins: ONNX inference, two-light frame pairing, camera reconnect, `record_save` retention/quota, gateway template | plugin | D | The official toolbox is a **separate repo**; platform-repo plugins verify platform mechanisms (useful is fine, completeness is not a goal). Existing `toolbox/` need not move. |

**Order.** Stage 1 is items 1–5, designed together (design written; code waits
for CT's go). Stage 2 is items 6 and 7. In parallel, items 8–10 go to Codex
(no core change), and items 11 and 12 go to the external plugins repo with the
v13 port.

### Reviews and first real cameras (2026-12-17)

Items 1 to 10 of the production-ready core are in. Three reviews and a trial with four USB cameras then showed one pattern:
a failure could look like a good state. Fixed since: failed plugins and undelivered outputs
([script guide](../guides/write-a-script.md)), sources after a boot, health and heartbeat
([health](../new_gen/04-health-contract.md)), saving and unsaved values ([deploy](../guides/deploy.md)), and the process-wide 1 ms timer,
which stopped a USB camera as soon as a second one was sending. What to change in existing projects:
[upgrade notes](../guides/upgrade.md). What is still open: [known issues](known-issues.md#open-after-the-first-real-camera-trial-2026-12-17).

## Known issues / open bug list

[`known-issues.md`](known-issues.md) — what's still open at `cad2572` (re-verified
2026-12): latent/edge correctness, design DO-LATERs, bounded-in-practice and
won't-fix rationale, and the residual backlog, tagged by design theme.

## Design pages in this folder, by status

Each graduates into `reference/` or `internals/` when it fully ships. Several are
platform requests from RFC [#65](https://github.com/MDMTseng/xInsp2/issues/65)
(FR-1 shipped — trigger metadata originally rode `emit_record` +
`current_trigger().meta()`; since THE CUT it travels as entries of the source's
sealed pack; FR-7 mostly via the instance docs).

**Shipped — kept as design history**

- [`expose-plugin-and-output-transport.md`](./expose-plugin-and-output-transport.md) —
  the VAR replacement. **Shipped** (`d4616b9`, 2026-06-30); the plugin's README is
  now the doc of record.
- [`run-result.md`](./run-result.md) — per-run signed verdict record; Phase 1 + 2
  shipped (the full status-band + HMI/PLC wiring remains sketch).
- [`production-hmi.md`](./production-hmi.md) — operator dashboard: v1 + AOT export
  shipped; v2/v3 not scheduled.
- [`linux-port.md`](./linux-port.md) — Linux (aarch64) headless backend merged to
  master (`d5d73b1`); the remaining inventory is the going-forward rule.
- [`core-simplification.md`](./core-simplification.md),
  [`burr-round2.md`](./burr-round2.md), [`burr-round3.md`](./burr-round3.md),
  [`core-bug-hunt-2026-06.md`](./core-bug-hunt-2026-06.md) (+ its
  [fix plan](./core-bug-hunt-2026-06-fix-plan.md)) — executed audit/fix campaigns.

**Partially shipped**

- [`batch-testing.md`](./batch-testing.md) — batch test over a testset (U7).
  Phase 1 shipped: the `tools/xi_batch.py` CLI + static HTML report. Phase 2
  (a Batch tab in the workbench) is not built.
- [`webui-and-ui-export.md`](./webui-and-ui-export.md) — the `xi-*` component
  library, auto-webui, teach tools and export mode B shipped (#71–#80, 2026-06-25;
  widgets now live in pluginlets); export mode A was later deleted.
- [`interactive-tool-registry.md`](./interactive-tool-registry.md) — pull-model
  teach tools shipped (`1940007`); the `xi_host_request_editor` host-request path
  is not built.
- [`config-bundles-and-orchestration.md`](./config-bundles-and-orchestration.md) —
  `prepare`/`commit` verbs + `commit_group` + `config_swap_probe` shipped; the
  controller plugin, plugin→instance host_api (FR-4), config-set store and
  branch-graph view are not scheduled.
- [`hotpath-perf.md`](./hotpath-perf.md) — C-1 shipped, B-1/B-2 moot; the rest
  findings-only.

**Waiting for the external plugin port**

- [ABI v13](./abi-v13.md) tracks the coordinated bump and plugin migration.

**In progress**

- [`step-map-and-hmi.md`](./step-map-and-hmi.md) — **in progress on
  `feat/step-map` (P0 → P3)**. `XI_STEP` markers + `xi::each` scopes give the script
  named steps; a VS Code code map (replaces Pipeline Graph) and HMI cards bound to
  step paths, both from one per-run trace over `expose`. Panel UI spec, runnable
  template and the work-package contract: [`step-map-ui/`](./step-map-ui/spec.md),
  [`contract.md`](./step-map-ui/contract.md).

**Designed, waiting for go**

- [`production-ready-core.md`](./production-ready-core.md) — items 1–5 of the
  production-readiness supplement: instance state table + workflows (subscribe
  fan-out on the dispatch-lane machinery, `call`), auth + audit + config history, machine override, host event
  stream, `xi.control@1`. Phased P0–P4.
- [`project-assets.md`](./project-assets.md) — item 6 (shipped): generic asset read/write entry (hash + media type), `$asset` def refs switched by prepare/commit, `xi.model/1` / `xi.template/1`; replaces `get_dashboard`.
- [`export-and-production-mode.md`](./export-and-production-mode.md) — item 7, shipped: what differs from the design, and what is open.
- [`plets-in-packages.md`](./plets-in-packages.md) — item 8: plets ship prebuilt in packages, runtime `import()` in clients, `xi.plet-host/1` version negotiation.

**Not scheduled (design settled, need-driven)**

- [`memory-domains.md`](./memory-domains.md) — GPU/device memory domains as a
  lib-plugin (`xi.gpu.pool`) over the reserved `loc` descriptor key; the core owes
  ONE pool-handle finalizer primitive. Design settled 2026-07-15.
- [`stream-markers.md`](./stream-markers.md) — source-emitted in-band stream
  control markers (`$eof`/`$segment`/`$count`); zero core change. Design settled
  2026-07-15.
- [`video-egress.md`](./video-egress.md) — H.264 video arm on `xi.ui.egress`
  (stateful `xi.video.encode` cap + WebCodecs client); ladder `h264(hw)→jpeg→raw`,
  `$seq` join, subscribe-edge IDR. Design settled 2026-07-15 (hardware-encode spike
  `a9889dc` → defer).
