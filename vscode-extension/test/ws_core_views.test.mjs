// ws_core_views.test.mjs — the Instances / Workflows / instance-settings view models
// (src/coreState.ts, src/instanceConfig.ts) against a live backend: the payloads the
// extension reads, the writes the settings page sends, and what an observer gets.
//
// Run: node --experimental-strip-types --test test/ws_core_views.test.mjs
// (needs a Release backend + toolbox/health_probe + mock_camera; XINSP_BACKEND_EXE overrides the exe)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { Client, spawnBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';
import * as M from '../src/coreState.ts';
import * as C from '../src/instanceConfig.ts';

function session(c) {
    let id = 0;
    const journal = [];
    const take = (m) => { if (m.type === 'event' && m.name === 'journal') journal.push(m.data); };
    return {
        journal,
        async cmd(name, args = {}) {
            const want = ++id;
            c.send({ type: 'cmd', id: want, name, args });
            for (;;) {
                const m = await c.nextText(120000);
                take(m);
                if (m.type === 'rsp' && m.id === want) return m;
            }
        },
        async ok(name, args) {
            const r = await this.cmd(name, args);
            assert.equal(r.ok, true, `${name}: ${r.error}`);
            return r.data;
        },
        async until(fn, what) {
            for (let i = 0; i < 100; i++) {
                for (const m of c.drainText()) take(m);
                const v = await fn();
                if (v) return v;
                await sleep(50);
            }
            assert.fail(`timed out: ${what}`);
        },
    };
}

const SCRIPT = [
    '#include <xi/xi.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_workflow.hpp>',
    'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;',
    '  xi::ScriptPackBuilder b; b.add_i64("n", 1); (void)xi::use("hp").process(b.seal()); xi::result(1, "ok"); }',
    'XI_WORKFLOW(top, XI_IN(image, img), XI_OUT(json, report)) { wf.out.add_str("report", "{}"); xi::result(1, "ok"); }', ''].join('\n');

