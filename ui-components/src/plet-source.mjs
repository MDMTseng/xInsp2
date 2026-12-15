// plet-source.mjs — where a client gets the prebuilt plets of the loaded packages.
//
//   PletSource = {
//     list(): Promise<PletEntry[]>       every plet the packages declare
//     url(entry): Promise<string>        a URL that import() accepts for its ui.artifact
//     note?: string                      said to the user when a plet is not found
//   }
//   PletEntry = { name, version, pletApi, package, url?, error? }
//     error: why this plet cannot be used (bad manifest, artifact not built, …)
//
// Local files: plet-files.mjs reads the packages from disk (VS Code extension host,
// tests); the page gets the entries with their URLs through listPletSource().

/** Entries that already carry a `url`. */
export function listPletSource(entries, note) {
  return { note, list: async () => entries, url: async (entry) => entry.url };
}

/**
 * STUB: plets read through the backend, for clients without access to its disk (HMI).
 * To connect once the generic asset commands (docs/roadmap/project-assets.md) exist:
 * list() = the packages' pluginlet.json files; url() = a Blob URL of the ui.artifact text.
 */
export function backendPletSource() {
  return listPletSource([], "This client cannot load plets from packages yet.");
}
