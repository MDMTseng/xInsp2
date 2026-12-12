// stepMapDecorations.ts — the editor side of the step map (P2c, spec §6):
//   - a CodeLens above every XI_STEP (run summary of the instance at focus:
//     `◉ 0.65 ms · OK · slot[1] › part[0]`, `○ 本次未執行`, `– 此輪無（…）`) and
//     above every xi::each (`↻ part ×2（slot[1] 之下）· NG：1`), rendered by
//     InstanceCodeLensProvider (instanceCodeLens.ts registerLensSource);
//     click → select the node in the panel (host select, reveal: true);
//   - a gutter status mark on every marker line (shape + colour, never colour
//     only), not-run marker lines dimmed;
//   - a block bar over the selected step's range (host.view.sel), and an amber
//     bar over the replay playhead's range (host.view.playhead; the editor
//     scrolls only if it is outside the viewport);
//   - cursor → select: the step whose range holds the cursor line (debounced
//     100 ms) while the panel is open;
//   - the panel's `reveal` message (host.onDidRequestReveal).
// Talks to the rest of the extension ONLY through StepMapHost (D8). The pure
// half (texts, focus, line → step) is stepMapLens.ts.
//
// Owner: P2c.

import * as vscode from 'vscode';
import * as path from 'path';
import type { StepMapHost } from './stepMapHost';
import type { ScanStep } from './stepMapContract';
import { registerLensSource } from './instanceCodeLens';
import {
    LensContext, LensKind, StepState, resolveFocus, stepState, stepLensText, stepLensTooltip,
    scopeLensText, scopeLensTooltip, stepAtLine, inFile,
} from './stepMapLens';

export const SELECT_STEP_CMD = 'xinsp2.stepMap.selectStep';
const OPEN_PANEL_CMD = 'xinsp2.openStepMap';     // P2b
const PANEL_VIEWER = 'panel';                     // P2b's host.acquire id
const EDITOR_VIEWER = 'editor';

type Mark = 'ok' | 'ng' | 'error' | 'ran' | 'notrun' | 'none' | 'unknown';

// Gutter marks: fixed status hues (spec §12) with a different SHAPE per status,
// darker strokes on light themes so they keep ≥ 3:1 against the gutter.
const HUE: Record<Mark, { dark: string; light: string }> = {
    ok:      { dark: '#3ddc84', light: '#1a7f45' },
    ng:      { dark: '#ff6b78', light: '#c4243a' },
    error:   { dark: '#c58cff', light: '#7a3fc0' },
    ran:     { dark: '#6f9bd1', light: '#2f5f99' },
    notrun:  { dark: '#8a95a4', light: '#6f7b8b' },
    none:    { dark: '#8a95a4', light: '#6f7b8b' },
    unknown: { dark: '#ffad3b', light: '#9a5b00' },
};
function markSvg(m: Mark, c: string): string {
    const body = {
        ok:      `<circle cx="8" cy="8" r="4.2" fill="${c}"/>`,
        ran:     `<circle cx="8" cy="8" r="4.2" fill="${c}"/>`,
        ng:      `<path d="M8 3.2 L12.8 8 L8 12.8 L3.2 8 Z" fill="${c}"/>`,
        error:   `<path d="M8 3 L13 12.4 H3 Z" fill="${c}"/>`,
        notrun:  `<circle cx="8" cy="8" r="3.8" fill="none" stroke="${c}" stroke-width="1.6"/>`,
        none:    `<path d="M4.5 8 H11.5" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
        unknown: `<circle cx="8" cy="8" r="3.8" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="2 1.6"/>`,
    }[m];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16">${body}</svg>`;
}
const svgUri = (svg: string) => vscode.Uri.parse('data:image/svg+xml;utf8,' + encodeURIComponent(svg));

const markOf = (k: LensKind): Mark | undefined =>
    k === 'idle' ? undefined : k === 'stale' ? 'unknown' : k;

/** Trailing-edge throttle (≤ 1 call per `ms`). */
function throttle(fn: () => void, ms: number): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined, last = 0;
    return () => {
        if (timer) return;
        const wait = Math.max(0, last + ms - Date.now());
        timer = setTimeout(() => { timer = undefined; last = Date.now(); fn(); }, wait);
    };
}

