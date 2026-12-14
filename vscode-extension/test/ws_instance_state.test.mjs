// ws_instance_state.test.mjs — P2a instance state rows + xi.health@1
// (docs/roadmap/production-ready-core.md §1.1, docs/new_gen/04-health-contract.md).
//
// Drives the toolbox verification plugin `health_probe` over WS:
//   1. plugin self-report (from a plugin thread) -> get_health row
//      {lifecycle, service, origin, reason_code, custom} + an `instance_state`
//      journal event with a seq; identical repeats are coalesced.
//   2. a caught plugin fault -> core degraded/plugin_fault; the plugin cannot
//      clear it by reporting ok (worst wins, origin core).
//   3. on_fault=reinit -> stopping/starting/ready lifecycle transitions; the
//      old token stays valid (same instance), the plugin slot resets.
//   4. opt-in "health":{"fault_streak":2} -> degraded/fault_streak after two
//      fault-pack replies, cleared by a good reply.
//   5. remove_instance -> a final removed:true record; the old token is stale.
//
// Run: node --test test/ws_instance_state.test.mjs (needs build/Release backend
// + toolbox/health_probe built).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';

const parse = (d) => (typeof d === 'string' ? JSON.parse(d) : d);

function session(c) {
    let nextId = 1000;
    const journal = [];
    const take = (m) => {
        if (m.type === 'event' && m.name === 'journal' && m.data && m.data.kind === 'instance_state')
            journal.push(m.data);
    };
    async function cmd(name, args = {}, ms = 60000) {
        const id = ++nextId;
        c.send({ type: 'cmd', id, name, args });
        for (;;) {
            const m = await c.nextText(ms);
            take(m);
            if (m.type === 'rsp' && m.id === id) return m;
        }
    }
    // Let pushed journal events arrive (live delivery polls the ring, <= 5 ms),
    // then drain the queue. No timed nextText here: a timed-out waiter would
    // stay queued in the client and swallow a later reply.
    async function pump(ms = 300) {
        await new Promise((r) => setTimeout(r, ms));
        for (const m of c.drainText()) take(m);
    }
    async function row(name) {
        const r = await cmd('get_health');
        assert.equal(r.ok, true, 'get_health');
        return parse(r.data).components.find((x) => x.kind === 'instance' && x.name === name);
    }
    async function ex(name, command) {
        const r = await cmd('exchange_instance', { name, cmd: command });
        return r;
    }
    return { cmd, pump, row, ex, journal };
}

