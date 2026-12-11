// Step Map (phase 1) — the pure model in src/stepMap.ts + the XEX1 decoder copy
// in src/xex1Decoder.js. No VS Code, no backend.
//
//   1. Static scan over the REAL qa/qa_steps project: inspect.cpp + its
//      #included inspect_steps.hpp are both collected; marker lines equal the
//      lines the runtime put in a real xi.steps trace; commented markers ignored.
//   2. Scanner edge cases: comments, strings, raw strings, char literals, digit
//      separators, XI_STEP_RUN, u8 literals, escapes, multi-line calls.
//   3. The decoder copy is byte-identical to the one shipped in the expose
//      webUI (drift guard) and decodes every XEX1-v3 golden fixture.
//   4. A real xi.steps frame captured from qa_steps (test/fixtures/
//      xi_steps_frame.bin) decodes and maps onto the scanned nodes.
//
// Run: node --experimental-strip-types --test test/step_map.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    scanStepMarkers, scanQuotedIncludes, collectStepSources, scanStepSources,
    parseStepTrace, applyTrace, STEPS_CHANNEL, renderStepMapHtml,
} from '../src/stepMap.ts';

const require = createRequire(import.meta.url);
const { decodeXEX1 } = require('../src/xex1Decoder.js');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const QA = path.join(REPO, 'qa', 'qa_steps');
const read = (f) => { try { return readFileSync(f, 'utf8'); } catch { return undefined; } };

test('scan: qa_steps inspect.cpp + #included header, code order', () => {
    const srcs = collectStepSources([path.join(QA, 'inspect.cpp')], { read }, QA);
    assert.deepEqual(srcs.map(s => path.basename(s.file)), ['inspect.cpp', 'inspect_steps.hpp']);
    const ms = scanStepSources(srcs);
    const byName = Object.fromEntries(ms.map(m => [m.name, m]));
    assert.deepEqual(ms.map(m => m.name), [
        'bench_a', 'bench_b', 'p_first', 'p_second', 'p_third',
        'acquire', 'bench', 'fallback', 'measure', 'explode', 'judge', 'helper']);
    assert.equal(path.basename(byName.helper.file), 'inspect_steps.hpp');
    assert.equal(byName.helper.line, 9);
    assert.ok(!('commented out' in byName), 'marker inside a // comment must be ignored');
    // SDK includes (<xi/...>) and out-of-root paths are not followed.
    assert.ok(srcs.every(s => s.file.startsWith(QA)));
});

test('scan: comments, strings, raw strings, char literals are ignored', () => {
    const text = [
        '#include "a.hpp"',                          // 1
        '// #include "commented.hpp"',               // 2
        'XI_STEP_RUN();',                            // 3
        '// XI_STEP("c1")',                          // 4
        '/* XI_STEP("c2")',                          // 5
        '   XI_STEP("c3") */ XI_STEP("real1");',     // 6
        'auto s = "XI_STEP(\\"s1\\")";',             // 7
        'auto r = R"x(XI_STEP("raw") )" )x";',       // 8
        'char q = \'"\'; XI_STEP("after_char");',    // 9
        'int n = 1\'000\'000; XI_STEP("after_sep");',// 10
        'XI_STEP(u8"wide");',                        // 11
        'XI_STEP(',                                  // 12
        '   "multi"  );',                            // 13
        'XI_STEP("q\\"uote");',                      // 14
        'XI_STEP("a" "b");',                         // 15  not a plain literal
        'XI_STEP("名稱");',                           // 16
    ].join('\n');
    const ms = scanStepMarkers(text, '/p/inspect.cpp');
    assert.deepEqual(ms.map(m => [m.name, m.line]), [
        ['real1', 6], ['after_char', 9], ['after_sep', 10], ['multi', 12], ['q"uote', 14], ['名稱', 16]]);
    assert.deepEqual(scanQuotedIncludes(text), ['a.hpp']);
});

