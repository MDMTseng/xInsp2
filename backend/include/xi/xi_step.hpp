#pragma once
// EXPERIMENTAL — API may change (Step Map phase 1; no stability promise yet:
// names, the trace schema beyond v:1's path identity, and the sink defaults may
// move — see docs/roadmap/step-map-and-hmi.md).
//
// xi_step.hpp — step markers for the Step Map (phase 1 of
// docs/roadmap/step-map-and-hmi.md). A SCRIPT-side SDK header: no core
// involvement beyond public script API (xi::use(...).push, ScriptPackBuilder,
// xi::run_id, the run-context getter, xi::in_parallel_region, and one of the
// xi::result observer slots in xi_result.hpp).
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
//       if (bad) xi::ng(2, "too wide");//     (the run's LAST verdict write; NG → "ng")
//   }                                  // ... or at run end (guard flushes)
//
// SEMANTICS (phase 1 — flat steps, one scope per run):
//   * XI_STEP("name") closes the current step and opens a new one. The name
//     must be a plain string literal ("..." — NOT u8"...", which is char8_t
//     under the scripts' /std:c++20; the static scan in the VS Code extension
//     reads the literal). A non-literal is a compile error.
//   * Status per executed step: "ok", except
//       - "ng" for the step that was current at the run's LAST xi::result write,
//         iff that final verdict is NG (code < 0 and above the reserved system
//         band, > xi::kResultSystemBand) — the host's last-write-wins rule, so the
//         map always agrees with run_result (NG-then-OK colours nothing; a code
//         in the reserved band is NA host-side and colours nothing);
//       - "ng" + "x":1 for the step during which an exception escaped the entry.
//     Markers that did not execute are absent (the extension greys them).
//   * At run end — ONLY while some client subscribes "xi.steps" on the sink
//     (DEMAND GATING: expose's `subscribed` query, cached a few ms per DLL; no
//     subscriber → the trace is neither built nor pushed) — XI_STEP_RUN's
//     destructor pushes ONE small pack to the expose
//     instance (XI_STEP_SINK, default "expose"): $channel "xi.steps",
//     $seq = xi::run_id(), and str "trace" =
//       {"v":1,"run":N,"steps":[{"p":"name","f":"inspect.cpp","l":17,"s":"ok"}]}
//     Each executed site appears once, in first-execution order.
//     IDENTITY: "p" (the step path = the XI_STEP name) IS the node identity;
//     consumers key nodes by it. "f"/"l" are only the jump target: "f" is the
//     marker's file RELATIVE to the script's folder (the folder of the file that
//     holds XI_STEP_RUN()), '/'-separated ("inspect.cpp", "steps/edge.hpp"); a
//     file outside that folder is sent as its basename only, never as an
//     absolute build path. "l" is the line. The SAME path at two sites (two
//     XI_STEP("x") markers) is ONE node: both sites are listed, consumers merge
//     them (ng / threw win) and jump to the first in code order; the static scan
//     warns. (The design's "x#2" suffix needs the phase-2 DLL site table.)
//     Extras: "x":1 (see above, also at top
//     level of a crashed run's trace); "trunc":1 when a site beyond the first
//     kMaxSites distinct sites of this script ran (it is then not listed — unless
//     it is the NG / exception step, which is always listed).
//   * No expose instance → push() fails; xi::use() logs the miss ONCE; the run
//     is unaffected. XI_STEP_SINK must be defined identically project-wide
//     (before the first include of this header in every file), or not at all.
//
// EXCEPTIONS: a run whose inspect throws has its staged sink pushes DROPPED by
// the host (the crashed-run invariant — a crashed frame's outputs never ship).
// So the guard (during unwinding, before the host's catch) delivers the crashed
// run's trace ("x":1, the throwing step "ng" + "x":1) another way:
//   * STRUCTURED, at once: xi::use(XI_STEP_SINK).exchange({command:
//     "publish_diag", channel:"xi.steps", seq:N, values:{trace}}). exchange() is
//     not staged — it runs inline — and expose pushes the frame immediately to
//     subscribers of the channel (gated; not stored for pull). Same channel,
//     same pack shape, so every consumer (VS Code, HMI, webUI) sees the crashed
//     run as it happens, crash loops included. Plugin layer only: no core or
//     ABI change. A sink without `publish_diag` (not expose) just drops it.
//   * HUMAN, best effort: ONE short WARN host log line,
//        xi.steps: run N threw in step "name" (file:line)
//     ("before any step" when no marker had run; the name JSON-escaped) —
//     throttled (one line per kCrashLogEveryMs, a different step is always
//     logged, skipped lines counted). Not a data contract; nothing parses it.
//   The structured copy is built with std::string during unwinding; an SEH
//   fault that corrupted the heap could fault again there (then /EHa
//   terminates). Tracked: build into a preallocated buffer.
//
// PER-RUN STATE: a thread_local, trivially-destructible POD armed by
// XI_STEP_RUN() on the inspect (dispatch) thread — correct under parallel
// dispatch (dispatch_threads > 1: each run owns its thread for the inspect
// call). Hot path: O(1) and allocation-free in every case — each XI_STEP site
// gets a script-wide slot index once (first execution), and a per-run
// generation stamp per slot dedupes; no lock, no scan.
//
// PARALLEL CODE: markers and xi::result calls inside an xi::parallel_for body
// (on ANY OpenMP thread, including thread 0 = the inspect thread) or inside any
// OpenMP region, and on xi::async / worker threads, are NOT attributed: a marker
// there neither opens a step nor moves the open one (warned once per site), and
// a verdict written there colours no step (if it is the run's last write, the
// run shows no red step). Without /openmp, parallel_for runs serially on the
// inspect thread and is still treated as parallel code (same map either way).
//
// MISUSE (fail loud, never crash): XI_STEP outside an armed run → ignored +
// warned once per site (after that: one branch); a nested XI_STEP_RUN() (helper
// called from an armed run, or inside parallel code) is inert + warns once; two
// XI_STEP_RUN() in one scope do not compile. A nested XI_STEP_RUN() inside an
// xi::async body arms on that worker and its push is rejected off-thread by the
// host (-6, logged) — don't.
//
#include "xi_async.hpp"        // detail::run_ctx_get()
#include "xi_io.hpp"           // xi::run_id()
#include "xi_json_escape.hpp"
#include "xi_parallel.hpp"     // xi::in_parallel_region()
#include "xi_result.hpp"       // detail::add_result_observer, kResultSystemBand
#include "xi_script_pack.hpp"  // ScriptPackBuilder (+ xi_use.hpp: use().push, warn_once_)

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstring>
#include <exception>
#include <mutex>
#include <string>

