//
// test_xi_step.cpp — the script-side step markers (xi_step.hpp, Step Map phase 1).
//
// Host-role TU (the test_script_pack idiom): it owns the extern globals the
// script SDK headers declare, injects the real host_api (pack door) and fakes
// the run-id thunk, the result callback and the use(sink).push thunk so every
// xi.steps trace the header pushes is captured and checked.
//
// Covers:
//   1. Flat steps: executed sites once each in first-execution order, a marker
//      in an untaken branch is ABSENT, a loop collapses to one entry per site.
//   2. NG attribution: the step current at the FIRST NG verdict is "ng"; later
//      NG / OK calls do not move it; NG before any marker colours nothing.
//   3. Exception: the crashed run pushes nothing (the host would drop it); its
//      trace ("x":1, throwing step ng) is pushed first in the NEXT run's flush
//      with $seq = the crashed run id.
//   4. Misuse is loud but harmless: marker outside XI_STEP_RUN → warned once,
//      ignored; nested XI_STEP_RUN → inert + warned.
//   5. >kMaxSites distinct sites → "trunc":1, NG site still reported.
//   6. Parallel runs (8 threads) keep per-run state apart: every trace's $seq,
//      "run" and NG step match the run that produced it.
//   7. Cost: ns per marker in a 4-site loop, and ZERO heap allocations on the
//      marker path (global operator new counter).
//
#include <xi/xi_use.hpp>
#include <xi/xi_step.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_image_pool.hpp>

#include <atomic>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <mutex>
#include <new>
#include <stdexcept>
#include <string>
#include <thread>
#include <vector>

// ---- allocation counter (only counts while g_count_allocs) -----------------
static std::atomic<bool>      g_count_allocs{false};
static std::atomic<long long> g_allocs{0};
void* operator new(std::size_t n) {
    if (g_count_allocs.load(std::memory_order_relaxed)) g_allocs.fetch_add(1);
    if (void* p = std::malloc(n ? n : 1)) return p;
    throw std::bad_alloc();
}
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::printf("[test] %s\n", name)

// ---- the extern globals the script DLL normally owns -----------------------
void* g_use_exchange_fn_     = nullptr;
void* g_use_pack_process_fn_ = nullptr;
void* g_use_host_api_        = nullptr;
void* g_use_push_pack_fn_    = nullptr;
void* g_trigger_info_fn_     = nullptr;
void* g_trigger_image_fn_    = nullptr;
void* g_trigger_sources_fn_  = nullptr;
void* g_trigger_leader_fn_   = nullptr;
void* g_run_ctx_run_id_fn_     = nullptr;
void* g_run_ctx_frame_path_fn_ = nullptr;
void* g_result_fn_             = nullptr;

// ---- fakes -------------------------------------------------------------------
static thread_local long long t_run = 0;
static long long fake_run_id() { return t_run; }
static void fake_result(int, const char*) {}

struct Pushed { std::string sink, channel, trace; long long seq; };
static std::mutex          g_push_mu;
static std::vector<Pushed> g_pushed;
static const xi_pack_v1*   g_fi = nullptr;

static int fake_push(const char* name, xi_pack_handle h) {
    xi::ScriptPack p(h, g_fi, nullptr);              // borrowed view for the call
    Pushed r;
    r.sink    = name ? name : "";
    r.channel = std::string(p.get_str("$channel").value_or(""));
    r.seq     = p.get_i64("$seq").value_or(-1);
    r.trace   = std::string(p.get_str("trace").value_or(""));
    std::lock_guard<std::mutex> lk(g_push_mu);
    g_pushed.push_back(std::move(r));
    return 0;
}

static std::mutex               g_log_mu;
static std::vector<std::string> g_logs;
static void fake_log(int32_t, const char* msg) {
    std::lock_guard<std::mutex> lk(g_log_mu);
    g_logs.push_back(msg ? msg : "");
}
static int logs_containing(const char* needle) {
    std::lock_guard<std::mutex> lk(g_log_mu);
    int n = 0;
    for (auto& l : g_logs) if (l.find(needle) != std::string::npos) ++n;
    return n;
}

static std::vector<Pushed> take_pushed() {
    std::lock_guard<std::mutex> lk(g_push_mu);
    std::vector<Pushed> out;
    out.swap(g_pushed);
    return out;
}

// Status of step `name` in a trace JSON ("" = absent); counts occurrences.
static std::string status_of(const std::string& j, const std::string& name, int* count = nullptr) {
    std::string key = "{\"p\":\"" + name + "\",";
    std::string st;
    int n = 0;
    for (size_t at = j.find(key); at != std::string::npos; at = j.find(key, at + 1)) {
        ++n;
        size_t end = j.find('}', at);
        std::string obj = j.substr(at, end - at);
        st = obj.find("\"s\":\"ng\"") != std::string::npos ? "ng" : "ok";
        if (obj.find("\"x\":1") != std::string::npos) st += "+x";
    }
    if (count) *count = n;
    return st;
}

