// _serve.mjs — e2e helpers: a tiny static file server + a backend spawner, so a
// Playwright spec can serve a folder and point a page at a live backend.
import http from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { join, normalize, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { machineDirArg } from "../test/backend-exe.mjs";

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const BACKEND = join(REPO, "backend", "build", "Release", "xinsp-backend.exe");

const MIME = {
  ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript",
  ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".wasm": "application/wasm",
};

// Serve `root` on an ephemeral port. Returns { url, close }.
export async function serveStatic(root) {
  const server = http.createServer(async (req, res) => {
    try {
      const rel = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[/\\]+/, "");
      const path = join(root, rel || "index.html");
      const body = await readFile(path);
      res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404); res.end("not found"); }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) };
}

// Spawn the backend on an ephemeral port. opts: { project, fps } — when a project
// is given the backend opens it (cwd = REPO so plugin dirs resolve) and, with
// fps, autostarts streaming. Otherwise a temp cwd so relative folders don't
// pollute the repo. Returns { port, proc, stop }.
export async function startBackend(opts = {}) {
  const args = ["--port=0", machineDirArg()];   // a free port: a guessed one may be taken
  let cwd;
  if (opts.project) {
    args.push(`--project=${opts.project}`);
    if (opts.fps) args.push(`--autostart-fps=${opts.fps}`);
    cwd = REPO;
  } else {
    cwd = await mkdtemp(join(tmpdir(), "xi_e2e_"));
  }
  const proc = spawn(BACKEND, args, { cwd, stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((done, fail) => {
    let text = "", found = false;
    const late = setTimeout(() => { proc.kill(); fail(new Error("the backend does not listen after 30 s")); }, 30000);
    proc.once("error", fail);
    proc.once("exit", code => { clearTimeout(late); fail(new Error(`the backend ended with ${code}:\n${text}`)); });
    proc.stderr.on("data", d => {
      process.stderr.write(d);
      if (found) return;
      text += d;
      const m = /listening on ws:\/\/[^:\s]+:(\d+)\s/.exec(text);
      if (m) { found = true; clearTimeout(late); done(+m[1]); }
    });
  });
  return { port, proc, stop: () => { try { proc.kill(); } catch {} } };
}

// get_asset of a mocked backend, in two pieces: `value` as the JSON file that was asked for.
export function asset(args, value) {
  const all = Buffer.from(JSON.stringify(value)), half = all.length >> 1, at = args?.offset || 0;
  const part = at ? all.subarray(at) : all.subarray(0, half);
  return { name: args?.name, offset: at, bytes: part.toString("base64"), next_offset: at ? null : half, sha256: "0".repeat(64) };
}
