//
// test_xi_step_transport.cpp — the script side of the Step Map transport
// (backend/include/xi/xi_step_transport.hpp, work package P1; contract
// docs/roadmap/step-map-ui/contract.md §2.5, §2.6, §2.9).
//
// Host-role TU (the test_xi_step idiom): owns the extern globals the script SDK
// headers declare and fakes use(sink).exchange() as an expose that hands out a
// REAL ExposeGateWord. The end-to-end proof against the real plugins is
// qa/qa_steps; this pins the pieces deterministically:
//
//   1. run_uid "<16 hex>-<run>", one nonce per DLL.
//   2. Show paths: escaped-name compare, parse (Chinese, %XX escapes, <async>,
//      #n, ~k), wildcards and malformed paths rejected, match by site shape.
//   3. Gate (D5): steady state = ZERO exchanges and ZERO allocations; a gen bump
//      costs exactly one "subscribed" re-query; a dead word is re-acquired; a
//      sink without a gate word fails OPEN for xi.steps and CLOSED for shows.
//   4. plan_run (D3): off / summary / full_on_fail, the OK-run rate limit (NG
//      and error always sent), product path without a live subscriber.
//   5. format_diag: valid JSON (round-trips through the yyjson reader with the
//      trace intact, Unicode and control chars included), 0 when it does not
//      fit, zero allocations.
//   6. Cost: Gate::sync steady state and any_show(), ns per call.
//
#include <xi/xi_use.hpp>
#include <xi/xi_step_transport.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <new>
#include <string>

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
void* g_status_fn_             = nullptr;

// ---- a fake expose ---------------------------------------------------------
static xi::ExposeGateWord* g_word = nullptr;
static std::string         g_subscribed = "[]";   // JSON array the fake answers
static bool                g_has_gate = true;
static int                 g_gate_calls = 0, g_sub_calls = 0;

static xi::ExposeGateWord* new_word() {
    auto* w = new xi::ExposeGateWord{};
    w->magic = xi::kExposeGateMagic;
    w->dead.store(0);
    w->gen.store(1);
    return w;   // never freed, like expose's
}
static int fake_exchange(const char*, const char* cmd, char* rsp, int cap) {
    std::string r;
    if (std::strstr(cmd, "\"gate\"")) {
        ++g_gate_calls;
        if (!g_has_gate) r = "{\"count\":0}";
        else {
            char b[160];
            std::snprintf(b, sizeof b, "{\"ok\":true,\"word\":\"%llx\",\"magic\":%u,\"gen\":%llu}",
                          (unsigned long long)(uintptr_t)g_word, (unsigned)xi::kExposeGateMagic,
                          (unsigned long long)g_word->gen.load());
            r = b;
        }
    } else if (std::strstr(cmd, "\"subscribed\"")) {
        ++g_sub_calls;
        r = "{\"ok\":true,\"gen\":" + std::to_string(g_word ? g_word->gen.load() : 0) +
            ",\"subscribed\":" + g_subscribed + "}";
    } else if (std::strstr(cmd, "publish_diag")) {
        r = "{\"ok\":true,\"channel\":\"xi.steps\",\"pushed\":true}";
    } else {
        r = "{}";
    }
    if ((int)r.size() > cap) return -(int)r.size();
    std::memcpy(rsp, r.data(), r.size());
    return (int)r.size();
}
static void set_subs(const std::string& arr) {
    g_subscribed = arr;
    g_word->gen.fetch_add(1);
}

using namespace xi::step_tx;

static void test_run_uid() {
    SECTION("1. run_uid: <16 hex>-<run>, one nonce per DLL");
    char a[48], b[48];
    CHECK(format_run_uid(a, sizeof a, 7) == 18);
    CHECK(format_run_uid(b, sizeof b, 12345) > 0);
    CHECK(std::strlen(a) == 18 && a[16] == '-' && std::strcmp(a + 17, "7") == 0);
    CHECK(std::strncmp(a, b, 16) == 0);
    char tiny[8];
    CHECK(format_run_uid(tiny, sizeof tiny, 7) == 0);
}

