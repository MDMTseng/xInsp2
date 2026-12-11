// step_map.cjs — E2E for the Step Map panel (phase 1), inside a real VS Code.
//
// Proves, repeatably, against qa/qa_steps (+ its #included inspect_steps.hpp):
//   1. xinsp2.openStepMap opens the "Step Map" webview tab and the static scan
//      finds all 12 XI_STEP markers, incl. "helper" at inspect_steps.hpp:9.
//   2. After runs, node state follows the LATEST xi.steps frame that arrived over
//      the real WS (expose subscription + XEX1 decode in the extension host):
//      run k=0 -> acquire/measure/helper/judge ok, the rest grey;
//      run k=1 -> measure NG.
//   3. A thrown run (k=2) is reported with the next run (k=3): crashRun is set.
//   4. Click → code: the reveal path opens inspect_steps.hpp with the cursor on
//      the marker line.
//   5. Stale state never survives (review H1): after a backend CRASH + auto-respawn the map is
//      cleared and the new process's runs (whose ids restart below the old ones)
//      colour it again; a PROJECT SWITCH clears it and rescans; a crash banner
//      does not survive either.
//   Screenshots: screenshot/step_map_*.png (human spot-check).

const vscode = require('vscode');
const path   = require('path');
const fs     = require('fs');
const assert = require('assert');

const { sleep, makeShooter, clearOldShots } = require('./journey_helpers.cjs');

const REPO    = path.resolve(__dirname, '..', '..', '..');
const PROJECT = path.join(REPO, 'qa', 'qa_steps');
const SCRIPT_PATH = path.join(PROJECT, 'inspect.cpp').split('\\').join('/');

const screenshotDir = path.join(REPO, 'screenshot');
const shot = makeShooter(screenshotDir, 'step_map');

// The backend this E2E's extension spawned: an xinsp-backend.exe from THIS
// worktree's build (never touch another tree's or the user's processes).
function killOwnBackend() {
    const { execFileSync } = require('child_process');
    const exe = path.join(REPO, 'backend', 'build', 'Release', 'xinsp-backend.exe').toLowerCase();
    const ps = "Get-CimInstance Win32_Process -Filter \"Name='xinsp-backend.exe'\" | " +
               "ForEach-Object { [string]$_.ProcessId + '|' + $_.ExecutablePath }";
    const out = execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8' });
    const pids = out.split(String.fromCharCode(10)).map(l => l.trim()).filter(Boolean)
        .map(l => l.split('|')).filter(([, p]) => (p || '').toLowerCase() === exe).map(([pid]) => Number(pid));
    assert.strictEqual(pids.length, 1, 'exactly one backend from this worktree is running: ' + pids);
    process.kill(pids[0]);
    return pids[0];
}

function tabOpen(label) {
    for (const group of vscode.window.tabGroups.all)
        for (const tab of group.tabs)
            if (tab.label === label) return true;
    return false;
}

async function waitFor(pred, ms, what) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
        if (pred()) return;
        await sleep(150);
    }
    throw new Error('timed out waiting for ' + what);
}

