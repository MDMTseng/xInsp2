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
//   5. Trace → node mapping tiers (exact path, longest path suffix for a moved
//      project / relative __FILE__, stale-line name fallback; never guesses).
//   6. The crashed-run WARN log line ("xi.steps: run N threw …") parses.
//   7. Step-path groups, cursor → step, the header/banner view model and the
//      panel HTML (badges, groups, empty states, CSP nonce).
//
// Run: node --experimental-strip-types --test test/step_map.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    scanStepMarkers, scanQuotedIncludes, scanIncludes, collectStepSources, scanStepSources,
    parseStepTrace, applyTrace, STEPS_CHANNEL, renderStepMapHtml,
    parseStepCrashLog, groupMarkers, stepLeaf, stepPrefix, cursorStepIndex, buildStepView,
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
        'bench/a', 'bench/b', 'pf_outer', 'pf_body',
        'parallel/first', 'parallel/body', 'parallel/second', 'parallel/third',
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

test('includes: quoted → includer dir then include_dirs; <...> → include_dirs; root-bounded', () => {
    const files = {
        '/p/inspect.cpp': [
            '#include "lane.hpp"', '#include <xi/xi.hpp>', '#include <proj/util.hpp>',
            '#include "../outside.hpp"', 'XI_STEP("main");'].join('\n'),
        '/p/lane.hpp': ['#include "deep.hpp"', 'XI_STEP("lane");'].join('\n'),
        '/p/inc/deep.hpp': 'XI_STEP("deep");',          // found only via include_dirs
        '/p/inc/proj/util.hpp': 'XI_STEP("util");',      // angled, via include_dirs
        '/outside.hpp': 'XI_STEP("outside");',           // outside the project root
    };
    const io = { read: (f) => files[path.resolve(f).split(path.sep).join('/').replace(/^[A-Za-z]:/, '')] };
    const srcs = collectStepSources(['/p/inspect.cpp'], io, '/p', ['/p/inc']);
    assert.deepEqual(scanStepSources(srcs).map(m => m.name), ['main', 'lane', 'deep', 'util']);
    assert.deepEqual(scanIncludes(['#include <a/b.h>', '#include "c.h"'].join('\n')),
        [{ target: 'a/b.h', angled: true }, { target: 'c.h', angled: false }]);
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
        'bench/a': 'none', 'bench/b': 'none', pf_outer: 'none', pf_body: 'none',
        'parallel/first': 'none', 'parallel/body': 'none', 'parallel/second': 'none', 'parallel/third': 'none',
        acquire: 'ok', bench: 'none', fallback: 'none', measure: 'ok', explode: 'none',
        judge: 'ok', helper: 'ok' });
    // "f" is the full compile-time path; it maps by exact path in the tree that
    // produced it, and by unique basename anywhere else (another checkout).
    assert.ok(trace.steps.every(s2 => /[\\/]qa_steps[\\/]inspect(_steps)?\.(cpp|hpp)$/.test(s2.f)));
});

test('applyTrace: full-path match, unique-basename fallback, stale-line name fallback, never guesses', () => {
    const ms = [
        { name: 'a', file: '/p/inspect.cpp', line: 10 },
        { name: 'b', file: '/p/inspect.cpp', line: 20 },
        { name: 'c', file: '/p/lane.hpp',    line: 5 },
        { name: 'u', file: '/p/x/util.hpp',  line: 3 },
        { name: 'u', file: '/p/y/util.hpp',  line: 3 },
        { name: 'd', file: '/p/inspect.cpp', line: 40 },
        { name: 'd', file: '/p/inspect.cpp', line: 50 },
    ];
    const trace = { v: 1, run: 7, steps: [
        { p: 'a', f: '/p/inspect.cpp', l: 10, s: 'ok' },                 // exact path
        { p: 'b', f: 'D:/elsewhere/inspect.cpp', l: 20, s: 'ng', x: 1 }, // unique basename
        { p: 'u', f: '/p/y/util.hpp', l: 3, s: 'ng' },                  // exact path, not x/util
        { p: 'u', f: '/q/util.hpp', l: 3, s: 'ok' },                    // ambiguous basename
        { p: 'c', f: '/p/lane.hpp', l: 7, s: 'ok' },                    // line moved: name fallback
        { p: 'd', f: '/p/inspect.cpp', l: 44, s: 'ok' },                // two "d": no guess
        { p: 'gone', f: '/p/inspect.cpp', l: 30, s: 'ok' },
    ] };
    const { states, unmatched } = applyTrace(ms, trace);
    assert.deepEqual(states.map(s2 => s2.status), ['ok', 'ng', 'ok', 'none', 'ng', 'none', 'none']);
    assert.equal(states[1].threw, true);
    assert.deepEqual(unmatched.map(s2 => s2.p + '@' + s2.l), ['u@3', 'd@44', 'gone@30']);
    assert.equal(parseStepTrace({ trace: '{"v":2,"steps":[]}' }), undefined);
    assert.equal(parseStepTrace({ trace: 'not json' }), undefined);
    assert.equal(parseStepTrace({}), undefined);
    const html = renderStepMapHtml(ms, '/p', { script: '/p/inspect.cpp' });
    assert.equal((html.match(/class="node none"/g) || []).length, ms.length);
    assert.ok(html.includes('lane.hpp:5'));
});

