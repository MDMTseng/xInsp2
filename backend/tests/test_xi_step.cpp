//
// test_xi_step.cpp — ctest `xi_step`: the script-side step library
// (backend/include/xi/xi_step.hpp, Step Map P0) and its trace `xi.trace/1`
// (docs/roadmap/step-map-ui/contract.md §2).
//
// Host-role TU (the test_script_pack idiom): it owns the extern globals the
// script SDK headers declare, injects the real host_api (pack door) and fakes
// the run-id / run-context thunks, the result callback, use(sink).push and
// use(sink).exchange (an expose stand-in: `subscribed` with a generation
// pointer, `publish_diag`). Built WITH /openmp so parallel_for is real.
//
// Covers the design's Test plan 1–8 (docs/roadmap/step-map-and-hmi.md) and
// spec §17's runtime boundary rules:
//   0. SHARED FIXTURES (contract §7): every `compile: true` case under
//      protocol/fixtures/step-map/ is compiled in here, run with its `input`,
//      normalized and compared to its trace.json after a JSON parse. The
//      template twin must reproduce the lead's template-sample / trunc / crash
//      traces exactly. XI_FIXTURE_WRITE=1 rewrites a case's OWN trace.json.
//   1. flat steps: boundaries + dt, step_end, xi::step(name, fn) value
//   2. a not-run branch has no entry; the next run that takes it adds it
//   3. nested xi::each paths, break mid-loop, empty range, owned rvalue range,
//      no phantom iteration; §17 (each closes the parent's step; a marker in an
//      `if` stays open past the block)
//   4. duplicate names = two sites; helper from two scopes = one site line,
//      two sites[] entries; ~k
//   5. exception → error + partial trace via publish_diag, no verdict, no
//      allocation on unwind; SEH too
//   6. auto verdict (D4/D13): first failing check, no .code → 1 + warning,
//      script writes win (mismatch logged, check_failed_but_ok), auto off
//   7. each_parallel / StepScope / <async>; late async writes dropped
//   8. cost: no subscriber → nothing built, no pixel copy, zero allocations;
//      gating by expose's generation pointer; levels, rate limit, product sink;
//      microbench vs the design's Hot path cost table.
//
#include <xi/xi_use.hpp>
#include <xi/xi_step.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_seh.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_expose_gate.hpp>

#include "yyjson.h"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <functional>
#include <map>
#include <mutex>
#include <new>
#include <sstream>
#include <stdexcept>
#include <string>
#include <thread>
#include <vector>

// ---- allocation counter (only counts while g_count_allocs) -----------------
static std::atomic<bool>      g_count_allocs{false};
static std::atomic<long long> g_allocs{0};
// The fakes' own bookkeeping (std::string / vector) is not the library's: paused.
struct PauseCount {
    bool was;
    PauseCount() : was(g_count_allocs.exchange(false)) {}
    ~PauseCount() { g_count_allocs.store(was); }
};
static std::atomic<size_t> g_alloc_last_size{0};
void* operator new(std::size_t n) {
    if (g_count_allocs.load(std::memory_order_relaxed)) { g_allocs.fetch_add(1); g_alloc_last_size = n; }
    if (void* p = std::malloc(n ? n : 1)) return p;
    throw std::bad_alloc();
}
void* operator new[](std::size_t n) {
    if (g_count_allocs.load(std::memory_order_relaxed)) g_allocs.fetch_add(1);
    if (void* p = std::malloc(n ? n : 1)) return p;
    throw std::bad_alloc();
}
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }
void operator delete[](void* p) noexcept { std::free(p); }
void operator delete[](void* p, std::size_t) noexcept { std::free(p); }

static std::atomic<int> g_failures{0};
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            g_failures.fetch_add(1);                                           \
        }                                                                      \
    } while (0)
