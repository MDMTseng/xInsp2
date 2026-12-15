// core_state.test.mjs — view models of the Instances + Workflows views
// (src/coreState.ts). Run: npm run test:corestate
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/coreState.ts';

const row = (o = {}) => M.parseInstanceRow({ name: 'cam0', lifecycle: 'ready', service: 'ok', origin: 'core', ...o });

test('get_health rows: instances only, older backend without a service row', () => {
    const rows = M.instanceRows({ components: [
        { kind: 'instance', name: 'cam0', health: 'failed', reason_code: 'load_failed' },
        { kind: 'instance', name: 'b', health: 'ok', lifecycle: 'ready', service: 'ok', crash_count: 2 },
        { kind: 'source', name: 'cam0', health: 'ok' }, { kind: 'instance' }, null] });
    assert.deepEqual([...rows.keys()], ['cam0', 'b']);
    assert.equal(rows.get('cam0').service, 'fault');
    assert.equal(M.instanceBadge(rows.get('cam0')), 'Fault: load_failed');
    assert.equal(M.instanceRows(undefined).size, 0);
});

test('instance_state events: update keeps crash_count, removed drops the row', () => {
    const rows = M.instanceRows({ components: [{ kind: 'instance', name: 'b', service: 'ok', lifecycle: 'ready', crash_count: 2 }] });
    M.applyInstanceEvent(rows, { name: 'b', lifecycle: 'ready', service: 'degraded', origin: 'plugin', reason_code: 'link_down' });
    assert.equal(rows.get('b').service, 'degraded');
    assert.equal(rows.get('b').crash_count, 2);
    M.applyInstanceEvent(rows, { name: 'b', removed: true });
    M.applyInstanceEvent(rows, {});
    assert.equal(rows.size, 0);
});

test('instance view: state first, then plugin, custom token, status, workflows', () => {
    const bad = M.instanceView(row({ service: 'unavailable', origin: 'plugin', reason_code: 'link_down', detail: 'no carrier',
        custom: 'retry_3', since_ms: 1 }), 'camera', 'idle', ['main', 'top']);
    assert.equal(bad.description, 'Unavailable: link_down · camera · retry_3 · idle · used by main, top');
    for (const t of ['Lifecycle: Ready', 'Service: Unavailable (reported by the plugin)', 'Reason: link_down', 'Detail: no carrier',
        'Custom state: retry_3', 'Since: ', 'Used by workflows: main, top']) assert.ok(bad.tooltip.includes(t), t);
    assert.equal(M.instanceView(row(), 'camera', '', []).description, 'camera');
    assert.equal(M.instanceView(row({ lifecycle: 'warming' }), 'camera', '', []).description, 'Warming up · camera');
    assert.equal(M.instanceView(undefined, 'camera', 'idle', []).icon, 'symbol-class', 'no row: the plain look');
    const icons = [row(), row({ service: 'degraded' }), row({ service: 'fault' }), row({ service: 'unavailable' }),
        row({ lifecycle: 'warming' }), row({ lifecycle: 'stopping' })].map((r) => M.instanceView(r, 'p', '', []).icon);
    assert.equal(new Set(icons).size, icons.length, 'every state has its own shape, not only a colour');
    assert.equal(M.instanceBadge(row({ service: 'future_state' })), 'future_state', 'unknown tokens pass through');
});

test('a healthy instance whose switch is off does not look like a working one', () => {
    const v = (sw, r = row()) => M.instanceView(r, 'plc', '', ['main'], { tip: 'Output: off', alert: false, on: false, text: 'Output off', ...sw });
    assert.equal(v({}).description, 'Output off · plc · used by main');
    assert.ok(v({}).tooltip.includes('Output: off'));
    const ok = M.instanceView(row(), 'plc', '', []);
    assert.notEqual(v({}).icon, ok.icon);
    assert.equal(v({}).color, undefined);
    assert.equal(v({ alert: true }).icon, 'warning');
    assert.equal(v({ on: true }).icon, ok.icon);
    assert.equal(v({ alert: true }, row({ service: 'fault' })).icon, 'error', 'a fault comes first');
});

