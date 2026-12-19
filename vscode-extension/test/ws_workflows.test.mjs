// ws_workflows.test.mjs — P2b-1 workflows (docs/roadmap/production-ready-core.md
// §1.2 / §1.3): XI_WORKFLOW table, list_workflows, `workflow` / `workflow_state`
// journal kinds, run_result tags (workflow + prov), XI_SYS_BAD_IO, use-trace
// (`used_by`) and health propagation from a health_probe instance.
//
// Run: node --test test/ws_workflows.test.mjs (needs build/Release backend +
// toolbox/health_probe built).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { withBackend, spawnBackend, Client } from './helpers/client.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const parse = (d) => (typeof d === 'string' ? JSON.parse(d) : d);

function session(c) {
    let nextId = 1000;
    let journalAtRsp = 0;
    const journal = [];
    const results = [];
    const take = (m) => {
        if (m.type === 'event' && m.name === 'journal' && m.data) journal.push(m.data);
        if (m.type === 'event' && m.name === 'run_result') results.push(m.data);
    };
    async function cmd(name, args = {}, ms = 60000) {
        const id = ++nextId;
        c.send({ type: 'cmd', id, name, args });
        for (;;) {
            const m = await c.nextText(ms);
            take(m);
            if (m.type === 'rsp' && m.id === id) { journalAtRsp = journal.length; return m; }
        }
    }
    async function pump(ms = 300) {
        await new Promise((r) => setTimeout(r, ms));
        for (const m of c.drainText()) take(m);
    }
    async function workflows() {
        const r = await cmd('list_workflows');
        assert.equal(r.ok, true, 'list_workflows');
        return parse(r.data).workflows;
    }
    async function compile(path, src) {
        writeFileSync(path, src);
        const r = await cmd('compile_and_load', { path }, 170000);
        if (!r.ok) console.log('compile error', JSON.stringify(r).slice(0, 3000));
        return r;
    }
    return { cmd, pump, workflows, compile, journal, results, get journalAtRsp() { return journalAtRsp; } };
}

const TWO_WF = [
    '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
    '#include <xi/xi_use.hpp>',
    '#include <xi/xi_workflow.hpp>',
    'XI_INSPECT_ENTRY(t, frame) {',
    '    (void)t; (void)frame;',
    '    xi::ScriptPackBuilder b; b.add_i64("n", 1);',
    '    auto out = xi::use("hp").process(b.seal()); (void)out;',
    '    xi::result(1, "ok");',
    '}',
    'XI_WORKFLOW(top_insp, XI_IN(image, img), XI_IN(json, cfg, "{}"), XI_OUT(json, report)) {',
    '    wf.out.add_str("report", "{}"); xi::result(1, "ok");',
    '}',
    'XI_WORKFLOW(side) { xi::result(1, "side"); }',
    ''].join('\n');

