// step_map_live.cjs — the step map feature end to end against a REAL backend
// (launcher: runStepMapLive.mjs). Project test/fixtures/step_map_live (the
// template sample as a real script, `mode` param: 0 OK · 1 NG · 2 amber ·
// 3 crash) and step_map_nomarker (no XI_STEP: the D9 instance overview).
//
// Asserts the integration seams no single work package could test:
//   - a live viewer gets a FULL trace although the script's .level is summary;
//   - NG / amber (warn: check_failed_but_ok) / crash (publish_diag) traces reach
//     the host and the panel;
//   - the panel's `subscribe` reaches expose and step images come back as `show`;
//   - stale = host.stale (an unsaved edit after the compile);
//   - the D9 overview for a script with no markers.
// Screenshots (whole VS Code window: panel + CodeLens + gutter):
//   docs/screenshots/step_map/live_<state>_<theme>.png  (STEP_MAP_SHOTS_DIR overrides)
// Language (D14): STEP_MAP_LANG (zh-TW | en, from the launcher) sets
// `xinsp2.stepMap.language`; panel + CodeLens texts are asserted in it and the
// suite flips to the other language once (live switch). Dark + light shots are
// also saved as i18n_<state>_<lang>_<theme>.png; the zh-TW run keeps the
// live_* set (all three themes), the en run shoots dark + light only.

const vscode = require('vscode');
const path   = require('path');
const fs     = require('fs');
const os     = require('os');
const assert = require('assert');
const { execSync } = require('child_process');
const L = require('./step_map_lang.cjs');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const REPO = path.resolve(__dirname, '..', '..', '..');
const OUT  = process.env.STEP_MAP_SHOTS_DIR || path.join(REPO, 'docs', 'screenshots', 'step_map');
const ISO  = process.env.STEP_MAP_LIVE_DIR;
const SHOOT = process.env.STEP_MAP_NO_SHOTS !== '1';

// ---- window size + capture (PrintWindow on the dev-host window only) ----------
function ps(script) {
    const f = path.join(os.tmpdir(), `xinsp2_sml_${process.pid}.ps1`);
    fs.writeFileSync(f, script);
    return execSync(`powershell -NoProfile -ExecutionPolicy Bypass -File "${f}"`, { encoding: 'utf8', timeout: 20000 }).trim();
}
const WIN = `
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public class W {
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool p);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Ri, B; }
}
"@
$cur = ${process.pid}; $hwnd = [IntPtr]::Zero
while ($true) {
  $p = Get-CimInstance Win32_Process -Filter "ProcessId=$cur" -ErrorAction SilentlyContinue
  if (-not $p) { break }
  $par = Get-Process -Id $p.ParentProcessId -ErrorAction SilentlyContinue
  if (-not $par) { break }
  if ($par.ProcessName -eq 'Code' -and $par.MainWindowHandle -ne [IntPtr]::Zero) { $hwnd = $par.MainWindowHandle; break }
  $cur = $p.ParentProcessId
}
if ($hwnd -eq [IntPtr]::Zero) { Write-Host 'NOWIN'; exit }
`;
function resize(w, h) {
    ps(WIN + `[void][W]::ShowWindow($hwnd, 9); [void][W]::MoveWindow($hwnd, 20, 20, ${w}, ${h}, $true); Write-Host OK`);
}
const shotsTaken = [];
/** live_<state>_<theme> → (zh-TW) itself + i18n_<state>_zh-TW_<theme>; (en) i18n_<state>_en_<theme> only. */
async function shot(name) {
    if (!SHOOT) return;
    const m = /^live_(.+)_(dark|light|hc)$/.exec(name);
    const i18n = m && m[2] !== 'hc' ? `i18n_${m[1]}_${L.LANG}_${m[2]}` : null;
    if (L.LANG === 'en') { if (i18n) await shotAs(i18n); return; }
    await shotAs(name);
    if (i18n && fs.existsSync(path.join(OUT, name + '.png'))) fs.copyFileSync(path.join(OUT, name + '.png'), path.join(OUT, i18n + '.png'));
}
async function shotAs(name) {
    await vscode.commands.executeCommand('notifications.clearAll');
    await sleep(700);
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, name + '.png');
    const f = file.replace(/\\/g, '\\\\');
    try { fs.unlinkSync(file); } catch { /* none yet */ }
    let r = '';
    for (let attempt = 0; attempt < 4 && !fs.existsSync(file); attempt++) {
        if (attempt) await sleep(800);
        try {
            r = ps(WIN + `
[void][W]::SetForegroundWindow($hwnd); Start-Sleep -Milliseconds 250
$r = New-Object W+R; [void][W]::GetWindowRect($hwnd, [ref]$r)
$w = $r.Ri - $r.L; $h = $r.B - $r.T
if ($w -le 0 -or $h -le 0) { Write-Host 'ZERO'; exit }
$bmp = New-Object System.Drawing.Bitmap($w, $h); $g = [System.Drawing.Graphics]::FromImage($bmp)
$dc = $g.GetHdc(); [void][W]::PrintWindow($hwnd, $dc, 2); $g.ReleaseHdc($dc)
$bmp.Save("${f}"); $g.Dispose(); $bmp.Dispose(); Write-Host OK`);
        } catch (e) { r = String(e.message).split('\n')[0]; }
    }
    if (!fs.existsSync(file)) r = 'FAILED ' + r;
    else shotsTaken.push(file);
    console.log(`  shot ${name}: ${r}`);
}

