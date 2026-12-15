// instance_config.test.mjs — layers / edits / history / diff model of the instance
// settings page (src/instanceConfig.ts). Run: npm run test:corestate
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/instanceConfig.ts';

const LAYERS = {
    project: { thr: 10, roi: { x: 1, y: 2 }, tags: ['a'], 'a.b': 1, gone: 5 },
    machine: { thr: 33, roi: { y: 9 }, gone: null, 'a.b': 2 },
    effective: { thr: 33, roi: { x: 1, y: 9 }, tags: ['a'], 'a.b': 2 },
};

test('layers reply; an older backend answers the bare def', () => {
    const l = C.parseLayers({ ...LAYERS, machine_mismatch: { plugin: 'old' } });
    assert.equal(l.supported, true);
    assert.equal(l.layers.mismatchPlugin, 'old');
    assert.equal(C.parseLayers({ project: {}, machine: {}, effective: {} }).layers.machine, null);
    const old = C.parseLayers({ thr: 10, project: 'x' });
    assert.equal(old.supported, false);
    assert.deepEqual(old.layers.project, { thr: 10, project: 'x' });
});

test('setting rows: one per leaf, overrides marked, dotted keys not clearable alone', () => {
    const rows = Object.fromEntries(C.settingRows(LAYERS).map((r) => [r.label, r]));
    assert.deepEqual(Object.keys(rows).sort(), ['a.b', 'gone', 'roi.x', 'roi.y', 'tags', 'thr']);
    assert.equal(rows['roi.x'].overridden, false);
    assert.equal(rows['roi.y'].overridden, true);
    assert.equal(rows['roi.y'].clearKey, 'roi.y');
    assert.equal(rows['a.b'].clearKey, undefined);
    assert.equal(rows.gone.machine, null);
    assert.equal(rows.gone.effective, undefined);
    const filled = C.settingRows({ project: { o: {} }, machine: { o: { k: 1 } }, effective: { o: { k: 1 } } });
    assert.deepEqual(filled.map((r) => r.label), ['o.k']);
    assert.deepEqual(C.settingRows({ project: {}, machine: null, effective: {} }), []);
});

test('machine_only keys are marked', () => {
    const { layers } = C.parseLayers({ project: { ms: 5 }, machine: {}, effective: { ms: 5, auto_enable: false }, machine_only: ['auto_enable', 'switched_off'] });
    const rows = Object.fromEntries(C.settingRows(layers).map((r) => [r.label, r]));
    assert.deepEqual([rows.ms.machineOnly, rows.auto_enable.machineOnly, rows.auto_enable.overridden], [undefined, true, false]);
});

test('buildDef: project sends the whole def, machine only the edited keys', () => {
    const ch = [{ path: ['roi', 'y'], value: 7 }];
    assert.deepEqual(C.buildDef('project', LAYERS.project, ch).roi, { x: 1, y: 7 });
    assert.equal(LAYERS.project.roi.y, 2, 'the source is not touched');
    assert.deepEqual(C.buildDef('machine', LAYERS.project, ch), { roi: { y: 7 } });
    assert.equal(JSON.stringify(C.buildDef('machine', {}, [{ path: ['__proto__', 'a'], value: 1 }])), '{"__proto__":{"a":1}}');
    assert.equal({}.a, undefined);
});

test('parseValue keeps the type or throws', () => {
    assert.equal(C.parseValue('number', '1.5'), 1.5);
    assert.throws(() => C.parseValue('number', ''), /number/);
    assert.throws(() => C.parseValue('json', '{'), /JSON/);
    assert.equal(C.parseValue('string', '5'), '5');
    assert.equal(C.parseValue('boolean', 'false'), false);
});

test('history: newest first, a save only flips persisted, blocked reasons', () => {
    const e = (def_gen, hash, o = {}) => ({ def_gen, hash, plugin: 'p', op: 'set_instance_def', layer: 'project', principal: 'alice', ts: def_gen * 1000, persisted: false, ...o });
    const rows = C.historyRows({ def_gen: 9, entries: [e(1, 'a', { op: 'create_instance' }), e(3, 'b'), e(4, 'x', { plugin: 'q' }), e(5, null),
        e(7, 'c', { layer: 'machine' }), e(9, 'c'), e(9, 'c', { op: 'save_instance_config', persisted: true, principal: 'bob', ts: 99 })] }, 'p');
    assert.deepEqual(rows.map((r) => r.gen), [9, 7, 5, 4, 3, 1]);
    assert.equal(rows[0].persisted, true);
    assert.equal(rows[0].who, 'alice');
    assert.equal(rows[0].ts, 9000);
    assert.equal(rows[0].current, true);
    assert.match(rows[1].blocked, /Same settings/);
    assert.match(rows[2].blocked, /No settings/);
    assert.match(rows[3].blocked, /plugin "q"/);
    assert.equal(rows[4].blocked, '');
    assert.equal(rows[5].action, 'Created');
    assert.deepEqual(C.historyRows(undefined, ''), []);
});

test('diff: changed, added and removed keys', () => {
    assert.deepEqual(C.diffDefs({ a: 1, n: { x: 1, y: [1] }, old: 'z' }, { a: 1, n: { x: 2, y: [1] }, fresh: true }), [
        { label: 'n.x', then: 1, now: 2 }, { label: 'old', then: 'z', now: undefined }, { label: 'fresh', then: undefined, now: true }]);
    assert.deepEqual(C.diffDefs({ a: { x: 1, y: 2 } }, { a: { y: 2, x: 1 } }), []);
});

test('rollback texts: both layers, or an older backend that leaves the override', () => {
    assert.doesNotMatch(C.rollbackDetail(false, true), /override/);
    assert.match(C.rollbackDetail(true, true), /go back in the override of this machine, all others in the project/);
    assert.match(C.rollbackDetail(true, false), /is not rolled back/);
    assert.match(C.rollbackDone(7, 'both'), /generation 7\. .*override is on disk, the project settings are not/);
    assert.match(C.rollbackDone(7, 'project'), /not on disk yet/);
    assert.equal(C.rollbackDone(7, undefined), C.rollbackDone(7, 'project'));
});
