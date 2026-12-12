// tmp.mjs — throwaway project dirs under the OS temp dir that remove
// themselves when the test process exits (pass or fail). Cleanup runs at
// process exit rather than per test, because the backend that used the dir is
// only guaranteed to have released its files by then.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dirs = new Set();
let hooked = false;

/** Remove `dir` (recursively, best-effort) when this process exits. */
export function cleanupOnExit(dir) {
    dirs.add(dir);
    if (!hooked) {
        hooked = true;
        process.on('exit', () => {
            for (const d of dirs) {
                try { rmSync(d, { recursive: true, force: true, maxRetries: 3 }); } catch {}
            }
        });
    }
    return dir;
}

/** mkdtempSync(<tmpdir>/<prefix>XXXXXX), removed at process exit. */
export function tmpProject(prefix) {
    return cleanupOnExit(mkdtempSync(join(tmpdir(), prefix)));
}
