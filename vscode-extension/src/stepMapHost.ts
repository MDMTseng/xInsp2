// stepMapHost.ts — the ONE place the step map touches the rest of the
// extension (decision D8). extension.ts creates the host and forwards five
// events to it (project, connection, compile, binary frame, editor); the work
// packages attach to the host from their own files, so none of them edits
// extension.ts:
//   - P2b panel  → ./stepMapPanel.ts       registerStepMapPanel(host, context)
//   - P2c editor → ./stepMapDecorations.ts registerStepMapEditor(host, context)
//                  (+ instanceCodeLens.ts reads host.view / host.scan)
//   - P2a scan   → ui-components/src/step-scan.mjs (host.rescan() calls it),
//                  ./stepMapDiagnostics.ts (Problems), StaleTracker (host.stale)
// Contract: docs/roadmap/step-map-ui/contract.md (§4 messages, §6 ownership).
//
// Kept from phase 1 (exp/step-map-p1): the owner/session subscription of
// `xi.steps` on the expose instance, released when the last viewer goes; a
// disconnect keeps the last trace but marks it stale; a reconnect / recompile /
// project switch drops the trace (run ids restart, sites move).
//
// Owner: P0' creates it; afterwards P2b (panel side) and P2c (editor side)
// only add to it through review by the lead.

import * as vscode from 'vscode';
import * as path from 'path';
import { collectStepSources, SourceText, StaleTracker } from './stepMapSources';
import { StepMapDiagnostics } from './stepMapDiagnostics';
import { scanSources } from '../../ui-components/src/step-scan.mjs';
import { t, resolveLang } from '../../ui-components/src/step-i18n.mjs';
import type { Lang } from '../../ui-components/src/step-i18n.mjs';
import { rawTraceFromFrame, decodeTrace, showFromFrame, showDataUrl, STEPS_CHANNEL } from '../../ui-components/src/step-trace.mjs';
import type { DecodedTrace } from '../../ui-components/src/step-trace.mjs';
import type { ScanModel, TraceWire, ConnState, Focus, Playhead } from './stepMapContract';
import { registerStepMapPanel } from './stepMapPanel';
import { registerStepMapEditor } from './stepMapDecorations';

export interface StepMapHostDeps {
    sendCmd(name: string, args: Record<string, unknown>): Promise<any>;
    isConnected(): boolean;
    projectPath(): string | undefined;
    scriptPath(): string | undefined;
    log(line: string): void;
}

/** Shared view state: the panel writes it, CodeLens/decorations read it (and vice versa for select). */
export interface StepView { sel: string | null; focus: Focus; playhead: Playhead | null; }

/** A step image that arrived on a subscribed `xi.show:<path>` channel (contract §2.6, §4 `show`). */
export interface StepShow { runUid: string; seq: number; path: string; key: string; w: number; h: number; image: string; site: string; }

/** Setting `xinsp2.stepMap.language` (auto | zh-TW | en) → the step map's UI language (D14):
 *  auto follows VS Code's display language, zh-* → zh-TW, anything else → en. */
export function stepMapLang(): Lang {
    return resolveLang(vscode.workspace.getConfiguration('xinsp2.stepMap').get<string>('language', 'auto'), vscode.env.language);
}

export class StepMapHost implements vscode.Disposable {
    static readonly SINK = 'expose';
    static readonly OWNER = 'vscode.stepMap';

    conn: ConnState = 'idle';
    scan: ScanModel | undefined;
    /** A scanned file changed since the last compile (P2a): suppress not-run, dim the map. */
    stale = false;
    private readonly staleTracker = new StaleTracker();
    private readonly diagnostics = new StepMapDiagnostics(vscode);
    /** Latest live trace, raw (what the panel receives) and decoded (for CodeLens). */
    trace: { wire: TraceWire; decoded: DecodedTrace } | undefined;
    view: StepView = { sel: null, focus: {}, playhead: null };
    /** UI language of every step map view (D14); changes fire onDidChangeLang. */
    lang: Lang = stepMapLang();

    private session = StepMapHost.newSession();
    // All expose owners on this connection must use the same session.
    get exposeSession(): string { return this.session; }
    private viewers = new Set<string>();
    private scanTimer: ReturnType<typeof setTimeout> | undefined;
    private readonly subs: vscode.Disposable[] = [];

