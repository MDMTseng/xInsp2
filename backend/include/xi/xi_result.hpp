#pragma once
//
// xi_result.hpp — let an inspection script publish the ONE per-run result: a
// signed status code + a human message. Exactly one Result per run (last write
// wins within a run); the host emits it as a dedicated `run_result` event.
//
// Code convention (see docs/roadmap/run-result.md):
//   > 0            OK class   — ok1, ok2, …          (xi::ok(n))
//   = 0            NA / none  — no verdict applicable (the default if unset)
//   -1 … -989999   NG class   — ng1, ng2, …          (xi::ng(n))
//   <= -990000     RESERVED for framework system-fails (dropped / crashed / …);
//                  a user code in this band is NOT silently accepted — the host
//                  records it as NA (0) and emits a warning naming the offending
//                  code, so the framework enum stays the framework's and the
//                  mistake is visible (not hidden behind a fake ng1).
//
// This is NOT a VAR (a run emits many debug/inspection values) — it's the single
// verdict record MES / PLC / the HMI verdict-yield cards consume.
//
// Usage:
//   #include <xi/xi.hpp>
//   #include <xi/xi_result.hpp>
//   void xi_inspect_entry(int64_t frame) {
//       if (defect) xi::ng(2, "edge chip > 0.3mm");   // code -2
//       else        xi::ok(1, "clean");               // code +1
//   }
//
// Without a host callback installed (host too old) the call is a no-op — scripts
// stay portable.
//
#include <atomic>
#include <string>

// Defined (as static) inside xi_script_support.hpp, force-included into every
// user-script DLL. Same pattern as g_status_fn_.
extern void* g_result_fn_;

namespace xi {

// Lowest user-usable code; anything <= this is the framework system-fail band.
constexpr int kResultSystemBand = -990000;

using ResultFn = void (*)(int code, const char* msg);

namespace detail {
// Optional SCRIPT-side observers of every xi::result call, registered by script
// SDK headers at DLL load. xi_step.hpp uses one to COUNT every verdict write of
// a traced run (any thread) and to remember the last write's code, message and
// the step open at that moment (contract §2.4, D4: auto_verdict writes only when
// the script wrote nothing). A tiny fixed array, not a single slot, so a second
// observing header never silently replaces the first. Per script DLL (inline
// variable), no removal (a DLL's observers live as long as the DLL). Empty
// unless such a header is included: one load + one untaken branch per
// xi::result. Observes only — the host callback below stays the single sink of
// the verdict. `msg` is never null and valid only for the call.
using ResultObserverFn = void (*)(int code, const char* msg);
constexpr int kMaxResultObservers = 4;
inline std::atomic<ResultObserverFn> g_result_observers[kMaxResultObservers] = {};

// Register `fn` (idempotent). False when all slots are taken — the caller
// decides how loud to be. Slots fill in order and are never cleared, so the
// notify loop stops at the first empty one.
inline bool add_result_observer(ResultObserverFn fn) noexcept {
    for (auto& slot : g_result_observers) {
        ResultObserverFn cur = slot.load(std::memory_order_acquire);
        if (cur == fn) return true;
        if (!cur && slot.compare_exchange_strong(cur, fn, std::memory_order_acq_rel)) return true;
        if (cur == fn) return true;          // lost the race to the same fn
    }
    return false;
}

inline void notify_result_observers_(int code, const char* msg) {
    for (auto& slot : g_result_observers) {
        ResultObserverFn fn = slot.load(std::memory_order_acquire);
        if (!fn) return;
        fn(code, msg);
    }
}
} // namespace detail

inline void result(int code, const char* msg) {
    detail::notify_result_observers_(code, msg ? msg : "");
    auto fn = reinterpret_cast<ResultFn>(g_result_fn_);
    if (!fn) return;
    // Pass the raw code through — the host is the trust boundary. It rejects the
    // reserved band (<= kResultSystemBand) with a visible warning rather than a
    // silent clamp, so a mistake isn't hidden behind a fake verdict.
    fn(code, msg ? msg : "");
}

inline void result(int code, const std::string& msg) { result(code, msg.c_str()); }
inline void result(int code) { result(code, ""); }

// Sugar: ok(n) -> +n (n>=1), ng(n) -> -n. n is clamped to >=1 so ok(0)/ng(0)
// don't silently mean NA.
inline void ok(int n = 1, const std::string& msg = "") { result(n < 1 ? 1 : n, msg); }
inline void ng(int n = 1, const std::string& msg = "") { result(n < 1 ? -1 : -n, msg); }

} // namespace xi