test('workflow table, list_workflows, tags, use-trace, health propagation', { timeout: 300000 }, async () => {
    const projDir = resolve(tmpdir(), `xi_workflows_${Date.now()}`);
    try {
        await withBackend(async (c) => {
            await c.nextText(); // hello
            const s = session(c);
            assert.equal((await s.cmd('create_project', { folder: projDir, name: 'wf' })).ok, true);
            assert.equal((await s.cmd('create_instance', { name: 'hp', plugin: 'health_probe' })).ok, true);
            assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
            assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow', 'workflow_state'] })).ok, true);

            // 1. legacy script without a table = the single workflow `main`.
            const scr = resolve(projDir, 'inspect.cpp');
            let comp = await s.compile(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
                '#include <xi/xi_use.hpp>',
                'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true, 'legacy compile: ' + JSON.stringify(comp.error || ''));
            let wfs = await s.workflows();
            assert.deepEqual(wfs.map((w) => w.name), ['main']);
            assert.equal(wfs[0].legacy, true);
            assert.equal(wfs[0].health, 'unknown', 'no run yet: trace unknown');
            assert.ok(wfs[0].wf_gen > 0, 'main has a wf_gen from the history');
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            let rr = s.results.at(-1);
            assert.equal(rr.workflow, 'main');
            assert.equal(rr.prov.workflow, 'main');
            assert.equal(rr.prov.wf_gen, wfs[0].wf_gen);
            assert.ok(rr.prov.wf_seq >= 1);
            const seq0 = rr.prov.wf_seq;
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).prov.wf_seq, seq0 + 1, 'wf_seq gapless');

            // 2. two XI_WORKFLOWs + legacy entry as main.
            const mark = s.journal.length;
            comp = await s.compile(scr, TWO_WF);
            assert.equal(comp.ok, true, 'two-wf compile: ' + JSON.stringify(comp.error || ''));
            const gens = parse(comp.data).workflows;
            assert.ok(gens.main && gens.top_insp && gens.side, 'history gens per workflow');
            // #19: the swap's workflow events follow the reply (none arrived before it).
            const sg = parse(comp.data).script_generation;
            assert.ok(!s.journal.slice(0, s.journalAtRsp).some((e) => e.kind === 'workflow' && e.data.script_generation === sg),
                'workflow events never precede the compile_and_load reply');
            wfs = await s.workflows();
            assert.deepEqual(wfs.map((w) => w.name).sort(), ['main', 'side', 'top_insp']);
            const top = wfs.find((w) => w.name === 'top_insp');
            assert.deepEqual(top.inputs, [
                { key: 'img', type: 'image', required: true },
                { key: 'cfg', type: 'json', required: false, default: '{}' }]);
            assert.deepEqual(top.outputs, [{ key: 'report', type: 'json' }]);
            await s.pump();
            const added = s.journal.slice(mark).filter((e) => e.kind === 'workflow').map((e) => e.data);
            assert.ok(added.some((e) => e.workflow === 'top_insp' && e.change === 'added'));
            assert.ok(added.some((e) => e.workflow === 'side' && e.change === 'added'));

            // main still runs; it uses hp -> used_by + health propagation.
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            rr = s.results.at(-1);
            assert.equal(rr.code, 1);
            assert.equal(rr.workflow, 'main');
            assert.equal(rr.prov.wf_seq, seq0 + 2, 'wf_seq survives the swap (per boot)');
            assert.equal(rr.prov.wf_gen, gens.main);
            wfs = await s.workflows();
            const main = wfs.find((w) => w.name === 'main');
            assert.deepEqual(main.used, ['hp']);
            assert.equal(main.health, 'ok');
            assert.equal(main.state, 'running');
            assert.equal(wfs.find((w) => w.name === 'side').health, 'unknown');
            let h = parse((await s.cmd('get_health')).data);
            assert.deepEqual(h.components.find((x) => x.kind === 'instance' && x.name === 'hp').used_by, ['main']);
            assert.ok(h.components.some((x) => x.kind === 'workflow' && x.name === 'main'));

            // hp goes link_down -> main degraded (workflow_state event).
            const m2 = s.journal.length;
            assert.equal(parse((await s.cmd('exchange_instance', { name: 'hp',
                cmd: { command: 'report', service: 3, reason: 'link_down' } })).data).rc, 0);
            await s.pump(500);
            const st = s.journal.slice(m2).filter((e) => e.kind === 'workflow_state' && e.data.workflow === 'main');
            assert.ok(st.length >= 1, 'workflow_state for main');
            assert.equal(st.at(-1).data.health, 'degraded');
            assert.equal(st.at(-1).data.reason_code, 'hp:link_down');
            h = parse((await s.cmd('get_health')).data);
            const wrow = h.components.find((x) => x.kind === 'workflow' && x.name === 'main');
            assert.equal(wrow.health, 'degraded');
            await s.cmd('exchange_instance', { name: 'hp', cmd: { command: 'report', service: 0 } });
            await s.pump(500);
            assert.equal(s.journal.filter((e) => e.kind === 'workflow_state' && e.data.workflow === 'main')
                .at(-1).data.health, 'ok', 'recovers');

            // 3. XI_WORKFLOW(main) with a required input: cmd:run carries no pack -> XI_SYS_BAD_IO.
            comp = await s.compile(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
                '#include <xi/xi_workflow.hpp>',
                'XI_WORKFLOW(main, XI_IN(image, img)) { xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true, 'wf-main compile: ' + JSON.stringify(comp.error || ''));
            wfs = await s.workflows();
            assert.equal(wfs.length, 1);
            assert.equal(wfs[0].legacy, false);
            const m3 = s.journal.length;
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            rr = s.results.at(-1);
            assert.equal(rr.code, -999006);
            assert.equal(rr.class, 'bad_io');
            assert.equal(rr.reason_code, 'missing_input:img');
            assert.equal(rr.workflow, 'main');
            const es = s.journal.slice(m3).filter((e) => e.kind === 'workflow_state' && e.data.workflow === 'main');
            assert.equal(es.at(-1).data.state, 'error', 'bad I/O -> state error');
            assert.equal((await s.workflows())[0].state, 'error');
            const removed = s.journal.slice(m3 - 50).filter((e) => e.kind === 'workflow' && e.data.change === 'removed')
                .map((e) => e.data.workflow);
            assert.ok(removed.includes('top_insp') && removed.includes('side'), 'removed on swap');

            // 4. unset declared output -> bad_io missing_output; no input -> clean.
            comp = await s.compile(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
                '#include <xi/xi_workflow.hpp>',
                'XI_WORKFLOW(main, XI_OUT(i64, n)) { xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true);
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).reason_code, 'missing_output:n');
            comp = await s.compile(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
                '#include <xi/xi_workflow.hpp>',
                'XI_WORKFLOW(main, XI_OUT(i64, n)) { wf.out.add_i64("n", 3); xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true);
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).code, 1, 'declared output written -> clean run');
            assert.equal((await s.workflows())[0].state, 'running');

            // 5. both XI_WORKFLOW(main) and an entry -> load error; old script keeps running.
            comp = await s.compile(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>',
                '#include <xi/xi_workflow.hpp>',
                'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }',
                'XI_WORKFLOW(main) { }', ''].join('\n'));
            assert.equal(comp.ok, false, 'both entries refused');
            assert.match(JSON.stringify(comp.error || ''), /both/);
            // ... and the previous (validated) script is still the one that runs.
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).code, 1, 'previous script keeps running after a refused load');
        });
    } finally {
        try { rmSync(projDir, { recursive: true, force: true }); } catch {}
    }
});

