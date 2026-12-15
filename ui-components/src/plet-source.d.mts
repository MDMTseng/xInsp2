// Types of plet-source.mjs (shared with the VS Code extension).

/** One row of list_plugins' `packages`. */
export interface PackageRow { name: string; path: string; ok?: boolean; errors?: string[]; plets?: string[] }

export interface PletEntry {
    name: string;
    version: string;
    package: string;
    /** Range of xi.plet-host versions it runs on. */
    pletApi?: string;
    /** ui.artifact, relative to the package, and the SHA-256 of its content. */
    file?: string;
    sha256?: string;
    /** Why it cannot be used. */
    error?: string;
}

export interface PletSource {
    note?: string;
    list(): Promise<PletEntry[]>;
    url(entry: PletEntry): Promise<string>;
}

interface Commands { cmd(name: string, args?: Record<string, unknown>): Promise<any> }

export function listPletSource(entries: (PletEntry & { url?: string })[], note?: string): PletSource;
export function readAsset(client: Commands, args: { name: string; package?: string; sha256?: string }): Promise<{ blob: Blob; sha256: string }>;
export function backendPletSource(client: Commands, packages?: PackageRow[],
    keep?: (sha256: string, read: () => Promise<Blob>) => Promise<string>): PletSource;
