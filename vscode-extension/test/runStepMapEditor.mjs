// Launcher for the step map editor-side E2E (test/e2e/step_map_editor.cjs):
// CodeLens, gutter marks, selected / replay bars, cursor → select, reveal.
// Makes a throwaway workspace with the template sample as inspect.cpp and a
// remoteUrl on a dead port (no backend is spawned or attached). Build first:
//   npm run build && node test/runStepMapEditor.mjs
// Env: STEP_MAP_SHOTS_DIR (default docs/screenshots/step_map), STEP_MAP_NO_SHOTS=1,
// STEP_MAP_LANG=zh-TW|en (D14; unset: once per language, a fresh workspace each).
import { runTests } from '@vscode/test-electron';
import { stepMapLangs } from './stepMapLangs.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { existsSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const extensionDir = resolve(__dirname, '..');
const testRunner   = resolve(__dirname, 'e2e', 'index.cjs');
const fixture      = resolve(__dirname, '..', '..', 'protocol', 'fixtures', 'step-map', 'template-sample', 'scenario.cpp');

let code = 0;
for (const lang of stepMapLangs()) {
const ws = mkdtempSync(join(tmpdir(), 'xi_stepmap_editor_'));
copyFileSync(fixture, join(ws, 'inspect.cpp'));
mkdirSync(join(ws, '.vscode'));
writeFileSync(join(ws, '.vscode', 'settings.json'), JSON.stringify({
    'xinsp2.remoteUrl': 'ws://127.0.0.1:9',        // dead port: never spawn, never attach
    'xinsp2.stepMap.language': lang,               // D14: the suite's language (it flips once to the other)
    'editor.minimap.enabled': false,
    'editor.stickyScroll.enabled': false,
    'workbench.startupEditor': 'none',
    'workbench.tips.enabled': false,
    'security.workspace.trust.enabled': false,
    'editor.fontSize': 14,
}, null, 2));

process.env.XINSP2_E2E_SUITE = 'step_map_editor';
process.env.STEP_MAP_LANG = lang;
const localVSCode = 'C:\\Users\\TRS001\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe';
const vscodeExecutablePath = existsSync(localVSCode) ? localVSCode : undefined;

try {
    await runTests({
        vscodeExecutablePath,
        extensionDevelopmentPath: extensionDir,
        extensionTestsPath: testRunner,
        launchArgs: [ws, '--disable-extensions', '--disable-workspace-trust', '--skip-welcome', '--skip-release-notes'],
    });
    console.log(`Step map editor E2E PASSED (${lang})`);
} catch (err) {
    console.error(`Step map editor E2E FAILED (${lang}):`, err);
    code = 1;
} finally {
    try { rmSync(ws, { recursive: true, force: true }); } catch { /* locked: leave it */ }
}
if (code) break;
}
process.exit(code);
