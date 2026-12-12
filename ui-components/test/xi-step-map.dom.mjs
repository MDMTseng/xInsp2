// xi-step-map.dom.mjs — <xi-step-map> (Step Map phase 1, web/HMI side).
//
//   * src/xex1.mjs is a VERBATIM copy of the expose webUI decoder (drift guard);
//   * a golden xi.steps frame (captured from a real backend run of qa/qa_steps)
//     decodes → rendered statuses, code order (flat), non-colour cue;
//   * later traces: absent site → grey, NG → red, crash trace → threw marker;
//   * transport: subscribe on open, re-subscribe on reconnect, stale on close
//     until a fresh trace, other channels ignored, listeners dropped on removal;
//   * click → `xi-step-select` {path,file,line}; empty state; the HMI `steps` card
//     gets the dashboard's client.
// Runs on the SOURCE modules (vanilla elements, no build needed).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { setupDom, tick } from "./_dom.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..");
const w = setupDom();
const { StepModel, traceFromFrame } = await import("../src/step-map.mjs");
await import("../src/components/xi-step-map.mjs");
const { mountDashboard } = await import("../src/dashboard/dashboard.mjs");

const GOLDEN = readFileSync(path.join(HERE, "fixtures", "xi_steps_frame.bin"));
const settle = async () => { await tick(w); await tick(w); };

// Minimal XiClient stand-in: the surface <xi-step-map> uses (onBinary/onOpen/
// onClose/exchange/ws.readyState), with emit helpers.
class FakeClient {
  constructor(open = true) {
    this.ws = { readyState: open ? 1 : 3 };
    this.l = { binary: new Set(), open: new Set(), close: new Set() };
    this.exchanges = [];
  }
  _on(k, cb) { this.l[k].add(cb); return () => this.l[k].delete(cb); }
  onBinary(cb) { return this._on("binary", cb); }
  onOpen(cb) { return this._on("open", cb); }
  onClose(cb) { return this._on("close", cb); }
  async exchange(name, cmd) { this.exchanges.push({ name, cmd }); return { ok: true, subscribed: cmd.channels }; }
  emit(k, v) { for (const cb of [...this.l[k]]) cb(v); }
  count() { return this.l.binary.size + this.l.open.size + this.l.close.size; }
}

const F = "C:/proj/inspect.cpp";
const trace = (run, steps, extra = {}) => ({ v: 1, run, steps, ...extra });
const st = (p, l, s = "ok", f = F, x) => (x ? { p, f, l, s, x } : { p, f, l, s });

// English unless a test says otherwise: the element's default is navigator.language (D14).
function mount(attrs = "") {
  w.document.body.innerHTML = `<xi-step-map ${/\blang=/.test(attrs) ? "" : 'lang="en" '}${attrs}></xi-step-map>`;
  return w.document.body.firstElementChild;
}
const btns = (el) => [...el.shadowRoot.querySelectorAll(".node")];
const view = (el) => btns(el).map((b) => `${b.querySelector(".nm").textContent}:${b.className.replace("node ", "")}:${b.querySelector(".ic").textContent}`);

test("xex1.mjs is a verbatim copy of the expose webUI decoder (drift guard)", () => {
  const cut = (t) => t.slice(t.indexOf("// <XEX1-DECODER>"), t.indexOf("// </XEX1-DECODER>"));
  const shipped = cut(readFileSync(path.join(REPO, "toolbox", "expose", "ui", "index.html"), "utf8"));
  const copy = cut(readFileSync(path.join(REPO, "ui-components", "src", "xex1.mjs"), "utf8"));
  assert.ok(shipped.length > 1000, "decoder region found in index.html");
  assert.equal(copy, shipped, "re-copy the XEX1-DECODER region from toolbox/expose/ui/index.html into src/xex1.mjs");
});