// ---- the "scripts" under test (each function = one inspect entry) ------------
static void run_basic(bool take_branch) {
    XI_STEP_RUN();
    XI_STEP("acquire");
    XI_STEP("measure");
    xi::ng(2, "too wide");                 // first NG -> "measure"
    XI_STEP("judge");
    xi::ng(3, "again");                    // later NG: does not move attribution
    xi::ok(1, "overwritten");              // verdict flips back: attribution stays
    if (take_branch) {
        XI_STEP("fallback");
    }
    for (int i = 0; i < 3; ++i) {
        XI_STEP("loop_a");
        XI_STEP("loop_b");
    }
}

static void run_throwing() {
    XI_STEP_RUN();
    XI_STEP("before");
    XI_STEP("boom");
    throw std::runtime_error("script fault");
}

static void run_ng_before_steps() {
    XI_STEP_RUN();
    xi::ng(1, "early");
    XI_STEP("after");
}

static void helper_with_nested_guard() {
    XI_STEP_RUN();                         // nested -> inert + warn
    XI_STEP("in_helper");
}
static void run_nested() {
    XI_STEP_RUN();
    XI_STEP("outer");
    helper_with_nested_guard();
}

static void unarmed_marker() { XI_STEP("orphan"); }

// ---------------------------------------------------------------------------
static void test_basic() {
    SECTION("flat steps, untaken branch absent, loop collapsed, first-NG attribution");
    t_run = 101;
    run_basic(false);
    auto p = take_pushed();
    CHECK(p.size() == 1);
    if (p.size() != 1) return;
    std::printf("       trace: %s\n", p[0].trace.c_str());
    CHECK(p[0].sink == "expose");
    CHECK(p[0].channel == "xi.steps");
    CHECK(p[0].seq == 101);
    const std::string& j = p[0].trace;
    CHECK(j.rfind("{\"v\":1,\"run\":101,\"steps\":[", 0) == 0);
    CHECK(status_of(j, "acquire") == "ok");
    CHECK(status_of(j, "measure") == "ng");
    CHECK(status_of(j, "judge") == "ok");
    CHECK(status_of(j, "fallback").empty());          // not executed -> absent
    int na = 0, nb = 0;
    CHECK(status_of(j, "loop_a", &na) == "ok");
    CHECK(status_of(j, "loop_b", &nb) == "ok");
    CHECK(na == 1 && nb == 1);                         // 3 iterations -> one entry each
    CHECK(j.find("\"f\":\"test_xi_step.cpp\"") != std::string::npos);
    // execution order
    CHECK(j.find("acquire") < j.find("measure"));
    CHECK(j.find("judge") < j.find("loop_a"));

    t_run = 102;
    run_basic(true);
    p = take_pushed();
    CHECK(p.size() == 1 && status_of(p[0].trace, "fallback") == "ok");
}

static void test_exception_carry_over() {
    SECTION("exception: crashed run pushes nothing; its trace rides the next run");
    t_run = 201;
    bool caught = false;
    try { run_throwing(); } catch (const std::runtime_error&) { caught = true; }
    CHECK(caught);                                    // the guard never swallows
    CHECK(take_pushed().empty());                     // would be dropped by the host

    t_run = 202;
    run_basic(false);
    auto p = take_pushed();
    CHECK(p.size() == 2);
    if (p.size() != 2) return;
    std::printf("       carried: %s\n", p[0].trace.c_str());
    CHECK(p[0].seq == 201);
    CHECK(p[0].trace.find("\"run\":201,\"x\":1") != std::string::npos);
    CHECK(status_of(p[0].trace, "before") == "ok");
    CHECK(status_of(p[0].trace, "boom") == "ng+x");
    CHECK(p[1].seq == 202);
    CHECK(p[1].trace.find("\"x\":1") == std::string::npos);

    t_run = 203;                                      // carried exactly once
    run_basic(false);
    CHECK(take_pushed().size() == 1);
}

static void test_ng_before_steps() {
    SECTION("NG before the first marker colours no step");
    t_run = 301;
    run_ng_before_steps();
    auto p = take_pushed();
    CHECK(p.size() == 1 && status_of(p[0].trace, "after") == "ok");
}

static void test_misuse() {
    SECTION("misuse: unarmed marker warned once + ignored; nested guard inert");
    unarmed_marker();
    unarmed_marker();
    CHECK(take_pushed().empty());
    CHECK(logs_containing("XI_STEP(\"orphan\")") == 1);

    t_run = 401;
    run_nested();
    auto p = take_pushed();
    CHECK(p.size() == 1);                             // only the outer guard flushes
    if (p.size() == 1) {
        CHECK(status_of(p[0].trace, "outer") == "ok");
        CHECK(status_of(p[0].trace, "in_helper") == "ok");   // still the outer run
    }
    CHECK(logs_containing("XI_STEP_RUN() inside an already-armed run") == 1);
}

