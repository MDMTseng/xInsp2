// ws_client_reconnect.test.mjs — WsClient (src/wsClient.ts) reconnect race.
//
// connect() is called both by WsClient's own reconnect-on-close loop and
// explicitly by the extension (initial spawn, auto-respawn, Restart Backend).
// Overlapping calls used to leave TWO XiClients — two reconnect loops — alive.
// Against the backend's single-client enforcement (a second upgrade gets
// `503` + `X-Xi-Reason: single-client-busy`) the loser kept retrying forever and
// each retry re-pointed WsClient at a failing socket, so `connected` read false
// and sendCmd() silently dropped commands: a respawned backend was unreachable.
// The newest connect() now supersedes (closes) the previous connection and
// ignores its events / retry timer.
//
// A tiny in-process WS server stands in for the backend: single-client 503
// policy, `rsp` replies to every cmd except `hang` (never answered) and `freeze`
// (never answered; the session then goes half-dead — its socket stops being
// read, so a close frame is never answered — and its slot is released, as if
// the backend behind it had been replaced).
//
// Run: node --experimental-strip-types --test test/ws_client_reconnect.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { WebSocketServer } from 'ws';
import { WsClient } from '../src/wsClient.ts';

// Ask the OS for a free port (a random pick can land in a Windows excluded port
// range -> listen EACCES). Released before use, so it also serves as a dead port.
function randomPort() {
    return new Promise((resolve, reject) => {
        const srv = createServer();
        srv.once('error', reject);
        srv.listen(0, '127.0.0.1', () => { const { port } = srv.address(); srv.close(() => resolve(port)); });
    });
}

// Backend stand-in. `upgrades` counts every handshake attempt (accepted or 503).
function startServer(port) {
    const state = { upgrades: 0, live: 0, http: null, wss: null, frozen: [] };
    const wss = new WebSocketServer({ noServer: true });
    const http = createServer((_req, res) => { res.writeHead(404); res.end(); });
    http.on('upgrade', (req, socket, head) => {
        state.upgrades++;
        if (state.live > 0) {
            socket.end('HTTP/1.1 503 Service Unavailable\r\n' +
                       'X-Xi-Reason: single-client-busy\r\n' +
                       'Connection: close\r\nContent-Length: 0\r\n\r\n');
            return;
        }
        state.live++;
        wss.handleUpgrade(req, socket, head, (ws) => {
            ws.on('close', () => { state.live--; });
            ws.on('message', (data) => {
                let m; try { m = JSON.parse(data.toString()); } catch { return; }
                if (m.type !== 'cmd' || m.name === 'hang') return;
                if (m.name === 'freeze') {
                    ws._socket.pause();          // half-dead: close frames go unread
                    ws.removeAllListeners('close');
                    state.live--;                // ...and the slot is free again
                    state.frozen.push(ws);
                    return;
                }
                ws.send(JSON.stringify({ type: 'rsp', id: m.id, ok: true, data: { pong: m.name },
                    ...(m.name === 'list_plugins' ? { packages: [{ name: 'p' }] } : {}) }));
            });
        });
    });
    state.http = http; state.wss = wss;
    return new Promise((res) => http.listen(port, '127.0.0.1', () => res(state)));
}

async function stopServer(s) {
    for (const c of s.wss.clients) c.terminate();
    for (const c of s.frozen) { try { c._socket.destroy(); } catch {} }
    s.wss.close();
    await new Promise((res) => s.http.close(() => res()));
}

// Resolve with the synthetic rsp WsClient emits for caller id `id`.
function waitRsp(client, id, ms) {
    return new Promise((resolve, reject) => {
        const t = setTimeout(() => { client.off('json', on); reject(new Error(`no rsp for id ${id} in ${ms} ms`)); }, ms);
        const on = (m) => {
            if (m && m.type === 'rsp' && m.id === id) { clearTimeout(t); client.off('json', on); resolve(m); }
        };
        client.on('json', on);
    });
}

async function waitConnected(client, ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (client.connected) return true; await sleep(10); }
    return false;
}

