// ws_plugin_control.test.mjs — P3 (docs/roadmap/production-ready-core.md §5, §4.2c):
// xi.control@1 (a plugin issues backend commands), xi.events@1 (in-process event
// subscription) and packs attached to run results with xi::result_attach, all driven
// through the toolbox verification plugin `control_probe`.
//
// Run: node --test test/ws_plugin_control.test.mjs (needs build/Release backend
// + toolbox control_probe, config_swap_probe).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { Client, backendExe, spawnBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const parse = (d) => (typeof d === 'string' ? JSON.parse(d) : d);
const slash = (p) => p.replace(/\\/g, '/');
const EDEADLK = -3;

function session(c) {
    let nextId = 9000;
    const results = [];
    async function raw(name, args = {}, ms = 170000) {
        const id = ++nextId;
        c.send({ type: 'cmd', id, name, args });
        for (;;) {
            const m = await c.nextText(ms);
            if (m.type === 'event' && m.name === 'run_result') results.push(m.data);
            if (m.type === 'rsp' && m.id === id) return m;
        }
    }
    async function cmd(name, args = {}) {
        const r = await raw(name, args);
        assert.equal(r.ok, true, `${name}: ${JSON.stringify(r.error || '').slice(0, 2500)}`);
        return r.data === undefined || r.data === '' ? {} : parse(r.data);
    }
    const ex = (name, command) => cmd('exchange_instance', { name, cmd: command });
    const status = (name = 'cp') => ex(name, { command: 'get_status' });
    async function until(f, what, ms = 20000) {
        for (const t0 = Date.now(); Date.now() - t0 < ms;) {
            const v = await f();
            if (v) return v;
            await sleep(20);
        }
        assert.fail('timeout: ' + what);
    }
    const stats = async () => {
        const d = await cmd('image_pool_stats');
        return { handles: d.total.handles, packs: d.packs_live };
    };
    const journal = async () => (await cmd('dispatch_stats')).journal;
    async function runs(n) {
        const first = results.length;
        for (let i = 0; i < n; i++) {
            await cmd('run', {});
            if (i % 5 === 4) await sleep(20);   // a tiny test ring: let the journal writer keep up
        }
        await until(async () => { await cmd('ping'); return results.length >= first + n; }, n + ' run results', 60000);
        return results.slice(first);
    }
    return { raw, cmd, ex, status, until, stats, journal, runs, results };
}

// Backend with its own machine dir (optional events.json); returns stderr + exit code.
async function backend(fn, eventsJson, args = []) {
    const machine = tmpProject('xi-machine-');
    if (eventsJson) writeFileSync(join(machine, 'events.json'), JSON.stringify(eventsJson));
    const { child, port } = await spawnBackend(['--machine-dir=' + machine, ...args]);
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    const exited = new Promise((r) => child.once('exit', (code) => r(code)));
    const c = new Client(`ws://127.0.0.1:${port}`);
    try {
        await c.opened();
        await c.nextText();   // hello
        await fn(session(c), c);
        if (child.exitCode === null) c.send({ type: 'cmd', id: 1, name: 'shutdown', args: {} });
        const code = await Promise.race([exited, sleep(30000).then(() => 'hang')]);
        return { err, code, records: journalRecords(machine) };
    } finally {
        c.close();
        child.kill();
    }
}

// Everything the journal of a machine dir has on disk, by seq.
function journalRecords(machine) {
    const dir = join(machine, 'events');
    return readdirSync(dir).filter((f) => f.endsWith('.jsonl'))
        .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)))
        .sort((a, b) => a.seq - b.seq);
}

