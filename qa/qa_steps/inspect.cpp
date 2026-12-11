// qa_steps — e2e for the Step Map phase-1 markers (backend/include/xi/xi_step.hpp).
//
// Sequential cases (cmd:run, one at a time; k = call count):
//   k=0  OK      acquire, measure, helper (header), judge -> all "ok"; the
//                "fallback" marker sits in an untaken branch -> absent
//   k=1  NG      xi::ng(2) inside "measure" -> measure "ng", others "ok"
//   k=2  THROW   throws inside "explode" -> run_result XI_SYS_CRASHED; the
//                trace is carried to the next run ("x":1, explode "ng")
//   k=3  OK      flushes the carried crash trace first, then its own
//   k=4  BENCH   times 1,000,000 markers in-script; ns/marker in the verdict msg
// Then (k>=5) PARALLEL: driven by `start` on 4 dispatch threads; the NG step is
// chosen by run_id % 3 so the driver can check every trace against its own $seq.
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
        XI_STEP("bench_a");
        XI_STEP("bench_b");
    }
    auto t1 = std::chrono::steady_clock::now();
    double ns = std::chrono::duration<double, std::nano>(t1 - t0).count() / (2.0 * kIters);
    xi::ok(1, "ns_per_marker=" + std::to_string(ns));
}

XI_INSPECT_ENTRY(t, frame) {
    XI_STEP_RUN();
    (void)t; (void)frame;
    int k = g_calls.fetch_add(1);

    if (k >= 5) {                                   // PARALLEL phase
        long long r = xi::run_id();
        XI_STEP("p_first");
        if (r % 3 == 0) xi::ng(1, "p_first");
        std::this_thread::sleep_for(std::chrono::microseconds(200 + (r % 7) * 300));
        XI_STEP("p_second");
        if (r % 3 == 1) xi::ng(1, "p_second");
        XI_STEP("p_third");
        if (r % 3 == 2) xi::ng(1, "p_third");
        return;
    }

    XI_STEP("acquire");
    if (k == 4) { XI_STEP("bench"); bench_markers(); return; }
    if (k < 0) {
        XI_STEP("fallback");                        // never runs -> grey
    }
    XI_STEP("measure");
    if (k == 1) xi::ng(2, "too wide");
    if (k == 2) {
        XI_STEP("explode");
        throw std::runtime_error("deliberate step fault");
    }
    qa_helper_step();
    XI_STEP("judge");
    if (k != 1) xi::ok(1, "clean");
}
