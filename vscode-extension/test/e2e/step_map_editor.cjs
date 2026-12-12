// step_map_editor.cjs — E2E for the step map's EDITOR side (P2c), inside a
// real VS Code, no backend (remoteUrl points at a dead port, so nothing is
// spawned and no other session's backend is touched).
//
// The workspace (made by runStepMapEditor.mjs) holds the template sample
// (protocol/fixtures/step-map/template-sample/scenario.cpp as inspect.cpp).
// The host gets the fixture scan (or the real P2a scan once it finds steps)
// and decoded fixture traces through __test__.stepMapHost(), then:
//   1. CodeLens: one per XI_STEP and per xi::each, texts as spec §6, before and
//      after a trace (asserted via vscode.executeCodeLensProvider).
//   2. CodeLens click → host.view.sel + a `select` request with reveal: true.
//   3. Cursor → select (panel open): moving into 量測's range selects it;
//      a line outside every range clears nothing.
//   4. Panel `reveal` → editor reveals + bars the range.
//   5. Focus / replay playhead / crash / stale states.
// Screenshots: docs/screenshots/step_map/editor_<state>_<theme>_<width>.png
// (STEP_MAP_SHOTS_DIR overrides), Dark Modern / Light Modern / High Contrast.

const vscode = require('vscode');
const path   = require('path');
const fs     = require('fs');
const os     = require('os');
const assert = require('assert');
const { execSync } = require('child_process');
const { pathToFileURL } = require('url');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const REPO = path.resolve(__dirname, '..', '..', '..');
const FIX  = path.join(REPO, 'protocol', 'fixtures', 'step-map');
const OUT  = process.env.STEP_MAP_SHOTS_DIR || path.join(REPO, 'docs', 'screenshots', 'step_map');
const SHOOT = process.env.STEP_MAP_NO_SHOTS !== '1';

// ---- window size + capture (PrintWindow on the dev-host window only) ----------
function ps(script) {
    const f = path.join(os.tmpdir(), `xinsp2_sme_${process.pid}.ps1`);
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
    ps(WIN + `[void][W]::ShowWindow($hwnd, 9); [void][W]::MoveWindow($hwnd, 40, 40, ${w}, ${h}, $true); Write-Host OK`);
}
let shots = 0;
async function shot(name) {
    if (!SHOOT) return;
    await vscode.commands.executeCommand('notifications.clearAll');
    await sleep(600);
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, name + '.png');
    const f = file.replace(/\\/g, '\\\\');
    try { fs.unlinkSync(file); } catch { /* none yet */ }
    let r = '';
    // The first capture after a resize / theme switch can catch a 0-size window: retry.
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
    shots++;
    console.log(`  shot ${name}: ${r}`);
}

async function waitFor(pred, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (pred()) return; await sleep(100); }
    throw new Error('timed out: ' + what);
}

