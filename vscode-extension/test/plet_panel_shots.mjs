// plet_panel_shots.mjs — the plet page (src/pletPanel.ts) in a REAL VS Code window
// against a live backend: the example package's plet, read through the backend and kept by
// its hash, its update while the page is open, the bundled controls plet, and the fallbacks. One screenshot per state × theme × width.
//
//   node test/plet_panel_shots.mjs [outDir]
//
// Like core_views_shots.mjs: VS Code under Playwright (ui-components/node_modules) with
// its own user data dir; backend = XINSP_BACKEND_EXE or backend/build/Release, with
// controls_demo built (toolbox/) next to it.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { Client, backendExe, spawnBackend } from './helpers/client.mjs';

const EXT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.argv[2] || path.join(EXT, 'screenshot', 'plets'));
const CODE = process.env.XINSP_VSCODE_EXE
    || path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Microsoft VS Code', 'Code.exe');
const { _electron: electron } = createRequire(path.join(EXT, '..', 'ui-components', 'package.json'))('playwright');
const THEMES = { light: 'Default Light Modern', hc: 'Default High Contrast', dark: 'Default Dark Modern' };
const ROOT = mkdtempSync(path.join(tmpdir(), 'xi-plets-'));
mkdirSync(OUT, { recursive: true });
const check = (cond, what) => { if (!cond) throw new Error(`check failed: ${what}`); console.log(`  ok  ${what}`); };
const json = (p, v) => { mkdirSync(path.dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(v, null, 2)); };

async function connect(port) {
    const c = new Client(`ws://127.0.0.1:${port}/?role=observer`);
    await c.opened();
    let id = 0;
    return async (name, args = {}) => {
        const want = ++id;
        c.send({ type: 'cmd', id: want, name, args });
        for (;;) {
            const m = await c.nextText(180000);
            if (m.type !== 'rsp' || m.id !== want) continue;
            if (!m.ok) throw new Error(`${name}: ${m.error}`);
            return m.data;
        }
    };
}

// The example package and copies of it: newer plet (two packages, one name), a plet
// for another host API, one that throws. Each copy renames its plugin.
const project = path.join(ROOT, 'line1'), machine = path.join(ROOT, 'machine');
mkdirSync(machine);
function copyPackage(name, plugin, plet, code) {
    const to = path.join(project, 'packages', name);
    cpSync(path.join(EXT, '..', 'toolbox', '_packages', 'example_pkg'), to, { recursive: true, filter: (f) => !/[\\/]build$/.test(f) });
    const edit = (rel, fn) => { const p = path.join(to, rel), d = JSON.parse(readFileSync(p, 'utf8')); fn(d); json(p, d); };
    edit('package.json', (d) => { d.name = name; });
    edit('probe/plugin.json', (d) => { d.name = plugin; d.dll = `${plugin}.dll`; if (plet.name) d.pluginlets = [plet.name]; });
    edit('plets/min_size/pluginlet.json', (d) => Object.assign(d, plet));
    if (code) writeFileSync(path.join(to, 'plets/min_size/dist/min_size.mjs'), code);
}
copyPackage('example_pkg', 'package_probe', {});
copyPackage('line_tools', 'tool_probe', { version: '1.2.0' });
copyPackage('next_gen', 'next_probe', { name: 'next_size', version: '2.0.0', pletApi: '^2.0' });
copyPackage('broken', 'broken_probe', { name: 'bad_size' }, 'export function mount() { throw new Error("no drawing surface"); }\n');
const instances = Object.entries({
    size: ['package_probe', { min_width: 1280, min_height: 960 }],
    next: ['next_probe', { min_width: 640, min_height: 480 }],
    broken: ['broken_probe', {}],
    ctl: ['controls_demo', {}],
});
json(path.join(project, 'project.json'), { name: 'line1', script: 'inspect.cpp', plugin_dirs: ['./packages'],
    instances: instances.map(([name, [plugin]]) => ({ name, plugin })) });
for (const [name, [plugin, config]] of instances) json(path.join(project, 'instances', name, 'instance.json'), { plugin, config });

