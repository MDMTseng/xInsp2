// Production mode in the extension (src/modeState.ts): what get_mode says, the status bar
// text, what is not sent, and that package.json hides what the backend refuses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEV, modeStatus, parseMode, skipReason } from '../src/modeState.ts';

const prod = (more = {}) => ({ mode: 'production', locked: false, bundle: null, license: null,
    refused: { compile_and_load: 'export a new bundle' }, ...more });
const bundle = (more = {}) => ({ id: '0123456789abcdef', name: 'line', ok: true, errors: [], tuned: [], ...more });

test('dev, an older backend, junk: no status, nothing skipped', () => {
    for (const d of [undefined, null, 'x', {}, { mode: 'dev', refused: { run: 'x' } }]) {
        assert.deepEqual(parseMode(d), DEV);
        assert.equal(modeStatus(parseMode(d)), undefined);
        assert.equal(skipReason(parseMode(d), 'compile_and_load'), '');
    }
});

test('production on the dev box says how to leave it', () => {
    const m = parseMode(prod());
    const s = modeStatus(m);
    assert.equal(s.text, '$(lock) Production');
    assert.match(s.tooltip, /back to dev mode/);
    assert.equal(s.alert, false);
    assert.match(skipReason(m, 'compile_and_load'), /export a new bundle/);
    assert.equal(skipReason(m, 'set_param'), '');
});

test('a bundle: locked, tuned files, damage', () => {
    const s = modeStatus(parseMode(prod({ locked: true, bundle: bundle({ tuned: ['project/project.json'] }) })));
    assert.match(s.tooltip, /new bundle/);
    assert.match(s.tooltip, /line 0123456789ab/);
    assert.match(s.tooltip, /Tuned since the export: project\/project.json/);
    const bad = modeStatus(parseMode(prod({ locked: true, bundle: bundle({ ok: false, errors: ['bin/a.dll was changed'] }) })));
    assert.equal(bad.alert, true);
    assert.match(bad.text, /damaged bundle/);
    assert.match(bad.tooltip, /bin\/a.dll was changed/);
});

test('the licence: refused stands out, no answer is only told', () => {
    const no = modeStatus(parseMode(prod({ license: { state: 'refused', detail: 'expired', trouble: '' } })));
    assert.match(no.text, /no licence/);
    assert.match(no.tooltip, /refused \(expired\)/);
    const quiet = modeStatus(parseMode(prod({ license: { state: 'ok', detail: '', trouble: 'no dongle' } })));
    assert.equal(quiet.alert, false);
    assert.match(quiet.tooltip, /no dongle/);
});

test('package.json: every menu entry of a refused command is hidden', () => {
    const c = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).contributes;
    const refused = ['compile', 'createInstance', 'renameInstance', 'removeInstance', 'createProject', 'openProject', 'openRecent',
        'tryExample', 'createSampleProject', 'rebuildPlugins', 'createProjectPlugin', 'exportProjectPlugin', 'refreshPlugins'];
    for (const r of refused.map((x) => `xinsp2.${x}`)) {
        assert.ok(c.menus.commandPalette.some((i) => i.command === r), `${r} is always in the palette`);
        for (const [menu, items] of Object.entries(c.menus))
            for (const i of items.filter((x) => x.command === r))
                assert.ok(i.when === 'false' || i.when.includes('!xinsp2.production'), `${menu}: ${r}: ${i.when}`);
    }
});