#define CHECK_EQ(a, b)                                                         \
    do {                                                                       \
        auto va_ = (a); auto vb_ = (b);                                        \
        if (!(va_ == vb_)) {                                                   \
            std::ostringstream os_; os_ << va_ << " != " << vb_;              \
            std::fprintf(stderr, "FAIL %s:%d: %s == %s  (%s)\n", __FILE__, __LINE__, #a, #b, os_.str().c_str()); \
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
struct FakeRunCtx { long long run; };
static thread_local const void* t_ctx = nullptr;
static const void* fake_ctx_get() { return t_ctx; }
static void fake_ctx_set(const void* p) { t_ctx = p; }
static long long fake_run_id() { return t_ctx ? static_cast<const FakeRunCtx*>(t_ctx)->run : 0; }

// Host result callback: fixed storage (no allocation: the zero-alloc test runs through it).
static std::atomic<int> g_results{0};
static std::atomic<int> g_last_code{0};
static char             g_last_msg[512];
static std::mutex       g_result_mu;
static void fake_result(int code, const char* msg) {
    std::lock_guard<std::mutex> lk(g_result_mu);
    g_results.fetch_add(1);
    g_last_code.store(code);
    std::snprintf(g_last_msg, sizeof g_last_msg, "%s", msg ? msg : "");
}
static std::string last_msg() { std::lock_guard<std::mutex> lk(g_result_mu); return g_last_msg; }

struct RunScope {
    FakeRunCtx ctx;
    const void* prev;
    explicit RunScope(long long run) : ctx{run}, prev(t_ctx) { t_ctx = &ctx; }
    ~RunScope() { t_ctx = prev; }
};

struct Pushed {
    std::string sink, channel, trace, key, run_uid, site, level;
    long long seq = -1, verdict = 0;
    bool has_image = false;
};
static std::mutex          g_push_mu;
static std::vector<Pushed> g_pushed;
static const xi_pack_v1*   g_fi = nullptr;

static int fake_push(const char* name, xi_pack_handle h) {
    PauseCount pc;
    xi::ScriptPack p(h, g_fi, nullptr);              // borrowed view for the call
    Pushed r;
    r.sink    = name ? name : "";
    r.channel = std::string(p.get_str("$channel").value_or(""));
    r.seq     = p.get_i64("$seq").value_or(-1);
    r.trace   = std::string(p.get_str("trace").value_or(""));
    r.key     = std::string(p.get_str("$key").value_or(""));
    r.run_uid = std::string(p.get_str("run_uid").value_or(""));
    r.site    = std::string(p.get_str("site").value_or(""));
    r.level   = std::string(p.get_str("level").value_or(""));
    r.verdict = p.get_i64("verdict").value_or(0);
    r.has_image = p.tag_of("image") >= 0;
    std::lock_guard<std::mutex> lk(g_push_mu);
    g_pushed.push_back(std::move(r));
    return 0;
}
static std::vector<Pushed> take_pushed() {
    std::lock_guard<std::mutex> lk(g_push_mu);
    std::vector<Pushed> out;
    out.swap(g_pushed);
    return out;
}

static std::mutex               g_log_mu;
static std::vector<std::string> g_logs;
static void fake_log(int32_t, const char* msg) {
    PauseCount pc;
    std::lock_guard<std::mutex> lk(g_log_mu);
    g_logs.push_back(msg ? msg : "");
}
static int logs_containing(const char* needle) {
    std::lock_guard<std::mutex> lk(g_log_mu);
    int n = 0;
    for (auto& l : g_logs) if (l.find(needle) != std::string::npos) ++n;
    return n;
}

// expose stand-in (P1 protocol, xi_expose_gate.hpp): `gate` hands out a
// never-freed gate word, `subscribed` (prefix) lists channels, `publish_diag`
// is recorded ("pushed" iff xi.steps is subscribed).
static std::atomic<bool>        g_steps_subscribed{true};
static std::atomic<bool>        g_send_gate{true};
static xi::ExposeGateWord*      new_word() {
    auto* w = new xi::ExposeGateWord{};
    w->magic = xi::kExposeGateMagic;
    w->dead.store(0);
    w->gen.store(1);
    return w;
}
static std::atomic<xi::ExposeGateWord*> g_word{new_word()};   // never freed (like expose's)
static std::mutex               g_sub_mu;
static std::vector<std::string> g_sub_extra;                    // e.g. "xi.show:..."
static std::atomic<long long>   g_sub_queries{0}, g_gate_queries{0};
static std::vector<std::string> g_exchanged;
static void set_subscribed(bool steps, std::vector<std::string> extra = {}) {
    { std::lock_guard<std::mutex> lk(g_sub_mu); g_sub_extra = std::move(extra); }
    g_steps_subscribed = steps;
    g_word.load()->gen.fetch_add(1, std::memory_order_release);   // AFTER the set changed
}
static int fake_exchange(const char* name, const char* cmd, char* rsp, int rsplen) {
    PauseCount pc;
    std::string r;
    if (cmd && std::strstr(cmd, "\"command\":\"gate\"")) {
        g_gate_queries.fetch_add(1);
        if (g_send_gate) {
            char b[160];
            std::snprintf(b, sizeof b, "{\"ok\":true,\"word\":\"%llx\",\"magic\":%u,\"gen\":%llu}",
                          (unsigned long long)(uintptr_t)g_word.load(), xi::kExposeGateMagic,
                          (unsigned long long)g_word.load()->gen.load());
            r = b;
        } else {
            r = "{\"ok\":false,\"reason\":\"no gate word\"}";
        }
    } else if (cmd && std::strstr(cmd, "\"command\":\"subscribed\"")) {
        g_sub_queries.fetch_add(1);
        std::lock_guard<std::mutex> lk(g_sub_mu);
        r = "{\"ok\":true,\"gen\":" + std::to_string(g_word.load()->gen.load()) + ",\"subscribed\":[";
        bool first = true;
        if (g_steps_subscribed) { r += "\"xi.steps\""; first = false; }
        for (auto& x : g_sub_extra) {
            if (!first) r += ',';
            first = false;
            std::string e;
            xi::json_escape_into(e, x);
            r += e;
        }
        r += "]}";
    } else {
        {
            std::lock_guard<std::mutex> lk(g_push_mu);
            g_exchanged.push_back(std::string(name ? name : "") + "|" + (cmd ? cmd : ""));
        }
        r = g_steps_subscribed ? "{\"ok\":true,\"channel\":\"xi.steps\",\"pushed\":true}"
                               : "{\"ok\":true,\"channel\":\"xi.steps\",\"pushed\":false}";
    }
    int n = (int)r.size();
    if (rsplen < n + 1) return -n;
    std::memcpy(rsp, r.c_str(), (size_t)n + 1);
    return n;
}

// xi.cap@1 stand-in with an "xi.ui.egress" provider: records what a step image
// push hands ui-egress (the P1 transport's only pixel copy).
static int32_t fake_cap_call(const char* name, xi_pack_handle in, xi_pack_handle* out) {
    PauseCount pc;
    if (out) *out = XI_PACK_NULL;
    if (!name || std::strcmp(name, "xi.ui.egress") != 0) return -1;
    xi::ScriptPack p(in, g_fi, nullptr);
    Pushed r;
    r.sink    = "xi.ui.egress";
    r.channel = std::string(p.get_str("$channel").value_or(""));
    r.seq     = p.get_i64("$seq").value_or(-1);
    r.key     = std::string(p.get_str("$key").value_or(""));
    r.run_uid = std::string(p.get_str("run_uid").value_or(""));
    r.site    = std::string(p.get_str("site").value_or(""));
    r.has_image = p.tag_of("image") >= 0;
    std::lock_guard<std::mutex> lk(g_push_mu);
    g_pushed.push_back(std::move(r));
    return 0;
}
static int32_t fake_cap_available(const char* name) { return name && std::strcmp(name, "xi.ui.egress") == 0; }
static const xi_cap_v1 g_fake_cap = {&fake_cap_call, &fake_cap_available};
static const void* (*g_orig_get_interface)(const char*, uint32_t) = nullptr;
static const void* fake_get_interface(const char* id, uint32_t ver) {
    if (id && std::strcmp(id, "xi.cap") == 0 && ver == 1) return &g_fake_cap;
    return g_orig_get_interface ? g_orig_get_interface(id, ver) : nullptr;
}

static std::vector<std::string> take_exchanged() {
    std::lock_guard<std::mutex> lk(g_push_mu);
    std::vector<std::string> out;
    out.swap(g_exchanged);
    return out;
}

// ---- JSON helpers (yyjson) ---------------------------------------------------
struct Doc {
    yyjson_doc* d = nullptr;
    explicit Doc(const std::string& s) { d = yyjson_read(s.data(), s.size(), 0); }
    ~Doc() { if (d) yyjson_doc_free(d); }
    Doc(const Doc&) = delete;
    yyjson_val* root() const { return d ? yyjson_doc_get_root(d) : nullptr; }
    yyjson_val* operator[](const char* k) const { return yyjson_obj_get(root(), k); }
};
static long long ival(yyjson_val* v) { return v ? (long long)yyjson_get_num(v) : -999; }
static std::string sval(yyjson_val* v) { return v && yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string(); }
static yyjson_val* at(yyjson_val* a, size_t i) { return yyjson_arr_get(a, i); }
static size_t len(yyjson_val* a) { return a ? yyjson_arr_size(a) : 0; }

// The publish_diag command's embedded trace (unescaped through yyjson).
static std::string diag_trace(const std::string& cmd) {
    size_t bar = cmd.find('|');
    Doc d(cmd.substr(bar == std::string::npos ? 0 : bar + 1));
    return sval(yyjson_obj_get(d["values"], "trace"));
}

// Decoded view of a trace: the concrete path of every step entry (as
// step-trace.mjs builds it, without #n), plus status / timing.
struct DStep { std::string path; int s; long long t0, dt; int k; int line; };
static std::vector<DStep> decode_steps(const Doc& t) {
    std::vector<DStep> out;
    yyjson_val* scopes = t["scopes"];
    yyjson_val* sites = t["sites"];
    yyjson_val* steps = t["steps"];
    for (size_t i = 0; i < len(steps); ++i) {
        yyjson_val* e = at(steps, i);
        yyjson_val* site = at(sites, (size_t)ival(at(e, 0)));
        long long sc = ival(at(site, 3));
        std::vector<long long> chain_sc;
        for (long long c = sc; c >= 0; c = ival(at(at(scopes, (size_t)c), 1))) chain_sc.insert(chain_sc.begin(), c);
        yyjson_val* chain = at(e, 1);
        std::string p;
        for (size_t d = 0; d < chain_sc.size(); ++d) {
            std::string n = sval(at(at(scopes, (size_t)chain_sc[d]), 0));
            if (n == "<async>") p += n + "/";
            else p += n + "[" + std::to_string(ival(at(chain, d))) + "]/";
        }
        p += sval(at(site, 2));
        int k = (int)ival(at(e, 2));
        if (k > 1) p += "~" + std::to_string(k);
        out.push_back({p, (int)ival(at(e, 5)), ival(at(e, 3)), ival(at(e, 4)), k, (int)ival(at(site, 1))});
    }
    return out;
}
static std::vector<std::string> paths_of(const Doc& t) {
    std::vector<std::string> p;
    for (auto& s : decode_steps(t)) p.push_back(s.path);
    return p;
}
static std::string join(const std::vector<std::string>& v) {
    std::string s;
    for (auto& x : v) { if (!s.empty()) s += ","; s += x; }
    return s;
}
static int status_of(const Doc& t, const std::string& path) {
    for (auto& s : decode_steps(t)) if (s.path == path) return s.s;
    return -1;
}

// Run `body` as one inspect under run id `run`; return the ONE xi.steps trace pushed.
template <class F>
static std::string run1(long long run, F&& body) {
    xi::step_detail::reset_rate_();             // unit tests send every OK run
    { RunScope rs(run); body(); }
    auto p = take_pushed();
    std::string out;
    int n = 0;
    for (auto& x : p) if (x.channel == "xi.steps") { out = x.trace; ++n; CHECK_EQ(x.seq, run); }
    CHECK_EQ(n, 1);
    return out;
}

// ---- shared fixture runner (contract §7) ----------------------------------------
namespace xi_fixture {
struct Slot { std::string label; double score = 0; std::vector<double> parts; };
// What a fixture scenario sees as `t`: accessors over case.json "input".
struct Input {
    yyjson_val* in = nullptr;
    mutable int measure_calls = 0;
    xi::Image image() const {
        yyjson_val* a = yyjson_obj_get(in, "image");
        if (!a) return {};
        return xi::Image((int)ival(at(a, 0)), (int)ival(at(a, 1)), 1);
    }
    std::vector<Slot> slots() const {
        std::vector<Slot> out;
        yyjson_val* a = yyjson_obj_get(in, "slots");
        for (size_t i = 0; i < len(a); ++i) {
            yyjson_val* s = at(a, i);
            Slot x;
            x.label = sval(yyjson_obj_get(s, "label"));
            x.score = yyjson_get_num(yyjson_obj_get(s, "score"));
            yyjson_val* ps = yyjson_obj_get(s, "parts");
            for (size_t j = 0; j < len(ps); ++j) x.parts.push_back(yyjson_get_num(at(ps, j)));
            out.push_back(std::move(x));
        }
        return out;
    }
    std::vector<double> nums(const char* key) const {
        std::vector<double> out;
        yyjson_val* a = yyjson_obj_get(in, key);
        for (size_t i = 0; i < len(a); ++i) out.push_back(yyjson_get_num(at(a, i)));
        return out;
    }
    double num(const char* key, double def = 0) const {
        yyjson_val* v = yyjson_obj_get(in, key);
        return v ? yyjson_get_num(v) : def;
    }
    void maybe_throw() const {
        const int n = (int)num("throw_at");
        if (n > 0 && ++measure_calls == n) throw 42;
    }
};
} // namespace xi_fixture

#undef XI_INSPECT_ENTRY
#define XI_INSPECT_ENTRY(t, frame) void entry(const ::xi_fixture::Input& t, int frame)
namespace fx_template_run {
#include "template-run/scenario.cpp"
}
namespace fx_dup_skip {
#include "dup-skip/scenario.cpp"
}
namespace fx_repeat {
#include "repeat/scenario.cpp"
}
namespace fx_async {
#include "async/scenario.cpp"
}
namespace fx_script_verdict {
#include "script-verdict/scenario.cpp"
}
#undef XI_INSPECT_ENTRY

using EntryFn = void (*)(const xi_fixture::Input&, int);
static const std::map<std::string, EntryFn> kScenarios = {
    {"template-run/scenario.cpp", &fx_template_run::entry},
    {"dup-skip/scenario.cpp", &fx_dup_skip::entry},
    {"repeat/scenario.cpp", &fx_repeat::entry},
    {"async/scenario.cpp", &fx_async::entry},
    {"script-verdict/scenario.cpp", &fx_script_verdict::entry},
};

// normalizeTrace(): run, run_uid, ts, t0, dt zeroed (mutable copy).
static yyjson_mut_doc* normalized(const std::string& json) {
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    if (!d) return nullptr;
    yyjson_mut_doc* m = yyjson_doc_mut_copy(d, nullptr);
    yyjson_doc_free(d);
    yyjson_mut_val* r = yyjson_mut_doc_get_root(m);
    yyjson_mut_obj_put(r, yyjson_mut_strcpy(m, "run"), yyjson_mut_int(m, 0));
    yyjson_mut_obj_put(r, yyjson_mut_strcpy(m, "run_uid"), yyjson_mut_strcpy(m, ""));
    yyjson_mut_obj_put(r, yyjson_mut_strcpy(m, "ts"), yyjson_mut_int(m, 0));
    yyjson_mut_val* steps = yyjson_mut_obj_get(r, "steps");
    size_t idx, max;
    yyjson_mut_val* e;
    yyjson_mut_arr_foreach(steps, idx, max, e) {
        yyjson_mut_arr_replace(e, 3, yyjson_mut_int(m, 0));
        yyjson_mut_arr_replace(e, 4, yyjson_mut_int(m, 0));
    }
    return m;
}

// gen-fixtures.mjs's pretty(): 2-space objects, arrays without objects on one line.
static void pretty(std::string& o, yyjson_mut_val* v, const std::string& ind) {
    auto flat = [](yyjson_mut_val* x) {
        std::function<bool(yyjson_mut_val*)> f = [&](yyjson_mut_val* y) -> bool {
            if (yyjson_mut_is_obj(y)) return false;
            if (!yyjson_mut_is_arr(y)) return true;
            size_t i, n; yyjson_mut_val* z;
            yyjson_mut_arr_foreach(y, i, n, z) if (!f(z)) return false;
            return true;
        };
        return f(x);
    };
    if (yyjson_mut_is_arr(v) && flat(v)) {
        size_t n;
        char* s = yyjson_mut_val_write(v, 0, &n);
        o.append(s, n);
        free(s);
        return;
    }
    if (yyjson_mut_is_arr(v)) {
        o += "[\n";
        size_t i, n; yyjson_mut_val* z;
        yyjson_mut_arr_foreach(v, i, n, z) {
            o += ind + "  ";
            pretty(o, z, ind + "  ");
            o += (i + 1 < n) ? ",\n" : "\n";
        }
        o += ind + "]";
        return;
    }
    if (yyjson_mut_is_obj(v)) {
        if (!yyjson_mut_obj_size(v)) { o += "{}"; return; }
        o += "{\n";
        size_t i, n; yyjson_mut_val *k, *z;
        yyjson_mut_obj_foreach(v, i, n, k, z) {
            size_t kn;
            char* ks = yyjson_mut_val_write(k, 0, &kn);
            o += ind + "  " + std::string(ks, kn) + ": ";
            free(ks);
            pretty(o, z, ind + "  ");
            o += (i + 1 < n) ? ",\n" : "\n";
        }
        o += ind + "}";
        return;
    }
    size_t n;
    char* s = yyjson_mut_val_write(v, 0, &n);
    o.append(s, n);
    free(s);
}

static std::string read_file(const std::filesystem::path& p) {
    std::ifstream f(p, std::ios::binary);
    std::stringstream ss;
    ss << f.rdbuf();
    return ss.str();
}

// Run one fixture scenario; returns the trace (from the xi.steps push, or the
// publish_diag of a crashed run).
static std::string run_fixture(EntryFn fn, yyjson_val* input, long long run) {
    xi_fixture::Input in{input};
    xi::step_detail::g_max_steps_default.store((int)in.num("max_steps"));
    xi::step_detail::reset_rate_();
    set_subscribed(true);
    take_pushed(); take_exchanged();
    {
        RunScope rs(run);
        try { fn(in, 0); } catch (int) {}
    }
    xi::step_detail::g_max_steps_default.store(0);
    for (auto& p : take_pushed()) if (p.channel == "xi.steps") return p.trace;
    for (auto& c : take_exchanged())
        if (c.find("publish_diag") != std::string::npos) return diag_trace(c);
    return "";
}

static void test_fixtures() {
    SECTION("shared fixtures (contract §7): compile:true cases reproduce trace.json");
    namespace fs = std::filesystem;
    const fs::path root = fs::weakly_canonical(fs::path(XI_FIXTURE_DIR));
    const bool write = std::getenv("XI_FIXTURE_WRITE") != nullptr;
    int ran = 0;
    std::vector<std::string> registered;
    for (auto& ent : fs::directory_iterator(root)) {
        const fs::path cj = ent.path() / "case.json";
        if (!fs::exists(cj)) continue;
        const std::string name = ent.path().filename().string();
        Doc meta(read_file(cj));
        if (!yyjson_is_true(meta["compile"])) continue;
        fs::path src = fs::weakly_canonical(ent.path() / sval(meta["source"]));
        std::string key = fs::relative(src, root).generic_string();
        auto it = kScenarios.find(key);
        CHECK(it != kScenarios.end());
        if (it == kScenarios.end()) { std::fprintf(stderr, "  unregistered scenario %s (%s)\n", key.c_str(), name.c_str()); continue; }
        const std::string actual = run_fixture(it->second, meta["input"], 100 + ran);
        CHECK(!actual.empty());
        yyjson_mut_doc* norm = normalized(actual);
        CHECK(norm != nullptr);
        if (!norm) continue;
        const fs::path tp = fs::weakly_canonical(ent.path() / sval(meta["trace"]));
        const bool own = tp.parent_path() == fs::weakly_canonical(ent.path());
        if (write && own) {
            std::string o;
            pretty(o, yyjson_mut_doc_get_root(norm), "");
            o += "\n";
            std::ofstream(tp, std::ios::binary) << o;
            std::printf("  wrote %s\n", fs::relative(tp, root).generic_string().c_str());
        }
        yyjson_doc* exp = yyjson_read_file(tp.string().c_str(), 0, nullptr, nullptr);
        CHECK(exp != nullptr);
        if (exp) {
            yyjson_mut_doc* expm = yyjson_doc_mut_copy(exp, nullptr);
            const bool eq = yyjson_mut_equals(yyjson_mut_doc_get_root(norm), yyjson_mut_doc_get_root(expm));
            if (!eq) {
                char* a = yyjson_mut_write(norm, 0, nullptr);
                char* b = yyjson_mut_write(expm, 0, nullptr);
                std::fprintf(stderr, "  %s: trace differs\n  actual:   %s\n  expected: %s\n", name.c_str(), a, b);
                free(a); free(b);
            }
            CHECK(eq);
            std::printf("  %-16s %s (%zu B)\n", name.c_str(), eq ? "matches" : "DIFFERS", actual.size());
            yyjson_mut_doc_free(expm);
            yyjson_doc_free(exp);
        }
        yyjson_mut_doc_free(norm);
        registered.push_back(key);
        ++ran;
    }
    CHECK(ran >= 7);
    for (auto& [k, v] : kScenarios)
        CHECK(std::find(registered.begin(), registered.end(), k) != registered.end());
}

// ---- 1. flat steps ------------------------------------------------------------
// Busy wait: precise (sleep_for on Windows rounds up to the ~15.6 ms timer tick).
static void sleep_ms(int ms) {
    const auto end = std::chrono::steady_clock::now() + std::chrono::milliseconds(ms);
    while (std::chrono::steady_clock::now() < end) {}
}

static void test_flat() {
    SECTION("1. flat steps: boundaries + dt, step_end, scoped xi::step returning a value");
    int got = 0;
    std::string j = run1(1, [&] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("A");
        sleep_ms(4);
        XI_STEP("B");
        sleep_ms(2);
        xi::step_end();
        sleep_ms(6);                                 // belongs to no step
        got = xi::step("scoped", [] { sleep_ms(3); return 42; });
        sleep_ms(5);                                 // after the scoped step: no step
        XI_STEP("C");
    });
    CHECK_EQ(got, 42);
    Doc t(j);
    auto s = decode_steps(t);
    CHECK_EQ(join(paths_of(t)), std::string("A,B,scoped,C"));
    if (s.size() == 4) {
        CHECK(s[0].dt >= 3500 && s[0].dt < 6000 + 4000);           // A: ~4 ms
        CHECK(s[1].dt >= 1500 && s[1].dt < 5500);                  // B: ~2 ms, not the 6 ms after step_end
        CHECK(s[2].dt >= 2500 && s[2].dt < 4900);                  // scoped: ~3 ms, not the 5 ms after
        CHECK(s[1].t0 >= s[0].t0 + s[0].dt);
        CHECK(s[2].t0 >= s[1].t0 + s[1].dt + 5500);                // the gap is the scope's
        for (auto& x : s) CHECK_EQ(x.s, 0);                        // ran
    }
    CHECK_EQ(sval(t["schema"]), std::string("xi.trace/1"));
    CHECK_EQ(sval(t["level"]), std::string("full"));
    CHECK_EQ(ival(t["run"]), 1);
    CHECK(sval(t["run_uid"]).size() == 18 && sval(t["run_uid"]).substr(16) == "-1");
    CHECK(ival(t["ts"]) > 1700000000000LL);
    CHECK_EQ(sval(yyjson_obj_get(t["verdict"], "src")), std::string("auto"));
}

// §17: the runtime boundary is the next executed marker in the same scope
// (C++ blocks don't matter); entering xi::each closes the parent's open step.
static void test_boundaries_17() {
    SECTION("spec §17: marker in an if-block stays open past the block; xi::each closes the parent step");
    std::string j = run1(2, [&] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("取像");
        if (true) {
            XI_STEP("補光重拍");
        }
        sleep_ms(4);                                 // still 補光重拍
        XI_STEP("找零件");
        sleep_ms(2);
        std::vector<int> parts{1, 2};
        for (auto& p : xi::each("part", parts)) {
            (void)p;
            sleep_ms(3);                             // before the first inner marker: the scope's
            XI_STEP("量測");
            sleep_ms(1);
        }
        XI_STEP("數量檢查");
    });
    Doc t(j);
    auto s = decode_steps(t);
    CHECK_EQ(join(paths_of(t)), std::string("取像,補光重拍,找零件,part[0]/量測,part[1]/量測,數量檢查"));
    if (s.size() == 6) {
        CHECK(s[1].dt >= 3500);                      // 補光重拍 covers the time after its block
        CHECK(s[2].dt >= 1500 && s[2].dt < 3500);    // 找零件 excludes the part loop (~2 ms, not ~10)
        CHECK(s[3].dt >= 500 && s[3].dt < 2900);     // 量測 ~1 ms, not the 3 ms before it
        CHECK(s[3].t0 >= s[2].t0 + s[2].dt + 2500);
    }
}

// ---- 2. not-run branch ----------------------------------------------------------
static void scenario_branch(bool take) {
    XI_TRACE_RUN({.level = xi::trace::full});
    XI_STEP("取像");
    if (take) {
        XI_STEP("補光重拍");
    }
    XI_STEP("回報");
}
static void test_not_run() {
    SECTION("2. a not-run branch has no entry; the next run that takes it adds it");
    Doc a(run1(3, [] { scenario_branch(false); }));
    CHECK_EQ(join(paths_of(a)), std::string("取像,回報"));
    CHECK_EQ(len(a["sites"]), 2u);
    Doc b(run1(4, [] { scenario_branch(true); }));
    CHECK_EQ(join(paths_of(b)), std::string("取像,補光重拍,回報"));
    CHECK_EQ(len(b["sites"]), 3u);
}

// ---- 3. nested each, break, empty range ------------------------------------------
static void test_nested_each() {
    SECTION("3. nested xi::each paths, break mid-loop, empty range, owned rvalue range, no phantom");
    std::vector<std::vector<int>> slots{{1, 2}, {}, {3}};
    int sum = 0;
    Doc t(run1(5, [&] {
        XI_TRACE_RUN({.level = xi::trace::full});
        for (auto& parts : xi::each("slot", slots)) {
            XI_STEP("定位");
            CHECK_EQ(xi::each_index() >= 0, true);
            for (auto& p : xi::each("part", parts)) {
                XI_STEP("量測");
                sum += p;
            }
            if (xi::each_index() == 2) break;    // break after the last element too
        }
        for (auto& v : xi::each("tmp", std::vector<int>{10, 20, 30})) {   // rvalue: owned
            sum += v;
            if (v == 20) break;                  // break mid-loop
        }
        CHECK_EQ(xi::each_index(), -1);
    }));
    CHECK_EQ(sum, 1 + 2 + 3 + 10 + 20);
    CHECK_EQ(join(paths_of(t)),
             std::string("slot[0]/定位,slot[0]/part[0]/量測,slot[0]/part[1]/量測,slot[1]/定位,"
                         "slot[2]/定位,slot[2]/part[0]/量測"));
    // iterations: slot 0..2, part (0,0) (0,1) (2,0), tmp 0..1 — no phantom slot[3] / tmp[2]
    yyjson_val* it = t["iters"];
    std::vector<std::string> iters;
    for (size_t i = 0; i < len(it); ++i) {
        yyjson_val* e = at(it, i);
        std::string s = sval(at(at(t["scopes"], (size_t)ival(at(e, 0))), 0)) + "[";
        for (size_t d = 0; d < len(at(e, 1)); ++d) s += (d ? "," : "") + std::to_string(ival(at(at(e, 1), d)));
        iters.push_back(s + "]");
    }
    CHECK_EQ(join(iters), std::string("slot[0],part[0,0],part[0,1],slot[1],slot[2],part[2,0],tmp[0],tmp[1]"));
    // empty range: a scope with no iterations and no entries
    Doc e(run1(6, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        std::vector<int> none;
        XI_STEP("before");
        for (auto& x : xi::each("empty", none)) { (void)x; XI_STEP("never"); }
        XI_STEP("after");
    }));
    CHECK_EQ(join(paths_of(e)), std::string("before,after"));
    CHECK_EQ(len(e["iters"]), 0u);
}

