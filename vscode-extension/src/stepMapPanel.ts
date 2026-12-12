// stepMapPanel.ts — the step map webview panel (P2b; route + replay P3).
// Starts from docs/roadmap/step-map-ui/template.html minus the code pane: the
// webview is media/step-map/panel.mjs + panel.css (bundled to
// out/step-map/panel.js by esbuild.mjs). It talks to the rest of the extension
// ONLY through StepMapHost (D8). Messages: HostToPanel / PanelToHost in
// ./stepMapContract.ts (contract §4). Command `xinsp2.openStepMap`, view type
// `xinsp2.stepMap` (+ a serializer, so the panel survives a window reload).
//
// What this file adds on the host side:
//   - the layout sidecar (stepMapLayout.ts): read on init / script change,
//     written on `saveLayout`, external changes forwarded as `layout`.
// What it forwards to the host (StepMapHost):
//   - `scan.stale` / `init.stale` = host.stale (P2a's StaleTracker: a scanned
//     file changed since the last compile; false until one compile is seen).
//   - `reveal` → host.requestReveal (P2c's editor side reveals + bars it).
//   - `subscribe` → host.setShowChannels (expose `xi.show:<path>`), and the
//     images that arrive → `show` messages.
//   - `openInstance` (D9 overview node) → xinsp2.openInstanceUI.
//   - follow NG (spec §5.3): `init.followNg` = setting `xinsp2.stepMap.followNg`,
//     `followNg` on every change of it; the panel's toggle posts `followNg` and
//     this writes the setting (workspace when a folder is open, else user).
//     Keyboard / mouse cursor moves in a scanned file → `activity` (pauses it).
//   - the UI language (D14): `init.lang`, then `lang` on every change of
//     `xinsp2.stepMap.language` (the tab title follows); the webview answers
//     `lang` with what it rendered (E2E checks it).
//
// Owner: P2b.

import * as crypto from 'crypto';
import type * as VS from 'vscode';
import type { StepMapHost } from './stepMapHost';
import type { HostToPanel, PanelToHost, ScanModel } from './stepMapContract';
import { LayoutStore } from './stepMapLayout';
import { renderStepMapHtml } from '../media/step-map/shell.mjs';
import { t } from '../../ui-components/src/step-i18n.mjs';

export { renderStepMapHtml };

export const STEP_MAP_VIEW_TYPE = 'xinsp2.stepMap';
const vs = () => require('vscode') as typeof VS;
/** Setting `xinsp2.stepMap.followNg` (default on). */
export const followNgSetting = (): boolean => vs().workspace.getConfiguration('xinsp2.stepMap').get<boolean>('followNg', true) !== false;

class StepMapPanel {
    static current: StepMapPanel | undefined;
    private readonly subs: VS.Disposable[] = [];
    private readonly store: LayoutStore;
    private ready = false;
    /** for the test hook */
    readonly log: { out: string[]; in: string[]; subscribe: string[]; lang?: string; probe?: Record<string, string> } = { out: [], in: [], subscribe: [] };

