// Step Map (phase 1) — the panel's pure parts in src/stepMap.ts on top of the
// SHARED model ui-components/src/step-map.mjs (fold + XEX1 decode; its own
// tests are ui-components/test/xi-step-map.dom.mjs). No VS Code, no backend.
//
//   1. Static scan over the REAL qa/qa_steps project: inspect.cpp + its
//      #included inspect_steps.hpp are both collected; marker lines equal the
//      lines the runtime put in a real xi.steps trace; commented markers ignored.
//   2. Scanner edge cases: comments, strings, raw strings, char literals, digit
//      separators, XI_STEP_RUN, u8 literals, escapes, multi-line calls.
//   3. Single source: the panel imports the shared model; no private decoder copy.
//   4. A real xi.steps frame captured from qa_steps (test/fixtures/
//      xi_steps_frame.bin) decodes and maps onto the scanned nodes; "f" is
//      script-relative.
//   5. Path identity: nodes keyed by step path, f/l never bind, one path at two
//      sites = one node (+ the duplicate note).
//   6. Crashed runs arrive on the channel (no log parsing); the newest run wins
//      under parallel dispatch, an older crash only updates the banner.
//   7. Step-path groups, cursor → step, the header/banner view model and the
//      panel HTML (badges, groups, empty states, CSP nonce).
//
// Run: node --experimental-strip-types --test test/step_map.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    scanStepMarkers, scanQuotedIncludes, scanIncludes, collectStepSources, scanStepSources,
    parseStepTrace, traceFromFrame, StepModel, STEPS_CHANNEL, renderStepMapHtml,
    groupMarkers, stepLeaf, stepPrefix, cursorStepIndex, buildStepView,
    stepNodes, stepSeeds, nodeStates, duplicateSteps, duplicateNote,
} from '../src/stepMap.ts';

// The panel's model: the SHARED one (ui-components/src/step-map.mjs), seeded
// with the scan's nodes (learn:false), as extension.ts builds it.
const modelFor = (nodes, ...traces) => {
    const m = new StepModel({ learn: false });
    m.reseed(stepSeeds(nodes));
    for (const t of traces) m.apply(t);
    return m;
};
const statesOf = (markers, ...traces) => {
    const nodes = stepNodes(markers);
    const m = modelFor(nodes, ...traces);
    return { nodes, m, states: nodeStates(nodes, m), unmatched: m.unmatched() };
};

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

test('single source: the panel uses the shared model + decoder, no private copy', () => {
    const src = readFileSync(path.join(HERE, '..', 'src', 'stepMap.ts'), 'utf8');
    assert.ok(src.includes("from '../../ui-components/src/step-map.mjs'"));
    assert.ok(!existsSync(path.join(HERE, '..', 'src', 'xex1Decoder.js')), 'the private decoder copy is gone');
    // traceFromFrame decodes through ui-components/src/xex1.mjs (drift-tested there
    // against the expose webUI's own copy); images and garbage are not traces.
    const img = new Uint8Array(readFileSync(path.join(REPO, 'protocol', 'fixtures', 'binary', 'v3_blob_image.bin')));
    assert.equal(traceFromFrame(img), undefined);
    assert.equal(traceFromFrame(new Uint8Array([1, 2, 3])), undefined);
});

test('real xi.steps frame (from qa_steps) decodes and maps onto the scan', () => {
    const raw = readFileSync(path.join(HERE, 'fixtures', 'xi_steps_frame.bin'));   // a node Buffer, as ws delivers
    const trace = traceFromFrame(raw, STEPS_CHANNEL);
    assert.ok(trace);
    assert.equal(trace.run, 1);
    const ms = scanStepSources(collectStepSources([path.join(QA, 'inspect.cpp')], { read }, QA));
    const { nodes, states, unmatched } = statesOf(ms, trace);
    assert.deepEqual(unmatched, []);
    const st = Object.fromEntries(nodes.map((m, i) => [m.name, states[i].status]));
    assert.deepEqual(st, {
        'bench/a': 'none', 'bench/b': 'none', pf_outer: 'none', pf_body: 'none',
        'parallel/first': 'none', 'parallel/body': 'none', 'parallel/second': 'none', 'parallel/third': 'none',
        acquire: 'ok', bench: 'none', fallback: 'none', measure: 'ok', explode: 'none',
        judge: 'ok', helper: 'ok' });
    // "f" is relative to the script folder, never an absolute build path.
    assert.deepEqual(trace.steps.map(s2 => s2.f), ['inspect.cpp', 'inspect.cpp', 'inspect_steps.hpp', 'inspect.cpp']);
});

