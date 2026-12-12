//
// test_xi_step.cpp — the script-side step markers (xi_step.hpp, Step Map phase 1).
//
// Host-role TU (the test_script_pack idiom): it owns the extern globals the
// script SDK headers declare, injects the real host_api (pack door) and fakes
// the run-id / run-context thunks, the result callback and the use(sink).push
// thunk so every xi.steps trace the header pushes is captured and checked.
// Built WITH /openmp so xi::parallel_for runs the real multi-threaded region.
//
// Covers:
//   1. Flat steps: executed sites once each in first-execution order, a marker
//      in an untaken branch is ABSENT, a loop collapses to one entry per site.
//   2. Verdict attribution follows the HOST's last-write-wins rule: the step at
//      the LAST xi::result is red iff the final code is NG (< 0, above the
//      reserved band). NG-then-OK, a reserved-band code, NG before any marker →
//      no red; NG in A then NG in B → B red.
//   3. Exception (C++ and SEH): the crashed run pushes nothing; its trace ("x":1,
//      throwing step ng) is LOGGED at once (one WARN "xi.steps: run N threw in
//      step ..." line, unstaged — what the VS Code Step Map reads) and pushed
//      first in the NEXT run's flush. A huge crash trace logs the throwing step only.
//   4. Parallel code: markers / NG inside xi::parallel_for (every OMP thread,
//      incl. thread 0) neither open/move a step nor colour one; a body NG that is
//      the run's last write leaves no red step; NG after the region lands on the
//      enclosing step. Also with 4 concurrent "dispatch threads".
//   5. Misuse is loud but harmless: unarmed marker warned once + ignored; nested
//      XI_STEP_RUN inert + warned.
//   6. Truncation (> kMaxSites distinct sites): "trunc":1; an NG site AND an
//      exception site beyond the table are BOTH still reported.
//   7. Parallel runs (8 threads) keep per-run state apart.
//   8. Cost, with a heap-allocation counter on every path: armed (< kMaxSites),
//      armed truncated sites, unarmed on 8 threads. All O(1), all 0 allocations.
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
#include <deque>
#include <memory>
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

static std::atomic<int> g_failures{0};
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            g_failures.fetch_add(1);                                           \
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
// Run context: a per-run object; parallel_for re-installs the parent's pointer
// on every OMP worker via the get/set thunks, exactly like the host.
struct FakeRunCtx { long long run; };
static thread_local const void* t_ctx = nullptr;
static const void* fake_ctx_get() { return t_ctx; }
static void fake_ctx_set(const void* p) { t_ctx = p; }
static long long fake_run_id() {
    return t_ctx ? static_cast<const FakeRunCtx*>(t_ctx)->run : 0;
}
static void fake_result(int, const char*) {}

// Begin a run on this thread (what the host does before calling the entry).
struct RunScope {
    FakeRunCtx ctx;
    const void* prev;
    explicit RunScope(long long run) : ctx{run}, prev(t_ctx) { t_ctx = &ctx; }
    ~RunScope() { t_ctx = prev; }
};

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

