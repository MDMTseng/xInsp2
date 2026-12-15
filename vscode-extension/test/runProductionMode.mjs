// Launcher of test/e2e/production_mode.cjs: VS Code with the extension and a Release backend,
// on a temporary copy of toolbox/mock_camera/example.
import { runTests } from '@vscode/test-electron';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { existsSync, cpSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const iso = mkdtempSync(join(tmpdir(), 'xi_prodmode_'));
cpSync(resolve(here, '../../toolbox/mock_camera/example'), iso, { recursive: true });
process.env.XINSP2_E2E_SUITE = 'production_mode';
const local = join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Microsoft VS Code', 'Code.exe');
let failed = false;
try {
    await runTests({
        vscodeExecutablePath: existsSync(local) ? local : undefined,
        extensionDevelopmentPath: resolve(here, '..'), extensionTestsPath: resolve(here, 'e2e', 'index.cjs'),
        launchArgs: [iso, '--disable-extensions'],
    });
} catch (err) { console.error('production mode E2E FAILED:', err); failed = true; }
rmSync(iso, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