    static show(host: StepMapHost, context: VS.ExtensionContext): StepMapPanel {
        const vscode = vs();
        if (StepMapPanel.current) {
            StepMapPanel.current.panel.reveal(StepMapPanel.current.panel.viewColumn ?? vscode.ViewColumn.Beside, true);
            return StepMapPanel.current;
        }
        const panel = vscode.window.createWebviewPanel(STEP_MAP_VIEW_TYPE, t(host.lang, 'panel.title'),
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
        panel.title = t(host.lang, 'panel.title');
        const w = panel.webview;
        w.html = renderStepMapHtml({
            lang: host.lang,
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
            host.onDidReset((why) => this.post({ type: 'reset', why })),
            host.onDidRequestSelect((r) => this.post({ type: 'select', tpl: r.tpl, reveal: r.reveal, from: r.from })),
            host.onDidShow((s) => this.post({ type: 'show', ...s })),
            host.onDidChangeLang((lang) => {
                this.panel.title = t(lang, 'panel.title');
                this.post({ type: 'lang', lang });
                if (host.note) this.post({ type: 'conn', conn: host.conn, note: host.note });
            }),
            host.onDidUserActivity((from) => this.post({ type: 'activity', from })),
            vscode.workspace.onDidChangeConfiguration((e) => {
                if (e.affectsConfiguration('xinsp2.stepMap.followNg')) this.post({ type: 'followNg', on: followNgSetting() });
            }),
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
        const script = this.scriptOf(scan);
        const rebound = this.store.bind(script);
        this.post({ type: 'scan', file: scan.file, scan, stale: this.host.stale });
        if (rebound) this.post({ type: 'layout', layout: this.store.read() ?? { v: 1, nodes: {}, notes: [] } });
    }

    private sendInit(file: string): void {
        this.ready = true;
        const scan = this.host.scan ?? this.host.rescan();
        this.store.bind(this.scriptOf(scan));
        const layout = this.store.read();
        this.post({ type: 'init', file: scan.file || file, scan, trace: this.host.trace?.wire, layout, conn: this.host.conn,
            stale: this.host.stale, sel: this.host.view.sel, lang: this.host.lang, followNg: followNgSetting() });
        if (this.host.note) this.post({ type: 'conn', conn: this.host.conn, note: this.host.note });
    }

    private async onMessage(m: PanelToHost): Promise<void> {
        if (!m || typeof m !== 'object') return;
        this.log.in.push(m.type);
        if (this.log.in.length > 200) this.log.in.splice(0, 100);
        switch (m.type) {
            case 'ready': this.sendInit(m.file); break;
            case 'reveal': this.host.requestReveal(m.file, m.line, m.endLine, m.preserveFocus); break;
            case 'saveLayout':
                try { this.store.write(m.text); }
                catch (e: any) { vs().window.showWarningMessage(t(this.host.lang, 'host.layoutWriteFailed', { err: e?.message || e })); }
                break;
            case 'subscribe':
                this.log.subscribe = m.channels.slice();
                this.host.setShowChannels(m.channels);
                break;
            case 'openInstance':
                if (typeof m.instance === 'string' && m.instance)
                    await vs().commands.executeCommand('xinsp2.openInstanceUI', m.instance);
                break;
            case 'focus': this.host.setView({ focus: m.focus }, 'panel'); break;
            case 'select': this.host.setView({ sel: m.tpl }, 'panel'); break;
            case 'playhead': this.host.setView({ playhead: m.playhead }, 'panel'); break;
            case 'openRecorded': case 'rerun':
                vs().window.showInformationMessage(t(this.host.lang, 'host.recordedLater'));
                break;
            case 'lang': this.log.lang = m.lang; this.log.probe = m.probe; break;
            case 'followNg': {
                if (typeof m.on !== 'boolean' || m.on === followNgSetting()) break;
                const vscode = vs();
                const target = vscode.workspace.workspaceFolders?.length ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global;
                await vscode.workspace.getConfiguration('xinsp2.stepMap').update('followNg', m.on, target);
                break;
            }
        }
    }

    inject(m: PanelToHost): Promise<void> { return this.onMessage(m); }

    testState() {
        return { open: true, ready: this.ready, stale: this.host.stale, out: this.log.out.slice(), in: this.log.in.slice(),
            subscribe: this.log.subscribe.slice(), layoutFile: this.store.boundTo, shows: this.log.out.filter((x) => x === 'show').length,
            lang: this.host.lang, panelLang: this.log.lang, probe: this.log.probe, title: this.panel.title,
            followNg: followNgSetting() };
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
        // `{type: '__toPanel', msg}` instead posts `msg` to the webview (its
        // `__test` message calls window.__stepMap[fn](...args): replay, zoom).
        vscode.commands.registerCommand('xinsp2.stepMap.__test', async (inject?: PanelToHost | { type: '__toPanel'; msg: unknown }) => {
            const p = StepMapPanel.current;
            if (!p) return { open: false };
            if (inject && inject.type === '__toPanel') p.panel.webview.postMessage((inject as { msg: unknown }).msg);
            else if (inject) await p.inject(inject as PanelToHost);
            return p.testState();
        }),
        { dispose: () => StepMapPanel.current?.panel.dispose() },
    );
}
