// Step map host side, P2a (src/stepMapSources.ts + src/stepMapDiagnostics.ts):
// the script's sources (entry + project #include closure), the stale check and
// the Problems wiring. The scanner itself (ui-components/src/step-scan.mjs, D7)
// is tested over the shared fixtures in ui-components/test/step-scan.mjs; here
// it runs on what collectStepSources gathers, the way StepMapHost.rescan() does.
//
//   1. The REAL qa/qa_steps project: inspect.cpp + its #included
//      report_step.hpp, collected in code order, scanned by site.
//   2. Lexer edge cases through the shared scanner (comments, strings, raw
//      strings, char literals, digit separators, escapes, u8, concatenation).
//   3. Include resolution: quoted / <...> / include_dirs, root-bounded, #if 0.
//   4. Stale: edited / unsaved / added / removed file since the last compile.
//   5. Diagnostics: one Warning per scan warning, per file, cleared on rescan.
//
// Run: node --experimental-strip-types --test test/step_map_sources.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
    scanIncludes, collectStepSources, StaleTracker, textHash,
} from '../src/stepMapSources.ts';
import { StepMapDiagnostics, warningsByFile, STEP_DIAG_COLLECTION } from '../src/stepMapDiagnostics.ts';
import { scanSources } from '../../ui-components/src/step-scan.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const QA = path.join(REPO, 'qa', 'qa_steps');
const read = (f) => { try { return readFileSync(f, 'utf8'); } catch { return undefined; } };
/** What StepMapHost.rescan() does: files made script-relative, then the shared scanner. */
const rescan = (srcs, dir) => scanSources(srcs.map(s => ({ file: path.relative(dir, s.file).split(path.sep).join('/'), text: s.text })));

test('scan: qa_steps inspect.cpp + #included header, code order, joined by site', () => {
    const srcs = collectStepSources([path.join(QA, 'inspect.cpp')], { read }, QA);
    // qa_steps is the Step Map transport E2E: inspect.cpp + its project header
    // report_step.hpp (the 回報 marker, contract §1: the site is the identity).
    assert.deepEqual(srcs.map(s => path.basename(s.file)), ['inspect.cpp', 'report_step.hpp']);
    const scan = rescan(srcs, QA);
    assert.deepEqual(scan.files, ['inspect.cpp', 'report_step.hpp']);
    const byName = Object.fromEntries(scan.steps.map(m => [m.name, m]));
    assert.deepEqual(scan.steps.map(m => m.tpl), ['取像', 'slot/定位', 'slot/量測', '回報']);
    assert.equal(byName['回報'].file, 'report_step.hpp');
    assert.equal(byName['回報'].line, 9);
    assert.equal(byName['回報'].scope, null);
    assert.equal(byName['量測'].scope, 'slot');
    assert.ok(!('commented out' in byName), 'marker inside a // comment must be ignored');
    // SDK includes (<xi/...>) and out-of-root paths are not followed.
    assert.ok(srcs.every(s => s.file.startsWith(QA)));
});

test('scan: comments, strings, raw strings, char literals, escapes through the shared scanner', () => {
    const text = [
        '#include "a.hpp"',                          // 1
        '// #include "commented.hpp"',               // 2
        'void f() { XI_STEP_RUN();',                 // 3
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
        'XI_STEP("a" "b");',                         // 15  concatenated: the runtime name is "ab"
        'XI_STEP("名稱");',                           // 16
        'XI_STEP("\\xE5\\x90\\x8D");',                // 17  escaped UTF-8 = 名
        '}',
    ].join('\n');
    const scan = scanSources([{ file: 'inspect.cpp', text }]);
    assert.deepEqual(scan.steps.map(m => [m.name, m.line]), [
        ['real1', 6], ['after_char', 9], ['after_sep', 10], ['multi', 12], ['q"uote', 14], ['ab', 15], ['名稱', 16], ['名', 17]]);
    assert.deepEqual(scan.warnings.map(w => `${w.code}@${w.line}`), ['name-not-literal@11']);
    assert.deepEqual(scanIncludes(text).filter(r => !r.angled).map(r => r.target), ['a.hpp']);
});

test('includes: quoted → includer dir then include_dirs; <...> → include_dirs; root-bounded', () => {
    const files = {
        '/p/inspect.cpp': [
            '#include "lane.hpp"', '#include <xi/xi.hpp>', '#include <proj/util.hpp>',
            '#include "../outside.hpp"', '#if 0', '#include "dead.hpp"', '#endif',
        'void e() { XI_TRACE_RUN(); XI_STEP("main"); }'].join('\n'),
        '/p/lane.hpp': ['#include "deep.hpp"', 'void l() { XI_STEP("lane"); }'].join('\n'),
        '/p/dead.hpp': 'void d() { XI_STEP("dead"); }',  // only behind #if 0
        '/p/inc/deep.hpp': 'void d() { XI_STEP("deep"); }',          // found only via include_dirs
        '/p/inc/proj/util.hpp': 'void u() { XI_STEP("util"); }',      // angled, via include_dirs
        '/outside.hpp': 'void o() { XI_STEP("outside"); }',           // outside the project root
    };
    const io = { read: (f) => files[path.resolve(f).split(path.sep).join('/').replace(/^[A-Za-z]:/, '')] };
    const srcs = collectStepSources(['/p/inspect.cpp'], io, '/p', ['/p/inc']);
    assert.deepEqual(rescan(srcs, '/p').steps.map(m => `${m.file}:${m.name}`),
        ['inspect.cpp:main', 'lane.hpp:lane', 'inc/deep.hpp:deep', 'inc/proj/util.hpp:util']);
    assert.deepEqual(scanIncludes(['#include <a/b.h>', '#include "c.h"'].join('\n')),
        [{ target: 'a/b.h', angled: true }, { target: 'c.h', angled: false }]);
});

