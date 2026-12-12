// stepMapSources.ts — host-side gathering of a script's sources for the step
// scan: the entry script + its project #include closure (quoted, <...> via
// project.json include_dirs, bounded by the project root), and the stale check
// (a scanned file changed since the last compile). No `vscode` import
// (unit-tested under node --test).
//
// The lexer and the scanner live in ONE module, ui-components/src/step-scan.mjs
// (decision D7), shared by the host, the webview and the export lint; this file
// keeps only the file IO. Contract: docs/roadmap/step-map-ui/contract.md §3.
//
// Owner: P2a.

import * as path from 'node:path';
import { scanIncludes } from '../../ui-components/src/step-scan.mjs';

export { scanIncludes };

export interface SourceText { file: string; text: string; }

export interface IncludeRef { target: string; angled: boolean; }

export interface SourceIO {
    read(file: string): string | undefined;
}

// The script's sources in code order: each entry file, then (depth-first, in
// include order) the PROJECT headers it #includes. Resolution mirrors cl.exe:
// "x" → the including file's folder, then `includeDirs` (project.json
// include_dirs, the extra /I); <x> → `includeDirs` only. Only files under `root`
// are followed (SDK / system / external headers are skipped). An #include in
// an `#if 0` block is not followed; other conditionals follow every branch.
export function collectStepSources(entries: string[], io: SourceIO, root?: string,
                                   includeDirs: string[] = []): SourceText[] {
    const seen = new Set<string>();
    const out: SourceText[] = [];
    const norm = (p: string) => path.resolve(p).toLowerCase();
    const rootN = root ? norm(root) + path.sep : undefined;
    const inRoot = (p: string) => !rootN || norm(p).startsWith(rootN);
    const resolveInc = (from: string, inc: IncludeRef): { file: string; text: string } | undefined => {
        const cands = [...(inc.angled ? [] : [path.dirname(from)]), ...includeDirs]
            .map(d => path.resolve(d, inc.target));
        for (const c of cands) {
            if (!inRoot(c)) continue;
            const text = seen.has(norm(c)) ? '' : io.read(c);
            if (text !== undefined) return { file: c, text };
        }
        return undefined;
    };
    const visit = (file: string, text: string | undefined) => {
        const key = norm(file);
        if (seen.has(key)) return;
        seen.add(key);
        if (text === undefined) return;
        out.push({ file, text });
        for (const inc of scanIncludes(text)) {
            const r = resolveInc(file, inc);
            if (r && !seen.has(norm(r.file))) visit(r.file, r.text);
        }
    };
    for (const e of entries) visit(e, io.read(e));
    return out;
}

// ---------------------------------------------------------------------------
// Stale scan (contract §1 "not run" suppression, §4 `scan.stale`): a scanned
// file changed since the last successful compile. Text is compared by hash
// (line endings ignored), so a save that restores the compiled text is not
// stale. Before the first compile seen in this session only unsaved editor
// changes count (the backend compiles what is on disk).
// ---------------------------------------------------------------------------

/** FNV-1a 32 of the text with CRLF folded to LF, as 8 hex. */
export function textHash(text: string): string {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        if (c === 13 && text.charCodeAt(i + 1) === 10) continue;
        h ^= c;
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
}

const fileKey = (f: string) => path.resolve(f).toLowerCase();

export class StaleTracker {
    private compiled: Map<string, string> | undefined;

    /** Snapshot the sources the backend just compiled. A file unsaved at that
     *  moment was compiled from disk, not from this text: it stays stale until
     *  the next compile. */
    markCompiled(sources: SourceText[], isDirty: (file: string) => boolean = () => false): void {
        this.compiled = new Map(sources.map(s => [fileKey(s.file), isDirty(s.file) ? '' : textHash(s.text)]));
    }
    forget(): void { this.compiled = undefined; }

    /** Files (as given in `sources`) that differ from the compiled snapshot or are unsaved. */
    changed(sources: SourceText[], isDirty: (file: string) => boolean = () => false): string[] {
        const out: string[] = [];
        for (const s of sources) {
            if (isDirty(s.file)) { out.push(s.file); continue; }
            if (!this.compiled) continue;
            const h = this.compiled.get(fileKey(s.file));
            if (h !== textHash(s.text)) out.push(s.file);   // new file in the closure, or edited
        }
        if (this.compiled && out.length === 0) {
            const now = new Set(sources.map(s => fileKey(s.file)));
            for (const k of this.compiled.keys()) if (!now.has(k)) { out.push(k); break; }   // an #include was removed
        }
        return out;
    }
    isStale(sources: SourceText[], isDirty?: (file: string) => boolean): boolean {
        return this.changed(sources, isDirty).length > 0;
    }
}