test('a workflow without frames is idle, not running', () => {
    const seen = new Map();
    const at = (now, seq, lane = {}) => {
        const list = M.parseWorkflows({ workflows: [{ name: 'w', state: 'running', health: 'ok', wf_seq: seq, lanes: [{ running: 0, queue_now: 0, ...lane }] }] });
        M.markIdle(list, seen, now);
        return M.workflowView(list[0]);
    };
    assert.equal(at(0, 5).description, 'Idle', 'nothing seen yet');
    assert.equal(at(2000, 9).description, 'Running');
    assert.equal(at(4000, 9).description, 'Running', 'a frame came a moment ago');
    const idle = at(9000, 9);
    assert.deepEqual([idle.description, idle.icon], ['Idle', 'pass']);
    assert.match(idle.tooltip, /State: Idle \(ready, no frame lately\)/);
    assert.equal(at(20000, 9, { running: 1 }).description, 'Running', 'one long run');
    assert.equal(at(22000, 10).description, 'Running');
    assert.equal(M.workflowView(M.parseWorkflows(LIST)[0]).description, 'Ready');
});

const LIST = { script_generation: 3, workflows: [
    { name: 'main', legacy: true, inputs: [], outputs: [], subscriptions: [{ source: '*', tags: [] }], lanes: [],
        state: 'ready', health: 'unknown', reason_code: '', wf_gen: 41, used: [] },
    { name: 'top', legacy: false, inputs: [{ key: 'img', type: 'image', required: true }, { key: 'cfg', type: 'json', required: false, default: '{}' }],
        outputs: [{ key: 'report', type: 'json' }], subscriptions: [{ source: 'cam0', tags: ['top', 'l'] }],
        lanes: [{ group: '', max_parallel: 2, queue_depth: 8, overflow: 'drop_oldest', queue_now: 1, running: 2, high_watermark: 8, dropped: 5 },
            { group: 'g', max_parallel: 1, queue_depth: 4, overflow: 'block', queue_now: 0, running: 0, high_watermark: 0, dropped: 0 }],
        state: 'running', health: 'degraded', reason_code: 'hp:link_down', wf_gen: 42, used: ['hp', 'cam0'] }] };

test('workflow view + details', () => {
    const [main, top] = M.parseWorkflows(LIST);
    assert.equal(M.workflowView(main).description, 'Ready');
    assert.equal(M.workflowView(top).description, 'Running · Degraded: hp:link_down · 5 dropped');
    const d = Object.fromEntries(M.workflowDetails(top).map((x) => [x.id, x]));
    assert.equal(d.inputs.description, 'img: image (required), cfg: json = {}');
    assert.equal(d.outputs.description, 'report: json');
    assert.equal(d.subscriptions.description, 'cam0 [top, l]');
    assert.equal(d.used.description, 'hp, cam0');
    assert.match(d.lane0.description, /^5 dropped · 1\/8 queued \(peak 8\) · 2\/2 running · drop_oldest$/);
    assert.equal(d.lane1.label, 'Lane g');
    assert.equal(Object.fromEntries(M.workflowDetails(main).map((x) => [x.id, x.description])).subscriptions, 'every source');
    assert.deepEqual(M.parseWorkflows(undefined), []);
});

test('workflow_state event folds in; unknown workflow asks for a re-pull', () => {
    const list = M.parseWorkflows(LIST);
    assert.equal(M.applyWorkflowEvent(list, { workflow: 'main', state: 'error', health: 'ok', reason_code: '', wf_gen: 43, used: ['hp'] }), true);
    assert.equal(list[0].state, 'error');
    assert.deepEqual(M.usedByMap(list).get('hp'), ['main', 'top']);
    assert.equal(M.applyWorkflowEvent(list, { workflow: 'new' }), false);
});

test('open_project_warnings: override kinds', () => {
    const w = (reason) => M.parseWarnings({ warnings: [{ instance: 'cam0', plugin: 'p', reason }] })[0];
    const c = w("machine override collision: the project changed overridden key 'cam.gain' since the override was written; the machine value wins");
    assert.equal(c.kind, 'collision'); assert.equal(c.key, 'cam.gain');
    assert.equal(w('orphaned machine override: <machine-dir>/overrides/x.json names no instance of this project (kept, not applied)').kind, 'orphan');
    assert.equal(w("machine override not applied: it is for plugin 'a' but the instance uses 'b'").kind, 'mismatch');
    assert.equal(w('factory threw').kind, 'other');
    assert.deepEqual(M.parseWarnings(undefined), []);
});

test('unknown command detection', () => {
    assert.equal(M.isUnknownCommand({ ok: false, error: 'unknown command: list_workflows' }), true);
    assert.equal(M.isUnknownCommand({ ok: false, error: 'observer seat: ...' }), false);
    assert.equal(M.isUnknownCommand({ ok: true }), false);
});
