// The instance settings + history page: one webview per instance. This side talks to
// the backend and posts plain state; media/instance-config/panel.mjs draws it. The
// pure parts (layers, rows, diff) are in instanceConfig.ts.
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as vscode from 'vscode';
import { isUnknownCommand, type ProjectWarning } from './coreState';
import { buildDef, diffDefs, historyRows, parseLayers, rollbackDetail, rollbackDone,
         type Change, type HistoryRow, type JsonObject, type Layer, type Layers } from './instanceConfig';

type Rsp = { ok: boolean; data?: any; error?: string };

export interface PanelDeps {
    sendCmd(name: string, args?: Record<string, unknown>): Promise<any>;
    isConnected(): boolean;
    isReadOnly(): boolean;
    pluginOf(instance: string): string | undefined;
    isScriptInstance(instance: string): boolean;
    badgeOf(instance: string): string;
    warningsOf(instance: string): ProjectWarning[];
    settleWarnings(instance: string): void;
}

/** What the webview draws. */
export interface PanelState {
    name: string;
    plugin: string;
    badge: string;
    connected: boolean;
    readOnly: boolean;
    warnings: ProjectWarning[];
    error: string;                // the def could not be read
    layers: Layers;
    script: boolean;              // script-declared: no instance.json of its own
    machineLayer: boolean;        // the machine layer exists for this instance
    machineNote: string;          // why it does not
    history: { state: 'ok' | 'unsupported' | 'readonly' | 'error'; error: string; rows: HistoryRow[]; more: boolean };
}

const EMPTY: Layers = { project: {}, machine: null, effective: {} };

export class InstanceConfigPanels implements vscode.Disposable {
    private readonly open_ = new Map<string, InstanceConfigPanel>();
    constructor(private readonly context: vscode.ExtensionContext, private readonly deps: PanelDeps) {}

    open(name: string): void {
        const p = this.open_.get(name);
        if (p) { p.panel.reveal(); return; }
        const made = new InstanceConfigPanel(this.context, this.deps, name);
        this.open_.set(name, made);
        made.panel.onDidDispose(() => this.open_.delete(name));
    }
    onConfigChanged(name: string): void { void this.open_.get(name)?.reload(); }
    refreshAll(): void { for (const p of this.open_.values()) void p.reload(); }
    /** State badge / warnings only; no backend reads. */
    refreshHeader(name?: string): void {
        for (const [n, p] of this.open_) if (!name || n === name) p.post();
    }
    dispose(): void { for (const p of [...this.open_.values()]) p.panel.dispose(); }
}

class InstanceConfigPanel {
    readonly panel: vscode.WebviewPanel;
    private layers: Layers = EMPTY;
    private layered = true;
    private error = '';
    private limit = 50;
    private history: PanelState['history'] = { state: 'ok', error: '', rows: [], more: false };
    private loaded = false;
    private historyDef = true;    // false: no get_history_def (older backend)
    private seq = 0;
    private busy = false;

    constructor(context: vscode.ExtensionContext, private readonly deps: PanelDeps, private readonly name: string) {
        const root = vscode.Uri.joinPath(context.extensionUri);
        this.panel = vscode.window.createWebviewPanel('xinsp2.instanceConfig', `${name}: Settings`,
            vscode.ViewColumn.Active, {
                enableScripts: true, retainContextWhenHidden: true,   // keeps unsaved edits
                localResourceRoots: [vscode.Uri.joinPath(root, 'out'), vscode.Uri.joinPath(root, 'media')],
            });
        const web = this.panel.webview;
        web.onDidReceiveMessage((m) => void this.onMessage(m));
        web.html = renderInstanceConfigHtml({
            cspSource: web.cspSource,
            nonce: crypto.randomBytes(16).toString('hex'),
            cssUri: String(web.asWebviewUri(vscode.Uri.joinPath(root, 'media', 'instance-config', 'panel.css'))),
            jsUri: String(web.asWebviewUri(vscode.Uri.joinPath(root, 'out', 'instance-config', 'panel.js'))),
        });
    }

