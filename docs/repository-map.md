# Repository map

> **Status: shipped** — a factual map of what lives in this repo, who owns it,
> and where its release boundaries fall. Facts here are read from the actual
> package manifests (`package.json`, `pyproject.toml`, `backend/CMakeLists.txt`)
> as of this commit; anything not derivable from the repo is marked
> "unspecified".

The repo root has valid but non-obvious ownership and release boundaries: a
single tree holds a C++ service, a VS Code extension, a Svelte UI kit, a browser
HMI, C++ plugins, an SDK, a Python client, protocol fixtures, examples, tools and
tests. This page groups those directories into **four products**, then gives a
per-package fact table.

The one hard compatibility contract across everything is the **plugin ABI**
(`xi_host_api`), currently **v12** (`XI_ABI_VERSION 12`, `xi_abi.h:164` — v12 is
THE CUT: the Record process path was deleted and the plugin data plane is the
`xi.pack@1` door only; read at load via `xi_plugin_abi_version()`; see [`reference/c-abi.md`](./reference/c-abi.md) and
[`internals/adr-001-host-api-freeze.md`](./internals/adr-001-host-api-freeze.md)).
Package SemVer numbers do **not** gate plugin loading — the ABI version does.

## Versioning model

Packages **version independently** — each moves on its own SemVer track; there is
no single monolithic product version (declared in the root `README.md`). Current
versions read from the manifests:

| Package | Version | Source of truth |
|---|---|---|
| `xinsp-backend` (+ `xinsp-runner`, `xinsp-fe`) | 0.2.0 | `backend/CMakeLists.txt` (`XINSP2_VERSION`) |
| VS Code extension | 0.2.0 | `vscode-extension/package.json` |
| `ui-components` (`xi-components`) | 0.1.0 | `ui-components/package.json` |
| Python client (`xinsp2`) | 0.3.0 | `tools/xinsp2_py/pyproject.toml` |

> Note: the `xinsp2/__init__.py` module carries no `__version__` constant
> (unspecified there — the `pyproject.toml` manifest is authoritative).

All packages are **pre-1.0**: minor bumps may carry breaking changes, and there
are no external consumers yet (first-party only).

## The four products

- **Runtime** — the compute core and its faces: the C++ backend service, the
  headless runner, the FE supervisor, and the wire protocol/fixtures.
- **Authoring** — how a developer writes an inspection: the VS Code extension and
  the project/plugin SDK.
- **Integration** — the surfaces others build against: shared UI web components
  and the Python WS client library.
- **Operation** — running a line: the browser HMI and deployment tooling.

## Per-package table

### Runtime