test('applyTrace: moved project / relative __FILE__ map by the longest path suffix', () => {
    const ms = [
        { name: 'a', file: '/new/proj/inspect.cpp', line: 10 },
        { name: 'u', file: '/new/proj/x/util.hpp',  line: 3 },
        { name: 'u', file: '/new/proj/y/util.hpp',  line: 3 },
    ];
    const trace = { v: 1, run: 1, steps: [
        { p: 'a', f: 'C:\\old\\proj\\inspect.cpp', l: 10, s: 'ok' },   // project moved
        { p: 'u', f: 'D:/old/proj/y/util.hpp', l: 3, s: 'ng' },        // folder disambiguates
        { p: 'u', f: 'x/util.hpp', l: 3, s: 'ok' },                    // relative __FILE__
    ] };
    const { states, unmatched } = applyTrace(ms, trace);
    assert.deepEqual(states.map(s2 => s2.status), ['ok', 'ok', 'ng']);
    assert.deepEqual(unmatched, []);
});

test('crash log line (immediate copy of a crashed run) parses; anything else does not', () => {
    const json = '{"v":1,"run":42,"x":1,"steps":[{"p":"a","f":"/p/inspect.cpp","l":3,"s":"ok"},' +
                 '{"p":"boom","f":"/p/inspect.cpp","l":9,"s":"ng","x":1}]}';
    const t = parseStepCrashLog(`xi.steps: run 42 threw in step "boom" (inspect.cpp:9) trace=${json}`);
    assert.ok(t);
    assert.equal(t.run, 42);
    assert.equal(t.steps[1].x, 1);
    const t0 = parseStepCrashLog('xi.steps: run 7 threw before any step trace={"v":1,"run":7,"x":1,"steps":[]}');
    assert.equal(t0?.run, 7);
    assert.equal(parseStepCrashLog('script exception: boom'), undefined);
    assert.equal(parseStepCrashLog('xi.steps: run 1 threw trace={"v":1,"run":1,"steps":[]}'), undefined); // no x:1
    assert.equal(parseStepCrashLog('xi.steps: run 1 threw trace={bad json'), undefined);
    assert.equal(parseStepCrashLog(undefined), undefined);
    // The name is raw in the human part: a name containing " trace={" must not
    // hide the real trace that follows it.
    const odd = '{"v":1,"run":9,"x":1,"steps":[{"p":"a trace={x","f":"/p/i.cpp","l":2,"s":"ng","x":1}]}';
    assert.equal(parseStepCrashLog(`xi.steps: run 9 threw in step "a trace={x" (i.cpp:2) trace=${odd}`)?.run, 9);
});

test('panel script never inserts a trace line number as raw HTML', () => {
    const html = renderStepMapHtml([{ name: 'a', file: '/p/inspect.cpp', line: 1 }], '/p', { script: '/p/inspect.cpp' });
    assert.match(html, /esc\(s\.f\) \+ ':' \+ \(Number\(s\.l\) \| 0\)/);
});