    private async cmd(name: string, args?: Record<string, unknown>): Promise<Rsp> {
        if (!this.deps.isConnected()) return { ok: false, error: 'The backend is not connected.' };
        try { return await this.deps.sendCmd(name, args); }
        catch (e: any) { return { ok: false, error: e?.message ?? String(e) }; }
    }

    private async onMessage(m: any): Promise<void> {
        if (m?.type === 'ready' || m?.type === 'reload') return void this.reload();
        if (m?.type === 'more') { this.limit *= 4; return void this.reload(); }
        if (m?.type === 'takeControl') return void vscode.commands.executeCommand('xinsp2.takeControl');
        if (m?.type === 'diff') return this.diff(m.gen);
        // Writes: one at a time (a second click must not send the command twice).
        const write = { save: () => this.save(m.layer, m.changes), keep: () => this.save('machine', []),
                        clear: () => this.clear(m.keys), persist: () => this.persist(), rollback: () => this.rollback(m.gen) }[m?.type as string];
        if (!write || this.busy || this.deps.isReadOnly()) return;
        this.busy = true;
        try { await write(); } finally {
            this.busy = false;
            void this.panel.webview.postMessage({ type: 'idle' });
        }
    }

    async reload(): Promise<void> {
        const seq = ++this.seq;
        if (!this.deps.isConnected()) { this.post(); return; }
        const readOnly = this.deps.isReadOnly();
        const [def, hist] = await Promise.all([
            this.cmd('get_instance_def', { name: this.name, layers: true }),
            // Control seat only: an observer does not ask.
            readOnly ? undefined : this.cmd('history', { instance: this.name, limit: this.limit }),
        ]);
        if (seq !== this.seq) return;
        this.error = def.ok ? '' : def.error || 'The settings could not be read.';
        const parsed = parseLayers(def.ok ? def.data : {});
        this.layers = parsed.layers;
        this.layered = parsed.supported || !def.ok;
        const none = { error: '', rows: [], more: false };
        this.history = !hist ? { ...none, state: 'readonly' }
            : isUnknownCommand(hist) ? { ...none, state: 'unsupported' }
            : !hist.ok ? { ...none, state: 'error', error: hist.error || 'unknown error' }
            : {
                ...none, state: 'ok', rows: historyRows(hist.data, this.deps.pluginOf(this.name) ?? ''),
                more: (hist.data?.entries?.length ?? 0) >= this.limit,
            };
        this.loaded = true;
        this.post();
    }

    post(): void {
        if (!this.loaded && this.deps.isConnected()) return;   // the first reload is still running
        const script = this.deps.isScriptInstance(this.name);
        const state: PanelState = {
            name: this.name,
            plugin: this.deps.pluginOf(this.name) ?? '',
            badge: this.deps.badgeOf(this.name),
            connected: this.deps.isConnected(),
            readOnly: this.deps.isReadOnly(),
            warnings: this.deps.warningsOf(this.name),
            error: this.error,
            layers: this.layers,
            script,
            machineLayer: this.layered && !script,
            machineNote: !this.layered ? 'This backend has no machine overrides.'
                : script ? 'Machine overrides apply to plugin instances only.' : '',
            history: this.history,
        };
        void this.panel.webview.postMessage({ type: 'state', state });
    }

    private notice(ok: boolean, text: string, saved = false): void {
        void this.panel.webview.postMessage({ type: 'notice', ok, text, saved });
    }

    private async save(layer: Layer, changes: Change[]): Promise<void> {
        let def = buildDef('machine', {}, changes);
        if (layer === 'project') {
            // The project layer is written whole: start from what it holds now.
            const now = await this.cmd('get_instance_def', { name: this.name, layers: true });
            if (!now.ok) return this.notice(false, `Not saved: ${now.error}`);
            def = buildDef('project', parseLayers(now.data).layers.project, changes);
        }
        const r = await this.cmd('set_instance_def', { name: this.name, def, ...(this.layered ? { layer } : {}) });
        if (!r.ok) this.notice(false, `Not saved: ${r.error}`);
        else {
            this.deps.settleWarnings(this.name);   // any def write re-confirms the override base
            if (layer === 'machine') this.notice(true, 'Saved for this machine.', true);
            else if (this.deps.isScriptInstance(this.name))
                this.notice(true, 'Applied. "Save Project" keeps the settings of a script instance.', true);
            else {
                const disk = await this.cmd('save_instance_config', { name: this.name });
                this.notice(disk.ok, disk.ok ? 'Saved to the project.' : `Applied, but not written to disk: ${disk.error}`, true);
            }
        }
        await this.reload();
    }

