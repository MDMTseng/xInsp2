// stepMapLayout.ts — the step map layout sidecar `<script stem>.layout.json`
// (contract §5; P2b). The panel sends the text already formatted; this file
// re-canonicalises it (sorted keys, integers, 2-space indent, raw UTF-8 without
// BOM, trailing newline — formatLayout() in ui-components/src/step-model.mjs is
// the one formatter), writes it next to the script, and reports changes made
// OUTSIDE the panel (git checkout, hand edit) so the panel can redraw. The
// change event this host caused itself is ignored.
//
// Orphan keys (no scanned step) are never dropped: the writer keeps whatever
// the panel sends, and the panel keeps every key it read.
//
// Owner: P2b.

import * as path from 'path';
import * as fs from 'fs';
import type * as VS from 'vscode';
import { formatLayout, parseLayout } from '../../ui-components/src/step-model.mjs';
import type { LayoutV1 } from './stepMapContract';

/** `C:/p/inspect.cpp` → `C:/p/inspect.layout.json`. */
export function layoutPathFor(script: string): string {
    const ext = path.extname(script);
    return path.join(path.dirname(script), path.basename(script, ext) + '.layout.json');
}

/** Canonical sidecar text for any layout-ish input (contract §5). */
export function canonicalLayoutText(input: string | object): string {
    return formatLayout(parseLayout(input as any));
}

/** Read and parse the sidecar; undefined when it does not exist (→ auto layout). */
export function readLayoutFile(script: string): LayoutV1 | undefined {
    try {
        const text = fs.readFileSync(layoutPathFor(script), 'utf8');
        return parseLayout(text) as LayoutV1;
    } catch { return undefined; }
}

/** Write the sidecar atomically (tmp + rename). Returns the text written. */
export function writeLayoutFile(script: string, text: string): string {
    const out = canonicalLayoutText(text);
    const file = layoutPathFor(script);
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, out, { encoding: 'utf8' });
    fs.renameSync(tmp, file);
    return out;
}

/** One sidecar bound to the current script, watched for external changes. */
export class LayoutStore {
    private script: string | undefined;
    private watcher: VS.FileSystemWatcher | undefined;
    private lastWritten: string | undefined;
    private timer: ReturnType<typeof setTimeout> | undefined;

    private readonly onExternal: (layout: LayoutV1 | undefined) => void;
    constructor(onExternal: (layout: LayoutV1 | undefined) => void) { this.onExternal = onExternal; }

    get boundTo(): string | undefined { return this.script; }

    bind(script: string | undefined): boolean {
        if (script === this.script) return false;
        this.script = script;
        this.lastWritten = undefined;
        this.watcher?.dispose();
        this.watcher = undefined;
        if (!script) return true;
        const vscode = require('vscode') as typeof VS;
        this.watcher = vscode.workspace.createFileSystemWatcher(
            new vscode.RelativePattern(vscode.Uri.file(path.dirname(script)), path.basename(layoutPathFor(script))));
        const changed = () => {
            clearTimeout(this.timer);
            this.timer = setTimeout(() => this.check(), 80);
        };
        this.watcher.onDidChange(changed);
        this.watcher.onDidCreate(changed);
        this.watcher.onDidDelete(changed);
        return true;
    }

    read(): LayoutV1 | undefined { return this.script ? readLayoutFile(this.script) : undefined; }

    write(text: string): void {
        if (!this.script) return;
        this.lastWritten = writeLayoutFile(this.script, text);
    }

    private check(): void {
        if (!this.script) return;
        let text: string | undefined;
        try { text = fs.readFileSync(layoutPathFor(this.script), 'utf8'); } catch { text = undefined; }
        if (text !== undefined && text === this.lastWritten) return;     // our own write
        this.lastWritten = text;
        this.onExternal(text === undefined ? undefined : parseLayout(text) as LayoutV1);
    }

    dispose(): void {
        clearTimeout(this.timer);
        this.watcher?.dispose();
    }
}
