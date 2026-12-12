#pragma once
// xi_step_stub.hpp — a TEMPORARY, minimal stand-in for package P0's
// <xi/xi_step.hpp>, so the P1 transport (xi_step_transport.hpp, expose,
// ui-egress) can be tested end to end before P0 lands.
//
// When P0's header is merged: replace `#include "xi_step_stub.hpp"` in
// inspect.cpp with `#include <xi/xi_step.hpp>` and delete this file. The
// script uses only the contract's API names (contract.md §2.5 and the design
// doc's Script API): XI_TRACE_RUN(opts), XI_STEP, xi::each, xi::check with
// xi::in_range, xi::show (number / image). The stub implements a SUBSET:
//
//   * one xi::each level (no nesting), no each_parallel / StepScope / <async>;
//   * one run at a time (the project runs dispatch_threads = 1);
//   * occurrence k is always 1; no truncation; summary = header + tables +
//     iterations + verdict + ng/error steps + the first failing check;
//   * it allocates freely (P0's arena does not) — this is a test producer.
//
// The TRANSPORT calls are the real ones (xi::step_tx): the gate, plan_run,
// the trace pack to expose + the product sink, the crash path through
// publish_diag, and step images through ui-egress.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_clock.hpp>
#include <xi/xi_step_transport.hpp>

#include <chrono>
#include <cstdio>
#include <exception>
#include <source_location>
#include <string>
#include <vector>

#ifndef XI_STEP_SINK
#define XI_STEP_SINK "expose"
#endif

namespace xi::trace {
inline constexpr step_tx::Level off     = step_tx::Level::off;
inline constexpr step_tx::Level summary = step_tx::Level::summary;
inline constexpr step_tx::Level full    = step_tx::Level::full;
}  // namespace xi::trace

namespace xi::stub {

struct RunOpts {
    bool           auto_verdict = true;
    step_tx::Level level        = step_tx::Level::summary;
    bool           full_on_fail = true;
    double         ok_max_hz    = 10;
    const char*    product_sink = nullptr;
};
inline RunOpts opts() { return {}; }
inline RunOpts opts(RunOpts o) { return o; }

struct Site { const char* name; const char* file; int line; };

struct Entry  { int site; int iter; long long t0, dt; int s; };
struct SiteRec { const Site* s; int scope; };
struct Check  { std::string name; int line; int code; double v, lo, hi; bool ok; int step; };
struct Val    { int step; std::string key; double v; };
struct Show   { int step; std::string key; int w, h; };

struct State {
    bool        armed = false, writing = false;
    long long   run = 0, t_base = 0;
    std::string run_uid;
    const char* entry_file = "";
    std::string scope_name;          // the one xi::each level ("" = none yet)
    int         iter = -1;           // current iteration (-1 = root)
    int         n_iters = 0;
    int         open = -1;           // open step entry
    std::vector<SiteRec> sites;
    std::vector<Entry>   steps;
    std::vector<Check>   checks;
    std::vector<Val>     vals;
    std::vector<Show>    shows;
    int         script_writes = 0, last_code = 0, first_fail = -1;
};
inline State& st() { static State s; return s; }

inline long long now_us() {
    return std::chrono::duration_cast<std::chrono::microseconds>(
        std::chrono::steady_clock::now().time_since_epoch()).count();
}
inline const char* base(const char* f) {
    const char* b = f;
    for (const char* p = f; *p; ++p) if (*p == '/' || *p == '\\') b = p + 1;
    return b;
}
inline void on_result(int code) {
    State& s = st();
    if (!s.armed || s.writing) return;
    ++s.script_writes;
    s.last_code = code;
}
inline step_tx::Gate& gate() {
    static step_tx::Gate& g = step_tx::gate(XI_STEP_SINK);
    return g;
}

inline void close_open(int status_if_error = -1) {
    State& s = st();
    if (s.open < 0) return;
    Entry& e = s.steps[s.open];
    e.dt = now_us() - s.t_base - e.t0;
    if (status_if_error >= 0) e.s = status_if_error;
    s.open = -1;
}
inline void mark(const Site* site) {
    State& s = st();
    if (!s.armed) return;
    close_open();
    const int scope = s.iter >= 0 ? 0 : -1;
    int si = -1;
    for (size_t i = 0; i < s.sites.size(); ++i)
        if (s.sites[i].s == site && s.sites[i].scope == scope) { si = (int)i; break; }
    if (si < 0) { si = (int)s.sites.size(); s.sites.push_back({site, scope}); }
    s.steps.push_back({si, s.iter, now_us() - s.t_base, 0, 0});
    s.open = (int)s.steps.size() - 1;
}

// ---- xi::each (one level) ---------------------------------------------------
template <class R>
class Each {
public:
    Each(const char* name, R& r) : r_(r), exc_(std::uncaught_exceptions()) {
        State& s = st();
        close_open();                              // entering a scope closes the parent's step
        if (s.scope_name.empty()) s.scope_name = name;
    }
    // Unwinding through the loop: the open step is the one that threw.
    ~Each() { close_open(std::uncaught_exceptions() > exc_ ? 3 : -1); st().iter = -1; }
    class It {
    public:
        It(decltype(std::begin(std::declval<R&>())) it, int i) : it_(it), i_(i) {}
        decltype(auto) operator*() {
            State& s = st();
            if (s.iter != i_) { close_open(); s.iter = i_; if (i_ + 1 > s.n_iters) s.n_iters = i_ + 1; }
            return *it_;
        }
        It& operator++() { close_open(); ++it_; ++i_; return *this; }
        bool operator!=(const It& o) const { return it_ != o.it_; }
    private:
        decltype(std::begin(std::declval<R&>())) it_;
        int i_;
    };
    It begin() { return It(std::begin(r_), 0); }
    It end() { return It(std::end(r_), -1); }
private:
    R& r_;
    int exc_;
};

struct InRange { double lo, hi; };
struct CheckOpts { int code = 1; };

}  // namespace xi::stub