export class StepMapEditor implements vscode.Disposable {
    private readonly subs: vscode.Disposable[] = [];
    private readonly lensChanged = new vscode.EventEmitter<void>();
    private readonly marks: Record<Mark, vscode.TextEditorDecorationType>;
    private readonly dim: vscode.TextEditorDecorationType;
    private readonly selBar: vscode.TextEditorDecorationType;
    private readonly curBar: vscode.TextEditorDecorationType;
    /** A scanned file changed since the last compile. Set at once on an edit (so
     *  the lenses dim without waiting for the debounced rescan); every rescan then
     *  makes it host.stale (P2a's StaleTracker), so an undo back to the compiled
     *  text clears it, as in the panel. */
    private stale = false;
    /** The scan as of the last compile: the trace joins through it while stale. */
    private compiled: import('./stepMapContract').ScanModel | undefined;
    /** A panel `reveal` without a matching selection: bar until the selection moves. */
    private revealed: { file: string; line: number; endLine: number } | undefined;
    private cursorTimer: ReturnType<typeof setTimeout> | undefined;
    private lastPlayheadKey: string | undefined;
    private readonly refreshSoon = throttle(() => this.refreshNow(), 100);

    constructor(private readonly host: StepMapHost) {
        const mk = (m: Mark) => vscode.window.createTextEditorDecorationType({
            gutterIconSize: 'contain',
            dark:  { gutterIconPath: svgUri(markSvg(m, HUE[m].dark)) },
            light: { gutterIconPath: svgUri(markSvg(m, HUE[m].light)) },
            overviewRulerLane: vscode.OverviewRulerLane.Left,
            overviewRulerColor: m === 'ng' || m === 'error' ? HUE[m].dark : undefined,
        });
        this.marks = { ok: mk('ok'), ng: mk('ng'), error: mk('error'), ran: mk('ran'),
                       notrun: mk('notrun'), none: mk('none'), unknown: mk('unknown') };
        this.dim = vscode.window.createTextEditorDecorationType({ opacity: '0.6' });
        // Spec §6: selected range #4c9dff1f whole line; replay #ffad3b26 + amber bar.
        // The 3 px left border carries the meaning in high-contrast themes.
        this.selBar = vscode.window.createTextEditorDecorationType({
            isWholeLine: true, backgroundColor: '#4c9dff1f',
            borderColor: new vscode.ThemeColor('focusBorder'), borderStyle: 'solid', borderWidth: '0 0 0 3px',
            overviewRulerColor: '#4c9dff', overviewRulerLane: vscode.OverviewRulerLane.Center,
        });
        this.curBar = vscode.window.createTextEditorDecorationType({
            isWholeLine: true, backgroundColor: '#ffad3b26',
            borderColor: '#ffad3b', borderStyle: 'solid', borderWidth: '0 0 0 3px',
            overviewRulerColor: '#ffad3b', overviewRulerLane: vscode.OverviewRulerLane.Full,
        });

        this.subs.push(
            this.lensChanged,
            registerLensSource({ provide: (d) => this.lenses(d), onDidChange: this.lensChanged.event }),
            vscode.commands.registerCommand(SELECT_STEP_CMD, (tpl: string, reveal = true) => this.selectFromLens(tpl, reveal)),
            host.onDidScan((scan) => {
                this.stale = host.stale;
                if (!this.stale) this.compiled = scan;
                this.revealedCheck(); this.refreshSoon(); this.syncViewer();
            }),
            host.onDidTrace(() => this.refreshSoon()),
            host.onDidChangeConn(() => this.refreshSoon()),
            host.onDidReset(() => { this.stale = false; this.compiled = this.host.scan; this.refreshSoon(); }),
            host.onDidChangeLang(() => this.refreshNow()),     // D14: lenses re-render in the new language
            host.onDidChangeView(({ view }) => {
                if (this.revealed && view.sel) this.revealed = undefined;
                this.refreshSoon();
                this.followPlayhead();
            }),
            host.onDidRequestReveal((r) => this.reveal(r.file, r.line, r.endLine, r.preserveFocus)),
            vscode.workspace.onDidChangeTextDocument((e) => {
                if (!e.contentChanges.length || !host.isScanned(e.document.uri.fsPath)) return;
                if (!this.stale) { this.stale = true; this.refreshSoon(); }
            }),
            vscode.window.onDidChangeVisibleTextEditors(() => { this.paint(); this.syncViewer(); }),
            vscode.window.onDidChangeTextEditorSelection((e) => this.onCursor(e)),
            vscode.workspace.onDidChangeConfiguration((e) => {
                if (e.affectsConfiguration('xinsp2.stepMap')) { this.syncViewer(); this.refreshNow(); }
            }),
        );
    }

    private get enabled(): boolean {
        return vscode.workspace.getConfiguration('xinsp2.stepMap').get<boolean>('codeLens', true);
    }

