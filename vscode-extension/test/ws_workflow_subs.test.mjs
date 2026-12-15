// ws_workflow_subs.test.mjs — P2b-2 workflow subscriptions (docs/roadmap/
// production-ready-core.md §1.2 "Two ways in"): a project.json `workflows`
// block subscribes workflows to a source; one emit fans out to every
// subscriber (own lane, own queue/overflow, own wf_seq); `$tag` filters;
// a project WITHOUT the block keeps legacy routing (main + groups).
//
// Source: one mock_camera instance `cam` (free-running) whose `tags` config
// stamps `$tag` = top/side alternately.
//
// Run: node --test test/ws_workflow_subs.test.mjs (needs build/Release backend
// + toolbox mock_camera built).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const parse = (d) => (typeof d === 'string' ? JSON.parse(d) : d);
const slash = (p) => p.replace(/\\/g, '/');

function session(c) {
    let nextId = 5000;
    const results = [];
    const journal = [];
    const order = [];   // every text message, in arrival order (reply-before-events check)
    const take = (m) => {
        order.push(m);
        if (m.type === 'event' && m.name === 'run_result') results.push(m.data);
        if (m.type === 'event' && m.name === 'journal' && m.data) journal.push(m.data);
    };
    async function cmd(name, args = {}, ms = 170000) {
        const id = ++nextId;
        c.send({ type: 'cmd', id, name, args });
        for (;;) {
            const m = await c.nextText(ms);
            take(m);
            if (m.type === 'rsp' && m.id === id) return m;
        }
    }
    async function pump(ms = 300) {
        await sleep(ms);
        for (const m of c.drainText()) take(m);
    }
    return { cmd, pump, results, journal, order };
}

const SCRIPT = [
    '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>',
    '#include <chrono>', '#include <thread>',
    'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::result(1, "main"); }',
    'XI_WORKFLOW(all_a) { xi::result(1, "a"); }',
    'XI_WORKFLOW(all_b) { xi::result(1, "b"); }',
    'XI_WORKFLOW(top_insp) { xi::result(1, "top"); }',
    'XI_WORKFLOW(side_insp) { xi::result(1, "side"); }',
    'XI_WORKFLOW(slow) { std::this_thread::sleep_for(std::chrono::milliseconds(120)); xi::result(1, "slow"); }',
    ''].join('\n');

function writeProject(dir, extra, camCfg, group) {
    mkdirSync(join(dir, 'instances', 'cam'), { recursive: true });
    writeFileSync(join(dir, 'project.json'), JSON.stringify({
        name: 'wf_subs', script: 'inspect.cpp', instances: [{ name: 'cam', plugin: 'mock_camera' }],
        ...extra,
    }, null, 2));
    const inst = { plugin: 'mock_camera', config: camCfg };
    if (group) inst.group = group;
    writeFileSync(join(dir, 'instances', 'cam', 'instance.json'), JSON.stringify(inst, null, 2));
    writeFileSync(join(dir, 'inspect.cpp'), SCRIPT);
}

// Open, compile, start (trigger-only), run the camera for `ms`, stop it, let the
// lanes drain, stop dispatch. Returns the run_results of this window.
async function runCamera(s, dir, ms) {
    const op = await s.cmd('open_project', { folder: slash(dir) });
    assert.equal(op.ok, true, 'open_project: ' + JSON.stringify(op.error || ''));
    const comp = await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
    assert.equal(comp.ok, true, 'compile: ' + JSON.stringify(comp.error || '').slice(0, 2000));
    assert.equal((await s.cmd('start', { fps: 0 })).ok, true, 'start');
    const mark = s.results.length;
    assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } })).ok, true);
    await s.pump(ms);
    assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'stop' } })).ok, true);
    await s.pump(1500);   // every lane drains (slow: depth 1 -> at most ~2 frames left)
    return s.results.slice(mark);
}

function byWorkflow(rs) {
    const m = {};
    for (const r of rs) (m[r.workflow] ||= []).push(r);
    return m;
}