    /** Keep what is live now (after a rollback or a change from the plugin's own UI). */
    private async persist(): Promise<void> {
        const r = await this.cmd('save_instance_config', { name: this.name });
        this.notice(r.ok, r.ok ? 'Written to disk.' : `Not written to disk: ${r.error}`);
        await this.reload();
    }

    private async clear(keys?: string[]): Promise<void> {
        const what = keys ? `the machine override of "${keys.join(', ')}"` : 'all machine overrides of this instance';
        const pick = await vscode.window.showWarningMessage(`Clear ${what}?`,
            { modal: true, detail: 'The project value applies again.' }, 'Clear Override');
        if (!pick) return;
        const r = await this.cmd('clear_override', { instance: this.name, ...(keys ? { keys } : {}) });
        if (r.ok) this.deps.settleWarnings(this.name);
        this.notice(r.ok, r.ok ? 'Override cleared.' : `Not cleared: ${r.error}`);
        await this.reload();
    }

    private async rollback(gen: number): Promise<void> {
        const row = this.history.rows.find((h) => h.gen === gen);
        if (!row || row.blocked) return;
        const pick = await vscode.window.showWarningMessage(`Roll back "${this.name}" to generation ${gen}?`, {
            modal: true,
            // The button is in the opened entry, so its diff has already asked the backend.
            detail: rollbackDetail(!!this.layers.machine, this.historyDef),
        }, 'Roll Back');
        if (!pick) return;
        const r = await this.cmd('rollback', { instance: this.name, to_gen: gen });
        this.notice(r.ok, r.ok ? rollbackDone(gen, r.data?.layer) : `Rollback failed: ${r.error}`);
        await this.reload();
    }

    private async diff(gen: number): Promise<void> {
        const row = this.history.rows.find((h) => h.gen === gen);
        const r = row?.hash ? await this.cmd('get_history_def', { instance: this.name, gen }) : undefined;
        if (r) this.historyDef = !isUnknownCommand(r);
        const then = r?.ok ? r.data?.def : row && !this.historyDef ? await this.legacyDef(row) : undefined;
        void this.panel.webview.postMessage(then
            ? { type: 'diff', gen, rows: diffDefs(then, this.layers.effective) }
            : { type: 'diff', gen, error: r && this.historyDef ? `The stored settings could not be read: ${r.error}`
                : 'The stored settings of this generation are not readable from here.' });
    }

    /** A backend without get_history_def: the def comes from the history store when the
     *  machine directory is reachable from here (verified by its hash), else from the
     *  config records of the audit journal. */
    private async legacyDef(row: HistoryRow): Promise<JsonObject | undefined> {
        if (row.hash && /^[0-9a-f]{64}$/.test(row.hash)) {
            const dir = (await this.cmd('machine_info')).data?.machine_dir;
            if (typeof dir === 'string' && dir) {
                try {
                    const blob = await fs.readFile(path.join(dir, 'history', 'defs', `${row.hash}.json`));
                    if (crypto.createHash('sha256').update(blob).digest('hex') === row.hash) return JSON.parse(blob.toString('utf8'));
                } catch { /* a remote machine: use the journal */ }
            }
        }
        const audit = await this.cmd('audit_tail', { n: 2000 });
        const rec = (audit.data?.records ?? []).find((x: any) => x?.type === 'config' && x.target === this.name
            && x.def_gen === row.gen && x.ok !== false && x.truncated === false && x.new);
        return rec?.new;
    }
}

export function renderInstanceConfigHtml(o: { cspSource: string; nonce: string; cssUri: string; jsUri: string }): string {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${o.cspSource}; script-src 'nonce-${o.nonce}'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Instance settings</title>
<link rel="stylesheet" href="${o.cssUri}"></head>
<body><main id="app"></main><div id="live" role="status"></div><script nonce="${o.nonce}" src="${o.jsUri}"></script></body></html>`;
}
