// step_map_scenarios.mjs — scan + xi.trace/1 pairs for the step map panel
// tests and screenshots (P2b). The template sample, crash and trunc come from
// the shared fixtures (protocol/fixtures/step-map/); the rest are generated
// here with a tiny trace builder, because the real scanner (P2a) and the real
// encoder (P0) are built in parallel. Every generated trace is a valid
// xi.trace/1 (decodeTrace accepts it) and every scan has the §3 fields.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIX = path.resolve(HERE, '..', '..', '..', 'protocol', 'fixtures', 'step-map');
const json = (...p) => JSON.parse(readFileSync(path.join(FIX, ...p), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const CODE = { ran: 0, ok: 1, ng: 2, error: 3 };

/** Fill in the §3 fields the fixture subset leaves out. */
export function fullScan(s) {
    const file = s.file || 'inspect.cpp';
    return {
        v: 1, file, files: s.files || [file],
        steps: s.steps.map((x, i) => ({ file, loop: false, ord: i, uses: [], branch: false, ...x })),
        scopes: (s.scopes || []).map((x) => ({ file, parallel: false, ...x })),
        items: s.items || [], uses: s.uses || [], warnings: s.warnings || [],
    };
}

export function traceBuilder(files = ['inspect.cpp']) {
    const t = { schema: 'xi.trace/1', level: 'full', run: 1042, run_uid: '9f3c21aa-1042', ts: 1765500000000, ref: null, phash: '', file: 0,
        files: files.slice(), scopes: [], sites: [], csites: [], iters: [], steps: [], checks: [], vals: [], shows: [], verdict: null };
    let clock = 0;
    const b = {
        t,
        scope(name, parent = -1) { t.scopes.push([name, parent]); return t.scopes.length - 1; },
        site(file, line, name, scope = -1) {
            const f = typeof file === 'number' ? file : t.files.indexOf(file);
            const i = t.sites.findIndex((s) => s[0] === f && s[1] === line);
            if (i >= 0) return i;
            t.sites.push([f, line, name, scope]); return t.sites.length - 1;
        },
        csite(file, line, name, code = 1, unit) {
            const f = typeof file === 'number' ? file : t.files.indexOf(file);
            const i = t.csites.findIndex((s) => s[0] === f && s[1] === line);
            if (i >= 0) return i;
            t.csites.push(unit ? [f, line, name, code, unit] : [f, line, name, code]); return t.csites.length - 1;
        },
        step(site, chain = [], { dt = 500, s = 'ran', k = 1, gap = 15, t0 } = {}) {
            const start = t0 ?? clock;
            t.steps.push([site, chain, k, start, dt, CODE[s]]);
            if (t0 == null) clock = start + dt + gap;
            return t.steps.length - 1;
        },
        check(cs, step, v, op, lim, ok) { t.checks.push([cs, step, v, op, lim, ok ? 1 : 0]); return t.checks.length - 1; },
        val(step, k, v) { t.vals.push([step, k, v]); },
        show(step, k, ty = 'image', w = 1280, h = 960) { t.shows.push([step, k, ty, w, h]); },
        iter(scope, chain, label, s) { t.iters.push([scope, chain, label ?? null, CODE[s]]); },
        verdict(v) { t.verdict = v; },
        setStatus(step, s) { t.steps[step][5] = CODE[s]; },
        wire() { return clone(t); },
    };
    return b;
}

// ---------------------------------------------------------------------------
// Fixtures (shared with the C++ ctest), with synthetic timings for the time bar
// ---------------------------------------------------------------------------

const DT = [380, 2100, 1380, 600, 40, 645, 40, 25, 2170, 1405, 600, 40, 645, 40, 25, 2240, 1430, 600, 40, 25, 180];
function timed(trace) {
    let t = 0;
    trace.steps = trace.steps.map((e, i) => { const x = e.slice(); x[3] = t; x[4] = DT[i % DT.length]; t += x[4] + 15; return x; });
    trace.run = 1042; trace.run_uid = '9f3c21aa-1042'; trace.ts = 1765500000000;
    return trace;
}

export function sample() {
    return { scan: fullScan(json('template-sample', 'scan.json')), trace: timed(json('template-sample', 'trace.json')), layout: json('template-sample', 'layout.json') };
}
export function crash() {
    const t = timed(json('crash', 'trace.json')); t.run = 1043; t.run_uid = '9f3c21aa-1043';
    return { scan: fullScan(json('template-sample', 'scan.json')), trace: t, layout: json('template-sample', 'layout.json') };
}
export function trunc() {
    const t = timed(json('trunc', 'trace.json')); t.run = 1044; t.run_uid = '9f3c21aa-1044';
    return { scan: fullScan(json('template-sample', 'scan.json')), trace: t, layout: json('template-sample', 'layout.json') };
}

/** An all-OK run of the template sample (slot 1 part 1 within range, slot 2 has 2 parts). */
export function sampleOk() {
    const s = sample();
    const b = traceBuilder();
    const SL = b.scope('slot'), PT = b.scope('part', SL);
    const st = { 取像: b.site(0, 10, '取像'), 定位口袋: b.site(0, 20, '定位口袋', SL), 找零件: b.site(0, 24, '找零件', SL),
        量測: b.site(0, 29, '量測', PT), 判定零件: b.site(0, 33, '判定零件', PT), 數量檢查: b.site(0, 37, '數量檢查', SL), 回報: b.site(0, 41, '回報') };
    const W = b.csite(0, 34, '寬度', 2), N = b.csite(0, 38, '零件數', 3);
    const e0 = b.step(st.取像, [], { dt: 380 }); b.val(e0, 'exposure_us', 1200); b.show(e0, 'img');
    for (let i = 0; i < 3; i++) {
        b.iter(SL, [i], `A${i + 1}`, 'ok');
        const p = b.step(st.定位口袋, [i], { dt: 2100 + i * 60 }); b.val(p, 'score', 0.94 - i * 0.01);
        const f = b.step(st.找零件, [i], { dt: 1380 }); b.val(f, 'n', 2);
        for (let j = 0; j < 2; j++) {
            b.iter(PT, [i, j], null, 'ok');
            const m = b.step(st.量測, [i, j], { dt: 600 + j * 45 }); const w = 6.0 + (i - j) * 0.02; b.val(m, 'w', w);
            const d = b.step(st.判定零件, [i, j], { dt: 40, s: 'ok' }); b.check(W, d, w, 'in_range', [5.8, 6.2], true);
        }
        const q = b.step(st.數量檢查, [i], { dt: 25, s: 'ok' }); b.check(N, q, 2, 'eq', 2, true);
    }
    b.step(st.回報, [], { dt: 180 });
    b.verdict({ code: 1, msg: 'OK', src: 'auto', step: null, check: null });
    b.t.run = 1045; b.t.run_uid = '9f3c21aa-1045';
    return { scan: s.scan, trace: b.wire(), layout: s.layout };
}

/** D13: the script wrote xi::ok while a check failed → amber. */
export function amber() {
    const s = sample();
    const t = clone(s.trace);
    t.verdict = { code: 1, msg: 'OK（腳本覆寫）', src: 'script', step: 20, check: 4 };
    t.run = 1046; t.run_uid = '9f3c21aa-1046';
    return { ...s, trace: t };
}

/** The scan changed since the trace (lines moved by 2, a step inserted): stale. */
export function stale() {
    const s = sample();
    const scan = clone(s.scan);
    scan.steps = scan.steps.map((x) => (x.line >= 19 ? { ...x, line: x.line + 3, endLine: x.endLine + 3 } : x));
    scan.scopes = scan.scopes.map((x) => ({ ...x, line: x.line + 3, endLine: x.endLine + 3 }));
    scan.steps.splice(2, 0, { name: '校正', tpl: '校正', scope: null, file: 'inspect.cpp', line: 19, endLine: 20, uses: [], branch: false, loop: false, ord: 2 });
    scan.steps.forEach((x, i) => (x.ord = i));
    return { scan, trace: s.trace, layout: s.layout, stale: true };
}

/** D1: markers in an #included header + a helper called inside xi::each. */
export function helper() {
    const scan = fullScan({
        file: 'inspect.cpp', files: ['inspect.cpp', 'inc/measure.hpp'],
        steps: [
            { name: '取像', tpl: '取像', scope: null, line: 12, endLine: 14 },
            { name: '定位', tpl: 'slot/定位', scope: 'slot', line: 18, endLine: 20 },
            { name: '回報', tpl: '回報', scope: null, line: 26, endLine: 27, uses: ['comm'] },
            { name: '量測邊緣', tpl: '量測邊緣', scope: null, file: 'inc/measure.hpp', line: 6, endLine: 9 },
            { name: '判定寬度', tpl: '判定寬度', scope: null, file: 'inc/measure.hpp', line: 11, endLine: 13 },
        ],
        scopes: [{ name: 'slot', tpl: 'slot', parent: null, line: 17, endLine: 23 }],
        uses: [{ instance: 'comm', step: '回報', file: 'inspect.cpp', line: 27 }],
    });
    const b = traceBuilder(['inspect.cpp', 'inc/measure.hpp']);
    const SL = b.scope('slot');
    const a = b.site(0, 12, '取像'), l = b.site(0, 18, '定位', SL), m = b.site(1, 6, '量測邊緣', SL), j = b.site(1, 11, '判定寬度', SL), r = b.site(0, 26, '回報');
    const W = b.csite(1, 12, '寬度', 2);
    b.step(a, [], { dt: 400 });
    for (let i = 0; i < 4; i++) {
        const bad = i === 2;
        b.iter(SL, [i], `S${i}`, bad ? 'ng' : 'ok');
        b.step(l, [i], { dt: 900 });
        const e = b.step(m, [i], { dt: 700 }); b.val(e, 'w', bad ? 6.4 : 6.0);
        const d = b.step(j, [i], { dt: 30, s: bad ? 'ng' : 'ok' }); b.check(W, d, bad ? 6.4 : 6.0, 'le', 6.2, !bad);
    }
    b.step(r, [], { dt: 150 });
    b.verdict({ code: -2, msg: 'slot[2]/判定寬度:寬度 6.40 > 6.20', src: 'check', step: 9, check: 2 });
    return { scan, trace: b.wire(), layout: null };
}

/** <async>: markers on worker threads without an installed scope (overlapping in time). */
export function asyncRun() {
    const scan = fullScan({
        steps: [
            { name: '取像', tpl: '取像', scope: null, line: 10, endLine: 11 },
            { name: '背景存檔', tpl: '背景存檔', scope: null, line: 30, endLine: 33 },
            { name: '量測', tpl: '量測', scope: null, line: 14, endLine: 16 },
            { name: '判定', tpl: '判定', scope: null, line: 18, endLine: 20 },
        ],
    });
    scan.steps.sort((x, y) => x.line - y.line).forEach((x, i) => (x.ord = i));
    const b = traceBuilder();
    const AS = b.scope('<async>');
    const a = b.site(0, 10, '取像'), m = b.site(0, 14, '量測'), j = b.site(0, 18, '判定'), w = b.site(0, 30, '背景存檔', AS);
    b.step(a, [], { dt: 400, t0: 0 });
    b.step(w, [0], { dt: 2600, t0: 420 });
    b.step(m, [], { dt: 900, t0: 430 });
    b.step(w, [0], { dt: 1900, t0: 700, k: 2 });
    const d = b.step(j, [], { dt: 60, s: 'ok', t0: 1350 });
    const C = b.csite(0, 19, '面積', 4); b.check(C, d, 1520, 'ge', 1200, true);
    b.verdict({ code: 1, msg: 'OK', src: 'auto', step: null, check: null });
    return { scan, trace: b.wire(), layout: null };
}

/** if / else / switch branches for the auto-layout fan-out (D11). */
export function branches() {
    const scan = fullScan({
        steps: [
            { name: '取像', tpl: '取像', scope: null, line: 10, endLine: 12 },
            { name: '正常', tpl: '正常', scope: null, line: 14, endLine: 15, branch: true },
            { name: '正常後處理', tpl: '正常後處理', scope: null, line: 16, endLine: 17, branch: true },
            { name: '補光重拍', tpl: '補光重拍', scope: null, line: 19, endLine: 20, branch: true },
            { name: '分類', tpl: '分類', scope: null, line: 23, endLine: 24 },
            { name: '模式A', tpl: '模式A', scope: null, line: 27, endLine: 28, branch: true },
            { name: '模式B', tpl: '模式B', scope: null, line: 30, endLine: 31, branch: true },
            { name: '模式C', tpl: '模式C', scope: null, line: 33, endLine: 34, branch: true },
            { name: '回報', tpl: '回報', scope: null, line: 37, endLine: 38 },
        ],
    });
    const b = traceBuilder();
    const ids = scan.steps.map((x) => b.site(0, x.line, x.name));
    for (const i of [0, 1, 2, 4, 6, 8]) b.step(ids[i], [], { dt: 300 + i * 50 });
    b.verdict({ code: 1, msg: 'OK', src: 'auto', step: null, check: null });
    return { scan, trace: b.wire(), layout: null };
}

/** D11 scale case: 52 steps, `cam` × `slot` (30) × `part`, a few NG. */
export function big() {
    const steps = [], scopes = [];
    let line = 10;
    const add = (name, scope) => { const tpl = scope ? `${scope}/${name}` : name; steps.push({ name, tpl, scope, line, endLine: line + 2 }); line += 4; };
    add('取像', null); add('前處理', null); add('校正', null);
    scopes.push({ name: 'slot', tpl: 'slot', parent: null, line: line++, endLine: 0 });
    for (const n of ['定位口袋', '邊緣', '找零件', '旋轉校正', '對位']) add(n, 'slot');
    scopes.push({ name: 'part', tpl: 'slot/part', parent: 'slot', line: line++, endLine: 0 });
    for (const n of ['量測寬', '量測高', '面積', '缺角', '刮傷', '異物', '顏色', '判定零件']) add(n, 'slot/part');
    scopes[1].endLine = line++;
    for (const n of ['數量檢查', '間距', '高度差', 'OCR', '條碼', '判定 slot']) add(n, 'slot');
    scopes[0].endLine = line++;
    for (let k = 0; k < 30; k++) add(`彙整 ${String(k + 1).padStart(2, '0')}`, null);
    const scan = fullScan({ steps, scopes, uses: [{ instance: 'comm', step: '彙整 30', file: 'inspect.cpp', line: line - 3 }] });
    scan.steps[scan.steps.length - 1].uses = ['comm'];
    const b = traceBuilder();
    const SL = b.scope('slot'), PT = b.scope('part', SL);
    const sid = new Map(scan.steps.map((x) => [x.tpl, b.site(0, x.line, x.name, x.scope === 'slot' ? SL : x.scope === 'slot/part' ? PT : -1)]));
    const C = b.csite(0, 70, '寬度', 2);
    let verdictStep = null;
    for (const x of scan.steps.filter((x) => !x.scope).slice(0, 3)) b.step(sid.get(x.tpl), [], { dt: 300 });
    for (let i = 0; i < 30; i++) {
        let bad = false;
        for (const x of scan.steps.filter((x) => x.scope === 'slot').slice(0, 5)) b.step(sid.get(x.tpl), [i], { dt: 200 + (i % 5) * 20 });
        const np = i % 7 === 3 ? 2 : 3;
        for (let j = 0; j < np; j++) {
            const ng = (i === 7 && j === 1) || (i === 22 && j === 0);
            b.iter(PT, [i, j], null, ng ? 'ng' : 'ok');
            for (const x of scan.steps.filter((x) => x.scope === 'slot/part')) {
                const judge = x.name === '判定零件';
                const e = b.step(sid.get(x.tpl), [i, j], { dt: 60 + (j * 7) % 30, s: judge ? (ng ? 'ng' : 'ok') : 'ran' });
                if (judge) { b.check(C, e, ng ? 6.4 : 6.0, 'le', 6.2, !ng); if (ng && verdictStep == null) verdictStep = e; bad ||= ng; }
                if (x.name === '量測寬') b.val(e, 'w', ng ? 6.4 : 6.0);
            }
        }
        b.iter(SL, [i], `S${String(i + 1).padStart(2, '0')}`, bad ? 'ng' : 'ok');
        for (const x of scan.steps.filter((x) => x.scope === 'slot').slice(5)) b.step(sid.get(x.tpl), [i], { dt: 90 });
    }
    for (const x of scan.steps.filter((x) => !x.scope).slice(3)) b.step(sid.get(x.tpl), [], { dt: 40 });
    b.verdict({ code: -2, msg: 'slot[7]/part[1]/判定零件:寬度 6.40 > 6.20', src: 'check', step: verdictStep, check: 0 });
    return { scan, trace: b.wire(), layout: null };
}

/** A crashed run that also has a trunc (the aborted case for screenshots). */
export function aborted() { return crash(); }

/** No markers: the D9 instance overview (scan.uses only). */
export function overview() {
    return { scan: fullScan({ steps: [], uses: [
        { instance: 'cam0', step: null, file: 'inspect.cpp', line: 8 }, { instance: 'locator', step: null, file: 'inspect.cpp', line: 12 },
        { instance: 'caliper', step: null, file: 'inspect.cpp', line: 15 }, { instance: 'ocr', step: null, file: 'inspect.cpp', line: 21 },
        { instance: 'comm', step: null, file: 'inspect.cpp', line: 30 }, { instance: 'caliper', step: null, file: 'inspect.cpp', line: 18 }] }), trace: null, layout: null };
}

export const SCENARIOS = { sample, sampleOk, crash, trunc, amber, stale, helper, asyncRun, branches, big, overview };
