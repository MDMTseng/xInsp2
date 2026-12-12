// Multi-client WS seats (docs/reference/ws-protocol.md "Seats").
//
// One backend, several simultaneous clients: exactly ONE holds the control seat
// (the first connection while it is free), the rest are observers that receive every
// broadcast but may only run read-only commands. Covers: per-connection reply routing,
// observer command refusal, claim_control (plain / force / handoff notice), an observer
// leaving never disturbing the controller, the seat freeing when the controller leaves,
// `?role=observer`, and the expose plugin's PER-CONNECTION subscriptions (targeted
// frames, readonly_commands gating, $conn anti-spoof, cleanup on disconnect).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { tmpProject } from './helpers/tmp.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const backendExe = resolve(__dirname, '../../backend/build/Release/xinsp-backend.exe');
const randomPort = () => 30000 + Math.floor(Math.random() * 20000);

// A client that records every text frame (events included) and every binary frame.
class Client {
    constructor(url) {
        this.msgs = []; this.bins = []; this.waiters = [];
        this.ws = new WebSocket(url);
        this.ws.on('message', (data, isBinary) => {
            if (isBinary) { this.bins.push(Buffer.from(data)); return; }
            let o; try { o = JSON.parse(data.toString()); } catch { return; }
            this.msgs.push(o);
            for (const w of [...this.waiters]) if (w.pred(o)) { this.waiters.splice(this.waiters.indexOf(w), 1); w.resolve(o); }
        });
        this.closed = new Promise((r) => this.ws.once('close', r));
        this.nextId = 1;
    }
    opened() { return new Promise((res, rej) => { this.ws.once('open', res); this.ws.once('error', rej); }); }
    // First message (already seen or yet to come) matching pred.
    wait(pred, ms = 8000) {
        const seen = this.msgs.find(pred);
        if (seen) return Promise.resolve(seen);
        return new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error('wait timeout')), ms);
            this.waiters.push({ pred, resolve: (v) => { clearTimeout(t); resolve(v); } });
        });
    }
    hello() { return this.wait((m) => m.type === 'event' && m.name === 'hello').then((m) => m.data); }
    async cmd(name, args = {}) {
        const id = this.nextId++;
        this.ws.send(JSON.stringify({ type: 'cmd', id, name, args }));
        return this.wait((m) => m.type === 'rsp' && m.id === id);
    }
    event(name) { return this.wait((m) => m.type === 'event' && m.name === name); }
    close() { try { this.ws.close(); } catch {} }
}

async function withBackend(fn) {
    const port = randomPort();
    const child = spawn(backendExe, [`--port=${port}`], { stdio: ['ignore', 'ignore', 'inherit'] });
    const clients = [];
    // Connect `n` clients one after another (ordering decides who gets the seat).
    const connect = async (query = '') => {
        let c;
        for (let i = 0; i < 40; ++i) {
            c = new Client(`ws://127.0.0.1:${port}/${query}`);
            try { await c.opened(); break; } catch { c.close(); c = null; await sleep(150); }
        }
        assert.ok(c, 'connected to backend');
        clients.push(c);
        return c;
    };
    try { await fn(connect, port); }
    finally {
        for (const c of clients) c.close();
        child.kill();
        await new Promise((r) => child.once('exit', r)).catch(() => {});
    }
}

test('seats: first connection controls, later ones observe; replies stay private', async () => {
    await withBackend(async (connect) => {
        const a = await connect(); const ha = await a.hello();
        const b = await connect(); const hb = await b.hello();
        assert.equal(ha.role, 'control');
        assert.equal(hb.role, 'observer');
        assert.notEqual(ha.conn, hb.conn);
        assert.equal(hb.controller, ha.conn);

        // Read-only commands work for both seats; the reply goes only to the asker.
        const pa = await a.cmd('ping'); const pb = await b.cmd('ping');
        assert.equal(pa.ok, true); assert.equal(pb.ok, true);
        await sleep(200);
        const stray = (c, id) => c.msgs.filter((m) => m.type === 'rsp' && m.id === id).length;
        // Both clients used id 1 for ping and got exactly one rsp each (no cross-delivery).
        assert.equal(stray(a, 1), 1); assert.equal(stray(b, 1), 1);

        // Observer is refused anything mutating, with an error that names the fix.
        const bad = await b.cmd('set_watchdog_ms', { ms: 1000 });
        assert.equal(bad.ok, false);
        assert.match(bad.error, /observer/);
        assert.match(bad.error, /claim_control/);
        // The controller can still do it.
        assert.equal((await a.cmd('set_watchdog_ms', { ms: 0 })).ok, true);
    });
});

