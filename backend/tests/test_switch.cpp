// xi_switch.hpp: SourceSwitch (off at open, stop() never joins) and OutputSwitch (off at
// open, counts, hold policy, lost connection, rebuild).
#include <xi/xi_machine_override.hpp>
#include <xi/xi_switch.hpp>

#include <cstdio>
#include <future>
#include <memory>
#include <vector>

static int fails = 0;
#define CHECK(expr) \
    do { if (!(expr)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #expr); ++fails; } } while (0)
using namespace std::chrono_literals;

template <class F> static bool soon(F f) {
    for (int i = 0; i < 500; ++i) { if (f()) return true; std::this_thread::sleep_for(10ms); }
    return false;
}

static void source_stop_does_not_join() {
    // The frame waits for something that only happens after stop() has returned, like an
    // emit() into a full block lane whose run waits to enter this plugin.
    std::promise<void> inside, go;
    auto released = go.get_future().share();
    std::atomic<int> frames{0}, firsts{0};
    xi::SourceSwitch s;
    CHECK(!s.on());
    auto frame = [&](bool first) {
        if (first) ++firsts;
        if (++frames == 1) { inside.set_value(); released.wait(); }
        return std::chrono::microseconds(1000);
    };
    s.start("t", frame);
    inside.get_future().wait();
    auto stopped = std::async(std::launch::async, [&] { s.stop(); });
    CHECK(stopped.wait_for(5s) == std::future_status::ready);
    CHECK(!s.on());
    s.start("t", frame);          // on again while the old frame is still on its way out
    CHECK(s.on());
    go.set_value();
    CHECK(soon([&] { return frames > 3; }));
    CHECK(firsts == 2);
    s.stop();
    std::this_thread::sleep_for(50ms);
    const int n = frames;
    std::this_thread::sleep_for(100ms);
    CHECK(frames == n);
    s.start("t", frame);
    CHECK(soon([&] { return frames > n; }));
    s.close();
    CHECK(!s.on());
    s.start("t", frame);          // closed for good
    CHECK(!s.on());
}

static void source_long_wait_and_fault() {
    xi::SourceSwitch s;
    std::atomic<int> n{0};
    s.start("t", [&](bool) { ++n; return std::chrono::hours(1); });
    CHECK(soon([&] { return n == 1; }));
    s.stop();
    s.start("t", nullptr);        // does not sit out the hour
    CHECK(soon([&] { return n == 2; }));
    s.close();

    xi::SourceSwitch f;
    std::atomic<int> m{0};
    auto frame = [&](bool) -> std::chrono::microseconds { if (++m == 1) throw std::runtime_error("bad frame"); return 1ms; };
    f.start("t", frame);
    CHECK(soon([&] { return !f.on(); }));   // a fault switches it off
    f.start("t", frame);
    CHECK(soon([&] { return m > 3; }));
}

using Out = xi::OutputSwitch<int>;
static std::string def_of(const Out& o) { auto d = xi::Json::object(); o.write_def(d); return d.dump(); }
static void read(Out& o, const std::string& d) { o.read_def(xi::Json::parse(d)); }

static void output() {
    std::vector<int> got;
    bool device = true;
    auto send = [&](const int& v) { if (device) got.push_back(v); return device; };
    Out o;
    CHECK(!o.enabled());
    read(o, "{}");
    CHECK(!o.enabled());
    o.push(1, send);
    CHECK(got.empty() && o.counts().blocked == 1 && o.counts().held == 0);
    CHECK(o.command("enable") && !o.command("other"));
    o.push(2, send);
    CHECK(got == std::vector<int>{2} && o.counts().sent == 1);

    read(o, R"({"off_policy":"hold","hold_max":2,"hold_max_age_ms":60000})");
    device = false;
    for (int v : {3, 4, 5}) o.push(v, send);
    CHECK(!o.connected() && o.enabled());
    CHECK(o.counts().held == 2 && o.counts().expired == 1 && o.counts().blocked == 4);
    device = true;
    o.push(6, send);              // still off: nobody said the device is back
    CHECK(got.size() == 1 && o.counts().held == 2);
    o.set_connected(true);
    o.push(7, send);
    CHECK((got == std::vector<int>{2, 5, 6, 7}));   // held first, in order
    o.set_enabled(false);
    o.push(8, send);
    read(o, R"({"hold_max_age_ms":20})");
    std::this_thread::sleep_for(60ms);
    o.set_enabled(true);
    o.flush(send);
    CHECK(got.size() == 4 && o.counts().held == 0 && o.counts().expired == 3);
}

// The age counts at the send of each item, not at the start of the flush. The device is
// "slow" until the youngest held item is too old.
static void output_age_during_flush() {
    std::vector<int> got;
    Out o;
    read(o, R"({"off_policy":"hold","hold_max_age_ms":300})");
    auto never = [](const int&) { return false; };
    for (int v : {1, 2, 3}) o.push(v, never);
    const auto pushed = std::chrono::steady_clock::now();
    o.set_enabled(true);
    o.flush([&](const int& v) {
        got.push_back(v);
        std::this_thread::sleep_until(pushed + 350ms);
        return true;
    });
    CHECK(got == std::vector<int>{1});
    CHECK(o.counts().sent == 1 && o.counts().expired == 2 && o.counts().held == 0);
}

static void output_disabled_before_a_def() {
    Out o;
    o.command("disable");
    read(o, R"({"auto_enable":true})");
    CHECK(!o.enabled());
    Out again;
    read(again, def_of(o));
    CHECK(!again.enabled());
}

static void output_rebuild() {
    auto o = std::make_unique<Out>();
    read(*o, R"({"auto_enable":true})");
    CHECK(o->enabled());
    auto rebuild = [&] { const auto d = def_of(*o); o = std::make_unique<Out>(); read(*o, d); };
    rebuild();
    CHECK(o->enabled());
    o->set_enabled(false);
    rebuild();
    CHECK(!o->enabled());         // an operator switched it off
    o->set_enabled(true);
    rebuild();
    CHECK(o->enabled());

    Out live;
    read(live, "{}");
    read(live, R"({"auto_enable":true})");
    CHECK(!live.enabled());       // only the first def enables
    const auto d = def_of(live);
    Out again;
    read(again, d);
    CHECK(!again.enabled());

    Out stale;                    // "switched_off" of an earlier process
    read(stale, R"({"auto_enable":true,"switched_off":"-1"})");
    CHECK(stale.enabled());
    Out manual;
    read(manual, "{}");
    manual.set_enabled(true);
    Out manual2;
    read(manual2, def_of(manual));
    CHECK(!manual2.enabled());    // enabled by hand: off after a rebuild

    // What the def says about it, which is all the host knows.
    const auto said = [](const Out& x) { return xi::Json::parse(def_of(x))["switched_off"].as_string("nothing"); };
    const std::string off = xi::override_::sticky_mark();
    CHECK(said(manual).empty() && said(live) == off + ":idle");
    live.set_enabled(true);       // the host knows it as ":idle": an enable has to be said
    CHECK(said(live).empty());
    Out on;
    read(on, def_of(live));
    CHECK(on.enabled());
    manual.set_enabled(false);    // also without auto_enable: it may be set before the next open
    CHECK(said(manual) == off);
    Out next;
    read(next, def_of(manual));
    read(next, R"({"auto_enable":true})");
    CHECK(!next.enabled() && said(next) == off);
    next.set_enabled(true);
    CHECK(said(next).empty());    // known to be enabled again
    Out last;
    read(last, def_of(next));
    CHECK(last.enabled());
}

int main() {
    source_stop_does_not_join();
    source_long_wait_and_fault();
    output();
    output_age_during_flush();
    output_disabled_before_a_def();
    output_rebuild();
    if (fails) { std::fprintf(stderr, "%d CHECK(s) FAILED\n", fails); return 1; }
    std::fprintf(stderr, "OK test_switch\n");
    return 0;
}
