// pluginlet-mount.dom.mjs — mounting a plugin's "pluginlets": slots and lifecycle with
// an injected registry, then package artifacts (data: URLs here) with their fallbacks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setupDom } from "./_dom.mjs";

setupDom();
const doc = document;
const { mountPluginlets } = await import("../src/pluginlet-mount.mjs");
const { mountInstancePanel, inferDescriptor } = await import("../src/auto-panel.mjs");
const { listPletSource } = await import("../src/plet-source.mjs");
console.warn = () => {};

const client = { async getInstanceDef() { return {}; }, async setInstanceDef() {} };
const newHost = () => doc.createElement("div");

test("mounts each declared pluginlet, in order, into its own slot", async () => {
  const seen = [];
  const registry = {
    controls: async (slot, o) => { seen.push(["controls", o.instance]); return { destroy() { seen.push(["destroy", "controls"]); } }; },
    "live-view": async (slot) => { seen.push(["live-view"]); return { destroy() { seen.push(["destroy", "live-view"]); } }; },
  };
  const host = newHost();
  const r = await mountPluginlets(host, { client, instance: "cd", pluginlets: ["controls", "live-view"], registry });

  assert.deepEqual(seen, [["controls", "cd"], ["live-view"]], "mounted in declaration order");
  assert.equal(host.children.length, 2, "one slot per plet");
  assert.deepEqual([...host.children].map((c) => c.dataset.pluginlet), ["controls", "live-view"],
    "each slot is tagged with its plet name");
  assert.deepEqual(r.mounted.map((m) => m.name), ["controls", "live-view"]);

  r.destroy();
  assert.deepEqual(seen.slice(-2), [["destroy", "controls"], ["destroy", "live-view"]],
    "destroy cascades to every mounted panel");
  assert.equal(host.children.length, 0, "host cleared");
});

test("a plet that declines (returns null) leaves no empty slot", async () => {
  // e.g. the controls plet returns null when the instance declares no $schema.
  const registry = { controls: async () => null };
  const host = newHost();
  const r = await mountPluginlets(host, { client, instance: "x", pluginlets: ["controls"], registry });
  assert.equal(r.mounted.length, 0, "nothing counted as mounted");
  assert.equal(host.children.length, 0, "the unused slot is removed");
});

test("an unknown plet name is reported, not fatal — the rest still mount", async () => {
  const missing = [];
  const registry = { controls: async () => ({}) };
  const host = newHost();
  const r = await mountPluginlets(host, {
    client, instance: "cd", pluginlets: ["ghost", "controls"], registry,
    onMissing: (n) => missing.push(n),
  });
  assert.deepEqual(missing, ["ghost"], "the unregistered plet is reported");
  assert.deepEqual(r.mounted.map((m) => m.name), ["controls"], "the known plet still mounted");
});

test("no declaration is a no-op", async () => {
  const host = newHost();
  const r = await mountPluginlets(host, { client, instance: "x", registry: {} });
  assert.equal(r.mounted.length, 0);
  assert.equal(host.children.length, 0);
});

// ---- plets of packages -------------------------------------------------------

const js = (code) => "data:text/javascript," + encodeURIComponent(code);
const ok = (text) => js(`export function mount(el, ctx) { el.textContent = "${text} " + ctx.hostApi + " " + ctx.instance; return { destroy() {} }; }`);
const plet = (over = {}) => ({ name: "gauge", version: "1.0.0", pletApi: "^1.0", package: "a", url: ok("a"), ...over });
const registry = { controls: async (el) => { el.textContent = "built-in controls"; return {}; } };
async function mount(entries, pluginlets = ["gauge"], more = {}) {
  const host = newHost(), warnings = [];
  const r = await mountPluginlets(host, { client, instance: "cd", pluginlets, registry,
    source: listPletSource(entries), onWarning: (t) => warnings.push(t), ...more });
  return { host, r, warnings, notices: [...host.querySelectorAll(".xi-plet-notice")].map((n) => n.textContent) };
}

test("a package's artifact is loaded at run time and gets the host API", async () => {
  const m = await mount([plet()]);
  assert.equal(m.host.textContent, "a 1.0.0 cd");
  assert.deepEqual([m.r.mounted.map((x) => x.name), m.r.failed, m.warnings], [["gauge"], [], []]);
});

test("a package's version goes before the bundled one", async () => {
  const m = await mount([plet({ name: "controls" })], ["controls"]);
  assert.equal(m.host.textContent, "a 1.0.0 cd");
});

test("two packages with one plet: the higher version this host can run, and a warning", async () => {
  const m = await mount([plet(), plet({ version: "1.10.0", package: "b", url: ok("b") }),
    plet({ version: "2.0.0", pletApi: "^2.0", package: "c", url: ok("c") })]);
  assert.match(m.host.textContent, /b 1\.0\.0 cd$/);
  assert.match(m.warnings[0], /More than one package.*Using gauge 1\.10\.0 \(package b\); not used: gauge 1\.0\.0 \(package a\)/);
  assert.match(m.notices[0], /gauge 2\.0\.0 \(package c\): needs host API \^2\.0, this client has 1\.0\.0\. Using gauge 1\.10\.0/);
});