test('?role=observer never takes the free seat', async () => {
    await withBackend(async (connect) => {
        const v = await connect('?role=observer'); const hv = await v.hello();
        assert.equal(hv.role, 'observer');
        assert.equal(hv.controller, 0);
        const c = await connect(); const hc = await c.hello();
        assert.equal(hc.role, 'control');   // the seat was still free, the next plain client gets it
    });
});

test('claim_control: refused without force, handoff with force, everyone is told', async () => {
    await withBackend(async (connect) => {
        const a = await connect(); const ha = await a.hello();
        const b = await connect(); const hb = await b.hello();
        const c = await connect(); await c.hello();

        // Plain claim while A holds the seat: refused, nothing changes.
        const no = await b.cmd('claim_control');
        assert.equal(no.ok, false);
        assert.match(no.error, /held by connection/);
        assert.equal((await a.cmd('set_watchdog_ms', { ms: 0 })).ok, true, 'A still controls');

        // The controller claiming again is an idempotent success, no notice.
        const again = await a.cmd('claim_control');
        assert.equal(again.ok, true); assert.equal(again.data.previous, ha.conn);

        // Force: B takes over, A is demoted, all three connections get control_changed.
        const yes = await b.cmd('claim_control', { force: true });
        assert.equal(yes.ok, true);
        assert.equal(yes.data.conn, hb.conn); assert.equal(yes.data.previous, ha.conn);
        for (const x of [a, b, c]) {
            const ev = await x.event('control_changed');
            assert.equal(ev.data.controller, hb.conn);
            assert.equal(ev.data.previous, ha.conn);
        }
        const demoted = await a.cmd('set_watchdog_ms', { ms: 0 });
        assert.equal(demoted.ok, false); assert.match(demoted.error, /observer/);
        assert.equal((await b.cmd('set_watchdog_ms', { ms: 0 })).ok, true);
    });
});

test('an observer leaving does not disturb the controller; the controller leaving frees the seat', async () => {
    await withBackend(async (connect) => {
        const a = await connect(); const ha = await a.hello();
        const b = await connect(); await b.hello();
        const c = await connect(); const hc = await c.hello();

        b.close(); await b.closed;
        await sleep(300);
        assert.equal((await a.cmd('set_watchdog_ms', { ms: 0 })).ok, true, 'controller unaffected');
        assert.ok(!a.msgs.some((m) => m.name === 'control_changed'), 'no seat change for an observer leaving');

        // Controller leaves: the seat is free (observers are NOT auto-promoted) and told so.
        a.close(); await a.closed;
        const ev = await c.event('control_changed');
        assert.equal(ev.data.controller, 0); assert.equal(ev.data.previous, ha.conn);
        const refused = await c.cmd('set_watchdog_ms', { ms: 0 });
        assert.equal(refused.ok, false); assert.match(refused.error, /seat is free/);
        assert.equal((await c.cmd('claim_control')).ok, true, 'free seat claimable without force');
        assert.equal((await c.cmd('set_watchdog_ms', { ms: 0 })).ok, true);
        assert.equal(hc.role, 'observer');
    });
});

// ---- expose: per-connection subscriptions -------------------------------------------------

