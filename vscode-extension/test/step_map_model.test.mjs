// step_map_model.test.mjs — the step map's derived model (ui-components/src/step-model.mjs,
// P2b) against the shared fixtures (protocol/fixtures/step-map/) and the generated
// scenarios in helpers/step_map_scenarios.mjs. Pure: no VS Code, no DOM.
// Run: node --experimental-strip-types --test test/step_map_model.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeTrace } from '../../ui-components/src/step-trace.mjs';
import {
    buildModel, normalizeScan, nodeState, entryAt, reconcileFocus, focusFromEntry, gridFor, chipsFor,
    navTarget, layoutTimeBar, formatLayout, parseLayout, autoLayout, placeMissing, orphanKeys, verdictInfo,
    ruleText, shortFail,
} from '../../ui-components/src/step-model.mjs';
import { instanceOverview } from '../src/stepMapLens.ts';
import * as SC from './helpers/step_map_scenarios.mjs';

const model = (s, opts) => buildModel(normalizeScan(s.scan), s.trace ? decodeTrace(s.trace) : null, { stale: !!s.stale, ...opts });

test('template sample: join by site, sequence, not-run per site, verdict focus', () => {
    const M = model(SC.sample());
    assert.equal(M.seq.length, 21);
    assert.deepEqual([...M.inst.keys()].sort(), ['slot/part/判定零件', 'slot/part/量測', 'slot/定位口袋', 'slot/找零件', 'slot/數量檢查', '取像', '回報'].sort());
    assert.equal(M.missState, 'notrun');
    assert.equal(nodeState(M, '補光重拍', {}).status, 'notrun');
    assert.deepEqual([...M.iters.get('|slot')], [0, 1, 2]);
    assert.deepEqual([...M.iters.get('slot[1]/|slot/part')], [0, 1]);
    assert.deepEqual([...M.iters.get('slot[2]/|slot/part')], [0]);
    assert.equal(M.iterInfo.get('slot[0]/').label, 'A1');
    assert.equal(M.verdict.kind, 'ng');
    // initial focus from verdict.step
    const v = M.trace.verdict;
    const e = M.byWire[v.step];
    assert.equal(e.path, 'slot[1]/part[1]/判定零件');
    const f = focusFromEntry(M, e, {});
    assert.deepEqual(f, { slot: 1, 'slot/part': 1 });
    const st = nodeState(M, 'slot/part/判定零件', f);
    assert.equal(st.status, 'ng');
    assert.equal(st.e.checks[0].v, 6.31);
    assert.equal(shortFail(st.e.checks[0]), '> 6.20');
    assert.equal(ruleText('in_range', [5.8, 6.2], false), '∉ [5.80, 6.20]');
    // route numbers
    assert.equal(M.firstOrd.get('取像'), 1);
    assert.equal(M.firstOrd.get('回報'), 7);
});

test('focus reconcile clamps part under a slot with fewer parts; none when missing', () => {
    const M = model(SC.sample());
    let f = reconcileFocus(M, { slot: 2, 'slot/part': 1 });
    assert.deepEqual(f, { slot: 2, 'slot/part': 0 });
    f = reconcileFocus(M, { slot: 0, 'slot/part': 1 });
    assert.equal(nodeState(M, 'slot/part/量測', f).e.path, 'slot[0]/part[1]/量測');
    // a manual focus with an index that has no instance → none
    const st = nodeState(M, 'slot/part/量測', { slot: 2, 'slot/part': 1 });
    assert.equal(st.status, 'none');
});

test('edges: one loop-back per scope, the enter/exit forward edges, a stub to the not-run step', () => {
    const M = model(SC.sample());
    const back = M.edges.filter((e) => e.back);
    assert.deepEqual(back.map((e) => `${e.a}>${e.b}@${e.scope}`).sort(),
        ['slot/part/判定零件>slot/part/量測@slot/part', 'slot/數量檢查>slot/定位口袋@slot'].sort());
    const pb = back.find((e) => e.scope === 'slot/part');
    assert.equal(pb.n, 2);   // part[0]→part[1] in slot 0 and slot 1
    assert.ok(M.edges.some((e) => e.a === 'slot/找零件' && e.b === 'slot/part/量測' && !e.back));
    assert.ok(M.edges.some((e) => e.stub && e.b === '補光重拍' && e.a === '取像'));
});

