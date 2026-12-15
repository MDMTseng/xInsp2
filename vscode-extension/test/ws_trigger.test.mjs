// Test: compile a script, start continuous mode, verify multiple runs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { spawnBackend } from './helpers/client.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const backendExe = resolve(__dirname, '../../backend/build/Release/xinsp-backend.exe');
const scriptPath = resolve(__dirname, 'fixtures/user_script_example.cpp');


class Client {
    constructor(url) {
        this.ws = new WebSocket(url);
        this.queue = []; this.waiters = [];
        this.ws.on('message', (d, bin) => {
            if (bin) return;
            try { const o = JSON.parse(d.toString()); const w = this.waiters.shift(); if (w) w.resolve(o); else this.queue.push(o); } catch {}
        });
    }
    opened() { return new Promise((r, e) => { this.ws.once('open', r); this.ws.once('error', e); }); }
    send(o) { this.ws.send(JSON.stringify(o)); }
    next(ms = 90000) {
        if (this.queue.length) return Promise.resolve(this.queue.shift());
        return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); this.waiters.push({ resolve: v => { clearTimeout(t); res(v); } }); });
    }
    async nextNonLog(ms = 90000) { for (;;) { const m = await this.next(ms); if (m.type !== 'log' && m.type !== 'event') return m; } }
    // A command's reply is always type:'rsp'. Skip anything else (notably a 'vars'
    // frame still in flight from continuous dispatch) so reading a response can't
    // accidentally grab a buffered vars message — a pre-existing harness race.
    async nextRsp(ms = 90000) { for (;;) { const m = await this.next(ms); if (m.type === 'rsp') return m; } }
    drainText() { const all = [...this.queue]; this.queue = []; return all; }
    close() { try { this.ws.close(); } catch {} }
}

async function withBackend(fn) {
    const { child, port } = await spawnBackend([]);
    let c;
    for (let i = 0; i < 30; ++i) {
        await sleep(100); c = new Client(`ws://127.0.0.1:${port}`);
        try { await c.opened(); break; } catch { try { c.close(); } catch {} c = null; }
    }
    if (!c) { child.kill(); throw new Error('connect failed'); }
    try { return await fn(c, child); }
    finally { c.close(); if (child.exitCode === null) { child.kill(); await sleep(100); } }
}

// "a frame ran" is observed via the run_finished event (the vars frame was
// removed with VAR; run_finished still brackets every inspect).
const isRun = (m) => m.type === 'event' && m.name === 'run_finished';

test('compile + start continuous triggers multiple inspections', async () => {
    await withBackend(async (c) => {
        await c.next(); // hello

        // Compile first
        c.send({ type: 'cmd', id: 1, name: 'compile_and_load', args: { path: scriptPath } });
        const cr = await c.nextRsp();
        assert.equal(cr.ok, true, 'compile ok');

        // Start continuous at 10fps
        c.send({ type: 'cmd', id: 2, name: 'set_timer_fps', args: { fps: 10 } });
        const rsp = await c.nextRsp();
        assert.equal(rsp.ok, true);

        // Wait for runs
        await sleep(1500);
        const msgs = c.drainText();
        const runMsgs = msgs.filter(isRun);
        console.log(`received ${runMsgs.length} run_finished events`);
        assert.ok(runMsgs.length >= 2, `expected >=2 runs, got ${runMsgs.length}`);

        // Stop
        c.send({ type: 'cmd', id: 3, name: 'set_timer_fps', args: { fps: 0 } });
        const stopRsp = await c.nextRsp();
        assert.equal(stopRsp.ok, true);

        // A frame in flight when the timer stopped still finishes.
        for (let id = 4; ; id++) {
            c.send({ type: 'cmd', id, name: 'dispatch_stats' });
            const stats = await c.nextRsp();
            assert.equal(stats.ok, true, stats.error);
            if (stats.data.idle) break;
            assert.ok(id < 600, 'the queues did not empty');
            await sleep(50);
        }
        c.drainText();

        await sleep(500);
        const after = c.drainText().filter(isRun);
        assert.equal(after.length, 0, 'no runs after stop');
    });
});
