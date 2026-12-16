// xi_wait.hpp: precise_sleep and PreciseCv. Upper bounds are medians with a wide margin,
// because other work runs on the test machine; "never too early" holds for every wait.
#include <xi/xi_wait.hpp>

#include <cstdio>
#include <utility>
#include <vector>

static int fails = 0;
#define CHECK(expr) \
    do { if (!(expr)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #expr); ++fails; } } while (0)
using namespace std::chrono_literals;
using Clock = std::chrono::steady_clock;
using Ms = std::chrono::duration<double, std::milli>;

// Median and shortest duration of `f`, in ms.
template <class F> static std::pair<double, double> timed(F f, int n = 41) {
    std::vector<double> v;
    for (int i = 0; i < n; ++i) {
        const auto t0 = Clock::now();
        f();
        v.push_back(Ms(Clock::now() - t0).count());
    }
    std::sort(v.begin(), v.end());
    return {v[v.size() / 2], v.front()};
}

static bool precise_here() {   // false: a Windows before 1803, the waits are ordinary ones
#ifdef _WIN32
    HANDLE t = xi::detail::precise_timer();
    if (t) CloseHandle(t);
    return t != nullptr;
#else
    return true;
#endif
}

static void durations() {
    std::mutex mu;
    xi::PreciseCv cv;
    const double margin = precise_here() ? 4.0 : 40.0;
    for (int ms : {1, 5, 10}) {
        const auto s = timed([&] { xi::precise_sleep(std::chrono::milliseconds(ms)); });
        const auto w = timed([&] {
            std::unique_lock lk(mu);
            CHECK(!cv.precise_wait_for(lk, std::chrono::milliseconds(ms), [] { return false; }));
        });
        std::printf("%2d ms: sleep median %.2f, wait median %.2f\n", ms, s.first, w.first);
        CHECK(s.second >= ms && w.second >= ms);
        CHECK(s.first < ms + margin && w.first < ms + margin);
    }
    xi::precise_sleep(0ms);
    xi::precise_sleep(-5ms);
    xi::precise_sleep(std::chrono::microseconds(200));
    std::unique_lock lk(mu);
    CHECK(!cv.precise_wait_until(lk, Clock::now() - 1s, [] { return false; }));
    CHECK(cv.precise_wait_until(lk, Clock::now() - 1s, [] { return true; }));
}

// A notification ends the wait at once; a handshake of 20000 rounds loses none.
static void notified() {
    std::mutex mu;
    xi::PreciseCv a, b;
    int turn = 0;
    bool lost = false;
    constexpr int kRounds = 20000;
    const auto side = [&](int me, xi::PreciseCv& mine, xi::PreciseCv& other) {
        for (int i = 0; i < kRounds; ++i) {
            {
                std::unique_lock lk(mu);
                if (!mine.precise_wait_for(lk, 10s, [&] { return turn == me; })) { lost = true; return; }
                turn = 1 - me;
            }
            other.notify_one();
        }
    };
    const auto t0 = Clock::now();
    std::thread t([&] { side(1, b, a); });
    side(0, a, b);
    t.join();
    CHECK(!lost);
    std::printf("handshake: %.1f us a round\n", Ms(Clock::now() - t0).count() * 1000 / kRounds);
}

// One thread polls precisely while others use the ordinary waits of the same object.
static void mixed() {
    std::mutex mu;
    xi::PreciseCv cv;
    bool go = false;
    std::atomic<int> woken{0}, polls{0};
    std::vector<std::thread> ts;
    ts.emplace_back([&] {
        std::unique_lock lk(mu);
        while (!cv.precise_wait_for(lk, 2ms, [&] { return go; })) ++polls;
        ++woken;
    });
    ts.emplace_back([&] { std::unique_lock lk(mu); cv.wait(lk, [&] { return go; }); ++woken; });
    ts.emplace_back([&] { std::unique_lock lk(mu); if (cv.wait_for(lk, 30s, [&] { return go; })) ++woken; });
    ts.emplace_back([&] { std::unique_lock lk(mu); if (cv.precise_wait_for(lk, 30s, [&] { return go; })) ++woken; });
    std::this_thread::sleep_for(100ms);
    const auto t0 = Clock::now();
    { std::lock_guard lk(mu); go = true; }
    cv.notify_all();
    for (auto& t : ts) t.join();
    CHECK(woken == 4);
    CHECK(polls > 2);
    CHECK(Clock::now() - t0 < 5s);
}

int main() {
    durations();
    notified();
    mixed();
    std::puts(fails ? "FAILED" : "ok");
    return fails ? 1 : 0;
}
