// The webview side of src/pletPanel.ts: mounts the plets of one instance. The
// extension sends what to mount and answers the calls; this page has no other access.
import { mountInstancePanel, listPletSource } from '../xi-components.esm.js';

const vscode = acquireVsCodeApi();
const pending = new Map();
let nextId = 0, started = false;

const call = (method) => (name, arg) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    vscode.postMessage({ type: 'call', id, method, name, arg });
});
const client = { getInstanceDef: call('getInstanceDef'), setInstanceDef: call('setInstanceDef'), exchangeInstance: call('exchangeInstance') };

addEventListener('message', async ({ data: m }) => {
    if (m?.type === 'reply') {
        const p = pending.get(m.id);
        pending.delete(m.id);
        if (m.ok) p?.resolve(m.data); else p?.reject(new Error(m.error || 'the backend refused'));
    } else if (m?.type === 'open' && !started) {
        started = true;
        document.querySelector('h1').textContent = m.instance;
        document.getElementById('plugin').textContent = m.plugin;
        const result = await mountInstancePanel(document.getElementById('panel'), {
            client, instance: m.instance, pluginlets: m.pluginlets, source: listPletSource(m.plets),
            onWarning: (text) => vscode.postMessage({ type: 'warning', text }),
        });
        vscode.postMessage({ type: 'mounted', mounted: result.mounted.map((p) => p.name), failed: result.failed });
    }
});
vscode.postMessage({ type: 'ready' });
