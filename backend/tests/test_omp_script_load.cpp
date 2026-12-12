//
// test_omp_script_load.cpp — regression for the OpenMP loader-lock deadlock.
//
// A script DLL built with /openmp and a thread cap >= 2 used to hang inside
// LoadLibraryExA: the B2 pool warmup (`#pragma omp parallel`) ran from a
// namespace-scope initializer in xi_script_support.hpp, i.e. in DllMain under
// the loader lock; vcomp's new workers block on that lock for
// DLL_THREAD_ATTACH while the master waits for them at the join barrier.
// The warmup is now the optional export xi_script_omp_warmup, which
// xi::script::load_script calls after LoadLibraryExA returns.
//
// Drives the REAL loader against omp_load_probe (built like a cap-4 script).
// The load runs on a worker thread with a bounded wait: a deadlock is reported
// as a FAIL + hard exit instead of hanging ctest (a deadlocked thread cannot be
// joined). Then unloads with the pool alive (vcomp must stay pinned), and checks
// the pool workers' SEH translator is the host's (still mapped): a hardware
// fault on a worker after the unload is caught, not a nested AV. vcomp keeps a
// separate worker pool per master thread, so load, unload and that check all
// run on the loader thread (the pool the warmup touched).
//
#include <xi/xi_script_loader.hpp>
#include <xi/xi_seh.hpp>

#include <eh.h>
#include <omp.h>

#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <cstdlib>
#include <mutex>
#include <string>
#include <thread>

#ifndef OMP_LOAD_PROBE_DLL
#define OMP_LOAD_PROBE_DLL "omp_load_probe.dll"
#endif

#define CHECK(expr)                                                  \
    do {                                                             \
        if (!(expr)) {                                               \
            std::fprintf(stderr, "FAIL %s:%d: %s\n",                 \
                __FILE__, __LINE__, #expr);                          \
            std::fflush(stderr);                                     \
            std::_Exit(1);                                           \
        }                                                            \
    } while (0)

// Runs a parallel region on the CALLING thread's vcomp pool (after the script
// is unloaded) and, on every worker (not thread 0), checks the per-thread SEH
// translator is the host's and that a hardware fault is caught through it.
// A foreign translator is never invoked (it may point into the freed DLL).
struct PoolCheck { int workers = 0, caught = 0, foreign = 0; };
static PoolCheck check_pool_translators() {
    PoolCheck pc;
    #pragma omp parallel num_threads(4)
    {
        if (omp_get_thread_num() != 0) {
            auto prev = _set_se_translator(nullptr);
            _set_se_translator(prev);
            bool host = (prev == &xi::seh_translator);
            bool ok_catch = false;
            if (host) {
                try {
                    volatile int* p = nullptr;
                    *p = 1;
                } catch (const xi::seh_exception&) {
                    ok_catch = true;
                }
            }
            #pragma omp critical
            {
                ++pc.workers;
                if (!host) ++pc.foreign;
                if (ok_catch) ++pc.caught;
            }
        }
    }
    return pc;
}

int main() {
    std::mutex mu;
    std::condition_variable cv;
    bool done = false, ok = false;
    std::string err;
    int max_threads = -1, team = -1;
    bool has_warmup = false;
    PoolCheck pc;

    std::thread loader([&] {
        std::string e;
        xi::script::LoadedScript s;
        bool r = xi::script::load_script(OMP_LOAD_PROBE_DLL, s, e);
        int mt = -1, tm = -1;
        bool hw = false;
        PoolCheck c;
        if (r) {
            using IntFn = int (*)(void);
            auto h = static_cast<HMODULE>(s.handle);
            hw = GetProcAddress(h, "xi_script_omp_warmup") != nullptr;
            if (auto f = reinterpret_cast<IntFn>(GetProcAddress(h, "omp_probe_max_threads"))) mt = f();
            if (auto f = reinterpret_cast<IntFn>(GetProcAddress(h, "omp_probe_team_size")))   tm = f();
            // Unload while the vcomp pool threads are alive: without the loader
            // pinning vcomp140.dll this FreeLibrary drops the runtime from under
            // its parked workers and the process dies with an access violation.
            xi::script::unload_script(s);
            c = check_pool_translators();
        }
        std::lock_guard<std::mutex> lk(mu);
        ok = r; err = e; max_threads = mt; team = tm; has_warmup = hw; pc = c;
        done = true;
        cv.notify_all();
    });

    {
        std::unique_lock<std::mutex> lk(mu);
        if (!cv.wait_for(lk, std::chrono::seconds(30), [&] { return done; })) {
            std::fprintf(stderr,
                "FAIL: load_script(%s) did not return within 30 s — script DLL load "
                "deadlocked (OpenMP parallel region under the loader lock)\n",
                OMP_LOAD_PROBE_DLL);
            std::fflush(stderr);
            // The loader thread is stuck in DllMain holding the loader lock, so it
            // cannot be joined and even _Exit/ExitProcess would block on that
            // lock (DLL_PROCESS_DETACH) — terminate outright.
            TerminateProcess(GetCurrentProcess(), 1);
        }
    }
    loader.join();

    if (!ok) std::fprintf(stderr, "load_script error: %s\n", err.c_str());
    CHECK(ok);
    CHECK(has_warmup);          // the support header exports the warmup under /openmp
    std::fprintf(stderr, "omp max_threads=%d team=%d\n", max_threads, team);
    CHECK(max_threads == 4);    // cap applied at load (XI_OMP_MAX_THREADS)
    CHECK(team >= 1 && team <= 4);
    std::fprintf(stderr, "post-unload pool workers=%d caught=%d foreign_translator=%d\n",
                 pc.workers, pc.caught, pc.foreign);
    CHECK(pc.workers >= 1);
    CHECK(pc.foreign == 0);     // workers carry the HOST's translator, not the freed DLL's
    CHECK(pc.caught == pc.workers);
    std::fprintf(stderr, "PASS test_omp_script_load\n");
    return 0;
}
