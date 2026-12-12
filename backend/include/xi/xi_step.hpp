#pragma once
// EXPERIMENTAL — API may change (Step Map P0 on feat/step-map). The wire format
// it produces, `xi.trace/1`, is frozen in docs/roadmap/step-map-ui/contract.md §2.
//
// xi_step.hpp — step markers, iteration scopes, checks and shows for the Step
// Map (docs/roadmap/step-map-and-hmi.md). A SCRIPT-side SDK header built only on
// public script API (xi::use(..).push/exchange thunks, ScriptPackBuilder,
// xi::run_id, the run-context getter, xi::result + its observer table in
// xi_result.hpp). No core involvement.
//
//   #include <xi/xi_step.hpp>
//
//   XI_INSPECT_ENTRY(t, frame) {
//     XI_TRACE_RUN();                          // first statement: owns trace + verdict
//     XI_STEP("取像");                          // a step runs from its marker ...
//     xi::show("exposure_us", 1200);
//     for (auto& slot : xi::each("slot", rois)) {   // scope slot[0], slot[1], ...
//       XI_STEP("量測");                        // ... to the next executed marker in
//       double w = measure(slot);              //     the same scope, step_end(), or
//       xi::show("w", w);                      //     the scope's end
//       XI_STEP("判定");
//       xi::check("寬度", w, xi::in_range(5.8, 6.2), {.code = 2});
//     }
//     XI_STEP("回報");
//   }   // guard: closes the open step, writes the verdict (auto), sends the trace
//
// SEMANTICS (contract §1, §2; design doc "Semantics details")
//   * XI_STEP("name") closes the open step of the CURRENT SCOPE and opens a new
//     one. C++ blocks do not matter at run time: a marker inside an `if` stays
//     open after the block until the next executed marker. Plain "..." UTF-8
//     literal only (u8"" is char8_t in C++20 and does not compile).
//   * Only xi::each / xi::each_parallel create a level. Entering an xi::each
//     closes the parent scope's open step (spec §17), so a step's dt never
//     includes an inner loop. An iteration opens in the iterator's operator*
//     (no phantom slot[N] after the last element) and closes in operator++ or,
//     on `break` / an exception, in the range object's destructor. xi::each
//     OWNS an rvalue range (C++20 range-for does not extend temporaries inside
//     the range expression).
//   * Identity is the SITE (file + line). The trace lists every executed site
//     once per (site, scope); `#n` for duplicate names is the consumer's job.
//     A site that executes again inside one iteration gets occurrence k (~k).
//   * Status per step: error (an exception left it) > ng (a check in it failed,
//     or an NG verdict was written while it was open) > ok (it has checks and all
//     passed) > ran. An iteration takes the worst status of the steps under it.
//   * Verdict (D4/D13): every xi::ok/ng/result write of the run is counted (any
//     thread) through the xi_result.hpp observer. auto_verdict writes ONLY when
//     the script wrote nothing: the first failing check (execution order) →
//     xi::ng(code, "<path>:<check> <v> <failed rule>"), else xi::ok(1, "OK").
//     If the script wrote, the guard never writes; a script OK with a failing
//     check is flagged `"warn":"check_failed_but_ok"` in the trace verdict and
//     logged (WARN, at most once per 2 s per check site); a script NG with all
//     checks passed is logged too.
//   * Names: step / scope / check names and show keys must not contain
//     / [ ] # : ~ |  — the runtime escapes them (and %) as %XX, never fails.
//   * Workers: xi::each_parallel installs each iteration's scope on its task;
//     xi::step_context() + xi::StepScope carry a scope to an xi::async task.
//     A marker / check / show on a worker with no installed scope (or inside a
//     raw xi::parallel_for / OpenMP region) lands in the `<async>` scope.
//
// TRANSPORT (contract §2.5, §2.6, §2.9) — the edges call the P1 transport,
// xi_step_transport.hpp (namespace xi::step_tx); this header never hands it the
// arena.
//   * Demand gating (D5): expose hands out, once, the address of a never-freed
//     gate word (xi_expose_gate.hpp); the guard reads its generation (one
//     acquire load per run) and re-queries the subscribed set only when it
//     moved. No gate word → "xi.steps" fails open, show channels fail closed.
//   * At run end, xi::step_tx::plan_run applies `.level` (off / summary / full,
//     full on an NG or error run; a live viewer subscribed to "xi.steps" always
//     gets full, `.level = off` is truly off), the OK-run rate limit and `.product_sink`;
//     the trace is built only when something is sent, then pushed as one pack
//     {$channel:"xi.steps", $seq:run, trace, level, run_uid, verdict} to the
//     live sink (XI_STEP_SINK, default "expose") and/or the product sink.
//   * A crashed run's staged pushes are dropped by the host, so the guard sends
//     its partial trace (`crashed:1`, `verdict:null`) AT ONCE through expose's
//     `publish_diag` exchange, formatted into a buffer preallocated with the
//     arena: no allocation and no auto verdict on unwind.
//   * Image shows are index entries ([step,key,"image",w,h]); pixels are copied
//     (one pack to xi.ui.egress, channel `xi.show:<concrete step path>`) only
//     while that exact channel is subscribed.
//
// STATE (contract §2.7): XI_TRACE_RUN claims an arena from a DLL-global pool
// (atomic claim, capped at kPoolCap; allocated once, reused). A thread_local
// pointer names the current scope frame. Worker appends check the arena's
// run-generation stamp, so a late xi::async write after the run ended is
// dropped. No allocation on the steady-state path.
//
#include "xi_async.hpp"        // detail::run_ctx_get()
#include "xi_image.hpp"
#include "xi_io.hpp"           // xi::run_id()
#include "xi_parallel.hpp"     // xi::parallel_for, detail::t_parallel_for_depth
#include "xi_result.hpp"       // detail::add_result_observer, kResultSystemBand
#include "xi_script_pack.hpp"  // ScriptPackBuilder (+ xi_use.hpp: use(), warn_once_)
#include "xi_step_transport.hpp" // P1 transport: gate, plan_run, push_trace, publish_diag, images

#include <atomic>
#include <charconv>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <exception>
#include <iterator>
#include <mutex>
#include <random>
#include <source_location>
#include <span>
#include <string>
#include <string_view>
#include <thread>
#include <type_traits>
#include <utility>
#include <vector>

#ifndef XI_STEP_SINK
#define XI_STEP_SINK "expose"      // expose instance the trace is pushed to
#endif
#define XI_STEP_CHANNEL "xi.steps"

namespace xi {

// ---- public options -------------------------------------------------------
namespace trace {
enum Level : uint8_t { off = 0, summary = 1, full = 2 };
struct Options {
    bool        auto_verdict = true;     // contract §2.4
    Level       level        = summary;  // OK runs on the product path; see TRANSPORT
    bool        full_on_fail = true;     // NG / error runs are always `full`
    double      ok_max_hz    = 10;       // OK-run send rate limit per destination (<= 0: none)
    const char* product_sink = nullptr;  // instance name: push the trace pack there every run
    int         max_steps    = 0;        // step-entry cap (0 = the arena's kStepCap)
};
} // namespace trace

// ---- check rules ------------------------------------------------------------
enum class CheckOp : uint8_t { le, ge, lt, gt, eq, in_range, is_true };
struct Rule { CheckOp op; double lo; double hi; };
inline Rule le(double x) { return {CheckOp::le, x, 0}; }
inline Rule ge(double x) { return {CheckOp::ge, x, 0}; }
inline Rule lt(double x) { return {CheckOp::lt, x, 0}; }
inline Rule gt(double x) { return {CheckOp::gt, x, 0}; }
inline Rule eq(double x) { return {CheckOp::eq, x, 0}; }
inline Rule in_range(double lo, double hi) { return {CheckOp::in_range, lo, hi}; }
inline Rule is_true() { return {CheckOp::is_true, 0, 0}; }
struct CheckOpts {
    int         code = 0;        // NG sub-code PLC/MES see; 0 = not declared (→ 1, warned)
    const char* unit = nullptr;  // literal, e.g. "mm"
};

} // namespace xi

