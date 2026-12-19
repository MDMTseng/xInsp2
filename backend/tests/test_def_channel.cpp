// test_def_channel.cpp — the DefChannel state table (xi_def_channel.hpp) and the
// exchange-vs-prepare ordering: a non-readonly exchange that overlaps a prepare makes it
// stale; one that finished before it does not.
#include <xi/xi_def_channel.hpp>
#include <atomic>
#include <cstdio>
#include <thread>

#define CHECK(e) do { if (!(e)) { std::fprintf(stderr, "FAIL line %d: %s\n", __LINE__, #e); return 1; } } while (0)

int main() {
    using C = xi::DefChannel;
    {   // the table
        C c;
        C::Entry e;
        CHECK(c.take_for_commit(e) == C::Take::NotStaged && c.state() == C::State::Idle);
        uint64_t b = c.begin_prepare();
        CHECK(c.state() == C::State::Preparing);
        c.staged({"{\"n\":1}", std::nullopt, {}, b});
        CHECK(c.holds() && c.state() == C::State::Staged);
        CHECK(c.take_for_commit(e) == C::Take::Ok && e.def == "{\"n\":1}" && c.state() == C::State::Committing);
        c.end_commit(true);
        CHECK(c.state() == C::State::Idle && c.take_for_commit(e) == C::Take::NotStaged);   // spent
        b = c.begin_prepare();
        c.staged({"x", std::nullopt, {}, b});
        c.bump();
        CHECK(c.stale() && c.take_for_commit(e) == C::Take::Stale && c.why() == C::Why::Superseded && !c.holds());
        b = c.begin_prepare();
        c.idle(C::Why::Failed);   // a failed / replaced prepare
        CHECK(c.take_for_commit(e) == C::Take::NotStaged && c.why() == C::Why::Failed);
        b = c.begin_prepare();
        c.staged({"y", std::nullopt, {}, b});
        c.after_exchange([] { return true; });    // readonly: still eligible
        CHECK(!c.stale());
        c.after_exchange([] { return false; });   // not readonly: stale
        CHECK(c.stale());
        c.idle(C::Why::None);
        const uint64_t s0 = c.live_seq();
        c.after_exchange([] { return false; });   // Idle: nothing
        CHECK(c.live_seq() == s0);
        CHECK(xi::exchange_command_name(R"({"command": "peek","x":1})") == "peek");
        CHECK(xi::exchange_command_name(R"({"n":1})").empty());
    }
    {   // stress: exchanges racing prepares. A prepare whose window an exchange overlapped
        // must never commit Ok.
        int bad = 0;
        for (int round = 0; round < 2000; ++round) {
            C c;
            std::atomic<int> phase{0};
            std::atomic<bool> exchanged_in_window{false};
            std::thread ex([&] {
                while (phase.load() == 0) {}
                c.after_exchange([] { return false; });
                if (phase.load() == 1) exchanged_in_window = true;   // the prepare had begun and not staged yet
            });
            const uint64_t b = c.begin_prepare();
            phase = 1;
            std::this_thread::yield();
            ex.join();
            c.staged({"d", std::nullopt, {}, b});
            phase = 2;
            C::Entry e;
            if (exchanged_in_window && c.take_for_commit(e) == C::Take::Ok) ++bad;
        }
        CHECK(bad == 0);
    }
    std::printf("OK test_def_channel\n");
    return 0;
}
