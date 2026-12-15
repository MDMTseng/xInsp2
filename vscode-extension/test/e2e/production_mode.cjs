// production_mode.cjs: production mode in the real extension against a real backend
// (launcher: runProductionMode.mjs). Enter, nothing is compiled on save, refusals are told
// once and clearly, leave again. Screenshots of every state, dark and light, two widths:
// XI_SHOT_DIR (default <repo>/.fl_progress/screens/prod-mode-vscode).
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');
const os = require('os');
const assert = require('assert');
const { execSync } = require('child_process');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = process.env.XI_SHOT_DIR || path.resolve(__dirname, '..', '..', '..', '.fl_progress', 'screens', 'prod-mode-vscode');
const SHOOT = process.platform === 'win32';   // TODO(linux): captureScreenPosix

// The dev host's window: the Code.exe above this process that has one.
const WIN = `
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public class W {
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int hh, bool p);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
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
function ps(script) {
    const f = path.join(os.tmpdir(), `xi_prodmode_${process.pid}.ps1`);
    fs.writeFileSync(f, WIN + script);
    try { return execSync(`powershell -NoProfile -ExecutionPolicy Bypass -File "${f}"`, { encoding: 'utf8', timeout: 30000 }).trim(); }
    finally { fs.rmSync(f, { force: true }); }
}
const resize = (w, h) => SHOOT && ps(`[void][W]::ShowWindow($hwnd, 9); [void][W]::MoveWindow($hwnd, 20, 20, ${w}, ${h}, $true)`);
async function shot(name) {
    if (!SHOOT) return;
    fs.mkdirSync(OUT, { recursive: true });
    for (const [theme, id] of [['dark', 'Default Dark Modern'], ['light', 'Default Light Modern']]) {
        await vscode.workspace.getConfiguration('workbench').update('colorTheme', id, vscode.ConfigurationTarget.Global);
        for (const w of [1500, 900]) {
            resize(w, 800);
            await sleep(900);
            const file = path.join(OUT, `${name}-${theme}-${w}.png`).replace(/\\/g, '\\\\');
            console.log(`  shot ${name}-${theme}-${w}: ` + ps(`
$r = New-Object W+R; [void][W]::GetWindowRect($hwnd, [ref]$r)
$bmp = New-Object System.Drawing.Bitmap(($r.Ri - $r.L), ($r.B - $r.T)); $g = [System.Drawing.Graphics]::FromImage($bmp)
$dc = $g.GetHdc(); [void][W]::PrintWindow($hwnd, $dc, 2); $g.ReleaseHdc($dc)
$bmp.Save("${file}"); $g.Dispose(); $bmp.Dispose(); Write-Host OK`));
        }
    }
}
async function waitFor(pred, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const v = await pred(); if (v) return v; await sleep(150); }
    throw new Error('timed out waiting for ' + what);
}

async function run() {
    const ext = vscode.extensions.all.find(e => e.id.toLowerCase().includes('xinsp2'));
    if (!ext.isActive) await ext.activate();
    const api = ext.exports.__test__;
    assert.ok(await api.waitConnected(30000), 'backend must connect');
    const project = vscode.workspace.workspaceFolders[0].uri.fsPath, script = path.join(project, 'inspect.cpp');
    const gen = async () => {   // of the running script: a compile bumps it
        const r = await api.sendCmd('history', { instance: '$script', limit: 1 });
        assert.ok(r.ok && r.data.entries.length === 1, JSON.stringify(r));
        return r.data.entries[0].def_gen;
    };
    await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar');
    await vscode.commands.executeCommand('xinsp2.openProject', project);
    const doc = await vscode.workspace.openTextDocument(script);
    const ed = await vscode.window.showTextDocument(doc);
    await vscode.commands.executeCommand('xinsp2.compile');
    await vscode.commands.executeCommand('workbench.view.extension.xinsp2').then(undefined, () => {});
    await vscode.commands.executeCommand('xinsp2.instances.focus');
    const g0 = await gen();
    await vscode.commands.executeCommand('notifications.clearAll');
    await shot('1-dev');

    await vscode.commands.executeCommand('xinsp2.setMode', 'production');
    assert.strictEqual((await api.sendCmd('get_mode', {})).data.mode, 'production');
    await shot('2-production');

    // Saving the script keeps the running program, without an error box.
    const type = async (text) => {
        await ed.edit(b => b.insert(new vscode.Position(doc.lineCount, 0), text));
        await doc.save();
        await sleep(1500);
    };
    await type('\n// saved in production mode\n');
    assert.strictEqual(await gen(), g0, 'nothing was compiled');
    await shot('3-saved-not-compiled');

    const r = await api.sendCmd('compile_and_load', { path: script });
    assert.ok(!r.ok && /^mode_refused/.test(r.error), JSON.stringify(r));
    vscode.commands.executeCommand('xinsp2.compile');   // what a keybinding still reaches
    await sleep(1200);
    await shot('4-compile-refused');
    await vscode.commands.executeCommand('notifications.clearAll');

    await vscode.commands.executeCommand('xinsp2.setMode', 'dev');
    assert.strictEqual((await api.sendCmd('get_mode', {})).data.mode, 'dev');
    await type('// and in dev mode\n');
    await waitFor(async () => (await gen()) !== g0, 60000, 'the compile on save');
    console.log('production mode E2E PASSED');
}
module.exports = { run };
