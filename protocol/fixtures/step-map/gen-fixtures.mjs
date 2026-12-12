// Regenerates the template-derived step-map fixtures (contract §7) from
// docs/roadmap/step-map-ui/template.html, the reference implementation:
//   template-sample/{scenario.cpp, scan.json, trace.json, layout.json, case.json}
//   crash/{trace.json, case.json}, trunc/{trace.json, case.json}
// Usage (repo root):  node protocol/fixtures/step-map/gen-fixtures.mjs
// The template keeps producing its own expanded sample trace; this script
// encodes it as xi.trace/1 (compact) and stores it normalized (normalizeTrace).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeTrace, TRACE_SCHEMA, STATUS } from '../../../ui-components/src/step-trace.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..', '..');
const html = readFileSync(join(REPO, 'docs/roadmap/step-map-ui/template.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script type="text\/plain" id="sample-source">([\s\S]*?)<\/script>/)[1].replace(/^\n/, '');
const code = html.slice(html.indexOf('// ---------- 1. Inputs'), html.indexOf('// ---------- 3. Model'));
const helpers = html.slice(html.indexOf('function fmt(v)'), html.indexOf('const ms = (us)'));
const T = new Function('$', code.replace(/^const FILE/m, 'var FILE') + '\n' + helpers +
  '\nreturn { FILE, DEFAULT_LAYOUT, sampleTrace, scanSource };')(() => ({ textContent: '\n' + src }));

const sortKeys = (o) => Array.isArray(o) ? o.map(sortKeys) : o && typeof o === 'object'
  ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sortKeys(o[k])])) : o;
// 2-space JSON; an array with no objects inside is written on one line.
function pretty(v, ind = '') {
  const flat = (x) => Array.isArray(x) ? x.every(flat) : (x === null || typeof x !== 'object');
  if (Array.isArray(v)) {
    if (flat(v)) return JSON.stringify(v);
    return '[\n' + v.map((x) => ind + '  ' + pretty(x, ind + '  ')).join(',\n') + '\n' + ind + ']';
  }
  if (v && typeof v === 'object') {
    const ks = Object.keys(v);
    if (!ks.length) return '{}';
    return '{\n' + ks.map((k) => `${ind}  ${JSON.stringify(k)}: ${pretty(v[k], ind + '  ')}`).join(',\n') + '\n' + ind + '}';
  }
  return JSON.stringify(v);
}
const write = (rel, obj) => {
  const p = join(HERE, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, typeof obj === 'string' ? obj : pretty(obj) + '\n');
};

// ---- scan (the template's scanSource, exported fields of contract §3) ------
const scan = T.scanSource(src);
write('template-sample/scenario.cpp', src);
write('template-sample/scan.json', {
  file: scan.file,
  steps: scan.steps.map((s) => ({ name: s.name, tpl: s.tpl, scope: s.scope?.tpl ?? null, line: s.line, endLine: s.end, uses: s.uses, branch: s.branch })),
  scopes: scan.scopes.map((s) => ({ name: s.name, tpl: s.tpl, parent: s.parent?.tpl ?? null, line: s.line, endLine: s.end })),
  warnings: scan.warnings,
});
write('template-sample/layout.json', sortKeys(T.DEFAULT_LAYOUT));

// ---- expanded template trace → xi.trace/1 ----------------------------------
const lines = src.split('\n');
const lineOf = (re) => lines.findIndex((l) => re.test(l)) + 1;
function encode(tr, { level = 'full' } = {}) {
  const files = [T.FILE];
  const scopes = [], scopeIx = new Map();
  const scopeOf = (names) => {               // ['slot','part'] → scope index
    let parent = -1;
    names.forEach((n, d) => {
      const key = names.slice(0, d + 1).join('/');
      if (!scopeIx.has(key)) { scopeIx.set(key, scopes.length); scopes.push([n, parent]); }
      parent = scopeIx.get(key);
    });
    return parent;
  };
  const sites = [], siteIx = new Map();
  const parse = (p) => {
    const segs = p.split('/'); const name = segs.pop();
    const chain = segs.map((s) => { const m = /^(.*)\[(\d+)\]$/.exec(s); return [m[1], +m[2]]; });
    return { name, names: chain.map((c) => c[0]), idx: chain.map((c) => c[1]) };
  };
  const stepIx = new Map();
  const steps = tr.steps.map((s, i) => {
    const q = parse(s.p);
    const sc = scopeOf(q.names);
    const key = `0:${s.l}`;
    if (!siteIx.has(key)) { siteIx.set(key, sites.length); sites.push([0, s.l, q.name, sc]); }
    stepIx.set(s.p, i);
    return [siteIx.get(key), q.idx, 1, s.t0, s.dt, STATUS.indexOf(s.s)];
  });
  const csites = [], csIx = new Map();
  const checks = tr.checks.map((c) => {
    const l = lineOf(new RegExp(`xi::check\\("${c.n}"`));
    const key = `0:${l}`;
    if (!csIx.has(key)) { csIx.set(key, csites.length); csites.push([0, l, c.n, c.code]); }
    return [csIx.get(key), stepIx.get(c.p), c.v, c.op, c.lim, c.ok ? 1 : 0];
  });
  // Iteration verdicts: worst status of the steps under each iteration prefix.
  const rank = { ran: 0, ok: 1, ng: 2, error: 3 };
  const iters = [], itIx = new Map();
  tr.steps.forEach((s) => {
    const q = parse(s.p);
    for (let d = 1; d <= q.names.length; d++) {
      const key = q.names.slice(0, d).map((n, j) => `${n}[${q.idx[j]}]`).join('/');
      if (!itIx.has(key)) {
        itIx.set(key, iters.length);
        const label = d === 1 && q.names[0] === 'slot' ? `A${q.idx[0] + 1}` : null;   // sample labels
        iters.push([scopeOf(q.names.slice(0, d)), q.idx.slice(0, d), label, 0]);
      }
      const it = iters[itIx.get(key)];
      if (rank[s.s] > it[3]) it[3] = rank[s.s];
    }
  });
  const vals = tr.vals.map((v) => [stepIx.get(v.p), v.k, v.v]);
  const shows = tr.shows.map((v) => [stepIx.get(v.p), v.k, v.t, v.w, v.h]);
  const fail = checks.findIndex((c) => !c[5]);
  const verdict = fail >= 0
    ? { code: tr.verdict.code, msg: tr.verdict.msg, src: 'check', step: checks[fail][1], check: fail }
    : { code: 1, msg: 'OK', src: 'auto', step: null, check: null };
  return {
    schema: TRACE_SCHEMA, level, run: tr.run, run_uid: '', ts: 0, ref: null, phash: '',
    file: 0, files, scopes, sites, csites, iters, steps, checks, vals, shows, verdict,
  };
}