async function withExposeProject(connect, fn) {
    const projDir = tmpProject('xinsp2_mc_');
    const a = await connect(); const ha = await a.hello();
    const b = await connect(); const hb = await b.hello();
    assert.equal((await a.cmd('create_project', { folder: projDir, name: 'mc' })).ok, true);
    const ci = await a.cmd('create_instance', { name: 'ex', plugin: 'expose' });
    assert.equal(ci.ok, true, JSON.stringify(ci));
    await fn({ a, b, ha, hb });
}
const ex = (c, cmd) => c.cmd('exchange_instance', { name: 'ex', cmd });
// A frame whose msgpack payload names `channel` (XEX1 frames carry it as a str).
const hasChannel = (buf, ch) => buf.includes(Buffer.from(ch));

test('expose: frames go only to the connections that subscribed (observer may subscribe)', async () => {
    await withBackend(async (connect) => {
        await withExposeProject(connect, async ({ a, b }) => {
            assert.equal((await ex(a, { command: 'subscribe', channels: ['chA'], owner: 'v' })).ok, true);
            // An observer is allowed expose's view-state commands (plugin.json readonly_commands)...
            const sb = await ex(b, { command: 'subscribe', channels: ['chB'], owner: 'v' });
            assert.equal(sb.ok, true, JSON.stringify(sb));

            assert.equal((await ex(a, { command: 'publish_diag', channel: 'chA', seq: 1, values: { x: 1 } })).data.pushed, true);
            assert.equal((await ex(a, { command: 'publish_diag', channel: 'chB', seq: 2, values: { y: 2 } })).data.pushed, true);
            await sleep(400);
            assert.ok(a.bins.some((f) => hasChannel(f, 'chA')), 'A got its channel');
            assert.ok(!a.bins.some((f) => hasChannel(f, 'chB')), 'A did NOT get B\'s channel');
            assert.ok(b.bins.some((f) => hasChannel(f, 'chB')), 'B got its channel');
            assert.ok(!b.bins.some((f) => hasChannel(f, 'chA')), 'B did NOT get A\'s channel');

            // ...but not the ones that change shared state or push to everyone.
            for (const cmd of [{ command: 'clear' }, { command: 'publish_diag', channel: 'chB', seq: 3, values: {} }]) {
                const r = await ex(b, cmd);
                assert.equal(r.ok, false, `observer ${cmd.command} must be refused`);
                assert.match(r.error, /readonly/);
            }
        });
    });
});

test('expose: a spoofed $conn from a client cannot subscribe another connection', async () => {
    await withBackend(async (connect) => {
        await withExposeProject(connect, async ({ a, b, hb }) => {
            // A tries to subscribe ON B'S BEHALF by stuffing B's id into the cmd.
            assert.equal((await ex(a, { command: 'subscribe', channels: ['chS'], owner: 'v', $conn: hb.conn })).ok, true);
            await ex(a, { command: 'publish_diag', channel: 'chS', seq: 1, values: { z: 1 } });
            await sleep(400);
            assert.ok(a.bins.some((f) => hasChannel(f, 'chS')), 'the real caller (A) is the subscriber');
            assert.ok(!b.bins.some((f) => hasChannel(f, 'chS')), 'B was not subscribed by A\'s spoof');
        });
    });
});

test('expose: a disconnecting client takes its subscriptions with it (no stale gate)', async () => {
    await withBackend(async (connect) => {
        await withExposeProject(connect, async ({ a, b }) => {
            await ex(b, { command: 'subscribe', channels: ['chGone', 'chShared'], owner: 'v' });
            await ex(a, { command: 'subscribe', channels: ['chShared'], owner: 'v' });
            let q = await ex(a, { command: 'subscribed', prefix: 'ch' });
            assert.deepEqual([...q.data.subscribed].sort(), ['chGone', 'chShared']);

            b.close(); await b.closed;
            await sleep(400);
            q = await ex(a, { command: 'subscribed', prefix: 'ch' });
            // chGone lost its only owner with the connection; chShared is still A's.
            assert.deepEqual(q.data.subscribed, ['chShared']);
            const pd = await ex(a, { command: 'publish_diag', channel: 'chGone', seq: 1, values: {} });
            assert.equal(pd.data.pushed, false, 'no subscriber left -> not pushed');
        });
    });
});

