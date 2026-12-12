// qa_steps — e2e for the Step Map phase-1 markers (backend/include/xi/xi_step.hpp).
//
// Sequential cases (cmd:run, one at a time; k = call count):
//   k=0  OK      acquire, measure, helper (header), judge -> all "ok"; the
//                "fallback" marker sits in an untaken branch -> absent
//   k=1  NG      xi::ng(2) inside "measure" is the run's last verdict write
//                -> measure "ng", others "ok"
//   k=2  THROW   throws inside "explode" -> run_result XI_SYS_CRASHED; the
//                trace is carried to the next run ("x":1, explode "ng")
//   k=3  OK      flushes the carried crash trace first, then its own
//   k=4  BENCH   times 1,000,000 markers in-script; ns/marker in the verdict msg
//   k=5  PF      xi::parallel_for whose body has a marker and sets NG on item 0
//                as the run's LAST write -> "pf_body" absent, no red step. This
//                project builds without /openmp, so the body runs serially ON
//                THIS (inspect) thread — the strictest case: still not
//                attributed. The multi-threaded OpenMP path is covered by the
//                /openmp-built ctest xi_step.
//   k=6  PF+NG   same body, then xi::ng after the region -> "pf_outer" red
//   k=7  NG->OK  xi::ng in "measure", then xi::ok in "judge" -> no red (the
//                host's last-write-wins verdict is OK)
// Then (k>=8) PARALLEL: driven by `start` on 4 dispatch threads, each run doing a
// parallel_for; the NG step is chosen by run_id % 3 so the driver can check every
// trace against its own $seq.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_step.hpp>
#include "inspect_steps.hpp"

#include <atomic>
#include <chrono>
#include <stdexcept>
#include <string>
#include <thread>

static std::atomic<int> g_calls{0};

static void bench_markers() {
    constexpr int kIters = 500000;                 // 2 markers per iteration
    auto t0 = std::chrono::steady_clock::now();
    for (int i = 0; i < kIters; ++i) {
        XI_STEP("bench/a");
        XI_STEP("bench/b");
    }
    auto t1 = std::chrono::steady_clock::now();
    double ns = std::chrono::duration<double, std::nano>(t1 - t0).count() / (2.0 * kIters);
    xi::ok(1, "ns_per_marker=" + std::to_string(ns));
}

static void pf_case(bool ng_after) {
    XI_STEP("pf_outer");
    xi::parallel_for(32, [](int i) {
        XI_STEP("pf_body");                         // parallel code: never attributed
        if (i == 0) xi::ng(4, "pf body");
    });
    if (ng_after) xi::ng(6, "after the region");
}

XI_INSPECT_ENTRY(t, frame) {
    XI_STEP_RUN();
    (void)t; (void)frame;
    int k = g_calls.fetch_add(1);

    if (k >= 8) {                                   // PARALLEL phase
        long long r = xi::run_id();
        XI_STEP("parallel/first");
        xi::parallel_for(8, [r](int i) {
            XI_STEP("parallel/body");
            if (r % 2 == 0 && i == 3) xi::ng(9, "body");
        });
        if (r % 3 == 0) xi::ng(1, "parallel/first");
        std::this_thread::sleep_for(std::chrono::microseconds(200 + (r % 7) * 300));
        XI_STEP("parallel/second");
        if (r % 3 == 1) xi::ng(1, "parallel/second");
        XI_STEP("parallel/third");
        if (r % 3 == 2) xi::ng(1, "parallel/third");
        return;
    }
    if (k == 5 || k == 6) { pf_case(k == 6); return; }

    XI_STEP("acquire");
    if (k == 4) { XI_STEP("bench"); bench_markers(); return; }
    if (k < 0) {
        XI_STEP("fallback");                        // never runs -> grey
    }
    XI_STEP("measure");
    if (k == 1 || k == 7) xi::ng(2, "too wide");
    if (k == 2) {
        XI_STEP("explode");
        throw std::runtime_error("deliberate step fault");
    }
    qa_helper_step();
    XI_STEP("judge");
    if (k != 1) xi::ok(1, "clean");
}