test('view models on a live backend', { timeout: 300000 }, async () => {
    const root = tmpProject('core_views');
    const machine = join(root, 'machine'), project = join(root, 'p');
    mkdirSync(machine, { recursive: true });
    const { child, port } = await spawnBackend([`--machine-dir=${machine}`], { stdout: 'ignore' });
    const c = new Client(`ws://127.0.0.1:${port}`), o = new Client(`ws://127.0.0.1:${port}/?role=observer`);
    try {
        await Promise.all([c.opened(), o.opened()]);
        const s = session(c);
        await s.ok('subscribe_events', { kinds: ['instance_state', 'workflow', 'workflow_state', 'lifecycle', 'config'] });
        await s.ok('create_project', { folder: project, name: 'p' });
        await s.ok('create_instance', { name: 'hp', plugin: 'health_probe' });
        await s.ok('create_instance', { name: 'cam0', plugin: 'mock_camera' });
        await s.ok('set_instance_def', { name: 'hp', def: {} });

        // Instance rows: snapshot, then the journal alone moves the view.
        const rows = M.instanceRows(await s.ok('get_health'));
        assert.equal(M.instanceView(rows.get('hp'), 'health_probe', '', []).description, 'health_probe');
        const mark = s.journal.length;
        await s.ok('exchange_instance', { name: 'hp', cmd: { command: 'report', service: 3, reason: 'link_down', detail: 'no carrier' } });
        await s.until(() => s.journal.slice(mark).some((e) => e.kind === 'instance_state' && e.data.service !== 'ok'), 'instance_state');
        for (const e of s.journal.slice(mark)) if (e.kind === 'instance_state') M.applyInstanceEvent(rows, e.data);
        assert.equal(M.instanceBadge(rows.get('hp')), 'Unavailable: link_down');

        // Workflows: list, then degraded through the used instance.
        writeFileSync(join(project, 'inspect.cpp'), SCRIPT);
        await s.ok('compile_and_load', { path: join(project, 'inspect.cpp') });
        let wfs = M.parseWorkflows(await s.ok('list_workflows'));
        assert.deepEqual(wfs.map((w) => w.name).sort(), ['main', 'top']);
        assert.equal(M.workflowDetails(wfs.find((w) => w.name === 'top')).find((d) => d.id === 'inputs').description, 'img: image (required)');
        await s.ok('run');
        await s.until(() => s.journal.some((e) => e.kind === 'workflow_state' && M.applyWorkflowEvent(wfs, e.data)
            && wfs.find((w) => w.name === 'main').health === 'degraded'), 'main degraded');
        assert.match(M.workflowView(wfs.find((w) => w.name === 'main')).description, /Degraded: hp:link_down/);
        assert.deepEqual(M.usedByMap(wfs).get('hp'), ['main']);

        // Settings page: machine edit, project edit, clear one key.
        const layers = async () => C.parseLayers(await s.ok('get_instance_def', { name: 'cam0', layers: true })).layers;
        const row = async (k) => C.settingRows(await layers()).find((r) => r.label === k);
        const edit = async (layer, key, value) => s.ok('set_instance_def',
            { name: 'cam0', layer, def: C.buildDef(layer, (await layers()).project, [{ path: [key], value }]) });
        await edit('machine', 'fps', 33);
        await edit('project', 'gain', 2);
        let fps = await row('fps');
        assert.deepEqual([fps.project, fps.effective, fps.overridden], [10, 33, true]);
        assert.equal((await row('gain')).overridden, false);
        await s.ok('save_instance_config', { name: 'cam0' });

        // Collision + orphan warnings on reopen; a machine save without edits re-confirms.
        const open = async () => {
            await s.ok('close_project');
            await s.ok('open_project', { folder: project });
            return M.parseWarnings(await s.ok('open_project_warnings'));
        };
        assert.deepEqual(await open(), []);
        await s.ok('close_project');
        const ij = join(project, 'instances', 'cam0', 'instance.json');
        const doc = JSON.parse(readFileSync(ij, 'utf8'));
        doc.config.fps = 12;
        writeFileSync(ij, JSON.stringify(doc));
        writeFileSync(join(machine, 'overrides', 'ghost.json'),
            JSON.stringify({ schema: 'xi.machine-override/1', instance: 'ghost', plugin: 'mock_camera', patch: { fps: 1 }, base: {} }));
        await s.ok('open_project', { folder: project });
        const ws = M.parseWarnings(await s.ok('open_project_warnings'));
        assert.deepEqual(ws.map((w) => [w.kind, w.instance, w.key]).sort(), [['collision', 'cam0', 'fps'], ['orphan', 'ghost', undefined]]);
        assert.equal((await row('fps')).effective, 33);
        await s.ok('set_instance_def', { name: 'cam0', layer: 'machine', def: {} });
        await s.ok('clear_override', { instance: 'ghost' });
        assert.deepEqual(await open(), []);
        await s.ok('clear_override', { instance: 'cam0', keys: [(await row('fps')).clearKey] });
        fps = await row('fps');
        assert.deepEqual([fps.effective, fps.overridden], [12, false]);

        // History: the stored def is readable by its hash; diff, then roll back.
        let hist = C.historyRows(await s.ok('history', { instance: 'cam0', limit: 50 }), 'mock_camera');
        const first = hist.at(-1);
        assert.equal(first.action, 'Created');
        assert.equal(first.blocked, '');
        assert.ok(hist.some((h) => h.layer === 'machine') && hist[0].current);
        const { machine_dir } = await s.ok('machine_info');
        const blob = readFileSync(join(machine_dir, 'history', 'defs', `${first.hash}.json`));
        assert.equal(createHash('sha256').update(blob).digest('hex'), first.hash);
        const diff = C.diffDefs(JSON.parse(blob), (await layers()).effective);
        assert.deepEqual(diff.map((d) => [d.label, d.then, d.now]).sort(), [['fps', 10, 12], ['gain', 1, 2]]);
        const rec = (await s.ok('audit_tail', { n: 2000 })).records.find((r) => r.type === 'config' && r.def_gen === first.gen && r.target === 'cam0');
        assert.deepEqual(C.diffDefs(rec.new, JSON.parse(blob)), [], 'the audit fallback holds the same def');
        assert.deepEqual((await s.ok('get_history_def', { instance: 'cam0', gen: first.gen })).def, JSON.parse(blob));
        // Rollback with an override in place: fps goes back in the override, gain in the
        // project, and it holds after a save and reopen.
        await edit('machine', 'fps', 33);
        const done = await s.ok('rollback', { instance: 'cam0', to_gen: first.gen });
        assert.match(C.rollbackDone(first.gen, done.layer), /machine override is on disk/);
        await s.ok('save_instance_config', { name: 'cam0' });
        await open();
        fps = await row('fps');
        assert.deepEqual([fps.project, fps.machine, fps.effective], [12, 10, 10]);
        assert.equal((await row('gain')).project, 1);
        assert.deepEqual(C.diffDefs(JSON.parse(blob), (await layers()).effective), []);
        hist = C.historyRows(await s.ok('history', { instance: 'cam0', limit: 50 }), 'mock_camera');
        const back = hist.find((h) => h.action === 'Rolled back');
        assert.deepEqual([back.layer, back.persisted], ['both', true]);
        assert.match(hist.at(-1).blocked, /Same settings/);
        await s.until(() => s.journal.some((e) => e.kind === 'config' && e.data.op === 'rollback' && e.data.target === 'cam0'), 'config event');

        // Observer: everything the views read, none of what they hide.
        const ob = session(o);
        for (const [n, a] of [['get_health'], ['list_workflows'], ['open_project_warnings'], ['list_instances'],
            ['get_instance_def', { name: 'cam0', layers: true }],
            ['subscribe_events', { kinds: ['instance_state', 'workflow', 'workflow_state', 'lifecycle', 'config'] }]]) await ob.ok(n, a);
        for (const n of ['history', 'get_history_def', 'rollback', 'clear_override', 'set_instance_def']) {
            const r = await ob.cmd(n, { instance: 'cam0', name: 'cam0' });
            assert.equal(r.ok, false, n);
            assert.equal(M.isUnknownCommand(r), false, `${n}: refused, not missing`);
        }
        assert.equal(M.isUnknownCommand(await s.cmd('no_such_command')), true);
    } finally {
        c.close(); o.close();
        if (child.exitCode === null) { child.kill(); await sleep(300); }
        rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
});
