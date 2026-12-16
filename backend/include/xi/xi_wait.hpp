#pragma once
//
// xi_wait.hpp — waits that end within about a millisecond of the time asked for.
//
//   precise_sleep(d)      std::this_thread::sleep_for, precise.
//   PreciseCv             a condition variable with a precise timed wait (precise_wait_for /
//                         precise_wait_until) next to the ordinary ones.
//
// On Windows an ordinary timed wait (sleep_for, sleep_until, condition_variable::wait_for)
// ends on the system tick: up to ~15.6 ms late. The backend does NOT raise the resolution
// of the whole process (timeBeginPeriod): that also changes the waits inside vendor SDKs.
// These waits use a high-resolution waitable timer of their own (Windows 10 1803+; on an
// older Windows they are ordinary waits). No busy waiting.
//
// Use them for a pace (a frame rate, a replay) or a short poll. A timeout that only
// limits how long something may take does not need them, and what can be announced
// (a frame arrived) must be: notify, do not poll.
//
#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <mutex>
#include <thread>
#include <utility>

#ifdef _WIN32
  #ifndef NOMINMAX
    #define NOMINMAX
  #endif
  #ifndef WIN32_LEAN_AND_MEAN
    #define WIN32_LEAN_AND_MEAN
  #endif
  #include <windows.h>
  #ifndef CREATE_WAITABLE_TIMER_HIGH_RESOLUTION
    #define CREATE_WAITABLE_TIMER_HIGH_RESOLUTION 0x00000002
  #endif
#endif

namespace xi {

#ifdef _WIN32
namespace detail {
// Null on a Windows without high-resolution timers. Auto-reset.
inline HANDLE precise_timer() {
    return CreateWaitableTimerExW(nullptr, nullptr, CREATE_WAITABLE_TIMER_HIGH_RESOLUTION,
                                  TIMER_MODIFY_STATE | SYNCHRONIZE);
}
inline bool arm_timer(HANDLE timer, std::chrono::steady_clock::duration d) {
    LARGE_INTEGER due;   // 100 ns units, negative = from now; never 0 (that is a date)
    const auto left = std::clamp<std::chrono::steady_clock::duration>(d, std::chrono::nanoseconds(100), std::chrono::hours(24));
    due.QuadPart = -(std::chrono::duration_cast<std::chrono::nanoseconds>(left).count() + 99) / 100;
    return SetWaitableTimer(timer, &due, 0, nullptr, nullptr, FALSE) != 0;
}
} // namespace detail
#endif

// At least `d`, like sleep_for.
template <class Rep, class Period>
void precise_sleep(std::chrono::duration<Rep, Period> d) {
    if (d <= d.zero()) return;
#ifdef _WIN32
    const auto until = std::chrono::steady_clock::now() + d;
    if (HANDLE t = detail::precise_timer()) {
        for (auto now = until - d; now < until; now = std::chrono::steady_clock::now())
            if (!detail::arm_timer(t, std::chrono::duration_cast<std::chrono::steady_clock::duration>(until - now)) ||
                WaitForSingleObject(t, INFINITE) != WAIT_OBJECT_0) break;
        CloseHandle(t);
    }
    std::this_thread::sleep_until(until);   // returns at once unless the timer failed
#else
    std::this_thread::sleep_for(d);   // clock_nanosleep: precise already
#endif
}

// Used like std::condition_variable: the waiter holds the mutex, the notifier has changed
// the state under that mutex. The precise waits are for ONE thread at a time (the owner of
// the pace or of the poll); a second one that waits at the same moment gets an ordinary
// wait. All other waits are for any number of threads.
class PreciseCv {
public:
    PreciseCv() = default;
    PreciseCv(const PreciseCv&) = delete;
    PreciseCv& operator=(const PreciseCv&) = delete;
#ifdef _WIN32
    ~PreciseCv() {
        if (h_[0]) CloseHandle(h_[0]);
        if (h_[1]) CloseHandle(h_[1]);
    }
#endif

    void notify_one() { cv_.notify_one(); signal_(); }
    void notify_all() { cv_.notify_all(); signal_(); }

    template <class Pred>
    void wait(std::unique_lock<std::mutex>& lk, Pred pred) { cv_.wait(lk, std::move(pred)); }

    template <class Rep, class Period, class Pred>
    bool wait_for(std::unique_lock<std::mutex>& lk, std::chrono::duration<Rep, Period> d, Pred pred) {
        return cv_.wait_for(lk, d, std::move(pred));
    }
    template <class Pred>
    bool wait_until(std::unique_lock<std::mutex>& lk, std::chrono::steady_clock::time_point until, Pred pred) {
        return cv_.wait_until(lk, until, std::move(pred));
    }

    template <class Rep, class Period, class Pred>
    bool precise_wait_for(std::unique_lock<std::mutex>& lk, std::chrono::duration<Rep, Period> d, Pred pred) {
        return precise_wait_until(lk, std::chrono::steady_clock::now() +
                              std::chrono::duration_cast<std::chrono::steady_clock::duration>(d), std::move(pred));
    }

    template <class Pred>
    bool precise_wait_until(std::unique_lock<std::mutex>& lk, std::chrono::steady_clock::time_point until, Pred pred) {
#ifdef _WIN32
        if (!timed_ && open_()) {
            timed_ = true;   // under the mutex, so a notifier that takes it next sees it
            struct Done { std::atomic<bool>& t; ~Done() { t = false; } } done{timed_};
            while (!pred()) {
                const auto now = std::chrono::steady_clock::now();
                if (now >= until) return false;
                if (!detail::arm_timer(h_[1], until - now)) return cv_.wait_until(lk, until, std::move(pred));
                lk.unlock();
                const DWORD r = WaitForMultipleObjects(2, h_, FALSE, INFINITE);
                lk.lock();
                if (r == WAIT_FAILED) return cv_.wait_until(lk, until, std::move(pred));
            }
            return true;
        }
#endif
        return cv_.wait_until(lk, until, std::move(pred));
    }

private:
#ifdef _WIN32
    bool open_() {   // under the mutex
        if (tried_) return h_[1] != nullptr;
        tried_ = true;
        if ((h_[0] = CreateEventW(nullptr, FALSE, FALSE, nullptr))) h_[1] = detail::precise_timer();
        return h_[1] != nullptr;
    }
    // An event left over from an earlier wait only makes the next one look again.
    void signal_() { if (timed_) SetEvent(h_[0]); }

    std::atomic<bool> timed_{false};   // a thread is in a precise wait
    bool              tried_ = false;
    HANDLE            h_[2] = {};      // the notification, the timer
#else
    void signal_() {}
#endif
    std::condition_variable cv_;
};

} // namespace xi
