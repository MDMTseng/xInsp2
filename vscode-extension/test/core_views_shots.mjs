// core_views_shots.mjs — the Instances / Workflows views and the instance settings
// page in a REAL VS Code window against a live backend: drives the UI, asserts what
// it shows, and saves one screenshot per state × theme × width.
//
//   node test/core_views_shots.mjs [outDir] [--only=empty|rich|observer|old|stopall] [--old-backend=<exe>]
//
// VS Code runs under Playwright (from ui-components/node_modules) with its own user
// data dir, so a VS Code window that is already open is not touched. Backend:
// XINSP_BACKEND_EXE or backend/build/Release. --old-backend adds the states of a
// backend without workflows / layers / history.
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { Client, backendExe, spawnBackend } from './helpers/client.mjs';

const EXT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? '';
const OUT = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(EXT, 'screenshot', 'core-views'));
const ONLY = flag('only');
const CODE = process.env.XINSP_VSCODE_EXE
    || path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Microsoft VS Code', 'Code.exe');
const { _electron: electron } = createRequire(path.join(EXT, '..', 'ui-components', 'package.json'))('playwright');
const THEMES = { light: 'Default Light Modern', hc: 'Default High Contrast', dark: 'Default Dark Modern' };
const ROOT = mkdtempSync(path.join(tmpdir(), 'xi-core-views-'));
mkdirSync(OUT, { recursive: true });
const made = [];
const check = (cond, what) => { if (!cond) throw new Error(`check failed: ${what}`); console.log(`  ok  ${what}`); };

// An old backend has no --port=0 (the later --port wins).
const freePort = () => new Promise((res) => {
    const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); });
});

// ---- backend side ------------------------------------------------------------

async function connect(port, query = '') {
    const c = new Client(`ws://127.0.0.1:${port}${query}`);
    await c.opened();
    let id = 0;
    const cmd = async (name, a = {}, must = true) => {
        const want = ++id;
        c.send({ type: 'cmd', id: want, name, args: a });
        for (;;) {
            const m = await c.nextText(120000);
            if (m.type !== 'rsp' || m.id !== want) continue;
            if (must && !m.ok) throw new Error(`${name}: ${m.error}`);
            return m;
        }
    };
    return { cmd, close: () => c.close() };
}

const SCRIPT = `#include <xi/xi.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_workflow.hpp>
#include <thread>
#include <chrono>

XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    xi::ScriptPackBuilder b; b.add_i64("n", 1);
    (void)xi::use("link").process(b.seal());
    xi::result(1, "ok");
}

XI_WORKFLOW(top_side, XI_IN(json, cfg, "{}"), XI_OUT(json, report)) {
    std::this_thread::sleep_for(std::chrono::milliseconds(250));
    wf.out.add_str("report", "{}");
    xi::result(1, "ok");
}
`;

const json = (p, v) => { mkdirSync(path.dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(v, null, 2)); };

/** A project with history, machine overrides and one of each warning. */
async function richProject(dir, machine, port) {
    const d = await connect(port);
    await d.cmd('create_project', { folder: dir, name: 'line1' });
    for (const [n, p] of [['cam0', 'mock_camera'], ['link', 'health_probe'], ['blobs', 'blob_analysis']])
        await d.cmd('create_instance', { name: n, plugin: p });
    const set = async (def, layer) => d.cmd('set_instance_def', { name: 'blobs', def, ...(layer ? { layer } : {}) });
    const base = { threshold: 128, min_area: 10, max_area: 999999, invert: false };
    await set({ ...base, threshold: 140 });
    await set({ ...base, threshold: 140, min_area: 25 });
    await d.cmd('save_instance_config', { name: 'blobs' });
    await set({ threshold: 151 }, 'machine');
    await d.cmd('close_project');
    d.close();
    const edit = (n, fn) => {
        const p = path.join(dir, 'instances', n, 'instance.json');
        const doc = JSON.parse(readFileSync(p, 'utf8'));
        fn(doc.config); json(p, doc);
    };
    edit('blobs', (c) => { c.threshold = 135; });                       // program update -> collision
    edit('cam0', (c) => { c.width = 64; c.height = 48; c.fps = 30; c.streaming = true; });
    const override = (n, plugin, patch) => json(path.join(machine, 'overrides', `${n}.json`),
        { schema: 'xi.machine-override/1', instance: n, plugin, patch, base: {} });
    override('cam_left', 'mock_camera', { gain: 2 });                   // orphan
    override('link', 'mock_camera', { gain: 2 });                       // mismatch
    json(path.join(dir, 'instances', 'reader', 'instance.json'), { plugin: 'barcode_reader', config: {} });   // cannot load
    const pj = path.join(dir, 'project.json');
    const doc = JSON.parse(readFileSync(pj, 'utf8'));
    doc.workflows = { main: { subscribe: [] }, top_side: { subscribe: [{ source: 'cam0' }], queue_depth: 4 } };
    if (Array.isArray(doc.instances)) doc.instances.push({ name: 'reader', plugin: 'barcode_reader' });
    json(pj, doc);
    writeFileSync(path.join(dir, 'inspect.cpp'), SCRIPT);
}