static void test_show_paths() {
    SECTION("2. show paths: escape compare, parse, match");
    CHECK(eq_escaped("量測", "量測"));
    CHECK(eq_escaped("a/b", "a%2Fb"));
    CHECK(eq_escaped("50%", "50%25"));
    CHECK(!eq_escaped("a/b", "a/b"));
    CHECK(!eq_escaped("ab", "abc"));
    CHECK(!eq_escaped("abc", "ab"));

    ShowSub s;
    CHECK(parse_show_channel("xi.show:slot[1]/part[0]/量測", s));
    CHECK(s.scope.size() == 2 && s.scope[0] == "slot" && s.idx[0] == 1 && s.scope[1] == "part" && s.idx[1] == 0);
    CHECK(s.step == "量測" && s.k == 1 && s.dup == 1);
    CHECK(parse_show_channel("xi.show:取像#2~3", s));
    CHECK(s.scope.empty() && s.step == "取像" && s.dup == 2 && s.k == 3);
    CHECK(parse_show_channel("xi.show:<async>/a%2Fb", s));
    CHECK(s.scope.size() == 1 && s.idx[0] == -1 && s.step == "a%2Fb");
    CHECK(!parse_show_channel("xi.show:slot[*]/量測", s));   // wildcard deferred (D13)
    CHECK(!parse_show_channel("xi.show:", s));
    CHECK(!parse_show_channel("xi.steps", s));
    CHECK(!parse_show_channel("xi.show:slot/量測", s));      // scope without index
    CHECK(!parse_show_channel("xi.show:slot[1]//x", s));
    CHECK(!parse_show_channel("xi.show:x~0", s));

    CHECK(parse_show_channel("xi.show:slot[1]/part[0]/量測", s));
    const char* names[2] = {"slot", "part"};
    int idx[2] = {1, 0};
    ShowSite at{"量測", 1, 2, names, idx};
    CHECK(show_matches(s, at));
    idx[1] = 1;  CHECK(!show_matches(s, at));
    idx[1] = 0;  at.k = 2; CHECK(!show_matches(s, at));
    at.k = 1;    at.depth = 1; CHECK(!show_matches(s, at));
    at.depth = 2; at.step = "判定"; CHECK(!show_matches(s, at));
    // "#n" is not matched (the runtime cannot know it): name#2 matches the name.
    CHECK(parse_show_channel("xi.show:slot[1]/part[0]/量測#2", s));
    at.step = "量測"; CHECK(show_matches(s, at));
    // <async> ignores the index
    CHECK(parse_show_channel("xi.show:<async>/w", s));
    const char* an[1] = {"<async>"};
    int ai[1] = {42};
    CHECK(show_matches(s, ShowSite{"w", 1, 1, an, ai}));
}

static void test_gate() {
    SECTION("3. gate: zero exchanges in steady state, one re-query per gen change");
    g_word = new_word();
    g_use_exchange_fn_ = (void*)&fake_exchange;
    g_subscribed = "[\"xi.steps\",\"other\"]";
    Gate& g = gate("expose");
    CHECK(&g == &gate("expose"));
    CHECK(&g != &gate("expose2"));

    CHECK(g.steps_wanted());
    CHECK(g_gate_calls == 1 && g_sub_calls == 1);
    CHECK(g.has_word() && !g.any_show());

    // steady state: no exchange, no allocation
    g_count_allocs = true;
    g_allocs = 0;
    bool all = true;
    for (int i = 0; i < 100000; ++i) all &= g.steps_wanted();
    g_count_allocs = false;
    CHECK(all);
    CHECK(g_gate_calls == 1 && g_sub_calls == 1);
    CHECK(g_allocs == 0);

    // a change: exactly one re-query, seen by the next probe
    set_subs("[\"xi.show:slot[1]/定位\",\"xi.show:slot[*]/定位\"]");
    CHECK(!g.steps_wanted());
    CHECK(g_sub_calls == 2);
    CHECK(g.any_show());
    for (int i = 0; i < 1000; ++i) g.sync();
    CHECK(g_sub_calls == 2);
    const char* sc[1] = {"slot"};
    int ix[1] = {1};
    auto m = g.match_show(ShowSite{"定位", 1, 1, sc, ix});
    CHECK((bool)m && m.channel() == "xi.show:slot[1]/定位");
    ix[0] = 2;
    CHECK(!g.match_show(ShowSite{"定位", 1, 1, sc, ix}));   // [*] never matches (deferred)
    // a match is no allocation either (the snapshot is shared, not copied)
    ix[0] = 1;
    g_count_allocs = true;
    g_allocs = 0;
    for (int i = 0; i < 1000; ++i) { auto mm = g.match_show(ShowSite{"定位", 1, 1, sc, ix}); all &= (bool)mm; }
    g_count_allocs = false;
    CHECK(all && g_allocs == 0);
    // a held match survives a refresh (its snapshot is kept alive)
    set_subs("[\"xi.steps\"]");
    CHECK(g.steps_wanted() && !g.any_show());
    CHECK(m.channel() == "xi.show:slot[1]/定位");
    CHECK(g_sub_calls == 3);

    // the expose instance is destroyed: dead word -> re-acquire from the new one
    xi::ExposeGateWord* old = g_word;
    g_word = new_word();
    old->dead.store(1);
    old->gen.fetch_add(1);
    CHECK(g.steps_wanted());
    CHECK(g_gate_calls == 2 && g_sub_calls == 4);
    set_subs("[]");
    CHECK(!g.steps_wanted());
    CHECK(g_sub_calls == 5);

    SECTION("3b. a sink without a gate word: xi.steps fail OPEN, shows fail CLOSED");
    g_has_gate = false;
    Gate& h = gate("not_expose");
    g_subscribed = "[\"xi.show:a\"]";
    CHECK(h.steps_wanted());
    CHECK(!h.has_word() && !h.any_show());
    const int calls = g_gate_calls;
    for (int i = 0; i < 100; ++i) h.sync();
    CHECK(g_gate_calls == calls);            // retried at most once per second
    g_has_gate = true;
}

