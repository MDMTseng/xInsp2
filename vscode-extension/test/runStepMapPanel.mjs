// Launcher for the step map panel E2E (P2b): test/e2e/step_map_panel.cjs.
// Opens qa/qa_steps, opens the Step Map panel, checks the ready/init
// handshake, reveal, the layout sidecar write and the view state the panel
// reports to the host (focus / select / playhead), and screenshots it.
// Runs once per UI language (D14; STEP_MAP_LANG=zh-TW|en picks one).
import { runTests } from '@vscode/test-electron';
import { stepMapLangs } from './stepMapLangs.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(__dirname, '..');
const testRunner   = resolve(__dirname, 'e2e', 'index.cjs');
const workspace    = resolve(__dirname, '..', '..', 'qa');

process.env.XINSP2_E2E_SUITE = 'step_map_panel';

const localVSCode = 'C:\\Users\\TRS001\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe';
const vscodeExecutablePath = existsSync(localVSCode) ? localVSCode : undefined;

for (const lang of stepMapLangs()) {
    process.env.STEP_MAP_LANG = lang;
    try {
        await runTests({
            vscodeExecutablePath,
            extensionDevelopmentPath: extensionDir,
            extensionTestsPath: testRunner,
            launchArgs: [workspace, '--disable-extensions'],
        });
        console.log(`Step map panel E2E PASSED (${lang})`);
    } catch (err) {
        console.error(`Step map panel E2E FAILED (${lang}):`, err);
        process.exit(1);
    }
}