// ---- 4. duplicates, helpers, ~k ---------------------------------------------------
static void helper_step() { XI_STEP("共用"); }
static void test_duplicates() {
    SECTION("4. duplicate names = two sites; helper from two scopes = one line, two sites[]; ~k");
    Doc t(run1(7, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("量測");
        XI_STEP("量測");                         // a second site with the same name
        helper_step();
        helper_step();                           // ~2
        std::vector<int> v{1};
        for (auto& x : xi::each("slot", v)) { (void)x; helper_step(); }
        for (int i = 0; i < 3; ++i) { XI_STEP("重試"); }
    }));
    CHECK_EQ(join(paths_of(t)), std::string("量測,量測,共用,共用~2,slot[0]/共用,重試,重試~2,重試~3"));
    yyjson_val* sites = t["sites"];
    CHECK_EQ(len(sites), 5u);                    // 量測 ×2, 共用 (root), 共用 (slot), 重試
    CHECK(ival(at(at(sites, 0), 1)) != ival(at(at(sites, 1), 1)));       // two lines
    CHECK_EQ(ival(at(at(sites, 2), 1)), ival(at(at(sites, 3), 1)));      // one helper line ...
    CHECK(ival(at(at(sites, 2), 3)) != ival(at(at(sites, 3), 3)));       // ... two scopes
}