static void test_plan() {
    SECTION("4. plan_run: levels, full_on_fail, rate, product path");
    Policy p;
    Rate r;
    Plan x = plan_run(p, Outcome::ok, true, r, 0);
    CHECK(x.send() && x.live && !x.product && x.level == Level::summary);
    CHECK(x.live_level == Level::full);                   // a live viewer always gets full
    x = plan_run(p, Outcome::ok, true, r, 50'000);        // 50 ms later, 10 Hz cap
    CHECK(!x.send());
    x = plan_run(p, Outcome::ng, true, r, 60'000);        // NG: always, full
    CHECK(x.send() && x.level == Level::full);
    x = plan_run(p, Outcome::error, true, r, 61'000);
    CHECK(x.send() && x.level == Level::full);
    x = plan_run(p, Outcome::ok, true, r, 100'001);       // the slot was not consumed by NG
    CHECK(x.send());
    x = plan_run(p, Outcome::ok, false, r, 500'000);      // nobody: nothing, no slot used
    CHECK(!x.send());
    x = plan_run(p, Outcome::ok, true, r, 200'002);
    CHECK(x.send());
    p.full_on_fail = false;
    x = plan_run(p, Outcome::ng, true, r, 0);
    CHECK(x.send() && x.level == Level::summary);
    p.level = Level::off;
    CHECK(!plan_run(p, Outcome::ng, true, r, 0).send());   // off sends nothing at all
    p.level = Level::full;
    p.ok_max_hz = 0;
    Rate r2;
    for (int i = 0; i < 5; ++i) CHECK(plan_run(p, Outcome::ok, true, r2, i).send());   // unlimited
    p.product_sink = "rec";
    x = plan_run(p, Outcome::ok, false, r2, 9);
    CHECK(x.send() && x.product && !x.live && x.level == Level::full);
    CHECK(x.live_level == Level::off);                    // nobody live: nothing built for it
    p.product_sink = "";
    CHECK(!plan_run(p, Outcome::ok, false, r2, 10).send());
}

static void test_diag() {
    SECTION("5. format_diag: valid JSON, no allocation, 0 when it does not fit");
    const std::string trace = "{\"schema\":\"xi.trace/1\",\"sites\":[[0,3,\"量\\\"測\\n\",-1]],\"crashed\":1}\x01";
    static char buf[4096];
    g_count_allocs = true;
    g_allocs = 0;
    const size_t n = format_diag(buf, sizeof buf, trace, 42, "00ff-42");
    g_count_allocs = false;
    CHECK(n > 0 && g_allocs == 0 && std::strlen(buf) == n);
    auto j = xi::Json::parse(std::string(buf, n));
    CHECK(j.valid());
    CHECK(j["command"].as_string() == "publish_diag" && j["channel"].as_string() == "xi.steps");
    CHECK(j["seq"].as_int(0) == 42);
    CHECK(j["values"]["trace"].as_string() == trace);
    CHECK(j["values"]["run_uid"].as_string() == "00ff-42");
    char small[40];
    CHECK(format_diag(small, sizeof small, trace, 42, "x") == 0);
    char reply[64];
    CHECK(publish_diag("expose", buf, reply, (int)sizeof reply));
}

static void test_cost() {
    SECTION("6. cost: Gate::sync steady state, any_show()");
    Gate& g = gate("expose");
    g.sync();
    constexpr int N = 5'000'000;
    auto t0 = std::chrono::steady_clock::now();
    for (int i = 0; i < N; ++i) g.sync();
    auto t1 = std::chrono::steady_clock::now();
    volatile bool any = false;
    for (int i = 0; i < N; ++i) any = any | g.any_show();
    auto t2 = std::chrono::steady_clock::now();
    const double sync_ns = std::chrono::duration<double, std::nano>(t1 - t0).count() / N;
    const double show_ns = std::chrono::duration<double, std::nano>(t2 - t1).count() / N;
    std::printf("  Gate::sync (steady) %.2f ns/call; any_show %.2f ns/call\n", sync_ns, show_ns);
    CHECK(sync_ns < 50);    // generous: two atomic loads + a compare
    CHECK(show_ns < 20);
}

int main() {
    std::printf("[test] xi_step_transport.hpp — Step Map transport (P1)\n");
    test_run_uid();
    test_show_paths();
    test_gate();
    test_plan();
    test_diag();
    test_cost();
    if (g_failures == 0) { std::printf("\nALL TESTS PASSED\n"); return 0; }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
