#pragma once
//
// xi_step.hpp — step markers for the Step Map (phase 1 of
// docs/roadmap/step-map-and-hmi.md). A SCRIPT-side SDK header: no core
// involvement beyond public script API (xi::use(...).push, ScriptPackBuilder,
// xi::run_id, and the optional observer hook in xi_result.hpp).
//
//   #include <xi/xi.hpp>
//   #include <xi/xi_use.hpp>
//   #include <xi/xi_step.hpp>
//
//   XI_INSPECT_ENTRY(t, frame) {
//       XI_STEP_RUN();                 // first line: arms this run's step trace
//       XI_STEP("acquire");            // a step starts at its marker ...
//       auto f = t.pack();
//       if (!f) {
//           XI_STEP("fallback");       // ... a marker that does not execute is
//           return;                    //     simply absent from the trace (grey)
//       }
//       XI_STEP("measure");            // ... and ends at the next executed marker
//       if (bad) xi::ng(2, "too wide");//     (verdict first went NG here → "ng")
//   }                                  // ... or at run end (guard flushes)
//
// SEMANTICS (phase 1 — flat steps, one scope per run):
//   * XI_STEP("name") closes the current step and opens a new one. The name
//     must be a plain string literal ("..." — NOT u8"...", which is char8_t
//     under the scripts' /std:c++20; the static scan in the VS Code extension
//     reads the literal). A non-literal is a compile error.
//   * Status per executed step: "ok"; "ng" for the step that was current when
//     the run's verdict FIRST became NG (xi::result(code<0) / xi::ng), and for
//     the step during which an exception escaped the entry. Markers that did
//     not execute are absent (the extension greys them).
//   * At run end XI_STEP_RUN's destructor pushes ONE small pack to the expose
//     instance (XI_STEP_SINK, default "expose"): $channel "xi.steps",
//     $seq = xi::run_id(), and str "trace" =
//       {"v":1,"run":N,"steps":[{"p":"name","f":"inspect.cpp","l":17,"s":"ok"}]}
//     Each executed site appears once, in first-execution order. "f" is the
//     source basename, "l" the marker line. Extras: "x":1 on a step an
//     exception escaped from and at top level of that run's trace; "trunc":1
//     when more than kMaxSites distinct sites ran.
//   * No expose instance → push() fails; xi::use() logs the miss ONCE; the run
//     is unaffected.
//
// EXCEPTIONS: a run whose inspect throws has its staged sink pushes DROPPED by
// the host (the crashed-run invariant — a crashed frame's outputs never ship).
// So the crashed run's trace (the throwing step marked "ng","x":1) is kept and
// pushed at the START of the NEXT successful run's flush, with its own $seq =
// the crashed run id. It arrives one run late; only the latest crashed trace is
// kept. The verdict of the crashed run is the framework's XI_SYS_CRASHED.
//
// PER-RUN STATE: a thread_local, trivially-destructible POD armed by
// XI_STEP_RUN() on the inspect (dispatch) thread. Correct under parallel
// dispatch (dispatch_threads > 1: each run owns its thread for the inspect
// call), no lock and no heap allocation per marker. Markers / xi::ng on an
// xi::async / xi::parallel_for WORKER thread are not attributed in phase 1:
// a marker there is ignored with a once-per-site warning (fail loud), and an
// NG verdict set there does not colour a step.
//
// MISUSE (fail loud, never crash): XI_STEP outside an armed run → ignored +
// warn once per site; a nested XI_STEP_RUN() (helper called from an armed run)
// is inert + warns once; two XI_STEP_RUN() in one scope do not compile.
//
#include "xi_io.hpp"           // xi::run_id()
#include "xi_json_escape.hpp"
#include "xi_result.hpp"       // g_result_hook_ (NG attribution observer)
#include "xi_script_pack.hpp"  // ScriptPackBuilder (+ xi_use.hpp: use().push, warn_once_)

#include <atomic>
#include <cstring>
#include <exception>
#include <mutex>
#include <string>

#ifndef XI_STEP_SINK
#define XI_STEP_SINK "expose"      // expose instance the trace is pushed to
#endif
#define XI_STEP_CHANNEL "xi.steps"

