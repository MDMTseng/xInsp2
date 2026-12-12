// step_map_panel.cjs — E2E for the step map panel (P2b) inside a real VS Code.
//
// Proves, against qa/qa_steps:
//   1. xinsp2.openStepMap opens the "Step Map" webview tab; the webview posts
//      `ready` and the host answers with `init` (contract §4).
//   2. `reveal` opens inspect.cpp beside the panel and scrolls the range into
//      view WITHOUT taking focus (preserveFocus).
//   3. `saveLayout` writes inspect.layout.json canonically (sorted keys,
//      integers, raw UTF-8, trailing newline); the host ignores its own write,
//      and an EXTERNAL change (a hand edit / git checkout) reaches the panel as
//      `layout`.
//   4. `focus` / `select` / `playhead` from the panel land in host.view (what
//      CodeLens and decorations read, D8); closing the panel clears the playhead.
//   5. D14 language: STEP_MAP_LANG (from the launcher) → `xinsp2.stepMap.language`;
//      the tab title and the webview's rendered labels (its `lang` answer) are in
//      that language, and a setting change re-renders the open panel live.
//   Screenshots: screenshot/step_map_panel_*_<lang>.png (dark, light, high contrast).
// The webview itself cannot be driven from the extension host, so the panel's
// messages are injected through the hidden `xinsp2.stepMap.__test` command; the
// webview side of the protocol is tested in test/step_map_panel.test.mjs.

const vscode = require('vscode');
const path   = require('path');
const fs     = require('fs');
const assert = require('assert');
const { sleep, makeShooter, clearOldShots } = require('./journey_helpers.cjs');
const L = require('./step_map_lang.cjs');

const REPO    = path.resolve(__dirname, '..', '..', '..');
const PROJECT = path.join(REPO, 'qa', 'qa_steps');
const SCRIPT  = path.join(PROJECT, 'inspect.cpp');
const LAYOUT  = path.join(PROJECT, 'inspect.layout.json');
const screenshotDir = path.join(REPO, 'screenshot');
const shoot = makeShooter(screenshotDir, 'step_map_panel');

async function waitFor(pred, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await pred()) return; await sleep(150); }
    throw new Error('timed out waiting for ' + what);
}
const hook = (m) => vscode.commands.executeCommand('xinsp2.stepMap.__test', m);
const TITLES = ['Step Map', '步驟地圖'];      // panel.title in en / zh-TW
const tab = () => vscode.window.tabGroups.all.flatMap((g) => g.tabs).find((t) => TITLES.includes(t.label));

