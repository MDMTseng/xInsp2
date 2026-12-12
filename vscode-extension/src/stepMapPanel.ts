// stepMapPanel.ts — the step map webview panel (P2b; route + replay P3).
// Starts from docs/roadmap/step-map-ui/template.html minus the code pane: the
// webview is media/step-map/panel.mjs + panel.css (bundled to
// out/step-map/panel.js by esbuild.mjs). It talks to the rest of the extension
// ONLY through StepMapHost (D8). Messages: HostToPanel / PanelToHost in
// ./stepMapContract.ts (contract §4). Command `xinsp2.openStepMap`, view type
// `xinsp2.stepMap` (+ a serializer, so the panel survives a window reload).
//
// What this file adds on the host side:
//   - `scan.stale` (contract §4): a scanned file changed since the last
//     compile. Baseline = the source texts at the first scan after a
//     `script recompiled` reset; unknown (false) until one compile is seen.
//   - the layout sidecar (stepMapLayout.ts): read on init / script change,
//     written on `saveLayout`, external changes forwarded as `layout`.
//   - `reveal`: opens the file beside the panel and reveals the range without
//     taking focus (the selection decoration is P2c's, from host.view.sel).
//
// Owner: P2b.

import * as path from 'path';
import * as crypto from 'crypto';
import type * as VS from 'vscode';
import type { StepMapHost } from './stepMapHost';
import type { HostToPanel, PanelToHost, ScanModel } from './stepMapContract';
import { LayoutStore } from './stepMapLayout';
import { renderStepMapHtml } from '../media/step-map/shell.mjs';

export { renderStepMapHtml };

export const STEP_MAP_VIEW_TYPE = 'xinsp2.stepMap';
const vs = () => require('vscode') as typeof VS;

const hashSources = (host: StepMapHost) => {
    const h = crypto.createHash('sha1');
    for (const s of host.sources()) h.update(s.file).update('\0').update(s.text).update('\0');
    return h.digest('hex');
};

class StepMapPanel {
    static current: StepMapPanel | undefined;
    private readonly subs: VS.Disposable[] = [];
    private readonly store: LayoutStore;
    private stale = false;
    private baseline: string | undefined;
    private compiledPending = false;
    private ready = false;
    /** for the test hook */
    readonly log: { out: string[]; in: string[]; subscribe: string[] } = { out: [], in: [], subscribe: [] };