// ---- reserved characters + Unicode ------------------------------------------------
static void test_escaping() {
    SECTION("names: reserved / [ ] # : ~ | % escaped as %XX; Unicode kept byte-exact");
    Doc t(run1(8, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        std::vector<int> v{1};
        for (auto& x : xi::each("a/b", v)) {
            (void)x;
            XI_STEP("x[1]#2:y~z|w%");
            xi::show("k:1", 1);
            xi::check("c/d", 1.0, xi::le(2), {.code = 3});
        }
        XI_STEP("檢測 ⚙ 完成");
    }));
    CHECK_EQ(sval(at(at(t["scopes"], 0), 0)), std::string("a%2Fb"));
    CHECK_EQ(sval(at(at(t["sites"], 0), 2)), std::string("x%5B1%5D%232%3Ay%7Ez%7Cw%25"));
    CHECK_EQ(sval(at(at(t["csites"], 0), 2)), std::string("c%2Fd"));
    CHECK_EQ(sval(at(at(t["vals"], 0), 1)), std::string("k%3A1"));
    CHECK_EQ(sval(at(at(t["sites"], 1), 2)), std::string("檢測 ⚙ 完成"));
}

// ---- 5. exceptions -----------------------------------------------------------------
static void scenario_throw_int() {
    XI_TRACE_RUN({.level = xi::trace::full});
    XI_STEP("取像");
    static const std::vector<int> v{1, 2};         // the scenario allocates nothing either
    for (auto& x : xi::each("slot", v)) {
        XI_STEP("量測");
        xi::show("x", x);
        if (x == 2) throw 7;                       // int: throwing allocates nothing
    }
    XI_STEP("回報");
}
static int* volatile g_null = nullptr;
static void scenario_seh() {
    XI_TRACE_RUN({.level = xi::trace::full});
    XI_STEP("before_av");
    XI_STEP("av");
    *g_null = 1;                                   // access violation → translated (/EHa)
}
static void test_exception() {
    SECTION("5. exception → error + partial trace via publish_diag, no verdict, no alloc on unwind");
    set_subscribed(true);
    take_pushed(); take_exchanged();
    const int results0 = g_results.load();
    { RunScope rs(9); try { scenario_throw_int(); } catch (int) {} }      // warm up (warn-once etc.)
    take_exchanged();
    const int logs0 = logs_containing("threw in step");
    long long allocs = -1;
    {
        RunScope rs(10);
        try {
            g_allocs = 0;
            g_count_allocs = true;
            scenario_throw_int();
        } catch (int) {
            g_count_allocs = false;
            allocs = g_allocs.load();
        }
    }
    // Baseline: what the C++ runtime itself allocates for throw/catch of an int.
    long long base = -1;
    try { g_allocs = 0; g_count_allocs = true; throw 7; } catch (int) { g_count_allocs = false; base = g_allocs.load(); }
    std::printf("  allocations during the crashed run: %lld (runtime throw/catch alone: %lld, last %zu B)\n",
                allocs, base, g_alloc_last_size.load());
    CHECK_EQ(allocs - base, 0);                   // guard + each dtors + publish_diag: no allocation
    CHECK_EQ(g_results.load(), results0);         // no verdict on a crashed run (host: XI_SYS_CRASHED)
    CHECK(take_pushed().empty());                 // nothing staged (the host would drop it)
    auto ex = take_exchanged();
    CHECK_EQ(ex.size(), 1u);
    if (ex.size() == 1) {
        CHECK(ex[0].rfind("expose|{\"command\":\"publish_diag\",\"channel\":\"xi.steps\",\"seq\":10,", 0) == 0);
        Doc t(diag_trace(ex[0]));
        CHECK_EQ(ival(t["crashed"]), 1);
        CHECK(yyjson_is_null(t["verdict"]));
        CHECK_EQ(join(paths_of(t)), std::string("取像,slot[0]/量測,slot[1]/量測"));
        CHECK_EQ(status_of(t, "slot[1]/量測"), 3);
        CHECK_EQ(status_of(t, "slot[0]/量測"), 0);
        CHECK_EQ(ival(at(at(t["iters"], 1), 3)), 3);                  // slot[1] = error
        CHECK_EQ(ival(at(at(t["iters"], 0), 3)), 0);                  // slot[0] = ran
    }
    CHECK_EQ(logs_containing("threw in step") - logs0, 0);            // same step < 2 s: throttled
    // SEH: also a crash trace
    xi::install_seh_translator();
    bool seh = false;
    { RunScope rs(11); try { scenario_seh(); } catch (const xi::seh_exception&) { seh = true; } }
    CHECK(seh);
    ex = take_exchanged();
    CHECK_EQ(ex.size(), 1u);
    if (ex.size() == 1) {
        Doc t(diag_trace(ex[0]));
        CHECK_EQ(status_of(t, "av"), 3);
        CHECK_EQ(status_of(t, "before_av"), 0);
    }
    CHECK(logs_containing("threw in step \"av\"") >= 1);
    // an exception caught INSIDE a step is not an error
    Doc ok(run1(12, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("tolerant");
        try { throw 1; } catch (int) {}
        XI_STEP("next");
    }));
    CHECK_EQ(status_of(ok, "tolerant"), 0);
}

