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

function randomPort() { return 30000 + Math.floor(Math.random() * 20000); }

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
                ws.send(JSON.stringify({ type: 'rsp', id: m.id, ok: true, data: { pong: m.name } }));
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
    const port = randomPort();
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
    const port = randomPort();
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
    const port = randomPort();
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
    const port = randomPort();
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
        assert.equal(closes, 0, 'no `close` surfaced for the superseded socket (no disconnected flash)');
    } finally {
        client.dispose();
        await stopServer(server);
    }
});
