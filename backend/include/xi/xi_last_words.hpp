#pragma once
//
// xi_last_words.hpp — what a watchdog has to say, on a thread of its own.
//
// The thread that ends a wedged process must never wait for anything the wedged code may hold:
// the lock of stderr, the heap, a lock of the host. So it says nothing itself. It stores WHAT
// there is to say (tell(): one atomic store) and a second thread writes the log, publishes the
// health and so on. If that one blocks, the first one waits for a bounded time and ends the
// process all the same.
//
#include <atomic>
#include <chrono>
#include <cstdlib>
#include <functional>
#include <thread>

#ifdef _WIN32
#  ifndef NOMINMAX
#    define NOMINMAX
#  endif
#  ifndef WIN32_LEAN_AND_MEAN
#    define WIN32_LEAN_AND_MEAN
#  endif
#  include <windows.h>
#endif

namespace xi {

class LastWords {
public:
    // `speak(what)` runs on the second thread and may block. The object is never destroyed and
    // the thread never joined: it may hang for good.
    static LastWords& start(std::function<void(int what)> speak) {
        auto* w = new LastWords();
        std::thread([w, speak = std::move(speak)] {
            for (unsigned long long seen = 0;;) {
                const auto now = w->told_.load(std::memory_order_acquire);
                if (now == seen) { std::this_thread::sleep_for(std::chrono::milliseconds(20)); continue; }
                seen = now;
                const int what = (int)(now & 0xff);
                if (what == kQuit) { w->said_.store(now, std::memory_order_release); return; }
                speak(what);
                w->said_.store(now, std::memory_order_release);
            }
        }).detach();
        return *w;
    }
    // 1..254. Only the latest is sure to be said. One caller thread.
    void tell(int what) {
        told_.store((((told_.load(std::memory_order_relaxed) >> 8) + 1) << 8) | (unsigned)what, std::memory_order_release);
    }
    // True: the last tell() has been said.
    bool said_within(int ms) const {
        for (int t = 0; said_.load(std::memory_order_acquire) != told_.load(std::memory_order_relaxed); t += 5) {
            if (t >= ms) return false;
            std::this_thread::sleep_for(std::chrono::milliseconds(5));
        }
        return true;
    }
    // Ends the second thread, unless it hangs.
    void quit() { tell(kQuit); (void)said_within(1000); }

private:
    static constexpr int kQuit = 0xff;
    std::atomic<unsigned long long> told_{0}, said_{0};
};

// The end of this process, whatever its other threads hold: no exit handlers, no DLL detach.
[[noreturn]] inline void end_process_now(int code) {
#ifdef _WIN32
    TerminateProcess(GetCurrentProcess(), (UINT)code);
#endif
    std::_Exit(code);
}

} // namespace xi