// ---- 6. verdict --------------------------------------------------------------------
static void test_verdict() {
    SECTION("6. auto verdict: first failing check; no .code → 1 + warning; script writes win; auto off");
    // (a) first failing check in execution order, exact message
    Doc a(run1(20, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        std::vector<double> ws{6.0, 6.31, 7.0};
        for (auto& w : xi::each("part", ws)) {
            XI_STEP("判定零件");
            xi::check("寬度", w, xi::in_range(5.8, 6.2), {.code = 2});
        }
    }));
    CHECK_EQ(g_last_code.load(), -2);
    CHECK_EQ(last_msg(), std::string("part[1]/判定零件:寬度 6.31 ∉ [5.80, 6.20]"));
    yyjson_val* v = a["verdict"];
    CHECK_EQ(sval(yyjson_obj_get(v, "src")), std::string("check"));
    CHECK_EQ(ival(yyjson_obj_get(v, "step")), 1);
    CHECK_EQ(ival(yyjson_obj_get(v, "check")), 1);
    CHECK_EQ(status_of(a, "part[1]/判定零件"), 2);
    CHECK_EQ(status_of(a, "part[0]/判定零件"), 1);
    // rules text
    struct R { xi::Rule r; double v; const char* txt; };
    const R rules[] = {{xi::le(0.22), 0.31, "x 0.31 > 0.22"}, {xi::ge(3), 2, "x 2 < 3"},
                       {xi::lt(1), 1, "x 1 ≥ 1"}, {xi::gt(1), 1, "x 1 ≤ 1"}, {xi::eq(2), 1, "x 1 ≠ 2"}};
    for (auto& r : rules) {
        run1(21, [&] { XI_TRACE_RUN({.level = xi::trace::full}); xi::check("x", r.v, r.r, {.code = 9}); });
        CHECK_EQ(last_msg(), std::string("<root>:") + r.txt);
        CHECK_EQ(g_last_code.load(), -9);
    }
    run1(22, [] { XI_TRACE_RUN({.level = xi::trace::full}); XI_STEP("s"); xi::check("flag", false, {.code = 4}); });
    CHECK_EQ(last_msg(), std::string("s:flag false 不成立"));
    // (b) no .code → 1 + warning (once per site)
    const int w0 = logs_containing("has no .code");
    for (int i = 0; i < 2; ++i) run1(23, [] { XI_TRACE_RUN({.level = xi::trace::full}); XI_STEP("s"); xi::check("nocode", 5.0, xi::le(1)); });
    CHECK_EQ(g_last_code.load(), -1);
    CHECK_EQ(logs_containing("has no .code") - w0, 1);
    // (c) script NG is never overridden; all checks passed → logged
    const int r0 = g_results.load();
    const int m0 = logs_containing("but every xi::check passed");
    Doc c(run1(24, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("judge");
        xi::check("ok", 1.0, xi::le(2), {.code = 3});
        xi::ng(5, "script says NG");
        XI_STEP("after");
    }));
    CHECK_EQ(g_results.load() - r0, 1);                   // only the script's write
    CHECK_EQ(g_last_code.load(), -5);
    v = c["verdict"];
    CHECK_EQ(sval(yyjson_obj_get(v, "src")), std::string("script"));
    CHECK_EQ(ival(yyjson_obj_get(v, "code")), -5);
    CHECK_EQ(sval(yyjson_obj_get(v, "msg")), std::string("script says NG"));
    CHECK_EQ(ival(yyjson_obj_get(v, "step")), 0);         // NG written while "judge" was open
    CHECK(yyjson_is_null(yyjson_obj_get(v, "check")));
    CHECK_EQ(status_of(c, "judge"), 2);                   // NG while open → ng
    CHECK_EQ(logs_containing("but every xi::check passed") - m0, 1);
    // (d) script OK + failing check: guard writes nothing; flagged + logged ≤ once / 2 s / site
    const int k0 = logs_containing("check_failed_but_ok");
    for (int i = 0; i < 3; ++i) {
        const int rr = g_results.load();
        Doc d(run1(25 + i, [] {
            XI_TRACE_RUN({.level = xi::trace::full});
            XI_STEP("judge");
            xi::check("間隙", 0.31, xi::le(0.2), {.code = 4});
            XI_STEP("report");
            xi::ok(1, "fine");
        }));
        CHECK_EQ(g_results.load() - rr, 1);
        CHECK_EQ(g_last_code.load(), 1);
        v = d["verdict"];
        CHECK_EQ(sval(yyjson_obj_get(v, "warn")), std::string("check_failed_but_ok"));
        CHECK_EQ(ival(yyjson_obj_get(v, "step")), 1);     // "report" open at the write
        CHECK_EQ(ival(yyjson_obj_get(v, "check")), 0);
    }
    CHECK_EQ(logs_containing("check_failed_but_ok") - k0, 1);
    // (e) auto_verdict = false: nobody writes → src none, no write
    const int r1 = g_results.load();
    Doc e(run1(30, [] {
        XI_TRACE_RUN({.auto_verdict = false});
        XI_STEP("s");
        xi::check("bad", 9.0, xi::le(1), {.code = 2});
    }));
    CHECK_EQ(g_results.load(), r1);
    CHECK_EQ(sval(yyjson_obj_get(e["verdict"], "src")), std::string("none"));
    CHECK_EQ(ival(yyjson_obj_get(e["verdict"], "code")), 0);
    // (f) no checks → ok(1, "OK")
    run1(31, [] { XI_TRACE_RUN({.level = xi::trace::full}); XI_STEP("s"); });
    CHECK_EQ(g_last_code.load(), 1);
    CHECK_EQ(last_msg(), std::string("OK"));
    // (g) a verdict write on a worker thread counts as a script write
    const int r2 = g_results.load();
    Doc g(run1(32, [] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("s");
        xi::async([] { xi::ng(6, "worker NG"); }).get();
    }));
    CHECK_EQ(g_results.load() - r2, 1);
    CHECK_EQ(sval(yyjson_obj_get(g["verdict"], "src")), std::string("script"));
    CHECK_EQ(ival(yyjson_obj_get(g["verdict"], "code")), -6);
}