namespace xi::step_detail {

// ---- capacities --------------------------------------------------------------
constexpr int kMaxSites    = 4096;  // distinct step sites per script DLL
constexpr int kMaxCSites   = 1024;  // distinct check sites per script DLL
constexpr int kPoolCap     = 16;    // arenas (= concurrently traced runs)
constexpr int kRunSites    = 1024;  // (site, scope) pairs per run
constexpr int kRunCSites   = 512;
constexpr int kScopes      = 64;
constexpr int kMaxDepth    = 8;     // xi::each nesting
constexpr int kStepCap     = 2048;  // step entries (main region)
constexpr int kTail        = 64;    // reserved tail for key entries (contract §2.3)
constexpr int kIterCap     = 4096;
constexpr int kCheckCap    = 2048;
constexpr int kValCap      = 2048;
constexpr int kShowCap     = 512;
constexpr int kKeyLen      = 48;    // show / val key bytes (UTF-8 safe truncation)
constexpr int kStrLen      = 64;    // string show bytes
constexpr int kArrLen      = 8;     // number-array show elements
constexpr int kLabelLen    = 48;
constexpr int kMsgLen      = 512;
constexpr size_t kOutCap   = 1u << 19;   // trace JSON buffer per arena (no growth)
constexpr size_t kDiagCap  = 1u << 20;   // crash command buffer (the trace JSON-escaped)
constexpr long long kLogEveryMs = 2000;

inline const xi_host_api* host_() { return reinterpret_cast<const xi_host_api*>(g_use_host_api_); }
inline void log_(int lvl, const char* m) {
    if (auto* h = host_(); h && h->log) h->log(lvl, m);
}

inline int64_t mono_ns_() noexcept {
    return std::chrono::duration_cast<std::chrono::nanoseconds>(
        std::chrono::steady_clock::now().time_since_epoch()).count();
}
inline long long mono_ms_() noexcept { return mono_ns_() / 1000000; }

// Tiny spinlock (cold paths only: interning, first fail, verdict writes).
struct Spin {
    std::atomic_flag f = ATOMIC_FLAG_INIT;
    void lock() noexcept { while (f.test_and_set(std::memory_order_acquire)) std::this_thread::yield(); }
    void unlock() noexcept { f.clear(std::memory_order_release); }
};
struct SpinGuard { Spin& s; explicit SpinGuard(Spin& x) : s(x) { s.lock(); } ~SpinGuard() { s.unlock(); } };

// Copy at most n-1 bytes, never splitting a UTF-8 sequence.
inline void copy_utf8_(char* dst, size_t n, const char* src) noexcept {
    if (!src) { dst[0] = 0; return; }
    size_t len = std::strlen(src);
    if (len >= n) {
        len = n - 1;
        while (len > 0 && (static_cast<unsigned char>(src[len]) & 0xC0) == 0x80) --len;
    }
    std::memcpy(dst, src, len);
    dst[len] = 0;
}

// ---- sites ---------------------------------------------------------------------
// One per XI_STEP expansion (constinit function-local static) or per
// xi::step(name, fn) call site (from the dynamic pool, name copied).
struct Site {
    const char*      name;
    const char*      file;
    int              line;
    std::atomic<int> idx{-1};        // DLL-wide slot, assigned on first execution
    std::atomic<bool> warned{false};
    constexpr Site(const char* n, const char* f, int l) noexcept : name(n), file(f), line(l) {}
};
inline std::atomic<int> g_next_slot{0};
inline Site*            g_slots[kMaxSites] = {};

inline int assign_slot_(Site* s) noexcept {
    int cur = s->idx.load(std::memory_order_acquire);
    if (cur >= 0) return cur;
    int i = g_next_slot.fetch_add(1, std::memory_order_relaxed);
    if (i >= kMaxSites) i = kMaxSites;
    else g_slots[i] = s;
    int expected = -1;
    if (!s->idx.compare_exchange_strong(expected, i, std::memory_order_acq_rel)) return expected;
    return i;
}

// Check sites (the line of the xi::check call).
struct CSite {
    char        name[64];
    const char* file;
    int         line;
    int         code;
    const char* unit;
    std::atomic<long long> last_log_ms{-1000000};
};
inline std::atomic<int> g_next_csite{0};
inline CSite            g_csites[kMaxCSites];

// Location-keyed intern table (source_location file pointer + line + kind) for
// xi::check sites and xi::step(name, fn) sites. Lock-free lookup; insert under
// a mutex (cold: first execution of a call site).
struct LocEnt { std::atomic<const char*> file{nullptr}; uint32_t line = 0; uint32_t kind = 0; int id = -1; };
constexpr int kLocTable = 4096;
inline LocEnt     g_loc[kLocTable];
inline std::mutex g_loc_mu;
inline uint32_t loc_hash_(const char* f, uint32_t line, uint32_t kind) noexcept {
    uint64_t h = reinterpret_cast<uintptr_t>(f) * 0x9E3779B97F4A7C15ull ^ (uint64_t(line) << 2 | kind);
    h ^= h >> 29;
    return uint32_t(h) & (kLocTable - 1);
}
template <class Make>
inline int loc_intern_(const char* f, uint32_t line, uint32_t kind, Make&& make) {
    uint32_t i = loc_hash_(f, line, kind);
    for (int n = 0; n < kLocTable; ++n, i = (i + 1) & (kLocTable - 1)) {
        const char* ef = g_loc[i].file.load(std::memory_order_acquire);
        if (!ef) break;
        if (ef == f && g_loc[i].line == line && g_loc[i].kind == kind) return g_loc[i].id;
    }
    std::lock_guard<std::mutex> lk(g_loc_mu);
    i = loc_hash_(f, line, kind);
    for (int n = 0; n < kLocTable; ++n, i = (i + 1) & (kLocTable - 1)) {
        const char* ef = g_loc[i].file.load(std::memory_order_relaxed);
        if (ef == f && g_loc[i].line == line && g_loc[i].kind == kind) return g_loc[i].id;
        if (!ef) {
            int id = make();
            g_loc[i].line = line; g_loc[i].kind = kind; g_loc[i].id = id;
            g_loc[i].file.store(f, std::memory_order_release);
            return id;
        }
    }
    return -1;
}

// Dynamic step sites (xi::step(name, fn)): names copied at first execution.
constexpr int kDynSites = 512;
struct DynSite { char name[64]; Site site{nullptr, nullptr, 0}; };
inline std::atomic<int> g_next_dyn{0};
inline DynSite          g_dyn[kDynSites];

// ---- arena (per run) ----------------------------------------------------------
struct StepEnt {
    int32_t site;                // local site index
    int32_t iter;                // innermost iteration entry (-1 root / <async>)
    uint32_t k;                  // occurrence
    int64_t t0;                  // ns since the guard started
    int64_t dt;                  // ns
    std::atomic<uint8_t> s;      // status, written by the owner thread only
};
struct IterEnt {
    int16_t scope;
    int32_t parent;              // parent iteration entry (-1 none)
    int32_t index;
    std::atomic<uint8_t> s;      // worst status under it (atomic max)
    char    label[kLabelLen];
};
struct CheckEnt {
    int32_t csite;               // local csite index
    int32_t step;                // output-independent step ref (entry idx, -1 root)
    double  v, lo, hi;
    uint8_t op, vbool, ok;
};
enum : uint8_t { kVNum = 0, kVBool = 1, kVStr = 2, kVArr = 3 };
struct ValEnt {
    int32_t step;
    uint8_t type, n;
    char    key[kKeyLen];
    union { double num[kArrLen]; char str[kStrLen]; };
};
struct ShowEnt { int32_t step; int32_t w, h; uint8_t t; char key[kKeyLen]; };
struct LSite  { int32_t slot; int16_t scope; std::atomic<int32_t> next; };
struct LScope { const char* name; int16_t parent; uint8_t depth; };

struct Arena {
    std::atomic<uint64_t> gen{0};       // odd = a run is live
    std::atomic<int>      writers{0};   // worker appends in flight
    const void*           ctx = nullptr;
    long long             run = 0;
    int64_t               t_start = 0;  // steady ns
    long long             ts_ms = 0;    // wall clock ms
    const char*           entry_file = nullptr;
    trace::Options        opt{};
    int                   step_cap = kStepCap;
    Spin                  mu;

    // site / csite maps (slot → local), stamped by gen
    std::atomic<uint64_t> stag[kMaxSites];
    int32_t               slocal[kMaxSites];
    std::atomic<uint64_t> occ[kMaxSites];      // (uid << 24) | count
    std::atomic<uint64_t> ctag[kMaxCSites];
    int32_t               clocal[kMaxCSites];

    LSite   sites[kRunSites];     std::atomic<int> n_sites{0};
    int32_t csites[kRunCSites];   std::atomic<int> n_csites{0};
    LScope  scopes[kScopes];      std::atomic<int> n_scopes{0};
    int16_t async_scope = -1;

    IterEnt  iters[kIterCap];           std::atomic<int> n_iters{0};
    StepEnt  steps[kStepCap + kTail];   std::atomic<int> n_steps{0}; std::atomic<int> n_tail{0};
    CheckEnt checks[kCheckCap];         std::atomic<int> n_checks{0};
    ValEnt   vals[kValCap];             std::atomic<int> n_vals{0};
    ShowEnt  shows[kShowCap];           std::atomic<int> n_shows{0};
    std::atomic<int> drop_steps{0}, drop_checks{0}, drop_vals{0}, drop_shows{0}, drop_iters{0};
    std::atomic<uint64_t> uid_next{1};
    std::atomic<uint32_t> pend_next{1};
    std::atomic<int>      n_err{0};

    // first failing check (outside the arena, D4)
    std::atomic<bool> ff_set{false};
    CheckEnt ff{};
    int32_t  ff_main = -1;      // its index in checks[] (-1: not stored there)
    int32_t  ff_step = -1;      // step entry (-1 root / not kept)
    uint32_t ff_pend = 0;       // pending step id while that step overflows

    // verdict writes (D4), under mu
    int      writes = 0;
    int      last_code = 0;
    char     last_msg[256] = {};
    int32_t  last_step = -1;
    uint32_t last_pend = 0;

    char     run_uid[48] = {};  // "<dll nonce hex>-<run>" (D13)