namespace xi::step_detail {

struct Site {                      // one per XI_STEP expansion (static constexpr)
    const char* name;
    const char* file;
    int         line;
};

constexpr int kMaxSites = 256;     // distinct sites tracked per run

// Per-run state. Trivially constructible + destructible on purpose: a
// thread_local with a non-trivial destructor in a script DLL registers a TLS
// callback that outlives a hot-reload FreeLibrary. Zero-initialised.
struct RunState {
    const Site* cur;               // the open step (nullptr before the first marker)
    const Site* ng_site;           // current step when the verdict first went NG
    const Site* exc_site;          // current step when an exception escaped
    int         n;                 // used slots in sites[]
    bool        armed;
    bool        ng_set;
    bool        trunc;
    const Site* sites[kMaxSites];  // executed sites (consecutive repeats collapsed)
};

inline thread_local RunState t_state{};

inline const xi_host_api* host_() {
    return reinterpret_cast<const xi_host_api*>(g_use_host_api_);
}

inline const char* basename_(const char* f) {
    const char* b = f;
    for (const char* p = f; *p; ++p)
        if (*p == '/' || *p == '\\') b = p + 1;
    return b;
}

// Dedupe sites[0..n) in place, keeping first-occurrence order. O(n·unique).
inline int compact_(RunState& st) {
    int u = 0;
    for (int i = 0; i < st.n; ++i) {
        const Site* s = st.sites[i];
        bool seen = false;
        for (int j = 0; j < u; ++j) if (st.sites[j] == s) { seen = true; break; }
        if (!seen) st.sites[u++] = s;
    }
    st.n = u;
    return u;
}

inline void warn_unarmed_(const Site* s) {
    char key[64];
    std::snprintf(key, sizeof key, "%p", (const void*)s);
    warn_once_(host_(), "xi_step_unarmed/", key, [&]() -> std::string {
        return std::string("XI_STEP(\"") + s->name + "\") at " + basename_(s->file) +
               ":" + std::to_string(s->line) +
               " ran outside an XI_STEP_RUN() run — marker ignored (add XI_STEP_RUN(); "
               "as the entry's first line; markers on xi::async / parallel_for "
               "workers are not supported in phase 1)";
    });
}

// The marker. Hot path: one TLS access, two stores, one compare.
inline void mark(const Site* s) noexcept {
    RunState& st = t_state;
    if (!st.armed) { try { warn_unarmed_(s); } catch (...) {} return; }
    st.cur = s;
    int n = st.n;
    if (n && st.sites[n - 1] == s) return;           // same site again (loop)
    if (n == kMaxSites) {
        n = compact_(st);
        if (n == kMaxSites) { st.trunc = true; return; }  // >kMaxSites distinct sites
    }
    st.sites[n] = s;
    st.n = n + 1;
}

// xi::result observer (installed below): attribute the FIRST NG of the run.
inline void on_result(int code) noexcept {
    if (code >= 0) return;
    RunState& st = t_state;
    if (!st.armed || st.ng_set) return;
    st.ng_set  = true;
    st.ng_site = st.cur;
}

// Installed at script-DLL load; odr-used by RunGuard so the install is
// guaranteed to have happened before the first armed run.
inline const bool hook_installed_ = (::xi::g_result_hook_ = &on_result, true);

// Build the compact trace JSON for the run in `st`.
inline std::string build_json(RunState& st, long long run, bool threw) {
    compact_(st);
    // ng / exception sites that were dropped by truncation still get reported.
    auto ensure = [&](const Site* s) {
        if (!s) return;
        for (int i = 0; i < st.n; ++i) if (st.sites[i] == s) return;
        if (st.n < kMaxSites) st.sites[st.n++] = s;
        else st.sites[kMaxSites - 1] = s;
    };
    ensure(st.ng_site);
    ensure(st.exc_site);

    std::string j;
    j.reserve(64 + (size_t)st.n * 64);
    j += "{\"v\":1,\"run\":";
    j += std::to_string(run);
    if (threw)    j += ",\"x\":1";
    if (st.trunc) j += ",\"trunc\":1";
    j += ",\"steps\":[";
    for (int i = 0; i < st.n; ++i) {
        const Site* s = st.sites[i];
        if (i) j += ',';
        j += "{\"p\":";
        json_escape_into(j, s->name);
        j += ",\"f\":";
        json_escape_into(j, basename_(s->file));
        j += ",\"l\":";
        j += std::to_string(s->line);
        bool ng = (s == st.ng_site) || (s == st.exc_site);
        j += ng ? ",\"s\":\"ng\"" : ",\"s\":\"ok\"";
        if (s == st.exc_site) j += ",\"x\":1";
        j += '}';
    }
    j += "]}";
    return j;
}

// Crashed-run carry-over (see header comment). Touched only at run end.
struct Pending {
    std::mutex        mu;
    std::string       json;
    long long         run = 0;
    std::atomic<bool> has{false};
};
inline Pending& pending_() { static Pending p; return p; }

inline bool push_trace_(const std::string& json, long long run) {
    ScriptPackBuilder b;
    if (!b.valid()) return false;                    // older host: no pack door
    b.add_str("$channel", XI_STEP_CHANNEL);
    b.add_i64("$seq", (int64_t)run);
    b.add_str("trace", json);
    ScriptPack p = b.seal();
    if (!p) return false;
    static UseProxy& sink = ::xi::use(XI_STEP_SINK);
    return sink.push(p);                             // miss → warned once by use()
}

inline void finish_(RunState& st, bool threw) {
    long long run = ::xi::run_id();
    std::string json = build_json(st, run, threw);
    Pending& pd = pending_();
    if (threw) {                                     // this run's pushes will be dropped
        std::lock_guard<std::mutex> lk(pd.mu);
        pd.json = std::move(json);
        pd.run  = run;
        pd.has.store(true, std::memory_order_release);
        return;
    }
    if (pd.has.load(std::memory_order_acquire)) {
        std::string pj; long long pr = 0;
        {
            std::lock_guard<std::mutex> lk(pd.mu);
            if (pd.has.load(std::memory_order_relaxed)) {
                pj.swap(pd.json); pr = pd.run;
                pd.has.store(false, std::memory_order_relaxed);
            }
        }
        if (!pj.empty()) push_trace_(pj, pr);
    }
    push_trace_(json, run);
}

class RunGuard {
public:
    RunGuard() noexcept : exc_(std::uncaught_exceptions()) {
        (void)hook_installed_;
        RunState& st = t_state;
        if (st.armed) {                              // nested: the outer guard owns the run
            inert_ = true;
            try {
                warn_once_(host_(), "xi_step_nested/", "", []() -> std::string {
                    return "XI_STEP_RUN() inside an already-armed run (nested call) — "
                           "ignored; put XI_STEP_RUN() only on the entry's first line";
                });
            } catch (...) {}
            return;
        }
        st.cur = st.ng_site = st.exc_site = nullptr;
        st.n = 0;
        st.ng_set = st.trunc = false;
        st.armed = true;
    }
    ~RunGuard() {
        if (inert_) return;
        RunState& st = t_state;
        bool threw = std::uncaught_exceptions() > exc_;
        if (threw) st.exc_site = st.cur;
        st.armed = false;                            // flush is not part of any step
        try { finish_(st, threw); } catch (...) {}   // never throw from a guard
    }
    RunGuard(const RunGuard&) = delete;
    RunGuard& operator=(const RunGuard&) = delete;

private:
    int  exc_;
    bool inert_ = false;
};

} // namespace xi::step_detail

// XI_STEP_RUN(); — first statement of the inspect entry. Arms the run's step
// trace and flushes it to expose when the entry returns (or throws).
#define XI_STEP_RUN() ::xi::step_detail::RunGuard xi_step_run_guard_

// XI_STEP("name"); — close the current step, open "name". `"" name` makes a
// non-literal (or a u8"" literal) a compile error.
#define XI_STEP(name)                                                          \
    do {                                                                       \
        static constexpr ::xi::step_detail::Site xi_step_site_{"" name,       \
                                                  __FILE__, __LINE__};         \
        ::xi::step_detail::mark(&xi_step_site_);                               \
    } while (0)