test('explicit connect() during the reconnect loop converges to ONE connection', { timeout: 20000 }, async () => {
    const port = await randomPort();
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    let server;
    try {
        // Backend down (just crashed): the reconnect loop is retrying.
        client.connect();
        await sleep(130);
        // Backend respawned; the extension calls connect() explicitly while the
        // loop's retry timer is still pending — the race.
        server = await startServer(port);
        client.connect();

        assert.ok(await waitConnected(client, 3000), 'client connects to the respawned backend');
        await sleep(400);   // let any duplicate loop show itself

        const before = server.upgrades;
        let down = 0;
        for (let i = 0; i < 25; ++i) { if (!client.connected) ++down; await sleep(20); }
        const extra = server.upgrades - before;
        console.log(`upgrades total=${server.upgrades}, during 500 ms steady window=${extra}, ` +
                    `samples not-connected=${down}/25, live=${server.live}`);
        assert.equal(down, 0, '`connected` stays true (no second loop re-pointing at a failing socket)');
        assert.equal(extra, 0, 'no further handshake attempts once connected (no duplicate reconnect loop)');
        assert.equal(server.live, 1, 'exactly one live connection');

        const r = waitRsp(client, 7, 2000);
        client.sendCmd(7, 'ping');
        assert.equal((await r).ok, true, 'a command reaches the respawned backend');
    } finally {
        client.dispose();
        if (server) await stopServer(server);
    }
});

test('a single-client-busy reject does not wedge the reconnect loop', { timeout: 20000 }, async () => {
    // XiClient listens to the `ws` lib's `unexpected-response` (to read the 503
    // reason), which disables the lib's own handshake abort — the busy socket
    // used to stay CONNECTING forever with no close, so the loop never retried.
    const port = await randomPort();
    const server = await startServer(port);
    const { default: WebSocket } = await import('ws');
    const owner = new WebSocket(`ws://127.0.0.1:${port}`);   // another client owns the backend
    await new Promise((res, rej) => { owner.once('open', res); owner.once('error', rej); });
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    let closes = 0;
    client.on('close', () => { ++closes; });
    try {
        client.connect();
        await sleep(300);
        assert.ok(closes >= 1, 'the busy reject surfaces as a close (retry is scheduled)');
        assert.equal(client.connected, false, 'not connected while another client owns the slot');
        owner.close();                                       // the owner leaves
        assert.ok(await waitConnected(client, 3000), 'the loop retries and takes the freed slot');
    } finally {
        client.dispose();
        try { owner.terminate(); } catch {}
        await stopServer(server);
    }
});

test('a superseding connect() rejects the old connection\'s in-flight commands', { timeout: 20000 }, async () => {
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    try {
        client.connect();
        assert.ok(await waitConnected(client, 3000), 'initial connect');

        const hung = waitRsp(client, 1, 2000);
        client.sendCmd(1, 'hang');          // the backend never answers this one
        await sleep(50);
        client.connect();                   // e.g. "Restart Backend"
        const r = await hung;
        assert.equal(r.ok, false, 'the superseded connection\'s pending cmd fails fast, not a silent timeout');

        assert.ok(await waitConnected(client, 3000), 'the superseding connection opens');
        const ok = waitRsp(client, 2, 2000);
        client.sendCmd(2, 'ping');
        assert.equal((await ok).ok, true, 'commands flow on the new connection');
        assert.equal(server.live, 1, 'the old socket was closed — one live connection');
    } finally {
        client.dispose();
        await stopServer(server);
    }
});