    // encode (preallocated): the trace JSON, and the crash path's publish_diag command
    char*    out = nullptr;
    char*    diag = nullptr;
    int32_t  remap[kStepCap + kTail];
    int32_t  cremap[kCheckCap];
    char     msg[kMsgLen];
};

inline Arena*            g_pool[kPoolCap] = {};
inline std::atomic<int>  g_busy[kPoolCap] = {};

// Arenas live as long as the script DLL: freed at its unload (hot reload), so a
// recompile does not leak them. A task still running in the unloaded DLL is
// already undefined behaviour; nothing else holds an arena past its run.
struct PoolReaper {
    ~PoolReaper() {
        for (Arena*& a : g_pool) {
            if (!a) continue;
            delete[] a->out;
            delete[] a->diag;
            delete a;
            a = nullptr;
        }
    }
};
inline PoolReaper g_pool_reaper;

// ---- frames ------------------------------------------------------------------
// A scope frame: the run root, one xi::each iteration, a StepScope, or a
// thread's <async> scope. Trivially destructible (lives on the stack or in a
// trivially-destructible thread_local).
struct Frame {
    Arena*   a;
    uint64_t gen;
    int16_t  scope;      // local scope (-1 root)
    int32_t  iter;       // innermost iteration entry (-1 none)
    int32_t  index;      // this frame's iteration index (-1 none)
    uint64_t uid;        // iteration instance id (occurrence domain)
    int32_t  open;       // open step: entry idx, -1 none, -2 pending (overflow)
    int64_t  t0;         // open step start (ns since guard start)
    uint8_t  s;          // open step status so far
    bool     had_checks;
    bool     worker;     // appends from a non-guard thread (writers + stamp)
    bool     pend_key;   // a verdict write happened during the pending step
    uint32_t pend_id;
    int32_t  pend_site;
    int32_t  pend_iter;
    uint32_t pend_k;
    int32_t  piter;      // parent scope's iteration entry (xi::each frames)
    Frame*   prev;
};

inline thread_local Frame* t_frame = nullptr;
inline thread_local Frame  t_async{};      // this thread's <async> frame
inline thread_local bool   t_in_guard_write = false;

// Each nesting for xi::each_index() (also when not traced).
struct IdxLink { int idx; IdxLink* prev; };
inline thread_local IdxLink* t_idx = nullptr;

inline bool in_parallel_raw_() noexcept {
    if (::xi::detail::t_parallel_for_depth > 0) return true;
#ifdef _OPENMP
    return omp_in_parallel() != 0;
#else
    return false;
#endif
}

inline Arena* find_live_arena_(const void* ctx) noexcept {
    if (!ctx) return nullptr;
    for (int i = 0; i < kPoolCap; ++i) {
        Arena* a = g_pool[i];
        if (a && g_busy[i].load(std::memory_order_acquire) && a->ctx == ctx &&
            (a->gen.load(std::memory_order_acquire) & 1))
            return a;
    }
    return nullptr;
}

inline int16_t intern_scope_(Arena& a, const char* name, int16_t parent) noexcept;

inline void init_async_frame_(Frame& f, Arena* a) noexcept {
    f = Frame{};
    f.a = a;
    f.gen = a->gen.load(std::memory_order_acquire);
    if (a->async_scope < 0) {
        SpinGuard g(a->mu);
        if (a->async_scope < 0) a->async_scope = intern_scope_(*a, "<async>", -1);
    }
    f.scope = a->async_scope;
    f.iter = -1; f.index = -1;
    f.uid = a->uid_next.fetch_add(1, std::memory_order_relaxed);
    f.open = -1;
    f.worker = true;
}

// The frame a marker / check / show on this thread attributes to (nullptr: no
// live run reachable from this thread).
inline Frame* cur_frame_() noexcept {
    Frame* f = t_frame;
    if (f) [[likely]] {
        if (f->worker || !in_parallel_raw_()) return f;
        // inspect thread inside a raw parallel_for / OpenMP region → <async>
        Arena* a = f->a;
        if (t_async.a != a || t_async.gen != f->gen) init_async_frame_(t_async, a);
        return &t_async;
    }
    if (t_async.a && t_async.a->gen.load(std::memory_order_acquire) == t_async.gen &&
        t_async.a->ctx == ::xi::detail::run_ctx_get())
        return &t_async;
    Arena* a = find_live_arena_(::xi::detail::run_ctx_get());
    if (!a) return nullptr;
    init_async_frame_(t_async, a);
    return &t_async;
}

// Worker append bracket: drop when the run has ended (late async write).
struct WriteGate {
    Arena* a = nullptr;
    bool   ok = true;
    explicit WriteGate(Frame* f) noexcept {
        if (!f->worker) return;
        a = f->a;
        a->writers.fetch_add(1, std::memory_order_seq_cst);
        if (a->gen.load(std::memory_order_seq_cst) != f->gen) ok = false;
    }
    ~WriteGate() { if (a) a->writers.fetch_sub(1, std::memory_order_seq_cst); }
};

// ---- interning ---------------------------------------------------------------
inline int16_t intern_scope_(Arena& a, const char* name, int16_t parent) noexcept {
    // caller may or may not hold mu; lookups are of immutable published entries
    int n = a.n_scopes.load(std::memory_order_acquire);
    for (int i = 0; i < n; ++i)
        if (a.scopes[i].parent == parent &&
            (a.scopes[i].name == name || std::strcmp(a.scopes[i].name, name) == 0))
            return int16_t(i);
    if (n >= kScopes) return -2;
    uint8_t depth = uint8_t(parent >= 0 ? a.scopes[parent].depth + 1 : 1);
    a.scopes[n] = LScope{name, parent, depth};
    a.n_scopes.store(n + 1, std::memory_order_release);
    return int16_t(n);
}
inline int16_t intern_scope_locked_(Arena& a, const char* name, int16_t parent) noexcept {
    int n = a.n_scopes.load(std::memory_order_acquire);
    for (int i = 0; i < n; ++i)
        if (a.scopes[i].parent == parent &&
            (a.scopes[i].name == name || std::strcmp(a.scopes[i].name, name) == 0))
            return int16_t(i);
    SpinGuard g(a.mu);
    return intern_scope_(a, name, parent);
}

inline int intern_site_(Arena& a, int slot, int16_t scope) noexcept {
    if (a.stag[slot].load(std::memory_order_acquire) == a.gen.load(std::memory_order_relaxed)) {
        for (int l = a.slocal[slot]; l >= 0; l = a.sites[l].next.load(std::memory_order_acquire))
            if (a.sites[l].scope == scope) return l;
    }
    SpinGuard g(a.mu);
    const uint64_t gen = a.gen.load(std::memory_order_relaxed);
    int tail = -1;
    if (a.stag[slot].load(std::memory_order_relaxed) == gen) {
        for (int l = a.slocal[slot]; l >= 0; l = a.sites[l].next.load(std::memory_order_relaxed)) {
            if (a.sites[l].scope == scope) return l;
            tail = l;
        }
    }
    int n = a.n_sites.load(std::memory_order_relaxed);
    if (n >= kRunSites) return -1;
    a.sites[n].slot = slot;
    a.sites[n].scope = scope;
    a.sites[n].next.store(-1, std::memory_order_relaxed);
    a.n_sites.store(n + 1, std::memory_order_release);
    if (tail >= 0) a.sites[tail].next.store(n, std::memory_order_release);
    else { a.slocal[slot] = n; a.stag[slot].store(gen, std::memory_order_release); }
    return n;
}

inline int intern_csite_(Arena& a, int cslot) noexcept {
    const uint64_t gen = a.gen.load(std::memory_order_relaxed);
    if (a.ctag[cslot].load(std::memory_order_acquire) == gen) return a.clocal[cslot];
    SpinGuard g(a.mu);
    if (a.ctag[cslot].load(std::memory_order_relaxed) == gen) return a.clocal[cslot];
    int n = a.n_csites.load(std::memory_order_relaxed);
    if (n >= kRunCSites) return -1;
    a.csites[n] = cslot;
    a.n_csites.store(n + 1, std::memory_order_release);
    a.clocal[cslot] = n;
    a.ctag[cslot].store(gen, std::memory_order_release);
    return n;
}

inline uint32_t occurrence_(Arena& a, int slot, uint64_t uid) noexcept {
    std::atomic<uint64_t>& o = a.occ[slot];
    uint64_t v = o.load(std::memory_order_relaxed), nv;
    do {
        nv = ((v >> 24) == uid) ? v + 1 : ((uid << 24) | 1);
    } while (!o.compare_exchange_weak(v, nv, std::memory_order_relaxed));
    return uint32_t(nv & 0xFFFFFF);
}

inline void merge_iters_(Arena& a, int32_t it, uint8_t s) noexcept {
    for (int d = 0; it >= 0 && d < kMaxDepth + 1; ++d) {
        std::atomic<uint8_t>& x = a.iters[it].s;
        uint8_t cur = x.load(std::memory_order_relaxed);
        while (cur < s && !x.compare_exchange_weak(cur, s, std::memory_order_relaxed)) {}
        it = a.iters[it].parent;
    }
}

// ---- step open / close ----------------------------------------------------------
enum : uint8_t { kRan = 0, kOk = 1, kNg = 2, kErr = 3 };

inline void close_step_(Frame& f, int64_t now, bool error) noexcept {
    if (f.open == -1) return;
    Arena& a = *f.a;
    uint8_t s = f.s;
    if (error) s = kErr;
    else if (s < kNg && f.had_checks) s = kOk;
    if (s == kErr) a.n_err.fetch_add(1, std::memory_order_relaxed);
    if (f.open >= 0) {
        StepEnt& e = a.steps[f.open];
        e.dt = now - f.t0;
        e.s.store(s, std::memory_order_relaxed);
        merge_iters_(a, e.iter, s);
    } else {                                   // pending (overflow) step
        merge_iters_(a, f.pend_iter, s);
        bool key = s == kErr || f.pend_key ||
                   (a.ff_set.load(std::memory_order_acquire) && a.ff_pend == f.pend_id);
        int t = key ? a.n_tail.fetch_add(1, std::memory_order_relaxed) : kTail;
        if (t < kTail) {
            int idx = kStepCap + t;
            StepEnt& e = a.steps[idx];
            e.site = f.pend_site; e.iter = f.pend_iter; e.k = f.pend_k;
            e.t0 = f.t0; e.dt = now - f.t0;
            e.s.store(s, std::memory_order_relaxed);
            SpinGuard g(a.mu);
            if (a.ff_pend == f.pend_id) { a.ff_step = idx; a.ff_pend = 0; }
            if (a.last_pend == f.pend_id) { a.last_step = idx; a.last_pend = 0; }
        } else {
            a.drop_steps.fetch_add(1, std::memory_order_relaxed);
        }
    }
    f.open = -1;
}

inline void open_step_(Frame& f, int slot, int64_t now) noexcept {
    Arena& a = *f.a;
    int ls = intern_site_(a, slot, f.scope);
    if (ls < 0) { a.drop_steps.fetch_add(1, std::memory_order_relaxed); return; }
    uint32_t k = occurrence_(a, slot, f.uid);
    f.t0 = now; f.s = kRan; f.had_checks = false;
    int idx = a.n_steps.fetch_add(1, std::memory_order_relaxed);
    if (idx < a.step_cap) [[likely]] {
        StepEnt& e = a.steps[idx];
        e.site = ls; e.iter = f.iter; e.k = k; e.t0 = now; e.dt = 0;
        e.s.store(kRan, std::memory_order_relaxed);
        f.open = idx;
    } else {
        f.open = -2;
        f.pend_key = false;
        f.pend_id = a.pend_next.fetch_add(1, std::memory_order_relaxed);
        f.pend_site = ls; f.pend_iter = f.iter; f.pend_k = k;
    }
}

// Cold: once per site per DLL.
inline void warn_unarmed_(Site* s) noexcept {
    if (s->warned.exchange(true, std::memory_order_relaxed)) return;
    try {
        char key[32];
        std::snprintf(key, sizeof key, "%p", (const void*)s);
        warn_once_(host_(), "xi_step_unarmed/", key, [&]() -> std::string {
            return std::string("XI_STEP(\"") + s->name + "\") line " + std::to_string(s->line) +
                   " ran outside an XI_TRACE_RUN() run — ignored (put XI_TRACE_RUN(); first in "
                   "the inspect entry)";
        });
    } catch (...) {}
}

// The marker.
inline void mark(Site* s) noexcept {
    Frame* f = cur_frame_();
    if (!f) [[unlikely]] {
        if (!s->warned.load(std::memory_order_relaxed)) warn_unarmed_(s);
        return;
    }
    int slot = s->idx.load(std::memory_order_acquire);
    if (slot < 0) [[unlikely]] slot = assign_slot_(s);
    WriteGate wg(f);
    if (!wg.ok) return;
    const int64_t now = mono_ns_() - f->a->t_start;
    close_step_(*f, now, false);
    if (slot >= kMaxSites) [[unlikely]] { f->a->drop_steps.fetch_add(1, std::memory_order_relaxed); return; }
    open_step_(*f, slot, now);
}

inline void step_end_() noexcept {
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (!wg.ok) return;
    close_step_(*f, mono_ns_() - f->a->t_start, false);
}

// ---- xi::result observer (D4) -----------------------------------------------------
inline void on_result(int code, const char* msg) noexcept {
    if (t_in_guard_write) return;                    // the guard's own auto verdict
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (!wg.ok) return;
    Arena& a = *f->a;
    const bool ng = code < 0 && code > ::xi::kResultSystemBand;
    if (ng && f->open != -1 && f->s < kNg) {
        f->s = kNg;
        if (f->open >= 0) a.steps[f->open].s.store(kNg, std::memory_order_relaxed);
    }
    if (f->open == -2) f->pend_key = true;
    SpinGuard g(a.mu);
    ++a.writes;
    a.last_code = code;
    copy_utf8_(a.last_msg, sizeof a.last_msg, msg ? msg : "");
    a.last_step = f->open >= 0 ? f->open : -1;
    a.last_pend = f->open == -2 ? f->pend_id : 0;
}
inline const bool hook_installed_ = ::xi::detail::add_result_observer(&on_result);

// ---- transport edges (P1: xi_step_transport.hpp, contract §2.9) -------------------
// Demand gating (D5), image shows (D6), levels / rate / product path (D3), the
// crash command and run_uid (D13) are the P1 transport's job; this header calls
// it at the edges and never hands it the arena.
inline ::xi::step_tx::Gate& gate_() {
    static ::xi::step_tx::Gate& g = ::xi::step_tx::gate(XI_STEP_SINK);
    return g;
}
inline ::xi::step_tx::Rate g_rate;                         // OK-run rate slot (per script DLL)
inline void reset_rate_() noexcept { g_rate.reset(); }    // tests

// "<dll nonce hex>-<run>", formatted on first use in the run (not per run).
inline const char* run_uid_(Arena& a) noexcept {
    if (!a.run_uid[0]) ::xi::step_tx::format_run_uid(a.run_uid, sizeof a.run_uid, a.run);
    return a.run_uid;
}

// ---- names, paths, number formatting -------------------------------------------
inline bool reserved_(unsigned char c) noexcept {
    return c == '/' || c == '[' || c == ']' || c == '#' || c == ':' || c == '~' || c == '|' || c == '%';
}

// Bounded char sink. In `esc` mode every byte is written as the content of a
// JSON string (the crash path nests the trace inside publish_diag's JSON).
struct W {
    char*  p;
    char*  end;
    bool   esc = false;
    bool   over = false;
    void put(char c) noexcept { if (p < end) *p++ = c; else over = true; }
    void ch(char c) noexcept {
        if (esc) {
            if (c == '"' || c == '\\') put('\\');
            else if (static_cast<unsigned char>(c) < 0x20) { lit("\\u00"); hexb(uint8_t(c)); return; }
        }
        put(c);
    }
    void lit(const char* s) noexcept { while (*s) put(*s++); }
    void hexb(uint8_t b) noexcept { static const char* H = "0123456789ABCDEF"; put(H[b >> 4]); put(H[b & 15]); }
    void s(const char* t) noexcept { while (*t) ch(*t++); }
    void s(const char* t, size_t n) noexcept { for (size_t i = 0; i < n; ++i) ch(t[i]); }
    void i64(long long v) noexcept {
        char b[24];
        auto r = std::to_chars(b, b + sizeof b, v);
        s(b, size_t(r.ptr - b));
    }
    void num(double v) noexcept {
        if (!std::isfinite(v)) { s("null"); return; }
        if (v == 0) { ch('0'); return; }
        char b[32];
        auto r = std::to_chars(b, b + sizeof b, v);
        s(b, size_t(r.ptr - b));
    }
    // A JSON string value: quotes + JSON escapes (+ %XX for reserved name chars).
    void jstr(const char* t, bool name) noexcept {
        ch('"');
        for (; *t; ++t) {
            unsigned char c = static_cast<unsigned char>(*t);
            if (name && reserved_(c)) { ch('%'); char h[3]; static const char* H = "0123456789ABCDEF"; h[0] = H[c >> 4]; h[1] = H[c & 15]; h[2] = 0; s(h); }
            else if (c == '"') { ch('\\'); ch('"'); }
            else if (c == '\\') { ch('\\'); ch('\\'); }
            else if (c < 0x20) { ch('\\'); ch('u'); ch('0'); ch('0'); char h[3]; static const char* H = "0123456789abcdef"; h[0] = H[c >> 4]; h[1] = H[c & 15]; h[2] = 0; s(h); }
            else ch(char(c));
        }
        ch('"');
    }
    // Plain text with %XX escapes (paths, verdict messages).
    void name(const char* t) noexcept {
        for (; *t; ++t) {
            unsigned char c = static_cast<unsigned char>(*t);
            if (reserved_(c)) { ch('%'); hexb(c); } else ch(char(c));
        }
    }
};

// fmt() of the template: integers as-is, others with 2 decimals.
inline void fmt_num_(W& w, double v) noexcept {
    if (!std::isfinite(v)) { w.s("NaN"); return; }
    if (v == std::floor(v) && std::fabs(v) < 1e15) { w.i64((long long)v); return; }
    char b[48];
    int n = std::snprintf(b, sizeof b, "%.2f", v);
    if (n > 0) w.s(b, size_t(n));
}

inline const char* basename_(const char* f) {
    const char* b = f;
    for (const char* p = f; *p; ++p)
        if (*p == '/' || *p == '\\') b = p + 1;
    return b;
}
inline bool is_sep_(char c) { return c == '/' || c == '\\'; }
inline char fold_(char c) { return (c >= 'A' && c <= 'Z') ? char(c - 'A' + 'a') : c; }
// Offset of the part of `file` sent as "files[i]": past the script folder (the
// folder of the XI_TRACE_RUN file) when under it, else the basename. Never an
// absolute path.
inline int rel_offset_(const char* file, const char* entry) {
    const int base = (int)(basename_(file) - file);
    if (!entry) return base;
    const int dir = (int)(basename_(entry) - entry);
    if (dir == 0) return (is_sep_(file[0]) || (file[0] && file[1] == ':')) ? base : 0;
    for (int i = 0; i < dir; ++i) {
        const char a = file[i], b = entry[i];
        if (!a) return base;
        if (is_sep_(a) ? !is_sep_(b) : fold_(a) != fold_(b)) return base;
    }
    return dir;
}
// Compare two script-relative file names ('\\' == '/').
inline bool same_rel_(const char* x, const char* y) {
    for (;; ++x, ++y) {
        if (is_sep_(*x) && is_sep_(*y)) continue;
        if (*x != *y) return false;
        if (!*x) return true;
    }
}

// Scope chain of (scope, iter) as iteration indices, outermost first.
inline int chain_of_(const Arena& a, int16_t scope, int32_t iter, int32_t out[kMaxDepth]) noexcept {
    if (scope < 0) return 0;
    int depth = a.scopes[scope].depth;
    if (depth > kMaxDepth) depth = kMaxDepth;
    for (int d = 0; d < depth; ++d) out[d] = 0;
    for (int32_t it = iter; it >= 0;) {
        const IterEnt& e = a.iters[it];
        int d = a.scopes[e.scope].depth - 1;
        if (d >= 0 && d < depth) out[d] = e.index;
        it = e.parent;
    }
    return depth;
}

// Concrete path prefix "slot[1]/part[0]/" of (scope, iter).
inline void write_prefix_(W& w, const Arena& a, int16_t scope, int32_t iter) noexcept {
    if (scope < 0) return;
    int32_t chain[kMaxDepth];
    int depth = chain_of_(a, scope, iter, chain);
    int16_t sc[kMaxDepth];
    int n = 0;
    for (int16_t s = scope; s >= 0 && n < kMaxDepth; s = a.scopes[s].parent) sc[n++] = s;
    for (int d = 0; d < depth && d < n; ++d) {
        const LScope& S = a.scopes[sc[n - 1 - d]];
        if (std::strcmp(S.name, "<async>") == 0) { w.s("<async>"); }
        else { w.name(S.name); w.ch('['); w.i64(chain[d]); w.ch(']'); }
        w.ch('/');
    }
}

inline const char* site_name_(int slot) { return g_slots[slot]->name; }

inline void write_step_path_(W& w, const Arena& a, int32_t step) noexcept {
    if (step < 0) { w.s("<root>"); return; }
    const StepEnt& e = a.steps[step];
    const LSite& ls = a.sites[e.site];
    write_prefix_(w, a, ls.scope, e.iter);
    w.name(site_name_(ls.slot));
    if (e.k > 1) { w.ch('~'); w.i64(e.k); }
}

inline const char* op_name_(uint8_t op) {
    static const char* N[] = {"le", "ge", "lt", "gt", "eq", "in_range", "is_true"};
    return op < 7 ? N[op] : "is_true";
}
// ruleText(op, lim, false) of the template.
inline void write_fail_rule_(W& w, const CheckEnt& c) noexcept {
    switch (CheckOp(c.op)) {
        case CheckOp::le: w.s("> "); fmt_num_(w, c.lo); break;
        case CheckOp::ge: w.s("< "); fmt_num_(w, c.lo); break;
        case CheckOp::lt: w.s("\xE2\x89\xA5 "); fmt_num_(w, c.lo); break;            // ≥
        case CheckOp::gt: w.s("\xE2\x89\xA4 "); fmt_num_(w, c.lo); break;            // ≤
        case CheckOp::eq: w.s("\xE2\x89\xA0 "); fmt_num_(w, c.lo); break;            // ≠
        case CheckOp::in_range:
            w.s("\xE2\x88\x89 ["); fmt_num_(w, c.lo); w.s(", "); fmt_num_(w, c.hi); w.ch(']');  // ∉
            break;
        default: w.s("\xE4\xB8\x8D\xE6\x88\x90\xE7\xAB\x8B"); break;                    // 不成立
    }
}

// ---- encoder: xi.trace/1 ----------------------------------------------------------
struct Verdict {
    bool        present = false;
    int         code = 0;
    const char* msg = "";
    const char* src = "none";
    int32_t     step = -1;      // entry index (pre-remap)
    bool        check = false;  // first failing check present
    bool        warn_ok = false;
};

// Encode the run in `a` into `w`. Returns false when the buffer overflowed.
inline bool encode_(Arena& a, W& w, trace::Level level, bool crashed, const Verdict& v) noexcept {
    const bool full = level == trace::full;
    const int nmain = std::min(a.n_steps.load(std::memory_order_relaxed), a.step_cap);
    const int ntail = std::min(a.n_tail.load(std::memory_order_relaxed), kTail);
    const int nck   = std::min(a.n_checks.load(std::memory_order_relaxed), kCheckCap);
    const int nval  = std::min(a.n_vals.load(std::memory_order_relaxed), kValCap);
    const int nshow = std::min(a.n_shows.load(std::memory_order_relaxed), kShowCap);
    const int nit   = std::min(a.n_iters.load(std::memory_order_relaxed), kIterCap);
    const int nsite = a.n_sites.load(std::memory_order_relaxed);
    const int ncs   = a.n_csites.load(std::memory_order_relaxed);
    const int nsc   = a.n_scopes.load(std::memory_order_relaxed);
    const bool ffset = a.ff_set.load(std::memory_order_acquire);

    // steps kept at this level → output index
    int out_n = 0;
    auto keep_step = [&](int i) {
        if (full) return true;
        uint8_t s = a.steps[i].s.load(std::memory_order_relaxed);
        return s >= kNg || i == v.step || (ffset && i == a.ff_step);
    };
    for (int i = 0; i < nmain; ++i) a.remap[i] = keep_step(i) ? out_n++ : -1;
    for (int t = 0; t < ntail; ++t) a.remap[kStepCap + t] = keep_step(kStepCap + t) ? out_n++ : -1;
    auto ref = [&](int32_t step) -> int32_t {
        if (step < 0) return -1;
        if (step < nmain || (step >= kStepCap && step < kStepCap + ntail)) return a.remap[step];
        return -1;
    };
    auto keep_by_step = [&](int32_t step) { return full || (step >= 0 && ref(step) >= 0); };

    // files: entry first
    const char* files[kRunSites + kRunCSites + 1];
    int nf = 0;
    const char* entry = a.entry_file ? a.entry_file : "";
    files[nf++] = entry + rel_offset_(entry, entry);
    auto file_ix = [&](const char* f) -> int {
        const char* r = f + rel_offset_(f, a.entry_file);
        for (int i = 0; i < nf; ++i) if (same_rel_(files[i], r)) return i;
        files[nf] = r;
        return nf++;
    };
    int sfile[kRunSites];
    for (int i = 0; i < nsite; ++i) sfile[i] = file_ix(g_slots[a.sites[i].slot]->file);
    int cfile[kRunCSites];
    for (int i = 0; i < ncs; ++i) cfile[i] = file_ix(g_csites[a.csites[i]].file);

    w.s("{\"schema\":\"xi.trace/1\",\"level\":");
    w.s(full ? "\"full\"" : "\"summary\"");
    w.s(",\"run\":"); w.i64(a.run);
    w.s(",\"run_uid\":"); w.jstr(run_uid_(a), false);
    w.s(",\"ts\":"); w.i64(a.ts_ms);
    w.s(",\"ref\":null,\"phash\":\"\",\"file\":0,\"files\":[");
    for (int i = 0; i < nf; ++i) {
        if (i) w.ch(',');
        w.ch('"');
        for (const char* p = files[i]; *p; ++p) {
            if (*p == '\\') w.ch('/');
            else if (*p == '"') { w.ch('\\'); w.ch('"'); }
            else w.ch(*p);
        }
        w.ch('"');
    }
    w.s("],\"scopes\":[");
    for (int i = 0; i < nsc; ++i) {
        if (i) w.ch(',');
        w.ch('['); w.jstr(a.scopes[i].name, true); w.ch(','); w.i64(a.scopes[i].parent); w.ch(']');
    }
    w.s("],\"sites\":[");
    for (int i = 0; i < nsite; ++i) {
        const Site* s = g_slots[a.sites[i].slot];
        if (i) w.ch(',');
        w.ch('['); w.i64(sfile[i]); w.ch(','); w.i64(s->line); w.ch(',');
        w.jstr(s->name, true); w.ch(','); w.i64(a.sites[i].scope); w.ch(']');
    }
    w.s("],\"csites\":[");
    for (int i = 0; i < ncs; ++i) {
        const CSite& c = g_csites[a.csites[i]];
        if (i) w.ch(',');
        w.ch('['); w.i64(cfile[i]); w.ch(','); w.i64(c.line); w.ch(',');
        w.jstr(c.name, true); w.ch(','); w.i64(c.code);
        if (c.unit) { w.ch(','); w.jstr(c.unit, false); }
        w.ch(']');
    }
    w.s("],\"iters\":[");
    int32_t chain[kMaxDepth];
    for (int i = 0; i < nit; ++i) {
        const IterEnt& e = a.iters[i];
        if (i) w.ch(',');
        w.ch('['); w.i64(e.scope); w.s(",[");
        int d = chain_of_(a, e.scope, i, chain);
        for (int j = 0; j < d; ++j) { if (j) w.ch(','); w.i64(chain[j]); }
        w.s("],");
        if (e.label[0]) w.jstr(e.label, false); else w.s("null");
        w.ch(','); w.i64(e.s.load(std::memory_order_relaxed)); w.ch(']');
    }
    w.s("],\"steps\":[");
    bool first = true;
    auto put_step = [&](int i) {
        const StepEnt& e = a.steps[i];
        if (!first) w.ch(',');
        first = false;
        w.ch('['); w.i64(e.site); w.s(",[");
        int d = chain_of_(a, a.sites[e.site].scope, e.iter, chain);
        for (int j = 0; j < d; ++j) { if (j) w.ch(','); w.i64(chain[j]); }
        w.s("],"); w.i64(e.k); w.ch(',');
        w.i64(e.t0 / 1000); w.ch(','); w.i64(e.dt / 1000); w.ch(',');
        w.i64(e.s.load(std::memory_order_relaxed)); w.ch(']');
    };
    for (int i = 0; i < nmain; ++i) if (a.remap[i] >= 0) put_step(i);
    for (int t = 0; t < ntail; ++t) if (a.remap[kStepCap + t] >= 0) put_step(kStepCap + t);

    // checks: main region, then the first failing check if it is not in there
    w.s("],\"checks\":[");
    int out_c = 0;
    int32_t ff_out = -1;
    auto put_check = [&](const CheckEnt& c, int32_t step) {
        if (out_c) w.ch(',');
        w.ch('['); w.i64(c.csite); w.ch(','); w.i64(ref(step)); w.ch(',');
        if (c.vbool) w.s(c.v != 0 ? "true" : "false"); else w.num(c.v);
        w.ch(','); w.ch('"'); w.s(op_name_(c.op)); w.s("\",");
        switch (CheckOp(c.op)) {
            case CheckOp::in_range: w.ch('['); w.num(c.lo); w.ch(','); w.num(c.hi); w.ch(']'); break;
            case CheckOp::is_true: w.s("null"); break;
            default: w.num(c.lo); break;
        }
        w.ch(','); w.ch(c.ok ? '1' : '0'); w.ch(']');
        return out_c++;
    };
    for (int i = 0; i < nck; ++i) {
        const CheckEnt& c = a.checks[i];
        const bool is_ff = ffset && i == a.ff_main;
        a.cremap[i] = -1;
        if (!keep_by_step(c.step) && !is_ff) continue;
        if (!full && c.ok && !is_ff) continue;
        int32_t step = is_ff ? a.ff_step : c.step;
        a.cremap[i] = put_check(c, step);
        if (is_ff) ff_out = a.cremap[i];
    }
    if (ffset && ff_out < 0) ff_out = put_check(a.ff, a.ff_step);

    w.s("],\"vals\":[");
    first = true;
    for (int i = 0; i < nval; ++i) {
        const ValEnt& e = a.vals[i];
        if (!keep_by_step(e.step)) continue;
        if (!first) w.ch(',');
        first = false;
        w.ch('['); w.i64(ref(e.step)); w.ch(','); w.jstr(e.key, true); w.ch(',');
        switch (e.type) {
            case kVBool: w.s(e.num[0] != 0 ? "true" : "false"); break;
            case kVStr: w.jstr(e.str, false); break;
            case kVArr:
                w.ch('[');
                for (int j = 0; j < e.n; ++j) { if (j) w.ch(','); w.num(e.num[j]); }
                w.ch(']');
                break;
            default: w.num(e.num[0]); break;
        }
        w.ch(']');
    }
    w.s("],\"shows\":[");
    first = true;
    for (int i = 0; i < nshow; ++i) {
        const ShowEnt& e = a.shows[i];
        if (!keep_by_step(e.step)) continue;
        if (!first) w.ch(',');
        first = false;
        w.ch('['); w.i64(ref(e.step)); w.ch(','); w.jstr(e.key, true);
        w.s(e.t == 1 ? ",\"geom\"" : ",\"image\"");
        if (e.w || e.h) { w.ch(','); w.i64(e.w); w.ch(','); w.i64(e.h); }
        w.ch(']');
    }
    w.s("],\"verdict\":");
    if (!v.present) w.s("null");
    else {
        w.s("{\"code\":"); w.i64(v.code);
        w.s(",\"msg\":"); w.jstr(v.msg, false);
        w.s(",\"src\":\""); w.s(v.src); w.ch('"');
        w.s(",\"step\":");
        int32_t vs = ref(v.step);
        if (vs >= 0) w.i64(vs); else w.s("null");
        w.s(",\"check\":");
        if (v.check && ff_out >= 0) w.i64(ff_out); else w.s("null");
        if (v.warn_ok) w.s(",\"warn\":\"check_failed_but_ok\"");
        w.ch('}');
    }
    const int ds = a.drop_steps.load(), dv = a.drop_vals.load(), dc = a.drop_checks.load(),
              dsh = a.drop_shows.load();
    if (ds || dv || dc || dsh) {
        w.s(",\"trunc\":{");
        bool f1 = true;
        auto kv = [&](const char* k, int n) {
            if (!n) return;
            if (!f1) w.ch(',');
            f1 = false;
            w.ch('"'); w.s(k); w.s("\":"); w.i64(n);
        };
        kv("steps", ds); kv("vals", dv); kv("checks", dc); kv("shows", dsh);
        w.ch('}');
    }
    if (crashed) w.s(",\"crashed\":1");
    w.ch('}');
    return !w.over;
}

// ---- pool -----------------------------------------------------------------------
inline Arena* claim_arena_(int* slot) {
    for (int i = 0; i < kPoolCap; ++i) {
        int z = 0;
        if (g_busy[i].load(std::memory_order_relaxed) == 0 &&
            g_busy[i].compare_exchange_strong(z, 1, std::memory_order_acq_rel)) {
            if (!g_pool[i]) {
                Arena* a = nullptr;
                try {
                    a = new Arena();
                    a->out = new char[kOutCap];
                    a->diag = new char[kDiagCap];
                } catch (...) {
                    if (a) { delete[] a->out; delete[] a->diag; }
                    delete a;
                    g_busy[i].store(0, std::memory_order_release);
                    return nullptr;
                }
                g_pool[i] = a;
            }
            *slot = i;
            return g_pool[i];
        }
    }
    return nullptr;
}
inline void release_arena_(int slot) { g_busy[slot].store(0, std::memory_order_release); }

// ---- delivery ----------------------------------------------------------------------
inline std::atomic<long long> g_pushes{0};     // trace packs pushed (diagnostics / tests)

// Crash path: encode into the arena's buffer, format the publish_diag command
// into the arena's second buffer and send it through the raw exchange door.
// Both buffers are preallocated with the arena: no allocation on unwind.
inline bool publish_crash_(Arena& a) noexcept {
    Verdict none;
    for (trace::Level lv : {trace::full, trace::summary}) {
        W w{a.out, a.out + kOutCap};
        if (!encode_(a, w, lv, true, none)) continue;
        const size_t n = ::xi::step_tx::format_diag(a.diag, kDiagCap,
                                                     std::string_view(a.out, size_t(w.p - a.out)),
                                                     a.run, run_uid_(a));
        if (!n) continue;                          // does not fit: try the summary
        char reply[128];
        return ::xi::step_tx::publish_diag(XI_STEP_SINK, a.diag, reply, (int)sizeof reply);
    }
    return false;
}

inline std::atomic<long long> g_crash_log_ms{-1000000};
inline std::atomic<long long> g_crash_skipped{0};
inline std::atomic<const void*> g_crash_last{nullptr};

inline void log_crash_(Arena& a, int32_t step, bool pushed) noexcept {
    const void* key = step >= 0 ? (const void*)g_slots[a.sites[a.steps[step].site].slot] : nullptr;
    const long long now = mono_ms_();
    if (g_crash_last.load() == key && now - g_crash_log_ms.load() < kLogEveryMs) {
        g_crash_skipped.fetch_add(1);
        return;
    }
    g_crash_last.store(key);
    g_crash_log_ms.store(now);
    const long long skipped = g_crash_skipped.exchange(0);
    char line[kMsgLen];
    W w{line, line + sizeof line - 1};
    w.lit("xi.steps: run "); w.i64(a.run); w.lit(" threw ");
    if (step >= 0) {
        const Site* s = g_slots[a.sites[a.steps[step].site].slot];
        w.lit("in step \""); write_step_path_(w, a, step); w.lit("\" (");
        w.s(basename_(s->file)); w.ch(':'); w.i64(s->line); w.ch(')');
    } else {
        w.lit("before any step");
    }
    if (!pushed) w.lit(" [no xi.steps subscriber]");
    if (skipped) { w.lit(" (+"); w.i64(skipped); w.lit(" more crashed run(s) not logged)"); }
    *w.p = 0;
    log_(2, line);
}

// Default step-entry cap when Options::max_steps is 0 (0 = kStepCap). Tests and
// diagnostics only (the shared-fixture runner reproduces the 8-entry `trunc` case).
inline std::atomic<int> g_max_steps_default{0};

// ---- the guard ---------------------------------------------------------------------
class RunGuard {
public:
    RunGuard(const char* entry_file, trace::Options opt = {}) noexcept
        : exc_(std::uncaught_exceptions()) {
        if (!hook_installed_) [[unlikely]] {
            try {
                warn_once_(host_(), "xi_step_no_observer/", "", []() -> std::string {
                    return "xi_step: the xi::result observer table is full — the trace cannot "
                           "count verdict writes; auto verdict may double-write";
                });
            } catch (...) {}
        }
        if (t_frame || in_parallel_raw_() || find_live_arena_(::xi::detail::run_ctx_get())) {
            inert_warn_("XI_TRACE_RUN() inside an already traced run (nested call, a worker of a "
                        "traced run, or parallel code) — ignored; put it only first in the entry");
            return;
        }
        a_ = claim_arena_(&slot_);
        if (!a_) {
            inert_warn_("XI_TRACE_RUN(): all trace arenas are busy — this run is not traced");
            return;
        }
        Arena& a = *a_;
        a.opt = opt;
        const int ms = opt.max_steps > 0 ? opt.max_steps : g_max_steps_default.load(std::memory_order_relaxed);
        a.step_cap = (ms > 0 && ms < kStepCap) ? ms : kStepCap;
        a.ctx = ::xi::detail::run_ctx_get();
        a.run = ::xi::run_id();
        a.entry_file = entry_file;
        a.ts_ms = std::chrono::duration_cast<std::chrono::milliseconds>(
                      std::chrono::system_clock::now().time_since_epoch()).count();
        a.n_sites.store(0, std::memory_order_relaxed);
        a.n_csites.store(0, std::memory_order_relaxed);
        a.n_scopes.store(0, std::memory_order_relaxed);
        a.async_scope = -1;
        a.n_iters.store(0, std::memory_order_relaxed);
        a.n_steps.store(0, std::memory_order_relaxed);
        a.n_tail.store(0, std::memory_order_relaxed);
        a.n_checks.store(0, std::memory_order_relaxed);
        a.n_vals.store(0, std::memory_order_relaxed);
        a.n_shows.store(0, std::memory_order_relaxed);
        a.drop_steps.store(0); a.drop_checks.store(0); a.drop_vals.store(0);
        a.drop_shows.store(0); a.drop_iters.store(0);
        a.n_err.store(0, std::memory_order_relaxed);
        a.ff_set.store(false, std::memory_order_relaxed);
        a.ff_main = -1; a.ff_step = -1; a.ff_pend = 0;
        a.writes = 0; a.last_code = 0; a.last_msg[0] = 0; a.last_step = -1; a.last_pend = 0;
        a.run_uid[0] = 0;                          // formatted when something is sent
        try { gate_().sync(); } catch (...) {}     // one acquire load unless expose's gen moved
        a.t_start = mono_ns_();
        a.gen.fetch_add(1, std::memory_order_seq_cst);          // odd: live
        root_ = Frame{};
        root_.a = a_;
        root_.gen = a.gen.load(std::memory_order_relaxed);
        root_.scope = -1; root_.iter = -1; root_.index = -1;
        root_.uid = a.uid_next.fetch_add(1, std::memory_order_relaxed);
        root_.open = -1;
        t_frame = &root_;
    }
    ~RunGuard() {
        if (!a_) return;
        Arena& a = *a_;
        const bool threw = std::uncaught_exceptions() > exc_;
        close_step_(root_, mono_ns_() - a.t_start, threw);
        t_frame = nullptr;
        a.gen.fetch_add(1, std::memory_order_seq_cst);           // even: closed
        while (a.writers.load(std::memory_order_seq_cst) != 0) std::this_thread::yield();
        if (threw) {
            // No verdict, no auto verdict (the host records XI_SYS_CRASHED).
            // `.level = off` sends nothing, a crash included.
            const bool pushed = a.opt.level != trace::off && publish_crash_(a);
            int32_t err = -1;
            const int nmain = std::min(a.n_steps.load(), a.step_cap);
            for (int i = 0; i < nmain; ++i) if (a.steps[i].s.load() == kErr) err = i;
            for (int t = 0, nt = std::min(a.n_tail.load(), kTail); t < nt; ++t)
                if (a.steps[kStepCap + t].s.load() == kErr) err = kStepCap + t;
            log_crash_(a, err, pushed);
            release_arena_(slot_);
            return;
        }
        try { finish_(a); } catch (...) {}
        release_arena_(slot_);
    }
    RunGuard(const RunGuard&) = delete;
    RunGuard& operator=(const RunGuard&) = delete;

private:
    static void inert_warn_(const char* m) noexcept {
        try { warn_once_(host_(), "xi_step_inert/", m, [m]() -> std::string { return m; }); } catch (...) {}
    }