// ---- VS Code side -------------------------------------------------------------

async function openCode(name, folder, port) {
    const user = path.join(ROOT, `user-${name}`);
    const settings = path.join(user, 'User', 'settings.json');
    const theme = (t) => json(settings, {
        'workbench.colorTheme': THEMES[t], 'window.autoDetectColorScheme': false, 'window.autoDetectHighContrast': false,
        'xinsp2.remoteUrl': `ws://127.0.0.1:${port}`, 'window.dialogStyle': 'custom', 'window.titleBarStyle': 'custom',
        'security.workspace.trust.enabled': false, 'workbench.startupEditor': 'none', 'telemetry.telemetryLevel': 'off',
        'update.mode': 'none', 'extensions.autoUpdate': false, 'workbench.tips.enabled': false, 'chat.disableAIFeatures': true,
        'workbench.secondarySideBar.defaultVisibility': 'hidden', 'git.enabled': false, 'window.restoreWindows': 'none',
    });
    theme('dark');
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (/^(VSCODE_|ELECTRON_)/.test(k)) delete env[k];
    const app = await electron.launch({
        executablePath: CODE, env, timeout: 60000,
        args: [folder, `--user-data-dir=${user}`, `--extensions-dir=${path.join(ROOT, 'ext')}`, `--extensionDevelopmentPath=${EXT}`,
            '--disable-workspace-trust', '--skip-welcome', '--skip-release-notes', '--disable-updates', '--disable-extensions'],
    });
    const win = await app.firstWindow();
    win.setDefaultTimeout(15000);
    await win.waitForSelector('.monaco-workbench', { timeout: 60000 });
    const size = async (w, h) => {
        await app.evaluate(({ BrowserWindow }, [a, b]) => {
            const bw = BrowserWindow.getAllWindows()[0]; bw.unmaximize(); bw.setContentSize(a, b);
        }, [w, h]);
        await sleep(700);
    };
    await size(1280, 860);
    await win.locator('.activitybar a[aria-label^="xInsp2"]').first().click({ timeout: 60000 });
    const sash = async (x) => {      // sidebar width: drag its right edge
        const box = await win.locator('.part.sidebar').boundingBox();
        await win.mouse.move(box.x + box.width, box.y + 300);
        await sleep(400);
        await win.mouse.down();
        await win.mouse.move(box.x + x, box.y + 300, { steps: 6 });
        await win.mouse.up();
        await win.mouse.move(box.x + x + 160, box.y + 500);
        await sleep(300);
    };
    const shot = async (file) => { await win.screenshot({ path: path.join(OUT, `${file}.png`) }); made.push(file); console.log(`  shot ${file}`); };
    const themes = async (file, list = Object.keys(THEMES)) => {
        for (const t of list) { theme(t); await sleep(1500); await shot(`${file}_${t}`); }
        theme('dark'); await sleep(800);
    };
    // By accessible name: "<instance>, <state…>", "Warning: <instance>, …", "<workflow>, …".
    const row = (start, has = '') => win.locator(`.part.sidebar .monaco-list-row[aria-label^="${start}"]${has && `[aria-label*="${has}"]`}`);
    const page = () => win.frameLocator('iframe.webview.ready').last().frameLocator('#active-frame');
    const quiet = () => palette('Notifications: Clear All');
    const palette = async (text) => {
        await win.keyboard.press('F1'); await sleep(300);
        await win.keyboard.type(text); await sleep(600);
        await win.keyboard.press('Enter'); await sleep(500);
    };
    return { app, win, size, sash, shot, themes, row, page, quiet };
}

