# Export and production mode

> **Status:** design, not scheduled (production-readiness item 7,
> [`README.md`](README.md#production-readiness-supplement-2026-12-14)).
> Builds on the shipped AOT bundle ([`../guides/deploy.md`](../guides/deploy.md)).

## Today

- **AOT bundle exists.** `tools/export_bundle.py` compiles the script + plugins on
  the dev box and lays out `bin/`, `project/` (with `script.dll`, plugin
  `build/*.dll`, `dashboard*.json`), `hmi/`, `fe.json`, `run.bat`. The target
  backend starts with `--aot`.
- **`--aot` is thin.** It sets `env.aot` (`backend/src/service_main.cpp`), read
  only in `xi_pm_load.hpp` (load prebuilt plugin DLLs instead of building).
  Compile/rebuild commands are **not** refused; with no toolchain they just fail.
  Nothing verifies the bundle matches what was tested.
- **`xinsp-runner.exe`** (`backend/src/runner_main.cpp`) is a headless runner
  that drives only the legacy `xi_inspect_entry(int)` export; an
  `XI_INSPECT_ENTRY` / `XI_WORKFLOW` script is rejected ("needs the backend").
- **`tools/build_release.mjs`** builds the *platform* release (backend, plugins,
  SDK, VSIX, `compat-manifest.json`) — not a project deploy, but its manifest
  writer (`tools/compat_manifest.mjs`) is the model for a bundle manifest.

## Proposal

One runtime, two switches. Do **not** grow `xinsp-runner.exe` into a second
runtime: the backend in AOT mode is the deploy runtime (it already supports
workflows, journal, health, HMI). The runner stays a test/CI tool or is retired.

**`export`** (tool, extends `export_bundle.py`): produces a bundle containing the
precompiled script DLL, plugin DLLs, packages' plets, project defs, assets
(see [`project-assets.md`](project-assets.md)), and `bundle.json`: hashes of
every file + ABI version + `compat-manifest` fields + the P0b `def_gen` /
workflow gens it was cut from.

**`production mode`** = the backend flag `--mode=production` (`--aot` becomes its
alias). Behaviour is identical on the dev box and the target:

| | dev | production (dev box or export) |
|---|---|---|
| compile script / build plugins | yes | **refused** (`compile_and_load`, `rebuild_plugins`, toolchain cmds → `mode_refused`) |
| load | sources → build | prebuilt DLLs from the bundle only |
| def edits | any | via `prepare`/`commit` + overrides (P4a) — tuning still allowed |
| script/plugin set changes | yes | refused; requires a new bundle |
| audit / history | on | on (unchanged) |

On the dev box, leaving production mode is one command (`set_mode dev`,
role-gated later; open now) so the developer keeps full ability.

**Hooks only, no scheme in core:**

- *Asset decrypt hook* — an optional lib plugin providing capability
  `xi.asset.decode` (`xi.cap@1`); the asset resolver passes bytes through it if
  `bundle.json` marks the asset encoded. Core ships no cipher.
- *Licence check hook* — optional capability `xi.license.check` called once at
  bundle open (and optionally on a timer); a negative answer sets a health reason
  and refuses `run`. Core ships no licence format.

**"Export behaves the same" — verification:** `export --verify` starts the
bundle's backend in production mode on the dev box, runs the project testset
(`tools/xi_batch.py`) against both the dev session and the bundle, and diffs
verdicts + `run_result` values. `bundle.json` hashes are re-checked at open;
mismatch → `load_failed` health.

## ABI / contract impact

- C ABI: none. Hooks are capabilities on the existing `xi.cap@1` plane;
  `xi.asset.decode` / `xi.license.check` are new contract docs.
- WS: additive `get_mode` / `set_mode`, new error `mode_refused`; `--aot` kept as
  alias.
- New file format `bundle.json` (versioned `xi.bundle/1`).

## Hot-path cost

Zero. Mode checks sit in command dispatch; decode runs at asset load; licence check
at open (and an optional timer off the run path).

## Phases

1. `--mode=production`, command refusal table, `bundle.json` hashes + open-time
   check.
2. `export --verify` testset diff.
3. Decode + licence capability hooks with a test-only reference plugin.
4. Decide runner fate (retire, or port to the workflow entry for CI only).

## Open questions

- Should production mode allow `put_asset` (re-teach a template on the line), or
  only P4a overrides?
- Is "same behaviour" proven by testset diff alone, or also by comparing the def
  hashes recorded in every `run_result.prov`?
