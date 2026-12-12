// Step map editor side, pure half (src/stepMapLens.ts, owner P2c): CodeLens
// texts, focus resolution, line → step, D9 instance overview and use badges.
// Driven by the shared fixtures (protocol/fixtures/step-map/, contract §7):
// template-sample (slot × part, 補光重拍 not run, NG on slot[1]/part[1]),
// crash, trunc. No VS Code, no backend.
//
// Run: node --experimental-strip-types --test test/step_map_editor.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { decodeTrace } from '../../ui-components/src/step-trace.mjs';
import {
    resolveFocus, stepState, stepLensText, stepLensTooltip, scopeLensText, scopeLensTooltip, stepAtLine, instanceOverview, useBadges,
    defaultFocus, fmtMs, worst,
} from '../src/stepMapLens.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.resolve(HERE, '..', '..', 'protocol', 'fixtures', 'step-map');
const json = (c, f) => JSON.parse(readFileSync(path.join(FIX, c, f), 'utf8'));

// The fixture scan omits file/ord/loop (extra fields allowed, contract §3):
// fill the defaults the real scanner emits.
function scan() {
    const s = json('template-sample', 'scan.json');
    s.v = 1; s.files = [s.file]; s.items = []; s.uses = [{ instance: 'comm', step: '回報', file: s.file, line: 42 }];
    s.steps = s.steps.map((x, i) => ({ file: s.file, loop: false, ord: i, ...x }));
    s.scopes = s.scopes.map(x => ({ file: s.file, parallel: false, ...x }));
    return s;
}
// Fixture traces are normalized (t0 = dt = 0); give them a time line so the
// sequence and the ms text are meaningful: entry i runs at i ms for (i+1)·10 µs.
function timed(t) {
    const c = structuredClone(t);
    c.steps = c.steps.map((e, i) => { const x = e.slice(); x[3] = i * 1000; x[4] = (i + 1) * 10; return x; });
    return c;
}
const S = scan();
const T = decodeTrace(timed(json('template-sample', 'trace.json')));
const step = (tpl) => S.steps.find(s => s.tpl === tpl);
const text = (ctx, tpl) => stepLensText(stepState(ctx, step(tpl)));

test('default focus = the verdict step chain (spec §5.3)', () => {
    assert.deepEqual(defaultFocus(S, T), { slot: 1, 'slot/part': 1 });
    assert.deepEqual(resolveFocus({ scan: S, trace: T }), { slot: 1, 'slot/part': 1 });
});

test('CodeLens per step: status, ms, focused iteration', () => {
    const ctx = { scan: S, trace: T };
    assert.match(text(ctx, '取像'), /^◉ 0\.01 ms · 已執行$/);
    assert.match(text(ctx, 'slot/part/判定零件'), /^◉ [\d.]+ ms · NG（寬度） · slot\[1\] › part\[1\]$/);
    assert.match(text(ctx, 'slot/part/量測'), /· slot\[1\] › part\[1\]$/);
    assert.equal(text(ctx, '補光重拍'), '○ 本次未執行');
    assert.match(text(ctx, '回報'), /^◉ .* ms · 已執行$/);
});

test('focus from the panel; reconciled under the parent (spec §5.1)', () => {
    // slot[2] has one part only: part[1] falls back to part[0].
    const ctx = { scan: S, trace: T, focus: { slot: 2, 'slot/part': 1 } };
    assert.deepEqual(resolveFocus(ctx), { slot: 2, 'slot/part': 0 });
    assert.match(text(ctx, 'slot/part/判定零件'), /· slot\[2\] › part\[0\]$/);
    // An index past the end takes the largest one below it.
    assert.deepEqual(resolveFocus({ scan: S, trace: T, focus: { slot: 9 } }).slot, 2);
});

test('xi::each CodeLens: count, parent, NG count', () => {
    const ctx = { scan: S, trace: T };
    const slot = S.scopes.find(s => s.tpl === 'slot'), part = S.scopes.find(s => s.tpl === 'slot/part');
    assert.match(scopeLensText(ctx, slot), /^↻ slot ×3 · NG：\d$/);
    assert.equal(scopeLensText(ctx, part), '↻ part ×2（slot[1] 之下）· NG：1');
    assert.equal(scopeLensText({ scan: S }, part), '↻ part');
});

test('no trace / stale / truncated / crashed', () => {
    assert.equal(text({ scan: S }, '取像'), '◌ 步驟 · 尚無執行結果');
    assert.equal(text({ scan: S, trace: T, stale: true }, '補光重拍'), '~ 程式已修改 · 重新編譯後更新');
    // Edited after the compile: one line inserted above 補光重拍. Steps that ran
    // keep their status through the compile-time scan; a new step is stale.
    const moved = structuredClone(S);
    for (const x of moved.steps) if (x.line >= 13) { x.line++; x.endLine++; }
    moved.steps.push({ ...moved.steps[0], name: '新步驟', tpl: '新步驟', line: 50, endLine: 51 });
    const sctx = { scan: moved, trace: T, stale: true, compiled: S };
    assert.match(stepLensText(stepState(sctx, moved.steps.find(x => x.tpl === 'slot/part/判定零件'))),
        /NG（寬度） · slot\[1\] › part\[1\] · ~ 已修改$/);
    assert.equal(stepLensText(stepState(sctx, moved.steps.find(x => x.tpl === '新步驟'))), '~ 程式已修改 · 重新編譯後更新');
    assert.equal(stepLensText(stepState(sctx, moved.steps.find(x => x.tpl === '補光重拍'))), '~ 程式已修改 · 重新編譯後更新');
    const trunc = decodeTrace(json('trunc', 'trace.json'));
    assert.equal(text({ scan: S, trace: trunc }, '補光重拍'), '? 未知 · 追蹤已截斷');
    const crash = decodeTrace(json('crash', 'trace.json'));
    assert.equal(text({ scan: S, trace: crash }, '回報'), '? 未知 · 執行在例外處中斷');
    const slot = S.scopes.find(s => s.tpl === 'slot');
    assert.equal(scopeLensText({ scan: S, trace: crash }, slot), '↻ slot ×1 · 例外：1');
    assert.match(text({ scan: S, trace: crash }, 'slot/part/量測'), /· 例外 · slot\[0\] › part\[0\]$/);
});