    /** Hold the xi.steps subscription while a scanned file with markers is visible
     *  (the CodeLens is a viewer too); release otherwise. */
    private syncViewer(): void {
        const want = this.enabled && !!this.host.scan?.steps.length &&
            vscode.window.visibleTextEditors.some(ed => ed.document.uri.scheme === 'file' && this.host.isScanned(ed.document.uri.fsPath));
        if (want === this.host.hasViewer(EDITOR_VIEWER)) return;
        if (want) this.host.acquire(EDITOR_VIEWER).catch(() => { /* conn state says why */ });
        else this.host.release(EDITOR_VIEWER);
    }

    private ctx(): LensContext | undefined {
        const scan = this.host.scan;
        if (!scan) return undefined;
        return { scan, trace: this.host.trace?.decoded, focus: this.host.view.focus,
                 playhead: this.host.view.playhead, stale: this.stale,
                 compiled: this.stale ? this.compiled : undefined };
    }

    private refreshNow(): void {
        this.lensChanged.fire();
        this.paint();
    }

    // ---- CodeLens ------------------------------------------------------------
    private lenses(doc: vscode.TextDocument): vscode.CodeLens[] {
        if (!this.enabled || doc.uri.scheme !== 'file') return [];
        const ctx = this.ctx();
        if (!ctx || !this.host.isScanned(doc.uri.fsPath)) return [];
        const { steps, scopes } = inFile(ctx.scan, this.host.rel(doc.uri.fsPath));
        if (!steps.length && !scopes.length) return [];
        const focus = resolveFocus(ctx);
        const lang = this.host.lang;
        const out: vscode.CodeLens[] = [];
        const at = (line: number) => new vscode.Range(line - 1, 0, line - 1, 0);
        for (const sc of scopes) {
            if (sc.line > doc.lineCount) continue;
            const first = ctx.scan.steps.find(s => s.scope === sc.tpl || s.scope?.startsWith(sc.tpl + '/'));
            out.push(new vscode.CodeLens(at(sc.line), {
                title: scopeLensText(ctx, sc, focus, lang),
                tooltip: scopeLensTooltip(sc, lang),
                command: first ? SELECT_STEP_CMD : '',
                arguments: first ? [first.tpl, true] : [],
            }));
        }
        for (const s of steps) {
            if (s.line > doc.lineCount) continue;
            const st = stepState(ctx, s, focus);
            out.push(new vscode.CodeLens(at(s.line), {
                title: stepLensText(st, lang), tooltip: stepLensTooltip(s, st, lang),
                command: SELECT_STEP_CMD, arguments: [s.tpl, true],
            }));
        }
        return out;
    }

    /** CodeLens click: select the node and scroll the map to it; opens the panel if closed. */
    private async selectFromLens(tpl: string, reveal: boolean): Promise<void> {
        if (!this.host.hasViewer(PANEL_VIEWER)) {
            const cmds = await vscode.commands.getCommands(true);
            if (cmds.includes(OPEN_PANEL_CMD)) await vscode.commands.executeCommand(OPEN_PANEL_CMD);
        }
        this.host.setView({ sel: tpl }, 'editor');
        this.host.requestSelect(tpl, reveal, 'codelens');
    }

    // ---- decorations ----------------------------------------------------------
    private paint(): void {
        const ctx = this.ctx();
        const focus = ctx ? resolveFocus(ctx) : {};
        const sel = this.host.view.sel;
        const ph = this.host.view.playhead;
        for (const ed of vscode.window.visibleTextEditors) {
            const doc = ed.document;
            const by: Record<Mark, vscode.Range[]> = { ok: [], ng: [], error: [], ran: [], notrun: [], none: [], unknown: [] };
            const dim: vscode.Range[] = [], selR: vscode.Range[] = [], curR: vscode.Range[] = [];
            if (ctx && this.enabled && doc.uri.scheme === 'file' && this.host.isScanned(doc.uri.fsPath)) {
                const rel = this.host.rel(doc.uri.fsPath);
                const lineR = (a: number, b = a) => new vscode.Range(a - 1, 0, Math.min(b, doc.lineCount) - 1, 0);
                for (const s of inFile(ctx.scan, rel).steps) {
                    if (s.line > doc.lineCount) continue;
                    const st: StepState = stepState(ctx, s, focus);
                    const m = st.future ? 'notrun' : markOf(st.kind);   // replay: not yet = hollow
                    if (m) by[m].push(lineR(s.line));
                    if (st.kind === 'notrun') dim.push(lineR(s.line));
                    if (sel && s.tpl === sel) selR.push(lineR(s.line, s.endLine));
                    if (ph && (s.tpl === ph.tpl || `${s.file ?? ctx.scan.file}:${s.line}` === ph.siteKey))
                        curR.push(lineR(s.line, s.endLine));
                }
                if (!sel && this.revealed && this.revealed.file === rel)
                    selR.push(lineR(this.revealed.line, this.revealed.endLine));
            }
            for (const k of Object.keys(by) as Mark[]) ed.setDecorations(this.marks[k], by[k]);
            ed.setDecorations(this.dim, dim);
            ed.setDecorations(this.selBar, curR.length ? [] : selR);   // replay bar wins on the same range
            ed.setDecorations(this.curBar, curR);
        }
    }