function assertGapless(rs, label) {
    const seqs = rs.map((r) => r.prov.wf_seq).sort((a, b) => a - b);
    for (let i = 1; i < seqs.length; ++i) assert.equal(seqs[i], seqs[i - 1] + 1, `${label}: wf_seq gapless (sorted)`);
    assert.equal(new Set(seqs).size, seqs.length, `${label}: wf_seq unique`);
}

test('workflows block: fan-out to every subscriber, own wf_seq, $tag routing, per-workflow overflow', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfsubs-');
    writeProject(dir, {
        parallelism: { dispatch_threads: 1, queue_depth: 64 },
        workflows: {
            all_a: { subscribe: [{ source: 'cam' }], queue_depth: 1000 },
            all_b: { subscribe: [{ source: 'cam' }], max_parallel: 2, result_order: 'arrival', queue_depth: 1000 },
            top_insp: { subscribe: [{ source: 'cam', tag: 'top' }], queue_depth: 1000 },
            side_insp: { subscribe: [{ source: 'cam', tags: ['side'] }], queue_depth: 1000 },
            slow: { subscribe: [{ source: 'cam' }], queue_depth: 1, overflow: 'drop_oldest' },
        },
    }, { width: 64, height: 48, fps: 30, tags: ['top', 'side'] });

    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const rs = await runCamera(s, dir, 1500);
        const w = byWorkflow(rs);
        const ok = (n) => (w[n] || []).filter((r) => r.class !== 'dropped');
        const N = ok('all_a').length;
        assert.ok(N >= 10, `camera produced frames (all_a got ${N})`);
        // Fan-out: both untagged subscribers receive EVERY frame.
        assert.equal(ok('all_b').length, N, 'all_b receives every frame all_a does');
        assert.equal((w.all_a || []).filter((r) => r.class === 'dropped').length, 0, 'all_a never drops');
        for (const n of ['all_a', 'all_b', 'top_insp', 'side_insp']) {
            assertGapless(w[n] || [], n);
            for (const r of w[n] || []) {
                assert.equal(r.prov.workflow, n);
                assert.equal(r.source, 'cam');
            }
        }
        // $tag routing: alternating top/side -> the two filtered workflows split N.
        const top = ok('top_insp').length, side = ok('side_insp').length;
        assert.equal(top + side, N, `tagged subscribers partition the stream (${top}+${side} vs ${N})`);
        assert.ok(Math.abs(top - side) <= 1, `alternating tags split evenly (${top}/${side})`);
        assert.ok(!(w.main), 'main is not subscribed: no main results');
        // Per-workflow overflow: the slow subscriber drops on ITS lane only.
        const slowAll = w.slow || [];
        const slowDrops = slowAll.filter((r) => r.class === 'dropped');
        assert.ok(slowDrops.length > 0, 'slow workflow drops');
        assert.equal(slowAll.length, N, 'slow: results + drop markers account for every frame');
        assertGapless(slowAll, 'slow (drops carry wf_seq)');
        for (const d of slowDrops) assert.equal(d.workflow, 'slow');

        // list_workflows: subscriptions + lane stats + running while started.
        const lw = parse((await s.cmd('list_workflows')).data).workflows;
        const lwA = lw.find((x) => x.name === 'top_insp');
        assert.deepEqual(lwA.subscriptions, [{ source: 'cam', tags: ['top'] }]);
        assert.equal(lwA.lanes.length, 1);
        assert.equal(lwA.lanes[0].queue_depth, 1000);
        assert.equal(lwA.state, 'running', 'subscribed workflow with an active lane is running');
        assert.equal(lw.find((x) => x.name === 'main').state, 'ready', 'unlisted main has no lane');
        assert.equal(lw.find((x) => x.name === 'all_b').lanes[0].max_parallel, 2);
        assert.ok(lw.find((x) => x.name === 'slow').lanes[0].dropped > 0);

        // dispatch_stats: per-workflow blocks, drops charged to slow only.
        const ds = parse((await s.cmd('dispatch_stats')).data);
        assert.equal(ds.routing, 'workflows');
        const dsw = Object.fromEntries(ds.workflows.map((x) => [x.workflow, x]));
        assert.ok(dsw.slow.dropped > 0);
        assert.equal(dsw.all_a.dropped, 0);
        assert.equal(dsw.all_b.workers, 2);

        assert.equal((await s.cmd('stop')).ok, true);
        const lw2 = parse((await s.cmd('list_workflows')).data).workflows;
        assert.equal(lw2.find((x) => x.name === 'top_insp').state, 'ready', 'stopped: lane inactive');
        assert.deepEqual(lw2.find((x) => x.name === 'top_insp').lanes, []);
    });
});