    // Verdict (D4/D13) + delivery (D3). Normal (non-crashed) runs only.
    void finish_(Arena& a) {
        Verdict v;
        const bool ffset = a.ff_set.load(std::memory_order_acquire);
        if (a.writes > 0) {
            v.present = true; v.src = "script"; v.code = a.last_code; v.msg = a.last_msg;
            v.step = a.last_step; v.check = ffset;
            const bool script_ng = a.last_code < 0;
            if (ffset && !script_ng) {
                v.warn_ok = a.last_code > 0;
                log_mismatch_(a, true);
            } else if (!ffset && script_ng && a.n_checks.load(std::memory_order_relaxed) > 0) {
                log_mismatch_(a, false);
            }
        } else if (a.opt.auto_verdict) {
            v.present = true;
            if (ffset) {
                const CSite& cs = g_csites[a.csites[a.ff.csite]];
                v.src = "check"; v.code = -(cs.code < 1 ? 1 : cs.code);
                v.step = a.ff_step; v.check = true;
                W w{a.msg, a.msg + kMsgLen - 1};
                write_step_path_(w, a, a.ff_step);
                w.ch(':'); w.name(cs.name); w.ch(' ');
                if (a.ff.vbool) w.s(a.ff.v != 0 ? "true" : "false"); else fmt_num_(w, a.ff.v);
                w.ch(' ');
                write_fail_rule_(w, a.ff);
                *w.p = 0;
                v.msg = a.msg;
            } else {
                v.src = "auto"; v.code = 1; v.msg = "OK";
            }
            t_in_guard_write = true;
            ::xi::result(v.code, v.msg);
            t_in_guard_write = false;
        } else {
            v.present = true; v.src = "none"; v.code = 0; v.msg = "";
        }
        // Outcome for the level / rate rules: a failing check counts as NG even
        // when the script wrote OK (check_failed_but_ok must not be rate-limited away).
        const bool ng = (v.code < 0 && v.code > ::xi::kResultSystemBand) || ffset;
        const auto outcome = a.n_err.load(std::memory_order_relaxed) > 0 ? ::xi::step_tx::Outcome::error
                           : ng ? ::xi::step_tx::Outcome::ng : ::xi::step_tx::Outcome::ok;
        ::xi::step_tx::Policy pol;
        pol.level        = ::xi::step_tx::Level(uint8_t(a.opt.level));
        pol.full_on_fail = a.opt.full_on_fail;
        pol.ok_max_hz    = a.opt.ok_max_hz;
        pol.product_sink = a.opt.product_sink;
        if (pol.level == ::xi::step_tx::Level::off) return;      // nothing sent; verdict written
        const bool live = gate_().steps_wanted();
        const ::xi::step_tx::Plan plan = ::xi::step_tx::plan_run(pol, outcome, live, g_rate, mono_ns_() / 1000);
        if (!plan.send()) return;                               // nobody watching: nothing built
        // A live viewer always gets `full`; the product sink gets plan.level.
        // Same level (or one destination) → one encode, one pack.
        const auto to_tr = [](::xi::step_tx::Level l) { return l == ::xi::step_tx::Level::full ? trace::full : trace::summary; };
        const auto send_ = [&](trace::Level want, bool live, bool product) {
            trace::Level lv = want;
            W w{a.out, a.out + kOutCap};
            if (!encode_(a, w, lv, false, v)) {
                lv = trace::summary;
                w = W{a.out, a.out + kOutCap};
                if (!encode_(a, w, lv, false, v)) return;
            }
            const ScriptPack p = ::xi::step_tx::build_trace_pack(
                std::string_view(a.out, size_t(w.p - a.out)), a.run, run_uid_(a),
                lv == trace::full ? ::xi::step_tx::Level::full : ::xi::step_tx::Level::summary,
                v.present ? v.code : 0);
            if (live && ::xi::step_tx::push_trace(XI_STEP_SINK, p)) g_pushes.fetch_add(1, std::memory_order_relaxed);
            if (product && ::xi::step_tx::push_trace(a.opt.product_sink, p)) g_pushes.fetch_add(1, std::memory_order_relaxed);
        };
        if (plan.live && plan.product && plan.live_level != plan.level) {
            send_(to_tr(plan.live_level), true, false);
            send_(to_tr(plan.level), false, true);
        } else {
            send_(to_tr(plan.live ? plan.live_level : plan.level), plan.live, plan.product);
        }
    }