#ifndef XI_STEP_SINK
#define XI_STEP_SINK "expose"      // expose instance the trace is pushed to
#endif
#define XI_STEP_CHANNEL "xi.steps"

namespace xi::step_detail {

constexpr int kMaxSites = 1024;    // distinct XI_STEP sites tracked per script DLL

// One per XI_STEP expansion: a constant-initialised (constinit) function-local
// static, so the marker pays no static-init guard.
struct Site {
    const char*               name;
    const char*               file;
    int                       line;
    std::atomic<int>          idx{-1};      // script-wide slot, assigned on first execution
    std::atomic<bool>         warned{false};// unattributed-marker warning already logged
    std::atomic<int>          rel{-1};      // offset of the script-relative part of `file` (lazy)
    constexpr Site(const char* n, const char* f, int l) noexcept : name(n), file(f), line(l) {}
};

// slot → site (written once per slot, before the slot index is published).
inline std::atomic<int> g_next_slot{0};
inline Site*            g_slots[kMaxSites] = {};

// Per-run state. Trivially constructible + destructible on purpose: a
// thread_local with a non-trivial destructor in a script DLL registers a TLS
// callback that outlives a hot-reload FreeLibrary. Zero-initialised.
struct RunState {
    Site*       cur;               // the open step (nullptr before the first marker)
    Site*       last_site;         // open step at the last attributable xi::result
    Site*       exc_site;          // open step when an exception escaped
    const void* ctx;               // the run context (worker verdict correlation)
    const int*  depth;             // &this thread's xi::parallel_for depth (no 2nd TLS lookup)
    uint64_t    arm_seq;           // result sequence at arm time
    uint64_t    last_seq;          // sequence of the last attributable xi::result
    int         last_code;
    int         n;                 // used entries of order[]
    uint32_t    gen;               // this run's stamp for seen[]
    bool        armed;
    bool        has_result;
    bool        trunc;
    uint32_t    seen[kMaxSites];   // seen[slot] == gen ⇔ slot already in order[]
    uint16_t    order[kMaxSites];  // executed slots, first-execution order
};

inline thread_local RunState t_state{};

// ---- verdict correlation for xi::result calls we cannot attribute ----------
// A global sequence orders every xi::result call; an unattributable call (worker
// / parallel region) records its sequence under its run context so the run's
// flush can tell whether the LAST write came from parallel code. Hash-slotted;
// a collision between concurrently running inspects can only lose that signal.
inline std::atomic<uint64_t> g_result_seq{0};
struct WorkerResult {
    std::atomic<const void*> ctx{nullptr};
    std::atomic<uint64_t>    seq{0};
};
inline WorkerResult g_worker_result[64];
inline WorkerResult& worker_slot_(const void* ctx) {
    auto h = reinterpret_cast<uintptr_t>(ctx);
    return g_worker_result[(h >> 4 ^ h >> 10) & 63];
}

inline const xi_host_api* host_() {
    return reinterpret_cast<const xi_host_api*>(g_use_host_api_);
}

inline const char* basename_(const char* f) {
    const char* b = f;
    for (const char* p = f; *p; ++p)
        if (*p == '/' || *p == '\\') b = p + 1;
    return b;
}

// __FILE__ of the XI_STEP_RUN() site (the inspect entry): "f" is sent relative
// to its folder. Set on the first armed run (one script DLL = one entry file).
inline std::atomic<const char*> g_entry_file{nullptr};

inline bool is_sep_(char c) { return c == '/' || c == '\\'; }
inline char fold_(char c) { return (c >= 'A' && c <= 'Z') ? char(c - 'A' + 'a') : c; }

// Offset of the part of `file` to send as "f": past the script folder when the
// file is under it (separator- and case-insensitive: drive-letter case may
// differ between translation units), else the basename. Never an absolute path.
inline int rel_offset_(const char* file, const char* entry) {
    const int base = (int)(basename_(file) - file);
    if (!entry) return base;
    const int dir = (int)(basename_(entry) - entry);   // folder length incl. the separator
    if (dir == 0)                                     // relative entry: only a relative file passes
        return (is_sep_(file[0]) || (file[0] && file[1] == ':')) ? base : 0;
    for (int i = 0; i < dir; ++i) {
        const char a = file[i], b = entry[i];
        if (!a) return base;
        if (is_sep_(a) ? !is_sep_(b) : fold_(a) != fold_(b)) return base;
    }
    return dir;
}

// The site's "f" value: script-relative, '/'-separated. Offset cached per site.
inline std::string rel_file_(const Site* cs) {
    Site* s = const_cast<Site*>(cs);
    int off = s->rel.load(std::memory_order_relaxed);
    if (off < 0) {
        off = rel_offset_(s->file, g_entry_file.load(std::memory_order_relaxed));
        s->rel.store(off, std::memory_order_relaxed);
    }
    std::string f(s->file + off);
    for (char& c : f) if (c == '\\') c = '/';
    return f;
}

// Inside parallel code? Armed-path form: the parallel_for depth is read through
// the pointer cached at arm time (same thread), so a marker costs one TLS lookup.
inline bool in_parallel_(const RunState& st) noexcept {
    if (*st.depth > 0) return true;
#ifdef _OPENMP
    return omp_in_parallel() != 0;   // raw `#pragma omp parallel` on this thread
#else
    return false;
#endif
}

// Cold: once per site per DLL.
inline void warn_unattributed_(Site* s, bool armed) noexcept {
    if (s->warned.exchange(true, std::memory_order_relaxed)) return;
    try {
        char key[64];
        std::snprintf(key, sizeof key, "%p", (const void*)s);
        warn_once_(host_(), "xi_step_unattributed/", key, [&]() -> std::string {
            return std::string("XI_STEP(\"") + s->name + "\") at " + basename_(s->file) +
                   ":" + std::to_string(s->line) +
                   (armed ? " ran inside parallel code (xi::parallel_for / OpenMP region) — "
                            "not attributed (it neither opens a step nor moves the open one)"
                          : " ran outside an XI_STEP_RUN() run — marker ignored (add "
                            "XI_STEP_RUN(); as the entry's first line; markers on xi::async "
                            "/ worker threads are not supported in phase 1)");
        });
    } catch (...) {}
}

// Cold: once per site per DLL. Returns the slot (kMaxSites ⇒ beyond the table).
inline int assign_slot_(Site* s) noexcept {
    int cur = s->idx.load(std::memory_order_acquire);
    if (cur >= 0) return cur;
    int i = g_next_slot.fetch_add(1, std::memory_order_relaxed);
    if (i >= kMaxSites) i = kMaxSites;
    else g_slots[i] = s;
    int expected = -1;
    if (!s->idx.compare_exchange_strong(expected, i, std::memory_order_acq_rel))
        return expected;            // another thread won; our slot (if any) stays unused
    return i;
}

// The marker. Armed hot path: one TLS access, one load of the cached
// parallel_for depth (+ omp_in_parallel() when built with /openmp), one acquire
// load (plain on x86), one compare, ≤ 3 stores. Unarmed after the first warning:
// one branch + one relaxed load.
inline void mark(Site* s) noexcept {
    RunState& st = t_state;
    if (!st.armed) [[unlikely]] {
        if (!s->warned.load(std::memory_order_relaxed)) warn_unattributed_(s, false);
        return;
    }
    if (in_parallel_(st)) [[unlikely]] {
        if (!s->warned.load(std::memory_order_relaxed)) warn_unattributed_(s, true);
        return;
    }
    int i = s->idx.load(std::memory_order_acquire);
    if (i < 0) [[unlikely]] i = assign_slot_(s);
    st.cur = s;
    if (i >= kMaxSites) [[unlikely]] { st.trunc = true; return; }
    if (st.seen[i] != st.gen) {
        st.seen[i] = st.gen;
        st.order[st.n++] = (uint16_t)i;
    }
}

// xi::result observer (installed below). Tracks the host's last-write-wins
// verdict: the open step at the LAST attributable write; an unattributable
// write (parallel code / worker thread) is recorded under its run context.
inline void on_result(int code) noexcept {
    uint64_t seq = g_result_seq.fetch_add(1, std::memory_order_relaxed) + 1;
    RunState& st = t_state;
    if (st.armed && !in_parallel_(st)) {
        st.has_result = true;
        st.last_code  = code;
        st.last_site  = st.cur;
        st.last_seq   = seq;
        return;
    }
    const void* ctx = ::xi::detail::run_ctx_get();
    if (!ctx) return;
    WorkerResult& w = worker_slot_(ctx);
    w.seq.store(seq, std::memory_order_relaxed);
    w.ctx.store(ctx, std::memory_order_release);
}

// Registered at script-DLL load as one of the xi::result observers
// (xi::detail::add_result_observer, xi_result.hpp); odr-used by RunGuard so the
// registration has happened before the first armed run. False only when the
// fixed observer table is already full (other headers) — RunGuard warns once and
// the map then colours no NG step (exceptions still do).
inline const bool hook_installed_ = ::xi::detail::add_result_observer(&on_result);

// The step coloured NG for the run in `st` (nullptr ⇒ none).
inline Site* ng_site_(const RunState& st) {
    WorkerResult& w = worker_slot_(st.ctx);
    if (st.ctx && w.ctx.load(std::memory_order_acquire) == st.ctx) {
        uint64_t ws = w.seq.load(std::memory_order_relaxed);
        if (ws > st.arm_seq && ws > st.last_seq) return nullptr;   // last write was parallel code
    }
    if (!st.has_result) return nullptr;
    if (st.last_code >= 0 || st.last_code <= ::xi::kResultSystemBand) return nullptr;
    return st.last_site;
}

// Build the compact trace JSON for the run in `st`.
inline std::string build_json(const RunState& st, long long run, bool threw) {
    Site* ng = ng_site_(st);
    std::string j;
    j.reserve(64 + (size_t)st.n * 96);
    j += "{\"v\":1,\"run\":";
    j += std::to_string(run);
    if (threw)    j += ",\"x\":1";
    if (st.trunc) j += ",\"trunc\":1";
    j += ",\"steps\":[";
    bool first = true, ng_listed = false, exc_listed = false;
    auto emit = [&](const Site* s) {
        if (!first) j += ',';
        first = false;
        j += "{\"p\":";
        json_escape_into(j, s->name);
        j += ",\"f\":";
        json_escape_into(j, rel_file_(s));
        j += ",\"l\":";
        j += std::to_string(s->line);
        j += (s == ng || s == st.exc_site) ? ",\"s\":\"ng\"" : ",\"s\":\"ok\"";
        if (s == st.exc_site) j += ",\"x\":1";
        j += '}';
    };
    for (int k = 0; k < st.n; ++k) {
        const Site* s = g_slots[st.order[k]];
        if (s == ng) ng_listed = true;
        if (s == st.exc_site) exc_listed = true;
        emit(s);
    }
    // NG / exception sites beyond the slot table are always reported.
    if (ng && !ng_listed) emit(ng);
    if (st.exc_site && !exc_listed && st.exc_site != ng) emit(st.exc_site);
    j += "]}";
    return j;
}

// ---- demand gating ----------------------------------------------------------
// A normal run builds + pushes its trace ONLY while someone subscribes
// "xi.steps" on the sink. The answer comes from expose's `subscribed` exchange
// query and is cached per script DLL: "yes" for kSubYesTtlMs, "no" for
// kSubNoTtlMs (a new subscriber waits at most that long for its first trace).
// Cached hot path = one steady-clock read + two relaxed loads + a compare. One
// thread refreshes at a time (CAS on the expiry); the others use the previous
// answer. A sink that does not know the query (not expose / older expose) or a
// missing instance answers without "subscribed":false -> fail OPEN (push, as
// before; a missing instance is still warned once by use()).
constexpr long long kSubYesTtlMs = 250;
constexpr long long kSubNoTtlMs  = 50;
inline std::atomic<int>       g_sub_state{0};       // 0 unknown, 1 subscribed, 2 not
inline std::atomic<long long> g_sub_until_ms{0};    // cache expiry (steady clock, ms)
inline std::atomic<long long> g_sub_probes{0};      // refreshes done (tests / diagnostics)

inline long long mono_ms_() noexcept {
    return std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::steady_clock::now().time_since_epoch()).count();
}

