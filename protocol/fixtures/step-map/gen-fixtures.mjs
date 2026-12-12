// Regenerates inspect.cpp, scan.expected.json, trace.sample.json and
// inspect.layout.json from ../template.html (the template is the reference).
// Usage (repo root): node docs/roadmap/step-map-ui/fixtures/gen-fixtures.mjs \
//   docs/roadmap/step-map-ui/template.html docs/roadmap/step-map-ui/fixtures
// trace.error.json and trace.trunc.json are hand-written.
import { readFileSync, writeFileSync } from 'node:fs';
const [,, tplPath, outDir] = process.argv;
const html = readFileSync(tplPath, 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script type="text\/plain" id="sample-source">([\s\S]*?)<\/script>/)[1].replace(/^\n/, '');
const code = html.slice(html.indexOf('// ---------- 1. Inputs'), html.indexOf('// ---------- 3. Model'));
const a = html.indexOf('function parsePath'), b = html.indexOf('const iterNg');
const mdl = html.slice(a, b);
const helpers = html.slice(html.indexOf('function fmt(v)'), html.indexOf('const ms = (us)'));
const $ = () => ({ textContent: '\n' + src });
const fn = new Function('$', 'localStorage', code.replace(/^const FILE/m, 'var FILE') + '\n' + helpers + '\n' + mdl +
  '\nreturn { FILE, DEFAULT_LAYOUT, sampleTrace, scanSource, buildModel };');
const T = fn($, {});
const scan = T.scanSource(src);
const scanOut = {
  file: scan.file,
  steps: scan.steps.map((s) => ({ name: s.name, tpl: s.tpl, scope: s.scope?.tpl ?? null, line: s.line, endLine: s.end, uses: s.uses, branch: s.branch })),
  scopes: scan.scopes.map((s) => ({ name: s.name, tpl: s.tpl, parent: s.parent?.tpl ?? null, line: s.line, endLine: s.end })),
  warnings: scan.warnings,
};
const tr = T.sampleTrace(scan);
// Contract v1 deviations from the template's sample: no notRun (frontend computes
// scan − trace); every step carries "f" (script-relative file).
delete tr.notRun;
tr.verdict.src = tr.verdict.code < 0 ? 'check' : 'auto';
tr.steps = tr.steps.map((s) => ({ p: s.p, f: 'inspect.cpp', l: s.l, t0: s.t0, dt: s.dt, s: s.s }));
const sortKeys = (o) => Array.isArray(o) ? o.map(sortKeys) : o && typeof o === 'object'
  ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])])) : o;
writeFileSync(`${outDir}/inspect.cpp`, src);
writeFileSync(`${outDir}/scan.expected.json`, JSON.stringify(scanOut, null, 2) + '\n');
writeFileSync(`${outDir}/trace.sample.json`, JSON.stringify(tr, null, 2) + '\n');
writeFileSync(`${outDir}/inspect.layout.json`, JSON.stringify(sortKeys(T.DEFAULT_LAYOUT), null, 2) + '\n');
console.log(scanOut.steps.map((s) => `${s.tpl} ${s.line}-${s.endLine}${s.branch ? ' branch' : ''} [${s.uses}]`).join('\n'));
console.log(scanOut.scopes.map((s) => `scope ${s.tpl} ${s.line}-${s.endLine}`).join('\n'), scanOut.warnings, tr.steps.length);