async function waitFor(pred, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await pred()) return; await sleep(120); }
    throw new Error('timed out waiting for ' + what);
}

async function run() {
    console.log('\n=== STEP MAP LIVE E2E (real backend) ===\n');
    assert.ok(ISO && fs.existsSync(ISO), 'STEP_MAP_LIVE_DIR');
    const LIVE = path.join(ISO, 'step_map_live'), NOMARK = path.join(ISO, 'step_map_nomarker');
    const SCRIPT = path.join(LIVE, 'inspect.cpp');

    const ext = vscode.extensions.all.find(e => e.id.includes('xinsp2') || e.id.includes('xception'));
    if (!ext.isActive) await ext.activate();
    const api = ext.exports && ext.exports.__test__;
    assert.ok(await api.waitConnected(30000), 'backend must connect');
    const host = api.stepMapHost();
    const hook = (m) => vscode.commands.executeCommand('xinsp2.stepMap.__test', m);
    const toPanel = (fn, ...args) => hook({ type: '__toPanel', msg: { type: '__test', fn, args } });
    const setTheme = (t) => vscode.workspace.getConfiguration('workbench').update('colorTheme', t, vscode.ConfigurationTarget.Global);
    const shows = [];
    host.onDidShow((s) => shows.push(s));

    await setTheme('Default Dark Modern');
    if (SHOOT) resize(1720, 1040);
    await vscode.commands.executeCommand('workbench.action.closeSidebar');
    await vscode.commands.executeCommand('workbench.action.closePanel');
    await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');

    // ---- open + compile the live project ---------------------------------------
    const opened = await vscode.commands.executeCommand('xinsp2.openProject', LIVE);
    assert.ok(opened === undefined || opened.ok !== false, 'open_project');
    const doc = await vscode.workspace.openTextDocument(SCRIPT);
    const ed = await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.One });
    await vscode.commands.executeCommand('xinsp2.compile');
    await waitFor(() => host.scan && host.scan.steps.length === 8, 20000, 'scan of the live script (8 steps)');
    console.log('  ✓ project open + compiled; scan:', host.scan.steps.map(s => s.tpl).join(', '));

    // D14: the suite's language (the setting; the host applies it at once)
    await L.setLang(L.LANG, host);
    const T = await L.translator(L.LANG);
    await vscode.commands.executeCommand('xinsp2.openStepMap');
    await waitFor(async () => { const s = await hook(); return s.open && s.ready && s.out.includes('init'); }, 15000, 'panel ready → init');
    await waitFor(() => host.conn === 'live', 10000, 'xi.steps subscribed (conn live)');
    await waitFor(async () => (await hook()).panelLang === L.LANG, 5000, 'webview rendered in ' + L.LANG);
    { const s = await hook();
      assert.strictEqual(s.probe.route, T('bar.route'));
      assert.strictEqual(s.title, T('panel.title'));
      assert.ok(vscode.window.tabGroups.all.flatMap(g => g.tabs).some(t => t.label === T('panel.title')), 'tab title in ' + L.LANG); }
    console.log(`  ✓ panel open, conn live, UI in ${L.LANG} (${T('bar.route')} / ${T('panel.title')})`);
    const lensTitles = async () => {
        await sleep(300);
        const ls = await vscode.commands.executeCommand('vscode.executeCodeLensProvider', doc.uri);
        return (ls || []).filter(l => l.command).map(l => l.command.title);
    };

    const runMode = async (mode, { twice = true } = {}) => {
        await api.sendCmd('set_param', { name: 'mode', value: mode });
        let last = -1;
        for (let i = 0; i < (twice ? 2 : 1); i++) {
            const before = host.trace ? host.trace.wire.run_uid : '';
            const r = await api.sendCmd('run', {});
            last = r && r.data && r.data.run_id;
            await waitFor(() => host.trace && host.trace.wire.run_uid !== before, 10000, `trace of mode ${mode} run ${i + 1}`);
            await sleep(450);           // panel coalesces at 10 Hz; images follow the trace
        }
        return { run: last, wire: host.trace.wire, decoded: host.trace.decoded };
    };
    const top = (line) => ed.revealRange(new vscode.Range(line - 1, 0, line - 1, 0), vscode.TextEditorRevealType.AtTop);

    // ---- assertions on real runs ------------------------------------------------
    let r = await runMode(0);
    assert.strictEqual(r.wire.level, 'full', 'a live viewer gets full although .level = summary');
    assert.strictEqual(r.wire.verdict.code, 1);
    assert.strictEqual(r.wire.steps.length, 21, 'full OK trace: every execution');
    console.log('  ✓ OK run: level full for the live viewer,', r.wire.steps.length, 'step entries');

    r = await runMode(1);
    assert.strictEqual(r.wire.verdict.code, -2);
    assert.match(r.wire.verdict.msg, /slot\[1\]\/part\[1\]\/判定零件:寬度 6\.31/);
    await waitFor(async () => (await hook()).subscribe.length > 0, 5000, 'panel subscribe');
    await runMode(1);
    await waitFor(() => shows.length > 0, 8000, 'a step image through expose → host');
    await waitFor(async () => (await hook()).shows > 0, 5000, 'show posted to the panel');
    const st = await hook();
    console.log('  ✓ NG run:', r.wire.verdict.msg, '| subscribe', st.subscribe.join(' '), '| images', shows.length,
        shows.slice(-2).map(s => `${s.path}:${s.key} ${s.w}x${s.h} site ${s.site}`).join(', '));
    assert.ok(shows.every(s => s.runUid && s.site), 'images carry run_uid + site');

    { // CodeLens in the suite's language (the NG run: a failing check and a step not run)
      const titles = (await lensTitles()).join(' | ');
      // (the focus stays where the OK run left it, spec §5.3: the NG shows in the scope lens)
      for (const w of [T('lens.ran'), T('lens.notrun'), T('lens.ngCount', { n: 1 })])
          assert.ok(titles.includes(w), `"${w}" in the ${L.LANG} lenses: ${titles}`);
      console.log('  ✓ CodeLens in', L.LANG + ':', titles.split(' | ').slice(0, 3).join(' | ')); }

    r = await runMode(2);
    assert.strictEqual(r.wire.verdict.code, 1);
    assert.strictEqual(r.wire.verdict.warn, 'check_failed_but_ok', 'amber: script OK + failing check');
    console.log('  ✓ amber run: verdict.warn =', r.wire.verdict.warn);

    await api.sendCmd('set_param', { name: 'mode', value: 3 });
    { const before = host.trace.wire.run_uid; await api.sendCmd('run', {}).catch(() => undefined);
      await waitFor(() => host.trace && host.trace.wire.run_uid !== before, 10000, 'crash trace via publish_diag'); }
    assert.strictEqual(host.trace.wire.crashed, 1);
    assert.strictEqual(host.trace.wire.verdict, null);
    console.log('  ✓ crash run: crashed:1 via publish_diag, verdict null');

    // ---- follow NG (spec §5.3): OK runs, then an NG → the selection moves -----------
    // follow_<before|after|paused>_<lang>_<theme>.png: zh-TW in dark, en in light.
    {
        const NG = 'slot/part/判定零件';
        const fTheme = L.LANG === 'en' ? ['light', 'Default Light Modern'] : ['dark', 'Default Dark Modern'];
        await setTheme(fTheme[1]);
        await sleep(1200);
        const fshot = (state) => shotAs(`follow_${state}_${L.LANG}_${fTheme[0]}`);
        const sel = () => host.view.sel;
        const focusOf = () => JSON.stringify(host.view.focus);
        assert.strictEqual((await hook()).followNg, true, 'xinsp2.stepMap.followNg defaults to on');
        await toPanel('exitReplay');
        // park the editor cursor outside every step (an API selection: no pause)
        ed.selection = new vscode.Selection(0, 0, 0, 0);
        await runMode(0);
        await toPanel('setFocus', 'slot', 0);
        await toPanel('select', '取像', { reveal: false });
        await toPanel('scrollNodeIntoView', '取像');
        await runMode(0);
        await waitFor(() => sel() === '取像', 3000, 'OK runs keep the selection');
        assert.notStrictEqual(sel(), NG);
        top(8);
        await fshot('before');
        await runMode(1, { twice: false });
        await waitFor(() => sel() === NG && focusOf() === JSON.stringify({ slot: 1, 'slot/part': 1 }), 4000,
            'follow NG: selection + focus jump to slot[1]/part[1]/判定零件');
        console.log('  ✓ follow NG: OK, OK, NG → selected', sel(), 'focus', focusOf());
        await sleep(600);
        await fshot('after');
        // a hand on the editor cursor pauses it: back on 取像, move the cursor, NG again → stays
        await toPanel('select', '取像', { reveal: false });
        await toPanel('setFocus', 'slot', 0);
        await waitFor(() => sel() === '取像', 3000, 'reselect 取像');
        await vscode.window.showTextDocument(doc, { viewColumn: ed.viewColumn, preserveFocus: false });
        await vscode.commands.executeCommand('cursorDown');
        await sleep(250);
        await runMode(1, { twice: false });
        await sleep(300);
        assert.strictEqual(sel(), '取像', 'paused after a cursor move: not yanked to the NG');
        console.log('  ✓ follow NG paused after an editor cursor move');
        await toPanel('pauseFollow');          // keep the indicator up for the shot
        await toPanel('scrollNodeIntoView', '取像');
        await fshot('paused');
        // the pause runs out → the next NG follows again
        await sleep(5300);
        await runMode(1, { twice: false });
        await waitFor(() => sel() === NG, 4000, 'follow NG resumes after the pause');
        console.log('  ✓ follow NG resumes after', '5 s');
        if (SHOOT) for (const st of ['before', 'after', 'paused']) {
            const f = path.join(OUT, `follow_${st}_${L.LANG}_${fTheme[0]}.png`);
            if (process.env.STEP_MAP_FOLLOW_COPY && fs.existsSync(f)) {
                fs.mkdirSync(process.env.STEP_MAP_FOLLOW_COPY, { recursive: true });
                fs.copyFileSync(f, path.join(process.env.STEP_MAP_FOLLOW_COPY, path.basename(f)));
            }
        }
        await setTheme('Default Dark Modern');
        await sleep(800);
    }

    // ---- the visual states --------------------------------------------------------
    const replayPos = (d) => {
        const seq = [...d.steps].sort((a, b) => a.t0 - b.t0);
        return Math.max(0, seq.findIndex(e => e.path === 'slot[1]/part[0]/量測'));
    };
    // A new live trace keeps the current focus (spec §5.3), so after an OK run
    // the map stays on slot[0]: focus the failing iteration the way a user
    // clicks its chips, then run again so its images are subscribed + shown.
    const focusFail = async () => {
        await toPanel('setFocus', 'slot', 1);
        await toPanel('setFocus', 'slot/part', 1);
        await toPanel('select', 'slot/part/判定零件', { reveal: false });
        await sleep(300);
        await toPanel('scrollNodeIntoView', 'slot/part/判定零件');
    };
    const states = [
        ['ok',     async () => { await toPanel('exitReplay'); await runMode(0); top(33); }],
        ['ng',     async () => { await runMode(1, { twice: false }); await focusFail(); await runMode(1, { twice: false }); top(33); }],
        ['replay', async () => { await runMode(1); await toPanel('goto', replayPos(host.trace.decoded)); await sleep(400); top(50); }],
        ['amber',  async () => { await toPanel('exitReplay'); await runMode(2, { twice: false }); await focusFail(); await runMode(2, { twice: false }); top(50); }],
        ['crash',  async () => {
            await api.sendCmd('set_param', { name: 'mode', value: 3 });
            const before = host.trace.wire.run_uid;
            await api.sendCmd('run', {}).catch(() => undefined);
            await waitFor(() => host.trace && host.trace.wire.run_uid !== before, 10000, 'crash trace');
            await sleep(450); top(50);
        }],
        ['stale',  async () => {
            await runMode(1, { twice: false }); await focusFail();
            await ed.edit(b => b.insert(new vscode.Position(36, 0), '    // edited after the compile\n'));
            await waitFor(async () => host.stale && (await hook()).stale, 4000, 'host.stale after an unsaved edit');
            await sleep(500); top(36);
        }],
    ];
    const THEMES = [['dark', 'Default Dark Modern'], ['light', 'Default Light Modern'], ['hc', 'Default High Contrast']]
        .filter(([tn]) => L.LANG !== 'en' || tn !== 'hc');
    await toPanel('applyZoom', 0.8);          // the 75 % floor of the first fit, as a user would zoom out
    for (const [tn, theme] of THEMES) {
        await setTheme(theme);
        await sleep(1500);
        for (const [name, fn] of states) {
            await fn();
            if (['ng', 'amber', 'stale'].includes(name)) await toPanel('scrollNodeIntoView', 'slot/part/判定零件');
            await sleep(500);
            await shot(`live_${name}_${tn}`);
            if (name === 'stale') {
                await vscode.commands.executeCommand('undo');
                await waitFor(() => !doc.isDirty, 3000, 'undo the stale edit');
                await waitFor(() => !host.stale, 3000, 'not stale after undo');
            }
        }
    }
    console.log('  ✓ stale follows host.stale (unsaved edit → stale, undo → fresh)');

    // ---- D14: switch the language live, then back ---------------------------------
    {
        const O = await L.translator(L.other(L.LANG));
        await runMode(1, { twice: false });
        const before = (await lensTitles()).join(' | ');
        await L.setLang(L.other(L.LANG), host);
        await waitFor(async () => (await hook()).panelLang === L.other(L.LANG), 5000, 'panel re-rendered in the other language');
        const s = await hook();
        assert.strictEqual(s.probe.route, O('bar.route'));
        assert.strictEqual(s.probe.verdict, O('verdict.ng', { code: -2 }));
        assert.strictEqual(s.title, O('panel.title'));
        await waitFor(async () => { const x = (await lensTitles()).join(' | '); return x.includes(O('lens.ran')) && x.includes(O('lens.ngCount', { n: 1 })); },
            4000, 'CodeLens in the other language');
        const after = (await lensTitles()).join(' | ');
        assert.notStrictEqual(after, before);
        console.log(`  ✓ live switch ${L.LANG} → ${L.other(L.LANG)}: panel (${s.probe.route}), tab (${s.title}), CodeLens re-rendered`);
        await L.setLang(L.LANG, host);
        await waitFor(async () => (await hook()).panelLang === L.LANG, 5000, 'panel back in the suite language');
    }

    // ---- D9: a script with no markers -------------------------------------------
    await setTheme('Default Dark Modern');
    await vscode.commands.executeCommand('xinsp2.openProject', NOMARK);
    const ndoc = await vscode.workspace.openTextDocument(path.join(NOMARK, 'inspect.cpp'));
    await vscode.window.showTextDocument(ndoc, { viewColumn: vscode.ViewColumn.One });
    await waitFor(() => host.scan && host.scan.file === 'inspect.cpp' && host.scan.steps.length === 0 && host.scan.uses.length > 0, 15000, 'no-marker scan');
    console.log('  ✓ D9: no markers; uses', host.scan.uses.map(u => u.instance).join(', '));
    for (const [tn, theme] of THEMES) {
        await setTheme(theme);
        await sleep(1500);
        await shot(`live_overview_${tn}`);
    }
    // the overview node → openInstance → the instance's webUI
    const before = vscode.window.tabGroups.all.flatMap(g => g.tabs).length;
    await hook({ type: 'openInstance', instance: 'rec' });
    await sleep(1500);
    console.log('  ✓ openInstance(rec): tabs', before, '→', vscode.window.tabGroups.all.flatMap(g => g.tabs).length);

    await setTheme('Default Dark Modern');
    for (const d of vscode.workspace.textDocuments) if (d.isDirty) await d.save();
    console.log(`\n  ALL STEP MAP LIVE CHECKS PASSED (${shotsTaken.length} screenshots in ${OUT})\n`);
}

module.exports = { run };
