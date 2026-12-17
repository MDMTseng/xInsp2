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

// The host side of xi.source@1, as the switch sees it.
namespace host {
static std::atomic<int> accepting{0}, on{-1}, expected{-1}, gap{-1};
static const xi_source_v1 src = {
    [] () -> uint64_t { return 5; }, [] () -> int32_t { return accepting; },
    [](uint64_t self, int32_t o, int32_t e, int32_t g) -> int32_t { if (self != 5) return -1; on = o; expected = e; gap = g; return 0; }};
static const void* iface(const char* id, uint32_t v) { return std::string(id) == "xi.source" && v == 1 ? &src : nullptr; }
static xi_host_api api() { xi_host_api h{}; h.get_interface = &iface; return h; }
}
static std::string def_of(const xi::SourceSwitch& s) { auto d = xi::Json::object(); s.write_def(d); return d.dump(); }

static void source_auto_start() {
    const xi_host_api api = host::api();
    std::atomic<int> n{0};
    auto frame = [&](bool) { ++n; return std::chrono::microseconds(1000); };
    auto make = [&](const std::string& def, const xi_host_api* h) {
        auto s = std::make_unique<xi::SourceSwitch>();
        s->read_def(xi::Json::parse(def), h, "t", frame);
        return s;
    };
    auto next = [&](std::unique_ptr<xi::SourceSwitch>& s) { const auto d = def_of(*s); s.reset(); n = 0; s = make(d, &api); };
    auto runs = [&] { const int had = n; return soon([&] { return n > had; }); };
    auto silent = [&](xi::SourceSwitch& s) { std::this_thread::sleep_for(150ms); const int had = n; std::this_thread::sleep_for(100ms); return !s.on() && n == had; };

    host::accepting = 0;
    auto s = make(R"({"max_gap_ms":40})", &api);          // off by default
    CHECK(silent(*s) && host::on == 0 && host::expected == 0 && host::gap == 40);
    s = make(R"({"auto_start":true})", &api);
    CHECK(silent(*s) && n == 0);                          // no script yet ...
    CHECK(host::on == 0 && host::expected == 1);          // ... and the host can tell
    host::accepting = 1;
    CHECK(runs() && s->on() && host::on == 1);
    next(s); CHECK(runs());                               // a rebuild
    s->stop();
    CHECK(host::on == 0 && host::expected == 0);
    s->read_def(xi::Json::parse(R"({"auto_start":true})"), &api, "t", frame);
    CHECK(silent(*s));                                    // only start starts it
    next(s); CHECK(silent(*s));                           // an operator's stop outlives the object
    s->start("t", frame); next(s); CHECK(runs());         // and so does the start after it

    host::accepting = 0;                                  // stopped while it waits for the script
    s = make(R"({"auto_start":true})", &api);
    s->stop(); host::accepting = 1;
    CHECK(silent(*s));
    s = make("{}", &api);                                 // set after the open: not in this object nor the next
    s->read_def(xi::Json::parse(R"({"auto_start":true})"), &api, "t", frame);
    CHECK(silent(*s) && host::expected == 1);             // but it can be seen
    next(s); CHECK(silent(*s));
    s->start("t", frame); s->finish();                    // the end of a list
    CHECK(silent(*s) && host::expected == 0);
    s = make(R"({"auto_start":true})", nullptr);          // a host that does not know the interface
    CHECK(runs());
    s.reset();
    host::accepting = 0;
    s = make(R"({"auto_start":true})", &api);
    s.reset();                                            // destroyed while it waits

    host::accepting = 1;                                  // ended by a fault: off, expected, and on in the next object
    s = std::make_unique<xi::SourceSwitch>();
    s->read_def(xi::Json::parse(R"({"auto_start":true})"), &api, "t", [](bool) -> std::chrono::microseconds { throw std::runtime_error("bad frame"); });
    CHECK(soon([&] { return host::on == 0 && host::expected == 1 && !s->on(); }));
    next(s); CHECK(runs());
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
    CHECK(o.push(1, send));       // switched off: no fault
    CHECK(got.empty() && o.counts().blocked == 1 && o.counts().held == 0);
    CHECK(o.command("enable") && !o.command("other"));
    CHECK(o.push(2, send));
    CHECK(got == std::vector<int>{2} && o.counts().sent == 1);

    read(o, R"({"off_policy":"hold","hold_max":2,"hold_max_age_ms":60000})");
    device = false;
    CHECK(o.push(3, send) && o.push(4, send));   // held
    CHECK(!o.push(5, send));      // held, but 3 is lost for it
    CHECK(!o.connected() && o.enabled());
    CHECK(o.counts().held == 2 && o.counts().expired == 1 && o.counts().blocked == 4);
    device = true;
    CHECK(!o.push(6, send));      // still off: nobody said the device is back
    CHECK(got.size() == 1 && o.counts().held == 2);
    o.set_connected(true);
    CHECK(o.push(7, send));
    CHECK((got == std::vector<int>{2, 5, 6, 7}));   // held first, in order
    o.set_enabled(false);
    CHECK(o.push(8, send));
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
    for (int v : {1, 2, 3}) CHECK(o.push(v, never));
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

// What push() answers: false only for an output that is on and loses something.
static void output_tells_a_loss() {
    bool device = false;
    int sent = 0;
    auto send = [&](const int&) { sent += device; return device; };
    Out o;                        // drop
    read(o, "{}");
    o.set_connected(false);
    CHECK(o.push(1, send));       // off, whatever the device does
    o.set_enabled(true);
    CHECK(!o.push(2, send));      // it is unplugged
    o.set_connected(true);
    CHECK(!o.push(3, send));      // the send fails
    CHECK(!o.push(4, send));
    device = true;
    o.set_connected(true);
    CHECK(o.push(5, send) && sent == 1);
    o.set_connected(false);
    CHECK(!o.push(6, send));
    o.set_enabled(false);
    CHECK(o.push(7, send));

    Out h;
    read(h, R"({"off_policy":"hold","hold_max_age_ms":30})");
    h.set_enabled(true);
    h.set_connected(false);
    CHECK(h.push(1, send));       // held
    std::this_thread::sleep_for(60ms);
    CHECK(h.counts().expired == 1);
    h.set_connected(true);
    CHECK(!h.push(2, send) && h.counts().sent == 1);   // 2 is sent, 1 is lost: told once
    CHECK(h.push(3, send));
    h.set_connected(false);
    CHECK(h.push(4, send));
    h.set_enabled(false);         // the operator gives up what is held
    std::this_thread::sleep_for(60ms);
    CHECK(h.push(5, send));       // held while off
    std::this_thread::sleep_for(60ms);
    h.set_enabled(true);
    h.set_connected(true);
    CHECK(h.push(6, send) && h.counts().expired == 3);
    h.set_connected(false);
    CHECK(h.push(7, send));
    read(h, R"({"off_policy":"drop"})");   // drops what is held
    h.set_connected(true);
    CHECK(!h.push(8, send) && h.push(9, send));
    read(h, R"({"off_policy":"hold","hold_max":0})");
    h.set_connected(false);
    CHECK(!h.push(10, send));     // no room to hold it

    // Lost while it was on: switching it off and on again does not hide that, nor does a push
    // while it is off. With and without somebody who looked at the counts in between.
    for (bool looked : {true, false}) {
        Out x;
        read(x, R"({"off_policy":"hold","hold_max_age_ms":30})");
        x.set_enabled(true);
        x.set_connected(false);
        CHECK(x.push(1, send));
        std::this_thread::sleep_for(60ms);
        if (looked) CHECK(x.counts().expired == 1);
        x.set_enabled(false);
        CHECK(x.push(2, send));
        std::this_thread::sleep_for(60ms);
        x.set_enabled(true);
        x.set_connected(true);
        CHECK(!x.push(3, send) && x.push(4, send) && x.counts().expired == 2);
    }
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
    source_auto_start();
    source_long_wait_and_fault();
    output();
    output_age_during_flush();
    output_tells_a_loss();
    output_disabled_before_a_def();
    output_rebuild();
    if (fails) { std::fprintf(stderr, "%d CHECK(s) FAILED\n", fails); return 1; }
    std::fprintf(stderr, "OK test_switch\n");
    return 0;
}
