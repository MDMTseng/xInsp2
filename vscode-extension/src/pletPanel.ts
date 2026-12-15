// The page of an instance whose plugin has no HTML of its own but declares pluginlets:
// the plets of the packages (files on this disk, loaded by the webview) or the bundled
// ones. media/plet-panel/panel.mjs draws it; docs/reference/plet-host.md is the contract.
import * as crypto from 'crypto';
import * as path from 'path';
import * as vscode from 'vscode';
import { readPackagePlets, type PackageRow } from '../../ui-components/src/plet-files.mjs';

export interface PletPanelOptions {
    instance: string;
    plugin: string;
    pluginlets: string[];
    packages: PackageRow[];
    sendCmd(name: string, args?: Record<string, unknown>): Promise<any>;
    log(line: string): void;
}

const CALLS: Record<string, (name: string, arg: unknown) => [string, Record<string, unknown>]> = {
    getInstanceDef: (name) => ['get_instance_def', { name }],
    setInstanceDef: (name, def) => ['set_instance_def', { name, def }],
    exchangeInstance: (name, cmd) => ['exchange_instance', { name, cmd }],
};

export function openPletPanel(context: vscode.ExtensionContext, o: PletPanelOptions): vscode.WebviewPanel {
    const media = vscode.Uri.joinPath(context.extensionUri, 'media');
    const plets = readPackagePlets(o.packages).filter((p) => o.pluginlets.includes(p.name));
    const panel = vscode.window.createWebviewPanel('xinsp2.pletUI', `${o.instance} (${o.plugin})`, vscode.ViewColumn.Two, {
        enableScripts: true, retainContextWhenHidden: true,
        localResourceRoots: [media, ...plets.flatMap((p) => (p.file ? [vscode.Uri.file(path.dirname(p.file))] : []))],
    });
    const web = panel.webview;
    const uri = (...parts: string[]) => String(web.asWebviewUri(vscode.Uri.joinPath(media, ...parts)));
    const post = (m: unknown) => { void web.postMessage(m); };
    web.onDidReceiveMessage(async (m: any) => {
        if (m?.type === 'ready') {
            post({ type: 'open', instance: o.instance, plugin: o.plugin, pluginlets: o.pluginlets,
                plets: plets.map(({ file, ...p }) => ({ ...p, url: file && String(web.asWebviewUri(vscode.Uri.file(file))) })) });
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
    return panel;
}

// script-src has the webview's own origin, so import() can load a plet's file from
// localResourceRoots (a blob: URL would need `blob:` here). The xi-* elements put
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