test('groups, leaf labels, cursor → step', () => {
    const ms = [
        { name: 'acquire',        file: '/p/inspect.cpp', line: 5 },
        { name: 'measure/edges',  file: '/p/inspect.cpp', line: 9 },
        { name: 'measure/width',  file: '/p/inspect.cpp', line: 14 },
        { name: 'judge',          file: '/p/inspect.cpp', line: 20 },
        { name: 'measure/redo',   file: '/p/inspect.cpp', line: 25 },   // not adjacent: own box
        { name: '/odd/',          file: '/p/inspect.cpp', line: 30 },   // no real prefix
        { name: 'helper',         file: '/p/inspect_steps.hpp', line: 9 },
    ];
    assert.deepEqual(groupMarkers(ms), [
        { prefix: null, nodes: [0] }, { prefix: 'measure', nodes: [1, 2] }, { prefix: null, nodes: [3] },
        { prefix: 'measure', nodes: [4] }, { prefix: null, nodes: [5] }, { prefix: null, nodes: [6] }]);
    assert.equal(stepLeaf('a/b/c'), 'c');
    assert.equal(stepPrefix('a/b/c'), 'a/b');
    assert.equal(stepLeaf('/odd/'), '/odd/');
    assert.equal(cursorStepIndex(ms, '/p/inspect.cpp', 4), -1);    // above the first marker
    assert.equal(cursorStepIndex(ms, '/p/inspect.cpp', 5), 0);
    assert.equal(cursorStepIndex(ms, '/p/inspect.cpp', 13), 1);
    assert.equal(cursorStepIndex(ms, '/p/inspect.cpp', 99), 5);
    assert.equal(cursorStepIndex(ms, '/p/inspect_steps.hpp', 10), 6);
    assert.equal(cursorStepIndex(ms, '/p/other.cpp', 10), -1);
    const html = renderStepMapHtml(ms, '/p', { script: '/p/inspect.cpp', nonce: 'N0NCE' });
    assert.equal((html.match(/<section class="group"/g) || []).length, 2);
    assert.ok(html.includes('>edges<') && html.includes('>width<'), 'grouped nodes show the leaf label');
    assert.ok(html.includes('data-name="measure/edges"'));
    assert.ok(html.includes("script-src 'nonce-N0NCE'") && html.includes('<script nonce="N0NCE">'));
});

test('view model: summary, crashed run drawn, older crash → banner, connection states', () => {
    const ms = [
        { name: 'a', file: '/p/inspect.cpp', line: 3 },
        { name: 'boom', file: '/p/inspect.cpp', line: 9 },
        { name: 'c', file: '/p/inspect.cpp', line: 12 },
    ];
    const ok = { v: 1, run: 5, steps: [{ p: 'a', f: '/p/inspect.cpp', l: 3, s: 'ok' },
                                       { p: 'c', f: '/p/inspect.cpp', l: 12, s: 'ng' }] };
    const crash = { v: 1, run: 4, x: 1, steps: [{ p: 'a', f: '/p/inspect.cpp', l: 3, s: 'ok' },
                                                { p: 'boom', f: '/p/inspect.cpp', l: 9, s: 'ng', x: 1 }] };
    let v = buildStepView({ markers: ms, conn: 'idle' });
    assert.equal(v.run, undefined); assert.equal(v.summary, ''); assert.equal(v.connText, 'Not connected');
    v = buildStepView({ markers: ms, shown: ok, conn: 'live' });
    assert.equal(v.summary, '2 of 3 ran · 1 NG'); assert.equal(v.crashed, false); assert.equal(v.banner, '');
    assert.equal(v.connText, 'Live');
    // the crashed run itself is the newest → drawn, red + threw, no banner
    v = buildStepView({ markers: ms, shown: crash, crash, conn: 'live' });
    assert.equal(v.crashed, true); assert.equal(v.threwAt, 1);
    assert.equal(v.summary, '2 of 3 ran · threw in “boom”'); assert.equal(v.banner, '');
    assert.deepEqual(v.states.map(s => s.status), ['ok', 'ng', 'none']);
    // a later run is drawn; the crash stays as a banner, no threw overlay on the new run
    v = buildStepView({ markers: ms, shown: ok, crash, crashAt: '12:00:01', conn: 'live' });
    assert.equal(v.threwAt, -1);
    assert.equal(v.banner, 'Last crash: run 4 threw in step “boom” (inspect.cpp:9) at 12:00:01.');
    // disconnected: the map is kept, labelled stale
    v = buildStepView({ markers: ms, shown: ok, conn: 'stale' });
    assert.equal(v.run, 5); assert.equal(v.conn, 'stale'); assert.equal(v.connText, 'Disconnected — stale');
    assert.equal(buildStepView({ markers: ms, conn: 'nosink' }).connText, 'No “expose” instance');
});

test('panel HTML: empty states', () => {
    const none = renderStepMapHtml([], undefined, {});
    assert.ok(none.includes('No project open'));
    const noMarkers = renderStepMapHtml([], '/p', { script: '/p/inspect.cpp' });
    assert.ok(noMarkers.includes('No step markers yet') && noMarkers.includes('XI_STEP_RUN();'));
    assert.ok(noMarkers.includes('<code>inspect.cpp</code>'));
});