    // WARN, at most once per 2 s per check site (script OK + failing check) or
    // globally (script NG + all checks passed).
    static void log_mismatch_(Arena& a, bool ok_but_failed) noexcept {
        static std::atomic<long long> s_ng_ms{-1000000};
        const long long now = mono_ms_();
        std::atomic<long long>& last = ok_but_failed ? g_csites[a.csites[a.ff.csite]].last_log_ms : s_ng_ms;
        long long prev = last.load();
        if (now - prev < kLogEveryMs || !last.compare_exchange_strong(prev, now)) return;
        char line[kMsgLen];
        W w{line, line + sizeof line - 1};
        w.lit("xi.steps: run "); w.i64(a.run);
        if (ok_but_failed) {
            w.lit(" check_failed_but_ok: the script wrote verdict ");
            w.i64(a.last_code);
            w.lit(" but check \"");
            write_step_path_(w, a, a.ff_step);
            w.ch(':'); w.name(g_csites[a.csites[a.ff.csite]].name);
            w.lit("\" failed (the script's verdict stands; check \xE5\xA4\xB1\xE6\x95\x97\xE4\xBD\x86\xE5\x88\xA4\xE5\xAE\x9A OK)");
        } else {
            w.lit(" the script wrote NG "); w.i64(a.last_code);
            w.lit(" but every xi::check passed (the script's verdict stands)");
        }
        *w.p = 0;
        log_(2, line);
    }