test('model: the step path is the identity; f/l never bind; one path at two sites is one node', () => {
    const ms = [
        { name: 'a', file: '/p/inspect.cpp', line: 10 },
        { name: 'b', file: '/p/inspect.cpp', line: 20 },
        { name: 'c', file: '/p/lane.hpp',    line: 5 },
        { name: 'd', file: '/p/inspect.cpp', line: 40 },
        { name: 'd', file: '/p/inspect.cpp', line: 50 },
    ];
    const trace = { v: 1, run: 7, steps: [
        { p: 'a', f: 'inspect.cpp', l: 10, s: 'ok' },
        { p: 'b', f: 'elsewhere.cpp', l: 99, s: 'ng', x: 1 },   // file/line differ: path still binds
        { p: 'c', f: 'lane.hpp', l: 7, s: 'ok' },               // line moved
        { p: 'd', f: 'inspect.cpp', l: 40, s: 'ok' },
        { p: 'd', f: 'inspect.cpp', l: 50, s: 'ng' },           // same path, 2nd site: ng wins
        { p: 'gone', f: 'inspect.cpp', l: 30, s: 'ok' },
    ] };
    const { nodes, states, unmatched } = statesOf(ms, trace);
    assert.deepEqual(nodes.map(n => `${n.name}@${n.line}`), ['a@10', 'b@20', 'c@5', 'd@40'], 'one node per path, first site');
    assert.deepEqual(states.map(s2 => s2.status), ['ok', 'ng', 'ok', 'ng']);
    assert.equal(states[1].threw, false, 'threw only shows for a crashed (x:1) shown run');
    assert.deepEqual(unmatched.map(s2 => s2.p + '@' + s2.l), ['gone@30']);
    assert.deepEqual(duplicateSteps(ms).map(d => [d.name, d.sites.length]), [['d', 2]]);
    assert.match(duplicateNote(ms), /“d” \(inspect\.cpp:40, inspect\.cpp:50\)/);
    assert.equal(duplicateNote(ms.slice(0, 3)), '');
    assert.equal(parseStepTrace({ trace: '{"v":2,"steps":[]}' }), undefined);
    assert.equal(parseStepTrace({ trace: 'not json' }), undefined);
    assert.equal(parseStepTrace({}), undefined);
    const html = renderStepMapHtml(nodes, '/p', { script: '/p/inspect.cpp', note: duplicateNote(ms) });
    assert.equal((html.match(/class="node none"/g) || []).length, nodes.length);
    assert.ok(html.includes('lane.hpp:5'));
    assert.ok(html.includes('id="dupnote"') && html.includes('shown as one node'));
});

