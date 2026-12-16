# xInsp2 documentation

> **Scope:** one-page index — pick the entry closest to your task. Each fact has
> exactly one home; see [When to update what](#when-to-update-what) below.

> **Continuing development? Start at [`NEXT.md`](./NEXT.md)** — current state,
> decisions waiting on CT, the prioritized backlog, and the branch inventory.

New here? Read [`overview.md`](./overview.md) first (~20 min). **Want to hack on
xInsp2 itself?** Jump to [Develop xInsp2](#develop-xinsp2-itself) below.

## Understand
| File | Question it answers |
|---|---|
| [`overview.md`](./overview.md) | What is this? Mental model, architecture-in-one-picture, the core nouns. |
| [`architecture-roles.md`](./architecture-roles.md) | Who owns what: core, FE, comms sidecar, plugins, plets, contracts, SDK, packages, clients, script — and the design principles. |
| [`repository-map.md`](./repository-map.md) | What's in the repo? The four products, per-package ownership / version / build / test / outputs. |

## Do (`guides/`)
| Guide | When to read |
|---|---|
| [`guides/build-and-run.md`](./guides/build-and-run.md) | Set up a machine, build, run on day one. |
| [`guides/write-a-script.md`](./guides/write-a-script.md) | Write the inspection script for a project. |
| [`guides/instance-lifecycle.md`](./guides/instance-lifecycle.md) | Operator tour: plugin folder → create instance → use from script → delete. |
| [`guides/write-a-plugin.md`](./guides/write-a-plugin.md) | Author a plugin (in-project + standalone) + its UI. |
| [`guides/create-a-package.md`](./guides/create-a-package.md) | Bundle and lint a package. |
| [`guides/plugin-conventions.md`](./guides/plugin-conventions.md) | Toolbox plugin conventions v1 and lint. |
| [ROI that follows a locator](./guides/plugin-conventions.md#roi-that-follows-a-locator) | Teach a locator and bind an ROI to a named [pose](./contracts/pose.md). |
| [`contracts/README.md`](./contracts/README.md) | Versioned pack data contracts. |
| [`guides/plugin-ui.md`](./guides/plugin-ui.md) | Build a plugin's UI with the xi-components web components (playground, wiring, teach UIs, auto-panels). |
| [`guides/plugin-caveats.md`](./guides/plugin-caveats.md) | The non-obvious gotchas to skim before shipping a plugin (concurrency, prepare/commit, UI patterns). |
| [`guides/debug.md`](./guides/debug.md) | Something crashed — what's caught, crash reports, attach a debugger. |
| [`guides/batch-testing.md`](./guides/batch-testing.md) | Run the inspection over a labeled testset: confusion matrix, measurement Cpk, A/B compare (`tools/xi_batch.py`). |
| [`guides/save-bundle.md`](./guides/save-bundle.md) | Save production frames with their config and run them again offline (`tools/xi_repro.py`). |
| [`guides/extend-the-ui.md`](./guides/extend-the-ui.md) | Add a command / tree / webview to the VS Code extension. |
| [`guides/upgrade.md`](./guides/upgrade.md) | What an existing project, script or plugin must change. |
| [`guides/real-camera-test.md`](./guides/real-camera-test.md) | Try a camera plugin on a real machine, and leave it as it was. |
| [`guides/deploy.md`](./guides/deploy.md) | Production: boot order, export and verify a bundle, production mode, working-copy edits. |

## Exact contracts (`reference/`)
| Reference | Subject |
|---|---|
| [`reference/assets.md`](./reference/assets.md) | Project assets: files, versions, `$asset` references in defs, plugin access. |
| [`reference/packages.md`](./reference/packages.md) | Package format, discovery order and ABI compatibility. |
| [`reference/plet-host.md`](./reference/plet-host.md) | `xi.plet-host/1`: what a package's plet UI gets from a client, its manifest and build, and which version is loaded. |
| [`reference/c-abi.md`](./reference/c-abi.md) | Plugin DLL exports + the `xi_host_api` service table + the `get_interface` planes (`xi.pack@1`, the capability plane) + optional script exports — one ABI doc. |
| [`reference/data-types.md`](./reference/data-types.md) | What crosses the boundary: Pack + Image + typed I/O. |
| [`reference/ws-protocol.md`](./reference/ws-protocol.md) | WebSocket commands / replies / events / binary frames. |
| [`reference/hmi-cards.md`](./reference/hmi-cards.md) | HMI card kinds, expose bindings, project layout and counter origins. |
| [Controls pluginlet](../toolbox/pluginlets/controls/README.md) | Geometry bindings, image editing and draft definitions. |
| [`../toolbox/pluginlets/overlay/README.md`](../toolbox/pluginlets/overlay/README.md) | Overlay pluginlet: native `Overlay` builder, demand gate, `<xi-overlay-layer>` renderer for [`xi.overlay/1`](./contracts/overlay.md). |
| [`reference/instances.md`](./reference/instances.md) | Instance load / persist / registry / teardown + `instance.json`. |

## How it works inside (`internals/`) — SHIPPED design-of-record
| File | Subsystem |
|---|---|
| [`internals/contribution-points.md`](./internals/contribution-points.md) | Plugin UI declarations, instance panels and built-in renderers. |
| [`internals/data-layer.md`](./internals/data-layer.md) | The sealed keyed-buffer Pack as the data layer (ABI v12): memory == wire == disk, cross-ABI refcount; what THE CUT removed (Record / yyjson doc / γ-4). |
| [`internals/pack-plane.md`](./internals/pack-plane.md) | The v3 Pack data currency: container memory model, seal/registry/owner sweep, `$fault`/provenance contract, dual-carry dispatch, ingress, XEX1-v3. |
| [`internals/dispatch.md`](./internals/dispatch.md) | How an emit becomes a run: the pack dispatch funnel (`emit_pack` → one `TriggerEvent` → `current_trigger()`), dispatch groups, ordered output (`result_order` + staged sinks). |
| [`internals/fe-be.md`](./internals/fe-be.md) | FE supervisor over the BE compute core, crash history. |
| [`internals/production-mode.md`](./internals/production-mode.md) | Production mode: the command gate, the bundle check, the licence and asset-decode hooks. |
| [`internals/comms-sidecar.md`](./internals/comms-sidecar.md) | Line safety as a comms plugin's own sidecar process (replaces FE PLC safe-state). |
| [`internals/typed-io.md`](./internals/typed-io.md) | Typed, compile-checked keyed reads on the pack plane (`_keys.gen.h` constants + script-side `ScriptTypedPack`) + the contract codegen; the retired Record typed-I/O layer kept as labeled history. |

## Planned / not scheduled (`roadmap/`)
| File | Subject |
|---|---|
| [`roadmap/README.md`](./roadmap/README.md) | Shipped-status summary + the roadmap (links, doesn't restate). |
| [`roadmap/abi-v13.md`](./roadmap/abi-v13.md) | ABI v13 scope, release prerequisites and plugin migration checklist. |
| [`roadmap/production-ready-core.md`](./roadmap/production-ready-core.md) | Production-ready core design: state table + workflows, auth/audit/history, machine override, event stream, `xi.control@1`. |
| `roadmap/run-result.md` · `interactive-tool-registry.md` · `production-hmi.md` · `config-bundles-and-orchestration.md` · `linux-port.md` | Forward-looking sketches; graduate to `internals/` on ship. |
| [`roadmap/known-issues.md`](./roadmap/known-issues.md) | The open bug list (latent correctness, design DO-LATERs, won't-fix rationale). |

## Develop xInsp2 itself
For working **on** the framework (not just authoring a project on it):

| Doc | What it covers |
|---|---|
| [`../CONTRIBUTING.md`](../CONTRIBUTING.md) | The "where do I start" doc: prerequisites, first build (backend **and** extension), the full pre-push test sweep, branch / commit / PR / coding style, doc culture. |
| [`guides/build-and-run.md`](./guides/build-and-run.md) | Toolchain setup, build from source, and the edit→run dev loop in detail. |
| [`testing.md`](./testing.md) | The whole test surface — C++ unit (`ctest`), Node WS suites, VS Code E2E, the `qa/qa_*` drivers — and how to add a test. |
| [`guides/write-a-plugin.md`](./guides/write-a-plugin.md) | Authoring, building (in-project + standalone `cmake`), UI-testing, and exporting a plugin. |
| [`guides/deploy.md`](./guides/deploy.md) | The export bundle (`tools/export_bundle.py`) — ship to a PC with no compiler. |

## Design records & agent aids
| Where | What |
|---|---|
| [`new_gen/`](./new_gen/README.md) | Numbered design docs + decision records (xInsp3 north star, pack plane, capability plane, red-team ledgers, egress/perf). History of *why*; the shipped contract lives in `reference/` / `internals/`. |
| [`agent/collaboration-charter.md`](./agent/collaboration-charter.md) | Project philosophy + how CT and coding agents collaborate (escalation rules). |
| [`agent/NAVIGATION.md`](./agent/NAVIGATION.md) | "Find X → do Y" grep recipes for the backend (pairs with the generated `backend/src/MAP.md`). |

## Archive
[`archive/`](./archive/) — historical snapshots + removed subsystems (SHM,
comms-gateway, architecture reviews). Kept for provenance, not maintained.

## When to update what

Doc and code ship in the **same commit**. The one-home rule means each fact lives
in exactly one file, so a change has exactly one doc to touch — find the row, edit
that file. (No `status.md` ↔ `architecture.md` re-statement to keep in sync.)

| You changed | Update |
|---|---|
| A backend WS command's args / reply / event | `reference/ws-protocol.md` |
| A plugin DLL export or an `xi_host_api` entry | `reference/c-abi.md` |
| What crosses the boundary (Pack / Image / typed I/O) | `reference/data-types.md` (+ `internals/typed-io.md` if it's the mechanics) |
| A top-level `plugin.json` key | `reference/c-abi.md` §7 + `sdk/plugin.schema.json` + `kManifestKeys` in `xi_pm_parse.hpp` (a ctest keeps the last two equal) |
| Production mode, the bundle check, the licence or decode hook | `contracts/deploy.md`, `license-check.md`, `asset-decode.md` + `internals/production-mode.md` + `guides/deploy.md` |
| What a plet's `mount(el, ctx)` gets, or a `pluginlet.json` key | `reference/plet-host.md` + `PLET_HOST_VERSION` + `sdk/pluginlet.schema.json` |
| Added / removed a header in `backend/include/xi`, or its audience | `sdk/headers.json` |
| Instance load / persist / `instance.json` | `reference/instances.md` |
| Project assets (names, versions, references, retention) | `reference/assets.md` + `internals/assets.md` |
| The pack plane (container / door / `$`-key contract / ingress / XEX1) | `internals/pack-plane.md` (+ `reference/c-abi.md` §6 if the vtable changed) |
| A data-layer / dispatch / FE-BE internal | the matching `internals/*.md` |
| A user-facing workflow (build, script, plugin, debug, UI, deploy) | the matching `guides/*.md` |
| Milestone shipped / spike merged | `roadmap/README.md` (the status table) |
| Finished a work arc / a CT decision landed / branches cleaned | `NEXT.md` (refresh its snapshot) |
| Test layout / a new suite | `testing.md` |
| A new, not-yet-shipped design | a `roadmap/*.md` sketch; graduate it to `internals/` on ship |
