// plet-files.mjs + build-plet.mjs: plets of packages on disk, from build to mount.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setupDom } from "./_dom.mjs";

setupDom();
const REPO = resolve(fileURLToPath(import.meta.url), "../../..");
const { declaredPluginlets, readPackagePlets, filePletSource } = await import("../src/plet-files.mjs");
const { mountInstancePanel } = await import("../src/auto-panel.mjs");
const { buildPlet } = await import("../scripts/build-plet.mjs");

const EXAMPLE = { name: "example_pkg", path: join(REPO, "toolbox/_packages/example_pkg"), ok: true, errors: [] };
const client = (def) => ({ def, async getInstanceDef() { return this.def; }, async setInstanceDef(_n, d) { this.def = d; }, async exchange() {} });

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "xi-plets-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("the example package's plet mounts from its file", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const c = client({ min_width: 640, min_height: 480 });
  const r = await mountInstancePanel(host, { client: c, instance: "probe", pluginlets: ["min_size"], source: filePletSource([EXAMPLE]) });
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
  cpSync(join(EXAMPLE.path, "plets/min_size"), dir, { recursive: true });
  const text = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const committed = text(join(dir, "dist/min_size.mjs"));
  assert.equal(text(await buildPlet(dir)), committed, "run `npm run build:plets` and commit the result");
});

test("controls as an artifact runs on a page that has the same elements already", async (t) => {
  const dir = tempDir(t);
  cpSync(join(REPO, "toolbox/pluginlets/controls"), join(dir, "controls"), { recursive: true });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "p", plets: ["controls"] }));
  await buildPlet(join(dir, "controls"));
  class Mine extends HTMLElement {}
  customElements.define("xi-slider", Mine);
  const host = document.body.appendChild(document.createElement("div"));
  const def = { gain: 4, on: true, $schema: { type: "root", children: [
    { type: "control", widget: "slider", key: "gain" }, { type: "control", widget: "toggle", key: "on", label: "On" }] } };
  const r = await mountInstancePanel(host, { client: client(def), instance: "x", pluginlets: ["controls"], registry: {}, source: filePletSource([{ name: "p", path: dir }]) });
  assert.deepEqual([r.mounted.length, r.failed], [1, []]);
  assert.ok(host.querySelector("xi-slider") instanceof Mine, "the page's element stays");
  assert.ok(host.querySelector("xi-toggle").shadowRoot, "the others come with the artifact");
});

test("what is wrong with a plet on disk", (t) => {
  const dir = tempDir(t);
  const write = (rel, data) => { mkdirSync(join(dir, rel, ".."), { recursive: true }); writeFileSync(join(dir, rel), typeof data === "string" ? data : JSON.stringify(data)); };
  const good = { name: "good", version: "1.0.0", pletApi: "^1.0", ui: { artifact: "g.mjs" } };
  write("package.json", "\uFEFF" + JSON.stringify({ name: "p", plets: ["good", "unbuilt", "source", "gone", "bad", "out", "../up", 7] }));
  write("good/pluginlet.json", good); write("good/g.mjs", "");
  write("unbuilt/pluginlet.json", { ...good, name: "renamed" });
  write("source/pluginlet.json", { name: "source", version: "1.0.0" });
  write("bad/pluginlet.json", "{");
  write("out/pluginlet.json", { ...good, name: "out", ui: { artifact: "../good/g.mjs" } });
  const list = readPackagePlets([{ name: "p", path: dir }]);
  const { file, ...first } = list[0];
  assert.deepEqual(first, { name: "good", version: "1.0.0", pletApi: "^1.0", package: "p" });
  assert.equal(file, join(dir, "good", "g.mjs"));
  const errors = Object.fromEntries(list.map((e) => [e.name, e.error]));
  assert.match(errors.renamed, /not built: g\.mjs/);
  assert.match(errors.source, /no prebuilt UI/);
  assert.match(errors.gone, /gone\/pluginlet\.json does not exist/);
  assert.match(errors.bad, /JSON/);
  assert.match(errors.out, /inside the plet folder/);
  assert.match(errors.up, /inside the package/);
  assert.equal(list.length, 7);
  assert.match(readPackagePlets([{ name: "p", path: dir, ok: false, errors: ["requires ABI 99"] }])[0].error, /requires ABI 99/);
  assert.deepEqual(readPackagePlets([{ name: "none", path: join(dir, "nowhere") }]), []);
});

test("pluginlets of a plugin the backend compiled from source", () => {
  const folder = join(EXAMPLE.path, "probe", "build");
  assert.deepEqual(declaredPluginlets({ name: "package_probe", folder }), ["min_size"]);
  assert.deepEqual(declaredPluginlets({ name: "other", folder }), []);
  assert.deepEqual(declaredPluginlets({ name: "x", folder, pluginlets: ["controls"] }), ["controls"]);
  assert.deepEqual(declaredPluginlets(undefined), []);
});
