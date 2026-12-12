// Node test for step-scan.mjs (the static step scanner, contract §3, D7):
//   - every shared fixture case with a `scan` (protocol/fixtures/step-map/*)
//     is scanned (entry = scenario.cpp as "inspect.cpp" + its quoted #include
//     closure) and compared to scan.json: every field there must match, extra
//     fields in the actual are allowed; warnings compare by code/file/line.
//     template-sample is the spec §2.2 table (contract §3, byte for byte).
//   - CRLF line endings give the identical scan.
//   - the real qa/qa_steps project (entry + #included header).
//   - lexer units: escapes → UTF-8, includes under #if 0, raw strings.
//   - a 20k-line source scans well under the spec §14 budget.
// Regenerate the scan-* goldens after a reviewed behaviour change:
//   UPDATE_SCAN_FIXTURES=1 node --test test/step-scan.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { scanSources, scanIncludes, unescapeC, maskSource, stepAtLine } from "../src/step-scan.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..", "..");
const FIX = path.join(REPO, "protocol", "fixtures", "step-map");
const cases = readdirSync(FIX).filter((d) => existsSync(path.join(FIX, d, "case.json")));

/** Entry + quoted #include closure of a fixture dir, files script-relative. */
function caseSources(dir, entry, crlf = false) {
  const out = [];
  const visit = (rel) => {
    const name = rel === entry ? "inspect.cpp" : rel;
    if (out.some((s) => s.file === name)) return;
    const p = path.join(dir, rel);
    if (!existsSync(p)) return;
    let text = readFileSync(p, "utf8").replace(/\r\n/g, "\n");
    if (crlf) text = text.replace(/\n/g, "\r\n");
    out.push({ file: name, text });
    for (const inc of scanIncludes(text)) if (!inc.angled) visit(path.posix.join(path.posix.dirname(rel), inc.target));
  };
  visit(entry);
  return out;
}

/** Every field of `exp` must equal `act` (arrays: same length, element-wise). */
function assertSubset(act, exp, where) {
  if (Array.isArray(exp)) {
    assert.ok(Array.isArray(act), `${where}: not an array`);
    assert.equal(act.length, exp.length, `${where}: length\n  actual: ${JSON.stringify(act)}`);
    exp.forEach((e, i) => assertSubset(act[i], e, `${where}[${i}]`));
  } else if (exp && typeof exp === "object") {
    assert.ok(act && typeof act === "object", `${where}: not an object`);
    for (const k of Object.keys(exp)) assertSubset(act[k], exp[k], `${where}.${k}`);
  } else assert.equal(act, exp, where);
}

const golden = (scan) => ({
  file: scan.file,
  steps: scan.steps,
  scopes: scan.scopes,
  items: scan.items,
  uses: scan.uses,
  warnings: scan.warnings.map(({ code, file, line }) => ({ code, file, line })),
});

test("template-sample: the spec §2.2 table, exactly (contract §3)", () => {
  const meta = JSON.parse(readFileSync(path.join(FIX, "template-sample", "case.json"), "utf8"));
  const exp = JSON.parse(readFileSync(path.join(FIX, "template-sample", meta.scan), "utf8"));
  const scan = scanSources(caseSources(path.join(FIX, "template-sample"), meta.source));
  assertSubset(scan, exp, "template-sample");
  assert.deepEqual(scan.warnings, []);
  // The table itself, spelled out (spec §2.2 / contract §3).
  assert.deepEqual(scan.steps.map((s) => `${s.tpl} ${s.line}-${s.endLine}${s.branch ? " br" : ""}${s.uses.length ? " " + s.uses : ""}`), [
    "取像 10-12", "補光重拍 15-16 br", "slot/定位口袋 20-22", "slot/找零件 24-26",
    "slot/part/量測 29-31", "slot/part/判定零件 33-34", "slot/數量檢查 37-38", "回報 41-42 comm"]);
  assert.deepEqual(scan.scopes.map((s) => `${s.tpl}<${s.parent} ${s.line}-${s.endLine}`), ["slot<null 19-39", "slot/part<slot 28-35"]);
  assert.deepEqual(scan.items.map((i) => `${i.kind}:${i.name}@${i.step}${i.code ? "#" + i.code : ""}`), [
    "show:img@取像", "show:score@slot/定位口袋", "show:n@slot/找零件", "show:w@slot/part/量測",
    "check:寬度@slot/part/判定零件#2", "check:零件數@slot/數量檢查#3"]);
  assert.deepEqual(scan.uses, [{ instance: "comm", step: "回報", file: "inspect.cpp", line: 42 }]);
});

