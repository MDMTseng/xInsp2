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
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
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

// Ordering + destination (review #24): compare TRIGGER IDS and the source's
// frame seq (not just wf_seq counts), with worker completion order INVERTED on
// the arrival-ordered lane (every other run of rec_b sleeps, so with 2 workers
// a later frame finishes first).
const SCRIPT_REC = [
    '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>',
    '#include <atomic>', '#include <chrono>', '#include <string>', '#include <thread>',
    'static void rep(xi::WorkflowCtx& wf) {',
    '    auto s = wf.in.get_i64("seq"); auto g = wf.in.get_str("$tag");',
    '    xi::result(1, std::to_string(s ? *s : -1) + ":" + std::string(g ? *g : std::string_view()));',
    '}',
    'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::result(1, "main"); }',
    'XI_WORKFLOW(rec_a) { rep(wf); }',
    'XI_WORKFLOW(rec_b) { static std::atomic<int> n{0};',
    '    if ((n.fetch_add(1) & 1) == 0) std::this_thread::sleep_for(std::chrono::milliseconds(45)); rep(wf); }',
    'XI_WORKFLOW(rec_top) { rep(wf); }',
    'XI_WORKFLOW(rec_side) { rep(wf); }',
    ''].join('\n');

test('fan-out ordering + tag destinations by trigger id / source seq (inverted completion)', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wford-');
    writeProject(dir, {
        workflows: {
            rec_a: { subscribe: [{ source: 'cam' }], queue_depth: 1000 },
            rec_b: { subscribe: [{ source: 'cam' }], max_parallel: 2, result_order: 'arrival', queue_depth: 1000 },
            rec_top: { subscribe: [{ source: 'cam', tag: 'top' }], queue_depth: 1000 },
            rec_side: { subscribe: [{ source: 'cam', tags: ['side'] }], queue_depth: 1000 },
        },
    }, { width: 64, height: 48, fps: 30, tags: ['top', 'side'] });
    writeFileSync(join(dir, 'inspect.cpp'), SCRIPT_REC);
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const rs = await runCamera(s, dir, 1500);
        const w = byWorkflow(rs);
        const rec = (n) => (w[n] || []).filter((r) => r.class === 'ok').map((r) => {
            const [seq, tag] = r.msg.split(':');
            return { seq: Number(seq), tag, trig: r.trigger_id, wf_seq: r.prov.wf_seq };
        });
        const a = rec('rec_a'), b = rec('rec_b'), top = rec('rec_top'), side = rec('rec_side');
        assert.ok(a.length >= 10, `frames produced (${a.length})`);
        // rec_a (1 worker) publishes in arrival order: strictly increasing source seq.
        for (let i = 1; i < a.length; ++i) assert.ok(a[i].seq > a[i - 1].seq, 'rec_a: arrival order');
        // rec_b (2 workers, completion inverted) publishes in the SAME arrival order:
        // identical trigger-id sequence in message order, wf_seq increasing.
        assert.deepEqual(b.map((x) => x.trig), a.map((x) => x.trig), 'rec_b: same frames, arrival order');
        assert.deepEqual(b.map((x) => x.seq), a.map((x) => x.seq));
        for (let i = 1; i < b.length; ++i) assert.equal(b[i].wf_seq, b[i - 1].wf_seq + 1, 'rec_b: wf_seq in message order');
        // Destinations: each tagged subscriber gets exactly the frames carrying its tag.
        const tagOf = new Map(a.map((x) => [x.trig, x.tag]));
        for (const x of top) assert.equal(x.tag, 'top', 'rec_top saw a top frame');
        for (const x of side) assert.equal(x.tag, 'side', 'rec_side saw a side frame');
        const wantTop = a.filter((x) => x.tag === 'top').map((x) => x.trig);
        const wantSide = a.filter((x) => x.tag === 'side').map((x) => x.trig);
        assert.deepEqual(top.map((x) => x.trig), wantTop, 'rec_top: exactly the top frames, in order');
        assert.deepEqual(side.map((x) => x.trig), wantSide, 'rec_side: exactly the side frames, in order');
        for (const x of [...top, ...side]) assert.ok(tagOf.has(x.trig), 'no frame outside the source stream');
        assert.equal((await s.cmd('stop')).ok, true);
    });
});