async function scenario(name, exe, setup, run) {
    console.log(`[${name}]`);
    const dir = path.join(ROOT, name, 'line1'), machine = path.join(ROOT, name, 'machine');
    mkdirSync(machine, { recursive: true });
    const { child, port } = await spawnBackend(exe.old ? [`--port=${await freePort()}`] : [`--machine-dir=${machine}`],
        { exe: exe.path, stdout: 'ignore', cwd: path.join(ROOT, name) });
    let v;
    try {
        await setup(dir, machine, port);
        await sleep(300);
        v = await openCode(name, dir, port);
        await run(v, port);
    } catch (e) {
        if (v) await v.shot(`failed_${name}`).catch(() => {});
        throw e;
    } finally {
        await v?.app.close().catch(() => {});
        if (child.exitCode === null) child.kill();
        await sleep(500);
    }
}

const dialog = (v, button) => v.win.locator('.monaco-dialog-box').getByRole('button', { name: button }).click();

// ---- scenarios -----------------------------------------------------------------

// A staged plugin whose commit can fail.
const HALF = `#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <stdexcept>
class Half : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { v_ = xi::Json::parse(j)["v"].as_int(v_); return true; }
    std::string get_def() const override { return xi::Json::object().set("v", v_).dump(); }
    bool prepare(const std::string& j, const std::string&) override {
        auto d = xi::Json::parse(j); next_ = d["v"].as_int(0); fail_ = d["fail"].as_bool(false); return true;
    }
    bool drop_staged() override { return true; }   // XI_PLUGIN_STAGED requires it
    bool commit() override { if (fail_) throw std::runtime_error("no"); v_ = next_; return true; }
private:
    int v_ = 1, next_ = 0;
    bool fail_ = false;
};
XI_PLUGIN_IMPL(Half)
XI_PLUGIN_STAGED(Half)
`;

