import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { instancePanel, contributionListing } from '../src/contributions.ts';

const ui_path = path.resolve('sample', 'ui');

test('old backends and manifests without a panel use ui/index.html', () => {
    for (const contributes of [undefined, {}, { cards: [] }, { panel: { entry: ' ' } }]) {
        assert.equal(instancePanel({ ui_path, contributes }).htmlPath, path.join(ui_path, 'index.html'));
    }
    assert.equal(instancePanel({ ui_path, has_ui: false, contributes: { tools: [] } }), undefined);
});

test('panel entries are relative to plugin.json and may supply a title', () => {
    const panel = { entry: 'settings/custom.html', title: 'Camera settings' };
    assert.deepEqual(instancePanel({ ui_path, has_ui: false, contributes: { panel } }), {
        htmlPath: path.resolve('sample', panel.entry), title: panel.title,
    });
    for (const entry of ['../escape.html', '/abs.html', 'C:/outside.html', 'renderer.js']) {
        assert.equal(instancePanel({ ui_path, contributes: { panel: { entry } } }), undefined);
    }
});

test('only deferred surfaces appear in the debug listing', () => {
    const items = {
        panel: { entry: 'ui/index.html' },
        cards: [{ id: 'count', title: 'Count', kind: 'value', source: { key: 'n' } }],
        layers: [{ id: 'roi', title: 'ROI', contract: 'xi.overlay/1' }],
        assistants: [{ id: 'teach', title: 'Teach', kind: 'guide' }],
        tools: [{ id: 'check', title: 'Check' }],
    };
    assert.deepEqual(contributionListing(items), ['cards/count', 'layers/roi', 'assistants/teach', 'tools/check']);
    assert.deepEqual(contributionListing(), []);
});
