// ws-client.busy.mjs — the shared shim's connection-lifecycle + single-client
// (503 "busy") handling (review 10 #6). Two detection paths:
//   1. node `ws` lib: the failed HTTP upgrade is visible (statusCode + headers)
//      via an `unexpected-response` event.
//   2. browser: the HTTP status is NOT visible, so the serve.mjs proxy relays the
//      backend 503 as a distinct WS close code (BUSY_CLOSE_CODE); the shim reads
//      that off the close event instead.
// The unit tests drive both with fake sockets (no network); the last test drives a
// real backend to prove single-client enforcement surfaces as a connect reject.
//
//   node --test ui-components/test/ws-client.busy.mjs
//
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { XiClient, BUSY_CLOSE_CODE } from "../src/ws-client.mjs";
import { backendExe, skipLiveBackendTest } from "./backend-exe.mjs";

// --- fake sockets -----------------------------------------------------------
// Browser-style: only on* handler props, no EventEmitter `.on` (so the shim's
// `unexpected-response` capture is skipped, exactly like a real browser).
class BrowserWS {
  constructor(url) { this.url = url; this.binaryType = ""; BrowserWS.last = this; }
  close() {}
  _open() { this.onopen && this.onopen(); }
  _close(code, reason) { this.onclose && this.onclose({ code, reason }); }
}
// node `ws`-lib-style: adds `.on(evt, cb)` including `unexpected-response`.
class NodeWS {
  constructor(url) { this.url = url; this.binaryType = ""; this._on = {}; NodeWS.last = this; }
  on(evt, cb) { this._on[evt] = cb; }
  close() {}
  _unexpected(statusCode, reason) {
    this._on["unexpected-response"] && this._on["unexpected-response"]({}, { statusCode, headers: { "x-xi-reason": reason } });
  }
  _close(code, reason) { this.onclose && this.onclose({ code, reason }); }
}

test("node ws-lib path: a 503 single-client-busy upgrade is classified busy", async () => {
  const c = new XiClient("ws://x/", { WebSocketImpl: NodeWS });
  let closeInfo = null;
  c.onClose((i) => { closeInfo = i; });
  const p = c.connect();
  NodeWS.last._unexpected(503, "single-client-busy");  // the ws lib sees the HTTP reply
  NodeWS.last._close(1006, "");                         // then the socket closes
  await assert.rejects(p, (e) => e.busy === true && /single-client-busy/.test(e.message));
  assert.equal(closeInfo.busy, true, "close event tagged busy");
});

test("browser/proxy path: a BUSY_CLOSE_CODE close is classified busy", async () => {
  const c = new XiClient("ws://x/", { WebSocketImpl: BrowserWS });
  let closeInfo = null;
  c.onClose((i) => { closeInfo = i; });
  const p = c.connect();
  BrowserWS.last._close(BUSY_CLOSE_CODE, "single-client-busy");
  await assert.rejects(p, (e) => e.busy === true);
  assert.equal(closeInfo.busy, true);
  assert.equal(closeInfo.code, BUSY_CLOSE_CODE);
});

test("a plain failure before open is NOT busy (backend down, not owned)", async () => {
  const c = new XiClient("ws://x/", { WebSocketImpl: BrowserWS });
  let closeInfo = null;
  c.onClose((i) => { closeInfo = i; });
  const p = c.connect();
  BrowserWS.last._close(1006, "");
  await assert.rejects(p, (e) => e.busy === false);
  assert.equal(closeInfo.busy, false);
});

test("open then close emits open + a non-busy close (normal disconnect)", async () => {
  const c = new XiClient("ws://x/", { WebSocketImpl: BrowserWS });
  let opened = false, closeInfo = null;
  c.onOpen(() => { opened = true; });
  c.onClose((i) => { closeInfo = i; });
  const p = c.connect();
  BrowserWS.last._open();
  await p;                       // resolves once open (no checkVersion)
  assert.ok(opened, "open event fired");
  BrowserWS.last._close(1000, "bye");
  assert.equal(closeInfo.busy, false);
  assert.equal(closeInfo.code, 1000);
});

