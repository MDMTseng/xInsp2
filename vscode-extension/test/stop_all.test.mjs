// Stop All: outputs before sources, and what did not confirm is reported.
// Run: node --experimental-strip-types --test test/stop_all.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stopAll, stopAllText } from '../src/stopAll.ts';

const plugins = [{ name: 'cam', manifest: { switch: 'source' } }, { name: 'plc', manifest: { switch: 'output' } }, { name: 'blur' }];
const inst = (...l) => l.map(([name, plugin]) => ({ name, plugin }));

test('outputs are off before the first source is stopped', async () => {
    const log = [];
    const r = await stopAll(inst(['c1', 'cam'], ['b', 'blur'], ['p1', 'plc'], ['p2', 'plc']), plugins, async (name, { command }) => {
        log.push(`${command} ${name}`);
        await new Promise((res) => setTimeout(res, name === 'p1' ? 30 : 0));
        log.push(`done ${name}`);
        return { ok: true, data: { enabled: false, streaming: false } };
    });
    assert.ok(log.indexOf('stop c1') > log.indexOf('done p1'), log.join());
    assert.ok(!log.some((l) => l.endsWith(' b')));
    assert.deepEqual([r.outputs.sort(), r.sources, r.failed], [['p1', 'p2'], ['c1'], []]);
    assert.match(stopAllText(r), /^outputs off: p\d, p\d; sources off: c1$/);
});

test('a refusal, an exception or no confirmation is a failure, and the rest still goes off', async () => {
    const r = await stopAll(inst(['p1', 'plc'], ['p2', 'plc'], ['c1', 'cam'], ['c2', 'cam']), plugins, async (name) => {
        if (name === 'p1') throw new Error('timed out');
        if (name === 'p2') return { ok: false, error: 'no such instance' };
        return { ok: true, data: { streaming: name === 'c1' } };
    });
    assert.deepEqual(r.sources, ['c2']);
    assert.deepEqual(r.failed.map((f) => f.name).sort(), ['c1', 'p1', 'p2']);
    assert.match(stopAllText(r), /^NOT confirmed off: .*p1 \(timed out\).*sources off: c2$/);
});

test('nothing to switch', async () => {
    assert.equal(stopAllText(await stopAll(inst(['b', 'blur']), plugins, assert.fail)), 'no instance has an on/off switch');
});