const SCENARIOS = {
    // The switch states in the Instances rows, Stop All, the reset button, machine_only keys,
    // and a half-applied commit.
    async stopall() {
        const QA = path.join(EXT, '..', 'qa', 'qa_source_output_switch');
        const switches = async (port) => {
            const d = await connect(port, '/?role=observer');
            const get = async (name) => (await d.cmd('exchange_instance', { name, cmd: { command: 'get_status' } })).data;
            const r = { plc: (await get('plc')).enabled, cam: (await get('cam')).streaming };
            d.close();
            return r;
        };
        await scenario('stopall', { path: backendExe }, async (dir) => {
            cpSync(QA, dir, { recursive: true, filter: (f) => !/[\\/](build|\.xi)/.test(f) });
            const pj = JSON.parse(readFileSync(path.join(dir, 'project.json'), 'utf8'));
            pj.instances = pj.instances.filter((i) => i.name !== 'eager');
            pj.plugins = { plc_probe: pj.plugins.plc_probe, half: { path: 'half', compile: true } };
            for (const n of ['s1', 's2']) {
                pj.instances.push({ name: n, plugin: 'half' });
                mkdirSync(path.join(dir, 'instances', n), { recursive: true });
                writeFileSync(path.join(dir, 'instances', n, 'instance.json'), JSON.stringify({ plugin: 'half' }));
            }
            mkdirSync(path.join(dir, 'plugins', 'half'), { recursive: true });
            rmSync(path.join(dir, 'plugins', 'eager_source'), { recursive: true });
            writeFileSync(path.join(dir, 'plugins', 'half', 'half.cpp'), HALF);
            writeFileSync(path.join(dir, 'plugins', 'half', 'plugin.json'), JSON.stringify({ name: 'half', dll: 'half.dll', factory: 'xi_plugin_create' }));
            rmSync(path.join(dir, 'instances', 'eager'), { recursive: true });
            writeFileSync(path.join(dir, 'project.json'), JSON.stringify(pj));
        }, async (v, port) => {
            await v.row('plc,').waitFor({ timeout: 180000 });
            await sleep(6000);
            await v.quiet();
            await v.sash(420);
            const d = await connect(port, '/?role=control');
            const button = (row, name) => v.row(row).getByRole('button', { name });
            await v.row('plc,', 'Output off').waitFor();
            await v.row('cam,', 'Source off').waitFor();
            await v.row('main,', 'Idle').waitFor();
            await d.cmd('claim_control', { force: true });
            await sleep(800);
            await v.row('plc,').hover();
            check(await button('plc,', /Enable Output/).count() === 0, 'a read-only window has no switch');
            await v.themes('switch_readonly', ['light', 'dark']);
            await d.cmd('exchange_instance', { name: 'cam', cmd: { command: 'start' } });
            await v.row('plc,', ' blocked').waitFor();
            await v.row('cam,', 'Source on').waitFor();
            await v.row('main,', 'Running').waitFor();
            check(true, 'frames are blocked by the output that is off, and the row says so');
            await v.themes('output_off_blocked', ['light', 'dark', 'hc']);
            await v.sash(300);
            await v.themes('output_off_blocked_narrow', ['light', 'dark']);
            await v.sash(420);
            await v.quiet();
            await v.row('plc,').hover();   // the view's buttons show on hover
            await v.win.locator('.part.sidebar').getByRole('button', { name: /Take Control/ }).first().click();
            await dialog(v, 'Take Control');
            await sleep(1000);
            await v.row('plc,').hover();
            await v.shot('output_off_hover_dark');
            await button('plc,', /Enable Output/).click();
            await v.win.locator('.monaco-dialog-box').waitFor();
            await v.themes('output_enable', ['light', 'dark']);
            await dialog(v, 'Enable Output');
            await v.row('plc,', 'Output on').waitFor();
            let is = await switches(port);
            check(is.plc === true && is.cam === true, 'output and source are on: ' + JSON.stringify(is));
            await v.row('cam,').hover();
            await button('cam,', /Stop Source/).click();
            await v.row('cam,', 'Source off').waitFor();
            await v.row('cam,').hover();
            await button('cam,', /Start Source/).click();
            await v.row('cam,', 'Source on').waitFor();
            const stop = v.win.locator('.part.sidebar').getByRole('button', { name: /Stop All/ });
            await v.row('plc,').hover();
            await stop.waitFor();
            await v.themes('stop_all_running', ['light', 'dark']);
            await stop.click();
            await v.win.locator('.part.statusbar', { hasText: 'outputs off: plc; sources off: cam' }).waitFor({ timeout: 8000 });
            await v.shot('stop_all_done_dark');
            is = await switches(port);
            check(is.plc === false && is.cam === false, 'both are off');
            const tally = v.win.locator('.part.statusbar .statusbar-item', { hasText: /ok \d+ · ng/ });
            check(await tally.count() === 1, 'the tally is still there');
            await v.row('plc,').hover();
            await v.win.locator('.part.sidebar').getByRole('button', { name: /Reset Result Counts/ }).click();
            await tally.waitFor({ state: 'hidden' });
            check(true, 'the reset button clears the tally');

            await v.row('plc,').hover();
            await v.row('plc,').getByRole('button', { name: /Settings and History/ }).click();
            const page = v.page();
            await page.getByText('This machine only').first().waitFor();
            check(await page.getByLabel('auto_enable', { exact: true }).count() === 0, 'auto_enable is read-only in the project layer');
            await v.themes('machine_only_project', ['light', 'dark']);
            await page.getByLabel('This machine', { exact: false }).first().check();
            await page.getByLabel('auto_enable', { exact: true }).waitFor();
            await v.themes('machine_only_machine', ['light', 'dark']);

            // A commit that fails half way, by another client.
            await d.cmd('claim_control', { force: true });
            await d.cmd('prepare_instance', { name: 's1', def: { v: 2 } });
            await d.cmd('prepare_instance', { name: 's2', def: { v: 2, fail: true } });
            check((await d.cmd('commit_group', { instances: ['s1', 's2'] }, false)).ok === false, 'the commit failed');
            const accept = v.win.getByRole('button', { name: 'Accept As Is...' });
            await v.win.getByText(/held until the client in control acts/).first().waitFor();
            check(await accept.count() === 0, 'a read-only window cannot accept');
            await v.themes('commit_held_readonly', ['light', 'dark']);
            await page.getByRole('button', { name: 'Take Control' }).click();
            await dialog(v, 'Take Control');
            await accept.waitFor();
            await v.themes('commit_held', ['light', 'dark']);
            await accept.click();
            await v.win.locator('.monaco-dialog-box').waitFor();
            await v.themes('commit_accept', ['light', 'dark']);
            await dialog(v, 'Accept As Is');
            await v.win.getByText(/accepted as is: s1, s2/).first().waitFor();
            check((await d.cmd('get_health')).data.state === 'running', 'inspection goes on');
            d.close();
        });
    },

    async empty() {
        await scenario('empty', { path: backendExe }, async (dir, _m, port) => {
            const d = await connect(port);
            await d.cmd('create_project', { folder: dir, name: 'line1' });
            await d.cmd('close_project');
            d.close();
            rmSync(path.join(dir, 'inspect.cpp'), { force: true });
        }, async (v) => {
            await v.win.getByText('No workflows yet').waitFor({ timeout: 60000 });
            await sleep(1500);
            await v.quiet();
            await v.sash(300);
            await v.themes('views_empty_narrow');
            await v.sash(520);
            await v.themes('views_empty_wide', ['dark', 'light', 'hc']);
        });
    },

    async rich() {
        await scenario('rich', { path: backendExe }, richProject, async (v, port) => {
            await v.row('top_side,').waitFor({ timeout: 120000 });
            await sleep(2000);
            await v.quiet();
            check(await v.row('blobs,', 'blob_analysis').count() === 1, 'instance row names its plugin');
            check(await v.row('Warning: cam_left').count() === 1, 'orphaned override is listed');
            check(await v.row('reader, Fault: load_failed').count() === 1, 'an instance that failed to load is listed as a fault');
            await v.sash(300);
            await v.themes('views_normal_narrow');
            await v.sash(520);
            await v.row('top_side,').click();
            await sleep(500);
            await v.themes('views_normal_wide');

            // Settings page: collision warning, both layers, an edit.
            await v.row('blobs,').hover();
            await v.row('blobs,').getByRole('button', { name: /Settings and History/ }).click();
            let page = v.page();
            await page.getByText('Roll', { exact: false }).or(page.getByRole('heading', { name: 'History' })).first().waitFor();
            check(await page.getByText('The project changed 1 overridden value (threshold)').count() === 1, 'collision is explained');
            await v.sash(300);
            await v.themes('settings_collision_wide');
            await page.getByRole('button', { name: 'Keep Machine Value' }).click();
            await page.locator('#notice', { hasText: 'Saved for this machine.' }).waitFor();
            check(await page.getByText('overridden value (threshold)').count() === 0, 'confirming the override clears the warning');
            await page.getByLabel('This machine').check();
            check(await page.getByLabel('threshold', { exact: true }).inputValue() === '151', 'the machine layer shows the live value');
            await page.getByLabel('min_area', { exact: true }).fill('abc');
            check(await page.getByRole('button', { name: 'Save for This Machine' }).isDisabled(), 'an invalid value cannot be saved');
            await v.shot('settings_invalid_wide_dark');
            await page.getByLabel('min_area', { exact: true }).fill('30');
            await page.getByRole('button', { name: 'Save for This Machine' }).click();
            await page.getByRole('button', { name: 'Clear All Machine Overrides (2)' }).waitFor();
            await v.themes('settings_machine_wide');
            await page.getByRole('button', { name: 'Clear the machine override of min_area' }).click();
            await sleep(500);
            await v.shot('settings_clear_confirm_dark');
            await dialog(v, 'Clear Override');
            await page.getByRole('button', { name: 'Clear All Machine Overrides (1)' }).waitFor();
            check(true, 'one override cleared, the other kept');
            await page.getByLabel('Project', { exact: false }).first().check();
            await page.getByLabel('min_area', { exact: true }).fill('40');
            await page.getByRole('button', { name: 'Save to Project' }).click();
            await page.locator('#notice', { hasText: 'Saved to the project.' }).waitFor();

            // History: diff and rollback.
            await page.locator('.entry', { hasText: 'Created' }).click();
            await page.getByRole('cell', { name: 'min_area' }).waitFor();
            await page.locator('.detail').scrollIntoViewIfNeeded();
            await v.themes('history_diff_wide');
            await v.size(760, 900);
            await page.locator('.detail').scrollIntoViewIfNeeded();
            await v.themes('history_diff_narrow');
            await page.locator('h1').scrollIntoViewIfNeeded();
            await v.themes('settings_narrow');
            await v.size(1280, 860);
            await page.getByRole('button', { name: /^Roll Back to Generation/ }).click();
            await sleep(500);
            check(await v.win.locator('.monaco-dialog-box', { hasText: 'go back in the override of this machine' }).count() === 1,
                'the question names both layers');
            await v.themes('rollback_confirm', ['light', 'dark']);
            await dialog(v, 'Roll Back');
            await page.locator('#notice', { hasText: 'Rolled back to generation' }).waitFor();
            await page.locator('.entry', { hasText: 'Rolled back' }).waitFor();
            check(true, 'rollback adds a generation');
            await page.locator('.entry', { hasText: 'Rolled back' }).scrollIntoViewIfNeeded();
            check(await page.locator('.entry', { hasText: 'Rolled back' }).getByText('Project + Machine').count() === 1, 'the new entry shows both layers');
            await v.themes('history_after_rollback', ['light', 'dark']);
            await page.locator('h1').scrollIntoViewIfNeeded();
            await page.getByLabel('This machine').check();
            check(await page.getByLabel('threshold', { exact: true }).inputValue() === '128', 'the override holds the old value');
            check(await page.getByText('is not live now').count() === 0, 'the override and the live value agree');
            await v.themes('settings_after_rollback', ['light', 'dark']);
            await page.getByLabel('Project', { exact: false }).first().check();
            await page.getByRole('button', { name: 'Write to Disk' }).click();
            await page.locator('#notice', { hasText: 'Written to disk.' }).waitFor();
            check(await page.getByRole('button', { name: 'Write to Disk' }).count() === 0, 'the rolled back settings are on disk');

            // Fault + running with drops, made by another client that takes the seat:
            // this window follows from events alone and is read-only.
            const d = await connect(port);
            await d.cmd('claim_control', { force: true });
            await d.cmd('exchange_instance', { name: 'link', cmd: { command: 'set_custom', token: 'retry_3' } });
            await d.cmd('exchange_instance', { name: 'link', cmd: { command: 'report', service: 3, reason: 'link_down', detail: 'No carrier on port 2' } });
            await d.cmd('run');
            await d.cmd('exchange_instance', { name: 'cam0', cmd: { command: 'start' } });
            await v.row('link, Unavailable: link_down', 'used by main').waitFor({ timeout: 10000 });
            check(await v.row('link, Unavailable', 'retry_3').count() === 1, 'custom token is shown');
            await v.row('main,', 'Degraded: link:link_down').waitFor({ timeout: 10000 });
            await v.row('top_side, Running', 'dropped').waitFor({ timeout: 15000 });
            check(true, 'workflow state, health and drops follow without a click');
            const tally = v.win.locator('.part.statusbar .statusbar-item', { hasText: /ok \d+ · ng/ });
            await tally.filter({ hasText: /· dropped \d+/ }).waitFor();
            check(!/crashed|\bcr\b/.test(await tally.innerText()), 'drops are not counted as crashes');
            await page.getByText('Read-only: another client controls').waitFor();
            await v.quiet();
            check(await page.locator('input[type=text], select, textarea').count() === 0, 'read-only page has no inputs');
            check(await page.getByRole('button', { name: /Roll Back|Save|Clear|Keep/ }).count() === 0, 'read-only page has no write buttons');
            await page.locator('h1').scrollIntoViewIfNeeded();
            await v.row('blobs,').hover();
            check(await v.row('blobs,').getByRole('button', { name: /Remove|Rename/ }).count() === 0, 'no rename / remove buttons in the tree');
            await v.sash(300);
            await v.themes('fault_readonly_narrow');
            await v.sash(560);
            await v.row('blobs,').hover();
            await v.row('link, Unavailable').locator('.label-name').hover();
            await v.win.locator('.monaco-hover', { hasText: 'No carrier on port 2' }).waitFor();
            await v.shot('fault_tooltip_dark');
            await v.themes('fault_readonly_wide');

            // Take control back from the page.
            await page.getByRole('button', { name: 'Take Control' }).click();
            await sleep(500);
            await dialog(v, 'Take Control');
            await page.getByRole('button', { name: 'Save to Project' }).waitFor();
            check(true, 'taking control brings the inputs back');
            d.close();

            // Mismatched override: explained and deletable.
            await v.row('Warning: link,').click();
            page = v.page();
            await page.getByText('It is not applied to "health_probe"').waitFor();
            await v.themes('settings_mismatch_wide');
        });
    },

    // The window starts while another client holds the seat and has the project open.
    async observer() {
        let d;
        await scenario('observer', { path: backendExe }, async (dir, machine, port) => {
            await richProject(dir, machine, port);
            d = await connect(port);
            await d.cmd('open_project', { folder: dir });
            await d.cmd('compile_and_load', { path: path.join(dir, 'inspect.cpp') });
        }, async (v) => {
            await v.row('top_side,').waitFor({ timeout: 120000 });
            await v.row('blobs,').waitFor();
            await sleep(1500);
            await v.quiet();
            await v.row('blobs,').hover();
            const buttons = (name) => v.win.locator('.part.sidebar').getByRole('button', { name });
            check(await buttons(/Add Instance|Run Inspection|Restart|Remove|Rename|Delete/).count() === 0, 'no write buttons');
            await v.sash(300);
            await v.themes('observer_start_narrow');
            await v.win.locator('.part.sidebar .pane-header').first().hover();
            await buttons(/Take Control/).first().click();
            await sleep(500);
            await dialog(v, 'Take Control');
            await v.win.locator('.part.sidebar .pane-header').first().hover();
            await buttons(/Run Inspection/).first().waitFor();
            check(true, 'taking control adopts the open project');
        });
        d?.close();
    },

    async old() {
        const exe = flag('old-backend');
        if (!exe) { console.log('[old] skipped: no --old-backend'); return; }
        await scenario('old', { path: exe, old: true }, async (dir, _m, port) => {
            const d = await connect(port);
            await d.cmd('create_project', { folder: dir, name: 'line1' });
            await d.cmd('create_instance', { name: 'blobs', plugin: 'blob_analysis' });
            await d.cmd('close_project');
            d.close();
        }, async (v) => {
            await v.row('blobs,').waitFor({ timeout: 120000 });
            await sleep(1500);
            await v.quiet();
            check(await v.win.getByText('Workflows', { exact: true }).count() === 0, 'no Workflows view on an older backend');
            await v.row('blobs,').hover();
            await v.row('blobs,').getByRole('button', { name: /Settings and History/ }).click();
            const page = v.page();
            await page.getByRole('button', { name: 'Save to Project' }).waitFor();
            check(await page.getByText('History', { exact: true }).count() === 0, 'no history section');
            check(await page.locator('input[name=layer]').count() === 0, 'no layer choice');
            await page.getByLabel('threshold', { exact: true }).fill('99');
            await page.getByRole('button', { name: 'Save to Project' }).click();
            await page.locator('#notice', { hasText: 'Saved to the project.' }).waitFor();
            check(true, 'a project edit still works');
            await v.themes('older_backend_wide');
        });
    },
};

if (!existsSync(CODE)) { console.error(`VS Code not found: ${CODE} (set XINSP_VSCODE_EXE)`); process.exit(2); }
let failed = false;
for (const [name, run] of Object.entries(SCENARIOS)) {
    if (ONLY && ONLY !== name) continue;
    try { await run(); } catch (e) { failed = true; console.error(`[${name}] FAILED`, e); }
}
rmSync(ROOT, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
console.log(`${made.length} screenshots in ${OUT}`);
process.exit(failed ? 1 : 0);