// Ownership (review #23): the PRODUCTION dispatch path keeps the pack registry
// and the image pool at their idle baselines across drop_newest drops, a
// blocked admission (overflow:block parked producer), a hot reload while
// capturing, stop while capturing, and project replacement while capturing.
const SCRIPT_OWN = [
    '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>',
    '#include <chrono>', '#include <thread>',
    'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::result(1, "main"); }',
    'XI_WORKFLOW(own_fast) { xi::result(1, "f"); }',
    'XI_WORKFLOW(own_new) { std::this_thread::sleep_for(std::chrono::milliseconds(60)); xi::result(1, "n"); }',
    'XI_WORKFLOW(own_blk) { std::this_thread::sleep_for(std::chrono::milliseconds(60)); xi::result(1, "b"); }',
    ''].join('\n');

test('fan-out ownership: pack + image pool baselines across drops, block, reload, stop, project switch', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfown-');
    writeProject(dir, {
        workflows: {
            own_fast: { subscribe: [{ source: 'cam' }], queue_depth: 1000 },
            own_new: { subscribe: [{ source: 'cam' }], queue_depth: 1, overflow: 'drop_newest' },
            own_blk: { subscribe: [{ source: 'cam' }], queue_depth: 1, overflow: 'block' },
        },
    }, { width: 64, height: 48, fps: 60 });
    writeFileSync(join(dir, 'inspect.cpp'), SCRIPT_OWN);
    const compile = async (s) => {
        const r = await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        assert.equal(r.ok, true, 'compile: ' + JSON.stringify(r.error || '').slice(0, 2000));
    };
    const cam = async (s, command) =>
        assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command } })).ok, true, 'cam ' + command);
    const pool = async (s) => {
        const d = parse((await s.cmd('image_pool_stats')).data);
        return { handles: d.total.handles, packs: d.packs_live };
    };
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        await compile(s);
        const base = await pool(s);
        assert.equal(typeof base.packs, 'number', 'image_pool_stats reports packs_live');

        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        await cam(s, 'start');
        await s.pump(900);                       // drop_newest drops + a parked block producer
        await compile(s);                        // hot reload while capturing (quiesce + resume)
        await s.pump(600);
        assert.equal((await s.cmd('stop')).ok, true);   // stop while capturing (parked producer wakes -> drop)
        await s.pump(300);
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        await s.pump(600);
        // Project replacement while the camera captures and lanes hold frames.
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        await compile(s);
        const ds = parse((await s.cmd('dispatch_stats')).data);
        assert.ok(ds.dropped_lifetime > 0, 'the run exercised drops');

        let now = await pool(s);
        for (let i = 0; i < 30 && (now.packs !== base.packs || now.handles !== base.handles); ++i) {
            await sleep(100);
            now = await pool(s);
        }
        assert.equal(now.packs, base.packs, `packs_live back to baseline (${now.packs} vs ${base.packs})`);
        assert.equal(now.handles, base.handles, `image pool handles back to baseline (${now.handles} vs ${base.handles})`);
    });
});