test('stale: edited, unsaved, added or removed file since the last compile', () => {
    const a = { file: '/p/inspect.cpp', text: 'XI_STEP("a");\n' };
    const h = { file: '/p/h.hpp', text: 'XI_STEP("h");\n' };
    const st = new StaleTracker();
    assert.equal(st.isStale([a, h]), false, 'no compile seen yet: only unsaved edits count');
    assert.equal(st.isStale([a, h], f => f === h.file), true);
    st.markCompiled([a, h]);
    assert.equal(st.isStale([a, h]), false);
    assert.equal(st.isStale([{ ...a, text: a.text.replace('\n', '\r\n') }, h]), false, 'line endings do not matter');
    assert.deepEqual(st.changed([{ ...a, text: 'XI_STEP("b");\n' }, h]), ['/p/inspect.cpp']);
    assert.equal(st.isStale([a, h, { file: '/p/new.hpp', text: '' }]), true, 'a header added to the closure');
    assert.equal(st.isStale([a]), true, 'a header removed from the closure');
    st.markCompiled([a, h], f => f === a.file);
    assert.equal(st.isStale([a, h]), true, 'unsaved at compile time: compiled from disk, stale until the next compile');
    st.forget();
    assert.equal(st.isStale([{ ...a, text: 'x' }]), false);
    assert.equal(textHash('名稱\r\n'), textHash('名稱\n'));
});

test('diagnostics: one Warning per scan warning, grouped per file, replaced on rescan', () => {
    const sets = new Map();
    let name;
    const fake = {
        languages: { createDiagnosticCollection: (n) => { name = n; return {
            set: (uri, ds) => sets.set(uri.fsPath, ds), delete: (uri) => sets.delete(uri.fsPath), dispose() {} }; } },
        Uri: { file: (f) => ({ fsPath: f }) },
        Range: class { constructor(l0, c0, l1, c1) { Object.assign(this, { l0, c0, l1, c1 }); } },
        Diagnostic: class { constructor(range, message, severity) { Object.assign(this, { range, message, severity }); } },
        DiagnosticSeverity: { Warning: 1 },
    };
    const d = new StepMapDiagnostics(fake);
    assert.equal(name, STEP_DIAG_COLLECTION);
    const scan = scanSources([
        { file: 'inspect.cpp', text: 'void e() {\n  XI_STEP("a/b");\n  for (auto& s : xi::each("名", r)) XI_STEP("c");\n}\n' },
        { file: 'inc/h.hpp', text: 'void h() {\n  XI_STEP(name);\n}\n' },
    ]);
    const abs = (f) => '/p/' + f;
    assert.deepEqual([...warningsByFile(scan, abs).keys()], ['/p/inspect.cpp', '/p/inc/h.hpp']);
    d.update(scan, abs);
    const main = sets.get('/p/inspect.cpp');
    assert.ok(main.some(x => x.code === 'name-chars' && x.range.l0 === 1 && x.severity === 1 && x.source === 'xInsp2 step map'));
    assert.ok(main.some(x => x.code === 'each-form' && x.range.l0 === 2));
    assert.ok(main.some(x => x.code === 'no-trace-run'));
    assert.deepEqual(sets.get('/p/inc/h.hpp').map(x => x.code), ['name-not-literal']);
    assert.equal(d.count, scan.warnings.length);
    // D14: the same warnings re-emitted in the other language (a setting change), names untouched
    assert.match(main.find(x => x.code === 'name-chars').message, /^步驟「a\/b」名稱含保留字元/);
    d.update(scan, abs, 'en');
    const en = sets.get('/p/inspect.cpp');
    assert.equal(en.length, main.length);
    assert.match(en.find(x => x.code === 'name-chars').message, /^Step “a\/b”: the name has reserved characters/);
    assert.match(en.find(x => x.code === 'each-form').message, /^xi::each must be written as for/);
    assert.match(sets.get('/p/inc/h.hpp')[0].message, /^XI_STEP name must be a string literal$/);
    d.update(scanSources([{ file: 'inspect.cpp', text: 'void e() { XI_TRACE_RUN(); XI_STEP("ok"); }' }]), abs);
    assert.equal(sets.size, 0, 'files without warnings are cleared');
    assert.equal(d.count, 0);
});