test("every fixture case with a scan matches its scan.json; CRLF scans the same", () => {
  let n = 0;
  for (const c of cases) {
    const dir = path.join(FIX, c);
    const meta = JSON.parse(readFileSync(path.join(dir, "case.json"), "utf8"));
    if (!meta.scan || !meta.source) continue;
    const srcDir = path.dirname(path.join(dir, meta.source));
    const entry = path.basename(meta.source);
    const scan = scanSources(caseSources(srcDir, entry));
    const scanFile = path.join(dir, meta.scan);
    if (process.env.UPDATE_SCAN_FIXTURES && c.startsWith("scan-"))
      writeFileSync(scanFile, JSON.stringify(golden(scan), null, 2) + "\n");
    assertSubset(scan, JSON.parse(readFileSync(scanFile, "utf8")), c);
    assert.deepEqual(scanSources(caseSources(srcDir, entry, true)), scan, `${c}: CRLF`);
    n++;
  }
  assert.ok(n >= 13, `scanned ${n} cases`);
});

test("edge cases, spelled out (rv-plan-static-scan F4/F7/F9/F10/F12/F14)", () => {
  const scan = (c) => scanSources(caseSources(path.join(FIX, c), "scenario.cpp"));
  const steps = (c) => scan(c).steps.map((s) => `${s.tpl} ${s.line}-${s.endLine}`);
  const codes = (c) => scan(c).warnings.map((w) => `${w.code}@${w.line}`);
  // F10 Allman + multi-line for header: ends before the `if` / `for` line.
  assert.deepEqual(steps("scan-allman"), ["取像 6-7", "補光重拍 11-12", "slot/定位 22-23"]);
  assert.deepEqual(scan("scan-allman").scopes.map((s) => `${s.tpl} ${s.line}-${s.endLine}`), ["slot 19-24"]);
  // F7 lexer: raw strings, char literals, continuation, #if 0, escapes, concatenation.
  assert.deepEqual(scan("scan-lexer").steps.map((s) => s.name), ["a", "判定", "abcd", "multi"]);
  assert.deepEqual(codes("scan-lexer"), ["name-not-literal@18", "name-not-literal@19"]);
  // F4 each forms.
  assert.deepEqual(scan("scan-each-forms").steps.map((s) => s.tpl), ["slot/a", "roi/b", "c", "d", "lane/e", "f"]);
  assert.deepEqual(scan("scan-each-forms").scopes.map((s) => `${s.tpl}${s.parallel ? " par" : ""}`), ["slot", "roi", "lane par"]);
  assert.ok(codes("scan-each-forms").includes("each-form@11") && codes("scan-each-forms").includes("each-form@12")
    && codes("scan-each-forms").includes("each-form@19"));
  // helpers, xi::step(name, fn), step_end, lambdas
  assert.deepEqual(steps("scan-helpers"), ["量測 4-5", "取像 11-12", "計算 13-15", "判定 16-18", "延後 22-22"]);
  // case labels
  assert.deepEqual(steps("scan-switch"), ["分類 5-5", "一 8-10", "二 12-14", "其他 16-17", "結束 20-20"]);
  // F10 one-line bodies never end before their marker
  assert.ok(scan("scan-one-line").steps.every((s) => s.endLine >= s.line));
  // F12 macros, using namespace xi
  assert.deepEqual(codes("scan-macros").filter((c) => c.startsWith("unsupported")), ["unsupported-syntax@8", "unsupported-syntax@9"]);
  // F2 #n per site, source order = file path (code units) then line
  assert.deepEqual(scan("scan-multifile").steps.map((s) => `${s.file}:${s.line} ${s.tpl}`),
    ["inspect.cpp:6 量測#2", "inspect.cpp:9 slot/判定", "inc/steps.hpp:5 量測"]);
  // F3 loops, F14 sibling scopes
  const ld = scan("scan-loops-dups");
  assert.deepEqual(ld.steps.filter((s) => s.loop).map((s) => s.name), ["重拍", "等待"]);
  assert.deepEqual(ld.steps.map((s) => s.tpl), ["cap", "cap#2", "重拍", "等待", "part/量", "part/量#2", "a/b"]);
  for (const c of ["duplicate-name@9", "duplicate-scope@19", "check-no-code@5", "item-before-step@5", "name-chars@22", "name-chars@23"])
    assert.ok(codes("scan-loops-dups").includes(c), c);
  // F9 preprocessor
  assert.deepEqual(scan("scan-ifdef").steps.map((s) => `${s.tpl}${s.cond ? " cond" : ""}`), ["取像", "分割", "分割#2 cond", "新版", "快", "結束"]);
  // F14 namespace / extern "C" wrappers do not make root steps branches
  assert.deepEqual(scan("scan-namespace").steps.map((s) => s.branch), [false, true]);
});

