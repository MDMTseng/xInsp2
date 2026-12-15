// Shared test client — one place, all tests import from here.

import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { tmpProject } from './tmp.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
// XINSP_BACKEND_EXE: same override as the Python and ui-components suites.
export const backendExe = process.env.XINSP_BACKEND_EXE
    || resolve(__dirname, '../../../backend/build/Release/xinsp-backend.exe');
// Script fixtures live beside the tests (the old top-level examples/ dir was removed in THE CUT / moved to qa/).
export const examplesDir = resolve(__dirname, '../fixtures');
export const scriptPath = (name) => resolve(examplesDir, name);

// DEPRECATED for backend spawns — use spawnBackend() (--port=0). A random
// 30000-50000 guess can land in a Windows excluded port range (Hyper-V/WinNAT
// reservations) or an in-use ephemeral port and flake with "failed to bind".
// Kept only for tests that need a port number that is not a backend.
export function randomPort() {
    return 30000 + Math.floor(Math.random() * 20000);
}

// Spawn the backend on --port=0 (the OS picks a free port) and resolve
// { child, port } from its "listening on ws://host:PORT" stderr line (same
// approach as ui-components/test/ws-client.health.mjs). stderr is forwarded to
// ours; `stdout` is 'inherit' (default), 'ignore' or 'pipe'.
// Each backend gets its own temp --machine-dir (removed at process exit) unless
// `args` names one: the default <bin>/../machine holds an exclusive history lock
// that parallel test files would fight over. Pass the same dir to both spawns
// when a test needs machine state to survive a restart.
export function spawnBackend(args = [], { stdout = 'inherit', cwd, exe = backendExe, ms = 30000 } = {}) {
    const child = spawn(exe, ['--port=0', ...withMachineDir(args)], {
        stdio: ['ignore', stdout, 'pipe'],
        ...(cwd ? { cwd } : {}),
    });
    return new Promise((res, rej) => {
        let buf = '', done = false;
        const fail = (e) => { if (done) return; done = true; clearTimeout(t); try { child.kill(); } catch {} rej(e); };
        const t = setTimeout(() => fail(new Error('backend did not report a listening port')), ms);
        child.stderr.on('data', (d) => {
            process.stderr.write(d);
            if (done) return;
            buf += d.toString();
            const m = /listening on ws:\/\/[^:\s]+:(\d+)/.exec(buf);
            if (m) { done = true; clearTimeout(t); buf = ''; res({ child, port: Number(m[1]) }); }
            else if (/failed to bind/.test(buf)) fail(new Error(buf.trim()));
        });
        child.once('exit', (code) => fail(new Error(`backend exited (${code}) before listening`)));
    });
}

/** `args` plus a fresh temp --machine-dir, unless it already names one. */
export function withMachineDir(args = []) {
    return args.some((a) => a.startsWith('--machine-dir')) ? args : [...args, `--machine-dir=${tmpProject('xi-machine-')}`];
}

export class Client {
    constructor(url) {
        this.ws = new WebSocket(url);
        this.textQueue = [];
        this.binaryQueue = [];
        this.textWaiters = [];
        this.binaryWaiters = [];
        this.ws.on('message', (data, isBinary) => {
            if (isBinary) {
                const w = this.binaryWaiters.shift();
                if (w) w.resolve(data);
                else this.binaryQueue.push(data);
            } else {
                try {
                    const obj = JSON.parse(data.toString());
                    const w = this.textWaiters.shift();
                    if (w) w.resolve(obj);
                    else this.textQueue.push(obj);
                } catch {}
            }
        });
    }

    opened() {
        return new Promise((res, rej) => {
            this.ws.once('open', res);
            this.ws.once('error', rej);
        });
    }

    send(obj) { this.ws.send(JSON.stringify(obj)); }

    nextText(ms = 90000) {
        if (this.textQueue.length) return Promise.resolve(this.textQueue.shift());
        return new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error('text timeout')), ms);
            this.textWaiters.push({ resolve: v => { clearTimeout(t); resolve(v); } });
        });
    }

    async nextNonLog(ms = 90000) {
        for (;;) {
            const m = await this.nextText(ms);
            if (m.type !== 'log' && m.type !== 'event') return m;
        }
    }

    nextBinary(ms = 5000) {
        if (this.binaryQueue.length) return Promise.resolve(this.binaryQueue.shift());
        return new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error('binary timeout')), ms);
            this.binaryWaiters.push({ resolve: v => { clearTimeout(t); resolve(v); } });
        });
    }

    // Drain all queued text messages
    drainText() {
        const all = [...this.textQueue];
        this.textQueue = [];
        return all;
    }

    drainLogs() {
        const logs = this.textQueue.filter(m => m.type === 'log');
        this.textQueue = this.textQueue.filter(m => m.type !== 'log');
        return logs;
    }

    // Wait until a condition is met (poll-based, avoids sleep+assert flakiness)
    async waitFor(conditionFn, { timeoutMs = 10000, pollMs = 100 } = {}) {
        const t0 = Date.now();
        while (Date.now() - t0 < timeoutMs) {
            if (conditionFn()) return true;
            await sleep(pollMs);
        }
        return false;
    }

    close() { try { this.ws.close(); } catch {} }
}

// Spawn backend, connect, run fn, clean up. Handles all lifecycle.
// Supply cwd when a test needs to inspect the backend's working directory.
// (--port=0 via spawnBackend; an explicit `port` is still honoured.)
export async function withBackend(fn, { port, cwd, args = [] } = {}) {
    let child;
    if (port) {
        child = spawn(backendExe, withMachineDir([`--port=${port}`, ...args]), {
            stdio: ['ignore', 'inherit', 'inherit'],
            ...(cwd ? { cwd } : {}),
        });
    } else {
        ({ child, port } = await spawnBackend(args, { cwd }));
    }
    let client;
    for (let i = 0; i < 30; ++i) {
        await sleep(100);
        client = new Client(`ws://127.0.0.1:${port}`);
        try { await client.opened(); break; }
        catch { try { client.close(); } catch {} client = null; }
    }
    if (!client) { child.kill(); throw new Error('connect failed'); }
    try { return await fn(client, child, port); }
    finally {
        client.close();
        if (child.exitCode === null) { child.kill(); await sleep(100); }
    }
}

// Helper: compile a script and return the rsp (skipping logs + vars + events)
export async function compileScript(c, path) {
    c.send({ type: 'cmd', id: 100, name: 'compile_and_load', args: { path } });
    for (;;) {
        const m = await c.nextText();
        if (m.type === 'rsp') return m;
        // skip logs, vars, events, instances — all can arrive during compile
    }
}

// Helper: run inspection and return { rsp, vars }
export async function runInspection(c) {
    c.send({ type: 'cmd', id: 101, name: 'run' });
    const rsp = await c.nextNonLog();
    if (!rsp.ok) return { rsp, vars: null };
    const vars = await c.nextNonLog();
    return { rsp, vars };
}
