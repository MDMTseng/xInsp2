//
// concurrency_probe_rt.cpp — identical to concurrency_probe, but its plugin.json
// declares "reentrant": true. See concurrency_probe/src/plugin.cpp for the full
// explanation. This variant opts out of the host's per-instance lock, so under a
// parallel dispatch pool its process() runs truly concurrently and the max
// concurrency it observes climbs above 1.
//
// Rendezvous (config `rendezvous_ms`, set only on the "parallel" instance):
// a plain 8 ms sleep made "climbs above 1" a coin toss. inspect.cpp calls the
// SERIALIZED "serial" probe first, so workers leave it one at a time, 8 ms
// apart, and reach this probe staggered by exactly its own 8 ms window: the
// overlap was a matter of scheduler jitter (maxc_parallel sat at exactly 2 on
// a quiet box and fell to 1 under load). Now a caller that finds itself alone
// waits up to `rendezvous_ms` for a second caller to enter. If the host really
// runs this instance concurrently, the next worker arrives ~8 ms later and the
// peak reaches 2 deterministically. If the host serialized it (the bug the
// test hunts), nobody can enter, the wait times out and maxc stays 1, so the
// assertion still fails for the right reason. The capped instance keeps
// rendezvous_ms = 0: it must not add a wait to a serialized instance.
//
#include <xi/xi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <chrono>
#include <thread>

class ConcurrencyProbeRt : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    void process(xi::PackIn& /*in*/, xi::PackOut& out) override {
        calls_.fetch_add(1);
        int cur = ++in_flight_;
        int prev = max_c_.load();
        while (cur > prev && !max_c_.compare_exchange_weak(prev, cur)) { /* retry */ }
        if (cur > 1) overlaps_.fetch_add(1);
        std::this_thread::sleep_for(std::chrono::milliseconds(8));
        const int rv = rendezvous_ms_.load();
        if (rv > 0 && max_c_.load() < 2) {
            const auto until = std::chrono::steady_clock::now() + std::chrono::milliseconds(rv);
            while (max_c_.load() < 2 && std::chrono::steady_clock::now() < until)
                std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        --in_flight_;
        out.i64("maxc",     max_c_.load())
           .i64("overlaps", overlaps_.load());
    }

    // Read the accumulated counters after the run (see concurrency_probe).
    std::string exchange(const std::string& cmd) override {
        if (cmd.find("reset") != std::string::npos) {
            max_c_.store(0); overlaps_.store(0); calls_.store(0);
            return "{\"ok\":true}";
        }
        return stats_json();
    }

    std::string get_def() const override { return stats_json(); }
    bool set_def(const std::string& j) override {
        auto d = xi::Json::parse(j);
        if (d.is_object()) rendezvous_ms_.store(d["rendezvous_ms"].as_int(0));
        return true;
    }

private:
    std::string stats_json() const {
        return xi::Json::object()
            .set("maxc",     max_c_.load())
            .set("overlaps", overlaps_.load())
            .set("calls",    calls_.load())
            .dump();
    }
    std::atomic<int> in_flight_{0};
    std::atomic<int> max_c_{0};
    std::atomic<int> overlaps_{0};
    std::atomic<int> calls_{0};
    std::atomic<int> rendezvous_ms_{0};
};

XI_PLUGIN_IMPL(ConcurrencyProbeRt)
XI_PLUGIN_PACK_DOOR(ConcurrencyProbeRt)