    Arena* a_ = nullptr;
    int    slot_ = -1;
    int    exc_;
    Frame  root_{};
};

} // namespace xi::step_detail

namespace xi {

// ---- step_end / scoped step --------------------------------------------------------
inline void step_end() noexcept { step_detail::step_end_(); }

namespace step_detail {
inline Site* dyn_site_(const char* name, const std::source_location& loc) {
    int id = loc_intern_(loc.file_name(), loc.line(), 1, [&]() -> int {
        int i = g_next_dyn.fetch_add(1, std::memory_order_relaxed);
        if (i >= kDynSites) return -1;
        DynSite& d = g_dyn[i];
        copy_utf8_(d.name, sizeof d.name, name);
        d.site.name = d.name;
        d.site.file = loc.file_name();
        d.site.line = int(loc.line());
        return i;
    });
    return id >= 0 ? &g_dyn[id].site : nullptr;
}
struct StepCloser {
    int exc = std::uncaught_exceptions();
    ~StepCloser() {
        Frame* f = cur_frame_();
        if (!f) return;
        WriteGate wg(f);
        if (!wg.ok) return;
        close_step_(*f, mono_ns_() - f->a->t_start, std::uncaught_exceptions() > exc);
    }
};
} // namespace step_detail

// auto v = xi::step("name", [&]{ ...; return x; });  — a step that ends exactly
// when fn returns (or throws: error). Same path rules as XI_STEP.
template <class F>
decltype(auto) step(const char* name, F&& fn,
                    std::source_location loc = std::source_location::current()) {
    if (step_detail::Site* s = step_detail::dyn_site_(name, loc)) step_detail::mark(s);
    step_detail::StepCloser closer;
    return std::forward<F>(fn)();
}

// ---- checks ------------------------------------------------------------------------
namespace step_detail {
inline int csite_(const char* name, const CheckOpts& o, const std::source_location& loc) {
    return loc_intern_(loc.file_name(), loc.line(), 2, [&]() -> int {
        int i = g_next_csite.fetch_add(1, std::memory_order_relaxed);
        if (i >= kMaxCSites) return -1;
        CSite& c = g_csites[i];
        copy_utf8_(c.name, sizeof c.name, name);
        c.file = loc.file_name();
        c.line = int(loc.line());
        c.code = o.code > 0 ? o.code : 1;
        c.unit = o.unit;
        if (o.code <= 0) {
            try {
                char key[32];
                std::snprintf(key, sizeof key, "%d", i);
                std::string nm = c.name;
                int line = c.line;
                warn_once_(host_(), "xi_check_no_code/", key, [&]() -> std::string {
                    return "xi::check(\"" + nm + "\") line " + std::to_string(line) +
                           " has no .code — its NG code is 1 (declare {.code = n})";
                });
            } catch (...) {}
        }
        return i;
    });
}

inline bool check_(const char* name, double v, bool vbool, Rule r, const CheckOpts& o,
                   const std::source_location& loc) noexcept {
    bool pass;
    switch (r.op) {
        case CheckOp::le: pass = v <= r.lo; break;
        case CheckOp::ge: pass = v >= r.lo; break;
        case CheckOp::lt: pass = v < r.lo; break;
        case CheckOp::gt: pass = v > r.lo; break;
        case CheckOp::eq: pass = v == r.lo; break;
        case CheckOp::in_range: pass = v >= r.lo && v <= r.hi; break;
        default: pass = v != 0 && !std::isnan(v); break;
    }
    Frame* f = cur_frame_();
    if (!f) return pass;
    WriteGate wg(f);
    if (!wg.ok) return pass;
    Arena& a = *f->a;
    int cs;
    try { cs = csite_(name, o, loc); } catch (...) { cs = -1; }
    if (cs < 0) return pass;
    int lc = intern_csite_(a, cs);
    if (lc < 0) { a.drop_checks.fetch_add(1, std::memory_order_relaxed); return pass; }
    CheckEnt e{lc, f->open >= 0 ? f->open : -1, v, r.lo, r.hi, uint8_t(r.op), uint8_t(vbool), uint8_t(pass)};
    bool is_ff = false;
    if (f->open != -1) {
        f->had_checks = true;
        if (!pass && f->s < kNg) {
            f->s = kNg;
            if (f->open >= 0) a.steps[f->open].s.store(kNg, std::memory_order_relaxed);
        }
    }
    if (!pass && !a.ff_set.load(std::memory_order_relaxed)) {
        SpinGuard g(a.mu);
        if (!a.ff_set.load(std::memory_order_relaxed)) {
            a.ff = e;
            a.ff_step = f->open >= 0 ? f->open : -1;
            a.ff_pend = f->open == -2 ? f->pend_id : 0;
            a.ff_main = -1;
            a.ff_set.store(true, std::memory_order_release);
            is_ff = true;
        }
    }
    if (f->open == -2) {                       // overflow step: only the first fail survives
        if (!is_ff) a.drop_checks.fetch_add(1, std::memory_order_relaxed);
        return pass;
    }
    int idx = a.n_checks.fetch_add(1, std::memory_order_relaxed);
    if (idx >= kCheckCap) {
        if (!is_ff) a.drop_checks.fetch_add(1, std::memory_order_relaxed);
        return pass;
    }
    a.checks[idx] = e;
    if (is_ff) { SpinGuard g(a.mu); a.ff_main = idx; }
    return pass;
}
} // namespace step_detail

// xi::check("寬度", w, xi::in_range(lo, hi), {.code = 2}) — records value, rule,
// pass; returns pass. A bare bool needs no rule.
template <class V>
    requires std::is_arithmetic_v<V>
bool check(const char* name, V value, Rule rule, CheckOpts opts = {},
           std::source_location loc = std::source_location::current()) noexcept {
    return step_detail::check_(name, double(value), std::is_same_v<V, bool>, rule, opts, loc);
}
template <class B>
    requires std::is_same_v<B, bool>
bool check(const char* name, B value, CheckOpts opts = {},
           std::source_location loc = std::source_location::current()) noexcept {
    return step_detail::check_(name, value ? 1.0 : 0.0, true, is_true(), opts, loc);
}

// ---- shows -------------------------------------------------------------------------
namespace step_detail {
inline ValEnt* val_slot_(Frame*& f, const char* key, WriteGate& wg) noexcept {
    if (!wg.ok) return nullptr;
    Arena& a = *f->a;
    if (f->open == -2) { a.drop_vals.fetch_add(1, std::memory_order_relaxed); return nullptr; }
    int idx = a.n_vals.fetch_add(1, std::memory_order_relaxed);
    if (idx >= kValCap) { a.drop_vals.fetch_add(1, std::memory_order_relaxed); return nullptr; }
    ValEnt& e = a.vals[idx];
    e.step = f->open >= 0 ? f->open : -1;
    copy_utf8_(e.key, sizeof e.key, key);
    return &e;
}
inline void show_num_(const char* key, double v, uint8_t type) noexcept {
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (ValEnt* e = val_slot_(f, key, wg)) { e->type = type; e->n = 1; e->num[0] = v; }
}
inline void show_str_(const char* key, std::string_view s) noexcept {
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (ValEnt* e = val_slot_(f, key, wg)) {
        e->type = kVStr;
        size_t n = std::min(s.size(), size_t(kStrLen - 1));
        while (n < s.size() && n > 0 && (static_cast<unsigned char>(s[n]) & 0xC0) == 0x80) --n;
        std::memcpy(e->str, s.data(), n);
        e->str[n] = 0;
    }
}
inline void show_arr_(const char* key, const double* p, size_t n) noexcept {
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (ValEnt* e = val_slot_(f, key, wg)) {
        e->type = kVArr;
        e->n = uint8_t(std::min(n, size_t(kArrLen)));
        for (int i = 0; i < e->n; ++i) e->num[i] = p[i];
    }
}

inline std::atomic<long long> g_image_pushes{0};   // tests: pixel copies made

// A subscribed image show: match the step's concrete path against the
// subscribed xi.show:<path> channels and hand the image to the P1 transport
// (the one pixel copy, to xi.ui.egress). Cold: only while a show is subscribed.
inline void push_show_image_(Arena& a, int32_t step, const char* key, const ::xi::Image& img) {
    const StepEnt& e = a.steps[step];
    const LSite& ls = a.sites[e.site];
    int32_t idx[kMaxDepth];
    const int depth = chain_of_(a, ls.scope, e.iter, idx);
    const char* names[kMaxDepth];
    int n = 0;
    int16_t sc[kMaxDepth];
    for (int16_t s = ls.scope; s >= 0 && n < kMaxDepth; s = a.scopes[s].parent) sc[n++] = s;
    for (int d = 0; d < depth && d < n; ++d) names[d] = a.scopes[sc[n - 1 - d]].name;
    ::xi::step_tx::ShowSite at;
    at.step = g_slots[ls.slot]->name;
    at.k = int(e.k);
    at.depth = depth < n ? depth : n;
    at.scope = names;
    at.idx = idx;
    const auto m = gate_().match_show(at);
    if (!m) return;
    const Site* s = g_slots[ls.slot];
    char site[300];
    W w{site, site + sizeof site - 1};
    for (const char* p = s->file + rel_offset_(s->file, a.entry_file); *p; ++p) w.ch(*p == '\\' ? '/' : *p);
    w.ch(':'); w.i64(s->line);
    *w.p = 0;
    if (::xi::step_tx::push_show_image(m, key, a.run, run_uid_(a), site, img))
        g_image_pushes.fetch_add(1, std::memory_order_relaxed);
}
inline void show_image_(const char* key, const ::xi::Image& img) noexcept {
    Frame* f = cur_frame_();
    if (!f) return;
    WriteGate wg(f);
    if (!wg.ok) return;
    Arena& a = *f->a;
    if (f->open == -2) { a.drop_shows.fetch_add(1, std::memory_order_relaxed); return; }
    int idx = a.n_shows.fetch_add(1, std::memory_order_relaxed);
    if (idx >= kShowCap) { a.drop_shows.fetch_add(1, std::memory_order_relaxed); return; }
    ShowEnt& e = a.shows[idx];
    e.step = f->open >= 0 ? f->open : -1;
    e.w = img.width; e.h = img.height; e.t = 0;
    copy_utf8_(e.key, sizeof e.key, key);
    if (e.step >= 0 && img.width > 0 && gate_().any_show()) [[unlikely]] {
        try { push_show_image_(a, e.step, key, img); } catch (...) {}
    }
}
} // namespace step_detail

template <class T>
    requires std::is_arithmetic_v<T>
inline void show(const char* key, T v) noexcept {
    step_detail::show_num_(key, double(v), std::is_same_v<T, bool> ? step_detail::kVBool : step_detail::kVNum);
}
inline void show(const char* key, const char* s) noexcept { step_detail::show_str_(key, s ? s : ""); }
inline void show(const char* key, std::string_view s) noexcept { step_detail::show_str_(key, s); }
inline void show(const char* key, const std::string& s) noexcept { step_detail::show_str_(key, s); }
inline void show(const char* key, std::span<const double> v) noexcept { step_detail::show_arr_(key, v.data(), v.size()); }
inline void show(const char* key, const std::vector<double>& v) noexcept { step_detail::show_arr_(key, v.data(), v.size()); }
template <class T>
    requires (std::is_arithmetic_v<T> && !std::is_same_v<T, double>)
inline void show(const char* key, const std::vector<T>& v) noexcept {
    double b[step_detail::kArrLen];
    size_t n = std::min(v.size(), size_t(step_detail::kArrLen));
    for (size_t i = 0; i < n; ++i) b[i] = double(v[i]);
    step_detail::show_arr_(key, b, n);
}
// Image: an index entry [step, key, "image", w, h]; pixels move only while
// xi.show:<path> is subscribed.
inline void show(const char* key, const ::xi::Image& img) noexcept { step_detail::show_image_(key, img); }

// ---- iteration scopes ----------------------------------------------------------------
namespace step_detail {
// Open / close an iteration on frame `f` (installed as t_frame by the caller).
inline void open_iter_(Frame& f, int index) noexcept {
    Arena& a = *f.a;
    int idx = a.n_iters.fetch_add(1, std::memory_order_relaxed);
    if (idx >= kIterCap) {
        a.drop_iters.fetch_add(1, std::memory_order_relaxed);
        f.iter = f.piter;              // parent's iteration: steps attribute upward
    } else {
        IterEnt& e = a.iters[idx];
        e.scope = f.scope; e.parent = f.piter; e.index = index; e.label[0] = 0;
        e.s.store(kRan, std::memory_order_relaxed);
        f.iter = idx;
    }
    f.index = index;
    f.uid = a.uid_next.fetch_add(1, std::memory_order_relaxed);
    f.open = -1;
}
// Enter an xi::each scope under `parent`: closes the parent's open step (§17)
// and prepares `f` (not yet installed). False: not traced.
inline bool enter_scope_(Frame* parent, Frame& f, const char* name) noexcept {
    if (!parent) return false;
    WriteGate wg(parent);
    if (!wg.ok) return false;
    Arena& a = *parent->a;
    close_step_(*parent, mono_ns_() - a.t_start, false);
    if (parent->scope >= 0 && a.scopes[parent->scope].depth >= kMaxDepth) return false;
    int16_t sc = intern_scope_locked_(a, name, parent->scope);
    if (sc < 0) return false;
    f = Frame{};
    f.a = parent->a; f.gen = parent->gen; f.scope = sc;
    f.iter = parent->iter; f.index = -1;
    f.piter = parent->iter;            // parent iteration entry (for open_iter_)
    f.open = -1; f.worker = parent->worker;
    return true;
}
} // namespace step_detail

template <class R>
class Each {
    using Rng = std::remove_reference_t<R>;
    using It  = decltype(std::begin(std::declval<Rng&>()));
    using End = decltype(std::end(std::declval<Rng&>()));
public:
    Each(const char* name, R&& r) : r_(std::forward<R>(r)), name_(name) {}
    Each(const Each&) = delete;
    Each& operator=(const Each&) = delete;
    ~Each() {
        if (is_open_) close_(std::uncaught_exceptions() > exc_);
        if (installed_) step_detail::t_frame = prev_;
        if (linked_) step_detail::t_idx = link_.prev;
    }

