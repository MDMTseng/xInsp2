// build-plet.mjs — build one plet's prebuilt UI (ui.artifact in its pluginlet.json):
// a single ES module with everything in it, exporting mount(el, ctx).
// Contract: docs/reference/plet-host.md.
//
//   node ui-components/scripts/build-plet.mjs <plet folder>...
//
// Input, from the same manifest: build.ui.entry, the mount function's name in it
// (halves.ui.symbol, default "mount") and build.ui.widgets (custom elements to
// register; .svelte is compiled).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

const UI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENTRY = "virtual:plet";

// The page may have the same element already (every client bundles the controls
// widgets), and defining a name twice throws. The first definition stays.
const GUARD = "const __define = (n, c, o) => customElements.get(n) || customElements.define(n, c, o);\n";

export async function buildPlet(dir) {
  dir = path.resolve(dir);
  const m = JSON.parse(readFileSync(path.join(dir, "pluginlet.json"), "utf8"));
  const { entry, widgets = [] } = m.build?.ui ?? {};
  if (!m.ui?.artifact || !entry) throw new Error(`${dir}: pluginlet.json needs ui.artifact and build.ui.entry`);
  const abs = (rel) => JSON.stringify(path.join(dir, rel).replace(/\\/g, "/"));
  const source = widgets.map((w) => `import ${abs(w)};\n`).join("") +
    `export { ${m.halves?.ui?.symbol ?? "mount"} as mount } from ${abs(entry)};\n`;

  const result = await build({
    root: UI, configFile: false, logLevel: "warn",
    plugins: [
      { name: "plet", resolveId: (id) => (id === ENTRY ? "\0" + ENTRY : null), load: (id) => (id === "\0" + ENTRY ? source : null) },
      svelte(),
    ],
    build: {
      write: false,
      lib: { entry: ENTRY, formats: ["es"], fileName: "plet" },
      rollupOptions: { input: ENTRY, output: { inlineDynamicImports: true } },
    },
  });
  const { output } = [result].flat()[0];
  const extra = output.filter((o) => o.type !== "chunk").map((o) => o.fileName);
  const { code, imports } = output.find((o) => o.type === "chunk");
  if (imports.length || extra.length)
    throw new Error(`${m.name}: the artifact is not self-contained: ${[...imports, ...extra].join(", ")}`);

  const guarded = code.replace(/(?:\b(?:window|globalThis)\.)?\bcustomElements\.define\(/g, "__define(");
  const file = path.join(dir, m.ui.artifact);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, (guarded === code ? "" : GUARD) + guarded);
  return file;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length < 3) { console.error("usage: node build-plet.mjs <plet folder>..."); process.exit(2); }
  for (const dir of process.argv.slice(2)) console.log(`[build-plet] ${await buildPlet(dir)}`);
}
