// plet-files.mjs — the plets of packages on the local disk (Node: VS Code extension
// host, tests). Types: plet-files.d.mts. Browser code must not import this.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const readJson = (file) => JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));

// `rel` inside `root`, or null when it points outside.
function inside(root, rel) {
  const file = path.resolve(root, rel);
  const back = path.relative(root, file);
  return back && back !== ".." && !back.startsWith(".." + path.sep) && !path.isAbsolute(back) ? file : null;
}

function readPlet(root, rel) {
  const entry = { name: path.basename(rel), version: "" };
  try {
    const dir = inside(root, rel);
    if (!dir) throw new Error(`its path must stay inside the package: ${rel}`);
    const m = readJson(path.join(dir, "pluginlet.json"));
    if (typeof m.name === "string" && m.name) entry.name = m.name;
    entry.version = typeof m.version === "string" ? m.version : "";
    entry.pletApi = m.pletApi;
    const artifact = m.ui?.artifact;
    if (typeof artifact !== "string" || !artifact) throw new Error("it has no prebuilt UI (ui.artifact in pluginlet.json)");
    const file = inside(dir, artifact);
    if (!file) throw new Error(`ui.artifact must stay inside the plet folder: ${artifact}`);
    if (!existsSync(file)) throw new Error(`its UI is not built: ${artifact} does not exist`);
    entry.file = file;
  } catch (e) {
    entry.error = e.code === "ENOENT" ? `${rel}/pluginlet.json does not exist` : e.message;
  }
  return entry;
}

export function readPackagePlets(packages = []) {
  const out = [];
  for (const pkg of packages) {
    let doc;
    try { doc = readJson(path.join(pkg.path, "package.json")); }
    catch { continue; }   // the backend reports a broken package.json itself
    for (const rel of Array.isArray(doc.plets) ? doc.plets : []) {
      if (typeof rel !== "string") continue;
      const entry = { ...readPlet(pkg.path, rel), package: pkg.name };
      if (pkg.ok === false) entry.error ??= `its package has an error: ${pkg.errors?.[0] ?? "not loaded"}`;
      out.push(entry);
    }
  }
  return out;
}

export function filePletSource(packages) {
  return {
    list: async () => readPackagePlets(packages),
    url: async (entry) => pathToFileURL(entry.file).href,
  };
}

/**
 * The pluginlets of one row of list_plugins' `data`. The backend leaves them out for a
 * plugin it compiled from source (folder = <source>/build), so read plugin.json then.
 */
export function declaredPluginlets(plugin) {
  if (plugin?.pluginlets) return plugin.pluginlets;
  for (const dir of plugin?.folder ? [plugin.folder, path.dirname(plugin.folder)] : []) {
    try {
      const doc = readJson(path.join(dir, "plugin.json"));
      if (doc.name === plugin.name) return (Array.isArray(doc.pluginlets) ? doc.pluginlets : []).filter((n) => typeof n === "string");
    } catch { /* not there */ }
  }
  return [];
}
