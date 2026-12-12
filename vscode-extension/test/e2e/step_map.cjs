// step_map.cjs — E2E for the Step Map panel (phase 1), inside a real VS Code.
//
// Proves, repeatably, against qa/qa_steps (+ its #included inspect_steps.hpp):
//   1. xinsp2.openStepMap opens the "Step Map" webview tab and the static scan
//      finds all 12 XI_STEP markers, incl. "helper" at inspect_steps.hpp:9.
//   2. After runs, node state follows the LATEST xi.steps frame that arrived over
//      the real WS (expose subscription + XEX1 decode in the extension host):
//      run k=0 -> acquire/measure/helper/judge ok, the rest grey;
//      run k=1 -> measure NG.
//   3. A thrown run (k=2) is drawn IMMEDIATELY (the guard publishes it on the
//      xi.steps channel through expose's publish_diag exchange — no log
//      parsing): run = the crashed id, "explode" red + threw. The next run (k=3)
//      replaces it; the crash stays as a "Last crash" banner and nothing
//      flips back to it.
//   4. Click → code: the reveal path opens inspect_steps.hpp with the cursor on
//      the marker line, and the cursor highlight follows the editor's cursor.
//   5. Disconnect: the map is KEPT, labelled stale (conn "stale", same run);
//      after the auto-respawn it is cleared and the new process's runs (whose
//      ids restart below the old ones) colour it again; a PROJECT SWITCH clears
//      it and rescans; a crash banner does not survive either.
//   6. Light + dark theme screenshots of the panel.
//   7. Closing the panel releases its xi.steps owner ref: expose's
//      `subscribed` query flips to false (it was 1 owner while open).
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
const rawShot = makeShooter(screenshotDir, 'step_map');
// Screenshots: hide toasts first so the panel is not covered (sidebar closed below).
async function shotAsync(label) {
    await vscode.commands.executeCommand('notifications.clearAll');
    await sleep(250);
    rawShot(label);
}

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
    const setTheme = (t) => vscode.workspace.getConfiguration('workbench')
        .update('colorTheme', t, vscode.ConfigurationTarget.Global);
    await setTheme('Default Dark Modern');
    await vscode.commands.executeCommand('workbench.action.closeSidebar');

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
    assert.ok(st.markers.some(m => m.name === 'parallel/first'), 'hierarchical step path scanned');
    assert.strictEqual(st.view.conn, 'live', 'subscribed: header says Live');
    console.log('  ✓ panel open, static scan ok');
    await shotAsync('scanned_no_run');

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
    for (const n of ['fallback', 'explode', 'bench', 'parallel/first']) assert.strictEqual(s[n], 'none', n);
    console.log('  ✓ OK run coloured (4 green, rest grey)');
    await shotAsync('run_ok');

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
    await shotAsync('run_ng');

    // 3) k=2 throws: drawn at once from the channel (publish_diag)
    const r2 = await api.sendCmd('run');
    const rid2 = r2.data && r2.data.run_id;
    await waitFor(() => api.stepMapState().run === rid2, 15000, 'immediate crash trace of run ' + rid2);
    st = api.stepMapState();
    s = byName();
    console.log('  run', rid2, JSON.stringify(s), st.view.summary);
    assert.strictEqual(st.view.crashed, true, 'the crashed run itself is shown');
    assert.strictEqual(s.explode, 'ng');
    assert.strictEqual(st.markers[st.view.threwAt].name, 'explode', 'threw overlay on explode');
    assert.strictEqual(st.view.banner, '', 'no banner while the crash is the shown run');
    assert.strictEqual(st.crashRun, rid2);
    console.log('  ✓ crashed run', rid2, 'drawn immediately (explode threw)');
    await sleep(400);
    await shotAsync('crash_immediate');
    // k=3: a clean run replaces it; nothing re-draws rid2
    const r3 = await api.sendCmd('run');
    const rid3 = r3.data && r3.data.run_id;
    await waitFor(() => api.stepMapState().run === rid3, 15000, 'trace of run ' + rid3);
    await sleep(500);                    // nothing may flip back
    st = api.stepMapState();
    assert.strictEqual(st.run, rid3);
    assert.strictEqual(st.crashRun, rid2);
    assert.ok(st.view.banner.includes('run ' + rid2) && st.view.banner.includes('explode'), st.view.banner);
    assert.strictEqual(st.view.threwAt, -1, 'no threw overlay on the clean run');
    console.log('  ✓ run', rid3, 'replaces it; banner:', st.view.banner);
    await shotAsync('crash_banner');

    // put the NG run back on screen for the click shot
    // 4) click → code
    await api.stepMapReveal(helperIdx);
    await sleep(600);
    const ed = vscode.window.activeTextEditor;
    assert.ok(ed && path.basename(ed.document.uri.fsPath) === 'inspect_steps.hpp', 'header opened');
    assert.strictEqual(ed.selection.active.line, 8, 'cursor on line 9 (0-based 8)');
    await waitFor(() => api.stepMapState().cursor === helperIdx, 5000, 'cursor highlight on helper');
    console.log('  ✓ click → inspect_steps.hpp:9 (+ cursor highlight)');
    await shotAsync('click_to_code');
    // moving the cursor in the script moves the highlight to the step it is in
    const scr = await vscode.window.showTextDocument(await vscode.workspace.openTextDocument(SCRIPT_PATH),
        { viewColumn: vscode.ViewColumn.One });
    const measure = api.stepMapState().markers.findIndex(m => m.name === 'measure');
    const ml = api.stepMapState().markers[measure].line;      // 1-based; the line after it is in "measure"
    scr.selection = new vscode.Selection(ml, 0, ml, 0);
    await waitFor(() => api.stepMapState().cursor === measure, 5000, 'cursor highlight on measure');
    console.log('  ✓ editor cursor inside "measure" highlights it');

    // 5a) backend crash + respawn: old run ids are higher than the new process's ids.
    const oldRun = api.stepMapState().run;
    assert.ok(api.stepMapState().crashRun != null, 'crash banner present before restart');
    // Kill THIS extension's backend (the xr worktree's exe, our port) the way a
    // watchdog hard-trip / crash would; the extension's auto-respawn restarts it.
    killOwnBackend();
    await waitFor(() => api.stepMapState().view.conn === 'stale', 15000, 'stale on disconnect');
    st = api.stepMapState();
    assert.strictEqual(st.run, oldRun, 'the last map is kept while disconnected');
    assert.strictEqual(st.markers.length, 15, 'markers kept while disconnected');
    console.log('  ✓ disconnect: map kept, labelled stale (run', oldRun + ')');
    await sleep(400);
    await shotAsync('stale');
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
    await shotAsync('after_restart');

    // 6) light theme: an NG run (k=1) and a crash (k=2) of the new process
    await setTheme('Default Light Modern');
    await sleep(1200);
    const r6 = await api.sendCmd('run');
    await waitFor(() => api.stepMapState().run === (r6.data && r6.data.run_id), 15000, 'light NG run');
    await sleep(500);
    await shotAsync('light_ng');
    const r7 = await api.sendCmd('run');
    await waitFor(() => api.stepMapState().run === (r7.data && r7.data.run_id) && api.stepMapState().view.crashed,
                  15000, 'light crash run');
    await sleep(500);
    await shotAsync('light_crash');
    await setTheme('Default Dark Modern');
    await sleep(800);

    // 5b) project switch clears + rescans (qa_run_result has no XI_STEP markers).
    await vscode.commands.executeCommand('xinsp2.openProject', path.join(REPO, 'qa', 'qa_run_result'));
    await waitFor(() => api.stepMapState().markers.length === 0 && api.stepMapState().run === undefined,
                  15000, 'map cleared + rescanned for the other project');
    console.log('  ✓ project switch: map cleared (0 markers, no run)');
    await vscode.commands.executeCommand('xinsp2.openProject', PROJECT);
    await waitFor(() => api.stepMapState().markers.length === 15 && api.stepMapState().run === undefined,
                  15000, 'map rescanned on switching back');
    console.log('  ✓ switch back: 15 markers, no stale run');

    // 7) Subscription lifetime: the panel holds ONE owner ref on xi.steps;
    //    closing it releases the ref, so expose's gate (and the script's trace
    //    build) goes off.
    const subQ = async () => {
        const r = await api.sendCmd('exchange_instance',
            { name: 'expose', cmd: { command: 'subscribed', channel: 'xi.steps' } });
        assert.ok(r.ok, 'expose subscribed query: ' + (r.error || ''));
        return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
    };
    let q = await subQ();
    for (let t0 = Date.now(); !(q.subscribed === true) && Date.now() - t0 < 5000; q = await subQ()) await sleep(150);
    assert.strictEqual(q.subscribed, true, 'panel open → xi.steps subscribed: ' + JSON.stringify(q));
    assert.strictEqual(q.owners, 1, 'one owner (the panel), however often it resubscribed');
    for (const group of vscode.window.tabGroups.all)
        for (const tab of group.tabs)
            if (tab.label === 'Step Map') await vscode.window.tabGroups.close(tab);
    await waitFor(() => !tabOpen('Step Map'), 5000, 'Step Map tab closed');
    for (let t0 = Date.now(); q.subscribed !== false && Date.now() - t0 < 5000; q = await subQ()) await sleep(150);
    assert.strictEqual(q.subscribed, false, 'panel closed → xi.steps unsubscribed: ' + JSON.stringify(q));
    console.log('  ✓ closing the panel releases its xi.steps ref (expose gate off)');

    const shots = fs.readdirSync(screenshotDir).filter(f => f.startsWith('step_map_') && f.endsWith('.png'));
    console.log('  screenshots:', shots.join(', '));
    console.log('\n=== STEP MAP E2E PASSED ===');
}

module.exports = { run };