// control_probe as a machine provider (autoloaded, survives project switches) named
// "@auto:mprobe", with `def` applied at startup. Returns the backend arguments.
const MP = '@auto:mprobe';
function machineProvider(def) {
    const src = resolve(dirname(fileURLToPath(import.meta.url)), '../../toolbox/control_probe');
    const dir = tmpProject('pc-mp-');
    mkdirSync(join(dir, 'mprobe'));
    copyFileSync(join(src, 'xi-control_probe.dll'), join(dir, 'mprobe', 'mprobe.dll'));
    const manifest = JSON.parse(readFileSync(join(src, 'plugin.json'), 'utf8'));
    writeFileSync(join(dir, 'mprobe', 'plugin.json'), JSON.stringify({ ...manifest, name: 'mprobe', dll: 'mprobe.dll', lib: true, autoload: true }));
    writeFileSync(join(dir, 'lib.json'), JSON.stringify({ mprobe: def }));
    return ['--plugins-dir=' + dir, '--autoload-lib', '--lib-config', join(dir, 'lib.json')];
}

function project(prefix, instances, script) {
    const dir = tmpProject(prefix);
    for (const [name, plugin] of Object.entries(instances)) {
        mkdirSync(join(dir, 'instances', name), { recursive: true });
        writeFileSync(join(dir, 'instances', name, 'instance.json'), JSON.stringify({ plugin, config: {} }));
    }
    writeFileSync(join(dir, 'project.json'), JSON.stringify({
        name: 'pc', script: 'inspect.cpp',
        instances: Object.entries(instances).map(([name, plugin]) => ({ name, plugin })),
    }));
    writeFileSync(join(dir, 'inspect.cpp'), script);
    return dir;
}
async function open(s, dir) {
    await s.cmd('open_project', { folder: slash(dir) });
    return s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
}