test("golden xi.steps frame → trace → nodes in code order", () => {
  const t = traceFromFrame(GOLDEN);
  assert.ok(t, "golden frame decodes to a v1 trace");
  assert.equal(t.run, 1);
  assert.deepEqual(t.steps.map((s) => s.p), ["acquire", "measure", "helper", "judge"], "trace is first-execution order");
  const m = new StepModel();
  m.apply(t);
  // Code order: files by first appearance (inspect.cpp, then the header), then line.
  assert.deepEqual(m.nodes().map((n) => `${n.name}@${n.base}:${n.line}:${n.status}`),
    ["acquire@inspect.cpp:81:ok", "measure@inspect.cpp:86:ok", "judge@inspect.cpp:93:ok", "helper@inspect_steps.hpp:9:ok"]);
  // Same bytes as an ArrayBuffer (what a browser WS delivers) decode identically.
  const ab = GOLDEN.buffer.slice(GOLDEN.byteOffset, GOLDEN.byteOffset + GOLDEN.byteLength);
  assert.deepEqual(traceFromFrame(ab), t);
  assert.equal(traceFromFrame(GOLDEN, "other.channel"), undefined, "channel filter");
});

test("non-xi.steps frames are ignored (image golden, garbage, short)", () => {
  const img = readFileSync(path.join(REPO, "protocol", "fixtures", "binary", "v3_blob_image.bin"));
  assert.equal(traceFromFrame(img), undefined);
  assert.equal(traceFromFrame(new Uint8Array([1, 2, 3])), undefined);
  assert.equal(traceFromFrame("XEX1 nope"), undefined);
});