test('crashed runs come on the channel; newest run wins under parallel dispatch (an older crash never repaints)', () => {
    const ms = [{ name: 'a', file: '/p/inspect.cpp', line: 3 }, { name: 'boom', file: '/p/inspect.cpp', line: 9 }];
    const ok = (run) => ({ v: 1, run, steps: [{ p: 'a', f: 'inspect.cpp', l: 3, s: 'ok' }] });
    const crash = (run) => ({ v: 1, run, x: 1, steps: [{ p: 'a', f: 'inspect.cpp', l: 3, s: 'ok' },
                                                       { p: 'boom', f: 'inspect.cpp', l: 9, s: 'ng', x: 1 }] });
    const m = modelFor(ms);
    assert.equal(m.apply(ok(11)), 'run');
    assert.equal(m.apply(crash(10)), 'old', 'run 10 crashed but finished after run 11');
    let v = buildStepView({ nodes: ms, model: m, conn: 'live' });
    assert.equal(v.run, 11, 'the newer run stays drawn');
    assert.equal(v.crashed, false);
    assert.match(v.banner, /Last crash: run 10 threw in step “boom”/, 'the older crash is still reported');
    assert.equal(m.apply(crash(12)), 'crash');
    v = buildStepView({ nodes: ms, model: m, conn: 'live' });
    assert.equal(v.run, 12); assert.equal(v.threwAt, 1); assert.equal(v.banner, '');
    m.apply(crash(9));                                   // an even older crash: neither shown nor banner
    assert.equal(m.crash.run, 12);
    m.clearRuns();                                       // reconnect / recompile: ids may restart
    assert.equal(m.apply(ok(1)), 'run');
    assert.equal(buildStepView({ nodes: ms, model: m, conn: 'live' }).run, 1);
    // the panel no longer parses log lines at all
    const src = readFileSync(path.join(HERE, '..', 'src', 'extension.ts'), 'utf8');
    assert.ok(!/parseStepCrashLog|stepMapLogHook/.test(src));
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

test('view model: summary, crashed run drawn, older crash → banner, dismiss, connection states', () => {
    const ms = [
        { name: 'a', file: '/p/inspect.cpp', line: 3 },
        { name: 'boom', file: '/p/inspect.cpp', line: 9 },
        { name: 'c', file: '/p/inspect.cpp', line: 12 },
    ];
    const ok = { v: 1, run: 5, steps: [{ p: 'a', f: 'inspect.cpp', l: 3, s: 'ok' },
                                       { p: 'c', f: 'inspect.cpp', l: 12, s: 'ng' }] };
    const crash = { v: 1, run: 4, x: 1, steps: [{ p: 'a', f: 'inspect.cpp', l: 3, s: 'ok' },
                                                { p: 'boom', f: 'inspect.cpp', l: 9, s: 'ng', x: 1 }] };
    const view = (conn, ...traces) => buildStepView({ nodes: ms, model: modelFor(ms, ...traces), conn });
    let v = view('idle');
    assert.equal(v.run, undefined); assert.equal(v.summary, ''); assert.equal(v.connText, 'Not connected');
    v = view('live', ok);
    assert.equal(v.summary, '2 of 3 ran · 1 NG'); assert.equal(v.crashed, false); assert.equal(v.banner, '');
    assert.equal(v.connText, 'Live');
    // the crashed run itself is the newest → drawn, red + threw, no banner
    v = view('live', crash);
    assert.equal(v.crashed, true); assert.equal(v.threwAt, 1);
    assert.equal(v.summary, '2 of 3 ran · threw in “boom”'); assert.equal(v.banner, '');
    assert.deepEqual(v.states.map(s => s.status), ['ok', 'ng', 'none']);
    // a later run is drawn; the crash stays as a banner, no threw overlay on the new run
    const m = modelFor(ms, crash, ok);
    v = buildStepView({ nodes: ms, model: m, crashAt: '12:00:01', conn: 'live' });
    assert.equal(v.threwAt, -1);
    assert.equal(v.banner, 'Last crash: run 4 threw in step “boom” (inspect.cpp:9) at 12:00:01.');
    m.dismissCrash();
    assert.equal(buildStepView({ nodes: ms, model: m, conn: 'live' }).banner, '', 'dismissed');
    // disconnected: the map is kept, labelled stale
    v = view('stale', ok);
    assert.equal(v.run, 5); assert.equal(v.conn, 'stale'); assert.equal(v.connText, 'Disconnected — stale');
    assert.equal(view('nosink').connText, 'No “expose” instance');
});

test('panel HTML: empty states', () => {
    const none = renderStepMapHtml([], undefined, {});
    assert.ok(none.includes('No project open'));
    const noMarkers = renderStepMapHtml([], '/p', { script: '/p/inspect.cpp' });
    assert.ok(noMarkers.includes('No step markers yet') && noMarkers.includes('XI_STEP_RUN();'));
    assert.ok(noMarkers.includes('<code>inspect.cpp</code>'));
});
