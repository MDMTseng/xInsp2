// The step trace contract (docs/roadmap/step-map-ui/contract.md §2) against the
// shared fixtures in protocol/fixtures/step-map/ (the same files the C++ ctest
// compares to). Decoder: src/step-trace.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  decodeTrace, parseTraceJson, normalizeTrace, escapeName, TRACE_SCHEMA,
  SHOW_PREFIX, showChannel, showPathOf, tracePackFromFrame, showFromFrame, showBelongsTo, showDataUrl,
} from "../src/step-trace.mjs";

const FIX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "protocol", "fixtures", "step-map");
const json = (...p) => JSON.parse(readFileSync(path.join(FIX, ...p), "utf8"));
const cases = readdirSync(FIX).filter((d) => existsSync(path.join(FIX, d, "case.json")));

test("every fixture case is a normalized xi.trace/1 that decodes", () => {
  assert.ok(cases.length >= 3);
  for (const c of cases) {
    const meta = json(c, "case.json");
    if (!meta.trace) continue;
    const raw = json(c, meta.trace);
    assert.equal(raw.schema, TRACE_SCHEMA, c);
    assert.deepEqual(normalizeTrace(raw), raw, `${c}: stored normalized`);
    assert.ok(parseTraceJson(JSON.stringify(raw)), c);
    const d = decodeTrace(raw);
    for (const s of d.steps) assert.ok(s.path && s.siteKey.includes(":"), c);
  }
});

test("template-sample: paths, sequence, iterations, verdict attribution", () => {
  const d = decodeTrace(json("template-sample", "trace.json"));
  assert.equal(d.steps.length, 21);
  assert.equal(d.steps[0].path, "取像");
  assert.equal(d.steps[3].path, "slot[0]/part[0]/量測");
  assert.equal(d.steps[3].tpl, "slot/part/量測");
  assert.equal(d.steps[3].siteKey, "inspect.cpp:29");
  assert.equal(d.verdict.path, "slot[1]/part[1]/判定零件");
  assert.equal(d.checks[d.verdict.check].path, "slot[1]/part[1]/判定零件:寬度");
  assert.deepEqual(d.iters.filter((i) => i.tpl === "slot").map((i) => [i.prefix, i.label, i.s]),
    [["slot[0]/", "A1", "ok"], ["slot[1]/", "A2", "ng"], ["slot[2]/", "A3", "ng"]]);
  // not-run per site = scan sites with no trace entry (contract §1)
  const scan = json("template-sample", "scan.json");
  const ran = new Set(d.steps.map((s) => s.siteKey));
  assert.deepEqual(scan.steps.filter((s) => !ran.has(`inspect.cpp:${s.line}`)).map((s) => s.tpl), ["補光重拍"]);
});

test("crash and trunc keep their key entries", () => {
  const c = decodeTrace(json("crash", "trace.json"));
  assert.equal(c.crashed, true);
  assert.equal(c.verdict, null);
  assert.equal(c.steps.at(-1).s, "error");
  const t = decodeTrace(json("trunc", "trace.json"));
  assert.ok(t.trunc && t.trunc.steps > 0);
  assert.equal(t.verdict.path, "slot[1]/part[1]/判定零件", "the verdict step survives truncation");
  assert.equal(t.checks[t.verdict.check].ok, false, "the first failing check survives");
  assert.equal(t.iters.length, 8, "iteration verdicts are never truncated");
});

test("duplicate #n per site, occurrence ~k, reserved-name escaping", () => {
  const d = decodeTrace({
    schema: TRACE_SCHEMA, level: "full", files: ["inspect.cpp", "inc/h.hpp"], file: 0,
    scopes: [], sites: [[1, 5, "x", -1], [0, 30, "x", -1], [0, 10, "x", -1]], csites: [], iters: [],
    steps: [[0, [], 1, 0, 1, 0], [1, [], 1, 2, 1, 0], [1, [], 2, 4, 1, 0], [2, [], 1, 6, 1, 0]],
    checks: [], vals: [], shows: [], verdict: null,
  });
  // fallback order without a scan: file path (code units), then line: inc/h.hpp:5, inspect.cpp:10, inspect.cpp:30
  assert.deepEqual(d.steps.map((s) => s.path), ["x", "x#3", "x#3~2", "x#2"]);
  assert.equal(escapeName("a/b[1]#c:d~e|f%"), "a%2Fb%5B1%5D%23c%3Ad%7Ee%7Cf%25");
});

