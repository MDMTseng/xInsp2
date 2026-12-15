// Shared by the workflow ws tests: one command/event session on a Client, and a
// project written from JS objects.

import assert from 'node:assert/strict';
import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const parse = (d) => (typeof d === 'string' ? JSON.parse(d) : d);
export const slash = (p) => p.replace(/\\/g, '/');

export function session(c) {
    let nextId = 5000;
    const results = [], journal = [];
    const take = (m) => {
        if (m.type === 'event' && m.name === 'run_result') results.push(m.data);
        if (m.type === 'event' && m.name === 'journal' && m.data) journal.push(m.data);
    };
    async function raw(name, args = {}, ms = 170000) {
        const id = ++nextId;
        c.send({ type: 'cmd', id, name, args });
        for (;;) {
            const m = await c.nextText(ms);
            take(m);
            if (m.type === 'rsp' && m.id === id) return m;
        }
    }
    async function cmd(name, args = {}) {
        const r = await raw(name, args);
        assert.equal(r.ok, true, `${name}: ${JSON.stringify(r.error || '').slice(0, 2500)}`);
        return r.data === undefined || r.data === '' ? {} : parse(r.data);
    }
    async function pump(ms = 300) {
        await sleep(ms);
        for (const m of c.drainText()) take(m);
    }
    async function until(f, ms = 15000, what = 'condition') {
        for (const t0 = Date.now(); Date.now() - t0 < ms;) {
            const v = f();
            if (v) return v;
            await pump(30);
        }
        assert.fail('timeout: ' + what);
    }
    // cmd:run with `meta`, then its run_result.
    async function run(meta) {
        const { run_id } = await cmd('run', { meta });
        return until(() => results.find((r) => r.run_id === run_id), 60000, 'run_result ' + JSON.stringify(meta));
    }
    const workflows = async () => Object.fromEntries((await cmd('list_workflows')).workflows.map((w) => [w.name, w]));
    const pool = async () => {
        const d = await cmd('image_pool_stats');
        return { handles: d.total.handles, packs: d.packs_live };
    };
    return { raw, cmd, pump, until, run, workflows, pool, results, journal };
}

export function writeProject(dir, instances, extra, script) {
    for (const [name, inst] of Object.entries(instances)) {
        mkdirSync(join(dir, 'instances', name), { recursive: true });
        writeFileSync(join(dir, 'instances', name, 'instance.json'), JSON.stringify(inst));
    }
    writeFileSync(join(dir, 'project.json'), JSON.stringify({
        name: 'wf_calls', script: 'inspect.cpp',
        instances: Object.entries(instances).map(([name, i]) => ({ name, plugin: i.plugin })), ...extra,
    }, null, 2));
    writeFileSync(join(dir, 'inspect.cpp'), script);
}
export async function open(s, dir) {
    await s.cmd('open_project', { folder: slash(dir) });
    return s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
}