| Package | Purpose / owner | Ships? | Version | Build | Test | Outputs | Compatibility boundary |
|---|---|---|---|---|---|---|---|
| `backend/` | The core: `xi::*` headers, WS server, sharded ImagePool, TriggerBus, SEH crash translation, JIT script/plugin compile. The polaris2 line added the **pack plane** (`xi_pack.hpp` container, `xi_pack_abi.hpp` host door, `xi_pack_contract.hpp` reserved `$`-keys/fault contract, `xi_mp.hpp` canonical msgpack codec, `xi_ingress.hpp` untrusted-bytes edge), the **capability plane** (`xi_cap_abi.hpp` + `xi_cap_guard.hpp`), and the script-side pack/state surface (`xi_script_pack.hpp`, `xi_kv.hpp`) — see [`internals/pack-plane.md`](./internals/pack-plane.md). Owns `xinsp-backend.exe` (interactive WS server) + `xinsp-runner.exe` (headless production runner). | Yes | 0.2.0 | `cmake -S backend -B backend/build -G "Ninja Multi-Config"; cmake --build backend/build --config Release` (vcvars64 env; see [`guides/build-and-run.md`](./guides/build-and-run.md#3-build-from-source)) | `ctest --test-dir backend/build -C Release` | `xinsp-backend.exe`, `xinsp-runner.exe` (+ auto-copied OpenCV/IPP DLLs; turbojpeg ships with the imgcodec plugin since v12) | **Publishes plugin ABI v12**; requires OpenCV 4.x at build+runtime |
| `fe/` (built via `backend/`) | FE-supervisor header surface (`xi_fe_status`, crash history/report, respawn policy). Spawns + monitors the backend, respawns rate-limited. The FE no longer brokers PLC safe-state — driving the line safe on BE death is a comms plugin's sidecar (see [`internals/comms-sidecar.md`](./internals/comms-sidecar.md)). Header-only here; the `xinsp-fe.exe` target lives in `backend/CMakeLists.txt`. | Yes | 0.2.0 (shares `XINSP2_VERSION`) | Built as target `xinsp_fe` in the backend CMake build | Covered by backend `ctest` (FE status/crash-history unit tests) | `xinsp-fe.exe` (links neither `xi_core` nor OpenCV) | Reads BE heartbeat/status files; no ABI surface of its own |
| `protocol/` | WS protocol **fixtures** (`fixtures/cmd_run.json`) used to pin the wire format, plus the binary goldens: `fixtures/binary/v3_*.bin` (the **XEX1-v3 pack goldens** — minimal / scalars / image / nested / bool) and `fixtures/canonical/*.bin` (canonical-msgpack vectors incl. `hostile_*` adversarial inputs for the ingress edge). Reference doc is [`reference/ws-protocol.md`](./reference/ws-protocol.md). | Ships as test/reference data (not a binary) | unspecified (no manifest) | n/a | Consumed by `test_protocol` (C++), `protocol.test.mjs` (TS), `test_mp_fixtures` / ingress tests (binary goldens) | JSON + binary fixtures | WS wire format (see ws-protocol.md) + the XEX1-v3 / canonical-msgpack byte formats |
| `contract/` | The three-legged **wire-contract system**: `schemas/` (JSON Schema per WS message + `xex1-frame.schema.json`), `plugins/*.decl.json` + `codegen/` (`gen_contract.py` → per-plugin `_keys.gen.h` / `_io.gen.h` / `_schema.gen.h` / `.gen.ts` / `_gen.py`; `gen_types.py` for shared types; `check_equiv.py` cross-language equivalence), and the gates: `validate.py` + `baseline_gate.py` (static, run in the gate's `docs` stage) and `live_conformance.py` (live WS bytes vs schemas, the gate's `live` stage). | Test/reference + codegen tooling | unspecified (no manifest) | `python contract/codegen/gen_contract.py` (regenerates bindings) | `validate.py`, `baseline_gate.py`, `live_conformance.py` (via `tools/gate.py`) | Generated bindings under `codegen/generated/` | The WS wire format + per-plugin pack key contracts |

### Authoring

| Package | Purpose / owner | Ships? | Version | Build | Test | Outputs | Compatibility boundary |
|---|---|---|---|---|---|---|---|
| `vscode-extension/` | VS Code integration: Instances/Params and Workflows TreeViews, instance settings + history page, CodeLens, image viewer, step map, plugin browser, plugin UI webviews, compile/run/Stop All, rebuild plugins, health. Auto-spawns the backend. | Yes | 0.2.0 | `cd vscode-extension && npm install && npm run build` (esbuild) | `npm run test:protocol` / `test:outcome` / `test:compat` / `test:health` / `test:stopall` / `test:corestate`, `npm run test:integration` (`ws_basic` only; the other `test/*.test.mjs` suites run via `node --test`, E2E drivers via node) | `.vsix` (via `@vscode/vsce`) | Talks WS to a 0.2.0 backend; pinned to the known-compatible row |
| `sdk/` | Plugin/project SDK: `scaffold.mjs` (+ `scaffold/`), `create_plugin.sh`, `cmake/` module, `templates/` (easy/medium/expert), `host_mock/` (`xi_run_plugin` CLI), `testing/` (plugin-UI test helpers), worked `examples/`, `plugin.schema.json` / `package.schema.json` / `pluginlet.schema.json`, and `headers.json` (audience of each `backend/include/xi` header). Lets you author a plugin without touching the host. | Yes (dev tooling shipped in the tree/zip) | unspecified (no own manifest) | Per-plugin: `cmake -S <plugin> -B <plugin>/build; cmake --build … --config Release` | `xi_test.hpp` (`backend/include/xi`); `gate.py`'s `sdk` stage scaffolds + compiles every template; `template_selfcheck` ctest | Plugin DLLs (built against the SDK cmake module) | Plugins compile against **ABI v12** |

### Integration

| Package | Purpose / owner | Ships? | Version | Build | Test | Outputs | Compatibility boundary |
|---|---|---|---|---|---|---|---|
| `ui-components/` (`xi-components`) | Svelte-authored UI components that compile to standard **custom elements** (`<xi-*>`), plus a shared WS-client shim and the importable HMI dashboard. The build step is contained to this folder; consumers stay framework-free. | Yes | 0.1.0 | `npm run build` (vite; also copies `dist/xi-components.esm.js` → `hmi/lib/`) | `npm test` (node `--test` DOM suites), `npm run e2e` (Playwright) | `dist/xi-components.esm.js` (ESM custom-element bundle) | Consumed by HMI, plugin UIs, VS Code webviews via `<xi-*>` tags |
| `tools/xinsp2_py/` (`xinsp2`) | Python client wrapping the backend WS protocol — drives compile/run/inspect cycles, parses `run_result`/`run_finished`/`metrics` events (verdict class, identity fields), dumps run snapshots (for AI workflows). | Yes | 0.2.0 | `pip install .` (setuptools; requires Python ≥ 3.10, `websocket-client`) | `python -m pytest tests` (fixtures under `tests/`) | Installable `xinsp2` package (`Client`, `RunResult`, `RunSnapshot`, …) | Speaks the WS protocol (see ws-protocol.md) |

### Operation

| Package | Purpose / owner | Ships? | Version | Build | Test | Outputs | Compatibility boundary |
|---|---|---|---|---|---|---|---|
| `hmi/` | Standalone browser SPA operator dashboard (v1.0 — RUN mode). The single WS client of an FE-supervised backend; renders a `dashboard.json`-described card grid from `run_result` / `run_finished` / `status` events + `dispatch_stats` and [declared expose cards](reference/hmi-cards.md). No build step in v1 — plain ES modules; imports `xi-components` from `lib/`. | Yes | 1.0 (per its README title; no package manifest) | No build step (plain `.mjs`); serve via `serve.mjs` | `ui-components/e2e/hmi*.spec.mjs` | Static SPA (`index.html` + `app.mjs`) | WS client of a 0.2.0 backend; consumes `xi-components` ESM |
| `tools/` | Deployment + release tooling: `build_release.mjs` (release zip), `export_bundle.py` / `verify_bundle.py` (deploy bundle, and whether it inspects like the project; see `docs/guides/deploy.md`), `xi_batch.py` (batch test over a testset, see `docs/guides/batch-testing.md`), `xi_repro.py` (run a save bundle again offline, see `docs/guides/save-bundle.md`), `bench_run_path.mjs` (µs per run of a live backend, two builds side by side), `xi_plugin_lint.py` and `native_dll_lint.py` (plugin manifest and native DLL conflict lints), plus the Python client above. Also **`gate.py` — the one pre-merge gate**: 8 stages run in order (`docs` → `build` → `sdk` → `ctest` → `fixtures` → `live` → `qa` → `fuzz`), covering the doc-freeze + contract static gates, backend/plugin Release build, SDK template compiles, the full ctest suite, Python/protocol fixtures, live WS contract conformance, the `qa/qa_*` regression sweep, and the fuzz smoke. `python tools/gate.py` (stops at the first failing stage unless `--keep-going`). | Yes (dev/release tooling) | unspecified | `node tools/build_release.mjs`, `python tools/export_bundle.py …` | `python tools/gate.py` | `release/xinsp2-<version>-win-x64.zip`; AOT project bundles | n/a |

### Shared / non-product

| Package | Purpose | Ships? |
|---|---|---|
| `docs/` | Architecture, overview, testing, protocol/ABI reference, guides, internals, roadmap, numbered design docs (`new_gen/`), agent notes (`agent/`), `archive/`, `ext_review/`. | Docs (in-tree) |
| `qa/` | Runnable regression projects `qa_*/` (each with a `driver.py`, run by `tools/run_qa.py`), `crash_tests/`, `multi_source_surge/`, shared driver helpers in `lib/`, and the quarantine list `qa_known_failing.txt`. | In-tree samples |
| `tests/` | Cross-cutting fuzz harnesses (`fuzz/harness_*.py`, `run_smoke.py`). | Test-only |
| `toolbox/` | Shipped first-party plugins: `blob_analysis`, [`blob_pose`](../toolbox/blob_pose/README.md) and [`roi_measure`](../toolbox/roi_measure/README.md) (locator and pose-following ROI), `cache`, `config_swap_probe`, `health_probe` (verification plugin for `xi.health@1`), `control_probe` (verification plugin for `xi.control@1` + `xi.events@1`), `template_probe` (verification plugin for `xi.asset@1` + `xi.template/1`), `controls_demo` (reference user of the `controls` pluginlet), `data_output`, `expose`, `json_source`, `mock_camera`, `record_save`, `record_replay` (XEX1-v3 replay source — re-emits `.xex1` dumps as sealed packs, preserves payloads and stamps `$origin:"replay"`), `folder_source` (test-input source — emits a folder or an `xi.testset/1` asset as `$origin:"inject"` frames with `$file` / `$label`), `synced_stereo`, and the **lib plugins** (capability providers with no data plane): `imgcodec` (`xi.jpeg.encode` / `xi.image.decode`), `ui_egress` (`xi.ui.egress`) and `lut_owner` (resource-handle demo); see [`reference/c-abi.md`](./reference/c-abi.md). Also `pluginlets/` (`controls`, `live-view`), `_packages/example_pkg` (sample [package](./reference/packages.md); `package.json` schema in `sdk/package.schema.json`), an `example/` project and `tests/`. Built via `toolbox/CMakeLists.txt`. | Yes — plugin DLLs (**ABI v12**) |

## Known-compatible set

What we build and test together today (from the root `README.md`):

| Backend | Extension | ui-components | Python client | ABI |
|---|---|---|---|---|
| 0.2.0 | 0.2.0 | 0.1.0 | 0.3.0 | v12 |

Pin to this row until 1.0 and a formal support policy. The machine-readable copy
is [`tools/compat-matrix.json`](../tools/compat-matrix.json).

## Facts that could not be determined from the repo

- `sdk/`, `hmi/`, `protocol/`, and `tools/` carry **no own version manifest** — their
  versions are "unspecified" (HMI's README title says v1.0; the others inherit
  context, not a declared number).
- The **Python client** declares **0.3.0** in `pyproject.toml`;
  `xinsp2/__init__.py` has no `__version__` constant. Tests run via
  `python -m pytest tests`.
- The **HMI** has no automated test entry point of its own.
