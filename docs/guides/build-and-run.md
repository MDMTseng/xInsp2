# Build & run

Set up a Windows machine, build xInsp2 from source, and run a project on day one.
(For the prebuilt end-user zip see the repo README.)

> **Why a compiler is required at runtime.** The core is deliberately tiny; the
> power is in composing plugins, and the per-project inspection *script* (and any
> project-local plugins) are compiled **on the fly** by the backend with `cl.exe`.
> So MSVC + OpenCV must be present on any machine that opens/edits a project — the
> only exception is a locked production line shipping **pre-compiled** DLLs (the
> AOT bundle, see [`deploy.md`](./deploy.md)).

## 1. One-click setup (recommended)

```powershell
# elevated PowerShell (VS Build Tools install needs admin)
powershell -ExecutionPolicy Bypass -File tools\setup-windows.ps1 -IncludeOptional
```

Installs the required toolchain (MSVC Build Tools + OpenCV) into the locations the
backend probes, then runs a health check. Re-runnable; skips what's present.
`-IncludeOptional` adds libjpeg-turbo. Flags: `-SkipVS`, `-SkipOpenCV`,
`-OpenCvVersion`. Prefer to do it by hand? The manual steps follow.

## 2. Required (nothing works without these)

- **MSVC C++ toolchain — VS Build Tools 2022** (`winget install
  Microsoft.VisualStudio.2022.BuildTools`). **Tick "Desktop development with C++"**
  or you get no compiler. VS 2019 (`vc16`) also works. The backend auto-finds
  `vcvars64.bat` under standard VS roots; pin a non-standard one per-project (§5).
- **OpenCV 4.x** — needed by the backend build (`find_package(OpenCV REQUIRED)`,
  `backend/CMakeLists.txt:199`) and by every runtime script/plugin compile (the
  script compiler force-includes `<opencv2/opencv.hpp>` as a PCH; `xi.hpp` itself
  is OpenCV-free — vision helpers come from `<xi/xi_cv.hpp>`).
  Self-extract to `C:\opencv` → `C:\opencv\opencv\build` (the probe default; no
  config needed). Elsewhere → set `OpenCV_DIR` to the `lib` folder, or pin
  per-project. Runtime `opencv_world*.dll` are auto-copied next to the built exes
  (for the scripts that load into the backend; the backend's own code does not
  link OpenCV).

## 3. Build from source

The build uses the **Ninja Multi-Config** generator (the same one
`tools/gate.py` uses — `CMAKE_GENERATOR` at `tools/gate.py:171`), with optional
**ccache** and **lld-link** speed-ups. Run it from a shell that already has the
MSVC **vcvars64** environment loaded:

```powershell
winget install Kitware.CMake Git.Git Ninja-build.Ninja
# In a "x64 Native Tools" / Developer PowerShell (vcvars64 already applied):
cmake -S backend -B backend/build -G "Ninja Multi-Config"
cmake --build backend/build --config Release      # → backend/build/Release/xinsp-backend.exe, xinsp-fe.exe, xinsp-runner.exe, tests
cmake -S toolbox -B toolbox/build -G "Ninja Multi-Config"
cmake --build toolbox/build --config Release      # → the shipped plugin DLLs + the toolbox pack ctests
```

Or let the gate do it: `python tools/gate.py --only build` configures and builds
both trees exactly as CI does (see [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md)
for the other stages).

**Build gotchas**

- **vcvars64 is mandatory under Ninja.** Unlike the Visual Studio generator,
  Ninja does not locate MSVC itself: `cl.exe`, `INCLUDE`, `LIB` and `PATH` must
  already be in the environment, or the build fails with
  `C1083: cannot open include file 'windows.h'`. Use a Developer PowerShell, or
  import `vcvars64.bat`'s environment into your PowerShell session. Calling
  `cmd.exe /c vcvars64.bat && ...` from Git Bash tends to hang — avoid it.
- **Don't mix generators in one build dir.** A `backend/build` configured with
  `-A x64` (Visual Studio generator) and then touched by `gate.py` (Ninja) gets
  **wiped** on the generator switch (`_ensure_fresh_cache`, `tools/gate.py:146`);
  the same happens when a `CMakeCache.txt` was generated for a different path
  (another worktree). To stay on the VS generator everywhere, set
  `XINSP2_CMAKE_GENERATOR="Visual Studio 17 2022"` (gate.py then adds `-A x64`
  itself).
- **Header dependencies need no care.** Ninja reads them from cl's `/showIncludes` text,
  which is translated and written in the console's codepage; a tree configured in one
  console and built in another used to record none, so an edited header rebuilt nothing.
  `sdk/cmake/xi_header_deps.cmake` (backend, toolbox and the SDK plugin module include it)
  puts a small launcher in front of cl that writes the line in one fixed form. A
  CMakeLists.txt of your own that does not use the SDK module can include that file too.