const INC = ['#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>'];

test('plugin-free backend: output workflow, strict f64, bad_io metrics, malformed tables', { timeout: 300000 }, async () => {
    const projDir = resolve(tmpdir(), `xi_wf_noplug_${Date.now()}`);
    try {
        await withBackend(async (c) => {
            await c.nextText(); // hello
            const s = session(c);
            assert.equal((await s.cmd('create_project', { folder: projDir, name: 'wfnp' })).ok, true);
            const scr = resolve(projDir, 'inspect.cpp');
            // #3: no instance, no plugin factory call, no injected run — the pack
            // plane must already be installed for the reply builder.
            let comp = await s.compile(scr, [...INC,
                'XI_WORKFLOW(main, XI_OUT(i64, n)) { wf.out.add_i64("n", 7); xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true, 'compile: ' + JSON.stringify(comp.error || ''));
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).code, 1, 'plugin-free output workflow: ' + JSON.stringify(s.results.at(-1)));

            // #5: f64 is strict — an integer literal is an I64 entry (bad_type);
            // a real is accepted. #11: a bad_io frame is not frames_ok.
            comp = await s.compile(scr, [...INC,
                'XI_WORKFLOW(main, XI_IN(f64, thr), XI_OUT(f64, echo)) {',
                '    wf.out.add_f64("echo", wf.in.get_f64("thr").value_or(-1)); xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp.ok, true, 'f64 compile: ' + JSON.stringify(comp.error || ''));
            const m0 = parse((await s.cmd('metrics')).data);
            assert.equal((await s.cmd('run', { meta: { thr: 5 } })).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).reason_code, 'bad_type:thr', 'i64 is not an f64');
            const m1 = parse((await s.cmd('metrics')).data);
            assert.equal(m1.frames_ok, m0.frames_ok, 'bad_io frame not counted ok');
            assert.equal(m1.frames_error, m0.frames_error + 1, 'bad_io frame counted as error');
            assert.equal((await s.cmd('run', { meta: { thr: 5.5 } })).ok, true);
            await s.pump(500);
            assert.equal(s.results.at(-1).code, 1, 'f64 accepted');

            // #16: malformed hand-written tables are refused at load; the
            // previous script keeps running.
            const RAW = (row, ret = '&t') => ['#include <xi/xi.hpp>', '#include <xi/xi_workflow_abi.h>',
                'static int32_t f_(const xi_trigger_view*, int64_t, xi_pack_handle* o) { *o = XI_PACK_NULL; return 0; }',
                `static const xi_wf_io io_[] = { ${row} };`,
                'static const xi_wf_desc d_[] = { { "main", io_, 1, 0, &f_ } };',
                'static const xi_wf_table t{ XI_WF_TABLE_VERSION, 1, d_ };',
                `extern "C" __declspec(dllexport) const xi_wf_table* xi_script_workflows(void) { return ${ret}; }`, ''].join('\n');
            for (const [row, ret, re] of [
                ['{ 2, XI_WF_T_I64, "x", nullptr }', '&t', /direction/],
                ['{ XI_WF_DIR_OUT, XI_WF_T_I64, "x", "3" }', '&t', /default/],
                ['{ XI_WF_DIR_IN, XI_WF_T_I64, "x", "{bad" }', '&t', /JSON/],
                ['{ XI_WF_DIR_IN, XI_WF_T_I64, "x", nullptr }', 'nullptr', /null/],
            ]) {
                comp = await s.compile(scr, RAW(row, ret));
                assert.equal(comp.ok, false, 'malformed table refused: ' + row + ' ' + ret);
                assert.match(JSON.stringify(comp.error || comp.data || ''), re);
                assert.equal((await s.cmd('run', { meta: { thr: 1.5 } })).ok, true);
                await s.pump(400);
                assert.equal(s.results.at(-1).code, 1, 'previous script still runs');
            }
        });
    } finally {
        try { rmSync(projDir, { recursive: true, force: true }); } catch {}
    }
});

function groupProject(dir, overflow, order) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'inspect.cpp'), '#include <xi/xi.hpp>\nXI_SCRIPT_EXPORT void xi_inspect_entry(int64_t){}\n');
    writeFileSync(resolve(dir, 'project.json'), JSON.stringify({
        name: 'wfpar', script: 'inspect.cpp',
        parallelism: {
            dispatch_threads: 4,
            groups: [{ name: 'g', max_parallel: 2, queue_depth: 2, overflow, result_order: order }],
            default_group: 'g',
        },
    }, null, 2));
}

