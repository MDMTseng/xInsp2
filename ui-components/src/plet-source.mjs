// plet-source.mjs — where a client gets the prebuilt plets of the loaded packages.
//
//   PletSource = {
//     list(): Promise<PletEntry[]>       every plet the packages declare
//     url(entry): Promise<string>        a URL that import() accepts for its ui.artifact
//     note?: string                      said to the user when a plet is not found
//   }
//   PletEntry = { name, version, pletApi, package, sha256?, error? }
//     sha256: of the artifact; another one = another content
//     error: why this plet cannot be used (bad manifest, artifact not built, …)
//
// Types: plet-source.d.mts (shared with the VS Code extension).

/** Entries that already carry a `url`. */
export function listPletSource(entries, note) {
  return { note, list: async () => entries, url: async (entry) => entry.url };
}

/**
 * The content of one file that get_asset serves, as { blob, sha256 }. `args` without
 * offset: { name } of the project, or { package, name }. All pieces are of one version.
 */
export async function readAsset(client, args) {
  const parts = [];
  let sha256 = args.sha256;
  for (let offset = 0; offset != null;) {
    const a = await client.cmd("get_asset", { ...args, offset, ...(sha256 && { sha256 }) });
    if (typeof a?.bytes !== "string") throw new Error("the backend sent no content");
    parts.push(Uint8Array.from(atob(a.bytes), (c) => c.charCodeAt(0)));
    sha256 = a.sha256;
    offset = a.next_offset;
  }
  return { blob: new Blob(parts), sha256 };
}

/**
 * The plets of `packages` (list_plugins' `packages`), read through the backend, so a client
 * needs no access to its disk. `client`: an XiClient or anything with its cmd().
 * `keep(sha256, read)` turns an artifact into a URL and caches it by its hash; read()
 * fetches the Blob. Default: object URLs, one per content as long as the page lives.
 */
export function backendPletSource(client, packages = [], keep = objectUrl) {
  return {
    async list() {
      // Of two packages with one name the backend serves the first without an error.
      const served = new Set();
      const rows = packages.filter((p) => {
        if (p.ok === false) return true;   // its plets are listed with the error
        if (served.has(p.name)) return false;
        return served.add(p.name);
      });
      return (await Promise.all(rows.map((p) => Promise.all((p.plets ?? []).map((rel) => readPlet(client, p, rel)))))).flat();
    },
    url: (entry) => keep(entry.sha256, async () =>
      (await readAsset(client, { package: entry.package, name: entry.file, sha256: entry.sha256 })).blob),
  };
}

const join = (...parts) => parts.join("/").split(/[\\/]+/).filter((s) => s && s !== ".").join("/");

async function readPlet(client, pkg, rel) {
  const dir = join(rel);
  const entry = { name: dir.split("/").pop(), version: "", package: pkg.name };
  try {
    if (pkg.ok === false) throw new Error(`its package has an error: ${pkg.errors?.[0] ?? "not loaded"}`);
    const text = await (await readAsset(client, { package: pkg.name, name: join(dir, "pluginlet.json") })).blob.text();
    const m = JSON.parse(text);   // text() drops a BOM
    if (typeof m.name === "string" && m.name) entry.name = m.name;
    entry.version = typeof m.version === "string" ? m.version : "";
    entry.pletApi = m.pletApi;
    if (typeof m.ui?.artifact !== "string" || !m.ui.artifact) throw new Error("it has no prebuilt UI (ui.artifact in pluginlet.json)");
    entry.file = join(dir, m.ui.artifact);
    entry.sha256 = (await client.cmd("get_asset", { package: pkg.name, name: entry.file, length: 0 })).sha256;
  } catch (e) {
    entry.error = String(e?.message ?? e).replace(/^get_asset: /, "");
  }
  return entry;
}

const urls = new Map();   // sha256 → Promise<object URL>
function objectUrl(sha256, read) {
  if (!urls.has(sha256)) {
    const url = read().then((b) => URL.createObjectURL(new Blob([b], { type: "text/javascript" })));
    urls.set(sha256, url);
    url.catch(() => urls.delete(sha256));
  }
  return urls.get(sha256);
}
