// Launcher for the step map LIVE E2E: test/e2e/step_map_live.cjs.
// The whole feature against a real backend (Release): panel + CodeLens + gutter,
// OK / NG / amber / crash / replay / stale, image shows, the D9 no-marker
// overview, in Dark Modern / Light Modern / High Contrast. Screenshots go to
// docs/screenshots/step_map/live_*.png (STEP_MAP_SHOTS_DIR overrides).
//
// The two projects (test/fixtures/step_map_live, step_map_nomarker) are copied
// to a fresh %TEMP%\xi_stepmap_live_iso so layout writes and recordings never
// touch the repo; the folder is removed afterwards.
import { runTests } from '@vscode/test-electron';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { existsSync, cpSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(__dirname, '..');
const testRunner   = resolve(__dirname, 'e2e', 'index.cjs');
const iso          = join(tmpdir(), 'xi_stepmap_live_iso');

rmSync(iso, { recursive: true, force: true });
mkdirSync(iso, { recursive: true });
for (const p of ['step_map_live', 'step_map_nomarker'])
    cpSync(resolve(__dirname, 'fixtures', p), join(iso, p), { recursive: true });

process.env.XINSP2_E2E_SUITE = 'step_map_live';
process.env.STEP_MAP_LIVE_DIR = iso;

const localVSCode = 'C:\\Users\\TRS001\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe';
const vscodeExecutablePath = existsSync(localVSCode) ? localVSCode : undefined;

let failed = false;
try {
    await runTests({
        vscodeExecutablePath,
        extensionDevelopmentPath: extensionDir,
        extensionTestsPath: testRunner,
        launchArgs: [iso, '--disable-extensions'],
    });
    console.log('Step map live E2E PASSED');
} catch (err) {
    console.error('Step map live E2E FAILED:', err);
    failed = true;
}
if (!process.env.STEP_MAP_KEEP_ISO) rmSync(iso, { recursive: true, force: true });
if (failed) process.exit(1);