// ---- 7. workers --------------------------------------------------------------------
static void test_workers() {
    SECTION("7. each_parallel + StepScope attribute correctly; unscoped async / parallel_for → <async>");
    std::vector<double> parts{1, 2, 3, 4, 5, 6, 7, 8};
    Doc t(run1(40, [&] {
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("取像");
        xi::each_parallel("part", parts, [](double& w) {
            XI_STEP("量測");
            xi::show("w", w);
            xi::check("寬度", w, xi::le(7), {.code = 2});
            CHECK_EQ((double)(xi::each_index() + 1), w);
        });
        XI_STEP("合併");
        xi::parallel_for(4, [](int i) {
            XI_STEP("raw");                       // no installed scope → <async>
            (void)i;
        });
        XI_STEP("回報");
    }));
    auto ps = paths_of(t);
    std::sort(ps.begin(), ps.end());
    std::string all = join(ps);
    for (int i = 0; i < 8; ++i)
        CHECK(all.find("part[" + std::to_string(i) + "]/量測") != std::string::npos);
    CHECK(std::count(ps.begin(), ps.end(), std::string("<async>/raw")) +
          std::count_if(ps.begin(), ps.end(), [](auto& p) { return p.rfind("<async>/raw~", 0) == 0; }) == 4);
    CHECK_EQ(status_of(t, "part[7]/量測"), 2);
    CHECK_EQ(status_of(t, "part[0]/量測"), 1);
    yyjson_val* it = t["iters"];
    CHECK_EQ(len(it), 8u);
    for (size_t i = 0; i < len(it); ++i) CHECK_EQ(ival(at(at(at(it, i), 1), 0)), (long long)i);   // index order
    CHECK_EQ(ival(at(at(it, 7), 3)), 2);
    CHECK_EQ(len(t["vals"]), 8u);
    CHECK_EQ(g_last_code.load(), -2);             // auto verdict from a worker's failing check

    // StepScope across xi::async, and a late write after the run ended is dropped
    xi::StepContext late{};
    Doc s(run1(41, [&] {
        XI_TRACE_RUN({.level = xi::trace::full});
        std::vector<int> v{0, 1};
        for (auto& x : xi::each("slot", v)) {
            XI_STEP("量測");
            if (x == 1) {
                auto ctx = xi::step_context();
                late = ctx;
                xi::async([ctx] { xi::StepScope sc(ctx); XI_STEP("子工作"); xi::show("z", 1); }).get();
            }
        }
        xi::async([] { XI_STEP("背景"); }).get();
    }));
    CHECK_EQ(join(paths_of(s)), std::string("slot[0]/量測,slot[1]/量測,slot[1]/子工作,<async>/背景"));
    std::thread([late] {                          // the run is over: dropped by the stamp
        xi::StepScope sc(late);
        XI_STEP("太晚");
        xi::show("late", 1);
    }).join();
    Doc n(run1(42, [] { XI_TRACE_RUN({.level = xi::trace::full}); XI_STEP("next"); }));
    CHECK_EQ(join(paths_of(n)), std::string("next"));
    CHECK_EQ(len(n["vals"]), 0u);
}

// ---- isolation across dispatch threads + pool cap ---------------------------------
static void test_isolation() {
    SECTION("parallel runs keep their arenas apart; the pool is capped (17th run is untraced)");
    take_pushed();
    std::vector<std::thread> th;
    for (int k = 0; k < 8; ++k)
        th.emplace_back([k] {
            for (int r = 0; r < 20; ++r) {
                RunScope rs(1000 + k * 100 + r);
                XI_TRACE_RUN({.level = xi::trace::full, .ok_max_hz = 0});
                std::vector<int> v(k + 1);
                for (auto& x : xi::each("slot", v)) { (void)x; XI_STEP("w"); xi::show("k", k); }
            }
        });
    for (auto& t : th) t.join();
    auto p = take_pushed();
    CHECK_EQ(p.size(), 160u);
    for (auto& x : p) {
        Doc t(x.trace);
        const int k = int((x.seq - 1000) / 100);
        CHECK_EQ(len(t["steps"]), size_t(k + 1));
        CHECK_EQ(ival(t["run"]), x.seq);
        for (size_t i = 0; i < len(t["vals"]); ++i) CHECK_EQ(ival(at(at(t["vals"], i), 2)), k);
    }
    // hold all 16 arenas, then a 17th run is inert (warned)
    std::atomic<int> held{0};
    std::atomic<bool> go{false};
    std::vector<std::thread> hold;
    for (int i = 0; i < xi::step_detail::kPoolCap; ++i)
        hold.emplace_back([&, i] {
            RunScope rs(5000 + i);
            XI_TRACE_RUN({.level = xi::trace::full});
            held.fetch_add(1);
            while (!go.load()) std::this_thread::yield();
        });
    while (held.load() < xi::step_detail::kPoolCap) std::this_thread::yield();
    const int w0 = logs_containing("all trace arenas are busy");
    {
        RunScope rs(6000);
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("untraced");
    }
    go = true;
    for (auto& t : hold) t.join();
    CHECK(logs_containing("all trace arenas are busy") - w0 <= 1);
    CHECK(logs_containing("all trace arenas are busy") >= 1);
    for (auto& x : take_pushed()) CHECK(x.seq != 6000);
}

// ---- 8. gating, levels, rate, product path, image shows, cost ----------------------
static void typical_run(const xi::Image& img, bool fail) {
    XI_TRACE_RUN({.level = xi::trace::full});
    XI_STEP("取像");
    xi::show("img", img);
    xi::show("exposure_us", 1200);
    static const std::vector<double> ws{6.0, 6.1, 6.05};
    for (auto& w : xi::each("part", ws)) {
        XI_STEP("量測");
        xi::show("w", w);
        XI_STEP("判定");
        xi::check("寬度", fail ? w + 1 : w, xi::in_range(5.8, 6.2), {.code = 2});
    }
    XI_STEP("回報");
    xi::show("msg", "done");
}