    struct sentinel { End e; };
    struct iterator {
        It    it;
        Each* self;
        decltype(auto) operator*() { self->open_(); return *it; }
        iterator& operator++() { self->close_(false); ++it; ++self->link_.idx; return *this; }
        bool operator!=(const sentinel& s) const { return it != s.e; }
        bool operator==(const sentinel& s) const { return it == s.e; }
    };
    iterator begin() {
        exc_ = std::uncaught_exceptions();
        link_.idx = 0; link_.prev = step_detail::t_idx;
        step_detail::t_idx = &link_; linked_ = true;
        step_detail::Frame* parent = step_detail::cur_frame_();
        if (step_detail::enter_scope_(parent, fr_, name_)) {
            prev_ = step_detail::t_frame;
            step_detail::t_frame = &fr_;
            installed_ = true;
        }
        return iterator{std::begin(r_), this};
    }
    sentinel end() { return sentinel{std::end(r_)}; }

private:
    void open_() noexcept {
        if (!installed_ || is_open_) return;
        step_detail::WriteGate wg(&fr_);
        if (!wg.ok) return;
        step_detail::open_iter_(fr_, link_.idx);
        is_open_ = true;
    }
    void close_(bool error) noexcept {
        if (!is_open_) return;
        is_open_ = false;
        step_detail::WriteGate wg(&fr_);
        if (!wg.ok) return;
        step_detail::close_step_(fr_, step_detail::mono_ns_() - fr_.a->t_start, error);
        fr_.iter = fr_.piter;
    }

