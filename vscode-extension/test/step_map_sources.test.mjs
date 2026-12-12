// Step map host-side source gathering (src/stepMapSources.ts, owner P2a):
// the script + its #include closure and the phase-1 lexer (comments/strings
// masked). No VS Code, no backend. The phase-1 panel/model tests were deleted
// with the rail panel (D12); the trace decoder + shared fixtures are tested in
// ui-components/test/step-trace.mjs.
//
//   1. Static scan over the REAL qa/qa_steps project: inspect.cpp + its
//      #included inspect_steps.hpp are both collected, in code order.
//   2. Lexer edge cases: comments, strings, raw strings, char literals, digit
//      separators, XI_STEP_RUN, u8 literals, escapes, multi-line calls.
//   3. Include resolution: quoted / <...> / include_dirs, root-bounded.
//
// Run: node --experimental-strip-types --test test/step_map_sources.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    scanStepMarkers, scanQuotedIncludes, scanIncludes, collectStepSources, scanStepSources,
} from '../src/stepMapSources.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const QA = path.join(REPO, 'qa', 'qa_steps');
const read = (f) => { try { return readFileSync(f, 'utf8'); } catch { return undefined; } };

test('scan: qa_steps inspect.cpp + #included header, code order', () => {
    const srcs = collectStepSources([path.join(QA, 'inspect.cpp')], { read }, QA);
    // qa_steps is the P1 transport E2E (its markers come from the local
    // xi_step_stub.hpp until P0's header lands; the stub's own
    // `#define XI_STEP(name)` is not a marker).
    assert.deepEqual(srcs.map(s => path.basename(s.file)), ['inspect.cpp', 'xi_step_stub.hpp', 'report_step.hpp']);
    const ms = scanStepSources(srcs);
    const byName = Object.fromEntries(ms.map(m => [m.name, m]));
    assert.deepEqual(ms.map(m => m.name), ['取像', '定位', '量測', '回報']);
    assert.equal(path.basename(byName['回報'].file), 'report_step.hpp');
    assert.equal(byName['回報'].line, 9);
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
