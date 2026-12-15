// plet-source.mjs + build-plet.mjs: plets of packages, from build to mount, with a get_asset
// that answers like the backend's (backend/src/service_assets.cpp).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setupDom } from "./_dom.mjs";

setupDom();
const REPO = resolve(fileURLToPath(import.meta.url), "../../..");
const { backendPletSource, listPletSource, readAsset } = await import("../src/plet-source.mjs");
const { mountInstancePanel } = await import("../src/auto-panel.mjs");
const { buildPlet } = await import("../scripts/build-plet.mjs");

const EXAMPLE = join(REPO, "toolbox/_packages/example_pkg");
const client = (def) => ({ def, async getInstanceDef() { return this.def; }, async setInstanceDef(_n, d) { this.def = d; }, async exchange() {} });

const sha = (b) => createHash("sha256").update(b).digest("hex");

// get_asset over `read(package, name)` → Buffer or undefined; `piece` bytes at a time.
function backend(read, piece = 1 << 20) {
  const b = { calls: [], bytes: 0, store: new Map(), async cmd(name, a) {
    assert.equal(name, "get_asset");
    b.calls.push(a);
    const now = read(a.package, a.name);
    if (now) b.store.set(sha(now), now);
    const all = a.sha256 ? b.store.get(a.sha256) : now;
    if (!all) throw new Error(`get_asset: file '${a.name}' of package '${a.package}' does not exist`);
    const r = { name: a.name, sha256: sha(all), size: all.length, layer: "package" };
    if (a.length === 0) return r;
    const part = all.subarray(a.offset, a.offset + piece), next = a.offset + part.length;
    b.bytes += part.length;
    return { ...r, offset: a.offset, bytes: part.toString("base64"), next_offset: next < all.length ? next : null };
  } };
  return b;
}
// Node cannot import() an object URL.
const dataUrl = async (_sha, read) => "data:text/javascript," + encodeURIComponent(await (await read()).text());

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "xi-plets-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("the example package's plet mounts through the backend, in pieces", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const c = client({ min_width: 640, min_height: 480 });
  const r = await mountInstancePanel(host, { client: c, instance: "probe", pluginlets: ["min_size"],
    source: backendPletSource(backend((_p, n) => readFileSync(join(EXAMPLE, n)), 1000), [{ name: "example_pkg", path: EXAMPLE, ok: true, plets: ["plets/min_size"] }], dataUrl) });
  assert.deepEqual([r.mounted.map((m) => m.name), r.failed], [["min_size"], []]);
  const root = host.querySelector("[data-pluginlet=min_size] > div").shadowRoot;
  const width = root.querySelector("[name=min_width]");
  assert.equal(width.value, "640");
  width.value = "800";
  width.dispatchEvent(new Event("change", { bubbles: true }));
  assert.deepEqual(c.def, { min_width: 800, min_height: 480 });
  assert.equal(root.querySelector("text").textContent, "640 × 480", "drawn on input, not on change");
  r.destroy();
});

test("the example's committed artifact is what its source builds to", async (t) => {
  const dir = join(tempDir(t), "min_size");
  cpSync(join(EXAMPLE, "plets/min_size"), dir, { recursive: true });
  const text = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const committed = text(join(dir, "dist/min_size.mjs"));
  assert.equal(text(await buildPlet(dir)), committed, "run `npm run build:plets` and commit the result");
});

test("controls as an artifact runs on a page that has the same elements already", async (t) => {
  const dir = tempDir(t);
  cpSync(join(REPO, "toolbox/pluginlets/controls"), join(dir, "controls"), { recursive: true });
  const file = await buildPlet(join(dir, "controls"));
  class Mine extends HTMLElement {}
  customElements.define("xi-slider", Mine);
  const host = document.body.appendChild(document.createElement("div"));
  const def = { gain: 4, on: true, $schema: { type: "root", children: [
    { type: "control", widget: "slider", key: "gain" }, { type: "control", widget: "toggle", key: "on", label: "On" }] } };
  const r = await mountInstancePanel(host, { client: client(def), instance: "x", pluginlets: ["controls"], registry: {},
    source: listPletSource([{ name: "controls", version: "1.0.0", pletApi: "^1.0", package: "p", url: pathToFileURL(file).href }]) });
  assert.deepEqual([r.mounted.length, r.failed], [1, []]);
  assert.ok(host.querySelector("xi-slider") instanceof Mine, "the page's element stays");
  assert.ok(host.querySelector("xi-toggle").shadowRoot, "the others come with the artifact");
});