const SLOW = ['#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_use.hpp>',
    '#include <chrono>', '#include <thread>',
    'XI_INSPECT_ENTRY(t, frame) { (void)t;',
    '    std::this_thread::sleep_for(std::chrono::milliseconds(8 + (frame * 7) % 9));',
    '    xi::result(1, "ok"); }', ''].join('\n');

test('parallel emission + overflow: wf_seq unique + gapless, journal == WS; dependency removal; hot swap', { timeout: 600000 }, async () => {
    const root = resolve(tmpdir(), `xi_wf_par_${Date.now()}`);
    try {
        await withBackend(async (c) => {
            await c.nextText(); // hello
            const s = session(c);
            assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow_state', 'run_result'] })).ok, true);
            for (const [overflow, order] of [['drop_oldest', 'completion'], ['drop_newest', 'arrival']]) {
                const dir = resolve(root, overflow);
                groupProject(dir, overflow, order);
                assert.equal((await s.cmd('open_project', { folder: dir })).ok, true, 'open ' + overflow);
                const comp = await s.compile(resolve(dir, 'inspect.cpp'), SLOW);
                assert.equal(comp.ok, true, 'compile: ' + JSON.stringify(comp.error || ''));
                const r0 = s.results.length, j0 = s.journal.length;
                assert.equal((await s.cmd('set_timer_fps', { fps: 1000 })).ok, true);
                await s.pump(400);
                assert.equal((await s.workflows())[0].state, 'running', 'main running while started');
                await s.pump(1200);
                assert.equal((await s.cmd('set_timer_fps', { fps: 0 })).ok, true);
                await s.pump(800);
                const ws = s.results.slice(r0).filter((r) => r.workflow === 'main');
                const jr = s.journal.slice(j0).filter((e) => e.kind === 'run_result' && e.data.workflow === 'main')
                    .map((e) => e.data);
                assert.ok(ws.length > 10, `${overflow}: enough results (${ws.length})`);
                assert.ok(ws.some((r) => r.class === 'dropped'), `${overflow}: overflow produced drops`);
                for (const [label, list] of [['ws', ws], ['journal', jr]]) {
                    const seqs = list.map((r) => r.prov.wf_seq);
                    const sorted = [...seqs].sort((a, b) => a - b);
                    assert.equal(new Set(seqs).size, seqs.length, `${overflow}/${label}: wf_seq unique`);
                    for (let i = 1; i < sorted.length; ++i)
                        assert.equal(sorted[i], sorted[i - 1] + 1, `${overflow}/${label}: wf_seq gapless after sorting`);
                }
                assert.deepEqual(jr.map((r) => r.prov.wf_seq).sort((a, b) => a - b),
                    ws.map((r) => r.prov.wf_seq).sort((a, b) => a - b), `${overflow}: journal and WS carry the same wf_seqs`);
                // Drops carry the decided generation (no swap here: the run's).
                const gen = (await s.workflows())[0].wf_gen;
                assert.ok(ws.filter((r) => r.class === 'dropped').every((r) => r.prov.wf_gen === gen), 'drop wf_gen');
                assert.equal((await s.workflows())[0].state, 'running', 'lanes stay up');
            }

            // #6: continuous hot swap — after the recompile resumes dispatch, the
            // published state is `running` again (journal + list).
            assert.equal((await s.cmd('set_timer_fps', { fps: 50 })).ok, true);
            await s.pump(500);
            const dir = resolve(root, 'drop_newest');
            const comp = await s.compile(resolve(dir, 'inspect.cpp'), SLOW.replace('"ok"', '"ok2"'));
            assert.equal(comp.ok, true);
            await s.pump(800);
            const last = s.journal.filter((e) => e.kind === 'workflow_state' && e.data.workflow === 'main').at(-1);
            assert.equal(last.data.state, 'running', 'journal: running after a hot swap');
            assert.equal((await s.workflows())[0].state, 'running', 'list: running after a hot swap');
            assert.equal((await s.cmd('set_timer_fps', { fps: 0 })).ok, true);
            await s.pump(300);

            // #2 / #15: removing a used instance degrades the workflow
            // (dependency_missing); recreating the name does not inherit.
            assert.equal((await s.cmd('create_instance', { name: 'hp', plugin: 'health_probe' })).ok, true);
            assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
            let comp2 = await s.compile(resolve(dir, 'inspect.cpp'), [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_script_pack.hpp>',
                'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;',
                '    xi::ScriptPackBuilder b; b.add_i64("n", 1);',
                '    auto out = xi::use("hp").process(b.seal()); (void)out; xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp2.ok, true);
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            let main = (await s.workflows())[0];
            assert.deepEqual(main.used, ['hp']);
            assert.equal(main.health, 'ok');
            assert.equal((await s.cmd('remove_instance', { name: 'hp' })).ok, true);
            await s.pump(500);
            main = (await s.workflows())[0];
            assert.equal(main.health, 'degraded', 'removed dependency -> degraded');
            assert.equal(main.reason_code, 'hp:dependency_missing');
            const js = s.journal.filter((e) => e.kind === 'workflow_state' && e.data.workflow === 'main').at(-1);
            assert.equal(js.data.reason_code, 'hp:dependency_missing', 'journaled');
            assert.equal((await s.cmd('create_instance', { name: 'hp', plugin: 'health_probe' })).ok, true);
            assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
            await s.pump(300);
            main = (await s.workflows())[0];
            assert.equal(main.reason_code, 'hp:dependency_missing', 'a recreated name does not inherit the relation');
            let h = parse((await s.cmd('get_health')).data);
            assert.deepEqual(h.components.find((x) => x.kind === 'instance' && x.name === 'hp').used_by, ['main'],
                'used_by names the trace entries by name (old entry retired)');
            assert.equal(h.components.find((x) => x.kind === 'workflow' && x.name === 'main').health, 'degraded');
            // The next script swap rebuilds the trace.
            comp2 = await s.compile(resolve(dir, 'inspect.cpp'), [
                '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_script_pack.hpp>',
                'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;',
                '    xi::ScriptPackBuilder b; b.add_i64("n", 2);',
                '    auto out = xi::use("hp").process(b.seal()); (void)out; xi::result(1, "ok"); }', ''].join('\n'));
            assert.equal(comp2.ok, true);
            assert.equal((await s.workflows())[0].health, 'unknown', 'trace reset on swap');
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            main = (await s.workflows())[0];
            assert.equal(main.health, 'ok', 'rebuilt trace -> ok');
            assert.deepEqual(main.used, ['hp']);
        });
    } finally {
        try { rmSync(root, { recursive: true, force: true }); } catch {}
    }
});

test('shutdown under health churn exits cleanly (reconciler joined before the journal closes)', { timeout: 300000 }, async () => {
    const projDir = resolve(tmpdir(), `xi_wf_shut_${Date.now()}`);
    const { child, port } = await spawnBackend([]);
    let err = '';
    child.stderr.on('data', (d) => { err += d.toString(); });
    const exited = new Promise((res) => child.once('exit', (code) => res(code)));
    let c;
    for (let i = 0; i < 30; ++i) {
        await sleep(100); c = new Client(`ws://127.0.0.1:${port}`);
        try { await c.opened(); break; } catch { try { c.close(); } catch {} c = null; }
    }
    assert.ok(c, 'connected');
    try {
        await c.nextText(); // hello
        const s = session(c);
        assert.equal((await s.cmd('create_project', { folder: projDir, name: 'wfshut' })).ok, true);
        assert.equal((await s.cmd('create_instance', { name: 'hp', plugin: 'health_probe' })).ok, true);
        assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
        const comp = await s.compile(resolve(projDir, 'inspect.cpp'), [
            '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_script_pack.hpp>',
            'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;',
            '    xi::ScriptPackBuilder b; b.add_i64("n", 1);',
            '    auto out = xi::use("hp").process(b.seal()); (void)out; xi::result(1, "ok"); }', ''].join('\n'));
        assert.equal(comp.ok, true);
        assert.equal((await s.cmd('subscribe_events', { kinds: ['workflow_state', 'instance_state'] })).ok, true);
        assert.equal((await s.cmd('set_timer_fps', { fps: 200 })).ok, true);
        await s.pump(300);
        // A plugin thread reports non-stop: every report posts a workflow reconcile.
        await s.cmd('exchange_instance', { name: 'hp', cmd: { command: 'spam', on: true, flip: true } });
        await s.pump(500);
        c.send({ type: 'cmd', id: 99999, name: 'shutdown', args: {} });
        const code = await Promise.race([exited, sleep(30000).then(() => 'timeout')]);
        assert.notEqual(code, 'timeout', 'backend exited');
        assert.match(err, /shutdown complete/, 'clean shutdown path');
        assert.doesNotMatch(err, /crash|access violation|minidump/i);
    } finally {
        try { c.close(); } catch {}
        if (child.exitCode === null) { child.kill(); await sleep(100); }
        try { rmSync(projDir, { recursive: true, force: true }); } catch {}
    }
});