test('replay: current entry ▶, later entries are future', () => {
    const e = T.steps.find(x => x.path === 'slot[1]/part[0]/量測');
    const pos = [...T.steps].sort((a, b) => a.t0 - b.t0).indexOf(e);
    const ctx = { scan: S, trace: T, playhead: { pos, path: e.path, tpl: e.tpl, siteKey: e.siteKey } };
    assert.deepEqual(resolveFocus(ctx), { slot: 1, 'slot/part': 0 });
    assert.match(text(ctx, 'slot/part/量測'), /^▶ /);
    assert.match(text(ctx, '取像'), /^◉ /);
    assert.match(text(ctx, 'slot/part/判定零件'), /^◌ 重播：尚未執行到此/);
    assert.match(text(ctx, '回報'), /^◌ 重播：尚未執行到此/);
});

test('editor line → owning step (spec §2.2 ranges)', () => {
    assert.equal(stepAtLine(S, 'inspect.cpp', 11).tpl, '取像');
    assert.equal(stepAtLine(S, 'inspect.cpp', 30).tpl, 'slot/part/量測');
    assert.equal(stepAtLine(S, 'inspect.cpp', 34).tpl, 'slot/part/判定零件');
    assert.equal(stepAtLine(S, 'inspect.cpp', 13), null);      // blank line between ranges
    assert.equal(stepAtLine(S, 'inspect.cpp', 35), null);      // closing brace of part
    assert.equal(stepAtLine(S, 'other.hpp', 30), null);
});

test('D9: instance overview only without markers; use badges per step', () => {
    assert.deepEqual(instanceOverview(S), []);
    const none = { ...S, steps: [], scopes: [], uses: [
        { instance: 'cam', step: null, file: 'inspect.cpp', line: 5 },
        { instance: '量測器', step: null, file: 'inspect.cpp', line: 9 },
        { instance: 'cam', step: null, file: 'inc/a.hpp', line: 3 }] };
    assert.deepEqual(instanceOverview(none), [
        { instance: 'cam', file: 'inspect.cpp', line: 5, uses: 2 },
        { instance: '量測器', file: 'inspect.cpp', line: 9, uses: 1 }]);
    assert.deepEqual(useBadges(S).get('回報'), ['comm']);
    assert.deepEqual(useBadges(S).get('取像'), []);
});

test('helpers', () => {
    assert.equal(fmtMs(650), '0.65 ms');
    assert.equal(fmtMs(12_430), '12.4 ms');
    assert.equal(fmtMs(135_000), '135 ms');
    assert.equal(worst('ok', 'ng'), 'ng');
    assert.equal(worst('error', 'ng'), 'error');
});

test('D14: CodeLens texts in English (same states, user names untouched)', () => {
    const en = (ctx, tpl) => stepLensText(stepState(ctx, step(tpl)), 'en');
    const ctx = { scan: S, trace: T };
    assert.match(en(ctx, '取像'), /^◉ 0\.01 ms · ran$/);
    assert.match(en(ctx, 'slot/part/判定零件'), /^◉ [\d.]+ ms · NG \(寬度\) · slot\[1\] › part\[1\]$/);
    assert.equal(en(ctx, '補光重拍'), '○ Not run');
    assert.equal(en({ scan: S }, '取像'), '◌ Step · no run yet');
    assert.equal(en({ scan: S, trace: T, stale: true }, '補光重拍'), '~ Code changed · recompile to update');
    assert.equal(en({ scan: S, trace: decodeTrace(json('trunc', 'trace.json')) }, '補光重拍'), '? Unknown · trace truncated');
    const crash = decodeTrace(json('crash', 'trace.json'));
    assert.equal(en({ scan: S, trace: crash }, '回報'), '? Unknown · run stopped at an exception');
    const slot = S.scopes.find(s => s.tpl === 'slot'), part = S.scopes.find(s => s.tpl === 'slot/part');
    assert.equal(scopeLensText(ctx, part, undefined, 'en'), '↻ part ×2 (under slot[1]) · NG: 1');
    assert.equal(scopeLensText({ scan: S, trace: crash }, slot, undefined, 'en'), '↻ slot ×1 · exceptions: 1');
    const st = stepState(ctx, step('slot/part/判定零件'));
    assert.match(stepLensTooltip(step('slot/part/判定零件'), st, 'en'), /^Step slot\[1\]\/part\[1\]\/判定零件 \(L\d+–\d+\) — click to select it in the step map$/);
    assert.match(stepLensTooltip(step('slot/part/判定零件'), st), /^步驟 slot\[1\]\/part\[1\]\/判定零件（L\d+–\d+）— 點擊在步驟圖中選取$/);
    assert.match(scopeLensTooltip(part, 'en'), /^Loop slot\/part \(L\d+–\d+\) — click to show it in the step map$/);
});