const good = { name: "good", version: "1.0.0", pletApi: "^1.0", ui: { artifact: "./dist/g.mjs" } };
const text = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v));

test("what is wrong with a plet of a package", async () => {
  const files = {
    "a/good/pluginlet.json": "\uFEFF" + JSON.stringify(good), "a/good/dist/g.mjs": "1",
    "unbuilt/pluginlet.json": { ...good, name: "renamed" },
    "source/pluginlet.json": { name: "source", version: "1.0.0" },
    "bad/pluginlet.json": "{",
  };
  const b = backend((_p, n) => files[n] && text(files[n]));
  const rows = [{ name: "p", ok: true, plets: ["./a/good/", "unbuilt", "source", "gone", "bad"] },
    { name: "p", ok: true, plets: ["shadowed"] }, { name: "old", ok: false, errors: ["requires ABI 99"], plets: ["x/y"] }, { name: "none", ok: true }];
  const list = await backendPletSource(b, rows).list();
  assert.deepEqual(list[0], { name: "good", version: "1.0.0", pletApi: "^1.0", package: "p", file: "a/good/dist/g.mjs", sha256: sha("1") });
  const errors = Object.fromEntries(list.slice(1).map((e) => [e.name, e.error]));
  assert.deepEqual(Object.keys(errors), ["renamed", "source", "gone", "bad", "y"]);
  assert.match(errors.renamed, /^file 'unbuilt\/dist\/g\.mjs' of package 'p' does not exist/);
  assert.match(errors.source, /no prebuilt UI/);
  assert.match(errors.gone, /gone\/pluginlet\.json' of package 'p' does not exist/);
  assert.match(errors.bad, /JSON/);
  assert.match(errors.y, /package has an error: requires ABI 99/);
  assert.ok(!b.calls.some((c) => c.package === "old"));
});

test("an artifact is fetched once per content, and an update is a new one", async () => {
  const code = (v) => text(`export const v = ${v}; // ${"x".repeat(5000)}`);
  let now = code(1);
  const b = backend((_p, n) => (n.endsWith(".json") ? text(good) : now), 2048);
  const made = [];
  URL.createObjectURL = (blob) => { made.push(blob); return `blob:${made.length}`; };
  const open = async () => { const s = backendPletSource(b, [{ name: "p", ok: true, plets: ["g"] }]); return s.url((await s.list())[0]); };
  assert.deepEqual(await Promise.all([open(), open()]), ["blob:1", "blob:1"]);
  const before = b.bytes;
  assert.equal(await open(), "blob:1");
  assert.equal(b.bytes - before, text(good).length, "only the manifest was read again");
  assert.equal(await made[0].text(), String(code(1)));
  assert.equal(made[0].type, "text/javascript");
  // Changed between list() and url(): what was listed is what loads.
  const s = backendPletSource(b, [{ name: "p", ok: true, plets: ["g"] }]);
  now = code(2);
  const [two] = await s.list();
  now = code(3);
  assert.equal(await s.url(two), "blob:2");
  assert.equal(await made[1].text(), String(code(2)));
  assert.equal(await open(), "blob:3");
});

test("a failed fetch is not cached; the reason of the backend is kept", async () => {
  let up = false;
  const b = backend((_p, n) => text(n.endsWith(".json") ? good : "export const unique = 9;"));
  const client = { cmd: (n, a) => (up || !a.sha256 ? b.cmd(n, a) : Promise.reject(new Error("socket closed"))) };
  URL.createObjectURL = () => "blob:ok";
  const s = backendPletSource(client, [{ name: "p", ok: true, plets: ["g"] }]);
  const [e] = await s.list();
  await assert.rejects(s.url(e), /socket closed/);
  up = true;
  assert.equal(await s.url(e), "blob:ok");
  await assert.rejects(readAsset({ cmd: async () => ({ path: "C:/x" }) }, { name: "x" }), /no content/);
});