static void test_gating() {
    SECTION("8a. demand gating by expose's gate word (re-query only when gen moves); no word → fail open");
    xi::Image img(64, 48, 1);
    set_subscribed(false);
    { RunScope rs(49); typical_run(img, false); }  // settle the gate
    take_pushed();
    const long long q0 = g_sub_queries.load(), g0 = g_gate_queries.load();
    for (int i = 0; i < 50; ++i) { RunScope rs(50 + i); typical_run(img, false); }
    CHECK_EQ(g_sub_queries.load() - q0, 0);       // the generation never moved: no exchange
    CHECK_EQ(g_gate_queries.load() - g0, 0);
    CHECK(take_pushed().empty());                 // nobody watching: nothing built or pushed
    set_subscribed(true);                         // generation bump → one re-query
    xi::step_detail::reset_rate_();
    { RunScope rs(100); typical_run(img, false); }
    CHECK_EQ(g_sub_queries.load() - q0, 1);
    CHECK_EQ(take_pushed().size(), 1u);
    CHECK(xi::step_detail::gate_().has_word());
    // the instance goes away (dead word) and the new one has no gate word:
    // fail OPEN for xi.steps, re-asked at most once per second
    g_send_gate = false;
    { auto* w = g_word.load(); w->dead.store(1); w->gen.fetch_add(1); }
    const long long g1 = g_gate_queries.load();
    for (int i = 0; i < 20; ++i) { RunScope rs(200 + i); typical_run(img, true); }
    CHECK_EQ(g_gate_queries.load() - g1, 1);
    CHECK(!xi::step_detail::gate_().has_word());
    CHECK_EQ(take_pushed().size(), 20u);          // NG runs: never rate limited
    g_word.store(new_word());                     // a new instance with a word
    g_send_gate = true;
    sleep_ms(1100);                               // past the 1 s re-ask window
    { RunScope rs(250); typical_run(img, true); }
    CHECK(xi::step_detail::gate_().has_word());
    take_pushed();

    SECTION("8b. levels: off sends nothing (verdict still written); product sink summary/full; OK rate limit");
    set_subscribed(true);
    take_pushed();
    const int r0 = g_results.load();
    { RunScope rs(300); XI_TRACE_RUN({.level = xi::trace::off}); XI_STEP("s"); }
    CHECK(take_pushed().empty());
    CHECK_EQ(g_results.load() - r0, 1);
    set_subscribed(false);
    xi::step_detail::reset_rate_();
    {
        RunScope rs(301);
        XI_TRACE_RUN({.product_sink = "rec"});
        XI_STEP("s"); xi::show("v", 1); xi::check("c", 1.0, xi::le(2), {.code = 1});
    }
    auto p = take_pushed();
    CHECK_EQ(p.size(), 1u);
    if (p.size() == 1) {
        CHECK_EQ(p[0].sink, std::string("rec"));
        CHECK_EQ(p[0].channel, std::string("xi.steps"));
        Doc t(p[0].trace);
        CHECK_EQ(sval(t["level"]), std::string("summary"));
        CHECK_EQ(len(t["steps"]), 0u);            // OK summary: header + tables + iters + verdict
        CHECK_EQ(len(t["sites"]), 1u);
        CHECK_EQ(sval(yyjson_obj_get(t["verdict"], "src")), std::string("auto"));
    }
    {
        RunScope rs(302);
        XI_TRACE_RUN({.product_sink = "rec"});
        XI_STEP("a"); xi::show("v", 1);
        XI_STEP("b"); xi::check("c", 3.0, xi::le(2), {.code = 1});
    }
    p = take_pushed();
    CHECK_EQ(p.size(), 1u);
    if (p.size() == 1) {
        Doc t(p[0].trace);
        CHECK_EQ(sval(t["level"]), std::string("full"));   // full_on_fail
        CHECK_EQ(len(t["steps"]), 2u);
    }
    {
        RunScope rs(303);
        XI_TRACE_RUN({.level = xi::trace::summary, .full_on_fail = false, .product_sink = "rec"});
        XI_STEP("a"); xi::show("v", 1);
        XI_STEP("b"); xi::check("c", 3.0, xi::le(2), {.code = 1});
    }
    p = take_pushed();
    if (p.size() == 1) {
        Doc t(p[0].trace);
        CHECK_EQ(sval(t["level"]), std::string("summary"));
        CHECK_EQ(join(paths_of(t)), std::string("b"));      // the NG step (verdict step) only
        CHECK_EQ(len(t["checks"]), 1u);
        CHECK_EQ(len(t["vals"]), 0u);
    }
    // a live viewer gets `full` even with the default `.level = summary`
    // (lead ruling, contract §2.5); `.level` governs the product path only
    set_subscribed(true);
    xi::step_detail::reset_rate_();
    take_pushed();
    { RunScope rs(390); XI_TRACE_RUN(); XI_STEP("s"); xi::show("v", 1); }
    p = take_pushed();
    CHECK_EQ(p.size(), 1u);
    if (p.size() == 1) {
        CHECK_EQ(p[0].sink, std::string("expose"));
        CHECK_EQ(p[0].level, std::string("full"));
        CHECK_EQ(p[0].verdict, 1);
        CHECK(p[0].run_uid.size() > 17 && p[0].run_uid.substr(p[0].run_uid.size() - 4) == "-390");
        Doc t(p[0].trace);
        CHECK_EQ(sval(t["level"]), std::string("full"));
        CHECK_EQ(len(t["steps"]), 1u);
        CHECK_EQ(sval(t["run_uid"]), p[0].run_uid);
    }
    // live viewer + product sink: full to the viewer, summary to the product sink
    xi::step_detail::reset_rate_();
    take_pushed();
    { RunScope rs(391); XI_TRACE_RUN({.product_sink = "rec"}); XI_STEP("s"); xi::show("v", 1); }
    p = take_pushed();
    CHECK_EQ(p.size(), 2u);
    for (auto& q : p) {
        if (q.sink == "expose") CHECK_EQ(q.level, std::string("full"));
        else { CHECK_EQ(q.sink, std::string("rec")); CHECK_EQ(q.level, std::string("summary")); }
    }
    // OK-run rate limit (10 Hz default); NG always sent
    set_subscribed(true);
    xi::step_detail::reset_rate_();
    take_pushed();
    for (int i = 0; i < 30; ++i) { RunScope rs(400 + i); XI_TRACE_RUN({.level = xi::trace::full}); XI_STEP("s"); }
    p = take_pushed();
    CHECK(p.size() >= 1 && p.size() <= 2);

    SECTION("8c. image shows: index entry only; pixels move only for a subscribed xi.show:<path>");
    xi::step_detail::reset_rate_();
    const long long im0 = xi::step_detail::g_image_pushes.load();
    { RunScope rs(500); typical_run(img, true); }
    CHECK_EQ(xi::step_detail::g_image_pushes.load(), im0);
    p = take_pushed();
    CHECK_EQ(p.size(), 1u);
    if (p.size() == 1) {
        Doc t(p[0].trace);
        yyjson_val* sh = at(t["shows"], 0);
        CHECK_EQ(sval(at(sh, 2)), std::string("image"));
        CHECK_EQ(ival(at(sh, 3)), 64);
        CHECK_EQ(ival(at(sh, 4)), 48);
    }
    set_subscribed(true, {"xi.show:取像", "xi.show:part[1]/量測"});
    std::vector<double> ws{1, 2, 3};
    {
        RunScope rs(501);
        XI_TRACE_RUN({.level = xi::trace::full});
        XI_STEP("取像");
        xi::show("img", img);                      // subscribed: one pack
        for (auto& w : xi::each("part", ws)) {
            XI_STEP("量測");
            xi::show("crop", img);                 // only part[1] is subscribed
            (void)w;
        }
    }
    CHECK_EQ(xi::step_detail::g_image_pushes.load() - im0, 2);
    p = take_pushed();
    int images = 0;
    for (auto& x : p) {
        if (x.channel.rfind("xi.show:", 0) != 0) continue;
        ++images;
        CHECK(x.has_image);
        CHECK_EQ(x.sink, std::string("xi.ui.egress"));
        CHECK_EQ(x.seq, 501);
        CHECK(x.run_uid.size() > 17 && x.run_uid.substr(x.run_uid.size() - 4) == "-501");
        CHECK(x.channel == "xi.show:取像" || x.channel == "xi.show:part[1]/量測");
        CHECK(x.site.rfind("test_xi_step.cpp:", 0) == 0);      // the step's marker site
        if (x.channel == "xi.show:part[1]/量測") CHECK_EQ(x.key, std::string("crop"));
        if (x.channel == "xi.show:取像") CHECK_EQ(x.key, std::string("img"));
    }
    CHECK_EQ(images, 2);
    set_subscribed(true);

    SECTION("8d. zero allocations on the steady-state path (no subscriber, image shows, NG verdict)");
    set_subscribed(false);
    for (int i = 0; i < 5; ++i) { RunScope rs(600 + i); typical_run(img, i & 1); }   // warm
    take_pushed();
    g_allocs = 0;
    g_count_allocs = true;
    for (int i = 0; i < 200; ++i) { RunScope rs(700 + i); typical_run(img, i & 1); }
    g_count_allocs = false;
    CHECK_EQ(g_allocs.load(), 0);
    if (g_allocs.load()) std::fprintf(stderr, "  last counted allocation: %zu bytes\n", g_alloc_last_size.load());
    CHECK(take_pushed().empty());
    set_subscribed(true);
}

