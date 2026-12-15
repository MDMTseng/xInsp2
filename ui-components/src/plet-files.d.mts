// Types of plet-files.mjs (shared with the VS Code extension).

/** One row of list_plugins' `packages`. */
export interface PackageRow { name: string; path: string; ok?: boolean; errors?: string[] }

export interface PletEntry {
    name: string;
    version: string;
    package: string;
    /** Range of xi.plet-host versions it runs on. */
    pletApi?: string;
    /** Absolute path of ui.artifact. Absent when `error` is set. */
    file?: string;
    /** Why it cannot be used. */
    error?: string;
}

export function readPackagePlets(packages?: PackageRow[]): PletEntry[];
export function filePletSource(packages: PackageRow[]): {
    list(): Promise<PletEntry[]>;
    url(entry: PletEntry): Promise<string>;
};
export function declaredPluginlets(plugin?: { name: string; folder?: string; pluginlets?: string[] }): string[];