// The one log line containing `needle` ("" if none / more than one).
static std::string the_log(const std::string& needle) {
    std::lock_guard<std::mutex> lk(g_log_mu);
    std::string hit; int n = 0;
    for (auto& l : g_logs) if (l.find(needle) != std::string::npos) { hit = l; ++n; }
    return n == 1 ? hit : std::string();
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
static int ng_count(const std::string& j) {
    int n = 0;
    for (size_t at = j.find("\"s\":\"ng\""); at != std::string::npos; at = j.find("\"s\":\"ng\"", at + 1)) ++n;
    return n;
}

// Run one "script" under a fresh run context and return the ONE pushed trace.
template <class F>
static std::string run1(long long run, F&& body) {
    { RunScope rs(run); body(); }
    auto p = take_pushed();
    CHECK(p.size() == 1);
    if (p.size() != 1) return "";
    CHECK(p[0].seq == run);
    return p[0].trace;
}

// ---- the "scripts" under test (each function = one inspect entry) ------------
static void run_basic(bool take_branch) {
    XI_STEP_RUN();
    XI_STEP("acquire");
    XI_STEP("measure");
    xi::ng(2, "too wide");                 // last write → "measure"
    XI_STEP("judge");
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

static int* volatile g_null = nullptr;
static void run_seh() {
    XI_STEP_RUN();
    XI_STEP("before_av");
    XI_STEP("av");
    *g_null = 1;                           // access violation → translated (/EHa)
}

// ---------------------------------------------------------------------------
static void test_basic() {
    SECTION("flat steps, untaken branch absent, loop collapsed");
    std::string j = run1(101, [] { run_basic(false); });
    std::printf("       trace: %s\n", j.c_str());
    CHECK(j.rfind("{\"v\":1,\"run\":101,\"steps\":[", 0) == 0);
    CHECK(status_of(j, "acquire") == "ok");
    CHECK(status_of(j, "measure") == "ng");
    CHECK(status_of(j, "judge") == "ok");
    CHECK(status_of(j, "fallback").empty());          // not executed -> absent
    int na = 0, nb = 0;
    CHECK(status_of(j, "loop_a", &na) == "ok");
    CHECK(status_of(j, "loop_b", &nb) == "ok");
    CHECK(na == 1 && nb == 1);                         // 3 iterations -> one entry each
    CHECK(j.find("\"f\":\"test_xi_step.cpp\",\"l\":") != std::string::npos);   // script-relative
    CHECK(j.find(":/") == std::string::npos && j.find("\\\\") == std::string::npos);  // no build path
    CHECK(j.find("acquire") < j.find("measure"));
    CHECK(j.find("judge") < j.find("loop_a"));
    j = run1(102, [] { run_basic(true); });
    CHECK(status_of(j, "fallback") == "ok");
}

static void test_rel_file() {
    SECTION("\"f\" is script-relative ('/'), outside the script folder -> basename only");
    using xi::step_detail::rel_offset_;
    auto rel = [](const char* f, const char* e) { return std::string(f + rel_offset_(f, e)); };
    CHECK(rel("C:\\proj\\inspect.cpp", "C:\\proj\\inspect.cpp") == "inspect.cpp");
    CHECK(rel("C:\\proj\\steps\\edge.hpp", "C:\\proj\\inspect.cpp") == "steps\\edge.hpp");
    CHECK(rel("c:/PROJ/steps/edge.hpp", "C:\\proj\\inspect.cpp") == "steps/edge.hpp");  // case + sep
    CHECK(rel("C:\\other\\util.hpp", "C:\\proj\\inspect.cpp") == "util.hpp");          // outside
    CHECK(rel("C:\\pro\\x.hpp", "C:\\proj\\inspect.cpp") == "x.hpp");                  // prefix, not folder
    CHECK(rel("/home/u/p/a.hpp", "/home/u/p/inspect.cpp") == "a.hpp");
    CHECK(rel("sub/a.hpp", "inspect.cpp") == "sub/a.hpp");                            // relative entry
    CHECK(rel("C:\\abs\\a.hpp", "inspect.cpp") == "a.hpp");
    CHECK(rel("/abs/a.hpp", "inspect.cpp") == "a.hpp");
    CHECK(rel("C:\\x\\a.hpp", nullptr) == "a.hpp");
}

static void test_verdict_semantics() {
    SECTION("verdict attribution = host last-write-wins (+ reserved band, pre-step NG)");
    std::string j = run1(150, [] {
        XI_STEP_RUN(); XI_STEP("a"); xi::ng(2, "x"); XI_STEP("b"); xi::ok(1, "back to ok");
    });
    CHECK(ng_count(j) == 0);                           // NG-then-OK: verdict OK, no red
    j = run1(151, [] {
        XI_STEP_RUN(); XI_STEP("a"); xi::ng(2, "x"); XI_STEP("b"); xi::ng(3, "y");
    });
    CHECK(status_of(j, "a") == "ok" && status_of(j, "b") == "ng");   // last NG wins
    j = run1(152, [] {
        XI_STEP_RUN(); XI_STEP("a"); xi::result(-999001, "squat");    // host → NA
    });
    CHECK(ng_count(j) == 0);
    j = run1(153, [] {
        XI_STEP_RUN(); XI_STEP("a"); xi::result(-989999, "deepest user NG");
    });
    CHECK(status_of(j, "a") == "ng");
    j = run1(154, [] { XI_STEP_RUN(); xi::ng(1, "early"); XI_STEP("after"); });
    CHECK(ng_count(j) == 0);                           // NG before any marker
    j = run1(155, [] { XI_STEP_RUN(); XI_STEP("a"); xi::ok(1); XI_STEP("b"); });
    CHECK(ng_count(j) == 0);
}

static void test_exception_carry_over() {
    SECTION("exception (C++ + SEH): crashed run pushes nothing; its trace rides the next run");
    bool caught = false;
    { RunScope rs(201); try { run_throwing(); } catch (const std::runtime_error&) { caught = true; } }
    CHECK(caught);                                    // the guard never swallows
    CHECK(take_pushed().empty());                     // would be dropped by the host
    // ... but the unstaged log copy went out immediately, once.
    std::string lg = the_log("xi.steps: run 201 ");
    std::printf("       crash log: %s\n", lg.c_str());
    CHECK(lg.rfind("xi.steps: run 201 threw in step \"boom\" (", 0) == 0);
    {
        size_t at = lg.find(" trace=");
        CHECK(at != std::string::npos);
        std::string lj = at == std::string::npos ? "" : lg.substr(at + 7);
        CHECK(lj.find("\"run\":201,\"x\":1") != std::string::npos);
        CHECK(status_of(lj, "boom") == "ng+x" && status_of(lj, "before") == "ok");
    }
    {
        RunScope rs(202);
        run_basic(false);
    }
    auto p = take_pushed();
    CHECK(p.size() == 2);
    if (p.size() == 2) {
        std::printf("       carried: %s\n", p[0].trace.c_str());
        CHECK(p[0].seq == 201);
        CHECK(p[0].trace.find("\"run\":201,\"x\":1") != std::string::npos);
        CHECK(status_of(p[0].trace, "before") == "ok");
        CHECK(status_of(p[0].trace, "boom") == "ng+x");
        CHECK(p[1].seq == 202 && p[1].trace.find("\"x\":1") == std::string::npos);
    }
    CHECK(run1(203, [] { run_basic(false); }).size() > 0);   // carried exactly once

    // SEH access violation through the translator (scripts build /EHa).
    xi::install_seh_translator();
    bool seh = false;
    { RunScope rs(204); try { run_seh(); } catch (const xi::seh_exception&) { seh = true; } }
    CHECK(seh);
    CHECK(take_pushed().empty());
    CHECK(the_log("xi.steps: run 204 threw in step \"av\" (").size() > 0);
    { RunScope rs(205); run_basic(false); }
    p = take_pushed();
    CHECK(p.size() == 2 && p[0].seq == 204 && status_of(p[0].trace, "av") == "ng+x" &&
          status_of(p[0].trace, "before_av") == "ok");
    // Thrown before any marker: still logged, "before any step", empty steps.
    { RunScope rs(206); try { XI_STEP_RUN(); throw std::runtime_error("early"); } catch (...) {} }
    CHECK(the_log("xi.steps: run 206 threw before any step trace={\"v\":1,\"run\":206,\"x\":1,\"steps\":[]}").size() > 0);
    take_pushed();
    { RunScope rs(207); run_basic(false); }        // flushes 206's carried copy
    take_pushed();
}

static void run_parallel_body(int ng_index, bool ng_after) {
    XI_STEP_RUN();
    XI_STEP("outer");
    xi::parallel_for(64, [ng_index](int i) {
        XI_STEP("body");                               // parallel code: not attributed
        if (i == ng_index) xi::ng(4, "body ng");
    });
    if (ng_after) xi::ng(5, "after region");          // open step must still be "outer"
    XI_STEP("tail");
}

static void test_parallel_for() {
    SECTION("parallel_for: body markers/NG never attributed (any OMP thread, incl. 0)");
    for (int idx : {0, 31, 63}) {                      // index 0 ⇒ typically OMP thread 0
        std::string j = run1(300 + idx, [idx] { run_parallel_body(idx, false); });
        CHECK(status_of(j, "body").empty());           // never listed
        CHECK(ng_count(j) == 0);                       // last write came from the body
        CHECK(status_of(j, "outer") == "ok" && status_of(j, "tail") == "ok");
    }
    std::string j = run1(310, [] { run_parallel_body(0, true); });
    CHECK(status_of(j, "outer") == "ng");              // cur not moved by body markers
    CHECK(status_of(j, "tail") == "ok");
    j = run1(311, [] {                                 // body NG, then OK on the inspect thread
        XI_STEP_RUN(); XI_STEP("a");
        xi::parallel_for(8, [](int) { xi::ng(1, "w"); });
        xi::ok(1);
    });
    CHECK(ng_count(j) == 0);
    CHECK(logs_containing("XI_STEP(\"body\")") == 1);  // warned once per site
    std::printf("       %s\n", j.c_str());

    SECTION("4 concurrent dispatch threads, each run doing parallel_for");
    constexpr int kThreads = 4, kRuns = 200;
    std::atomic<int> bad{0}, total{0};
    std::vector<std::thread> ts;
    for (int t = 0; t < kThreads; ++t)
        ts.emplace_back([t, &bad, &total] {
            for (int i = 0; i < kRuns; ++i) {
                long long run = 400000 + (long long)t * kRuns + i;
                {
                    RunScope rs(run);
                    XI_STEP_RUN();
                    XI_STEP("q_a");
                    xi::parallel_for(16, [run](int k) {
                        XI_STEP("q_body");
                        if (run % 2 == 0 && k == 5) xi::ng(1, "body");
                    });
                    if (run % 3 == 0) xi::ng(2, "q_a ng");     // after the region → q_a
                    XI_STEP("q_b");
                    if (run % 3 == 1) xi::ng(3, "q_b ng");
                }
                (void)total;
            }
        });
    for (auto& t : ts) t.join();
    for (auto& r : take_pushed()) {
        ++total;
        long long run = r.seq;
        // Last attributable write wins unless the body wrote after it — body runs
        // BEFORE q_a's NG and q_b's NG, so: run%3==0 → q_a, run%3==1 → q_b,
        // run%3==2 → body NG last (run even) or none → no red.
        std::string want = run % 3 == 0 ? "q_a" : run % 3 == 1 ? "q_b" : "";
        bool ok = r.trace.find("\"run\":" + std::to_string(run) + ",") != std::string::npos &&
                  status_of(r.trace, "q_body").empty() &&
                  ng_count(r.trace) == (want.empty() ? 0 : 1) &&
                  (want.empty() || status_of(r.trace, want) == "ng");
        if (!ok) { if (bad < 3) std::printf("       BAD %s\n", r.trace.c_str()); ++bad; }
    }
    std::printf("       %d traces, %d mismatched\n", total.load(), bad.load());
    CHECK(total == kThreads * kRuns);
    CHECK(bad == 0);
}

static void unarmed_marker() { XI_STEP("orphan"); }
static void helper_with_nested_guard() {
    XI_STEP_RUN();                         // nested -> inert + warn
    XI_STEP("in_helper");
}

static void test_misuse() {
    SECTION("misuse: unarmed marker warned once + ignored; nested guard inert");
    unarmed_marker();
    unarmed_marker();
    CHECK(take_pushed().empty());
    CHECK(logs_containing("XI_STEP(\"orphan\")") == 1);
    std::string j = run1(501, [] { XI_STEP_RUN(); XI_STEP("outer"); helper_with_nested_guard(); });
    CHECK(status_of(j, "outer") == "ok");
    CHECK(status_of(j, "in_helper") == "ok");          // still the outer run
    CHECK(logs_containing("XI_STEP_RUN() inside an already-armed run") == 1);
}

// Synthetic sites (Site is non-movable: keep them in a deque).
static std::deque<std::string>          g_names;
static std::deque<xi::step_detail::Site> g_sites;
static xi::step_detail::Site& synth_site(int i) {
    g_names.push_back("t" + std::to_string(i));
    return g_sites.emplace_back(g_names.back().c_str(), "inspect.cpp", 10000 + i);
}

static void test_truncation() {
    SECTION("> kMaxSites distinct sites -> trunc:1, NG + exception sites beyond the table kept");
    constexpr int kN = xi::step_detail::kMaxSites + 80;
    std::vector<xi::step_detail::Site*> s;
    for (int i = 0; i < kN; ++i) s.push_back(&synth_site(i));
    int ng_i = kN - 20, x_i = kN - 5;                  // both beyond the slot table
    bool caught = false;
    {
        RunScope rs(601);
        try {
            XI_STEP_RUN();
            for (int i = 0; i < kN; ++i) {
                xi::step_detail::mark(s[i]);
                if (i == ng_i) xi::ng(1, "late");
                if (i == x_i) throw std::runtime_error("late throw");
            }
        } catch (const std::runtime_error&) { caught = true; }
    }
    CHECK(caught);
    CHECK(take_pushed().empty());
    {   // the crash log is bounded: throwing step only, "trunc":1
        std::string lg = the_log("xi.steps: run 601 ");
        CHECK(lg.size() > 0 && lg.size() < xi::step_detail::kCrashLogMax);
        CHECK(lg.find("\"trunc\":1") != std::string::npos);
        CHECK(status_of(lg.substr(lg.find(" trace=") + 7), "t" + std::to_string(x_i)) == "ng+x");
    }
    { RunScope rs(602); run_basic(false); }
    auto p = take_pushed();
    CHECK(p.size() == 2);
    if (p.size() == 2) {
        const std::string& j = p[0].trace;
        CHECK(p[0].seq == 601);
        CHECK(j.find("\"trunc\":1") != std::string::npos);
        CHECK(status_of(j, "t" + std::to_string(ng_i)) == "ng");
        CHECK(status_of(j, "t" + std::to_string(x_i)) == "ng+x");
        CHECK(status_of(j, "t0") == "ok");
        CHECK(status_of(j, "t" + std::to_string(kN - 1)).empty());   // beyond table, not NG
    }
}

static void test_isolation_threads() {
    SECTION("8 threads x 2000 runs: per-run state never mixes");
    constexpr int kThreads = 8, kRuns = 2000;
    std::vector<std::thread> ts;
    for (int t = 0; t < kThreads; ++t)
        ts.emplace_back([t] {
            for (int i = 0; i < kRuns; ++i) {
                long long run = 1000000 + (long long)t * kRuns + i;
                RunScope rs(run);
                XI_STEP_RUN();
                XI_STEP("p0");
                if (run % 3 == 0) xi::ng(1, "p0");
                XI_STEP("p1");
                if (run % 3 == 1) xi::ng(1, "p1");
                XI_STEP("p2");
                if (run % 3 == 2) xi::ng(1, "p2");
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

#if defined(_MSC_VER)
#define XI_TEST_NOINLINE __declspec(noinline)
#else
#define XI_TEST_NOINLINE __attribute__((noinline))
#endif
static XI_TEST_NOINLINE void armed_loop(int n) {
    for (int i = 0; i < n; ++i) { XI_STEP("c0"); XI_STEP("c1"); XI_STEP("c2"); XI_STEP("c3"); }
}
static void warm_cost_sites() {            // assign c0..c3 their slots early
    { RunScope rs(900); XI_STEP_RUN(); armed_loop(1); }
    take_pushed();
}

static void test_cost() {
    SECTION("marker cost on every path, with a heap-allocation counter");
    constexpr int kIters = 5'000'000;
    long long allocs = 0;
    std::vector<Pushed> p0;

    // (a) armed, sites inside the slot table (4-site loop; slots assigned by
    //     warm_cost_sites() before the truncation test filled the table)
    double ns_armed = 0;
    {
        RunScope rs(901);
        XI_STEP_RUN();
        armed_loop(2);
        g_allocs = 0; g_count_allocs = true;
        auto t0 = std::chrono::steady_clock::now();
        armed_loop(kIters);
        auto t1 = std::chrono::steady_clock::now();
        g_count_allocs = false; allocs += g_allocs.load();
        ns_armed = std::chrono::duration<double, std::nano>(t1 - t0).count() / (4.0 * kIters);
    }
    p0 = take_pushed();
    CHECK(p0.size() == 1 && p0[0].trace.find("\"trunc\"") == std::string::npos &&
          status_of(p0[0].trace, "c3") == "ok");

    // (b) armed, sites BEYOND the slot table (the run is truncated)
    std::vector<xi::step_detail::Site*> extra;
    for (int i = 0; i < 4; ++i) extra.push_back(&synth_site(90000 + i));
    double ns_trunc = 0;
    {
        RunScope rs(902);
        XI_STEP_RUN();
        for (auto* s : extra) xi::step_detail::mark(s);   // assign (all beyond the table)
        CHECK(extra[0]->idx.load() == xi::step_detail::kMaxSites);
        g_allocs = 0; g_count_allocs = true;
        auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < kIters; ++i)
            for (auto* s : extra) xi::step_detail::mark(s);
        auto t1 = std::chrono::steady_clock::now();
        g_count_allocs = false; allocs += g_allocs.load();
        ns_trunc = std::chrono::duration<double, std::nano>(t1 - t0).count() / (4.0 * kIters);
    }
    auto p = take_pushed();
    CHECK(p.size() == 1 && p[0].trace.find("\"trunc\":1") != std::string::npos);

    // (c) unarmed markers on 8 threads (after the one-time warning)
    unarmed_marker();                                  // warn now, outside the window
    constexpr int kThreads = 8, kPer = 2'000'000;
    g_allocs = 0; g_count_allocs = true;
    auto t0 = std::chrono::steady_clock::now();
    {
        std::vector<std::thread> ts;
        for (int t = 0; t < kThreads; ++t)
            ts.emplace_back([] { for (int i = 0; i < kPer; ++i) unarmed_marker(); });
        for (auto& t : ts) t.join();
    }
    auto t1 = std::chrono::steady_clock::now();
    g_count_allocs = false;
    long long thread_allocs = g_allocs.load();        // std::thread creation itself allocates
    double ns_unarmed = std::chrono::duration<double, std::nano>(t1 - t0).count() / kPer;  // per marker per thread
    CHECK(take_pushed().empty());

    std::printf("       armed (<kMaxSites):   %.2f ns/marker\n", ns_armed);
    std::printf("       armed, truncated:     %.2f ns/marker\n", ns_trunc);
    std::printf("       unarmed, 8 threads:   %.2f ns/marker (wall per thread, %d markers each)\n",
                ns_unarmed, kPer);
    std::printf("       heap allocations on the armed paths: %lld; unarmed window: %lld "
                "(<= %d expected from creating %d std::threads)\n",
                allocs, thread_allocs, 2 * kThreads, kThreads);
    CHECK(allocs == 0);
    CHECK(thread_allocs <= 2 * kThreads);             // markers themselves: 0
}

// A second observer must not replace the step map's (the old single slot did,
// silently); registration is idempotent and bounded.
static std::atomic<int> g_obs_calls{0};
static void obs_a(int) { g_obs_calls.fetch_add(1); }
static void obs_b(int) { g_obs_calls.fetch_add(10); }
static void obs_c(int) { g_obs_calls.fetch_add(100); }
static void test_result_observers() {
    SECTION("xi::result observers: a 2nd header adds, never replaces; idempotent; bounded");
    using namespace xi::detail;
    CHECK(add_result_observer(&obs_a));
    CHECK(add_result_observer(&obs_a));                          // idempotent
    CHECK(g_result_observers[0].load() == &xi::step_detail::on_result);   // still there
    CHECK(add_result_observer(&obs_b));
    CHECK(add_result_observer(&obs_c));                          // 4 of 4 used
    CHECK(!add_result_observer(+[](int) {}));                    // full → false, nothing replaced
    g_obs_calls = 0;
    xi::ok(1);
    CHECK(g_obs_calls == 111);                                   // every observer, once
    std::string j = run1(140, [] { XI_STEP_RUN(); XI_STEP("obs"); xi::ng(1, "x"); });
    CHECK(status_of(j, "obs") == "ng");                          // the step map still sees it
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
    g_run_ctx_get_fn_      = (void*)&fake_ctx_get;
    g_run_ctx_set_fn_      = (void*)&fake_ctx_set;
    g_result_fn_           = (void*)&fake_result;
    CHECK(xi::step_detail::hook_installed_);                     // registered at load
    CHECK(xi::detail::g_result_observers[0].load() == &xi::step_detail::on_result);
    test_result_observers();

    warm_cost_sites();
    test_basic();
    test_rel_file();
    test_verdict_semantics();
    test_exception_carry_over();
    test_parallel_for();
    test_misuse();
    test_isolation_threads();
    test_truncation();                     // fills the slot table: keep it late
    test_cost();

    if (g_failures == 0) {
        std::printf("\nALL TESTS PASSED\n");
        return 0;
    }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures.load());
    return 1;
}