async function run() {
    console.log('\n=== STEP MAP E2E ===\n');
    const ext = vscode.extensions.all.find(e => e.id.includes('xinsp2') || e.id.includes('xception'));
    if (!ext) throw new Error('xInsp2 extension not found');
    if (!ext.isActive) await ext.activate();
    const api = ext.exports && ext.exports.__test__;
    if (!api) throw new Error('extension did not export __test__ API');
    assert.ok(await api.waitConnected(20000), 'backend must connect');
    console.log('  ✓ connected');
    clearOldShots(screenshotDir, 'step_map');

    const opened = await vscode.commands.executeCommand('xinsp2.openProject', PROJECT);
    assert.ok(opened && opened.ok !== false, 'open_project should succeed');
    const cr = await api.sendCmd('compile_and_load', { path: SCRIPT_PATH });
    assert.ok(cr.ok, 'compile_and_load: ' + (cr.error || ''));
    console.log('  ✓ project open + compiled');

    // Editor on the left, panel beside it.
    await vscode.window.showTextDocument(await vscode.workspace.openTextDocument(SCRIPT_PATH),
        { viewColumn: vscode.ViewColumn.One });

    // 1) open the panel + static scan
    await vscode.commands.executeCommand('xinsp2.openStepMap');
    await sleep(1500);
    assert.ok(tabOpen('Step Map'), 'Step Map webview tab must open');
    let st = api.stepMapState();
    console.log('  markers:', st.markers.map(m => `${m.name}@${path.basename(m.file)}:${m.line}`).join(', '));
    assert.strictEqual(st.markers.length, 15, '15 XI_STEP markers in inspect.cpp + inspect_steps.hpp');
    const helperIdx = st.markers.findIndex(m => m.name === 'helper');
    assert.ok(helperIdx >= 0 && path.basename(st.markers[helperIdx].file) === 'inspect_steps.hpp'
              && st.markers[helperIdx].line === 9, 'helper marker found in the #included header');
    console.log('  ✓ panel open, static scan ok');
    shot('scanned_no_run');

    const byName = () => {
        const s = api.stepMapState();
        return Object.fromEntries(s.markers.map((m, i) => [m.name, s.states[i].status]));
    };

    // 2) k=0 OK run
    const r0 = await api.sendCmd('run');
    const rid0 = r0.data && r0.data.run_id;
    await waitFor(() => api.stepMapState().run === rid0, 15000, 'trace of run ' + rid0);
    let s = byName();
    console.log('  run', rid0, JSON.stringify(s));
    for (const n of ['acquire', 'measure', 'helper', 'judge']) assert.strictEqual(s[n], 'ok', n);
    for (const n of ['fallback', 'explode', 'bench', 'p_first']) assert.strictEqual(s[n], 'none', n);
    console.log('  ✓ OK run coloured (4 green, rest grey)');
    shot('run_ok');

    // k=1 NG run
    const r1 = await api.sendCmd('run');
    const rid1 = r1.data && r1.data.run_id;
    await waitFor(() => api.stepMapState().run === rid1, 15000, 'trace of run ' + rid1);
    s = byName();
    console.log('  run', rid1, JSON.stringify(s));
    assert.strictEqual(s.measure, 'ng');
    assert.strictEqual(s.judge, 'ok');
    console.log('  ✓ NG run: measure red');
    await sleep(400);                    // let the 10 Hz post reach the webview
    shot('run_ng');

    // 3) k=2 throws, k=3 delivers it
    const r2 = await api.sendCmd('run');
    const rid2 = r2.data && r2.data.run_id;
    await sleep(800);
    const r3 = await api.sendCmd('run');
    const rid3 = r3.data && r3.data.run_id;
    await waitFor(() => api.stepMapState().run === rid3, 15000, 'trace of run ' + rid3);
    assert.strictEqual(api.stepMapState().crashRun, rid2, 'crashed run reported via the next run');
    console.log('  ✓ crashed run', rid2, 'reported with run', rid3);
    await sleep(400);
    shot('crash_banner');

    // put the NG run back on screen for the click shot
    // 4) click → code
    await api.stepMapReveal(helperIdx);
    await sleep(600);
    const ed = vscode.window.activeTextEditor;
    assert.ok(ed && path.basename(ed.document.uri.fsPath) === 'inspect_steps.hpp', 'header opened');
    assert.strictEqual(ed.selection.active.line, 8, 'cursor on line 9 (0-based 8)');
    console.log('  ✓ click → inspect_steps.hpp:9');
    shot('click_to_code');

    // 5a) backend crash + respawn: old run ids are higher than the new process's ids.
    const oldRun = api.stepMapState().run;
    assert.ok(api.stepMapState().crashRun != null, 'crash banner present before restart');
    // Kill THIS extension's backend (the xr worktree's exe, our port) the way a
    // watchdog hard-trip / crash would; the extension's auto-respawn restarts it.
    killOwnBackend();
    await waitFor(() => api.stepMapState().run === undefined, 15000, 'state cleared on disconnect');
    assert.strictEqual(api.stepMapState().crashRun, undefined, 'crash banner cleared');
    const killedAt = Date.now();
    const back = await api.waitConnected(120000);
    console.log('  reconnect after', Date.now() - killedAt, 'ms, connected =', back);
    assert.ok(back, 'backend respawns + reconnects');
    await waitFor(() => api.projectFolder && api.scriptPath, 30000, 'project restored');
    const cr2 = await api.sendCmd('compile_and_load', { path: SCRIPT_PATH });
    assert.ok(cr2.ok, 'recompile after restart: ' + (cr2.error || ''));
    await vscode.commands.executeCommand('xinsp2.openStepMap');   // rescan + resubscribe
    await sleep(800);
    const r5 = await api.sendCmd('run');
    const rid5 = r5.data && r5.data.run_id;
    assert.ok(rid5 < oldRun, `new process run id ${rid5} restarts below the old ${oldRun}`);
    await waitFor(() => api.stepMapState().run === rid5, 15000, 'post-restart trace of run ' + rid5);
    s = byName();
    assert.strictEqual(s.measure, 'ok', 'fresh OK run after restart (k=0) is accepted');
    assert.strictEqual(api.stepMapState().crashRun, undefined);
    console.log(`  ✓ restart: run ${oldRun} → cleared → run ${rid5} accepted`);
    await sleep(400);
    shot('after_restart');

    // 5b) project switch clears + rescans (qa_run_result has no XI_STEP markers).
    await vscode.commands.executeCommand('xinsp2.openProject', path.join(REPO, 'qa', 'qa_run_result'));
    await waitFor(() => api.stepMapState().markers.length === 0 && api.stepMapState().run === undefined,
                  15000, 'map cleared + rescanned for the other project');
    console.log('  ✓ project switch: map cleared (0 markers, no run)');
    await vscode.commands.executeCommand('xinsp2.openProject', PROJECT);
    await waitFor(() => api.stepMapState().markers.length === 15 && api.stepMapState().run === undefined,
                  15000, 'map rescanned on switching back');
    console.log('  ✓ switch back: 15 markers, no stale run');

    const shots = fs.readdirSync(screenshotDir).filter(f => f.startsWith('step_map_') && f.endsWith('.png'));
    console.log('  screenshots:', shots.join(', '));
    console.log('\n=== STEP MAP E2E PASSED ===');
}

module.exports = { run };