test('workflow lifecycle: replies precede workflow events (active capture, failed ops, switch)', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wforder-');
    writeProject(dir, { workflows: { all_a: { subscribe: [{ source: 'cam' }] } } },
        { width: 64, height: 48, fps: 60 });
    const dir2 = tmpProject('xi-wforder2-');
    writeProject(dir2, {}, { width: 64, height: 48, fps: 30 });

    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const wfEv = (m) => m.type === 'event' && m.name === 'journal' && m.data &&
            (m.data.kind === 'workflow_state' || m.data.kind === 'workflow');
        const state = (m, wf, st) => wfEv(m) && m.data.kind === 'workflow_state' &&
            m.data.data.workflow === wf && m.data.data.state === st;
        // Run `name`; no workflow / workflow_state event may precede its reply.
        // `expectAfter(m)` (optional) must match an event published after it.
        async function check(name, args, wantOk, expectAfter) {
            const before = s.order.length;
            const r = await s.cmd(name, args);
            assert.equal(r.ok, wantOk, name + ': ' + JSON.stringify(r.error || ''));
            const idx = s.order.indexOf(r);
            const early = s.order.slice(before, idx).filter(wfEv);
            assert.equal(early.length, 0, `${name}: no workflow event before its reply (${JSON.stringify(early.map((m) => m.data))})`);
            if (expectAfter) {
                let after = [];
                for (let i = 0; i < 20 && !after.length; ++i) {
                    await s.pump(100);
                    after = s.order.slice(idx + 1).filter(expectAfter);
                }
                assert.ok(after.length >= 1, `${name}: the expected transition is published after the reply`);
            } else {
                await s.pump(200);
            }
        }
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow_state', 'workflow'] })).ok, true);
        await check('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) }, true);
        assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } })).ok, true);
        // Active capture from here on (the camera keeps emitting -> reconciles in flight).
        await check('start', { fps: 0 }, true, (m) => state(m, 'all_a', 'running'));
        await check('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) }, true);
        await check('stop', {}, true, (m) => state(m, 'all_a', 'ready'));
        await check('start', { fps: 0 }, true, (m) => state(m, 'all_a', 'running'));
        await check('open_project', { folder: slash(join(dir, 'does-not-exist')) }, false);
        await check('discard_working_copy', {}, false);
        await check('load_project', { path: slash(join(dir, 'nope', 'project.json')) }, false);
        // The switch stops all_a's lane AND unloads the script (review #2): all_a
        // leaves the table — a `workflow` removed event, after the reply.
        await check('open_project', { folder: slash(dir2) }, true, (m) => wfEv(m) &&
            m.data.kind === 'workflow' && m.data.data.workflow === 'all_a' && m.data.data.change === 'removed');
        await check('close_project', {}, true);
        await check('create_project', { folder: slash(join(dir2, 'sub')), name: 'p2' }, true);
        await check('open_project', { folder: slash(dir) }, true);
    });
});

// Review #2/#5: a project switch never runs the previous project's script, and
// a subscription to a workflow the script does not declare is reported at
// compile and not routed (unrouted, no per-frame bad_io).
test('project switch unloads the script; undeclared subscriptions are reported and unrouted', { timeout: 400000 }, async () => {
    const dirA = tmpProject('xi-wfswA-');
    writeProject(dirA, { workflows: { all_a: { subscribe: [{ source: 'cam' }] } } }, { width: 64, height: 48, fps: 30 });
    const dirB = tmpProject('xi-wfswB-');
    writeProject(dirB, { workflows: { all_a: { subscribe: [{ source: 'cam' }] }, ghost: { subscribe: [{ source: 'cam' }] } } },
        { width: 64, height: 48, fps: 30 });
    // B's script is table-only (XI_WORKFLOW(main), no XI_INSPECT_ENTRY) and does
    // not declare `ghost`.
    writeFileSync(join(dirB, 'inspect.cpp'), [
        '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>',
        'XI_WORKFLOW(main) { xi::result(1, "Bmain"); }',
        'XI_WORKFLOW(all_a) { xi::result(1, "B"); }', ''].join('\n'));
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dirA) })).ok, true);
        assert.equal((await s.cmd('compile_and_load', { path: slash(join(dirA, 'inspect.cpp')) })).ok, true);
        // Switch to B and start WITHOUT compiling B: A's all_a must not run.
        assert.equal((await s.cmd('open_project', { folder: slash(dirB) })).ok, true);
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        let mark = s.results.length;
        await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } });
        await s.pump(700);
        await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'stop' } });
        await s.pump(400);
        assert.equal(s.results.slice(mark).filter((r) => r.class === 'ok').length, 0, 'no inspection ran before B compiled');
        assert.equal((await s.cmd('stop')).ok, true);
        // Compile B: `ghost` is reported, not routed.
        const comp = await s.cmd('compile_and_load', { path: slash(join(dirB, 'inspect.cpp')) });
        assert.equal(comp.ok, true, JSON.stringify(comp.error || '').slice(0, 2000));
        assert.deepEqual(parse(comp.data).unrouted_workflows, ['ghost']);
        const u0 = parse((await s.cmd('dispatch_stats')).data).unrouted_lifetime;
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        mark = s.results.length;
        await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } });
        await s.pump(700);
        await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'stop' } });
        await s.pump(400);
        const rs = s.results.slice(mark);
        const a = rs.filter((r) => r.workflow === 'all_a' && r.class === 'ok');
        assert.ok(a.length >= 5, `all_a runs B's logic (${a.length})`);
        for (const r of a) assert.equal(r.msg, 'B');
        assert.equal(rs.filter((r) => r.workflow === 'ghost').length, 0, 'ghost: no results, no bad_io spam');
        const ds = parse((await s.cmd('dispatch_stats')).data);
        assert.deepEqual(ds.unrouted_workflows, ['ghost']);
        assert.equal(ds.unrouted_lifetime, u0, 'a frame routed to all_a is not counted unrouted');
        assert.equal((await s.cmd('stop')).ok, true);
    });
});