const full = T.sampleTrace(scan);
const sample = encode(full);
write('template-sample/trace.json', normalizeTrace(sample));
write('template-sample/case.json', {
  name: 'template-sample',
  about: 'The template sample: slot × part nested xi::each, 補光重拍 not run, NG -2 on slot[1]/part[1].',
  source: 'scenario.cpp', compile: false, scan: 'scan.json', trace: 'trace.json', layout: 'layout.json',
  expect: { notRun: ['補光重拍'], verdictPath: 'slot[1]/part[1]/判定零件', sequence: full.steps.length },
});

// crash: the run throws inside slot[0]/part[0]/量測.
{
  const tr = { ...full, steps: full.steps.slice(0, 4).map((s, i) => i === 3 ? { ...s, s: 'error' } : s),
               checks: [], vals: full.vals.filter((v) => /^(取像|slot\[0\]\/(定位口袋|找零件))$/.test(v.p)), shows: full.shows };
  const c = encode(tr);
  c.crashed = 1; c.verdict = null;
  write('crash/trace.json', normalizeTrace(c));
  write('crash/case.json', { name: 'crash', about: 'An exception leaves slot[0]/part[0]/量測: s=error, crashed=1, verdict null, iterations slot[0] and part[0] = error; published via publish_diag.',
    source: '../template-sample/scenario.cpp', compile: false, scan: '../template-sample/scan.json', trace: 'trace.json',
    expect: { notRun: 'suppressed (crashed: nodes after the throw are unknown, not not-run)' } });
}

// trunc: an arena of 8 step entries. Key entries survive (contract §2.4).
{
  const c = encode(full);
  const cap = 8;
  const keep = new Set([c.verdict.step]);
  const firstFail = c.checks.findIndex((k) => !k[5]);
  if (firstFail >= 0) keep.add(c.checks[firstFail][1]);
  c.steps.forEach((e, i) => { if (e[5] === 3) keep.add(i); });
  const kept = c.steps.map((e, i) => i).filter((i) => i < cap || keep.has(i));
  const remap = new Map(kept.map((old, nu) => [old, nu]));
  const dropped = { steps: c.steps.length - kept.length };
  c.steps = kept.map((i) => c.steps[i]);
  const vals = c.vals.filter((v) => remap.has(v[0])).map((v) => [remap.get(v[0]), v[1], v[2]]);
  dropped.vals = c.vals.length - vals.length; c.vals = vals;
  const checks = c.checks.filter((k, i) => remap.has(k[1]) && (i === firstFail || remap.get(k[1]) < cap));
  const checkRemap = new Map(checks.map((k, i) => [c.checks.indexOf(k), i]));
  dropped.checks = c.checks.length - checks.length;
  c.checks = checks.map((k) => [k[0], remap.get(k[1]), ...k.slice(2)]);
  c.verdict = { ...c.verdict, step: remap.get(c.verdict.step), check: checkRemap.get(c.verdict.check) };
  c.trunc = dropped;
  write('trunc/trace.json', normalizeTrace(c));
  write('trunc/case.json', { name: 'trunc', about: `The sample with an 8-entry step arena: entries 0..7 plus the key entries (the step of the first failing check / the verdict). iters[] and the verdict are complete.`,
    source: '../template-sample/scenario.cpp', compile: false, scan: '../template-sample/scan.json', trace: 'trace.json',
    expect: { notRun: 'suppressed (trunc)', verdictPath: 'slot[1]/part[1]/判定零件' } });
}

// Size note for contract §2.6 (measured, not estimated).
const expandedBytes = Buffer.byteLength(JSON.stringify(full));
const compactBytes = Buffer.byteLength(JSON.stringify(sample));
console.log(`template-sample: ${full.steps.length} steps; expanded ${expandedBytes} B, xi.trace/1 ${compactBytes} B`);