    R                    r_;
    const char*          name_;
    step_detail::Frame   fr_{};
    step_detail::Frame*  prev_ = nullptr;
    step_detail::IdxLink link_{0, nullptr};
    int                  exc_ = 0;
    bool                 installed_ = false, linked_ = false, is_open_ = false;
};

// for (auto& slot : xi::each("slot", rois)) { ... }  — iteration scope slot[i].
// Lvalue ranges are referenced, rvalue ranges are owned by the adaptor.
template <class R>
Each<R> each(const char* name, R&& range) { return Each<R>(name, std::forward<R>(range)); }

// Index of the innermost xi::each iteration on this thread (-1 outside).
inline int each_index() noexcept { return step_detail::t_idx ? step_detail::t_idx->idx : -1; }

// Label of the current iteration (contract `iters[].label`), e.g. "A1".
inline void iter_label(std::string_view label) noexcept {
    step_detail::Frame* f = step_detail::cur_frame_();
    if (!f || f->iter < 0 || f->index < 0) return;
    step_detail::WriteGate wg(f);
    if (!wg.ok) return;
    char* d = f->a->iters[f->iter].label;
    size_t n = std::min(label.size(), size_t(step_detail::kLabelLen - 1));
    while (n < label.size() && n > 0 && (static_cast<unsigned char>(label[n]) & 0xC0) == 0x80) --n;
    std::memcpy(d, label.data(), n);
    d[n] = 0;
}

// ---- workers -------------------------------------------------------------------------
// A captured scope (by value: valid after the capturing frame is gone).
struct StepContext {
    step_detail::Arena* a = nullptr;
    uint64_t gen = 0;
    int16_t  scope = -1;
    int32_t  iter = -1;
    int32_t  index = -1;
    uint64_t uid = 0;
    explicit operator bool() const { return a != nullptr; }
};
inline StepContext step_context() noexcept {
    step_detail::Frame* f = step_detail::cur_frame_();
    if (!f) return {};
    return StepContext{f->a, f->gen, f->scope, f->iter, f->index, f->uid};
}

// Install a captured scope on this (worker) thread for its lifetime. Markers
// get their own open step on this thread, in the captured scope.
class StepScope {
public:
    explicit StepScope(const StepContext& c) noexcept : exc_(std::uncaught_exceptions()) {
        if (!c.a) return;
        fr_ = step_detail::Frame{};
        fr_.a = c.a; fr_.gen = c.gen; fr_.scope = c.scope; fr_.iter = c.iter;
        fr_.index = c.index; fr_.uid = c.uid; fr_.open = -1; fr_.worker = true;
        fr_.piter = c.iter;
        prev_ = step_detail::t_frame;
        step_detail::t_frame = &fr_;
        installed_ = true;
    }
    ~StepScope() {
        if (!installed_) return;
        {
            step_detail::WriteGate wg(&fr_);
            if (wg.ok)
                step_detail::close_step_(fr_, step_detail::mono_ns_() - fr_.a->t_start,
                                         std::uncaught_exceptions() > exc_);
        }
        step_detail::t_frame = prev_;
    }
    StepScope(const StepScope&) = delete;
    StepScope& operator=(const StepScope&) = delete;

private:
    step_detail::Frame  fr_{};
    step_detail::Frame* prev_ = nullptr;
    int                 exc_;
    bool                installed_ = false;
};

// xi::each_parallel("part", parts, [&](auto& p) { XI_STEP("量測"); ... });
// Like xi::parallel_for over a random-access range; each task runs with its
// iteration scope part[i] installed. Iteration entries are created in index order.
template <class R, class F>
void each_parallel(const char* name, R&& range, F&& fn) {
    const int n = int(std::size(range));
    step_detail::Frame* parent = step_detail::cur_frame_();
    step_detail::Frame proto{};
    const bool traced = step_detail::enter_scope_(parent, proto, name);
    int first = -1;
    if (traced && n > 0) {
        step_detail::Arena& a = *proto.a;
        first = a.n_iters.fetch_add(n, std::memory_order_relaxed);
        for (int i = 0; i < n; ++i) {
            if (first + i >= step_detail::kIterCap) { a.drop_iters.fetch_add(1); continue; }
            step_detail::IterEnt& e = a.iters[first + i];
            e.scope = proto.scope; e.parent = proto.piter; e.index = i; e.label[0] = 0;
            e.s.store(step_detail::kRan, std::memory_order_relaxed);
        }
    }
    ::xi::parallel_for(n, [&](int i) {
        step_detail::IdxLink link{i, step_detail::t_idx};
        step_detail::t_idx = &link;
        struct Restore {
            step_detail::IdxLink* l; step_detail::Frame* prev; bool inst; int exc;
            step_detail::Frame* fr;
            ~Restore() {
                if (inst) {
                    step_detail::WriteGate wg(fr);
                    if (wg.ok)
                        step_detail::close_step_(*fr, step_detail::mono_ns_() - fr->a->t_start,
                                                 std::uncaught_exceptions() > exc);
                    step_detail::t_frame = prev;
                }
                step_detail::t_idx = l;
            }
        };
        step_detail::Frame fr{};
        Restore rs{link.prev, step_detail::t_frame, false, std::uncaught_exceptions(), &fr};
        if (traced) {
            fr = proto;
            fr.worker = true;
            fr.index = i;
            fr.iter = (first >= 0 && first + i < step_detail::kIterCap) ? first + i : proto.piter;
            fr.uid = proto.a->uid_next.fetch_add(1, std::memory_order_relaxed);
            fr.open = -1;
            step_detail::t_frame = &fr;
            rs.inst = true;
        }
        fn(range[size_t(i)]);
    });
}

} // namespace xi

// XI_TRACE_RUN();  or  XI_TRACE_RUN({.level = xi::trace::full, .product_sink = "rec"});
// First statement of the inspect entry: owns the run's trace and verdict.
#define XI_TRACE_RUN(...) ::xi::step_detail::RunGuard xi_trace_run_guard_{__FILE__, __VA_ARGS__}
// Phase-1 name, kept as an alias for one release.
#define XI_STEP_RUN(...) XI_TRACE_RUN(__VA_ARGS__)

// XI_STEP("name"); — close the current scope's open step, open "name". `"" name`
// makes a non-literal (or a u8"" literal) a compile error.
#define XI_STEP(name)                                                          \
    do {                                                                       \
        static constinit ::xi::step_detail::Site xi_step_site_{"" name,       \
                                                  __FILE__, __LINE__};         \
        ::xi::step_detail::mark(&xi_step_site_);                               \
    } while (0)