namespace xi {
template <class R> stub::Each<R> each(const char* name, R& r) { return stub::Each<R>(name, r); }
inline stub::InRange in_range(double lo, double hi) { return {lo, hi}; }

inline bool check(const char* name, double v, stub::InRange r, stub::CheckOpts o = {},
                  std::source_location loc = std::source_location::current()) {
    stub::State& s = stub::st();
    const bool ok = v >= r.lo && v <= r.hi;
    if (!s.armed || s.open < 0) return ok;
    s.checks.push_back({name, (int)loc.line(), o.code, v, r.lo, r.hi, ok, s.open});
    stub::Entry& e = s.steps[s.open];
    if (!ok) { e.s = 2; if (s.first_fail < 0) s.first_fail = (int)s.checks.size() - 1; }
    else if (e.s < 1) e.s = 1;
    return ok;
}
inline void show(const char* key, double v) {
    stub::State& s = stub::st();
    if (s.armed && s.open >= 0) s.vals.push_back({s.open, key, v});
}
inline void show(const char* key, const Image& img) {
    stub::State& s = stub::st();
    if (!s.armed || s.open < 0) return;
    s.shows.push_back({s.open, key, img.width, img.height});
    step_tx::Gate& g = stub::gate();
    if (!g.any_show()) return;                         // nobody watches any step image: no copy
    const stub::Entry& e = s.steps[s.open];
    const stub::Site* site = s.sites[e.site].s;
    const char* scope[1] = {s.scope_name.c_str()};
    const int idx[1] = {e.iter};
    step_tx::ShowSite at;
    at.step = site->name;
    at.depth = e.iter >= 0 ? 1 : 0;
    at.scope = scope;
    at.idx = idx;
    auto m = g.match_show(at);
    if (!m) return;                                    // this step's path is not watched
    char sk[256];
    std::snprintf(sk, sizeof sk, "%s:%d", stub::base(site->file), site->line);
    step_tx::push_show_image(m, key, s.run, s.run_uid, sk, img);
}
}  // namespace xi