inline bool trace_wanted_() {
    const long long now = mono_ms_();
    const int st = g_sub_state.load(std::memory_order_relaxed);
    long long until = g_sub_until_ms.load(std::memory_order_relaxed);
    if (st != 0 && now < until) return st == 1;                  // cached (hot path)
    if (!g_sub_until_ms.compare_exchange_strong(until, now + 1000, std::memory_order_relaxed))
        return st != 2;                                           // another thread refreshes
    g_sub_probes.fetch_add(1, std::memory_order_relaxed);
    static UseProxy& sink = ::xi::use(XI_STEP_SINK);
    const std::string r =
        sink.exchange("{\"command\":\"subscribed\",\"channel\":\"" XI_STEP_CHANNEL "\"}");
    const bool yes = r.find("\"subscribed\":false") == std::string::npos;
    g_sub_state.store(yes ? 1 : 2, std::memory_order_relaxed);
    g_sub_until_ms.store(now + (yes ? kSubYesTtlMs : kSubNoTtlMs), std::memory_order_relaxed);
    return yes;
}

// Test / reload hook: forget the cached answer (next flush re-asks).
inline void reset_sub_cache_() noexcept {
    g_sub_state.store(0, std::memory_order_relaxed);
    g_sub_until_ms.store(0, std::memory_order_relaxed);
}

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

