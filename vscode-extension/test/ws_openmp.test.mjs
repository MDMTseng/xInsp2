// ws_openmp.test.mjs — opt-in OpenMP for the script path.
//
// A project.json with "openmp_max_threads": N makes the script compile with
// /openmp. Regression guard for the loader-lock deadlock: the B2 pool warmup
// (a `#pragma omp parallel`) used to run from a namespace-scope initializer in
// xi_script_support.hpp, i.e. inside DllMain under the loader lock. vcomp
// workers need that lock for DLL_THREAD_ATTACH, so with a cap >= 2 the master
// waited at the join barrier forever and compile_and_load never replied. The
// warmup is now the optional export xi_script_omp_warmup, called by the host
// after LoadLibraryExA returns.
//
// We prove: compile_and_load with cap 4 REPLIES (bounded wait, not a hang) and
// a run executes the OpenMP script correctly. The script reports through
// xi::status() (retained status map, read back via cmd:status):
//   - `_OPENMP` is defined only under /openmp, and omp_get_max_threads() only
//     LINKS under /openmp (vcomp140.dll), so a successful compile is proof;
//   - an xi::parallel_for reduction returns the correct sum.

import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';

const slash = (s) => s.split('\\').join('/');

const CAP = 4;
// Generous for a cold /openmp + OpenCV-PCH compile; a deadlocked load never replies.
const COMPILE_REPLY_MS = 150000;

const PROJECT_JSON = JSON.stringify({
    name: 'omp_probe', script: 'inspect.cpp', params: [], instances: [], openmp_max_threads: CAP,
}, null, 2);

const SCRIPT = `#include <xi/xi.hpp>
#include <xi/xi_status.hpp>
#include <xi/xi_parallel.hpp>
#include <omp.h>
#include <atomic>
#include <string>
XI_SCRIPT_EXPORT
void xi_inspect_entry(int64_t){
#ifdef _OPENMP
  const int omp_macro = 1;
#else
  const int omp_macro = 0;
#endif
  const int max_threads = omp_get_max_threads();   // links only under /openmp
  const int N = 1000000;
  std::atomic<long long> sum{0};
  xi::parallel_for(N, [&](int i){ sum.fetch_add(i, std::memory_order_relaxed); });
  const int sum_ok = (sum.load() == 499999500000LL) ? 1 : 0;
  xi::status("omp=" + std::to_string(omp_macro) + " max=" + std::to_string(max_threads) +
             " sum_ok=" + std::to_string(sum_ok));
}`;

async function waitRsp(c, id, ms = 90000) {
    for (;;) { const m = await c.nextText(ms); if (m.type === 'rsp' && m.id === id) return m; }
}

test('OpenMP cap >= 2: compile_and_load returns (no loader-lock deadlock) and runs', { timeout: 240000 }, async () => {
    const dir = tmpProject('xi_omp_');
    writeFileSync(join(dir, 'project.json'), PROJECT_JSON);
    const sp = join(dir, 'inspect.cpp');
    writeFileSync(sp, SCRIPT);
    await withBackend(async (c) => {
        await c.nextText();
        c.send({ type: 'cmd', id: 1, name: 'open_project', args: { folder: slash(dir) } });
        assert.equal((await waitRsp(c, 1)).ok, true, 'open_project ok');
        // optimize:true so the compile path mirrors production (and isn't /Od)
        c.send({ type: 'cmd', id: 2, name: 'compile_and_load', args: { path: slash(sp), optimize: true } });
        const t0 = Date.now();
        let r;
        try { r = await waitRsp(c, 2, COMPILE_REPLY_MS); }
        catch (e) {
            assert.fail(`compile_and_load gave no reply in ${COMPILE_REPLY_MS} ms — script DLL load ` +
                        `deadlocked (OpenMP warmup under the loader lock?)`);
        }
        console.log(`compile_and_load replied in ${Date.now() - t0} ms`);
        assert.equal(r.ok, true, `compile ok — /openmp linked vcomp140.dll: ${JSON.stringify(r).slice(0, 400)}`);

        c.send({ type: 'cmd', id: 3, name: 'run' });
        assert.equal((await waitRsp(c, 3)).ok, true, 'run ok');
        // cmd:run is async — poll the retained status map for the script's report.
        let text;
        for (let i = 0, id = 10; i < 100 && !text; ++i, ++id) {
            c.send({ type: 'cmd', id, name: 'status' });
            const s = await waitRsp(c, id);
            for (const v of Object.values(s.data ?? {})) {
                if (typeof v?.text === 'string' && v.text.startsWith('omp=')) text = v.text;
            }
            if (!text) await sleep(100);
        }
        console.log('script status:', text);
        assert.ok(text, 'script reported via xi::status');
        assert.match(text, /omp=1/, '_OPENMP defined — /openmp was passed');
        assert.match(text, /sum_ok=1/, 'parallel_for reduction is correct');
        const max = Number(/max=(\d+)/.exec(text)[1]);
        assert.equal(max, CAP, 'cap applied at load — omp_get_max_threads == openmp_max_threads');
    });
});
