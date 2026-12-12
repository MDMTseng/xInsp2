import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpProject } from './helpers/tmp.mjs';
import { withBackend } from './helpers/client.mjs';

test('discovery and UI lookup preserve contribution metadata across rescans', async () => {
    const dir = tmpProject('xi-contributions-');
    const plugin = 'sample_contributions';
    const folder = join(dir, plugin);
    mkdirSync(folder);
    const metadata = {
        contributes: {
            panel: { entry: 'settings/view.html' },
            cards: [{ id: 'a', title: 'A', kind: 'image', source: { channel: 'live', extra: [1, true] } }],
        },
        provides: ['sample.cap@1'],
        requires: ['xi.ui.egress@1', { iface: 'xi.pack', min: 1 }],
    };
    await withBackend(async c => {
        await c.nextText();
        let id = 0;
        async function cmd(name, args) {
            c.send({ type: 'cmd', id: ++id, name, args });
            const rsp = await c.nextNonLog();
            assert.equal(rsp.ok, true, JSON.stringify(rsp));
            return rsp.data;
        }
        for (const fields of [metadata, { has_ui: false, ...metadata }, {}]) {
            writeFileSync(join(folder, 'plugin.json'), JSON.stringify({ name: plugin, has_ui: true, ...fields }));
            await cmd('rescan_plugins', { dir });
            const discovered = (await cmd('list_plugins', {})).find(p => p.name === plugin);
            const ui = await cmd('get_plugin_ui', { plugin });
            assert.equal(ui.ui_path, join(folder, 'ui'));
            assert.equal(ui.has_ui ?? true, fields.has_ui ?? true);
            for (const key of Object.keys(metadata)) {
                assert.deepEqual(discovered[key], fields[key]);
                assert.deepEqual(ui[key], fields[key]);
            }
        }
    });
});
