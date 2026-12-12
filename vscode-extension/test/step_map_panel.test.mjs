// step_map_panel.test.mjs — the step map panel (P2b): the webview shell (CSP),
// the layout sidecar writer (src/stepMapLayout.ts, contract §5) and the
// webview's side of the host protocol (contract §4, D8), driven in jsdom
// with the real esbuild bundle of media/step-map/panel.mjs.
// Run: node --experimental-strip-types --test test/step_map_panel.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { renderStepMapHtml } from '../media/step-map/shell.mjs';
import { layoutPathFor, canonicalLayoutText, writeLayoutFile, readLayoutFile } from '../src/stepMapLayout.ts';
import * as SC from './helpers/step_map_scenarios.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXT = path.resolve(HERE, '..');
const require = createRequire(path.join(EXT, '..', 'ui-components', 'package.json'));
const { JSDOM } = require('jsdom');

test('shell: strict CSP, nonce on the one script, no inline handlers', () => {
    const html = renderStepMapHtml({ cspSource: 'vscode-webview://x', nonce: 'N0NCE', cssUri: 'u.css', jsUri: 'u.js' });
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    assert.match(csp, /default-src 'none'/);
    assert.match(csp, /script-src 'nonce-N0NCE'/);
    assert.doesNotMatch(csp, /unsafe-eval/);
    assert.equal((html.match(/<script/g) || []).length, 1);
    assert.match(html, /<script nonce="N0NCE" src="u.js">/);
    assert.doesNotMatch(html, /\son[a-z]+="/);
});

test('layout sidecar: path, canonical text, unicode + orphans round-trip, no BOM', () => {
    assert.equal(layoutPathFor(path.join('C:', 'p', 'inspect.cpp')), path.join('C:', 'p', 'inspect.layout.json'));
    const dir = mkdtempSync(path.join(os.tmpdir(), 'xi_stepmap_layout_'));
    try {
        const script = path.join(dir, 'inspect.cpp');
        const messy = JSON.stringify({ notes: [{ x: 1.4, text: '說明', y: 2.6, w: 200 }], nodes: { 'slot/判定零件': { y: 300.4, x: 740.6 }, '舊的步驟': { x: 3, y: 4 } }, v: 1 });
        const out = writeLayoutFile(script, messy);
        assert.equal(out, canonicalLayoutText(messy));
        const disk = readFileSync(layoutPathFor(script));
        assert.notEqual(disk[0], 0xef, 'no BOM');
        const text = disk.toString('utf8');
        assert.ok(text.endsWith('}\n'));
        assert.ok(text.includes('"slot/判定零件"'), 'raw unicode, no \\u escapes');
        assert.ok(text.indexOf('"nodes"') < text.indexOf('"notes"') && text.indexOf('"notes"') < text.indexOf('"v"'), 'sorted keys');
        assert.deepEqual(readLayoutFile(script).nodes['slot/判定零件'], { x: 741, y: 300 });
        assert.ok(readLayoutFile(script).nodes['舊的步驟'], 'orphan kept');
        assert.ok(!existsSync(layoutPathFor(script) + '.tmp'));
        assert.equal(readLayoutFile(path.join(dir, 'none.cpp')), undefined);
        writeFileSync(layoutPathFor(script), '{broken');
        assert.deepEqual(readLayoutFile(script), { v: 1, nodes: {}, notes: [] });
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---- the webview in jsdom --------------------------------------------------
const bundle = (await esbuild.build({ entryPoints: [path.join(EXT, 'media/step-map/panel.mjs')], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022' })).outputFiles[0].text;

function boot() {
    const html = renderStepMapHtml({ cspSource: 'x', nonce: 'n', cssUri: 'about:blank', jsUri: 'about:blank' }).replace(/<script[^>]*><\/script>/, '');
    const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
    const w = dom.window;
    const posted = [];
    w.acquireVsCodeApi = () => ({ postMessage: (m) => posted.push(JSON.parse(JSON.stringify(m))), setState() {}, getState() { return undefined; } });
    if (!w.CSS) w.CSS = {};
    if (!w.CSS.escape) w.CSS.escape = (s) => String(s).replace(/["\\]/g, '\\$&');
    w.HTMLElement.prototype.setPointerCapture = () => {};
    w.eval(bundle);
    const send = async (msg) => { w.dispatchEvent(new w.MessageEvent('message', { data: msg })); await tick(); };
    const key = async (k, opt = {}, target = w.document.body) => { target.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, ...opt })); await tick(); };
    return { w, posted, send, key, sm: w.__stepMap, of: (t) => posted.filter((m) => m.type === t) };
}
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const init = (s, extra = {}) => ({ type: 'init', file: s.scan.file, scan: s.scan, trace: s.trace || undefined, layout: s.layout || undefined, conn: 'live', ...extra });

test('protocol: ready first; init opens on the verdict step (focus + select to the host)', async () => {
    const p = boot();
    assert.equal(p.posted[0].type, 'ready');
    await p.send(init(SC.sample()));
    await tick(150);
    const sel = p.of('select').at(-1);
    assert.equal(sel.tpl, 'slot/part/判定零件');
    assert.deepEqual(p.of('focus').at(-1).focus, { slot: 1, 'slot/part': 1 });
    const node = p.w.document.querySelector('.node[data-tpl="slot/part/判定零件"]');
    assert.ok(node.classList.contains('sel') && node.classList.contains('st-ng'));
    assert.match(node.textContent, /6\.31 > 6\.20/);
    assert.equal(p.w.document.querySelector('.node[data-tpl="補光重拍"]').classList.contains('notrun'), true);
    // every node is in the Tab order, in code order
    const tabs = [...p.w.document.querySelectorAll('#nodes .node')].map((n) => n.getAttribute('tabindex'));
    assert.ok(tabs.length === 8 && tabs.every((t) => t === '0'));
    // the frame chips are not tab stops (the toolbar chips are)
    assert.ok([...p.w.document.querySelectorAll('.frame .chip')].every((c) => c.getAttribute('tabindex') === '-1'));
});

test('protocol: arrows replay → playhead; Esc leaves replay → playhead null', async () => {
    const p = boot();
    await p.send(init(SC.sample()));
    await p.key('ArrowRight');
    await tick(120);
    let ph = p.of('playhead').at(-1).playhead;
    assert.equal(ph.pos, 0);
    assert.equal(ph.path, '取像');
    assert.equal(ph.siteKey, 'inspect.cpp:10');
    await p.key('End');
    await tick(120);
    ph = p.of('playhead').at(-1).playhead;
    assert.equal(ph.path, '回報');
    assert.ok(p.of('reveal').length > 0, 'replay reveals the range');
    // cursor-driven select during replay never moves the playhead
    await p.send({ type: 'select', tpl: '取像', reveal: false, from: 'cursor' });
    assert.equal(p.sm.S.cur, 20);
    // a CodeLens click during replay moves it
    await p.send({ type: 'select', tpl: 'slot/找零件', reveal: true, from: 'codelens' });
    assert.equal(p.sm.S.M.seq[p.sm.S.cur].node, 'slot/找零件');
    await p.key('Escape');
    await tick(120);
    assert.equal(p.of('playhead').at(-1).playhead, null);
});

test('protocol: chip focus → focus message; select from host → select echo; reveal on click', async () => {
    const p = boot();
    await p.send(init(SC.sample()));
    const chip = p.w.document.querySelector('#bar .chip[data-scope="slot"][data-idx="2"]');
    chip.click();
    await tick(150);
    assert.deepEqual(p.of('focus').at(-1).focus, { slot: 2, 'slot/part': 0 });
    await p.send({ type: 'select', tpl: 'slot/數量檢查', reveal: true, from: 'cursor' });
    assert.equal(p.of('select').at(-1).tpl, 'slot/數量檢查');
    assert.equal(p.of('reveal').length, 0, 'a host select does not bounce a reveal back');
    await p.key('Enter', {}, p.w.document.querySelector('.node[data-tpl="回報"]'));
    const rv = p.of('reveal').at(-1);
    assert.deepEqual({ file: rv.file, line: rv.line, endLine: rv.endLine, preserveFocus: rv.preserveFocus }, { file: 'inspect.cpp', line: 41, endLine: 42, preserveFocus: true });
});

test('protocol: Alt+arrow moves a node → saveLayout (500 ms, canonical, orphans kept)', async () => {
    const p = boot();
    const s = SC.sample();
    s.layout = { ...s.layout, nodes: { ...s.layout.nodes, '已改名的步驟': { x: 9, y: 9 } } };
    await p.send(init(s));
    const node = p.w.document.querySelector('.node[data-tpl="取像"]');
    await p.key('ArrowDown', { altKey: true }, node);
    await p.key('ArrowDown', { altKey: true, shiftKey: true }, node);
    assert.equal(p.of('saveLayout').length, 0, 'debounced');
    await tick(650);
    const sv = p.of('saveLayout');
    assert.equal(sv.length, 1);
    const L = JSON.parse(sv[0].text);
    assert.deepEqual(L.nodes['取像'], { x: 24, y: 64 + 8 + 32 });
    assert.ok(L.nodes['已改名的步驟'], 'orphan kept');
    assert.equal(sv[0].text, canonicalLayoutText(sv[0].text));
    assert.equal(p.of('playhead').length ? p.of('playhead').at(-1).playhead : null, null, 'Alt+arrow did not start replay');
});

test('protocol: live traces held during replay; show images only for the same run; reset', async () => {
    const p = boot();
    const s = SC.sample();
    await p.send(init(s));
    await p.key('ArrowRight');
    await p.send({ type: 'trace', trace: { ...s.trace, run: 2000, run_uid: 'z-2000' }, origin: 'live' });
    await tick(150);
    assert.equal(p.sm.S.held.run, 2000);
    assert.match(p.w.document.querySelector('#banner').textContent, /#2000/);
    await p.key('Escape');
    assert.equal(p.sm.S.M.trace.run, 2000);
    await p.send({ type: 'show', runUid: 'other-run', seq: 1, path: '取像', key: 'img', w: 4, h: 4, image: 'data:image/png;base64,AA==' });
    assert.equal(p.sm.S.images.size, 0);
    await p.send({ type: 'show', runUid: 'z-2000', seq: 1, path: '取像', key: 'img', w: 4, h: 4, image: 'data:image/png;base64,AA==' });
    assert.equal(p.sm.S.images.size, 1);
    assert.ok(p.w.document.querySelector('.node[data-tpl="取像"] img.thumb'));
    await p.send({ type: 'reset', why: 'script recompiled' });
    assert.equal(p.sm.S.M.trace, null);
    assert.equal(p.w.document.querySelector('.node[data-tpl="取像"]').classList.contains('st-idle'), true);
});

test('protocol: subscribe asks for the image shows at the focus (debounced)', async () => {
    const p = boot();
    await p.send(init(SC.sample()));
    await tick(200);
    assert.deepEqual(p.of('subscribe').at(-1).channels, ['xi.show:取像']);
});

test('protocol: stale scan + crash → unknown / stale, never not-run', async () => {
    const p = boot();
    const st = SC.stale();
    await p.send(init(st));
    await p.send({ type: 'scan', file: st.scan.file, scan: st.scan, stale: true });
    assert.ok(p.w.document.querySelector('.node[data-tpl="補光重拍"]').classList.contains('stale'));
    assert.match(p.w.document.querySelector('#banner').textContent, /掃描已過期/);
    const q = boot();
    await q.send(init(SC.crash()));
    assert.ok(q.w.document.querySelector('.node[data-tpl="回報"]').classList.contains('unknown'));
    assert.match(q.w.document.querySelector('#bar').textContent, /執行中止/);
});

test('protocol: amber verdict (check failed but script wrote OK) is loud', async () => {
    const p = boot();
    await p.send(init(SC.amber()));
    const vd = p.w.document.querySelector('#bar .vd');
    assert.ok(vd.classList.contains('st-amber'));
    assert.match(vd.textContent, /check 失敗但判定 OK/);
    assert.match(p.w.document.querySelector('#banner').textContent, /check 失敗但判定 OK/);
});

test('D9 fallback: no markers → instance overview nodes', async () => {
    const p = boot();
    await p.send(init(SC.overview()));
    const ov = [...p.w.document.querySelectorAll('#nodes .ov .nm')].map((n) => n.textContent);
    assert.deepEqual(ov, ['cam0', 'locator', 'caliper', 'ocr', 'comm']);
});

test('D14: init.lang=en renders English; a `lang` message re-words everything live; names untouched; ack posted', async () => {
    const p = boot();
    const d = p.w.document, $ = (s) => d.querySelector(s);
    await p.send(init(SC.sample(), { lang: 'en' }));
    await tick(150);
    assert.equal($('#btnRoute').textContent, 'Route');
    assert.equal($('#exit').textContent, 'Exit');
    assert.equal($('[data-nav="next"]').getAttribute('aria-label'), 'Next step');
    assert.equal(d.documentElement.lang, 'en');
    assert.match($('#bar .vd').textContent, /NG -2/);
    const ng = $('.node[data-tpl="slot/part/判定零件"]');
    assert.match(ng.getAttribute('aria-label'), /^判定零件, NG, [\d.]+ ms, slot\[1\]\/part\[1\]\/判定零件, line \d+$/);
    assert.match($('.node[data-tpl="補光重拍"] .sub').textContent, /^Not run$/);
    assert.match($('#details').textContent, /Values \(slot\[1\] › part\[1\]\)/);
    // the UI chrome carries no Chinese (user names, notes and verdict messages are data and stay as written)
    const chrome = [...d.querySelectorAll('#bar button, #bar .muted, #replay .ctl, #details h4, #details th, #details button, #banner b, #mapctl, .node .sub .ink')]
        .map((e) => e.textContent).join(' | ').replace(/slot\[\d\]|part\[\d\]/g, '');
    assert.doesNotMatch(chrome, /[一-鿿]/, chrome);
    let ack = p.of('lang').at(-1);
    assert.deepEqual([ack.lang, ack.probe.route, ack.probe.exit], ['en', 'Route', 'Exit']);
    // live switch
    await p.send({ type: 'lang', lang: 'zh-TW' });
    assert.equal($('#btnRoute').textContent, '執行路徑');
    assert.equal($('#exit').textContent, '結束重播');
    assert.equal($('[data-nav="next"]').getAttribute('aria-label'), '下一步');
    assert.equal(d.documentElement.lang, 'zh-Hant');
    assert.match($('.node[data-tpl="補光重拍"] .sub').textContent, /^本次未執行$/);
    assert.equal($('.node[data-tpl="slot/part/判定零件"] .nm').textContent, '判定零件');
    ack = p.of('lang').at(-1);
    assert.deepEqual([ack.lang, ack.probe.route], ['zh-TW', '執行路徑']);
    // banners + scan warnings follow too (warnings re-render from key + args)
    const q = boot();
    const st = SC.stale();
    st.scan.warnings = [{ code: 'marker-in-loop', file: 'inspect.cpp', line: 12, key: 'scan.markerInLoop', args: { name: '量測' }, msg: 'x' }];
    await q.send(init(st, { lang: 'en' }));
    await q.send({ type: 'scan', file: st.scan.file, scan: st.scan, stale: true });
    assert.match(q.w.document.querySelector('#banner').textContent, /Scan outdated/);
    assert.match(q.w.document.querySelector('#banner').textContent, /L12 Step “量測” is in a plain loop/);
    await q.send({ type: 'lang', lang: 'zh-TW' });
    assert.match(q.w.document.querySelector('#banner').textContent, /掃描已過期.*L12 步驟「量測」在一般迴圈裡/s);
});

// ---- follow NG (spec §5.3) ----------------------------------------------------
const NG_NODE = 'slot/part/判定零件';
const ngTrace = (run) => ({ ...SC.sample().trace, run, run_uid: `z-${run}` });
const okTrace = (run) => ({ ...SC.sampleOk().trace, run, run_uid: `z-${run}` });
const live = (trace) => ({ type: 'trace', trace, origin: 'live' });
const click = async (p, el) => {
    for (const t of ['pointerdown', 'pointerup']) el.dispatchEvent(new p.w.MouseEvent(t, { bubbles: true, button: 0 }));
    await tick();
};

test('follow NG: an NG after OK runs jumps to the failing site (select, iteration, details, editor reveal)', async () => {
    const p = boot();
    await p.send(init(SC.sampleOk()));
    await tick(150);
    assert.equal(p.sm.S.sel, null, 'an OK run selects nothing');
    assert.deepEqual({ ...p.sm.S.focus }, { slot: 0, 'slot/part': 0 });
    assert.equal(p.w.document.querySelector('#btnFollow').getAttribute('aria-pressed'), 'true', 'on by default');
    await p.send(live(okTrace(2001)));
    await tick(150);
    assert.equal(p.sm.S.sel, null, 'OK runs never move the view');
    const reveals = p.of('reveal').length;
    await p.send(live(ngTrace(2002)));
    await tick(150);
    assert.equal(p.sm.S.sel, NG_NODE);
    assert.deepEqual({ ...p.sm.S.focus }, { slot: 1, 'slot/part': 1 }, 'the failing iteration');
    assert.equal(p.of('select').at(-1).tpl, NG_NODE, 'host told (CodeLens / decorations follow)');
    assert.deepEqual(p.of('focus').at(-1).focus, { slot: 1, 'slot/part': 1 });
    const rv = p.of('reveal');
    assert.equal(rv.length, reveals + 1, 'the editor follows');
    assert.deepEqual([rv.at(-1).line, rv.at(-1).preserveFocus], [33, true]);
    assert.ok(p.w.document.querySelector(`.node[data-tpl="${NG_NODE}"]`).classList.contains('sel'));
    const det = p.w.document.querySelector('#details').textContent;
    assert.match(det, /寬度/); assert.match(det, /✗ NG/);
    assert.equal(p.sm.S.followed, 1);
    // the same failing site again: no second editor reveal
    await p.send(live(ngTrace(2003)));
    await tick(150);
    assert.equal(p.of('reveal').length, reveals + 1);
    // an OK run after it keeps the view where it is
    await p.send(live(okTrace(2004)));
    await tick(150);
    assert.equal(p.sm.S.sel, NG_NODE);
});

test('follow NG: a manual click pauses it (indicator), then it resumes', async () => {
    const p = boot();
    await p.send(init(SC.sampleOk()));
    await tick(150);
    await click(p, p.w.document.querySelector('.node[data-tpl="取像"]'));
    assert.equal(p.sm.S.sel, '取像');
    const pill = p.w.document.querySelector('#followPaused');
    assert.ok(pill, 'paused indicator shown');
    assert.match(pill.textContent, /已暫停跟隨/);
    assert.ok(p.sm.S.followPausedUntil - Date.now() > p.sm.FOLLOW_PAUSE_MS - 500, '~5 s');
    await p.send(live(ngTrace(2002)));
    await tick(150);
    assert.equal(p.sm.S.sel, '取像', 'not yanked while reading');
    assert.equal(p.sm.S.followed, 0);
    // the pause runs out (simulated) → the next NG follows, the pill is gone
    p.sm.S.followPausedUntil = 0;
    await p.send(live(ngTrace(2003)));
    await tick(150);
    assert.equal(p.sm.S.sel, NG_NODE);
    assert.equal(p.w.document.querySelector('#followPaused'), null);
    // the editor cursor (host `activity`) and a CodeLens click pause it too
    await p.send({ type: 'activity', from: 'cursor' });
    assert.ok(p.w.document.querySelector('#followPaused'));
    p.sm.S.followPausedUntil = 0;
    await p.send({ type: 'select', tpl: '回報', reveal: true, from: 'codelens' });
    assert.ok(p.sm.S.followPausedUntil > Date.now());
    // a key in the panel pauses it
    p.sm.S.followPausedUntil = 0;
    await p.key('+');
    assert.ok(p.sm.S.followPausedUntil > Date.now());
});

test('follow NG: replay mode never jumps (the NG is held)', async () => {
    const p = boot();
    await p.send(init(SC.sampleOk()));
    await tick(150);
    await p.key('ArrowRight');
    assert.equal(p.sm.S.cur, 0);
    p.sm.S.followPausedUntil = 0;          // isolate replay from the key's pause
    const sel = p.sm.S.sel;
    await p.send(live(ngTrace(2002)));
    await tick(150);
    assert.equal(p.sm.S.held.run, 2002);
    assert.equal(p.sm.S.sel, sel);
    assert.equal(p.sm.S.cur, 0);
    assert.equal(p.sm.S.followed, 0);
});

test('follow NG: OFF keeps today\'s behaviour; toggle posts the setting; `followNg` from the host', async () => {
    const p = boot();
    await p.send(init(SC.sampleOk(), { followNg: false, lang: 'en' }));
    await tick(150);
    const btn = () => p.w.document.querySelector('#btnFollow');
    assert.equal(btn().getAttribute('aria-pressed'), 'false');
    assert.equal(btn().textContent, 'Follow NG');
    await p.send(live(ngTrace(2002)));
    await tick(150);
    assert.equal(p.sm.S.sel, null, 'OFF: focus kept (spec §5.3)');
    assert.deepEqual({ ...p.sm.S.focus }, { slot: 0, 'slot/part': 0 });
    // the toggle: on → posts the setting and jumps to the NG on screen
    btn().click();
    await tick(150);
    assert.deepEqual(p.of('followNg').at(-1), { type: 'followNg', on: true });
    assert.equal(p.sm.S.sel, NG_NODE);
    assert.equal(btn().getAttribute('aria-pressed'), 'true');
    // the setting changed elsewhere → host `followNg`
    await p.send({ type: 'followNg', on: false });
    assert.equal(p.sm.S.followNg, false);
    assert.equal(btn().getAttribute('aria-pressed'), 'false');
    assert.equal(p.of('followNg').length, 1, 'no echo back to the host');
});