// --- integration: a real backend (multi-client seats) --------------------------
// Native WebSocket (undici) can't read the 503 status — that's the platform
// limit the proxy exists to paper over — so for the capacity reject we only assert
// the shim surfaces it as a settled (rejected) connect, not a hang.
const port = 38000 + Math.floor(Math.random() * 20000);

test("real backend: 2nd client is an observer, claimControl hands the seat over, the cap rejects", { skip: skipLiveBackendTest, timeout: 60000 }, async () => {
  const child = spawn(backendExe, [`--port=${port}`], { stdio: ["ignore", "ignore", "inherit"] });
  const url = `ws://127.0.0.1:${port}/`;
  const opened = [];
  const until = async (pred, ms = 3000) => { for (let i = 0; i < ms / 20 && !pred(); i++) await sleep(20); return pred(); };
  try {
    let a;
    for (let i = 0; i < 40 && !a; i++) {
      await sleep(150);
      try { a = await new XiClient(url).connect(); } catch { a = null; }
    }
    assert.ok(a, "first client connected");
    opened.push(a);
    assert.equal((await a.ping()).pong, true, "first client is live");
    assert.ok(await until(() => a.role !== null), "hello tracked");
    assert.equal(a.role, "control", "first connection takes the control seat");

    // A 2nd client is ACCEPTED (observer), and ?role=observer is honoured.
    const b = await new XiClient(url).connect(); opened.push(b);
    assert.ok(await until(() => b.role !== null));
    assert.equal(b.role, "observer");
    const v = await new XiClient(url, { role: "observer" }).connect(); opened.push(v);
    assert.match(v.url, /\?role=observer$/);
    assert.equal((await b.ping()).pong, true, "observer can run read-only commands");
    await assert.rejects(b.claimControl(), /held by connection/, "no force => refused");
    assert.equal((await a.ping()).pong, true, "first client unaffected");

    // Forced handoff: b controls, a hears about it and its tracked role follows.
    const r = await b.claimControl(true);
    assert.equal(r.role, "control");
    assert.ok(await until(() => a.role === "observer" && b.role === "control"), "roles follow control_changed");

    // The connection cap (16): the 17th connect settles as a rejection, never hangs.
    while (opened.length < 16) opened.push(await new XiClient(url).connect());
    const extra = new XiClient(url);
    const settled = await Promise.race([
      extra.connect().then(() => "opened", (e) => `rejected:${e.message}`),
      sleep(5000).then(() => "timeout"),
    ]);
    assert.ok(settled.startsWith("rejected:"), `17th connect rejected, got "${settled}"`);
    assert.equal((await b.ping()).pong, true, "existing clients live after the reject");
  } finally {
    for (const c of opened) c.close();
    if (child.exitCode === null) { child.kill(); await sleep(100); }
  }
});

test("a synchronous WebSocket constructor throw (bad URL) still emits one close", async () => {
  // A consumer's reconnect loop is driven off `close` (vscode-extension
  // wsClient.ts); a throw that only rejected would stop it silently.
  class ThrowingWS { constructor() { throw new SyntaxError("Invalid URL: not a url"); } }
  const c = new XiClient("not a url", { WebSocketImpl: ThrowingWS });
  const closes = [];
  c.onClose((i) => closes.push(i));
  const p = c.connect();
  assert.equal(closes.length, 1, "close emitted synchronously");
  assert.equal(closes[0].busy, false);
  assert.match(closes[0].reason, /Invalid URL/);
  await assert.rejects(p, (e) => e instanceof SyntaxError && !e.beforeOpen && !("busy" in e));
  // opts.retry does not re-attempt it (the same bad URL can't succeed).
  let ctor = 0;
  class CountingWS { constructor() { ctor++; throw new SyntaxError("bad"); } }
  const c2 = new XiClient("x", { WebSocketImpl: CountingWS });
  await assert.rejects(c2.connect({ retry: { attempts: 3 } }));
  assert.equal(ctor, 1, "not retried by opts.retry");
});