// Review #13: renaming a source renames it in every subscription — live (frames
// keep arriving under the new name) and in the saved workflows block.
test('source rename: subscriptions follow, live and persisted', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfren-');
    writeProject(dir, { workflows: { all_a: { subscribe: [{ source: 'cam', tags: ['top'] }], queue_depth: 1000 } } },
        { width: 64, height: 48, fps: 30, tags: ['top', 'side'] });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        assert.equal((await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) })).ok, true);
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        const rn = await s.cmd('rename_instance', { name: 'cam', new_name: 'cam1' });
        assert.equal(rn.ok, true, JSON.stringify(rn.error || ''));
        const mark = s.results.length;
        assert.equal((await s.cmd('exchange_instance', { name: 'cam1', cmd: { command: 'start' } })).ok, true);
        await s.pump(700);
        assert.equal((await s.cmd('stop')).ok, true);
        const rs = s.results.slice(mark).filter((r) => r.workflow === 'all_a' && r.class === 'ok');
        assert.ok(rs.length >= 5, `frames routed after the rename (${rs.length})`);
        for (const r of rs) assert.equal(r.source, 'cam1');
        const saved = JSON.parse(readFileSync(join(dir, 'project.json'), 'utf8'));
        assert.deepEqual(saved.workflows.all_a.subscribe, [{ source: 'cam1', tags: ['top'] }]);
        assert.equal(saved.workflows.all_a.queue_depth, 1000, 'the rest of the block survives');
    });
});

// P2b-2-fix follow-ups ------------------------------------------------------

test('$timer is a source: only its subscribers tick; without one ticks are discarded', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wftimer-');
    const cam = { width: 64, height: 48, fps: 30 };
    writeProject(dir, { workflows: { all_a: { subscribe: [{ source: '$timer' }] }, all_b: { subscribe: [{ source: 'cam' }] } } }, cam);
    const dir2 = tmpProject('xi-wftimer2-');
    writeProject(dir2, { workflows: { all_b: { subscribe: [{ source: 'cam' }] } } }, cam);
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const ticks = async (d) => {
            assert.equal((await s.cmd('open_project', { folder: slash(d) })).ok, true);
            assert.equal((await s.cmd('compile_and_load', { path: slash(join(d, 'inspect.cpp')) })).ok, true);
            const u0 = parse((await s.cmd('dispatch_stats')).data).unrouted_lifetime;
            const mark = s.results.length;
            assert.equal((await s.cmd('start', { fps: 50 })).ok, true);   // the camera stays idle
            await s.pump(800);
            assert.equal((await s.cmd('stop')).ok, true);
            assert.equal(parse((await s.cmd('dispatch_stats')).data).unrouted_lifetime, u0, 'ticks never count as unrouted frames');
            return byWorkflow(s.results.slice(mark));
        };
        const w = await ticks(dir);
        assert.deepEqual(Object.keys(w), ['all_a'], 'only the $timer subscriber runs');
        assert.ok(w.all_a.length >= 8, `ticked (${w.all_a.length})`);
        for (const r of w.all_a) assert.equal(r.source, undefined, 'a tick has no source instance');
        assertGapless(w.all_a, 'all_a');
        assert.deepEqual(await ticks(dir2), {}, 'no $timer subscriber: nothing runs (main included)');
    });
});

