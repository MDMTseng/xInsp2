// The step trace contract (docs/roadmap/step-map-ui/contract.md §2) against the
// shared fixtures in protocol/fixtures/step-map/ (the same files the C++ ctest
// compares to). Decoder: src/step-trace.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodeTrace, parseTraceJson, normalizeTrace, escapeName, TRACE_SCHEMA } from "../src/step-trace.mjs";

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
