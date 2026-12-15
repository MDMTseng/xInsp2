// backend-exe.mjs — preconditions for the tests that drive a REAL backend over WS.
//
// Two things those tests need, and neither is guaranteed in a fresh checkout:
//
//  1. A built backend executable. The layout differs per generator: the
//     Windows/MSVC multi-config build writes backend/build/<Config>/xinsp-backend.exe,
//     the Linux Ninja single-config build writes backend/build/xinsp-backend.
//     Mirrors tests/fuzz/_common.py's _find_backend_exe (same XINSP_BACKEND_EXE
//     override, same Release-then-Debug preference) so the Python and Node
//     suites share one convention.
//  2. A WebSocket implementation. src/ws-client.mjs is the BROWSER shim — it uses
//     the global WebSocket and takes no dependency on the `ws` package. Node
//     exposes that global from v22; on v20 the shim throws "no WebSocket
//     implementation".
//
// Either missing → skip with a reason, rather than fail: `npm test` must stay
// runnable in a checkout with no C++ build, and on the node the repo pins.
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EXE = process.platform === "win32" ? "xinsp-backend.exe" : "xinsp-backend";

export function findBackendExe() {
  const override = process.env.XINSP_BACKEND_EXE;
  if (override) return existsSync(override) ? override : null;

  const base = resolve(REPO_ROOT, "backend", "build");
  for (const cfg of ["Release", "Debug", ""]) {
    const cand = resolve(base, cfg, EXE);
    if (existsSync(cand)) return cand;
  }
  return null;
}

export const backendExe = findBackendExe();

// node:test takes { skip: <string> } — a truthy reason skips the test.
export const skipLiveBackendTest =
  (!backendExe &&
    `no backend built (looked for backend/build/[Release|Debug/]${EXE}; set XINSP_BACKEND_EXE to override)`) ||
  (typeof WebSocket === "undefined" &&
    `no global WebSocket (node ${process.versions.node}; the browser shim needs node >= 22)`) ||
  false;

// Spawn the backend on --port=0 (the OS picks a free port; the backend logs the
// real one) and resolve to { child, port }. A random 38000-58000 guess used to
// flake ("failed to bind" / "connection failed before open") whenever it hit a
// Windows excluded port range (Hyper-V/WinNAT reservations, e.g. 50000-50059,
// 51658-52521) or a port in use. Every test that spawns the backend uses this.
// stderr is forwarded to the test's stderr. Each backend gets its own temp
// --machine-dir (machineDirArg): parallel tests must not share the default one's
// exclusive history lock, nor write into <bin>/../machine.
export async function spawnBackend(spawn, ms = 20000) {
  const child = spawn(backendExe, ["--port=0", machineDirArg()], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const port = await boundPort(child, ms);
    return { child, port };
  } catch (e) {
    if (child.exitCode === null) child.kill();
    throw e;
  }
}

// "--machine-dir=<fresh temp dir>", removed when this process exits.
export function machineDirArg() {
  const dir = mkdtempSync(join(tmpdir(), "xi-machine-"));
  process.on("exit", () => { try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch {} });
  return `--machine-dir=${dir}`;
}

// Read the backend's "listening on ws://host:PORT" line.
export function boundPort(child, ms = 20000) {
  return new Promise((res, rej) => {
    let buf = "", done = false;
    const t = setTimeout(() => rej(new Error("backend did not report a listening port")), ms);
    child.stderr.on("data", (d) => {
      process.stderr.write(d);
      if (done) return;
      buf += d.toString();
      const m = /listening on ws:\/\/[^:\s]+:(\d+)/.exec(buf);
      if (m) { done = true; clearTimeout(t); res(Number(m[1])); }
      else if (/failed to bind/.test(buf)) { done = true; clearTimeout(t); rej(new Error(buf.trim())); }
    });
    child.once("exit", (code) => { if (!done) { done = true; clearTimeout(t); rej(new Error(`backend exited (${code})`)); } });
  });
}