namespace xi::stub {

inline void jstr(std::string& o, std::string_view v) { json_escape_into(o, v); }
inline void jnum(std::string& o, double v) {
    char b[40];
    std::snprintf(b, sizeof b, "%.10g", v);
    o += b;
}

inline std::string path_of(const State& s, int entry) {
    const Entry& e = s.steps[entry];
    std::string p;
    if (e.iter >= 0) p = s.scope_name + "[" + std::to_string(e.iter) + "]/";
    return p + s.sites[e.site].s->name;
}

// Encode xi.trace/1 at `level` (summary or full). `crashed`: no verdict.
inline std::string encode(const State& s, step_tx::Level level, bool crashed, int vcode,
                          const std::string& vmsg, const char* vsrc, int vstep) {
    const bool full = level == step_tx::Level::full;
    std::vector<int> keep(s.steps.size(), full ? 1 : 0);
    if (!full) {
        for (size_t i = 0; i < s.steps.size(); ++i) if (s.steps[i].s >= 2) keep[i] = 1;
        if (vstep >= 0) keep[vstep] = 1;
        if (s.first_fail >= 0) keep[s.checks[s.first_fail].step] = 1;
    }
    std::vector<int> remap(s.steps.size(), -1);
    int n = 0;
    for (size_t i = 0; i < s.steps.size(); ++i) if (keep[i]) remap[i] = n++;

    std::string o;
    o.reserve(2048);
    o += "{\"schema\":\"xi.trace/1\",\"level\":";
    jstr(o, full ? "full" : "summary");
    o += ",\"run\":" + std::to_string(s.run) + ",\"run_uid\":";
    jstr(o, s.run_uid);
    o += ",\"ts\":" + std::to_string((long long)xi::wall_ms());
    // file table: the entry script first, then every other site file (basename
    // = script-relative for this flat qa project)
    std::vector<std::string> files{base(s.entry_file)};
    auto file_ix = [&](const char* f) {
        const std::string b = base(f);
        for (size_t i = 0; i < files.size(); ++i) if (files[i] == b) return (int)i;
        files.push_back(b);
        return (int)files.size() - 1;
    };
    std::vector<int> site_file(s.sites.size());
    for (size_t i = 0; i < s.sites.size(); ++i) site_file[i] = file_ix(s.sites[i].s->file);
    o += ",\"ref\":null,\"phash\":\"\",\"file\":0,\"files\":[";
    for (size_t i = 0; i < files.size(); ++i) { if (i) o += ","; jstr(o, files[i]); }
    o += "],\"scopes\":[";
    if (!s.scope_name.empty()) { o += "["; jstr(o, s.scope_name); o += ",-1]"; }
    o += "],\"sites\":[";
    for (size_t i = 0; i < s.sites.size(); ++i) {
        if (i) o += ",";
        o += "[" + std::to_string(site_file[i]) + "," + std::to_string(s.sites[i].s->line) + ",";
        jstr(o, s.sites[i].s->name);
        o += "," + std::to_string(s.sites[i].scope) + "]";
    }
    // check sites: one per (name, line)
    std::vector<int> csite(s.checks.size());
    std::vector<int> cs_first;
    for (size_t i = 0; i < s.checks.size(); ++i) {
        int f = -1;
        for (size_t j = 0; j < cs_first.size(); ++j)
            if (s.checks[cs_first[j]].line == s.checks[i].line && s.checks[cs_first[j]].name == s.checks[i].name) f = (int)j;
        if (f < 0) { f = (int)cs_first.size(); cs_first.push_back((int)i); }
        csite[i] = f;
    }
    o += "],\"csites\":[";
    for (size_t j = 0; j < cs_first.size(); ++j) {
        const Check& c = s.checks[cs_first[j]];
        if (j) o += ",";
        o += "[0," + std::to_string(c.line) + ",";
        jstr(o, c.name);
        o += "," + std::to_string(c.code) + "]";
    }
    o += "],\"iters\":[";
    for (int i = 0; i < s.n_iters; ++i) {
        int st = 0;
        for (const Entry& e : s.steps) if (e.iter == i && e.s > st) st = e.s;
        if (i) o += ",";
        o += "[0,[" + std::to_string(i) + "],null," + std::to_string(st) + "]";
    }
    o += "],\"steps\":[";
    bool first = true;
    for (size_t i = 0; i < s.steps.size(); ++i) {
        if (!keep[i]) continue;
        const Entry& e = s.steps[i];
        if (!first) o += ",";
        first = false;
        o += "[" + std::to_string(e.site) + ",[" + (e.iter >= 0 ? std::to_string(e.iter) : "") + "],1," +
             std::to_string(e.t0) + "," + std::to_string(e.dt) + "," + std::to_string(e.s) + "]";
    }
    o += "],\"checks\":[";
    first = true;
    int vcheck = -1, ci = 0;
    for (size_t i = 0; i < s.checks.size(); ++i) {
        const Check& c = s.checks[i];
        if (!full && (int)i != s.first_fail) continue;
        if (remap[c.step] < 0) continue;
        if ((int)i == s.first_fail) vcheck = ci;
        if (!first) o += ",";
        first = false;
        o += "[" + std::to_string(csite[i]) + "," + std::to_string(remap[c.step]) + ",";
        jnum(o, c.v);
        o += ",\"in_range\",[";
        jnum(o, c.lo); o += ","; jnum(o, c.hi);
        o += "]," + std::string(c.ok ? "1" : "0") + "]";
        ++ci;
    }
    o += "],\"vals\":[";
    first = true;
    if (full) for (const Val& v : s.vals) {
        if (!first) o += ",";
        first = false;
        o += "[" + std::to_string(remap[v.step]) + ",";
        jstr(o, v.key); o += ","; jnum(o, v.v); o += "]";
    }
    o += "],\"shows\":[";
    first = true;
    if (full) for (const Show& v : s.shows) {
        if (!first) o += ",";
        first = false;
        o += "[" + std::to_string(remap[v.step]) + ",";
        jstr(o, v.key);
        o += ",\"image\"," + std::to_string(v.w) + "," + std::to_string(v.h) + "]";
    }
    o += "],\"verdict\":";
    if (crashed) {
        o += "null,\"crashed\":1}";
        return o;
    }
    o += "{\"code\":" + std::to_string(vcode) + ",\"msg\":";
    jstr(o, vmsg);
    o += ",\"src\":";
    jstr(o, vsrc);
    o += ",\"step\":" + (vstep >= 0 && remap[vstep] >= 0 ? std::to_string(remap[vstep]) : std::string("null"));
    o += ",\"check\":" + (vcheck >= 0 ? std::to_string(vcheck) : std::string("null"));
    o += "}}";
    return o;
}

class Guard {
public:
    Guard(const char* file, RunOpts o) : opts_(o), exc_(std::uncaught_exceptions()) {
        static const bool hooked = xi::detail::add_result_observer(&on_result);
        (void)hooked;
        State& s = st();
        s = State{};
        s.armed = true;
        s.entry_file = file;
        s.run = (long long)xi::run_id();
        char uid[48];
        step_tx::format_run_uid(uid, sizeof uid, s.run);
        s.run_uid = uid;
        s.t_base = now_us();
        gate().sync();   // once per run: one atomic load unless expose's gen moved
    }
    ~Guard() {
        State& s = st();
        const bool threw = std::uncaught_exceptions() > exc_;
        close_open(threw ? 3 : -1);
        s.armed = false;
        try { finish_(s, threw); } catch (...) {}
    }

private:
    void finish_(State& s, bool threw) {
        step_tx::Gate& g = gate();
        if (threw) {
            // Crash path: staged pushes of this run are dropped by the host, so
            // publish now (preformatted, through the raw exchange door).
            const std::string j = encode(s, step_tx::Level::full, true, 0, "", "none", -1);
            static char cmd[64 * 1024];
            char reply[128];
            const size_t n = step_tx::format_diag(cmd, sizeof cmd, j, s.run, s.run_uid);
            if (n) step_tx::publish_diag(XI_STEP_SINK, cmd, reply, (int)sizeof reply);
            return;
        }
        // Verdict (contract §2.4, subset): auto only with zero script writes.
        int vcode = 0, vstep = -1;
        std::string vmsg;
        const char* vsrc = "none";
        if (s.script_writes > 0) {
            vsrc = "script";
            vcode = s.last_code;
        } else if (opts_.auto_verdict) {
            s.writing = true;
            if (s.first_fail >= 0) {
                const Check& c = s.checks[s.first_fail];
                char b[96];
                std::snprintf(b, sizeof b, " %.2f \xE2\x88\x89 [%.2f, %.2f]", c.v, c.lo, c.hi);
                vmsg = path_of(s, c.step) + ":" + c.name + b;
                xi::ng(c.code, vmsg);
                vcode = -c.code; vsrc = "check"; vstep = c.step;
            } else {
                vmsg = "OK";
                xi::ok(1, vmsg);
                vcode = 1; vsrc = "auto";
            }
            s.writing = false;
        }
        bool any_error = false;
        for (const Entry& e : s.steps) any_error |= (e.s == 3);
        const step_tx::Outcome out = any_error ? step_tx::Outcome::error
                                   : (vcode < 0 || s.first_fail >= 0) ? step_tx::Outcome::ng
                                   : step_tx::Outcome::ok;
        step_tx::Policy pol;
        pol.level = opts_.level;
        pol.full_on_fail = opts_.full_on_fail;
        pol.ok_max_hz = opts_.ok_max_hz;
        pol.product_sink = opts_.product_sink;
        static step_tx::Rate rate;
        const step_tx::Plan plan = step_tx::plan_run(pol, out, g.steps_wanted(), rate, now_us());
        if (!plan.send()) return;
        const std::string j = encode(s, plan.level, false, vcode, vmsg, vsrc, vstep);
        ScriptPack p = step_tx::build_trace_pack(j, s.run, s.run_uid, plan.level, vcode);
        if (plan.live) step_tx::push_trace(XI_STEP_SINK, p);
        if (plan.product) step_tx::push_trace(opts_.product_sink, p);
    }

    RunOpts opts_;
    int     exc_;
};

}  // namespace xi::stub

#define XI_TRACE_RUN(...) ::xi::stub::Guard xi_trace_run_guard_{__FILE__, ::xi::stub::opts(__VA_ARGS__)}
#define XI_STEP(name)                                                                \
    do {                                                                             \
        static constexpr ::xi::stub::Site xi_step_site_{"" name, __FILE__, __LINE__}; \
        ::xi::stub::mark(&xi_step_site_);                                            \
    } while (0)