    private readonly _onScan = new vscode.EventEmitter<ScanModel>();
    private readonly _onTrace = new vscode.EventEmitter<TraceWire>();
    private readonly _onConn = new vscode.EventEmitter<ConnState>();
    private readonly _onReset = new vscode.EventEmitter<string>();
    private readonly _onView = new vscode.EventEmitter<{ view: StepView; from: 'panel' | 'editor' }>();
    private readonly _onSelectRequest = new vscode.EventEmitter<{ tpl: string | null; reveal: boolean; from: 'codelens' | 'cursor' }>();
    private readonly _onRevealRequest = new vscode.EventEmitter<{ file: string; line: number; endLine: number; preserveFocus: boolean }>();
    private readonly _onShow = new vscode.EventEmitter<StepShow>();
    private readonly _onLang = new vscode.EventEmitter<Lang>();
    private readonly _onActivity = new vscode.EventEmitter<'cursor'>();
    /** `xi.show:<path>` channels the backend currently has for us (owner OWNER, this session). */
    private showSubs = new Set<string>();
    private showWanted: string[] = [];
    private showTimer: ReturnType<typeof setTimeout> | undefined;
    /** New scan (after an edit, debounced 300 ms, or a save / project change). */
    readonly onDidScan = this._onScan.event;
    /** New live trace (every one; the panel coalesces to ≤ 10 Hz). */
    readonly onDidTrace = this._onTrace.event;
    readonly onDidChangeConn = this._onConn.event;
    /** Traces dropped (why: recompile, project switch, backend reconnect). */
    readonly onDidReset = this._onReset.event;
    /** sel / focus / playhead changed. */
    readonly onDidChangeView = this._onView.event;
    /** Editor side asks the panel to select a node (CodeLens click, cursor move). */
    readonly onDidRequestSelect = this._onSelectRequest.event;
    /** Panel asks the editor side to reveal + decorate a range (`reveal` message; P2c handles it). */
    readonly onDidRequestReveal = this._onRevealRequest.event;
    /** A subscribed step image arrived (JPEG preview, as a data URL). */
    readonly onDidShow = this._onShow.event;
    /** `xinsp2.stepMap.language` changed: the panel re-renders, CodeLens refreshes
     *  (diagnostics are already re-emitted in the new language when this fires). */
    readonly onDidChangeLang = this._onLang.event;
    /** The user moved the cursor in a scanned file (keyboard / mouse): the panel pauses
     *  "follow NG" for a few seconds (spec §5.3) so a reader is not yanked away. */
    readonly onDidUserActivity = this._onActivity.event;

    constructor(private readonly deps: StepMapHostDeps) {}