- **ccache is optional** (`backend/CMakeLists.txt:40`, no-op if not installed;
  ignored by the VS generator). It keys on the absolute source path, so every
  worktree starts with its own cold cache.
- **lld-link is optional** (`backend/CMakeLists.txt:54`): if LLVM is installed
  under `C:/Program Files/LLVM/bin`, `CMAKE_LINKER` is pointed at `lld-link`
  (cl.exe stays the compiler). Nothing to do; it is picked up automatically.
- **Never pipe `cmake --build` / `ctest` into `tail`/`head`** — the pipe masks
  the exit code and a failed build reads as green.
- **Check which tree ctest is testing.** The `Test project` line ctest prints
  must name *your* checkout/worktree; a stale `build/` can point at another one.
- **Perf-labelled ctests** (`perf_hotpath`, …) false-fail on a loaded machine;
  re-run them alone before calling it a regression.

Optional accelerators: `-DXINSP2_HAS_IPP=ON` on the backend configure (Intel
IPP, `IPP_ROOT`). libjpeg-turbo is no longer a backend option — since v12 the
backend does not link it; the **imgcodec** plugin in `toolbox/` auto-detects it
under `TURBOJPEG_ROOT` (default `C:/libjpeg-turbo64`) and you can force it with
`-DXINSP2_HAS_TURBOJPEG=ON/OFF` on the *toolbox* configure
(`toolbox/CMakeLists.txt:117-127`).

## 4. VS Code dev experience (optional; headless production doesn't need it)

```powershell
winget install Microsoft.VisualStudioCode OpenJS.NodeJS   # Node 18+
cd vscode-extension && npm install && npm run build
```

Also install the **Microsoft C/C++ extension** (`ms-vscode.cpptools`) — opening a
project writes `.vscode/c_cpp_properties.json` for go-to-definition + squiggle-free
`<xi/...>` / OpenCV resolution (auto-recommended via `.vscode/extensions.json`).

## 5. Toolchain health check

**Project Settings → C++ Toolchain** shows each component's resolved path, its
source (override / env / built-in), and whether it exists. For a wrong/missing
row, **Set path…** saves a per-project override in `project.json`:

```json
{ "toolchain": { "opencv_dir": "D:/libs/opencv/build",
                 "vcvars": "D:/VS/VC/Auxiliary/Build/vcvars64.bat" } }
```

Priority is **override → env var → built-in probe**; the same resolved paths feed
both the compiler and IntelliSense, so they can't drift. Recompile to apply.

## 6. Run a project

**Optional accelerators** (off by default, framework falls back): libjpeg-turbo
(`C:\libjpeg-turbo64`, used by the imgcodec plugin), Intel IPP
(`C:\Intel\ipp\<ver>`). Override with `TURBOJPEG_ROOT` / `IPP_ROOT`.

- **VS Code (fast loop):** open the repo with the xInsp2 extension, open a project
  under `qa/`, hit compile/run — the extension spawns the BE, compiles the
  script, and reports the run (verdict via `run_result`). (Per-run value/image
  streaming to a viewer was removed from core; it's now handled by the shipped
  `expose` plugin — `xi::use("expose").push(pack)`, see
  [`write-a-script.md`](write-a-script.md).)
- **Headless (what FE/production does):**
  ```powershell
  backend/build/Release/xinsp-backend.exe --project=qa/qa_group_parallelism --autostart-fps=-1
  ```
  (`-1` = trigger-only; the project's sources drive it.)
- **HMI:** `node hmi/serve.mjs` then open the printed URL (or
  `hmi/index.html?ws=ws://127.0.0.1:7823/`).
- **First change:** edit a project's `inspect.cpp` and re-run — the backend
  hot-reloads the DLL. Try an `xi::result(...)` (the live per-run verdict) in
  `qa/qa_run_result/inspect.cpp`. (`VAR(...)`/`EMIT(...)` were removed and no
  longer compile — per-run output goes through the `expose` plugin.)
- **Tests:** `python tools/run_qa.py` (all `qa/qa_*/driver.py`); `ctest` for
  the C++ unit tests. See `testing.md`.

---

<!-- TODO(linux): Windows-only. The Linux build path is deferred — see
     roadmap/linux-port.md. -->

## See also

- [`write-a-script.md`](./write-a-script.md) / [`write-a-plugin.md`](./write-a-plugin.md) — author the project.
- [`deploy.md`](./deploy.md) — ship to a target with no toolchain.
- [`../reference/ws-protocol.md`](../reference/ws-protocol.md) — `toolchain_health` / `set_toolchain_override`.