test("qa/qa_steps: entry + #included header, helper site in the header", () => {
  const dir = path.join(REPO, "qa", "qa_steps");
  const scan = scanSources(caseSources(dir, "inspect.cpp"));
  assert.deepEqual(scan.files, ["inspect.cpp", "inspect_steps.hpp"]);
  const helper = scan.steps.find((s) => s.name === "helper");
  assert.equal(helper.file, "inspect_steps.hpp");
  assert.equal(helper.line, 9);
  assert.ok(!scan.steps.some((s) => s.name === "commented out"));
  assert.ok(scan.steps.find((s) => s.name === "bench/a").loop);
  assert.ok(scan.warnings.some((w) => w.code === "name-chars"));
  assert.equal(stepAtLine(scan, "inspect_steps.hpp", 9).name, "helper");
});

test("lexer units", () => {
  assert.equal(unescapeC("\\xE5\\x88\\xA4"), "判");
  assert.equal(unescapeC("q\\\"x\\n"), 'q"x\n');
  assert.equal(unescapeC("\\u5224"), "判");
  assert.equal(unescapeC("寬度"), "寬度");
  assert.deepEqual(scanIncludes(['#include "a.hpp"', "#if 0", '#include "b.hpp"', "#endif", "// #include \"c.hpp\"", "#include <d/e.h>"].join("\n")),
    [{ target: "a.hpp", angled: false }, { target: "d/e.h", angled: true }]);
  const m = maskSource('auto r = R"x(a "}" b)x"; XI_STEP("n");');
  assert.ok(!m.code.includes("}"));
  assert.equal([...m.literals.values()].map((l) => l.text).join("|"), 'a "}" b|n');
});

test("20k-line source scans within budget", () => {
  const body = [];
  for (let i = 0; i < 2000; i++) {
    body.push(`  XI_STEP("s${i}");`, `  auto v${i} = f(${i}); // note`, `  if (v${i}) {`, `    g("}{");`, "  }", "  /* block */", "", "  xi::show(\"k\", v);", "  h();", "");
  }
  const text = ["XI_INSPECT_ENTRY(t, frame) {", "  XI_TRACE_RUN();", ...body, "}"].join("\n");
  const t0 = performance.now();
  const scan = scanSources([{ file: "inspect.cpp", text }]);
  const ms = performance.now() - t0;
  assert.equal(scan.steps.length, 2000);
  assert.equal(scan.steps[1].line - scan.steps[0].line, 10);
  assert.equal(scan.steps[0].endLine, scan.steps[0].line + 8);
  assert.ok(ms < 1500, `scan took ${ms.toFixed(0)} ms`);
  console.log(`# 20k lines: ${ms.toFixed(0)} ms`);
});