test('replay navigation: §8.4 nested fall-back example', () => {
    const M = model(SC.sample());
    const at = (p) => M.seq.findIndex((e) => e.path === p);
    let cur = at('slot[1]/part[0]/判定零件');
    cur = navTarget(M, 'iterNext', cur);
    assert.equal(M.seq[cur].path, 'slot[1]/part[1]/量測');
    cur = navTarget(M, 'iterNext', cur);
    assert.equal(M.seq[cur].path, 'slot[2]/定位口袋');
    assert.equal(M.seq[navTarget(M, 'ngNext', null)].path, 'slot[1]/part[1]/判定零件');
    assert.equal(M.seq[navTarget(M, 'sameNext', at('slot[0]/part[1]/量測'))].path, 'slot[1]/part[0]/量測');
    // not replaying: same-step starts at the SELECTED template
    assert.equal(M.seq[navTarget(M, 'sameNext', null, 'slot/數量檢查')].path, 'slot[0]/數量檢查');
    assert.equal(navTarget(M, 'next', M.seq.length - 1), null);
    assert.equal(navTarget(M, 'prev', null), M.seq.length - 1);
});

test('values as of the playhead: a future instance is flagged future', () => {
    const M = model(SC.sample());
    const f = { slot: 0, 'slot/part': 1 };
    const st = nodeState(M, 'slot/part/量測', f, 2);
    assert.equal(st.future, true);
    assert.equal(st.e.path, 'slot[0]/part[1]/量測');
});

test('crash: not-run is suppressed (unknown), error step and iterations', () => {
    const M = model(SC.crash());
    assert.equal(M.missState, 'unknown');
    assert.equal(M.verdict.kind, 'crashed');
    assert.equal(nodeState(M, '回報', {}).status, 'unknown');
    assert.equal(nodeState(M, '補光重拍', {}).status, 'unknown');
    const err = M.seq.find((e) => e.s === 'error');
    assert.equal(err.path, 'slot[0]/part[0]/量測');
    assert.equal(M.iterInfo.get('slot[0]/').s, 'error');
    assert.ok(!M.edges.some((e) => e.stub), 'no not-run stubs on a crashed run');
});

test('trunc: unknown instead of not-run; the verdict step survives', () => {
    const M = model(SC.trunc());
    assert.equal(M.missState, 'unknown');
    assert.equal(nodeState(M, '回報', {}).status, 'unknown');
    assert.equal(M.byWire[M.trace.verdict.step].path, 'slot[1]/part[1]/判定零件');
    assert.equal(M.iters.get('|slot').length, 3, 'all iterations kept');
    // a step that ran elsewhere but has no entry at the focus is unknown, not "此輪無"
    assert.equal(nodeState(M, 'slot/定位口袋', { slot: 1, 'slot/part': 1 }).status, 'unknown');
});

test('stale scan: tpl fallback keeps values, missing steps are stale not not-run', () => {
    const M = model(SC.stale());
    assert.equal(M.missState, 'stale');
    assert.equal(nodeState(M, '校正', {}).status, 'stale');
    assert.equal(nodeState(M, '補光重拍', {}).status, 'stale');
    assert.ok(M.moved.has('slot/定位口袋'), 'moved marker joined by tpl');
    assert.equal(nodeState(M, 'slot/定位口袋', { slot: 0 }).status, 'ran');
    assert.equal(M.unknown.length, 0);
});