    private static newSession() {
        return 'vscode-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    }

    // ---- viewers + the xi.steps subscription --------------------------------
    /** A viewer (panel, CodeLens) wants live traces. Idempotent per id. */
    async acquire(viewer: string): Promise<void> {
        this.viewers.add(viewer);
        await this.subscribe();
    }
    /** Is this viewer (e.g. 'panel') currently holding the subscription? */
    hasViewer(viewer: string): boolean { return this.viewers.has(viewer); }
    /** The viewer is gone; the subscription is released with the last one. */
    release(viewer: string): void {
        if (viewer === 'panel' && this.viewers.has(viewer)) this.setShowChannels([]);
        if (!this.viewers.delete(viewer) || this.viewers.size) return;
        this.trace = undefined;
        if (!this.deps.isConnected()) return;
        this.deps.sendCmd('exchange_instance', { name: StepMapHost.SINK,
            cmd: { command: 'unsubscribe', channels: [STEPS_CHANNEL], owner: StepMapHost.OWNER, session: this.session } })
            .catch(() => { /* backend gone / no expose: nothing to release */ });
    }
    private async subscribe(): Promise<void> {
        if (!this.viewers.size || !this.deps.isConnected() || !this.deps.projectPath()) return;
        try {
            const r = await this.deps.sendCmd('exchange_instance', { name: StepMapHost.SINK,
                cmd: { command: 'subscribe', channels: [STEPS_CHANNEL], owner: StepMapHost.OWNER, session: this.session } });
            if (!this.deps.isConnected()) return;
            this.setConn(r?.ok ? 'live' : 'nosink',
                r?.ok ? undefined : { key: 'host.noSink', args: { sink: StepMapHost.SINK, err: r?.error || 'error' } });
        } catch (e: any) {
            this.setConn('nosink', { key: 'host.subscribeFailed', args: { err: e?.message || e } });
        }
    }
    /** Replace the `xi.show:<path>` image subscriptions (the panel's `subscribe`
     *  message, debounced 120 ms). Sent to expose as subscribe / unsubscribe
     *  diffs under the step map owner + session, so the script copies pixels
     *  only for the images on screen (contract §2.6). */
    setShowChannels(channels: string[]): void {
        this.showWanted = [...new Set(channels.filter(c => typeof c === 'string' && c.startsWith('xi.show:')))];
        clearTimeout(this.showTimer);
        this.showTimer = setTimeout(() => { void this.syncShows(); }, 120);
    }
    private async syncShows(): Promise<void> {
        if (!this.deps.isConnected() || !this.deps.projectPath()) return;
        const want = new Set(this.showWanted);
        const add = [...want].filter(c => !this.showSubs.has(c));
        const drop = [...this.showSubs].filter(c => !want.has(c));
        const send = (command: string, channels: string[]) => channels.length
            ? this.deps.sendCmd('exchange_instance', { name: StepMapHost.SINK,
                cmd: { command, channels, owner: StepMapHost.OWNER, session: this.session } }).catch(() => undefined)
            : Promise.resolve(undefined);
        this.showSubs = want;
        await send('unsubscribe', drop);
        await send('subscribe', add);
    }
    /** Why the subscription failed, as an i18n message (rendered in the current language). */
    private connNote: { key: string; args?: Record<string, unknown> } | undefined;
    get note(): string | undefined { return this.connNote && t(this.lang, this.connNote.key, this.connNote.args); }
    private setConn(c: ConnState, note?: { key: string; args?: Record<string, unknown> }) {
        this.conn = c; this.connNote = note;
        this._onConn.fire(c);
    }

    // ---- scan ----------------------------------------------------------------
    /** Script-folder-relative, '/'-separated (contract §1). */
    rel(file: string): string {
        const dir = this.scriptDir();
        const r = dir ? path.relative(dir, file) : '';
        return !r || r.startsWith('..') || path.isAbsolute(r) ? path.basename(file) : r.split(path.sep).join('/');
    }
    /** Resolve a contract-relative file back to an absolute path. */
    abs(file: string): string {
        const dir = this.scriptDir();
        return dir ? path.resolve(dir, file) : file;
    }
    private scriptDir(): string | undefined {
        const s = this.deps.scriptPath();
        return s ? path.dirname(s) : undefined;
    }
    /** The script + its project #include closure; unsaved editor text wins. */
    sources(): SourceText[] {
        const fs = require('fs') as typeof import('fs');
        const script = this.deps.scriptPath();
        if (!script) return [];
        const proj = this.deps.projectPath();
        const open = new Map(vscode.workspace.textDocuments.map(d => [path.resolve(d.uri.fsPath).toLowerCase(), d]));
        const read = (f: string) => {
            const d = open.get(path.resolve(f).toLowerCase());
            if (d) return d.getText();
            try { return fs.readFileSync(f, 'utf8'); } catch { return undefined; }
        };
        let includeDirs: string[] = [];
        if (proj) {
            try {
                const pj = JSON.parse(fs.readFileSync(path.join(proj, 'project.json'), 'utf8'));
                if (Array.isArray(pj.include_dirs))
                    includeDirs = pj.include_dirs.filter((d: any) => typeof d === 'string').map((d: string) => path.resolve(proj, d));
            } catch { /* no / unreadable project.json */ }
        }
        return collectStepSources([script], { read }, proj || path.dirname(script), includeDirs);
    }
    /** Rescan now (P2a's scanner) and tell every listener. */
    rescan(): ScanModel {
        const raw = this.sources();
        const src = raw.map(s => ({ file: this.rel(s.file), text: s.text }));
        this.scan = scanSources(src, { lang: this.lang }) as unknown as ScanModel;
        this.stale = this.staleTracker.isStale(raw, f => this.isDirty(f));
        this.diagnostics.update(this.scan, f => this.abs(f), this.lang);
        this._onScan.fire(this.scan);
        return this.scan;
    }
    private isDirty(file: string): boolean {
        const k = path.resolve(file).toLowerCase();
        return vscode.workspace.textDocuments.some(d => d.isDirty && path.resolve(d.uri.fsPath).toLowerCase() === k);
    }
    /** Absolute paths of the scanned files (to decide whether an edit matters). */
    isScanned(fsPath: string): boolean {
        return !!this.scan?.files.some(f => path.resolve(this.abs(f)).toLowerCase() === path.resolve(fsPath).toLowerCase())
            || path.resolve(fsPath).toLowerCase() === path.resolve(this.deps.scriptPath() || '').toLowerCase();
    }
    private scheduleScan() {
        clearTimeout(this.scanTimer);
        this.scanTimer = setTimeout(() => this.rescan(), 300);
    }

    // ---- view state (sel / focus / playhead) --------------------------------
    setView(patch: Partial<StepView>, from: 'panel' | 'editor'): void {
        this.view = { ...this.view, ...patch };
        this._onView.fire({ view: this.view, from });
    }
    noteActivity(from: 'cursor'): void { this._onActivity.fire(from); }
    requestSelect(tpl: string | null, reveal: boolean, from: 'codelens' | 'cursor'): void {
        this._onSelectRequest.fire({ tpl, reveal, from });
    }
    /** Panel `reveal` message (contract §4): `file` is script-relative. */
    requestReveal(file: string, line: number, endLine: number, preserveFocus: boolean): void {
        this._onRevealRequest.fire({ file, line, endLine, preserveFocus });
    }

    // ---- events forwarded by extension.ts -----------------------------------
    onProject(folder: string | undefined): void {
        if (!folder && this.conn === 'stale') return;   // disconnect already handled it
        this.reset(folder ? 'project opened' : 'project closed');
        this.staleTracker.forget();
        this.rescan();
        if (folder) this.subscribe();
    }
    onConnection(connected: boolean): void {
        if (connected) {
            this.session = StepMapHost.newSession();
            this.showSubs.clear();              // a new session holds none; re-sent on the next sync
            if (this.showWanted.length) this.setShowChannels(this.showWanted);
            this.setConn('idle');
            this.reset('backend (re)connected');
            return;
        }
        this.setConn('stale');      // keep the last trace, dimmed
    }
    onCompiled(ok: boolean): void {
        if (!ok) return;
        this.staleTracker.markCompiled(this.sources(), f => this.isDirty(f));
        this.reset('script recompiled');
        this.rescan();
    }
    /** Every binary WS frame; non-xi.steps frames are skipped cheaply. */
    onBinary(buf: Uint8Array): void {
        if (!this.viewers.size) return;
        const wire = rawTraceFromFrame(buf, STEPS_CHANNEL) as TraceWire | undefined;
        if (!wire) {
            if (!this.showSubs.size) return;
            const s = showFromFrame(buf);
            const image = s && showDataUrl(s);
            if (s && image) this._onShow.fire({ runUid: s.runUid, seq: s.seq, path: s.path, key: s.key, w: s.w, h: s.h, image, site: s.site });
            return;
        }
        this.trace = { wire, decoded: decodeTrace(wire) };
        this._onTrace.fire(wire);
    }
    private reset(why: string) {
        this.trace = undefined;
        this.view = { ...this.view, playhead: null };
        this._onReset.fire(why);
    }

    /** Wire the editor events (edit → debounced rescan, save → rescan). */
    start(context: vscode.ExtensionContext): void {
        this.subs.push(
            vscode.workspace.onDidChangeTextDocument((e) => { if (this.isScanned(e.document.uri.fsPath)) this.scheduleScan(); }),
            vscode.workspace.onDidSaveTextDocument((d) => { if (this.isScanned(d.uri.fsPath)) this.rescan(); }),
            vscode.workspace.onDidChangeConfiguration((e) => {
                if (e.affectsConfiguration('xinsp2.stepMap.language')) this.setLang(stepMapLang());
            }),
        );
        registerStepMapPanel(this, context);
        registerStepMapEditor(this, context);
    }

    /** Switch the UI language live (D14): Problems warnings are re-emitted, then
     *  onDidChangeLang tells the panel (re-render) and the editor (CodeLens refresh). */
    setLang(lang: Lang): void {
        if (lang === this.lang) return;
        this.lang = lang;
        this.diagnostics.update(this.scan, f => this.abs(f), lang);
        this._onLang.fire(lang);
    }

    dispose(): void {
        clearTimeout(this.scanTimer);
        clearTimeout(this.showTimer);
        this.diagnostics.dispose();
        for (const d of this.subs) d.dispose();
        for (const e of [this._onScan, this._onTrace, this._onConn, this._onReset, this._onView, this._onSelectRequest, this._onRevealRequest, this._onShow, this._onLang, this._onActivity]) e.dispose();
    }
}

/** Called once from activate(). */
export function createStepMapHost(context: vscode.ExtensionContext, deps: StepMapHostDeps): StepMapHost {
    const host = new StepMapHost(deps);
    context.subscriptions.push(host);
    host.start(context);
    return host;
}
