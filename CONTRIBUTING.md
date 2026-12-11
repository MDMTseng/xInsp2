# Contributing to xInsp2

Welcome. This is the practical "where do I start" doc — environment setup,
branch policy, commit style, and how to run the test sweep before you
push.

## Prerequisites

- **Windows 11** (Linux is a longer-term port; the WS server, SEH layer,
  and `cl.exe`-driven script compile are Windows-first).
- **Visual Studio 2022 Build Tools** (or full VS 2022) for `cl.exe`,
  `vcvars64.bat`, and the C++20 standard library.
- **CMake ≥ 3.16** and **Ninja** (the gate configures with the
  `Ninja Multi-Config` generator; see the build gotchas in
  [`docs/guides/build-and-run.md`](docs/guides/build-and-run.md#3-build-from-source)).
- **Optional build accelerators:** `ccache` (compile cache) and LLVM's
  `lld-link` (faster linker) — both auto-detected by `backend/CMakeLists.txt`,
  no-ops if absent. `tools/setup-windows.ps1` offers ccache.
- **Node.js ≥ 18** for the VS Code extension build, SDK CLI, and
  integration tests.
- **VS Code** if you're going to touch the extension (you can build the
  backend without it).

- **OpenCV 4.x** — **required** (`find_package(OpenCV REQUIRED)` in the backend
  build; the runtime script compiler force-includes `<opencv2/opencv.hpp>`, and
  plugins get it through `xi_plugin_support.hpp` → `xi_cv.hpp`). Auto-detected at
  common Windows install paths.

Optional accelerators (auto-detected at configure time):
- **Intel IPP** — backend configure option `XINSP2_HAS_IPP=ON` + `IPP_ROOT`
  (off by default).
- **libjpeg-turbo** — used only by the `imgcodec` plugin since v12 (the backend
  no longer links it). Auto-detected by the *toolbox* configure under
  `TURBOJPEG_ROOT` (default `C:/libjpeg-turbo64`); force with
  `-DXINSP2_HAS_TURBOJPEG=ON/OFF` on `toolbox/`.

## First build

From a shell with the MSVC **vcvars64** environment loaded (Developer
PowerShell / "x64 Native Tools" prompt — Ninja does not find MSVC on its own):

```bat
cd xInsp2
cmake -S backend -B backend\build -G "Ninja Multi-Config"
cmake --build backend\build --config Release
cmake -S toolbox -B toolbox\build -G "Ninja Multi-Config"
cmake --build toolbox\build --config Release

cd vscode-extension
npm install
npm run build
```

(`python tools/gate.py --only build` does the same two configures + builds.
Don't reuse a build dir that was configured with the Visual Studio generator
(`-A x64`): the gate wipes it on the generator switch. To stay on VS, set
`XINSP2_CMAKE_GENERATOR="Visual Studio 17 2022"`. Full list of gotchas:
[`docs/guides/build-and-run.md`](docs/guides/build-and-run.md#3-build-from-source).)

`backend/build/Release/xinsp-backend.exe` is the WebSocket service.
`vscode-extension/out/extension.js` is the bundled extension.

To open VS Code with the extension live (dev host):

```bat
code --extensionDevelopmentPath=<repo>\vscode-extension <repo>\examples
```

## Running tests

### The gate (run this before you merge)

There is **one authoritative command** that runs the enforced surface, in
order, and fails loudly on the first failure:

```bat
python tools/gate.py
```

It runs, in order (`STAGE_ORDER`, `tools/gate.py:103`): the derive-from-source
**docs** guards + static contract checks → **build** (backend Release + the
`toolbox/` plugins) → **sdk** (host_mock CLI + scaffold-and-compile of every
plugin template; needs `node` on PATH) → the full **ctest** suite (backend +
toolbox trees) → the protocol **fixtures** round-trip (`pytest`) → **live**
contract conformance (spawns its own backend) → the `qa/qa_*` **qa**
regression sweep → the black-box **fuzz** smoke. This is exactly what CI runs on
`windows-latest` (`.github/workflows/ci.yml` just provisions the toolchain and
calls this script), so a local green and a CI green mean the same thing.

```bat
python tools/gate.py --list             :: show the stages
python tools/gate.py --skip fuzz        :: skip the ~45s fuzz smoke
python tools/gate.py --skip build       :: reuse an existing backend\build
python tools/gate.py --only ctest       :: one stage
```

On a dev box with VS Code open, the extension owns the WS slot on port 7823;
the fuzz stage defaults to 7824 so it doesn't 503. Pass `--port <n>` to change
it.

**Do not merge on a red gate.** The `master` branch policy below assumes it is
green.

The **qa** stage honors a quarantine of pre-existing broken examples
(`qa/qa_known_failing.txt`): those run but fail non-fatally as a loud
`KNOWN-FAIL`, so the gate still catches *new* breakage. If you fix a quarantined
example, delete its line — a quarantined test that starts passing fails the gate
on purpose. See [`docs/ci-gate-known-failures.md`](docs/ci-gate-known-failures.md).

### Running a subset by hand

The gate is a thin wrapper over the same tools you can run directly:

```bat
cd backend\build && ctest -C Release --output-on-failure
cd ..\..\vscode-extension && node --test test\*.test.mjs
node test\runUserJourney.mjs
```

The Node integration suites (`vscode-extension/test/*.test.mjs`) are **not**
part of `gate.py` — they need `npm install` and a heavier toolchain, so run
them separately as above.

See [`docs/testing.md`](docs/testing.md) for the full test surface and
how to add new tests.

## Branch policy

- **`master`** — protected, must build clean and pass tests.
- **Feature work** on a topic branch off master (`feature/foo`,
  `fix/bar`, `spike/baz`).
- **Spikes** that need to evolve over many commits get their own branch
  (e.g. `refactor/emitter-pull-model`); merge when the team agrees the
  approach has earned its place.
- **Force-push** only on personal feature branches; never on `master`.

## Commit style

- One topic per commit. **Body explains "why", not "what"** — the diff
  shows what.
- Subject under ~70 chars: `<area>: <short imperative>`.
- Body wraps around 72 chars; bullet lists are fine.
- Before commits that touch behaviour, **run the relevant tests** and
  mention the green count in the body if non-trivial.
- Co-author tag is welcome:
  `Co-Authored-By: <name> <email>`.

## Pull requests

- Title = single sentence; body = 2–4 bullets covering the change +
  test plan.
- Link to the doc you updated (or note "no doc impact" — but if you
  changed an API, you probably need a doc bump).
- Don't merge until CI is green.

## Coding style

- C++20, `clang-format` defaults. Headers under `backend/include/xi/`
  are header-only by design (the build is mostly `#include`-driven).
- Prefer existing `xi::*` headers over reinventing (e.g.
  `xi_atomic_io.hpp` for crash-safe writes, `xi_seh.hpp` for SEH
  translation).
- New plugins follow the C ABI in `xi_abi.h` — never expose C++ types
  across the plugin boundary.
- Comments explain **why** something is non-obvious. Don't comment what
  the code already says clearly.
- Logs go to stderr in the format `[xinsp2] <message>` so they show up
  in the extension's Output channel.
- **Keep new code cross-platform-friendly.** A Linux port isn't on the
  schedule but is in the cards. New Win32 API calls should be guarded
  by `#ifdef _WIN32` with a `// TODO(linux):` comment naming the
  POSIX equivalent. Don't bake `cl.exe`, `MAX_PATH`, `_strdup`,
  PowerShell, `taskkill` etc into a path that has a portable
  alternative. The full inventory of what's currently Win-only lives
  at [`docs/roadmap/linux-port.md`](docs/roadmap/linux-port.md) — when
  you add to that surface, update the inventory in the same commit.

## Doc culture

- Code change with user-visible impact → update the doc in the same
  commit (or the next one). The repo's doc plan
  ([`docs/`](docs/)) only stays useful if everyone keeps it current.
- New backend cmd → update `docs/reference/ws-protocol.md`.
- New plugin / script feature → update the relevant guide in
  `docs/guides/`.
- New test → update `docs/testing.md`.
- Status change (milestone done, spike merged) → update
  `docs/roadmap/README.md`.

## Asking for help

- The architectural overview in [`docs/overview.md`](docs/overview.md)
  has the "where do I look for X?" table.
- Most public APIs have header comments richer than the dedicated docs.
  When in doubt, read the header.