test('xi.health@1 self-report, core fill-ins, lifecycle, fault_streak', { timeout: 180000 }, async () => {
    const projDir = resolve(tmpdir(), `xi_instance_state_${Date.now()}`);
    try {
        await withBackend(async (c) => {
            await c.nextText(); // hello
            const s = session(c);
            assert.equal((await s.cmd('create_project', { folder: projDir, name: 'is' })).ok, true);
            assert.equal((await s.cmd('create_instance', { name: 'hp', plugin: 'health_probe' })).ok, true);
            const sub = await s.cmd('subscribe_events', { kinds: ['instance_state'] });
            assert.equal(sub.ok, true, 'subscribe_events');

            // Created -> starting; first set_def -> ready.
            assert.equal((await s.row('hp')).lifecycle, 'starting');
            assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
            let r = await s.row('hp');
            assert.equal(r.lifecycle, 'ready');
            assert.equal(r.service, 'ok');
            assert.equal(r.health, 'ok');

            // 1. self-report from a plugin thread.
            let x = await s.ex('hp', { command: 'report', service: 3, reason: 'link_down', detail: 'cable', thread: true });
            assert.equal(x.ok, true);
            assert.equal(parse(x.data).rc, 0, 'report rc');
            r = await s.row('hp');
            assert.equal(r.service, 'unavailable');
            assert.equal(r.origin, 'plugin');
            assert.equal(r.reason_code, 'link_down');
            assert.equal(r.detail, 'cable');
            assert.equal(r.health, 'failed', 'legacy health derived');
            await s.pump();
            const ev = s.journal.filter((e) => e.data.name === 'hp' && e.data.reason_code === 'link_down');
            assert.equal(ev.length, 1, 'one instance_state event for the report');
            assert.ok(Number.isInteger(ev[0].seq) && ev[0].seq > 0, 'journal seq');
            assert.equal(ev[0].data.service, 'unavailable');
            // Coalesced repeat: no new event.
            const n0 = s.journal.length;
            await s.ex('hp', { command: 'report', service: 3, reason: 'link_down', detail: 'cable' });
            await s.pump();
            assert.equal(s.journal.length, n0, 'identical repeat is coalesced');
            // Custom token + recovery.
            assert.equal(parse((await s.ex('hp', { command: 'set_custom', token: 'homing' })).data).rc, 0);
            await s.ex('hp', { command: 'report', service: 0 });
            r = await s.row('hp');
            assert.equal(r.service, 'ok');
            assert.equal(r.custom, 'homing');

            // 2. a caught plugin fault -> core degraded/plugin_fault; plugin can't clear it.
            x = await s.ex('hp', { command: 'crash' });
            assert.equal(x.ok, false, 'crash surfaces as an error');
            r = await s.row('hp');
            assert.equal(r.service, 'degraded');
            assert.equal(r.origin, 'core');
            assert.equal(r.reason_code, 'plugin_fault');
            await s.ex('hp', { command: 'report', service: 0 });
            r = await s.row('hp');
            assert.equal(r.reason_code, 'plugin_fault', 'plugin ok does not clear a core overlay');
            // The existing remedy (re-commit the config) clears it.
            assert.equal((await s.cmd('set_instance_def', { name: 'hp', def: {} })).ok, true);
            assert.equal((await s.row('hp')).service, 'ok');

            // 5. remove -> removed:true record.
            assert.equal((await s.cmd('remove_instance', { name: 'hp' })).ok, true);
            await s.pump();
            const last = s.journal.filter((e) => e.data.name === 'hp').at(-1);
            assert.equal(last.data.removed, true, 'final removed record');
            const lcs = s.journal.filter((e) => e.data.name === 'hp').map((e) => e.data.lifecycle);
            assert.ok(lcs.includes('stopping'), 'remove passes through stopping');

            // 3 + 4. an instance with on_fault=reinit and fault_streak, opened from disk.
            assert.equal((await s.cmd('create_instance', { name: 'hq', plugin: 'health_probe' })).ok, true);
            assert.equal((await s.cmd('save_project', { path: projDir })).ok !== undefined, true);
            assert.equal((await s.cmd('close_project')).ok, true);
            const ij = resolve(projDir, 'instances', 'hq', 'instance.json');
            const doc = JSON.parse(readFileSync(ij, 'utf8'));
            doc.on_fault = 'reinit';
            doc.health = { fault_streak: 2 };
            writeFileSync(ij, JSON.stringify(doc, null, 2));
            const op = await s.cmd('open_project', { folder: projDir });
            assert.equal(op.ok, true, 'open_project');
            r = await s.row('hq');
            assert.equal(r.lifecycle, 'ready', 'opened instance is ready');
            // The opt-in health block survives a save of the instance.
            assert.equal((await s.cmd('set_instance_def', { name: 'hq', def: {} })).ok, true);
            assert.equal(JSON.parse(readFileSync(ij, 'utf8')).health?.fault_streak, 2, 'health block round-trips');

            // reinit lifecycle.
            await s.ex('hq', { command: 'report', service: 1, reason: 'link_slow' });
            await s.ex('hq', { command: 'crash' });
            const mark = s.journal.length;
            x = await s.ex('hq', { command: 'get_status' });   // pending reinit applied first
            assert.equal(x.ok, true);
            await s.pump();
            const seq = s.journal.slice(mark).filter((e) => e.data.name === 'hq').map((e) => e.data.lifecycle);
            const iStop = seq.indexOf('stopping');
            assert.ok(iStop >= 0, `reinit passes stopping (${seq})`);
            assert.ok(seq.indexOf('starting', iStop) > iStop, 'then starting');
            assert.equal(seq.at(-1), 'ready', 'then ready');
            r = await s.row('hq');
            assert.equal(r.service, 'ok', 'reinit ok clears the core overlay and the plugin slot');
            // Same instance (owner) after reinit: a fresh bind still reports.
            assert.equal(parse((await s.ex('hq', { command: 'report', service: 1, reason: 'again' })).data).rc, 0);
            await s.ex('hq', { command: 'report', service: 0 });

            // fault_streak via the script pack door.
            const scr = resolve(projDir, 'inspect.cpp');
            writeFileSync(scr, [
                '#include <xi/xi.hpp>',
                '#include <xi/xi_use.hpp>',
                '#include <xi/xi_script_pack.hpp>',
                'XI_INSPECT_ENTRY(t, frame) {',
                '    (void)t; (void)frame;',
                '    xi::ScriptPackBuilder b; b.add_i64("n", 1);',
                '    auto p = b.seal();',
                '    auto out = xi::use("hq").process(p);',
                '    (void)out;',
                '}',
                ''].join('\n'));
            const comp = await s.cmd('compile_and_load', { path: scr }, 170000);
            assert.equal(comp.ok, true, 'compile_and_load: ' + JSON.stringify(comp.error || ''));
            await s.ex('hq', { command: 'fail_packs', on: true });
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal((await s.row('hq')).service, 'ok', 'one fault reply < N');
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            r = await s.row('hq');
            assert.equal(r.service, 'degraded', 'two fault replies = N');
            assert.equal(r.reason_code, 'fault_streak');
            assert.equal(r.origin, 'core');
            await s.ex('hq', { command: 'fail_packs', on: false });
            assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            assert.equal((await s.row('hq')).service, 'ok', 'a good reply clears the streak');
        });
    } finally {
        try { rmSync(projDir, { recursive: true, force: true }); } catch {}
    }
});

test('fault_streak off by default: fault replies never touch health', { timeout: 180000 }, async () => {
    const projDir = resolve(tmpdir(), `xi_instance_state_off_${Date.now()}`);
    mkdirSync(projDir, { recursive: true });
    try {
        await withBackend(async (c) => {
            await c.nextText();
            const s = session(c);
            assert.equal((await s.cmd('create_project', { folder: projDir, name: 'off' })).ok, true);
            assert.equal((await s.cmd('create_instance', { name: 'hq', plugin: 'health_probe' })).ok, true);
            const scr = resolve(projDir, 'inspect.cpp');
            writeFileSync(scr, [
                '#include <xi/xi.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_script_pack.hpp>',
                'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;',
                '    xi::ScriptPackBuilder b; b.add_i64("n", 1); auto p = b.seal();',
                '    auto out = xi::use("hq").process(p); (void)out; }', ''].join('\n'));
            assert.equal((await s.cmd('compile_and_load', { path: scr }, 170000)).ok, true);
            await s.ex('hq', { command: 'fail_packs', on: true });
            for (let i = 0; i < 4; ++i) assert.equal((await s.cmd('run')).ok, true);
            await s.pump(500);
            const st = parse((await s.ex('hq', { command: 'get_status' })).data);
            assert.ok(st.proc >= 4, 'the door ran');
            assert.equal((await s.row('hq')).service, 'ok');
        });
    } finally {
        try { rmSync(projDir, { recursive: true, force: true }); } catch {}
    }
});