test('decoder copy is byte-identical to the expose webUI decoder', () => {
    const region = (s) => {
        const t = s.replace(/\r\n/g, '\n');
        const a = t.indexOf('// <XEX1-DECODER>'), b = t.indexOf('// </XEX1-DECODER>');
        assert.ok(a >= 0 && b > a);
        return t.slice(a, b);
    };
    const shipped = region(readFileSync(path.join(REPO, 'toolbox', 'expose', 'ui', 'index.html'), 'utf8'));
    const copy = region(readFileSync(path.join(HERE, '..', 'src', 'xex1Decoder.js'), 'utf8'));
    assert.equal(copy, shipped, 're-copy the XEX1-DECODER region from toolbox/expose/ui/index.html');
});

test('decoder decodes every XEX1-v3 golden fixture', () => {
    const FIX = path.join(REPO, 'protocol', 'fixtures', 'binary');
    const manifest = JSON.parse(readFileSync(path.join(FIX, 'manifest.json'), 'utf8'));
    const v3 = manifest.frames.filter(f => f.v === 3);
    assert.ok(v3.length > 0);
    for (const f of v3) {
        const body = decodeXEX1(new Uint8Array(readFileSync(path.join(FIX, f.file))));
        assert.ok(body, f.file);
        assert.equal(body.v, 3, f.file);
        assert.equal(body.channel, f.channel, f.file);
        assert.equal(body.seq, f.seq, f.file);
    }
});

test('real xi.steps frame (from qa_steps) decodes and maps onto the scan', () => {
    const raw = new Uint8Array(readFileSync(path.join(HERE, 'fixtures', 'xi_steps_frame.bin')));
    const body = decodeXEX1(raw);
    assert.ok(body);
    assert.equal(body.v, 3);
    assert.equal(body.channel, STEPS_CHANNEL);
    assert.equal(body.seq, 1);
    const trace = parseStepTrace(body.values);
    assert.ok(trace);
    assert.equal(trace.run, 1);
    const ms = scanStepSources(collectStepSources([path.join(QA, 'inspect.cpp')], { read }, QA));
    const { states, unmatched } = applyTrace(ms, trace);
    assert.deepEqual(unmatched, []);
    const st = Object.fromEntries(ms.map((m, i) => [m.name, states[i].status]));
    assert.deepEqual(st, {
        bench_a: 'none', bench_b: 'none', p_first: 'none', p_second: 'none', p_third: 'none',
        acquire: 'ok', bench: 'none', fallback: 'none', measure: 'ok', explode: 'none',
        judge: 'ok', helper: 'ok' });
});

test('applyTrace: ng / threw, stale-line fallback by name, unmatched', () => {
    const ms = [
        { name: 'a', file: '/p/inspect.cpp', line: 10 },
        { name: 'b', file: '/p/inspect.cpp', line: 20 },
        { name: 'c', file: '/p/lane.hpp',    line: 5 },
    ];
    const trace = { v: 1, run: 7, x: 1, steps: [
        { p: 'a', f: 'inspect.cpp', l: 10, s: 'ok' },
        { p: 'b', f: 'inspect.cpp', l: 22, s: 'ng', x: 1 },   // line moved after an edit
        { p: 'gone', f: 'inspect.cpp', l: 30, s: 'ok' },
    ] };
    const { states, unmatched } = applyTrace(ms, trace);
    assert.deepEqual(states, [
        { status: 'ok', threw: false }, { status: 'ng', threw: true }, { status: 'none', threw: false }]);
    assert.deepEqual(unmatched.map(s => s.p), ['gone']);
    assert.equal(parseStepTrace({ trace: '{"v":2,"steps":[]}' }), undefined);
    assert.equal(parseStepTrace({ trace: 'not json' }), undefined);
    assert.equal(parseStepTrace({}), undefined);
    const html = renderStepMapHtml(ms, '/p');
    assert.equal((html.match(/class="node none"/g) || []).length, 3);
    assert.ok(html.includes('lane.hpp:5'));
});