test('expose: a client cannot forge host-internal $conn commands or duplicate $conn keys', async () => {
    await withBackend(async (connect) => {
        await withExposeProject(connect, async ({ a, b, hb }) => {
            await ex(b, { command: 'subscribe', channels: ['chF'], owner: 'v' });
            // Even the controller may not send "$conn_closed" (would drop B's subscription).
            const forged = await ex(a, { command: '$conn_closed', conn: hb.conn });
            assert.equal(forged.ok, false); assert.match(forged.error, /reserved/);
            let q = await ex(a, { command: 'subscribed', channel: 'chF' });
            assert.equal(q.data.subscribed, true, 'B still subscribed');
            // Duplicate "$conn" keys (hand-written JSON, both orders) must not redirect the caller.
            for (const raw of [
                `{"command":"subscribe","channels":["chD"],"owner":"v","$conn":${hb.conn},"$conn":${hb.conn}}`,
                `{"$conn":${hb.conn},"command":"subscribe","channels":["chD"],"owner":"v"}`]) {
                const id = a.nextId++;
                a.ws.send(`{"type":"cmd","id":${id},"name":"exchange_instance","args":{"name":"ex","cmd":${raw}}}`);
                assert.equal((await a.wait((m) => m.type === 'rsp' && m.id === id)).ok, true);
            }
            await ex(a, { command: 'publish_diag', channel: 'chD', seq: 1, values: { z: 1 } });
            await sleep(400);
            assert.ok(a.bins.some((f) => hasChannel(f, 'chD')), 'A (the real caller) subscribed');
            assert.ok(!b.bins.some((f) => hasChannel(f, 'chD')), 'B was not subscribed by a forged $conn');
        });
    });
});

test('expose: producer-visible viewport = union bbox of subscribers; full frame if any has none', async () => {
    await withBackend(async (connect) => {
        await withExposeProject(connect, async ({ a, b }) => {
            const controls = async () => (await ex(a, { command: 'controls', channel: 'chV' })).data.controls;
            await ex(a, { command: 'subscribe', channels: ['chV'], owner: 'v' });
            await ex(b, { command: 'subscribe', channels: ['chV'], owner: 'v' });
            // Neither has a viewport -> full frame (no key).
            assert.equal((await controls()).viewport, undefined);
            await ex(a, { command: 'viewport', channel: 'chV', x: 10, y: 20, w: 100, h: 50 });
            // B still has none -> the producer must ship the full frame.
            assert.equal((await controls()).viewport, undefined);
            await ex(b, { command: 'viewport', channel: 'chV', x: 60, y: 0, w: 100, h: 40 });
            assert.equal((await controls()).viewport, '10,0,150,70');     // union bbox
            // Non-viewport keys: newest wins.
            await ex(a, { command: 'control', channel: 'chV', key: 'bins', value: 16 });
            await ex(b, { command: 'control', channel: 'chV', key: 'bins', value: 32 });
            assert.equal(Number((await controls()).bins), 32);
            // B leaves the channel -> the union shrinks to A's own viewport.
            await ex(b, { command: 'unsubscribe', channels: ['chV'], owner: 'v' });
            assert.equal((await controls()).viewport, '10,20,100,50');
            // A late subscriber with no viewport forces the full frame again.
            await ex(b, { command: 'subscribe', channels: ['chV'], owner: 'v' });
            assert.equal((await controls()).viewport, undefined);
        });
    });
});

test('status carries a @connections summary (count + controller)', async () => {
    await withBackend(async (connect) => {
        const a = await connect(); const ha = await a.hello();
        const b = await connect(); await b.hello();
        const s = (await b.cmd('status')).data['@connections'];
        assert.equal(s.count, 2); assert.equal(s.controller, ha.conn);
        assert.match(s.text, /2 connection/);
        a.close(); await a.closed; await sleep(300);
        const s2 = (await b.cmd('status')).data['@connections'];
        assert.equal(s2.count, 1); assert.equal(s2.controller, 0);
    });
});