// Crash path only (never on a normal run): deliver the crashed run's trace NOW
// through expose's `publish_diag` exchange command — see EXCEPTIONS in the
// header comment. exchange() runs inline (not staged), expose gates it on the
// subscription and pushes the frame at once. Returns true iff expose pushed it.
inline bool publish_crash_(const std::string& json, long long run) {
    std::string cmd;
    cmd.reserve(json.size() + 128);
    cmd += "{\"command\":\"publish_diag\",\"channel\":\"" XI_STEP_CHANNEL "\",\"seq\":";
    cmd += std::to_string(run);
    cmd += ",\"values\":{\"trace\":";
    json_escape_into(cmd, json);
    cmd += "}}";
    static UseProxy& sink = ::xi::use(XI_STEP_SINK);
    const std::string r = sink.exchange(cmd);
    return r.find("\"pushed\":true") != std::string::npos;
}

// The human-readable crash line: run, step, file:line — nothing else (the
// structured trace rides the channel). Throttled so a crash loop cannot flood
// every WS client / the extension output: at most ONE line per
// kCrashLogEveryMs, except that a crash in a DIFFERENT step than the last
// logged one is always logged; skipped lines are counted into the next one.
constexpr long long kCrashLogEveryMs = 2000;
struct CrashLog {
    std::mutex  mu;
    long long   last_ms = -1;
    const Site* last_site = nullptr;
    bool        last_any = false;      // a line was logged at all
    long long   suppressed = 0;
};
inline CrashLog& crash_log_() { static CrashLog c; return c; }