// Not started, each frame is ONE admission for all its subscribers: over
// max_inflight the whole frame drops (a marker per subscriber) — never one
// subscriber's share of it.
test('one-shot cap drops a frame for every subscriber or for none', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfcap-');
    writeProject(dir, {
        parallelism: { max_inflight: 1 },
        workflows: { all_a: { subscribe: [{ source: 'cam' }] }, slow: { subscribe: [{ source: 'cam' }] } },
    }, { width: 64, height: 48, fps: 40 });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        assert.equal((await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) })).ok, true);
        assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } })).ok, true);
        await s.pump(1200);
        assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'stop' } })).ok, true);
        await s.pump(600);
        const frames = {};
        for (const r of s.results) (frames[r.trigger_id] ||= []).push(`${r.workflow}:${r.class}`);
        const kinds = Object.values(frames).map((f) => f.sort().join());
        const ran = kinds.filter((k) => k === 'all_a:ok,slow:ok').length;
        const dropped = kinds.filter((k) => k === 'all_a:dropped,slow:dropped').length;
        assert.equal(ran + dropped, kinds.length, 'every frame is all-or-nothing: ' + [...new Set(kinds)].join(' | '));
        assert.ok(ran >= 3 && dropped >= 3, `both happened (${ran} ran, ${dropped} dropped)`);
    });
});

// `shutdown` while the camera captures, a block producer is parked and lanes hold
// frames: every queued / in-flight ref is released before the process ends.
test('shutdown with frames queued, parked and in flight releases every ref', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfdown-');
    writeProject(dir, {
        workflows: {
            own_fast: { subscribe: [{ source: 'cam' }], queue_depth: 1000 },
            own_new: { subscribe: [{ source: 'cam' }], queue_depth: 50 },
            own_blk: { subscribe: [{ source: 'cam' }], queue_depth: 1, overflow: 'block' },
        },
    }, { width: 64, height: 48, fps: 60 });
    writeFileSync(join(dir, 'inspect.cpp'), SCRIPT_OWN);
    await withBackend(async (c, child) => {
        let err = '';
        child.stderr.on('data', (d) => { err += d; });
        const exited = new Promise((r) => child.once('exit', (code) => r(code)));
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);
        assert.equal((await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) })).ok, true);
        assert.equal((await s.cmd('start', { fps: 0 })).ok, true);
        assert.equal((await s.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } })).ok, true);
        await s.pump(900);
        const lanes = parse((await s.cmd('dispatch_stats')).data).workflows;
        assert.ok(lanes.some((l) => l.queue_now > 0 || l.running > 0), 'frames are queued or running at shutdown');
        c.send({ type: 'cmd', id: 99999, name: 'shutdown', args: {} });
        assert.equal(await Promise.race([exited, sleep(60000).then(() => 'timeout')]), 0, 'clean exit');
        assert.match(err, /teardown: packs_live=0 image_handles=0/);
        assert.match(err, /shutdown complete/);
    });
});

// close_project unloads the script like open/create, and no status of a previous
// project's script survives a switch (a failed compile's included).
test('close / switch leaves no script and no script status behind', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfclose-');
    writeProject(dir, {}, { width: 64, height: 48, fps: 30 });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        const script = join(dir, 'inspect.cpp');
        const compile = () => s.cmd('compile_and_load', { path: slash(script) });
        const scriptRow = async () => parse((await s.cmd('get_health')).data).components.find((x) => x.kind === 'script');
        const status = async () => parse((await s.cmd('status')).data);
        const open = async () => assert.equal((await s.cmd('open_project', { folder: slash(dir) })).ok, true);

        await open();
        assert.equal((await compile()).ok, true);
        assert.equal((await scriptRow()).health, 'ok');
        assert.equal((await status())['@compile'].text, 'ok');
        assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow'] })).ok, true);
        assert.equal((await s.cmd('close_project')).ok, true);
        const run = await s.cmd('run');
        assert.equal(run.ok, false, 'the closed project\'s script does not run');
        assert.match(run.error, /no script loaded/);
        assert.equal(await scriptRow(), undefined);
        assert.equal((await status())['@compile'], undefined);
        await s.pump(300);
        assert.ok(s.journal.some((e) => e.data.workflow === 'all_a' && e.data.change === 'removed'), 'its workflows are journaled as removed');

        await open();
        writeFileSync(script, 'this does not compile');
        assert.equal((await compile()).ok, false);
        assert.equal((await scriptRow()).reason_code, 'compile_error');
        assert.equal((await s.cmd('create_project', { folder: slash(join(dir, 'fresh')), name: 'fresh' })).ok, true);
        assert.equal(await scriptRow(), undefined, 'the failed compile belongs to the previous project');
        assert.equal((await status())['@compile'], undefined);
    });
});