const ATTACH = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <vector>
static int g_n = 0;
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    xi::ScriptPackBuilder b;
    std::vector<uint8_t> px(200 * 100, 7);
    b.add_i64("n", ++g_n);
    b.add_image("img", 200, 100, 1, px.data());
    auto pack = b.seal();
    xi::use("cp").process(pack);
    xi::result_attach(xi::ScriptPack{});           // detach is fine with nothing attached
    if (g_n % 5 != 0) { xi::result_attach(pack); xi::result_attach(pack); }   // last one wins
    xi::ok(1, std::to_string(g_n));
}
`;

test('xi.control@1: plugin commands, audit principal, deadlock rule', { timeout: 300000 }, async () => {
    const { err, code } = await backend(async (s) => {
        const dir = project('pc-ctl-', { cp: 'control_probe', sw_a: 'config_swap_probe', sw_b: 'config_swap_probe' }, ATTACH);
        await open(s, dir);
        const reply = async (n) => (await s.until(async () => {
            const st = await s.status();
            return st.replies.length >= n && st.replies;
        }, 'reply ' + n))[n - 1];

        // set_instance_def on another instance, through the same table as a client.
        const def = { value: 4711 };
        assert.equal((await s.ex('cp', { command: 'submit', name: 'set_instance_def', args: { name: 'sw_a', def } })).rc, 0);
        let r = await reply(1);
        assert.equal(r.rc, 1);
        assert.equal(r.rsp.ok, true);
        assert.ok(parse(r.rsp.data).def_gen > 0, 'the normal reply body');
        // prepare + commit_group on two instances.
        await s.ex('cp', { command: 'submit', name: 'prepare_instance', args: { name: 'sw_a', def } });
        await s.ex('cp', { command: 'submit', name: 'prepare_instance', args: { name: 'sw_b', def } });
        await s.ex('cp', { command: 'submit', name: 'commit_group', args: { instances: ['sw_a', 'sw_b'] } });
        r = await reply(4);
        assert.equal(r.rc, 1, JSON.stringify(r));
        // A failing command is an error reply, not a lost one.
        await s.ex('cp', { command: 'submit', name: 'set_instance_def', args: { name: 'nobody', def } });
        r = await reply(5);
        assert.equal(r.rc, 0);
        assert.match(r.rsp.error, /set_instance_def failed/);
        // Connection-scoped commands and host-reserved exchanges are refused.
        await s.ex('cp', { command: 'submit', name: 'claim_control', args: { force: true } });
        await s.ex('cp', { command: 'submit', name: 'subscribe_events', args: {} });
        await s.ex('cp', { command: 'submit', name: 'exchange_instance', args: { name: 'sw_a', cmd: { command: '$conn_closed', conn: 1 } } });
        await s.ex('cp', { command: 'submit', name: 'no_such_command' });
        r = await reply(9);
        const st = await s.status();
        assert.deepEqual(st.replies.slice(5, 9).map((x) => x.rc), [0, 0, 0, 0]);
        assert.match(st.replies[5].rsp.error, /no control seat/);
        assert.match(st.replies[6].rsp.error, /xi\.events@1/);
        assert.match(st.replies[7].rsp.error, /reserved/);
        assert.equal(st.overlap, false);

        // Blocking call: from a plugin thread it works; from an entry point it errors.
        assert.equal((await s.ex('cp', { command: 'call', name: 'get_instance_def', args: { name: 'sw_a' } })).rc, 0);
        const call = (await s.until(async () => { const x = await s.status(); return x.calls.length && x.calls; }, 'call'))[0];
        assert.equal(call.rc, 1);
        assert.ok(JSON.stringify(call.rsp.data).includes('4711'));
        assert.equal((await s.ex('cp', { command: 'call', thread: false, name: 'ping' })).rc, EDEADLK);

        // From inside process(), while dispatch runs: call() errors at once, and a
        // submitted commit_group (which drains dispatch, i.e. waits for that very
        // process()) completes.
        await s.cmd('prepare_instance', { name: 'sw_a', def: { value: 4712 } });
        await s.ex('cp', { command: 'in_process', name: 'commit_group', args: { instances: ['sw_a'] } });
        await s.cmd('set_timer_fps', { fps: 50 });
        r = await reply(10);
        assert.equal(r.rc, 1, JSON.stringify(r));
        assert.equal((await s.status()).process_call_rc, EDEADLK);
        await s.cmd('set_timer_fps', { fps: 0 });

        // A listing is in the reply itself, not only in the broadcast.
        await s.ex('cp', { command: 'submit', name: 'list_instances' });
        r = await reply(11);
        assert.deepEqual(parse(r.rsp.data).instances.map((x) => x.name).sort(), ['cp', 'sw_a', 'sw_b']);
        assert.ok(Array.isArray(parse(r.rsp.data).params));

        // Audit + config history name the plugin.
        const recs = (await s.cmd('audit_tail', { n: 500 })).records;
        const mine = recs.filter((x) => x.principal === 'plugin:cp');
        const ctl = mine.filter((x) => x.type === 'control');
        assert.ok(ctl.some((x) => x.cmd === 'set_instance_def' && x.ok && x.args.name === 'sw_a'));
        assert.ok(ctl.some((x) => x.cmd === 'set_instance_def' && !x.ok && x.args.name === 'nobody'));
        assert.equal(ctl.filter((x) => x.cmd === 'commit_group' && x.ok).length, 2);
        assert.ok(ctl.some((x) => x.cmd === 'claim_control' && !x.ok), 'a refused command is audited');
        assert.ok(mine.some((x) => x.type === 'config' && x.target === 'sw_a' && x.op === 'set_instance_def'));
        assert.ok(ctl.every((x) => x.conn > 2 ** 40), 'a pseudo connection id');

        // A plugin removing itself from a blocking call(): the host wakes the call, so
        // the destructor can join that thread; nothing hangs.
        await s.ex('cp', { command: 'call', name: 'remove_instance', args: { name: 'cp' } });
        await s.until(async () => !(await s.raw('get_instance_def', { name: 'cp' })).ok, 'self-removal');
        await s.cmd('ping');
    });
    assert.equal(code, 0);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
});

test('xi.events@1 + xi::result_attach: packs, window, budget, lag, faults', { timeout: 300000 }, async () => {
    const { err, code } = await backend(async (s) => {
        const dir = project('pc-ev-', { cp: 'control_probe' }, ATTACH);
        const base = await s.stats();
        await open(s, dir);
        await s.ex('cp', { command: 'subscribe', kinds: 'run_result', keep: 3 });
        await s.runs(10);
        let st = await s.until(async () => { const x = await s.status(); return x.seqs.length >= 10 && x; }, '10 events');
        assert.equal(st.packs, 3);
        assert.equal(st.last_event.kind, 'run_result');
        assert.equal(st.last_event.data.msg, '10');
        assert.equal(st.last_event.pack, undefined, 'run 10 attached nothing');
        let j = await s.journal();
        assert.equal(j.pack_refs, 8, 'one ref per attached pack, none for runs 5 and 10');
        assert.ok(j.pack_ref_bytes >= 8 * 20000);
        assert.equal(j.plugin_subscribers.length, 1);
        assert.equal(j.plugin_subscribers[0].instance, 'cp');
        // Past the 64-event window the journal lets go; the subscriber's 3 survive.
        await s.runs(40);
        j = await s.journal();
        assert.ok(j.pack_refs <= 32 && j.pack_refs > 0, 'window ' + j.pack_refs);
        assert.deepEqual((await s.ex('cp', { command: 'read_packs' })).n, [1, 2, 3]);
        await s.until(async () => (await s.stats()).packs === (await s.journal()).pack_refs + 3, 'the writer released the rest');
        await s.ex('cp', { command: 'release_packs' });
        await s.until(async () => (await s.stats()).packs === (await s.journal()).pack_refs, 'the writer released the rest');

        // Catch-up from the first event: delivered from disk, packs expired.
        const firstSeq = (await s.status()).seqs[0];
        await s.ex('cp', { command: 'unsubscribe' });
        const n0 = (await s.status()).seqs.length;
        assert.equal((await s.ex('cp', { command: 'subscribe', kinds: 'run_result', from_seq: firstSeq })).rc, 0);
        st = await s.until(async () => { const x = await s.status(); return x.seqs.length >= n0 + 50 && x; }, 'replay');
        assert.equal(st.seqs[n0], firstSeq);
        assert.ok(st.expired >= 10, 'expired ' + st.expired);

        // A subscriber slower than the stream gets events_lost, resumes, misses nothing.
        await s.ex('cp', { command: 'set_delay', delay_ms: 25 });
        const before = (await s.status()).seqs.length;
        const more = await s.runs(120);
        await s.until(async () => (await s.status()).lost >= 1, 'events_lost');
        await s.ex('cp', { command: 'set_delay', delay_ms: 0 });
        st = await s.until(async () => { const x = await s.status(); return x.seqs.length >= before + more.length && x; }, 'gapless catch-up');
        assert.deepEqual(st.seqs.slice(before), [...new Set(st.seqs.slice(before))].sort((a, b) => a - b), 'in order, no repeats');
        assert.equal(st.seqs.length, before + more.length);
        assert.ok((await s.journal()).events_lost >= 1);
        assert.equal((await s.journal()).lost_events, 0);

        // A crashing callback is contained, charged to the instance, and ends only
        // its subscription.
        await s.ex('cp', { command: 'unsubscribe' });
        await s.ex('cp', { command: 'subscribe', kinds: 'run_result', crash: true });
        await s.runs(2);
        const row = await s.until(async () => {
            const x = (await s.cmd('get_health')).components.find((y) => y.kind === 'instance' && y.name === 'cp');
            return x.reason_code === 'plugin_fault' && x;
        }, 'fault row');
        assert.equal(row.origin, 'core');
        assert.equal((await s.journal()).plugin_subscribers.length, 0);

        // Stop, reload and close: the window's packs go with the project.
        await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        assert.ok((await s.stats()).packs <= 32);
        await s.cmd('close_project');
        assert.deepEqual(await s.stats(), base);
        assert.equal((await s.journal()).pack_refs, 0);
    }, { ring_size: 64, subscriber: { max_events: 40 } });
    assert.equal(code, 0);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
});

test('pack_ref_bytes evicts the oldest packs, never the events', { timeout: 300000 }, async () => {
    const { err, code } = await backend(async (s) => {
        await open(s, project('pc-bud-', { cp: 'control_probe' }, ATTACH));
        await s.ex('cp', { command: 'subscribe', kinds: 'run_result' });
        await s.runs(20);
        const j = await s.journal();
        assert.ok(j.pack_refs >= 1 && j.pack_refs <= 3 && j.pack_ref_bytes <= 70000, JSON.stringify(j));
        assert.ok(j.pack_refs_evicted >= 13);
        await s.until(async () => (await s.status()).seqs.length >= 20, 'all events');
        // Shut down with packs in the window, a live subscriber and an open project.
    }, { pack_ref_bytes: 70000 });
    assert.equal(code, 0);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
});

test('on_fault=reinit cuts the old object off; a wedged callback cannot block a remove', { timeout: 300000 }, async () => {
    const { err, code } = await backend(async (s) => {
        const dir = project('pc-life-', { cp: 'control_probe' }, ATTACH);
        writeFileSync(join(dir, 'instances', 'cp', 'instance.json'),
            JSON.stringify({ plugin: 'control_probe', config: {}, on_fault: 'reinit' }));
        await open(s, dir);
        await s.ex('cp', { command: 'subscribe', kinds: 'run_result' });
        await s.ex('cp', { command: 'storm', on: true });
        await s.until(async () => (await s.status()).storm_done > 5, 'storm');
        assert.equal((await s.raw('exchange_instance', { name: 'cp', cmd: { command: 'crash' } })).ok, false);
        let st = await s.status();   // the next entry rebuilds first
        assert.equal(st.storm_done, 0, 'a fresh object');
        assert.equal((await s.journal()).plugin_subscribers.length, 0, 'the old subscription is gone');
        assert.equal((await s.ex('cp', { command: 'submit', name: 'ping' })).rc, 0, 'the new token works');
        st = await s.until(async () => { const x = await s.status(); return x.replies.length === 1 && x; }, 'reply');
        assert.equal(st.replies[0].rc, 1);

        await s.ex('cp', { command: 'subscribe', kinds: 'run_result', delay_ms: 4500 });
        await s.runs(1);
        await sleep(100);   // inside the callback now
        const t0 = Date.now();
        await s.cmd('remove_instance', { name: 'cp' });
        assert.ok(Date.now() - t0 < 4000, 'bounded: ' + (Date.now() - t0));
        await sleep(3000);   // the callback returns into code that is still mapped
        await s.cmd('ping');
    });
    assert.equal(code, 0);
    assert.match(err, /'cp' destroyed while one of its host callbacks is wedged/);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
});

test('remove / reload / project switch / shutdown under a storm of requests and events', { timeout: 300000 }, async () => {
    const { err, code } = await backend(async (s) => {
        const dir = project('pc-storm-', { cp: 'control_probe' }, ATTACH);
        await open(s, dir);
        await s.cmd('set_timer_fps', { fps: 200 });
        for (let i = 0; i < 25; i++) {
            await s.cmd('create_instance', { name: 'st', plugin: 'control_probe' });
            await s.ex('st', { command: 'subscribe', kinds: '', keep: 2, delay_ms: i % 3 });
            await s.ex('st', { command: 'storm', on: true });
            await sleep(i * 3);
            const name = i % 4 === 3 ? 'st_r' + i : 'st';
            if (name !== 'st') await s.cmd('rename_instance', { name: 'st', new_name: name });
            await s.cmd('remove_instance', { name });
        }
        for (let i = 0; i < 3; i++) {   // the DLL itself goes and comes back
            await s.ex('cp', { command: 'subscribe', kinds: '', keep: 2 });
            await s.ex('cp', { command: 'storm', on: true });
            await sleep(50);
            if (i === 1) await s.cmd('close_project');
            await open(s, dir);
            await s.cmd('set_timer_fps', { fps: 200 });
        }
        const st = await s.status();
        assert.equal(st.storm_done, 0, 'a fresh instance, no reply of the old one');
        await s.ex('cp', { command: 'subscribe', kinds: '', keep: 2 });
        await s.ex('cp', { command: 'storm', on: true });
        await s.until(async () => (await s.status()).storm_done > 50, 'storm running');
    });
    assert.equal(code, 0);
    assert.doesNotMatch(err, /wedged|did not return in time|CRASH/);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
});

test('a machine provider: works from its first set_def, across project switches, until shutdown', { timeout: 300000 }, async () => {
    const dir = project('pc-mp1-', { cp: 'control_probe' }, ATTACH);
    const dir2 = project('pc-mp2-', { cp: 'control_probe' }, ATTACH);
    const { err, code, records } = await backend(async (s, c) => {
        // Subscribed and submitted during autoload, before the port was open.
        let st = await s.until(async () => { const x = await s.status(MP); return x.replies.length >= 1 && x; }, 'early reply');
        assert.equal(st.replies[0].rc, 1, JSON.stringify(st.replies[0]));
        await s.cmd('open_project', { folder: slash(dir) });
        await s.until(async () => (await s.status(MP)).last_event.data?.event === 'project_open', 'lifecycle event');
        // Commands for the old project's `cp` racing a switch to a project that has a
        // `cp` too: each ran before the switch or was cancelled.
        for (let i = 0; i < 6; i++) {
            const cmds = Array.from({ length: 30 }, () => ({ name: 'set_instance_def', args: { name: 'cp', def: { old: i + 1 } } }));
            c.send({ type: 'cmd', id: 1, name: 'exchange_instance', args: { name: MP, cmd: { command: 'submit_many', cmds } } });
            await s.cmd('open_project', { folder: slash(i % 2 ? dir : dir2) });
            st = await s.until(async () => { const x = await s.status(MP); return x.replies.length === 1 + 30 * (i + 1) && x; }, 'all answered');
            assert.ok(st.replies.every((x) => x.rc === 1 || x.rc === -5), 'ran or cancelled');
            assert.equal((await s.cmd('get_instance_def', { name: 'cp' })).old, undefined, 'the new project is untouched');
        }
        // Queued behind a shutdown.
        c.send({ type: 'cmd', id: 2, name: 'exchange_instance', args: { name: MP, cmd: { command: 'submit_many', cmds: [
            { name: 'shutdown' }, { name: 'open_project', args: { folder: slash(dir) } }, { name: 'set_timer_fps', args: { fps: 10 } }] } } });
        await new Promise((r) => c.ws.once('close', r));
    }, undefined, machineProvider({ subscribe: 'lifecycle', submit: { name: 'ping' } }));
    assert.equal(code, 0);
    assert.match(err, /teardown: packs_live=0 image_handles=0/);
    const at = records.findIndex((r) => r.data.cmd === 'shutdown');
    assert.ok(at >= 0);
    assert.deepEqual(records.slice(at + 1).filter((r) => r.kind === 'control' || r.data.event === 'project_open'), []);
});

test('nothing a client sends behind `shutdown` opens a project', { timeout: 120000 }, async () => {
    const dir = project('pc-down-', { cp: 'control_probe' }, ATTACH);
    const { code, records } = await backend(async (s, c) => {
        c.send({ type: 'cmd', id: 1, name: 'shutdown', args: {} });
        c.send({ type: 'cmd', id: 2, name: 'open_project', args: { folder: slash(dir) } });
        await new Promise((r) => c.ws.once('close', r));
    });
    assert.equal(code, 0);
    assert.ok(!records.some((r) => r.data.event === 'project_open'));
});

test('a failed bind ends cleanly with a machine provider hammering the client plane', { timeout: 120000 }, async () => {
    const first = await spawnBackend();
    try {
        const { child } = await new Promise((res) => {
            const machine = tmpProject('xi-machine-');
            const ch = spawn(backendExe, ['--port=' + first.port, '--machine-dir=' + machine, ...machineProvider({ subscribe: '', storm: true })],
                { stdio: ['ignore', 'ignore', 'pipe'] });
            let text = '';
            ch.stderr.on('data', (d) => { text += d; });
            ch.once('exit', (code) => res({ child: { code, text } }));
        });
        assert.match(child.text, /failed to bind/);
        assert.equal(child.code, 1, child.text.slice(-2000));
        assert.doesNotMatch(child.text, /CRASH|wedged|did not stop/);
    } finally {
        first.child.kill();
    }
});