// ---- microbench ------------------------------------------------------------------
template <class F>
static double ns_per(int iters, F&& f) {
    auto t0 = std::chrono::steady_clock::now();
    f();
    auto t1 = std::chrono::steady_clock::now();
    return std::chrono::duration<double, std::nano>(t1 - t0).count() / iters;
}
static void test_microbench() {
    SECTION("8e. microbench (design: Hot path cost)");
    xi::Image img(1280, 960, 1);
    constexpr int kN = 1000;                      // markers per run (< kStepCap)
    constexpr int kRuns = 200;
    double best_step = 1e9, best_check = 1e9, best_show = 1e9, best_img = 1e9, best_step_sub = 1e9;
    auto bench_steps = [&](bool subscribed) {
        set_subscribed(subscribed);
        double best = 1e9;
        for (int r = 0; r < kRuns; ++r) {
            RunScope rs(9000 + r);
            XI_TRACE_RUN({.level = xi::trace::off});
            double ns = ns_per(kN, [&] {
                for (int i = 0; i < kN / 2; ++i) { XI_STEP("a"); XI_STEP("b"); }
            });
            best = std::min(best, ns);
        }
        return best;
    };
    best_step = bench_steps(false);
    best_step_sub = bench_steps(true);
    set_subscribed(false);
    for (int r = 0; r < kRuns; ++r) {
        RunScope rs(9500 + r);
        XI_TRACE_RUN({.auto_verdict = false, .level = xi::trace::off});
        XI_STEP("s");
        best_check = std::min(best_check, ns_per(kN, [&] {
            for (int i = 0; i < kN; ++i) xi::check("c", double(i), xi::le(1e9), {.code = 1});
        }));
        best_show = std::min(best_show, ns_per(kN, [&] { for (int i = 0; i < kN; ++i) xi::show("v", i); }));
    }
    for (int r = 0; r < kRuns; ++r) {
        RunScope rs(9800 + r);
        XI_TRACE_RUN({.level = xi::trace::off});
        XI_STEP("s");
        best_img = std::min(best_img, ns_per(kN / 2, [&] {
            for (int i = 0; i < kN / 2; ++i) xi::show("img", img);   // < kShowCap
        }));
    }
    // components (diagnostics)
    double c_frame = 1e9, c_clock = 1e9, c_csite = 1e9, c_encode = 1e9;
    for (int r = 0; r < 50; ++r) {
        RunScope rs(9900 + r);
        XI_TRACE_RUN({.level = xi::trace::off});
        XI_STEP("s");
        volatile void* sink = nullptr;
        c_frame = std::min(c_frame, ns_per(kN, [&] { for (int i = 0; i < kN; ++i) sink = xi::step_detail::cur_frame_(); }));
        volatile long long t = 0;
        c_clock = std::min(c_clock, ns_per(kN, [&] { for (int i = 0; i < kN; ++i) t = xi::step_detail::mono_ns_(); }));
        const auto loc = std::source_location::current();
        volatile int cs = 0;
        c_csite = std::min(c_csite, ns_per(kN, [&] { for (int i = 0; i < kN; ++i) cs = xi::step_detail::csite_("c", {}, loc); }));
        (void)sink; (void)t; (void)cs;
    }
    // whole run, nobody subscribed: guard + 3 markers + verdict
    double best_run = 1e9;
    for (int r = 0; r < 2000; ++r) {
        RunScope rs(20000 + r);
        best_run = std::min(best_run, ns_per(1, [] {
            XI_TRACE_RUN({.level = xi::trace::full});
            XI_STEP("a"); XI_STEP("b"); XI_STEP("c");
        }));
    }
    // flush, subscribed: 150 step entries (+ checks + vals) encoded and pushed
    set_subscribed(true);
    double best_flush = 1e9;
    size_t bytes = 0;
    for (int r = 0; r < 200; ++r) {
        RunScope rs(30000 + r);
        xi::step_detail::reset_rate_();
        double t_end = 0;
        {
            static const std::vector<int> slots(50);
            auto* g = new xi::step_detail::RunGuard(__FILE__, {.level = xi::trace::full});
            for (auto& s : xi::each("slot", slots)) {
                (void)s;
                XI_STEP("定位"); xi::show("score", 0.9);
                XI_STEP("量測"); xi::show("w", 6.01);
                XI_STEP("判定"); xi::check("寬度", 6.01, xi::in_range(5.8, 6.2), {.code = 2});
            }
            {
                xi::step_detail::Arena& a = *xi::step_detail::t_frame->a;
                xi::step_detail::Verdict v; v.present = true; v.src = "auto"; v.code = 1; v.msg = "OK";
                auto e0 = std::chrono::steady_clock::now();
                xi::step_detail::W w{a.out, a.out + xi::step_detail::kOutCap};
                xi::step_detail::encode_(a, w, xi::trace::full, false, v);
                c_encode = std::min(c_encode, std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - e0).count());
            }
            auto t0 = std::chrono::steady_clock::now();
            delete g;
            t_end = std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - t0).count();
        }
        best_flush = std::min(best_flush, t_end);
        auto p = take_pushed();
        if (!p.empty()) bytes = p.back().trace.size();
    }
    std::printf("  XI_STEP (close+open), not subscribed : %7.1f ns   (target < 100)\n", best_step);
    std::printf("  XI_STEP (close+open), subscribed     : %7.1f ns   (target < 100)\n", best_step_sub);
    std::printf("  xi::check                            : %7.1f ns   (target < 150)\n", best_check);
    std::printf("  xi::show scalar                      : %7.1f ns   (target < 100)\n", best_show);
    std::printf("  xi::show image, not subscribed       : %7.1f ns   (target < 50)\n", best_img);
    std::printf("  whole run, no subscriber (3 markers) : %7.1f ns   (build skipped; verdict only)\n", best_run);
    std::printf("  flush, subscribed, 150 step entries  : %7.1f us   (target < 50 us), trace %zu B\n",
                best_flush / 1000, bytes);
    std::printf("  (components: frame lookup %.1f ns, clock %.1f ns, check-site lookup %.1f ns, encode 150 entries %.1f us)\n",
                c_frame, c_clock, c_csite, c_encode / 1000);
    // Loose guards (debug builds and loaded CI hosts are slower than the targets).
    CHECK(best_step < 2000);
    CHECK(best_check < 2000);
    CHECK(best_show < 2000);
    CHECK(best_img < 2000);
    CHECK(best_flush < 5e6);
    CHECK(bytes > 0);
}

// ---- observer table ---------------------------------------------------------------
static void test_result_observers() {
    SECTION("xi_result.hpp observers: fixed table, idempotent, never replaced; xi_step's is first");
    using namespace xi::detail;
    CHECK(g_result_observers[0].load() == &xi::step_detail::on_result);
    static std::atomic<int> a{0};
    auto obs_a = +[](int, const char*) { a.fetch_add(1); };
    CHECK(add_result_observer(obs_a));
    CHECK(add_result_observer(obs_a));                   // idempotent
    static std::atomic<int> b{0}, c{0}, d{0};               // distinct bodies: no COMDAT folding
    CHECK(add_result_observer(+[](int, const char*) { b.fetch_add(1); }));
    CHECK(add_result_observer(+[](int, const char*) { c.fetch_add(2); }));
    CHECK(!add_result_observer(+[](int, const char*) { d.fetch_add(3); }));   // full → false
    xi::result(3, "x");
    CHECK_EQ(a.load(), 1);
}

int main() {
    std::printf("[test] xi_step.hpp — Step Map P0 (xi.trace/1)\n");
    xi::install_pack_abi();
    static xi_host_api api = xi::ImagePool::make_host_api();
    api.log = &fake_log;
    g_use_host_api_ = (void*)&api;
    g_fi = static_cast<const xi_pack_v1*>(api.get_interface("xi.pack", 1));
    CHECK(g_fi != nullptr);
    g_use_push_pack_fn_  = (void*)&fake_push;
    g_use_exchange_fn_   = (void*)&fake_exchange;
    g_run_ctx_run_id_fn_ = (void*)&fake_run_id;
    g_run_ctx_get_fn_    = (void*)&fake_ctx_get;
    g_run_ctx_set_fn_    = (void*)&fake_ctx_set;
    g_result_fn_         = (void*)&fake_result;
    g_orig_get_interface = api.get_interface;
    api.get_interface    = &fake_get_interface;        // + an xi.ui.egress provider
    CHECK(xi::step_detail::hook_installed_);
    set_subscribed(true);

    test_fixtures();
    test_flat();
    test_boundaries_17();
    test_not_run();
    test_nested_each();
    test_duplicates();
    test_escaping();
    test_exception();
    test_verdict();
    test_workers();
    test_isolation();
    test_gating();
    test_microbench();
    test_result_observers();  // fills the observer table: keep last

    if (g_failures == 0) {
        std::printf("\nALL TESTS PASSED\n");
        return 0;
    }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures.load());
    return 1;
}