    static show(host: StepMapHost, context: VS.ExtensionContext): StepMapPanel {
        const vscode = vs();
        if (StepMapPanel.current) {
            StepMapPanel.current.panel.reveal(StepMapPanel.current.panel.viewColumn ?? vscode.ViewColumn.Beside, true);
            return StepMapPanel.current;
        }
        const panel = vscode.window.createWebviewPanel(STEP_MAP_VIEW_TYPE, 'Step Map',
            { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
            { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: StepMapPanel.roots(context) });
        return new StepMapPanel(panel, host, context);
    }

    static revive(panel: VS.WebviewPanel, host: StepMapHost, context: VS.ExtensionContext): void {
        StepMapPanel.current?.panel.dispose();
        panel.webview.options = { enableScripts: true, localResourceRoots: StepMapPanel.roots(context) };
        new StepMapPanel(panel, host, context);
    }

    private static roots(context: VS.ExtensionContext) {
        const vscode = vs();
        return [vscode.Uri.joinPath(context.extensionUri, 'media', 'step-map'), vscode.Uri.joinPath(context.extensionUri, 'out', 'step-map')];
    }

    private constructor(readonly panel: VS.WebviewPanel, private readonly host: StepMapHost, context: VS.ExtensionContext) {
        const vscode = vs();
        StepMapPanel.current = this;
        const w = panel.webview;
        w.html = renderStepMapHtml({
            cspSource: w.cspSource,
            nonce: crypto.randomBytes(16).toString('base64').replace(/[^A-Za-z0-9]/g, ''),
            cssUri: w.asWebviewUri(vscode.Uri.joinPath(context.extensionUri, 'media', 'step-map', 'panel.css')).toString(),
            jsUri: w.asWebviewUri(vscode.Uri.joinPath(context.extensionUri, 'out', 'step-map', 'panel.js')).toString(),
        });
        this.store = new LayoutStore((layout) => this.post({ type: 'layout', layout: layout ?? { v: 1, nodes: {}, notes: [] } }));
        this.subs.push(
            w.onDidReceiveMessage((m: PanelToHost) => this.onMessage(m)),
            host.onDidScan((scan) => this.onScan(scan)),
            host.onDidTrace((trace) => this.post({ type: 'trace', trace, origin: 'live' })),
            host.onDidChangeConn((conn) => this.post({ type: 'conn', conn, note: host.note })),
            host.onDidReset((why) => {
                if (why === 'script recompiled') this.compiledPending = true;
                if (why.startsWith('project')) { this.baseline = undefined; this.stale = false; }
                this.post({ type: 'reset', why });
            }),
            host.onDidRequestSelect((r) => this.post({ type: 'select', tpl: r.tpl, reveal: r.reveal, from: r.from })),
            panel.onDidDispose(() => this.dispose()),
        );
        host.acquire('panel').catch(() => { /* conn message reports it */ });
    }

    private post(m: HostToPanel): void {
        this.log.out.push(m.type);
        if (this.log.out.length > 200) this.log.out.splice(0, 100);
        if (!this.ready && m.type !== 'init') return;     // everything before `ready` is in `init`
        this.panel.webview.postMessage(m);
    }

    private scriptOf(scan: ScanModel | undefined): string | undefined {
        return scan && scan.file ? this.host.abs(scan.file) : undefined;
    }

    private onScan(scan: ScanModel): void {
        if (this.compiledPending) { this.compiledPending = false; this.baseline = hashSources(this.host); this.stale = false; }
        else if (this.baseline) this.stale = hashSources(this.host) !== this.baseline;
        const script = this.scriptOf(scan);
        const rebound = this.store.bind(script);
        this.post({ type: 'scan', file: scan.file, scan, stale: this.stale });
        if (rebound) this.post({ type: 'layout', layout: this.store.read() ?? { v: 1, nodes: {}, notes: [] } });
    }

    private sendInit(file: string): void {
        this.ready = true;
        const scan = this.host.scan ?? this.host.rescan();
        this.store.bind(this.scriptOf(scan));
        const layout = this.store.read();
        this.post({ type: 'init', file: scan.file || file, scan, trace: this.host.trace?.wire, layout, conn: this.host.conn });
        if (this.stale) this.post({ type: 'scan', file: scan.file, scan, stale: true });
        if (this.host.note) this.post({ type: 'conn', conn: this.host.conn, note: this.host.note });
        if (this.host.view.sel) this.post({ type: 'select', tpl: this.host.view.sel, reveal: true, from: 'cursor' });
    }

    private async onMessage(m: PanelToHost): Promise<void> {
        if (!m || typeof m !== 'object') return;
        this.log.in.push(m.type);
        if (this.log.in.length > 200) this.log.in.splice(0, 100);
        switch (m.type) {
            case 'ready': this.sendInit(m.file); break;
            case 'reveal': await this.reveal(m.file, m.line, m.endLine, m.preserveFocus); break;
            case 'saveLayout':
                try { this.store.write(m.text); }
                catch (e: any) { vs().window.showWarningMessage(`Step map: could not write the layout file: ${e?.message || e}`); }
                break;
            case 'subscribe':
                // xi.show image channels: the transport lands with P1 (contract §2.6);
                // until then the request is recorded and not forwarded.
                this.log.subscribe = m.channels.slice();
                break;
            case 'focus': this.host.setView({ focus: m.focus }, 'panel'); break;
            case 'select': this.host.setView({ sel: m.tpl }, 'panel'); break;
            case 'playhead': this.host.setView({ playhead: m.playhead }, 'panel'); break;
            case 'openRecorded': case 'rerun':
                vs().window.showInformationMessage('Step map: recorded runs and re-run come with the product path (P3).');
                break;
        }
    }

    private async reveal(file: string, line: number, endLine: number, preserveFocus: boolean): Promise<void> {
        const vscode = vs();
        const abs = this.host.abs(file);
        try {
            const doc = await vscode.workspace.openTextDocument(abs);
            const open = vscode.window.visibleTextEditors.find((e) => path.resolve(e.document.uri.fsPath).toLowerCase() === path.resolve(abs).toLowerCase());
            const col = open?.viewColumn ?? (this.panel.viewColumn === vscode.ViewColumn.One ? vscode.ViewColumn.Two : vscode.ViewColumn.One);
            const l0 = Math.max(0, line - 1), l1 = Math.max(l0, endLine - 1);
            const range = new vscode.Range(l0, 0, l1, doc.lineAt(Math.min(l1, doc.lineCount - 1)).text.length);
            const ed = await vscode.window.showTextDocument(doc, {
                viewColumn: col, preserveFocus, preview: false,
                ...(preserveFocus ? {} : { selection: new vscode.Range(l0, 0, l0, 0) }),
            });
            ed.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        } catch (e: any) {
            vscode.window.showWarningMessage(`Step map: cannot open ${file}: ${e?.message || e}`);
        }
    }

    inject(m: PanelToHost): Promise<void> { return this.onMessage(m); }

    testState() {
        return { open: true, ready: this.ready, stale: this.stale, out: this.log.out.slice(), in: this.log.in.slice(),
            subscribe: this.log.subscribe.slice(), layoutFile: this.store.boundTo };
    }

    dispose(): void {
        if (StepMapPanel.current === this) StepMapPanel.current = undefined;
        this.host.setView({ playhead: null }, 'panel');
        this.host.release('panel');
        this.store.dispose();
        while (this.subs.length) this.subs.pop()?.dispose();
    }
}

export function registerStepMapPanel(host: StepMapHost, context: VS.ExtensionContext): void {
    const vscode = vs();
    context.subscriptions.push(
        vscode.commands.registerCommand('xinsp2.openStepMap', () => { StepMapPanel.show(host, context); }),
        vscode.window.registerWebviewPanelSerializer(STEP_MAP_VIEW_TYPE, {
            async deserializeWebviewPanel(panel: VS.WebviewPanel) { StepMapPanel.revive(panel, host, context); },
        }),
        // E2E hook (not in package.json): what the panel host sent and received.
        // With a PanelToHost message, the E2E plays the webview's part (the webview
        // itself cannot be driven from the extension host).
        vscode.commands.registerCommand('xinsp2.stepMap.__test', async (inject?: PanelToHost) => {
            const p = StepMapPanel.current;
            if (!p) return { open: false };
            if (inject) await p.inject(inject);
            return p.testState();
        }),
        { dispose: () => StepMapPanel.current?.panel.dispose() },
    );
}