const { child, port } = await spawnBackend([`--machine-dir=${machine}`], { exe: backendExe, stdout: 'ignore', cwd: ROOT });
let app;
try {
    const settings = path.join(ROOT, 'user', 'User', 'settings.json');
    const theme = (t) => json(settings, {
        'workbench.colorTheme': THEMES[t], 'window.autoDetectColorScheme': false, 'window.autoDetectHighContrast': false,
        'xinsp2.remoteUrl': `ws://127.0.0.1:${port}`, 'window.titleBarStyle': 'custom', 'window.dialogStyle': 'custom',
        'security.workspace.trust.enabled': false, 'workbench.startupEditor': 'none', 'telemetry.telemetryLevel': 'off',
        'update.mode': 'none', 'extensions.autoUpdate': false, 'workbench.tips.enabled': false, 'chat.disableAIFeatures': true,
        'workbench.secondarySideBar.defaultVisibility': 'hidden', 'git.enabled': false, 'window.restoreWindows': 'none',
    });
    theme('dark');
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (/^(VSCODE_|ELECTRON_)/.test(k)) delete env[k];
    app = await electron.launch({ executablePath: CODE, env, timeout: 60000, args: [project, `--user-data-dir=${path.join(ROOT, 'user')}`,
        `--extensions-dir=${path.join(ROOT, 'ext')}`, `--extensionDevelopmentPath=${EXT}`, '--disable-workspace-trust', '--skip-welcome',
        '--skip-release-notes', '--disable-updates', '--disable-extensions'] });
    const win = await app.firstWindow();
    win.setDefaultTimeout(20000);
    const csp = [];
    win.on('console', (m) => { if (/Content.Security.Policy/i.test(m.text())) csp.push(m.text()); });
    await win.waitForSelector('.monaco-workbench', { timeout: 60000 });
    const size = async (w, h) => {
        await app.evaluate(({ BrowserWindow }, [a, b]) => { const bw = BrowserWindow.getAllWindows()[0]; bw.unmaximize(); bw.setContentSize(a, b); }, [w, h]);
        await sleep(700);
    };
    await size(1280, 760);
    await win.locator('.activitybar a[aria-label^="xInsp2"]').first().click({ timeout: 60000 });
    const row = (name) => win.locator(`.part.sidebar .monaco-list-row[aria-label^="${name},"]`);
    await row('size').waitFor({ timeout: 240000 });
    await sleep(3000);
    await win.keyboard.press('F1'); await win.keyboard.type('Notifications: Clear All'); await sleep(600); await win.keyboard.press('Enter');
    const page = () => win.frameLocator('iframe.webview.ready').last().frameLocator('#active-frame');
    const shots = async (file) => {
        for (const [t, width] of [['light', 1280], ['dark', 1280], ['hc', 1280], ['light', 720], ['dark', 720]]) {
            theme(t); await size(width, 760); await sleep(1300);
            await win.screenshot({ path: path.join(OUT, `vscode_${file}_${t}_${width > 800 ? 'wide' : 'narrow'}.png`) });
        }
        theme('dark'); await size(1280, 760);
    };
    const open = async (name) => { await row(name).click(); await page().getByRole('heading', { name, exact: true }).waitFor(); };
    const close = async () => { await page().locator('h1').click(); await win.keyboard.press('Control+W'); await sleep(600); };
    const cmd = await connect(port);

    await open('size');
    const width = page().getByLabel('Minimum width (px)');
    await width.waitFor();
    check(await width.inputValue() === '1280', "the package's plet runs in the webview and shows the setting");
    await width.fill('1600');
    await width.press('Tab');
    for (let i = 0; i < 20 && (await cmd('get_instance_def', { name: 'size' })).min_width !== 1600; i++) await sleep(150);
    const saved = await cmd('get_instance_def', { name: 'size' });
    check(saved.min_width === 1600, `an edit is stored: ${JSON.stringify(saved)}`);

    // Which other ways of loading the page's CSP would allow (recorded in plet-host.md).
    const tried = await page().locator('body').evaluate(async () => {
        const load = (type) => import(URL.createObjectURL(new Blob(['export const a = 1;'], { type }))).then(() => 'allowed', (e) => `refused (${e.message})`);
        return load('text/javascript');
    });
    console.log(`  info  blob: import under this CSP: ${tried}`);
    await shots('package');
    await cmd('claim_control', { force: true });
    await width.fill('20');
    await width.press('Tab');
    await page().getByText('Not saved').waitFor();
    for (let i = 0; i < 20 && await width.inputValue() !== '1600'; i++) await sleep(100);
    check(await width.inputValue() === '1600', 'a refused edit is said, and the stored value comes back');
    await shots('refused');

    const cache = path.join(ROOT, 'user', 'User', 'globalStorage', JSON.parse(readFileSync(path.join(EXT, 'package.json'), 'utf8')).publisher
        + '.' + JSON.parse(readFileSync(path.join(EXT, 'package.json'), 'utf8')).name, 'plets');
    const kept = () => readdirSync(cache).sort().join(' ');
    const hash = (text) => `${createHash('sha256').update(text).digest('hex')}.mjs`;
    // Both packages with this plet (line_tools is the higher version) have the same artifact.
    const file = path.join(project, 'packages', 'line_tools', 'plets/min_size/dist/min_size.mjs');
    const code = readFileSync(file, 'utf8');
    check(kept() === hash(code), `the artifact came through the backend, once: ${kept()}`);
    const updated = code.replaceAll('Minimum width (px)', 'Smallest width (px)');
    writeFileSync(file, updated);
    await cmd('list_instances');   // what every client gets when the project was opened again
    await page().getByLabel('Smallest width (px)').waitFor();
    check(await width.count() === 0 && kept() === [hash(code), hash(updated)].sort().join(' '), 'a package update is drawn on the open page');
    await shots('updated');
    rmSync(file);
    await cmd('list_instances');
    await page().getByText('does not exist. Using min_size 1.0.0 (package example_pkg) instead').waitFor();
    check(await width.inputValue() === '1600' && readdirSync(cache).length === 2, 'its file is gone: the reason, and the other package');
    await shots('missing');
    await close();

    await open('next');
    await page().getByText('needs host API ^2.0').waitFor();
    check(await page().locator('xi-number').count() === 2, 'a plet for another host API: the reason and the automatic panel');
    await shots('api');
    await close();

    await open('broken');
    await page().getByText('no drawing surface').waitFor();
    check(await page().locator('xi-number').count() === 2, 'a plet that throws: the reason and the automatic panel');
    await shots('throws');
    await close();

    await open('ctl');
    await page().locator('xi-slider').first().waitFor();
    check(await page().locator('.xi-plet-notice').count() === 0, 'a plugin without HTML gets the bundled controls plet');
    await shots('controls');
    check(csp.length <= 1, `no CSP errors but the one provoked above: ${csp.join('\n')}`);
} catch (e) {
    await (await app?.firstWindow())?.screenshot({ path: path.join(OUT, 'failed.png') }).catch(() => {});
    throw e;
} finally {
    await app?.close().catch(() => {});
    if (child.exitCode === null) child.kill();
    await sleep(800);
    rmSync(ROOT, { recursive: true, force: true, maxRetries: 5 });
}
console.log('done');
process.exit(0);