test('helper / #included header markers join by site and are never not-run', () => {
    const M = model(SC.helper());
    assert.equal(nodeState(M, '量測邊緣', {}).status !== 'notrun', true);
    const f = reconcileFocus(M, { slot: 2 });
    const st = nodeState(M, '判定寬度', f);
    assert.equal(st.status, 'ng');
    assert.equal(st.e.path, 'slot[2]/判定寬度');
    assert.equal(M.unknown.length, 0);
    // grid of a helper node follows its runtime scope
    const g = gridFor(M, '判定寬度', f);
    assert.equal(g.rows[0].cells.length, 4);
    // cross-file edge direction is by first execution, not line
    const e = M.edges.find((x) => x.a === '判定寬度' && x.b === 'slot/定位');
    assert.equal(e.back, true);
    assert.equal(e.scope, 'slot');
});

test('<async> entries: no focus scope, no edges, still in the sequence', () => {
    const M = model(SC.asyncRun());
    assert.equal(M.focusScopes.length, 0);
    assert.equal(M.inst.get('背景存檔').length, 2);
    assert.equal(nodeState(M, '背景存檔', {}).e.k, 2);
    assert.ok(!M.edges.some((e) => e.a === '背景存檔' || e.b === '背景存檔'));
    const bar = layoutTimeBar(M, { width: 600 });
    assert.equal(bar.count, 5);
});

test('amber: script OK with a failing check (D13)', () => {
    const M = model(SC.amber());
    assert.equal(M.verdict.kind, 'amber');
    assert.match(M.verdict.text, /check 失敗但判定 OK/);
    assert.equal(verdictInfo(null).kind, 'idle');
});

test('summary-level traces never show not-run', () => {
    const s = SC.sample(); s.trace.level = 'summary';
    const M = model(s);
    assert.equal(nodeState(M, '補光重拍', {}).status, 'unknown');
});

test('big: grids, chips and the time bar are capped', () => {
    const M = model(SC.big());
    assert.ok(M.scan.steps.length >= 50);
    assert.equal(M.iters.get('|slot').length, 30);
    const f = reconcileFocus(M, {});
    const g = gridFor(M, 'slot/part/判定零件', f);
    assert.ok(g.rows.length <= 6 && g.moreRows === 24, `rows ${g.rows.length} more ${g.moreRows}`);
    const g1 = gridFor(M, 'slot/定位口袋', f);
    assert.equal(g1.compact, true);
    assert.ok(g1.rows.every((r) => r.cells.length <= 24));
    const ch = chipsFor(M, 'slot', { ...f, slot: 15 });
    assert.ok(ch.shown.length <= 9 && ch.shown.includes(15) && ch.shown.includes(7) && ch.shown.includes(22), String(ch.shown));
    const bar = layoutTimeBar(M, { width: 700, cur: 400 });
    const sum = (t) => t.reduce((a, x) => a + (x.group ? (x.collapsed ? x.w + 1 : sum(x.kids) + 4) : x.w + 1), 0);
    assert.ok(sum(bar.tree) <= 700 + 2, `bar fits: ${sum(bar.tree)}`);
    // the playhead's group stays expanded
    const cp = M.seq[400].prefix;
    const find = (t) => t.flatMap((x) => (x.group ? [x, ...find(x.kids)] : []));
    assert.ok(find(bar.tree).filter((g) => cp.startsWith(g.prefix)).every((g) => !g.collapsed));
});

