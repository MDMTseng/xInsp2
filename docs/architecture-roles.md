# Architecture roles — who owns what

> **Status:** accepted architecture (CT review 2026-12-14). Describes the
> current role split and its agreed target. Where the target is not built yet,
> the row links to the roadmap item. Mental model and nouns:
> [`overview.md`](./overview.md). Gap list:
> [`roadmap/README.md`](./roadmap/README.md#production-readiness-supplement-2026-12-14).

## Positioning

xInsp2 is a **runtime** that guarantees two things: plugins execute correctly,
and data flows correctly. On top of that it offers an **open control-plane
protocol**. VS Code is the reference development client. The HMI is the
reference operator client. Algorithms, communication, recipes and AI are
plugins.

Every vendor has a drag-and-drop UI, so xInsp2 does not compete on UX. It
competes on **iteration and verification**:

- C++ script hot compile, cache replay and live parameter changes.
- `$origin`, testsets, and batch A/B comparison.
- Text-format projects that diff cleanly.
- Explicit ABI rules.

## Principles

1. **General concepts only.** The core never special-cases a domain concept.
   It knows *image source*, not "camera". It knows *per-machine override of any
   instance def*, not "camera settings". It knows *plugin service outage*, not
   "camera disconnected". When real use is too complex, a helper goes into the
   SDK or a plugin later, never into the core.
2. **The script is the only verdict authority.** The platform does no result
   reduce. "Not found" or "match failed" is a valid result: the plugin outputs
   it normally and the script decides OK or NG. `xi.fault/1` means *cannot
   compute* (input broken, service down). It informs the script and never
   becomes NG automatically.
3. **Communication protocols are the user's.** PLC/MES protocols live in the
   user's gateway plugins. BE death is covered by the gateway's
   [comms sidecar](./internals/comms-sidecar.md). The platform gives primitives
   (sequence numbers, `boot_id`, `trigger_id` when the source has one, an event
   stream), not per-trigger guarantees. Per-trigger host handshake is possible
   but not expected.
4. **Plugins are trusted; speed first.** There are no hostile-plugin defenses.
   Every change that adds hot-path cost is flagged explicitly. Plugin
   permissions are open for now and will be tightened later.
5. **The core manages workflows.** A workflow is a named script function
   with declared, typed I/O (`XI_WORKFLOW`). It is triggered by subscribing to
   sources (one emit fans out zero-copy to every subscriber, each with its own
   bounded lane) or called from another workflow (`call` / `call_async`). The
   core owns workflow state, per-workflow sequence, health propagation (from
   each workflow's runtime `use()` trace) and switch scope. Computation is
   script and plugin code. Aggregation is a workflow calling others, never a
   core reduce. Frame pairing and missing-image fill are a gathering plugin's
   job.
6. **Grow the core only for what a plugin cannot do.** The core-owned items
   below (state machine, audit, provenance, machine-override merge, auth) are
   core because a plugin cannot do them correctly. A plugin that subscribes
   late misses events, and a plugin cannot see every `set_def`. None of them is
   on the hot path.

## The roles

| Role | Owns | Does **not** own |
|---|---|---|
| **Core (BE, `xinsp-backend.exe`)** | Plugin lifecycle: compile, load, hot reload, ABI check, caps, packages, crash isolation. Data-flow guarantees: trigger bus, lanes, pack/blob zero-copy, ordering gate, `CallScope`, fault/NA propagation. Script and state: hot-compiled script, project, defs, working copy, crash resume. Control plane: WS protocol, seats, principals, role allow-list, command audit, config history, host event journal (`xi.event/1`, `subscribe_events`), `prepare`/`commit_group`. *Target:* instance state table, workflows (subscribe fan-out + call), machine-override merge, `xi.control@1` ([design](./roadmap/production-ready-core.md)). | Domain concepts (camera, recipe, PLC). Verdict reduction. PLC protocols and line safety. Metrics history, SPC and archival (plugins subscribe). JPEG/decoding (the `imgcodec` lib plugin). |
| **FE (`xinsp-fe.exe`)** | Thin supervisor: spawns the BE, respawns it at a limited rate, keeps crash history, `fe_status`. The production root is FE + BE (`--project`). *Target:* the single supervisor. Today the extension's managed mode and `hmi/serve.mjs` also supervise the BE; these converge to FE only. | The PLC, safe state, project content. |
| **Comms sidecar** | A gateway plugin's own child process. It holds the PLC link, watches the BE handle and drives the line safe on BE death. Owned by the plugin author ([pattern](./internals/comms-sidecar.md)). | Anything framework-generic. |
| **Runner (`xinsp-runner.exe`)** | Single-lane headless CI tool (`backend/src/runner_main.cpp`), also the certify child. No dispatch pool. *Candidate base for the runtime `export` mode* (roadmap item 7). | Production supervision today (that is FE + BE). |
| **Plugins** | *Product:* algorithms, image sources, gateways, AI, recipe, machine profile. *Infrastructure:* `expose`, `ui_egress`, `imgcodec`, caps lib plugins. | Verdict authority. Line safety beyond their own sidecar. |
| **Plets (pluginlets)** | Native header + UI + contract reuse units (controls, live-view, overlay), compiled into a plugin. A **package** can ship a plet's UI, which clients load at runtime ([`xi.plet-host/1`](./reference/plet-host.md)); without one they use the bundled copy. Core and clients know only "a plet a package brought", never a specific plet (item 8). | The step map (shipped, but not a plet). |
| **Contracts** | Data contracts: `xi.frame/1`, `xi.report/1`, `xi.overlay/1`, `xi.origin/1`, `xi.fault/1`, `xi.pose/1`, `xi.testset/1` ([`contracts/`](./contracts/README.md)). Core-owned contracts: verdict code bands + `xi.run-outcome/1`, `xi.health/1`, metrics, identity fields, owner lock. *Target:* `xi.event/1`, `xi.frame/1` `acq`, `xi.model/1`, `xi.template/1`. | Behavior. A contract is a declared shape. |
| **SDK** | `xi::Plugin`, `PackIn`/`PackOut`, helpers (`xi_pose.hpp`, …), templates, `host_mock`. Script SDK: `use` / `kv` / `result` / `step`. *Target:* plets with version negotiation; SDK headers moved apart from core headers (item 10). Both live in `backend/include/xi/` today; [`sdk/headers.json`](../sdk/headers.json) records which is which and a check keeps plugin-facing headers free of core ones. | Core state. |
| **Packages** | Distribution and compatibility: `package.json` declares the ABI range, contracts, plugins, plets and assets. Checked at load ([`reference/packages.md`](./reference/packages.md)). | Package management. No manager in the platform; if one ever exists it is a separate tool. |
| **Project** | Deployment unit: `project.json`, instances, script, assets. | Machine-specific values. Those live in the machine directory as overrides, which survive program updates ([design](./roadmap/production-ready-core.md#31-machine-base-override-core-merge)). |
| **Inspect script** | Wiring and the verdict. Holds the workflows (one DLL, several `XI_WORKFLOW` entry points; no macro = the single `main`). Calls plugins, decides OK/NG, aggregates by calling other workflows. | Heavy computation (plugins do it). |
| **Clients** | VS Code extension (engineer's dev client). HMI (operator client, observer by default). `ui-components` (the JS client SDK both bundles come from). External systems talk WS directly or go through a gateway plugin. | Truth. Clients render core state. They never hold it. |
| **Tools (outside the platform)** | `lint`, `batch` (`tools/xi_batch.py`), `run_qa`, `gate`; the protocol conformance tests (`contract/`, `protocol/`); `xinsp2_py`. | Runtime behavior. |

## Process topology

```
 production line                                  dev box
 ───────────────                                  ───────
 OS service ─► xinsp-fe ─► xinsp-backend          VS Code ext ─► xinsp-backend
                 (root)     (core + plugins,        (spawn/attach)   (same exe)
                             in-process)
                              │ spawns
                              └─► comms sidecar ─► PLC
 HMI (browser) ─WS─► backend      external system ─WS or gateway plugin─► backend
```

## Runtime deploy modes (CT 2026-12-14)

| Mode | Compiler on target | Behavior |
|---|---|---|
| **dev** | yes | Full edit → compile → run loop. |
| **production mode** (dev machine) | yes, kept | Runs exactly like an export bundle (precompiled script, export load path), but you can still edit and recompile. Shows before export whether the export will behave the same. |
| **export** | **no** | A bundle with precompiled script and plugin DLLs. Today this is FE + BE `--aot` via `tools/export_bundle.py` ([`guides/deploy.md`](./guides/deploy.md)). `xinsp-runner.exe` is a candidate base. Encrypted assets and a licence-check hook are roadmap item 7. |

"No compiler" is a property of the export bundle, not a limit of the core.

## Where the toolbox lives (CT 2026-12-14)

The **official full toolbox is a separate repository.** Plugins in this
platform repo exist to verify platform mechanisms. A useful plugin is welcome,
since it proves the mechanism really works, but the platform repo does not aim
for completeness. Existing `toolbox/` plugins stay until there is a reason to
move them.

## Corrections from the 2026-12-14 review

| Earlier claim | Actual |
|---|---|
| Instance control and roles must be built new | Mostly exist already: `prepare_instance`/`commit_group`, ABI v7 staged commit, seats, `kObserverCmds`, `--auth`. The missing piece is one in-process hook, `xi.control@1`. |
| A few contracts plus A–C and the rest can be plugins | Too optimistic. The state machine, audit, provenance, machine-override merge and auth must be core. None is on the hot path. |
| The runner is the headless production shell | Production is FE + BE. |
| Deployment tooling is outside the platform | Compilation, cmake and the toolchain run inside the production BE today; export mode removes them from the target. |
| The ecosystem composes from plets, contracts and packages | Outside `toolbox/` this does not exist yet. The 9 external plugins declare no contracts and use no plets, and the plet CMake wiring is not in the SDK (items 8, 11). |