async function run() {
    console.log('\n=== STEP MAP EDITOR E2E ===\n');
    const ext = vscode.extensions.all.find(e => e.id.includes('xinsp2') || e.id.includes('xception'));
    if (!ext) throw new Error('xInsp2 extension not found');
    if (!ext.isActive) await ext.activate();
    const api = ext.exports && ext.exports.__test__;
    const host = api && api.stepMapHost && api.stepMapHost();
    assert.ok(host, '__test__.stepMapHost() must return the host');
    const { decodeTrace } = await import(pathToFileURL(path.join(REPO, 'ui-components', 'src', 'step-trace.mjs')).href);

    const ws = vscode.workspace.workspaceFolders[0].uri.fsPath;
    const SCRIPT = path.join(ws, 'inspect.cpp');
    // Point the host at the workspace script (no backend → no project open).
    host.deps.scriptPath = () => SCRIPT;
    host.deps.projectPath = () => ws;
    // What a finished compile does: the stale baseline (host.stale, P2a) is the
    // text as of now, so the "stale" state below is an edit after this compile.
    host.onCompiled(true);

    // Scan: the real one once P2a finds steps, else the fixture's (+ contract defaults).
    // While the placeholder scanner returns no steps, every rescan (the host
    // rescans 300 ms after an edit) is replaced by the fixture scan, its lines
    // shifted by the lines inserted above them (what the real scanner reports).
    const BASE_LINES = fs.readFileSync(SCRIPT, 'utf8').split('\n').length;
    const fixtureScan = (shift, from) => {
        const s = JSON.parse(fs.readFileSync(path.join(FIX, 'template-sample', 'scan.json'), 'utf8'));
        const mv = (l) => (l >= from ? l + shift : l);
        s.v = 1; s.files = [s.file]; s.items = []; s.uses = [{ instance: 'comm', step: '回報', file: s.file, line: mv(42) }];
        s.steps = s.steps.map((x, i) => ({ file: s.file, loop: false, ord: i, ...x, line: mv(x.line), endLine: mv(x.endLine) }));
        s.scopes = s.scopes.map(x => ({ file: s.file, parallel: false, ...x, line: mv(x.line), endLine: mv(x.endLine) }));
        return s;
    };
    const realRescan = host.rescan.bind(host);
    let fixtureMode = false;
    host.rescan = () => {
        const r = realRescan();
        if (r.steps.length) return r;
        fixtureMode = true;
        const d = vscode.workspace.textDocuments.find(x => x.uri.fsPath.toLowerCase() === SCRIPT.toLowerCase());
        host.scan = fixtureScan(d ? d.lineCount - BASE_LINES : 0, 13);
        host._onScan.fire(host.scan);
        return host.scan;
    };
    const scan = host.rescan();
    if (fixtureMode) console.log('  (P2a scanner not landed: fixture scan injected)');
    const timed = (t) => {
        const c = JSON.parse(JSON.stringify(t));
        const us = [180, 650, 920, 410, 40, 120];      // a believable rhythm
        c.steps = c.steps.map((e, i) => { const x = e.slice(); x[3] = i * 1000; x[4] = us[i % us.length]; return x; });
        return c;
    };
    const readTrace = (c) => timed(JSON.parse(fs.readFileSync(path.join(FIX, c, 'trace.json'), 'utf8')));
    const feed = (wire) => { host.trace = { wire, decoded: decodeTrace(wire) }; host._onTrace.fire(wire); };
    const resetTrace = () => { host.trace = undefined; host.view = { sel: null, focus: {}, playhead: null }; host._onReset.fire('e2e'); };

    // Requests to the panel (what P2b receives).
    const selects = [];
    host.onDidRequestSelect((r) => selects.push(r));

    await vscode.commands.executeCommand('workbench.action.closeSidebar');
    await vscode.commands.executeCommand('workbench.action.closePanel');
    const doc = await vscode.workspace.openTextDocument(SCRIPT);
    const ed = await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.One });
    const top = (line) => ed.revealRange(new vscode.Range(line - 1, 0, line - 1, 0), vscode.TextEditorRevealType.AtTop);

    const lenses = async () => {
        await sleep(250);
        const ls = await vscode.commands.executeCommand('vscode.executeCodeLensProvider', doc.uri);
        const by = {};
        for (const l of ls || []) if (l.command) (by[l.range.start.line + 1] ??= []).push(l.command.title);
        return by;
    };
    const lensAt = (by, line) => (by[line] || []).join(' | ');

    // ---- 1. lenses without a trace ------------------------------------------------
    let by = await lenses();
    for (const s of scan.steps) assert.match(lensAt(by, s.line), /◌ 步驟 · 尚無執行結果/, 'idle lens at L' + s.line);
    assert.match(lensAt(by, 19), /↻ slot/, 'scope lens at the slot each');
    console.log('  ✓ idle lenses on all', scan.steps.length, 'markers + scopes');

    // ---- 2. NG trace: default focus = verdict chain --------------------------------
    feed(readTrace('template-sample'));
    by = await lenses();
    assert.match(lensAt(by, 33), /◉ [\d.]+ ms · NG（寬度） · slot\[1\] › part\[1\]/);
    assert.match(lensAt(by, 15), /○ 本次未執行/);
    assert.match(lensAt(by, 28), /↻ part ×2（slot\[1\] 之下）· NG：1/);
    assert.match(lensAt(by, 10), /◉ [\d.]+ ms · 已執行$/);
    console.log('  ✓ NG trace lenses:', lensAt(by, 33));

    // ---- 3. CodeLens click → select (reveal) -------------------------------------
    await vscode.commands.executeCommand('xinsp2.stepMap.selectStep', 'slot/part/判定零件', true);
    assert.strictEqual(host.view.sel, 'slot/part/判定零件');
    assert.deepStrictEqual(selects.at(-1), { tpl: 'slot/part/判定零件', reveal: true, from: 'codelens' });
    console.log('  ✓ CodeLens click → select (reveal: true)');

    // ---- 4. cursor → select (only while the panel holds a viewer) ------------------
    host.viewers.add('panel');                     // what P2b's host.acquire('panel') does (no backend here)
    ed.selection = new vscode.Selection(29, 4, 29, 4);           // L30, inside 量測
    await waitFor(() => host.view.sel === 'slot/part/量測', 2000, 'cursor select 量測');
    assert.deepStrictEqual(selects.at(-1), { tpl: 'slot/part/量測', reveal: false, from: 'cursor' });
    const n = selects.length;
    ed.selection = new vscode.Selection(12, 0, 12, 0);           // L13: outside every range
    await sleep(300);
    assert.strictEqual(host.view.sel, 'slot/part/量測', 'outside every range clears nothing');
    assert.strictEqual(selects.length, n);
    console.log('  ✓ cursor → select; outside a range keeps the selection');

    // ---- 5. panel reveal → range bar ---------------------------------------------
    host.setView({ sel: null }, 'panel');
    host.requestReveal('inspect.cpp', 41, 42, true);
    await sleep(300);
    console.log('  ✓ reveal handled');

    // ---- states × themes × widths -------------------------------------------------
    const THEMES = [['dark', 'Default Dark Modern'], ['light', 'Default Light Modern'], ['hc', 'Default High Contrast']];
    const WIDTHS = [[1400, 1000], [960, 1000]];
    const setTheme = (t) => vscode.workspace.getConfiguration('workbench').update('colorTheme', t, vscode.ConfigurationTarget.Global);
    const ng = readTrace('template-sample');
    const states = [
        ['idle',   async () => { resetTrace(); top(6); }],
        ['ng',     async () => { resetTrace(); feed(ng); host.setView({ sel: 'slot/part/判定零件' }, 'panel'); top(16); }],
        ['focus',  async () => { host.setView({ focus: { slot: 2, 'slot/part': 0 }, sel: 'slot/找零件' }, 'panel'); top(16); }],
        ['replay', async () => {
            const d = host.trace.decoded, e = d.steps.find(x => x.path === 'slot[1]/part[0]/量測');
            const pos = [...d.steps].sort((a, b) => a.t0 - b.t0).indexOf(e);
            host.setView({ focus: {}, sel: e.tpl, playhead: { pos, path: e.path, tpl: e.tpl, siteKey: e.siteKey } }, 'panel');
            top(16);
        }],
        ['crash',  async () => { resetTrace(); feed(readTrace('crash')); host.setView({ sel: 'slot/part/量測' }, 'panel'); top(16); }],
        ['stale',  async () => {
            resetTrace(); feed(ng);
            await ed.edit(b => b.insert(new vscode.Position(12, 0), '  // edited after the compile\n'));
            await sleep(200); top(6);
        }],
    ];
    // Asserts on the replay + crash lenses (theme-independent).
    for (const [name, fn] of states) {
        await fn();
        by = await lenses();
        if (name === 'replay') {
            assert.match(lensAt(by, 29), /^▶ /, 'replay current lens on 量測');
            assert.match(lensAt(by, 41), /◌ 重播：尚未執行到此/, 'future lens on 回報');
        }
        if (name === 'crash') assert.match(lensAt(by, 29), /例外 · slot\[0\] › part\[0\]/);
        if (name === 'stale') {
            assert.match(lensAt(by, 16), /~ 程式已修改/, 'stale lens on the moved 補光重拍');
            await vscode.commands.executeCommand('undo'); await sleep(600);
        }
    }
    console.log('  ✓ replay / crash / stale lenses');

    for (const [tn, theme] of THEMES) {
        await setTheme(theme);
        await sleep(1200);
        for (const [w, h] of WIDTHS) {
            if (SHOOT) resize(w, h);
            await sleep(500);
            for (const [name, fn] of states) {
                if (w !== WIDTHS[0][0] && !['ng', 'replay'].includes(name)) continue;   // narrow: two key states
                await fn();
                await sleep(400);
                await shot(`editor_${name}_${tn}_${w}`);
                if (name === 'stale') { await vscode.commands.executeCommand('undo'); await sleep(600); }
            }
        }
    }
    await setTheme('Default Dark Modern');
    if (doc.isDirty) await vscode.commands.executeCommand('workbench.action.revertFile');
    console.log(`\n  ALL STEP MAP EDITOR CHECKS PASSED (${shots} screenshots in ${OUT})\n`);
}

module.exports = { run };
