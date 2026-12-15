// The on/off switches of the plugin conventions: Stop All (outputs before sources, a fresh
// and complete list, what did not confirm is reported) and how a state reads.
// Run: node --experimental-strip-types --test test/stop_all.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSwitch, stopAll, stopAllText, switchKind, switchView } from '../src/stopAll.ts';

const plugins = [{ name: 'cam', manifest: { switch: 'source' } }, { name: 'plc', manifest: { switch: 'output' } }, { name: 'blur' }];
const inst = (...l) => l.map(([name, plugin]) => ({ name, plugin }));
// A backend with these lists; `exchange` answers the switch commands.
const backend = (instances, exchange, over = {}) => async (cmd, args) => {
    if (cmd in over) return over[cmd];
    if (cmd === 'list_plugins') return { ok: true, data: plugins };
    if (cmd === 'list_instances') return { ok: true, data: { instances, params: [] } };
    assert.equal(cmd, 'exchange_instance');
    return exchange(args.name, args.cmd);
};
const off = async () => ({ ok: true, data: { enabled: false, streaming: false } });

test('outputs are off before the first source is stopped', async () => {
    const log = [];
    const r = await stopAll(backend(inst(['c1', 'cam'], ['b', 'blur'], ['p1', 'plc'], ['p2', 'plc']), async (name, { command }) => {
        log.push(`${command} ${name}`);
        await new Promise((res) => setTimeout(res, name === 'p1' ? 30 : 0));
        log.push(`done ${name}`);
        return off();
    }));
    assert.ok(log.indexOf('stop c1') > log.indexOf('done p1'), log.join());
    assert.ok(!log.some((l) => l.endsWith(' b')));
    assert.deepEqual([r.outputs.sort(), r.sources, r.failed], [['p1', 'p2'], ['c1'], []]);
    assert.match(stopAllText(r), /^outputs off: p\d, p\d; sources off: c1$/);
});

test('a refusal, an exception or no confirmation is a failure, and the rest still goes off', async () => {
    const r = await stopAll(backend(inst(['p1', 'plc'], ['p2', 'plc'], ['c1', 'cam'], ['c2', 'cam']), async (name) => {
        if (name === 'p1') throw new Error('timed out');
        if (name === 'p2') return { ok: false, error: 'no such instance' };
        return { ok: true, data: { streaming: name === 'c1' } };
    }));
    assert.deepEqual(r.sources, ['c2']);
    assert.deepEqual(r.failed.map((f) => f.name).sort(), ['c1', 'p1', 'p2']);
    assert.match(stopAllText(r), /^NOT confirmed off: .*p1 \(timed out\).*sources off: c2$/);
});

test('it asks the backend each time, and an incomplete list is a failure, not "nothing to do"', async () => {
    const line = [];   // another client creates an output between two presses
    const send = backend(line, off);
    assert.equal(stopAllText(await stopAll(send)), 'no instance has an on/off switch');
    line.push(...inst(['p9', 'plc']));
    assert.deepEqual((await stopAll(send)).outputs, ['p9']);
    const bad = (over, why, l = inst(['p', 'plc'])) => assert.rejects(stopAll(backend(l, assert.fail, over)), why);
    await bad({ list_instances: { ok: false, error: 'busy' } }, /list_instances: busy/);
    await bad({ list_instances: undefined }, /no answer/);
    await bad({ list_instances: { ok: true, data: { params: [] } } }, /no instance list/);
    await bad({ list_plugins: { ok: true, data: {} } }, /no plugin list/);
    await bad({}, /unknown plugin of q \(gone\)/, inst(['p', 'plc'], ['q', 'gone']));
    // A script instance (it has a def) is no plugin instance.
    const r = await stopAll(backend([...inst(['p', 'plc']), { name: 's', plugin: 'Shape', def: {} }], off));
    assert.deepEqual([r.outputs, r.failed], [['p'], []]);
});

test('switch state in words', () => {
    assert.deepEqual(plugins.map(switchKind), ['source', 'output', undefined]);
    const out = (o) => switchView(parseSwitch('output', { enabled: false, connected: true, sent: 1, blocked: 0, held: 0, ...o }));
    assert.deepEqual([out({}).text, out({}).alert], ['Output off', false]);
    assert.deepEqual([out({ blocked: 45 }).text, out({ blocked: 45 }).alert], ['Output off · 45 blocked', true]);
    assert.equal(out({ blocked: 45, held: 3 }).text, 'Output off · 45 blocked · 3 held');
    assert.deepEqual([out({ enabled: true, blocked: 45 }).text, out({ enabled: true, blocked: 45 }).alert], ['Output on', false], 'history only');
    const lost = out({ enabled: true, connected: false, blocked: 2 });
    assert.deepEqual([lost.text, lost.alert], ['Output on, not connected · 2 blocked', true]);
    const silent = switchView(parseSwitch('output', undefined));
    assert.deepEqual([silent.text, silent.on, silent.alert], ['Output state unknown', undefined, true]);
    const src = (d) => switchView(parseSwitch('source', d));
    assert.deepEqual([src({ streaming: true }).text, src({ streaming: false }).text, src({}).text], ['Source on', 'Source off', 'Source state unknown']);
});