inline void log_crash_(const RunState& st, long long run, bool pushed) {
    const xi_host_api* h = host_();
    if (!h || !h->log) return;
    const Site* x = st.exc_site;
    long long skipped = 0;
    {
        CrashLog& c = crash_log_();
        const long long now = std::chrono::duration_cast<std::chrono::milliseconds>(
            std::chrono::steady_clock::now().time_since_epoch()).count();
        std::lock_guard<std::mutex> lk(c.mu);
        const bool same = c.last_any && c.last_site == x;
        if (same && now - c.last_ms < kCrashLogEveryMs) { ++c.suppressed; return; }
        skipped = c.suppressed;
        c.suppressed = 0;
        c.last_ms = now; c.last_site = x; c.last_any = true;
    }
    std::string m = "xi.steps: run " + std::to_string(run) + " threw ";
    if (x) {
        m += "in step ";
        json_escape_into(m, x->name);                // quoted + escaped: one tidy line
        m += " (" + rel_file_(x) + ":" + std::to_string(x->line) + ")";
    } else {
        m += "before any step";
    }
    if (!pushed) m += " [no xi.steps subscriber]";
    if (skipped) m += " (+" + std::to_string(skipped) + " more crashed run(s) not logged)";
    h->log(2 /*WARN*/, m.c_str());
}