test('supersede hard-closes a half-dead peer: in-flight cmds reject at once, exactly once', { timeout: 20000 }, async () => {
    // A graceful close() waits for the peer's close frame (the `ws` lib's close
    // timeout is 30 s); a half-dead peer never sends it, so the old connection's
    // in-flight cmds used to hang that long. Supersede now terminate()s.
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    const rsps = new Map();          // caller id -> number of rsp events seen
    client.on('json', (m) => { if (m && m.type === 'rsp') rsps.set(m.id, (rsps.get(m.id) ?? 0) + 1); });
    let closes = 0;
    client.on('close', () => { ++closes; });
    try {
        client.connect();
        assert.ok(await waitConnected(client, 3000), 'initial connect');

        const a = waitRsp(client, 11, 1500);
        const b = waitRsp(client, 12, 1500);
        client.sendCmd(11, 'hang');
        client.sendCmd(12, 'freeze');   // the peer goes half-dead after this one
        await sleep(100);
        const t0 = Date.now();
        client.connect();                // e.g. attach-mode "Restart Backend"
        const [ra, rb] = await Promise.all([a, b]);
        const ms = Date.now() - t0;
        console.log(`in-flight cmds rejected ${ms} ms after supersede`);
        assert.equal(ra.ok, false); assert.equal(rb.ok, false);
        assert.ok(ms < 500, `rejected at once, not after the close handshake times out (${ms} ms)`);

        assert.ok(await waitConnected(client, 3000), 'the superseding connection opens');
        const ok = waitRsp(client, 13, 2000);
        client.sendCmd(13, 'ping');
        assert.equal((await ok).ok, true, 'commands flow on the new connection');
        await sleep(300);                // let the old socket's own error/close land
        assert.equal(rsps.get(11), 1, 'hang cmd rejected exactly once');
        assert.equal(rsps.get(12), 1, 'freeze cmd rejected exactly once');
        assert.equal(closes, 1, 'exactly one `close` for the superseded (opened) socket — the synthetic one; its late socket close is swallowed');
    } finally {
        client.dispose();
        await stopServer(server);
    }
});

test('superseding an OPEN connection emits close synchronously: close -> open, never open -> open', { timeout: 20000 }, async () => {
    // attach-mode "Restart Backend" calls connect() while the current socket is
    // healthy. The extension's open handler replays open_project/compile_and_load
    // and its close handler resets per-connection state, so it must see a close
    // between the two opens.
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    const seq = [];
    client.on('open', () => seq.push('open'));
    client.on('close', () => seq.push('close'));
    try {
        client.connect();
        assert.ok(await waitConnected(client, 3000), 'initial connect');
        await sleep(20);
        client.connect();
        assert.deepEqual(seq, ['open', 'close'], '`close` is emitted synchronously inside connect()');
        assert.ok(await waitConnected(client, 3000), 'the superseding connection opens');
        await sleep(300);   // let the old socket's own close land (must stay swallowed)
        assert.deepEqual(seq, ['open', 'close', 'open'], 'exactly one close between the opens');

        // A supersede of a never-opened (still failing) connection emits nothing.
        const n = seq.length;
        await stopServer(server);
        await sleep(200);   // drop -> close -> retry loop against a dead port
        const afterDrop = seq.length;
        assert.equal(seq[afterDrop - 1], 'close');
        client.connect();
        await sleep(30);
        assert.equal(seq.filter((e) => e === 'open').length, 2, 'no spurious open');
        assert.ok(seq.length >= n + 1);
        for (let i = 1; i < seq.length; ++i) {
            assert.ok(!(seq[i] === 'open' && seq[i - 1] === 'open'), `no open -> open at ${i}: ${seq}`);
        }
    } finally {
        client.dispose();
    }
});

test('dispose() hard-closes: in-flight cmds against a half-dead peer reject at once', { timeout: 20000 }, async () => {
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 50 });
    client.on('error', () => {});
    let closes = 0;
    client.on('close', () => { ++closes; });
    try {
        client.connect();
        assert.ok(await waitConnected(client, 3000), 'initial connect');
        const a = waitRsp(client, 21, 1500);
        client.sendCmd(21, 'freeze');      // the peer goes half-dead
        await sleep(100);
        const t0 = Date.now();
        client.dispose();
        const r = await a;
        const ms = Date.now() - t0;
        assert.equal(r.ok, false);
        assert.ok(ms < 500, `rejected at once, not after the 30 s close timeout (${ms} ms)`);
        await sleep(200);
        assert.equal(closes, 0, 'a disposed client emits no close');
        assert.equal(client.connected, false);
    } finally {
        client.dispose();
        await stopServer(server);
    }
});