async function run() {
    console.log('\n=== STEP MAP PANEL E2E (P2b) ===\n');
    const ext = vscode.extensions.all.find((e) => e.id.includes('xinsp2') || e.id.includes('xception'));
    if (!ext.isActive) await ext.activate();
    const api = ext.exports && ext.exports.__test__;
    assert.ok(await api.waitConnected(30000), 'backend must connect');
    if (L.LANG === 'zh-TW') clearOldShots(screenshotDir, 'step_map_panel');
    const host = api.stepMapHost();
    await L.setLang(L.LANG, host);
    const T = await L.translator(L.LANG), O = await L.translator(L.other(L.LANG));
    try { fs.unlinkSync(LAYOUT); } catch { /* none */ }
    const setTheme = (t) => vscode.workspace.getConfiguration('workbench').update('colorTheme', t, vscode.ConfigurationTarget.Global);
    await setTheme('Default Dark Modern');
    await vscode.commands.executeCommand('workbench.action.closeSidebar');
    const opened = await vscode.commands.executeCommand('xinsp2.openProject', PROJECT);
    assert.ok(opened && opened.ok !== false, 'open_project');
    await vscode.window.showTextDocument(await vscode.workspace.openTextDocument(SCRIPT), { viewColumn: vscode.ViewColumn.One });

    // 1) open + handshake
    await vscode.commands.executeCommand('xinsp2.openStepMap');
    await waitFor(() => !!tab(), 10000, 'Step Map tab');
    await waitFor(async () => { const s = await hook(); return s.open && s.ready && s.in.includes('ready') && s.out.includes('init'); }, 15000, 'ready → init');
    let st = await hook();
    assert.ok(st.layoutFile && st.layoutFile.toLowerCase() === SCRIPT.toLowerCase(), 'layout bound to the script: ' + st.layoutFile);
    console.log('  ✓ panel open; ready → init; layout bound to', path.basename(st.layoutFile));
    // 1b) D14: rendered in the setting's language
    await waitFor(async () => (await hook()).panelLang === L.LANG, 5000, 'webview answered lang ' + L.LANG);
    st = await hook();
    assert.strictEqual(tab().label, T('panel.title'), 'tab title');
    assert.strictEqual(st.probe.route, T('bar.route'));
    assert.strictEqual(st.probe.exit, T('shell.exit'));
    assert.strictEqual(st.probe.title, T('panel.title'));
    console.log(`  ✓ ${L.LANG}: tab "${tab().label}", toolbar "${st.probe.route}", replay "${st.probe.exit}"`);
    // the command is idempotent: a second call reveals the same panel
    await vscode.commands.executeCommand('xinsp2.openStepMap');
    await sleep(300);
    assert.strictEqual(vscode.window.tabGroups.all.flatMap((g) => g.tabs).filter((t) => TITLES.includes(t.label)).length, 1, 'one panel');

    // 2) reveal without stealing focus
    await hook({ type: 'reveal', file: 'inspect.cpp', line: 55, endLine: 59, preserveFocus: true });
    await sleep(500);
    const ed = vscode.window.visibleTextEditors.find((e) => e.document.uri.fsPath.toLowerCase() === SCRIPT.toLowerCase());
    assert.ok(ed, 'inspect.cpp visible');
    assert.ok(ed.visibleRanges.some((r) => r.start.line <= 54 && r.end.line >= 54), 'range scrolled into view: ' + JSON.stringify(ed.visibleRanges));
    assert.ok(tab().isActive, 'the panel keeps focus (preserveFocus)');
    console.log('  ✓ reveal → host.requestReveal → editor: inspect.cpp:55 in view, panel kept focus');

    // 3) layout sidecar
    const before = (await hook()).out.filter((t) => t === 'layout').length;
    await hook({ type: 'saveLayout', file: 'inspect.cpp', text: JSON.stringify({ v: 1, notes: [], nodes: { 'slot/判定': { y: 20.4, x: 10.6 }, acquire: { x: 1, y: 2 } } }) });
    const text = fs.readFileSync(LAYOUT, 'utf8');
    assert.strictEqual(text, '{\n  "nodes": {\n    "acquire": {\n      "x": 1,\n      "y": 2\n    },\n    "slot/判定": {\n      "x": 11,\n      "y": 20\n    }\n  },\n  "notes": [],\n  "v": 1\n}\n');
    await sleep(1200);
    assert.strictEqual((await hook()).out.filter((t) => t === 'layout').length, before, 'own write ignored');
    fs.writeFileSync(LAYOUT, text.replace('"x": 1,', '"x": 99,'));
    await waitFor(async () => (await hook()).out.filter((t) => t === 'layout').length === before + 1, 8000, 'external change → layout');
    console.log('  ✓ layout: canonical write, own write ignored, external change forwarded');

    // 4) view state → host
    await hook({ type: 'focus', focus: { slot: 1 } });
    await hook({ type: 'select', tpl: 'measure' });
    await hook({ type: 'playhead', playhead: { pos: 3, path: 'measure', tpl: 'measure', siteKey: 'inspect.cpp:60' } });
    let view = api.stepMapState().view;
    assert.deepStrictEqual(view.focus, { slot: 1 });
    assert.strictEqual(view.sel, 'measure');
    assert.strictEqual(view.playhead.siteKey, 'inspect.cpp:60');
    console.log('  ✓ focus / select / playhead → host.view');

    for (const [theme, label] of [['Default Dark Modern', 'dark'], ['Default Light Modern', 'light'], ['Default High Contrast', 'hc']]) {
        await setTheme(theme);
        await sleep(1200);
        await vscode.commands.executeCommand('notifications.clearAll');
        shoot(`${label}_${L.LANG}`);
    }
    await setTheme('Default Dark Modern');

    // 5) D14: the setting switches the open panel live, and back
    await L.setLang(L.other(L.LANG), host);
    await waitFor(async () => (await hook()).panelLang === L.other(L.LANG), 5000, 'webview re-rendered in the other language');
    st = await hook();
    assert.strictEqual(st.probe.route, O('bar.route'));
    assert.strictEqual(st.probe.exit, O('shell.exit'));
    assert.strictEqual(tab().label, O('panel.title'), 'tab title follows');
    console.log(`  ✓ live switch → ${L.other(L.LANG)}: tab "${tab().label}", toolbar "${st.probe.route}"`);
    await L.setLang(L.LANG, host);
    await waitFor(async () => (await hook()).panelLang === L.LANG, 5000, 'back to ' + L.LANG);
    assert.strictEqual(tab().label, T('panel.title'));

    // close → playhead cleared, hook reports closed
    await vscode.window.tabGroups.close(tab());
    await waitFor(async () => !(await hook()).open, 5000, 'panel closed');
    view = api.stepMapState().view;
    assert.strictEqual(view.playhead, null, 'closing the panel leaves replay');
    console.log('  ✓ close: playhead cleared');
    try { fs.unlinkSync(LAYOUT); } catch { /* gone */ }
    console.log('\n=== STEP MAP PANEL E2E PASSED ===');
}

module.exports = { run };