test('layout file: sorted keys, integers, raw unicode, orphans kept, trailing newline', () => {
    const s = SC.sample();
    const text = formatLayout({ nodes: { 'z': { x: 1.6, y: 2.2 }, '取像': { y: 64.4, x: 24 }, '舊名稱': { x: 5, y: 5 } }, notes: [{ y: 1.5, text: '說明', x: 2, w: 200.2 }] });
    assert.equal(text, '{\n  "nodes": {\n    "z": {\n      "x": 2,\n      "y": 2\n    },\n    "取像": {\n      "x": 24,\n      "y": 64\n    },\n    "舊名稱": {\n      "x": 5,\n      "y": 5\n    }\n  },\n  "notes": [\n    {\n      "text": "說明",\n      "w": 200,\n      "x": 2,\n      "y": 2\n    }\n  ],\n  "v": 1\n}\n');
    // the shared fixture is already canonical
    const fx = formatLayout(s.layout);
    assert.equal(fx, JSON.stringify(s.layout, null, 2) + '\n');
    const L = parseLayout(fx);
    L.nodes['已刪除'] = { x: 1, y: 1 };
    assert.deepEqual(orphanKeys(normalizeScan(s.scan), L), ['已刪除']);
    assert.ok(formatLayout(L).includes('"已刪除"'));
    assert.deepEqual(parseLayout('not json'), { v: 1, nodes: {}, notes: [] });
    assert.deepEqual(parseLayout('﻿{"nodes":{"a":{"x":1,"y":2}}}').nodes, { a: { x: 1, y: 2 } });
});

test('auto layout: code order, indented scopes, if/else/switch fan out side by side', () => {
    const s = SC.branches();
    const L = autoLayout(normalizeScan(s.scan), () => ({ w: 196, h: 80 }));
    const p = L.nodes;
    // predecessor 取像, if-block [正常, 正常後處理] in one column, else-block [補光重拍] in the next
    assert.equal(p['正常'].y, p['取像'].y);
    assert.ok(p['正常'].x > p['取像'].x + 196);
    assert.equal(p['正常後處理'].x, p['正常'].x);
    assert.ok(p['正常後處理'].y > p['正常'].y);
    assert.ok(p['補光重拍'].x > p['正常'].x + 196 - 1);
    assert.equal(p['補光重拍'].y, p['取像'].y);
    // main column continues below the fan
    assert.equal(p['分類'].x, p['取像'].x);
    assert.ok(p['分類'].y > p['正常後處理'].y);
    // switch: three cases, three columns, none stacked on another
    const xs = ['模式A', '模式B', '模式C'].map((k) => p[k].x);
    assert.equal(new Set(xs).size, 3);
    assert.ok(['模式A', '模式B', '模式C'].every((k) => p[k].y === p['分類'].y));
    // nested scopes indent
    const sl = autoLayout(normalizeScan(SC.sample().scan), () => ({ w: 196, h: 90 }));
    assert.ok(sl.nodes['slot/定位口袋'].x > sl.nodes['取像'].x);
    assert.ok(sl.nodes['slot/part/量測'].x > sl.nodes['slot/定位口袋'].x);
    // 補光重拍 (branch) beside 取像
    assert.equal(sl.nodes['補光重拍'].y, sl.nodes['取像'].y);
    // missing keys go below their predecessor
    const L2 = { v: 1, nodes: { '取像': { x: 10, y: 10 } }, notes: [] };
    const placed = placeMissing(normalizeScan(SC.sample().scan), L2, () => ({ w: 196, h: 100 }));
    assert.equal(placed.length, 7);
    assert.deepEqual(L2.nodes['補光重拍'], { x: 10, y: 132 });
});

test('auto layout wraps tall columns (50+ steps stay viewable)', () => {
    const L = autoLayout(normalizeScan(SC.big().scan), () => ({ w: 196, h: 90 }));
    const ys = Object.values(L.nodes).map((p) => p.y);
    assert.ok(Math.max(...ys) < 2200, `max y ${Math.max(...ys)}`);
    const xs = new Set(Object.values(L.nodes).map((p) => p.x));
    assert.ok(xs.size >= 3);
});

test('D9 instance overview: unique xi::use instances', () => {
    // the panel draws P2c's instanceOverview (stepMapLens.ts), shared with the editor side
    const o = instanceOverview(SC.overview().scan);
    assert.deepEqual(o.map((n) => n.instance), ['cam0', 'locator', 'caliper', 'ocr', 'comm']);
    assert.equal(o.find((n) => n.instance === 'caliper').uses, 2);
});