test("renders the golden frame: green + ✓ cue, grey for a site absent from the next run, red for NG", async () => {
  const el = mount();
  const c = new FakeClient(true);
  el.client = c;
  await settle();
  assert.equal(c.exchanges.length, 1);
  const { name: sinkName, cmd: sub } = c.exchanges[0];
  assert.equal(sinkName, "expose");
  assert.deepEqual([sub.command, sub.channels], ["subscribe", ["xi.steps"]],
    "subscribes xi.steps on the expose instance when already open");
  assert.match(sub.owner, /^xi-step-map#\d+-/, "as its own owner (expose ref-counts per owner)");
  assert.match(sub.session, /^web-/, "tagged with the connection's session");
  assert.equal(el.state, "empty");
  assert.match(el.shadowRoot.querySelector(".empty").textContent, /XI_STEP_RUN\(\)/, "empty state explains what is needed");

  c.emit("binary", GOLDEN);
  await settle();
  assert.equal(el.state, "live");
  assert.equal(el.run, 1);
  assert.deepEqual(view(el), ["acquire:ok:✓", "measure:ok:✓", "judge:ok:✓", "helper:ok:✓"]);
  assert.match(el.shadowRoot.querySelector(".run").textContent, /Run 1 · 4 step\(s\) ran · all ok/);
  assert.match(btns(el)[0].getAttribute("aria-label"), /acquire: ran ok/, "status word for non-colour readers");

  // Next run: measure NG, helper + judge did not run (sites remembered → grey).
  const g = traceFromFrame(GOLDEN);
  el.feedTrace(trace(2, [g.steps[0], { ...g.steps[1], s: "ng" }]));
  await settle();
  assert.deepEqual(view(el), ["acquire:ok:✓", "measure:ng:✕", "judge:none:–", "helper:none:–"]);
  assert.match(btns(el)[2].getAttribute("aria-label"), /judge: not run/);
  assert.match(el.shadowRoot.querySelector(".run").textContent, /Run 2 · 2 step\(s\) ran · 1 NG/);
});

test("flat: no name-based groups, full path as the label; seeded markers show grey before they run", async () => {
  const el = mount();
  el.markers = [{ p: "never", f: F, l: 99 }];
  el.feedTrace(trace(7, [st("grab", 3), st("edge", 10), st("width", 12, "ng"), st("judge", 20)]));
  await settle();
  const secs = [...el.shadowRoot.querySelectorAll("section")];
  assert.equal(secs.length, 1, "one flat section");
  assert.equal(el.shadowRoot.querySelectorAll("h4").length, 0, "no group headings");
  assert.deepEqual([...secs[0].querySelectorAll(".nm")].map((n) => n.textContent),
    ["grab", "edge", "width", "judge", "never"]);
  assert.equal(el.nodes.find((n) => n.path === "never").status, "none");
  assert.equal(el.nodes.find((n) => n.path === "width").status, "ng");
});

test("a crashed run is drawn as itself (threw mark); the next good run clears the mark, the crash stays a banner", async () => {
  const el = mount();
  el.feedTrace(trace(3, [st("acquire", 5), st("explode", 9, "ng", F, 1)], { x: 1 }));
  await settle();
  assert.deepEqual(view(el), ["acquire:ok:✓", "explode:ng threw:✕"]);
  assert.match(el.shadowRoot.querySelector(".run").textContent, /Run 3 · 2 step\(s\) ran · threw in “explode”/);
  const crash = el.shadowRoot.querySelector(".crash");
  assert.ok(!crash.classList.contains("on"), "no banner while the crash IS the shown run");
  el.feedTrace(trace(4, [st("acquire", 5), st("judge", 12)]));
  await settle();
  assert.deepEqual(view(el), ["acquire:ok:✓", "explode:none:–", "judge:ok:✓"], "⚠ is not sticky");
  assert.ok(crash.classList.contains("on"));
  assert.match(crash.textContent, /Last crash: run 3 threw in step “explode” \(inspect\.cpp:9\)/);
  assert.equal(el.run, 4, "colours come from the newer run, not the crashed one");
});

test("lang (D14): zh-TW and en word the same run; switching the attribute re-renders live; step names never translated", async () => {
  const el = mount('lang="zh-TW"');
  el.feedTrace(trace(3, [st("取像", 5), st("explode", 9, "ng", F, 1)], { x: 1 }));
  el.feedTrace(trace(4, [st("取像", 5), st("judge", 12)]));
  await settle();
  const $ = (s) => el.shadowRoot.querySelector(s).textContent;
  assert.equal(el.locale, "zh-TW");
  assert.equal($(".run"), "執行 #4 · 已執行 2 步 · 全部 OK");
  assert.equal($(".crash"), "上次中止：執行 #3 在步驟「explode」（inspect.cpp:9）丟出例外。");
  assert.match(btns(el)[1].getAttribute("aria-label"), /^explode: 本次未執行$/);
  assert.equal(btns(el)[0].querySelector(".nm").textContent, "取像");
  el.setAttribute("lang", "en-GB");                    // any BCP-47 tag: zh-* → zh-TW, else en
  await settle();
  assert.equal(el.locale, "en");
  assert.equal($(".run"), "Run 4 · 2 step(s) ran · all ok");
  assert.equal($(".crash"), "Last crash: run 3 threw in step “explode” (inspect.cpp:9).");
  assert.match(btns(el)[1].getAttribute("aria-label"), /^explode: not run$/);
  assert.equal(btns(el)[0].querySelector(".nm").textContent, "取像", "user step names are data");
  // empty state is rebuilt in the new language too
  const e2 = mount('lang="zh-TW"');
  await settle();
  assert.match(e2.shadowRoot.querySelector(".empty").innerHTML, /還沒有步驟.*<code>expose<\/code>.*<code>xi\.steps<\/code>/s);
  e2.setAttribute("lang", "en");
  await settle();
  assert.match(e2.shadowRoot.querySelector(".empty").textContent, /^No steps yet/);
});

test("path is the identity: a moved line keeps the node; one path at two sites is one node (ng wins, first site is the target)", () => {
  const m = new StepModel();
  m.apply(trace(1, [st("measure", 10), st("judge", 20)]));
  m.apply(trace(2, [st("measure", 14), st("judge", 24)]));          // lines moved (edit, no recompile reset)
  assert.deepEqual(m.nodes().map((n) => `${n.key}@${n.line}:${n.status}`), ["measure@10:ok", "judge@20:ok"],
    "no phantom duplicate node for the moved line");
  const d = new StepModel();
  d.apply(trace(5, [st("check", 30, "ok"), st("check", 12, "ng"), st("tail", 40)]));
  const n = d.nodes();
  assert.equal(n.length, 2, "two XI_STEP(\"check\") sites → one node");
  assert.deepEqual([n[0].path, n[0].line, n[0].status, n[0].sites], ["check", 12, "ng", 2],
    "ng from either site wins; the jump target is the first site in code order");
  assert.deepEqual(d.dupes(), [{ path: "check", sites: 2 }]);
});

test("click emits xi-step-select {path,file,line} (bubbles out of the shadow root)", async () => {
  const el = mount();
  el.feedTrace(trace(1, [st("edge", 10)]));
  await settle();
  let got = null;
  w.document.body.addEventListener("xi-step-select", (e) => { got = e.detail; });
  btns(el)[0].click();
  assert.deepEqual(got, { path: "edge", file: F, line: 10 });
});

test("reconnect: close → stale (map kept, dimmed); open → re-subscribe, still stale; fresh trace → live", async () => {
  const el = mount('sink="ex2"');
  const c = new FakeClient(false);               // not yet connected: subscribes on open
  el.client = c;
  await settle();
  assert.equal(c.exchanges.length, 0);
  c.ws.readyState = 1; c.emit("open", {});
  await settle();
  assert.equal(c.exchanges.length, 1);
  assert.equal(c.exchanges[0].name, "ex2", "sink attribute picks the expose instance");
  c.emit("binary", GOLDEN);
  await settle();
  assert.equal(el.state, "live");

  c.ws.readyState = 3; c.emit("close", { busy: false, code: 1006, reason: "" });
  await settle();
  assert.equal(el.state, "stale");
  assert.ok(el.shadowRoot.querySelector(".wrap").classList.contains("stale"), "dimmed + dashed");
  assert.match(el.shadowRoot.querySelector(".pill").textContent, /disconnected/);
  assert.equal(btns(el).length, 4, "last map is kept while disconnected");

  c.ws.readyState = 1; c.emit("open", {});
  await settle();
  assert.equal(c.exchanges.length, 2, "re-subscribed on reconnect (new connection = new session)");
  assert.equal(el.state, "stale", "still stale until a trace arrives on the new connection");
  assert.match(el.shadowRoot.querySelector(".pill").textContent, /stale — waiting/);

  // Any fresh run ends staleness — a crashed one too (it is published at once).
  el.feedTrace(trace(2, [st("acquire", 5, "ng", F, 1)], { x: 1 }));
  assert.equal(el.state, "live");
  c.emit("binary", GOLDEN);                      // run 1 arriving late: older, ignored
  await settle();
  assert.equal(el.state, "live");
  assert.equal(el.run, 2, "a late older run never repaints the newer one");
  assert.ok(!el.shadowRoot.querySelector(".wrap").classList.contains("stale"));
});

test("parallel dispatch: an older crash finishing late does not overwrite the newer run; it updates the banner", async () => {
  const el = mount();
  el.feedTrace(trace(11, [st("acquire", 5), st("judge", 12)]));
  el.feedTrace(trace(10, [st("acquire", 5), st("explode", 9, "ng", F, 1)], { x: 1 }));
  await settle();
  assert.equal(el.run, 11);
  assert.deepEqual(view(el), ["acquire:ok:✓", "judge:ok:✓"], "the older crash adds no node, no ⚠");
  assert.match(el.shadowRoot.querySelector(".crash").textContent, /Last crash: run 10 threw in step “explode”/);
});

test("subscribe failure is surfaced; removal drops client listeners, re-insert re-attaches", async () => {
  const el = mount();
  const c = new FakeClient(true);
  c.exchange = async () => { throw new Error("no such instance"); };
  el.client = c;
  await settle();
  assert.match(el.shadowRoot.querySelector(".note").textContent, /no “expose” instance answered/);
  assert.equal(c.count(), 3);
  el.remove();
  assert.equal(c.count(), 0, "a removed element does not keep listening");
  w.document.body.appendChild(el);
  assert.equal(c.count(), 3, "re-attached on reconnect to the DOM");
});

test("subscription lifetime: per-element owner, shared session; removal / client swap unsubscribe", async () => {
  w.document.body.innerHTML = "<xi-step-map></xi-step-map><xi-step-map></xi-step-map>";
  const [a, b] = w.document.body.children;
  const c = new FakeClient(true);
  a.client = c; b.client = c;
  await settle();
  const subs = c.exchanges.map((e) => e.cmd);
  assert.deepEqual(subs.map((s) => s.command), ["subscribe", "subscribe"]);
  assert.notEqual(subs[0].owner, subs[1].owner, "one owner per element");
  assert.equal(subs[0].session, subs[1].session, "one session per connection, shared");

  a.remove();
  await settle();
  const u1 = c.exchanges[2] && c.exchanges[2].cmd;
  assert.deepEqual(u1 && [u1.command, u1.channels, u1.owner, u1.session],
    ["unsubscribe", ["xi.steps"], subs[0].owner, subs[0].session], "removed element releases ITS ref only");
  assert.equal(c.exchanges.length, 3);

  w.document.body.appendChild(a);                // re-insert: subscribes again, same owner
  await settle();
  assert.deepEqual([c.exchanges[3].cmd.command, c.exchanges[3].cmd.owner], ["subscribe", subs[0].owner]);

  // a reconnect is a new WebSocket -> a new session (expose drops the old one's owners)
  c.ws = { readyState: 1 };
  c.emit("open", {});
  await settle();
  const fresh = c.exchanges.slice(4).map((e) => e.cmd);
  assert.equal(fresh.length, 2);
  assert.ok(fresh.every((s) => s.command === "subscribe" && s.session !== subs[0].session));
  assert.equal(fresh[0].session, fresh[1].session);

  const c2 = new FakeClient(true);               // handed another client: release on the old one
  b.client = c2;
  await settle();
  assert.deepEqual([c.exchanges[6].cmd.command, c.exchanges[6].cmd.owner], ["unsubscribe", subs[1].owner]);
  assert.equal(c2.exchanges[0].cmd.command, "subscribe");

  c.ws.readyState = 3;                           // closed socket: nothing to send
  a.remove();
  await settle();
  assert.equal(c.exchanges.length, 7, "no unsubscribe on a closed connection");
  b.remove();
  await settle();
  assert.equal(c2.exchanges.at(-1).cmd.command, "unsubscribe");
});

test("HMI `steps` card: mountDashboard hands it the shared client", async () => {
  const host = w.document.createElement("div");
  w.document.body.replaceChildren(host);
  const c = new FakeClient(true);
  c.onEvent = () => () => {};
  c.cmd = async () => ({});
  const d = mountDashboard(host, { client: c, pollStatsMs: 60000,
    dashboard: { layout: { card: { type: "steps", config: { title: "Steps" } } } } });
  await settle();
  const map = host.querySelector("xi-card-steps").shadowRoot.querySelector("xi-step-map");
  assert.ok(map, "steps card hosts an <xi-step-map>");
  assert.equal(c.exchanges.length, 1, "it subscribed through the dashboard's client");
  c.emit("binary", GOLDEN);
  await settle();
  assert.equal(map.nodes.length, 4);
  d.destroy();
});

test("dashboard tabs keep a split body's display:flex on the active tab (steps card gets its height)", async () => {
  const host = w.document.createElement("div");
  w.document.body.replaceChildren(host);
  const c = new FakeClient(true);
  c.onEvent = () => () => {};
  c.cmd = async () => ({});
  const d = mountDashboard(host, { client: c, pollStatsMs: 60000, dashboard: { layout: { active: 0, tabs: [
    { name: "A", child: { dir: "col", weights: [1, 1], children: [
      { card: { type: "verdict" } }, { card: { type: "steps" } }] } },
    { name: "B", child: { card: { type: "yield" } } }] } } });
  await settle();
  const steps = host.querySelector("xi-card-steps");
  assert.equal(steps.parentElement.style.display, "flex", "was reset to '' (block) → the 2nd row collapsed off-screen");
  d.destroy();
});

test("stale sites: a successful recompile drops trace-learned sites (seeds stay); a backend restart (lower run id after reconnect) starts over", async () => {
  const el = mount();
  const c = new FakeClient(true);
  let onEv = null, offs = 0;
  c.onEvent = (cb) => { onEv = cb; return () => { offs++; onEv = null; }; };
  el.client = c;
  el.markers = [{ p: "seeded", f: F, l: 2 }];
  el.feedTrace(trace(10, [st("a", 5), st("b", 9)]));
  await settle();
  assert.deepEqual(btns(el).map((b) => b.querySelector(".nm").textContent), ["seeded", "a", "b"]);

  // The script is edited: "b" moved to line 12. Without the reset the old line-9
  // site would linger forever as a phantom grey "b".
  onEv({ type: "event", name: "compile_finished", data: { ok: true } });
  el.feedTrace(trace(11, [st("a", 5), st("b", 12)]));
  await settle();
  assert.deepEqual(view(el), ["seeded:none:–", "a:ok:✓", "b:ok:✓"]);
  onEv({ type: "event", name: "compile_finished", data: { ok: false } });   // failed compile: old DLL keeps running
  await settle();
  assert.equal(btns(el).length, 3);

  // Disconnect, the backend restarts with another script: run ids restart lower.
  c.ws.readyState = 3; c.emit("close", { busy: false, code: 1006, reason: "" });
  c.ws.readyState = 1; c.emit("open", {});
  el.feedTrace(trace(1, [st("other", 7)]));
  await settle();
  assert.equal(el.state, "live");
  assert.deepEqual(view(el), ["seeded:none:–", "other:ok:✓"]);

  el.remove();
  assert.equal(offs, 1, "the event listener is dropped with the element");
});