static void test_truncation() {
    SECTION(">kMaxSites distinct sites -> trunc:1, NG site kept");
    using xi::step_detail::Site;
    static std::vector<std::string> names;
    static std::vector<Site> sites;
    names.clear(); sites.clear();
    for (int i = 0; i < 300; ++i) names.push_back("s" + std::to_string(i));
    for (int i = 0; i < 300; ++i) sites.push_back(Site{names[i].c_str(), "inspect.cpp", i + 1});
    t_run = 501;
    {
        XI_STEP_RUN();
        for (int i = 0; i < 300; ++i) {
            xi::step_detail::mark(&sites[i]);
            if (i == 290) xi::ng(1, "late");
        }
    }
    auto p = take_pushed();
    CHECK(p.size() == 1);
    if (p.size() == 1) {
        CHECK(p[0].trace.find("\"trunc\":1") != std::string::npos);
        CHECK(status_of(p[0].trace, "s290") == "ng");
        CHECK(status_of(p[0].trace, "s0") == "ok");
    }
}

static void parallel_run(long long run) {
    XI_STEP_RUN();
    XI_STEP("p0");
    if (run % 3 == 0) xi::ng(1, "p0");
    XI_STEP("p1");
    if (run % 3 == 1) xi::ng(1, "p1");
    XI_STEP("p2");
    if (run % 3 == 2) xi::ng(1, "p2");
    std::this_thread::yield();
}

static void test_parallel() {
    SECTION("8 threads x 2000 runs: per-run state never mixes");
    constexpr int kThreads = 8, kRuns = 2000;
    std::vector<std::thread> ts;
    for (int t = 0; t < kThreads; ++t)
        ts.emplace_back([t] {
            for (int i = 0; i < kRuns; ++i) {
                t_run = 1000000 + (long long)t * kRuns + i;
                parallel_run(t_run);
            }
        });
    for (auto& t : ts) t.join();
    auto p = take_pushed();
    CHECK(p.size() == (size_t)kThreads * kRuns);
    int bad = 0;
    for (auto& r : p) {
        std::string want = "p" + std::to_string(r.seq % 3);
        if (r.trace.find("\"run\":" + std::to_string(r.seq) + ",") == std::string::npos) ++bad;
        for (int k = 0; k < 3; ++k) {
            std::string nm = "p" + std::to_string(k);
            if (status_of(r.trace, nm) != (nm == want ? "ng" : "ok")) { ++bad; break; }
        }
    }
    std::printf("       %zu traces, %d mismatched\n", p.size(), bad);
    CHECK(bad == 0);
}

static void test_cost() {
    SECTION("marker cost + zero allocations on the marker path");
    constexpr int kIters = 5'000'000;          // 4 markers per iteration
    t_run = 901;
    double ns = 0;
    long long allocs = 0;
    {
        XI_STEP_RUN();
        // warm (first execution of each site appends)
        XI_STEP("w");
        g_allocs = 0;
        g_count_allocs = true;
        auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < kIters; ++i) {
            XI_STEP("c0");
            XI_STEP("c1");
            XI_STEP("c2");
            XI_STEP("c3");
        }
        auto t1 = std::chrono::steady_clock::now();
        g_count_allocs = false;
        allocs = g_allocs.load();
        ns = std::chrono::duration<double, std::nano>(t1 - t0).count() / (4.0 * kIters);
    }
    // same loop shape without markers (loop overhead reference)
    volatile int sink = 0;
    auto b0 = std::chrono::steady_clock::now();
    for (int i = 0; i < kIters; ++i) { sink = sink + 1; }
    auto b1 = std::chrono::steady_clock::now();
    double base = std::chrono::duration<double, std::nano>(b1 - b0).count() / (4.0 * kIters);
    auto p = take_pushed();
    CHECK(p.size() == 1);
    if (p.size() == 1) CHECK(status_of(p[0].trace, "c3") == "ok");
    std::printf("       XI_STEP marker: %.2f ns/marker (loop overhead ref %.2f ns), "
                "%lld heap allocations over %d markers\n", ns, base, allocs, 4 * kIters);
    CHECK(allocs == 0);
}

int main() {
    std::printf("[test] xi_step.hpp — step markers (Step Map phase 1)\n");
    xi::install_pack_abi();
    static xi_host_api api = xi::ImagePool::make_host_api();
    api.log = &fake_log;
    g_use_host_api_ = (void*)&api;
    g_fi = static_cast<const xi_pack_v1*>(api.get_interface("xi.pack", 1));
    CHECK(g_fi != nullptr);
    g_use_push_pack_fn_    = (void*)&fake_push;
    g_run_ctx_run_id_fn_   = (void*)&fake_run_id;
    g_result_fn_           = (void*)&fake_result;
    CHECK(xi::g_result_hook_ == &xi::step_detail::on_result);   // installed at load

    test_basic();
    test_exception_carry_over();
    test_ng_before_steps();
    test_misuse();
    test_truncation();
    test_parallel();
    test_cost();

    if (g_failures == 0) {
        std::printf("\nALL TESTS PASSED\n");
        return 0;
    }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