// ---- transport (P1, contract §2.9): REAL frames captured from a live backend
// run of qa/qa_steps (XI_STEPS_DUMP_FRAMES=1): an NG run's xi.steps pack and a
// step image that went script -> ui-egress -> expose.
const FX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "fixtures");
const frame = (f) => new Uint8Array(readFileSync(path.join(FX, f)));

test("show channel <-> path", () => {
  assert.equal(SHOW_PREFIX, "xi.show:");
  assert.equal(showChannel("slot[1]/定位"), "xi.show:slot[1]/定位");
  assert.equal(showPathOf("xi.show:slot[1]/定位"), "slot[1]/定位");
  assert.equal(showPathOf("xi.show:"), undefined);
  assert.equal(showPathOf("xi.steps"), undefined);
  assert.equal(showPathOf(7), undefined);
});

test("real xi.steps frame: pack tags + trace", () => {
  const p = tracePackFromFrame(frame("step-trace.xex1"));
  assert.ok(p, "decodes");
  assert.equal(p.trace.schema, TRACE_SCHEMA);
  assert.equal(p.seq, p.trace.run, "$seq == trace.run");
  assert.equal(p.level, "full", "an NG run is sent full");
  assert.equal(p.verdict, -2);
  assert.match(p.runUid, /^[0-9a-f]{16}-\d+$/);
  assert.equal(p.runUid, p.trace.run_uid);
  const d = decodeTrace(p.trace);
  assert.equal(d.verdict.path, "slot[1]/量測");
  assert.equal(d.verdict.msg, "slot[1]/量測:寬度 6.31 ∉ [5.80, 6.20]");
  assert.equal(tracePackFromFrame(frame("step-show.xex1")), undefined, "a show frame is not a trace");
  assert.equal(tracePackFromFrame(new Uint8Array([1, 2, 3])), undefined);
});

test("real xi.show frame: run tags, site, image, pairing rule (D6)", () => {
  const s = showFromFrame(frame("step-show.xex1"));
  assert.ok(s, "decodes");
  assert.equal(s.channel, "xi.show:slot[1]/定位");
  assert.equal(s.path, "slot[1]/定位");
  assert.equal(s.key, "roi");
  assert.match(s.site, /^inspect\.cpp:\d+$/);
  assert.match(s.runUid, /^[0-9a-f]{16}-\d+$/);
  assert.ok(s.runUid.endsWith(`-${s.seq}`), "run_uid ends with the run id = seq");
  assert.equal(s.w, 32); assert.equal(s.h, 24);
  assert.ok(s.jpeg || s.raw, "carries pixels");
  if (s.jpeg) assert.ok(showDataUrl(s).startsWith("data:image/jpeg;base64,/9j/"));
  // pairing: same run only, and the node's site when given
  const same = { run: s.seq, run_uid: s.runUid };
  assert.equal(showBelongsTo(s, same), true);
  assert.equal(showBelongsTo(s, { run: s.seq, runUid: s.runUid }), true, "decoded form");
  assert.equal(showBelongsTo(s, same, s.site), true);
  assert.equal(showBelongsTo(s, same, "inspect.cpp:1"), false, "another site (a #n duplicate)");
  assert.equal(showBelongsTo(s, { run: s.seq + 1, run_uid: s.runUid }), false);
  assert.equal(showBelongsTo(s, { run: s.seq, run_uid: "0000000000000000-" + s.seq }), false, "another DLL load");
  const t = tracePackFromFrame(frame("step-trace.xex1"));
  assert.equal(showBelongsTo(s, t.trace), false, "an image never shows under another run's trace");
  assert.equal(showFromFrame(frame("step-trace.xex1")), undefined);
});