inline void finish_(const RunState& st, bool threw) {
    long long run = ::xi::run_id();
    if (threw) {                                     // this run's staged pushes will be dropped
        // Not gated by the cache: expose itself drops an unsubscribed diag.
        const bool pushed = publish_crash_(build_json(st, run, true), run);   // ... so publish NOW
        log_crash_(st, run, pushed);
        return;
    }
    if (!trace_wanted_()) return;                    // nobody watching: build nothing
    push_trace_(build_json(st, run, false), run);
}

class RunGuard {
public:
    explicit RunGuard(const char* entry_file) noexcept : exc_(std::uncaught_exceptions()) {
        if (!hook_installed_) [[unlikely]] {
            try {
                warn_once_(host_(), "xi_step_no_observer/", "", []() -> std::string {
                    return "xi_step: the xi::result observer table is full (other headers took "
                           "all slots) — the Step Map will not colour NG steps";
                });
            } catch (...) {}
        }
        RunState& st = t_state;
        if (st.armed || ::xi::in_parallel_region()) {   // nested / parallel: inert
            inert_ = true;
            try {
                warn_once_(host_(), "xi_step_nested/", "", []() -> std::string {
                    return "XI_STEP_RUN() inside an already-armed run (nested call) or "
                           "inside parallel code — ignored; put XI_STEP_RUN() only on the "
                           "entry's first line";
                });
            } catch (...) {}
            return;
        }
        if (++st.gen == 0) {                         // stamp wrapped: clear and restart
            std::memset(st.seen, 0, sizeof st.seen);
            st.gen = 1;
        }
        st.cur = st.last_site = st.exc_site = nullptr;
        st.ctx = ::xi::detail::run_ctx_get();
        st.depth = &::xi::detail::t_parallel_for_depth;
        st.arm_seq = g_result_seq.load(std::memory_order_relaxed);
        st.last_seq = 0;
        st.last_code = 0;
        st.n = 0;
        st.has_result = st.trunc = false;
        st.armed = true;
        if (!g_entry_file.load(std::memory_order_relaxed))
            g_entry_file.store(entry_file, std::memory_order_relaxed);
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
#define XI_STEP_RUN() ::xi::step_detail::RunGuard xi_step_run_guard_{__FILE__}

// XI_STEP("name"); — close the current step, open "name". `"" name` makes a
// non-literal (or a u8"" literal) a compile error.
#define XI_STEP(name)                                                          \
    do {                                                                       \
        static constinit ::xi::step_detail::Site xi_step_site_{"" name,       \
                                                  __FILE__, __LINE__};         \
        ::xi::step_detail::mark(&xi_step_site_);                               \
    } while (0)