test('dispose() / supersede clear the pending reconnect timer', { timeout: 20000 }, async () => {
    // Backend down: every close schedules a retry after reconnectMs. Counting
    // live timers via the handle WsClient keeps: dispose() must clear it so it
    // can't hold the event loop open for reconnectMs.
    const port = await randomPort();
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 60000 });
    client.on('error', () => {});
    let closes = 0;
    client.on('close', () => { ++closes; });
    client.connect();
    const end = Date.now() + 3000;
    while (closes === 0 && Date.now() < end) await sleep(10);
    assert.equal(closes, 1, 'refused connect surfaces as close');
    assert.ok(client.retryTimer, 'a backoff timer is pending');
    const t = client.retryTimer;
    client.connect();                  // supersede clears it
    assert.equal(client.retryTimer, null, 'supersede cleared the pending timer');
    assert.notEqual(t, null);
    while (closes === 1 && Date.now() < end) await sleep(10);
    assert.ok(client.retryTimer, 'the new close re-armed one timer');
    client.dispose();
    assert.equal(client.retryTimer, null, 'dispose() cleared the pending timer');
    // If the 60 s timer leaked, node --test would hang on this file; the
    // assertions above check the handle directly.
});

test('a malformed URL (constructor throw) keeps the reconnect loop alive; setUrl() recovers', { timeout: 20000 }, async () => {
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: 'not a url', reconnectMs: 50 });
    client.on('error', () => {});
    let closes = 0;
    client.on('close', () => { ++closes; });
    try {
        client.connect();
        assert.equal(closes, 1, 'the synchronous throw surfaces as close');
        await sleep(200);
        assert.ok(closes >= 2, `the loop kept retrying (${closes} closes)`);
        client.setUrl(`ws://127.0.0.1:${port}`);
        assert.ok(await waitConnected(client, 3000), 'the next retry uses the fixed URL and connects');
    } finally {
        client.dispose();
        await stopServer(server);
    }
});

test('kick() never supersedes an open / in-flight connection; it only skips a pending backoff', { timeout: 20000 }, async () => {
    // The extension's auto-respawn fires ~2 s after the drop -- the same moment
    // the close-loop's own retry fires. kick() must leave a connection that has
    // already opened (or is mid-handshake) alone, so its open handler's replay
    // and the cmds sent on it are not rejected as "connection superseded".
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}`, reconnectMs: 5000 });
    client.on('error', () => {});
    const seq = [];
    client.on('open', () => seq.push('open'));
    client.on('close', () => seq.push('close'));
    try {
        client.connect();
        client.kick();                       // handshake in flight: no-op
        assert.ok(await waitConnected(client, 3000), 'initial connect');
        const r = waitRsp(client, 11, 2000);
        client.sendCmd(11, 'hang-free-ping');
        client.kick();                       // open: no-op, in-flight cmd survives
        assert.equal((await r).ok, true, 'cmd sent before kick() still answered');
        await sleep(100);
        assert.deepEqual(seq, ['open'], 'no close/open cycle from kick()');
        assert.equal(server.upgrades, 1, 'kick() made no handshake while connected/connecting');

        // Drop: the close-loop now waits reconnectMs (5 s). kick() connects at once.
        for (const c of server.wss.clients) c.terminate();
        await sleep(100);
        assert.deepEqual(seq, ['open', 'close']);
        const t0 = Date.now();
        client.kick();
        assert.ok(await waitConnected(client, 1000), 'kick() skips the pending backoff');
        assert.ok(Date.now() - t0 < 1000, 'reconnected well before the 5 s backoff');
        await sleep(100);
        assert.deepEqual(seq, ['open', 'close', 'open']);
        assert.equal(server.live, 1, 'exactly one live connection');
    } finally {
        client.dispose();
        await stopServer(server);
    }
});

test('a reply keeps what stands next to data (list_plugins: packages)', { timeout: 20000 }, async () => {
    const port = await randomPort();
    const server = await startServer(port);
    const client = new WsClient({ url: `ws://127.0.0.1:${port}` });
    client.on('error', () => {});
    try {
        client.connect();
        assert.ok(await waitConnected(client, 3000));
        const r = waitRsp(client, 7, 2000);
        client.sendCmd(7, 'list_plugins');
        assert.deepEqual((await r).packages, [{ name: 'p' }]);
    } finally {
        client.dispose();
        await stopServer(server);
    }
});
