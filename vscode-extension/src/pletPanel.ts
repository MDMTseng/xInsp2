// The page of an instance whose plugin has no HTML of its own but declares pluginlets:
// the plets of the packages or the bundled ones. media/plet-panel/panel.mjs draws it;
// docs/reference/plet-host.md is the contract. The artifacts come through the backend, which
// may be on another machine, and are kept in this extension's storage by their hash.
import * as crypto from 'crypto';
import { promises as fs } from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { backendPletSource, type PackageRow } from '../../ui-components/src/plet-source.mjs';

const KEEP_MS = 30 * 24 * 3600 * 1000;   // an artifact that no page used for this long is deleted

export interface PletPanelOptions {
    instance: string;
    plugin: string;
    sendCmd(name: string, args?: Record<string, unknown>): Promise<any>;
    log(line: string): void;
}

const CALLS: Record<string, (name: string, arg: unknown) => [string, Record<string, unknown>]> = {
    getInstanceDef: (name) => ['get_instance_def', { name }],
    setInstanceDef: (name, def) => ['set_instance_def', { name, def }],
    exchangeInstance: (name, cmd) => ['exchange_instance', { name, cmd }],
};

export interface PletPanel {
    panel: vscode.WebviewPanel;
    /** Draw it, or draw it again when list_plugins' `data` and `packages` lead to other plets. */
    update(plugins: { name: string; pluginlets?: string[] }[], packages: PackageRow[]): Promise<void>;
}

// The file of an artifact: `<dir>/<sha256>.mjs`, read from the backend once.
const loading = new Map<string, Promise<string>>();
function cachedFile(dir: string, sha256: string, read: () => Promise<Blob>): Promise<string> {
    let file = loading.get(sha256);   // two packages may have the same one
    if (!file) loading.set(sha256, file = loadFile(dir, sha256, read).finally(() => loading.delete(sha256)));
    return file;
}
async function loadFile(dir: string, sha256: string, read: () => Promise<Blob>): Promise<string> {
    if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error('the backend gave no sha256');
    const file = path.join(dir, `${sha256}.mjs`);
    const now = new Date();
    try { await fs.utimes(file, now, now); return file; } catch { /* not there yet */ }
    const data = Buffer.from(await (await read()).arrayBuffer());
    if (crypto.createHash('sha256').update(data).digest('hex') !== sha256) throw new Error('its content does not have the sha256 the backend gave');
    await fs.mkdir(dir, { recursive: true });
    for (const name of await fs.readdir(dir)) {
        const old = path.join(dir, name);
        try { if (+now - (await fs.stat(old)).mtimeMs > KEEP_MS) await fs.unlink(old); } catch { /* another window was first */ }
    }
    const tmp = `${file}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    try {
        await fs.writeFile(tmp, data);
        await fs.rename(tmp, file);
    } catch (e) {
        await fs.rm(tmp, { force: true });
        await fs.access(file).catch(() => { throw e; });   // there: another window wrote it
    }
    return file;
}

export function openPletPanel(context: vscode.ExtensionContext, o: PletPanelOptions): PletPanel {
    const media = vscode.Uri.joinPath(context.extensionUri, 'media');
    // globalStorageUri has another scheme, which localResourceRoots does not match to a file.
    const cache = vscode.Uri.file(path.join(context.globalStorageUri.fsPath, 'plets'));
    const panel = vscode.window.createWebviewPanel('xinsp2.pletUI', `${o.instance} (${o.plugin})`, vscode.ViewColumn.Two, {
        enableScripts: true, retainContextWhenHidden: true,
        localResourceRoots: [media, cache],
    });
    const web = panel.webview;
    const uri = (...parts: string[]) => String(web.asWebviewUri(vscode.Uri.joinPath(media, ...parts)));
    const post = (m: unknown) => { void web.postMessage(m); };
    const client = {
        async cmd(name: string, args?: Record<string, unknown>) {
            const rsp = await o.sendCmd(name, args);
            if (!rsp.ok) throw new Error(rsp.error || `${name} failed`);
            return rsp.data;
        },
    };
    let ready = false, open = '', latest = 0;
    const update: PletPanel['update'] = async (plugins, packages) => {
        const call = ++latest;
        const pluginlets = plugins.find((p) => p.name === o.plugin)?.pluginlets ?? [];
        const source = backendPletSource(client, packages, async (sha256, read) =>
            String(web.asWebviewUri(vscode.Uri.file(await cachedFile(cache.fsPath, sha256, read)))));
        const plets = await Promise.all((await source.list()).filter((p) => pluginlets.includes(p.name)).map(async (p) => {
            if (p.error) return p;
            try { return { ...p, url: await source.url(p) }; }
            catch (e: any) { return { ...p, error: e?.message ?? String(e) }; }
        }));
        const next = JSON.stringify({ type: 'open', instance: o.instance, plugin: o.plugin, pluginlets, plets });
        if (call !== latest || next === open) return;
        open = next;
        if (ready) post(JSON.parse(open));
    };
    web.onDidReceiveMessage(async (m: any) => {
        if (m?.type === 'ready') {
            ready = true;
            if (open) post(JSON.parse(open));
        } else if (m?.type === 'warning') {
            o.log(`[plets] ${o.instance}: ${m.text}`);
        } else if (m?.type === 'mounted') {
            o.log(`[plets] ${o.instance}: mounted ${m.mounted.join(', ') || 'the automatic panel'}`);
        } else if (m?.type === 'call') {
            // A page edits the instance it was opened for, no other.
            const make = Object.hasOwn(CALLS, m.method) && m.name === o.instance ? CALLS[m.method] : undefined;
            try {
                if (!make) throw new Error(`${m.method}("${m.name}") is not available to this page`);
                const rsp = await o.sendCmd(...make(o.instance, m.arg));
                const error = /^observer seat/.test(rsp.error ?? '')
                    ? 'this window is read-only. Take control in the Instances view to change settings.' : rsp.error;
                post({ type: 'reply', id: m.id, ok: rsp.ok, data: rsp.data, error });
            } catch (e: any) {
                post({ type: 'reply', id: m.id, ok: false, error: e?.message ?? String(e) });
            }
        }
    });
    web.html = renderPletPanelHtml({ cspSource: web.cspSource, nonce: crypto.randomBytes(16).toString('hex'),
        themeUri: uri('vscode-theme.css'), cssUri: uri('plet-panel', 'panel.css'), jsUri: uri('plet-panel', 'panel.mjs') });
    return { panel, update };
}

// script-src has the webview's own origin, so import() can load an artifact from the cache
// folder in localResourceRoots (a blob: URL would need `blob:` here). The xi-* elements put
// <style> in their shadow roots, hence 'unsafe-inline' for styles.
function renderPletPanelHtml(o: { cspSource: string; nonce: string; themeUri: string; cssUri: string; jsUri: string }): string {
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${o.cspSource} data: blob:; style-src ${o.cspSource} 'unsafe-inline'; script-src ${o.cspSource} 'nonce-${o.nonce}'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Instance</title>
<link rel="stylesheet" href="${o.themeUri}"><link rel="stylesheet" href="${o.cssUri}"></head>
<body><h1></h1><p id="plugin"></p><div id="panel"></div>
<script type="module" nonce="${o.nonce}" src="${o.jsUri}"></script></body></html>`;
}