test("a plet that cannot be used leaves its reason; the others mount", async () => {
  const broken = {
    api: [{ pletApi: "^7.1" }, /needs host API \^7\.1, this client has 1\.0\.0/],
    noApi: [{ pletApi: undefined }, /pletApi/],
    manifest: [{ error: "its UI is not built" }, /its UI is not built/],
    load: [{ url: js('throw new Error("boom at load")') }, /boom at load/],
    syntax: [{ url: js("export function {") }, /gauge 1\.0\.0 \(package a\) failed: /],
    noMount: [{ url: js("export const x = 1;") }, /does not export mount/],
    mount: [{ url: js('export async function mount(el) { el.textContent = "half"; throw new Error("boom in mount"); }') }, /boom in mount/],
  };
  for (const [what, [over, expected]] of Object.entries(broken)) {
    const m = await mount([plet(over)], ["gauge", "controls", "ghost", "constructor"]);
    assert.match(m.notices[0], expected, what);
    assert.deepEqual(m.r.failed, ["gauge", "ghost", "constructor"], what);
    assert.deepEqual(m.r.mounted.map((x) => x.name), ["controls"], what);
    assert.match(m.host.textContent, /built-in controls/, what);
    assert.doesNotMatch(m.host.textContent, /half/, `${what}: nothing half-made stays`);
  }
});

test("a broken artifact falls back to the next version, then to the bundled plet", async () => {
  const bad = { version: "3.0.0", package: "z", url: js('throw new Error("boom")') };
  let m = await mount([plet(), plet(bad)]);
  assert.match(m.host.textContent, /boom\. Using gauge 1\.0\.0 \(package a\) instead\.a 1\.0\.0 cd$/);
  m = await mount([plet({ ...bad, name: "controls" })], ["controls"]);
  assert.match(m.host.textContent, /boom\. Using the built-in version instead\.built-in controls$/);
});

test("a source that fails or has nothing says so", async () => {
  let m = await mount([], ["gauge"], { source: { list: async () => { throw new Error("offline"); } } });
  assert.match(m.notices[0], /No UI for the plet "gauge".*could not be read: offline/);
  m = await mount([], ["gauge"], { source: listPletSource([], "No package is loaded.") });
  assert.match(m.notices[0], /No UI for the plet "gauge".*No package is loaded/);
});

test("an error in refresh() or destroy() stays with its plet", async () => {
  const seen = [];
  const bad = () => { throw new Error("late"); };
  const host = newHost(), warnings = [];
  const r = await mountPluginlets(host, { client, instance: "x", pluginlets: ["a", "b"], onWarning: (t) => warnings.push(t),
    registry: { a: () => ({ refresh: bad, destroy: bad }), b: () => ({ refresh: () => seen.push("r"), destroy: () => seen.push("d") }) } });
  await r.refresh();
  r.destroy();
  assert.deepEqual([seen, warnings.length, host.children.length], [["r", "d"], 2, 0]);
});

// ---- the instance panel: plets, else the automatic one --------------------------

const settings = { def: { gain: 3, $v: 1 } };
const own = { getInstanceDef: async () => settings.def, setInstanceDef: async (_n, def) => { settings.def = def; }, exchange: async () => ({}) };

test("no plet mounted: the automatic panel under the reason", async () => {
  const host = newHost();
  const r = await mountInstancePanel(host, { client: own, instance: "x", pluginlets: ["gauge"], registry: {}, source: listPletSource([plet({ pletApi: "^2" })]) });
  assert.match(host.querySelector(".xi-plet-notice").textContent, /needs host API \^2/);
  assert.equal(host.querySelectorAll("xi-number").length, 1, "gain, and not $v");
  r.destroy();
  assert.equal(host.children.length, 0);
});

test("a mounted plet replaces the automatic panel", async () => {
  const host = newHost();
  await mountInstancePanel(host, { client: own, instance: "x", pluginlets: ["gauge"], registry: {}, source: listPletSource([plet()]) });
  assert.equal(host.querySelectorAll("xi-number").length, 0);
});

test("a setting that was refused is said on the page and the stored value comes back", async () => {
  const host = newHost();
  const refuse = { ...own, getInstanceDef: async () => ({ gain: 3 }), setInstanceDef: async () => { throw new Error("read-only") } };
  await mountInstancePanel(host, { client: refuse, instance: "x", pluginlets: ["gauge"], registry: {} });
  const el = host.querySelector("xi-number");
  el.value = 9;
  el.dispatchEvent(new CustomEvent("change", { detail: { value: 9 } }));
  await new Promise((res) => setTimeout(res, 10));
  assert.match(host.textContent, /Not saved: read-only\./);
  assert.equal(el.value, 3);
});

test("an unreadable instance and one without settings", async () => {
  let host = newHost();
  await mountInstancePanel(host, { client: { getInstanceDef: async () => { throw new Error("gone"); } }, instance: "x", pluginlets: ["gauge"], registry: {} });
  assert.match(host.textContent, /could not be read: gone\./);
  host = newHost();
  await mountInstancePanel(host, { client, instance: "x", pluginlets: ["gauge"], registry: {} });
  assert.match(host.textContent, /no settings to show/);
  assert.deepEqual(inferDescriptor({ $rev: 2 }), []);
});
