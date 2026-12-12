// stepMapDiagnostics.ts — the step scan's warnings in the Problems panel
// (contract §3): one DiagnosticCollection `xinsp2.steps`, refreshed by
// StepMapHost.rescan(). Each warning becomes a Warning on its line with the
// scan warning code (`each-form`, `duplicate-name`, …) as the diagnostic code.
//
// The `vscode` module is passed in (not imported) so this file runs under
// node --test with a fake; the extension passes the real module.
//
// Owner: P2a.

import type * as vscodeT from 'vscode';
import type { ScanModel, ScanWarning } from './stepMapContract';
import { warningText, DEFAULT_LANG } from '../../ui-components/src/step-i18n.mjs';

export const STEP_DIAG_COLLECTION = 'xinsp2.steps';
export const STEP_DIAG_SOURCE = 'xInsp2 step map';

type VS = Pick<typeof vscodeT, 'languages' | 'Diagnostic' | 'Range' | 'Uri' | 'DiagnosticSeverity'>;

/** Scan warnings grouped by absolute file path, in scan order. */
export function warningsByFile(scan: ScanModel | undefined, abs: (file: string) => string): Map<string, ScanWarning[]> {
    const out = new Map<string, ScanWarning[]>();
    for (const w of scan?.warnings ?? []) {
        const f = abs(w.file);
        let list = out.get(f);
        if (!list) out.set(f, list = []);
        list.push(w);
    }
    return out;
}

export class StepMapDiagnostics {
    private readonly coll: vscodeT.DiagnosticCollection;
    private files = new Set<string>();
    /** Number of warnings currently shown (the panel's toolbar count). */
    count = 0;

    private readonly vs: VS;

    constructor(vs: VS) {
        this.vs = vs;
        this.coll = vs.languages.createDiagnosticCollection(STEP_DIAG_COLLECTION);
    }

    /** Replace every step-scan diagnostic with the warnings of `scan` (undefined clears),
     *  worded in `lang` (D14: a language switch re-emits them). */
    update(scan: ScanModel | undefined, abs: (file: string) => string, lang: string = DEFAULT_LANG): void {
        const by = warningsByFile(scan, abs);
        for (const f of this.files) if (!by.has(f)) this.coll.delete(this.vs.Uri.file(f));
        this.count = 0;
        for (const [f, ws] of by) {
            this.coll.set(this.vs.Uri.file(f), ws.map((w) => {
                const line = Math.max(0, w.line - 1);
                const d = new this.vs.Diagnostic(new this.vs.Range(line, 0, line, Number.MAX_SAFE_INTEGER),
                    warningText(w, lang), this.vs.DiagnosticSeverity.Warning);
                d.source = STEP_DIAG_SOURCE;
                d.code = w.code;
                return d;
            }));
            this.count += ws.length;
        }
        this.files = new Set(by.keys());
    }

    clear(): void { this.update(undefined, (f) => f); }

    dispose(): void { this.coll.dispose(); }
}