test('no workflows block: legacy routing unchanged (main gets every frame, groups keep working)', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wflegacy-');
    writeProject(dir, {
        parallelism: { dispatch_threads: 1, queue_depth: 64,
            groups: [{ name: 'g1', max_parallel: 2, queue_depth: 500 }], default_group: 'g1' },
    }, { width: 64, height: 48, fps: 30, tags: ['top', 'side'] }, 'g1');

    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const rs = await runCamera(s, dir, 1200);
        const w = byWorkflow(rs);
        assert.deepEqual(Object.keys(w), ['main'], 'only main runs');
        assert.ok(w.main.length >= 10);
        for (const r of w.main) { assert.equal(r.group, 'g1', 'routed by the source group'); assert.equal(r.class, 'ok'); }
        assertGapless(w.main, 'main');
        const lw = parse((await s.cmd('list_workflows')).data).workflows;
        const main = lw.find((x) => x.name === 'main');
        assert.deepEqual(main.subscriptions, [{ source: '*', tags: [] }]);
        assert.equal(main.lanes.length, 1);
        assert.equal(main.lanes[0].group, 'g1');
        assert.equal(main.lanes[0].max_parallel, 2);
        assert.equal(main.state, 'running');
        assert.equal(lw.find((x) => x.name === 'all_a').state, 'ready', 'declared but unrouted');
        const ds = parse((await s.cmd('dispatch_stats')).data);
        assert.equal(ds.routing, 'groups');
        assert.deepEqual(ds.workflows.map((x) => x.workflow), ['main']);
        assert.equal(ds.groups[0].name, 'g1');
        assert.equal(ds.groups[0].workflow, 'main');
        assert.equal((await s.cmd('stop')).ok, true);
    });
});

test('project lifecycle replies precede workflow_state events', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wforder-');
    writeProject(dir, { workflows: { all_a: { subscribe: [{ source: 'cam' }] } } },
        { width: 64, height: 48, fps: 30 });
    const dir2 = tmpProject('xi-wforder2-');
    writeProject(dir2, {}, { width: 64, height: 48, fps: 30 });

    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        assert.equal((await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) })).ok, true);
        assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow_state'] })).ok, true);
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        await s.pump(500);
        // Each of these changes workflow state (lanes stop -> ready / traces reset):
        // the reply must arrive before any workflow_state event the command caused.
        for (const [name, args] of [
            ['open_project', { folder: slash(dir2) }],
            ['close_project', {}],
            ['create_project', { folder: slash(join(dir2, 'sub')), name: 'p2' }],
            ['open_project', { folder: slash(dir) }],
        ]) {
            const before = s.order.length;
            const r = await s.cmd(name, args);
            assert.equal(r.ok, true, name + ': ' + JSON.stringify(r.error || ''));
            const idx = s.order.indexOf(r);
            const early = s.order.slice(before, idx).filter((m) =>
                m.type === 'event' && m.name === 'journal' && m.data && m.data.kind === 'workflow_state');
            assert.equal(early.length, 0, `${name}: no workflow_state event before its reply`);
            await s.pump(400);
            if (name === 'open_project' && args.folder === slash(dir2)) {
                // The lane stop the first open caused IS published — after the reply.
                const after = s.order.slice(idx + 1).filter((m) => m.type === 'event' && m.name === 'journal' &&
                    m.data && m.data.kind === 'workflow_state' && m.data.data.workflow === 'all_a' && m.data.data.state === 'ready');
                assert.ok(after.length >= 1, 'all_a running -> ready published after the reply');
            }
        }
    });
});