    /** Replay moved: scroll the editor only if the playhead's range is outside the viewport. */
    private followPlayhead(): void {
        const ph = this.host.view.playhead;
        const key = ph ? `${ph.siteKey}|${ph.pos}` : undefined;
        if (key === this.lastPlayheadKey) return;
        this.lastPlayheadKey = key;
        const scan = this.host.scan;
        if (!ph || !scan) return;
        const s = scan.steps.find(x => x.tpl === ph.tpl);
        if (!s) return;
        const ed = this.editorFor(s.file ?? scan.file);
        if (!ed) return;
        const r = new vscode.Range(s.line - 1, 0, Math.min(s.endLine, ed.document.lineCount) - 1, 0);
        if (!ed.visibleRanges.some(v => v.contains(r.start))) ed.revealRange(r, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    }

    private editorFor(file: string): vscode.TextEditor | undefined {
        const abs = path.resolve(this.host.abs(file)).toLowerCase();
        return vscode.window.visibleTextEditors.find(e => path.resolve(e.document.uri.fsPath).toLowerCase() === abs);
    }

    // ---- panel → editor: reveal (spec §6 rows 1–2) ------------------------------
    async reveal(file: string, line: number, endLine: number, preserveFocus: boolean): Promise<void> {
        const abs = this.host.abs(file);
        let ed = this.editorFor(file);
        const range = new vscode.Range(Math.max(0, line - 1), 0, Math.max(0, endLine - 1), 0);
        if (!ed || !preserveFocus) {
            const doc = await vscode.workspace.openTextDocument(abs);
            ed = await vscode.window.showTextDocument(doc, {
                viewColumn: ed?.viewColumn ?? vscode.ViewColumn.One, preserveFocus,
                selection: preserveFocus ? undefined : new vscode.Range(range.start, range.start),
            });
        }
        ed.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        const step = this.host.scan ? stepAtLine(this.host.scan, file, line) : null;
        this.revealed = step && step.tpl === this.host.view.sel ? undefined : { file, line, endLine };
        this.paint();
    }
    private revealedCheck(): void {
        if (this.revealed && !this.host.scan?.steps.some(s => s.line === this.revealed!.line)) this.revealed = undefined;
    }

    // ---- editor cursor → select (debounced 100 ms) ------------------------------
    private onCursor(e: vscode.TextEditorSelectionChangeEvent): void {
        const doc = e.textEditor.document;
        if (doc.uri.scheme !== 'file' || !this.host.scan || !this.host.hasViewer(PANEL_VIEWER)) return;
        if (!this.host.isScanned(doc.uri.fsPath)) return;
        // Every kind drives it (keyboard, mouse, Go to Definition …); our own
        // reveal puts the cursor on the selected marker, which is a no-op here.
        clearTimeout(this.cursorTimer);
        // A hand on the cursor (not our own reveal / an API selection) pauses the
        // panel's "follow NG" (spec §5.3), even inside the same step.
        if (e.kind === vscode.TextEditorSelectionChangeKind.Keyboard || e.kind === vscode.TextEditorSelectionChangeKind.Mouse)
            this.host.noteActivity('cursor');
        const line = e.selections[0].active.line + 1;
        this.cursorTimer = setTimeout(() => {
            const scan = this.host.scan;
            if (!scan) return;
            const s: ScanStep | null = stepAtLine(scan, this.host.rel(doc.uri.fsPath), line);
            if (!s || s.tpl === this.host.view.sel) return;    // outside every range: clear nothing
            this.host.setView({ sel: s.tpl }, 'editor');
            this.host.requestSelect(s.tpl, false, 'cursor');
        }, 100);
    }

    dispose(): void {
        clearTimeout(this.cursorTimer);
        if (this.host.hasViewer(EDITOR_VIEWER)) this.host.release(EDITOR_VIEWER);
        this.subs.forEach(d => d.dispose());
        Object.values(this.marks).forEach(d => d.dispose());
        for (const d of [this.dim, this.selBar, this.curBar]) d.dispose();
    }
}

export function registerStepMapEditor(host: StepMapHost, context: vscode.ExtensionContext): void {
    context.subscriptions.push(new StepMapEditor(host));
}
