// test_plugin_clients.cpp — P3: attached pack refs in the journal window (§4.2c) and
// the host side of xi.control@1 / xi.events@1 (xi_plugin_clients.hpp).
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_plugin_clients.hpp>

#include <random>

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

namespace fs = std::filesystem;
using namespace xi::journal;
using xi::clients::Registry;
using Ms = std::chrono::milliseconds;

static xi::PackRegistry& packs() { return xi::PackRegistry::instance(); }
static const PackOps kOps = {[](uint64_t h) { return packs().retain_n(h, 1); },
                             [](uint64_t h) { packs().release_as(h, 0); }};
static xi_pack_handle make_pack(int64_t n) {
    auto b = packs().new_builder();
    packs().builder(b)->add_i64("n", n);
    return packs().seal(b);
}
template <class F> static bool eventually(F&& f, int ms = 5000) {
    for (int i = 0; i < ms; ++i) { if (f()) return true; std::this_thread::sleep_for(Ms(1)); }
    return f();
}

// ---- pack refs ---------------------------------------------------------------
static int test_refs(const fs::path& root) {
    const size_t base = packs().live_frames();
    {   // window count, budget, expired marking, memory-only
        Config c; c.boot_id = "b"; c.ring_size = 16; c.pack_ref_bytes = 1000; c.packs = kOps;
        Journal j(c);
        const auto s1 = j.append(kRunResult, "{}", make_pack(1), 100);
        CHECK(j.stats().pack_refs == 1 && j.stats().pack_ref_bytes == 100);
        CHECK(packs().live_frames() == base + 1);
        Cursor cur(j, "b", s1, {});
        std::string line; uint64_t seq = 0; PackHold hold;
        CHECK(cur.next_event(line, seq, hold) && seq == s1 && hold.get());
        CHECK(pack_of(line) == hold.get() && line.find("expired") == std::string::npos);
        // The subscriber's own ref survives the window.
        for (int i = 0; i < 20; ++i) j.append(kRunResult, "{}");
        j.append(kRunResult, "{}", make_pack(2), 100);   // an attach expires what left the window
        CHECK(j.stats().pack_refs == 1 && !j.pack_refs().held(s1));
        CHECK(packs().pack(hold.get())->get_i64("n").value_or(-1) == 1);
        hold.reset();
        CHECK(packs().live_frames() == base + 1);
        // Budget: the oldest refs go, the events stay.
        uint64_t last = 0;
        for (int i = 0; i < 5; ++i) last = j.append(kRunResult, "{\"i\":1}", make_pack(i), 400);
        CHECK(j.stats().pack_ref_bytes == 800 && j.stats().pack_refs == 2 && j.stats().pack_refs_evicted == 4);
        Cursor all(j, "b", last - 4, {});
        std::vector<std::string> lines;
        CHECK(all.next_batch(lines, 10, 1 << 20) == 5);
        for (int i = 0; i < 5; ++i) CHECK((lines[i].find("\"expired\":true") != std::string::npos) == (i < 3));
        Record r;
        CHECK(parse_record(lines[0], r) && data_of(lines[0]) == "{\"i\":1}");
        // A single pack over the whole budget: the event is kept, the pack is not.
        const auto big = j.append(kRunResult, "{}", make_pack(9), 5000);
        CHECK(!j.pack_refs().held(big) && j.stats().pack_refs == 0);
        j.append(kRunResult, "{}", make_pack(9), 1);
        j.pack_refs().clear();
        CHECK(packs().live_frames() == base);
        // A dropped event (its slot is held by a reader) gives its pack back.
        const auto next = j.next_seq();
        j.test_hold_slot(next);
        j.append(kRunResult, "{}", make_pack(3), 1);
        j.test_release_slot(next);
        CHECK(packs().live_frames() == base);
        j.append(kRunResult, "{}", make_pack(4), 1);   // left for close()
    }
    CHECK(packs().live_frames() == base);
    {   // the writer expires the window without a further attach; disk stores the id only
        Config c; c.dir = root / "refs"; c.boot_id = "d1"; c.ring_size = 16; c.packs = kOps;
        uint64_t id = 0, seq1 = 0;
        {
            Journal j(c);
            id = make_pack(7);
            seq1 = j.append(kRunResult, "{\"run_id\":7}", id, 10);
            CHECK(j.flush());
            for (int i = 0; i < 40; ++i) { j.append(kRunResult, "{}"); if (i % 8 == 7) CHECK(j.flush()); }
            CHECK(eventually([&] { return j.stats().pack_refs == 0; }));
            CHECK(packs().live_frames() == base);
            Cursor cur(j, "d1", seq1, {});
            std::string line; uint64_t seq = 0; PackHold hold;
            CHECK(cur.next_event(line, seq, hold) && seq == seq1 && !hold.get());   // from disk
            CHECK(pack_of(line) == id && line.find("\"expired\":true") != std::string::npos);
            Record r;
            CHECK(parse_record(line, r) && data_of(line) == "{\"run_id\":7}");
        }
        c.boot_id = "d2";
        Journal j(c);   // an older boot's pack can never be held
        Cursor cur(j, "d1", seq1, {});
        std::vector<std::string> lines;
        CHECK(cur.next_batch(lines, 1, 1 << 20) == 1 && lines[0].find("\"expired\":true") != std::string::npos);
    }
    { std::ofstream(root / "events.json") << "{\"pack_ref_bytes\":123}"; }
    Config c; std::string err;
    CHECK(load_config(root / "events.json", c, err) && c.pack_ref_bytes == 123);
    return 0;
}

// ---- xi.control@1 ------------------------------------------------------------
struct Replies {
    std::mutex mu;
    std::vector<std::pair<int, std::string>> got;
    static void done(void* ctx, int32_t ok, const char* s, int32_t n) {
        auto* self = static_cast<Replies*>(ctx);
        std::lock_guard g(self->mu);
        self->got.emplace_back(ok, std::string(s, (size_t)n));
    }
    size_t size() { std::lock_guard g(mu); return got.size(); }
};
static const xi_control_v1* ctl() { return static_cast<const xi_control_v1*>(xi::ImagePool::control_iface_slot().load()); }
static const xi_events_v1* evs() { return static_cast<const xi_events_v1*>(xi::ImagePool::events_iface_slot().load()); }
static uint64_t token_of(uint32_t owner) { xi::ImagePool::OwnerGuard g(owner); return ctl()->self(); }

// The control thread of the test.
struct Control {
    std::atomic<bool> run{true}, hold{false};
    std::atomic<int> ran{0};
    std::mutex mu;
    std::vector<std::string> log;
    std::thread th{[this] {
        while (run) {
            if (!hold) Registry::instance().run_pending(8, [&](const std::string& inst, uint64_t conn, const std::string& cmd, std::string& rsp) {
                if (!Registry::is_plugin_conn(conn)) std::abort();
                { std::lock_guard g(mu); log.push_back(inst + " " + cmd); }
                ++ran;
                if (cmd.find("\"slow\"") != std::string::npos) std::this_thread::sleep_for(Ms(150));
                rsp = "{\"r\":1}";
                return cmd.find("\"bad\"") == std::string::npos;
            });
            std::this_thread::sleep_for(Ms(1));
        }
    }};
    ~Control() { run = false; th.join(); }
};

static int test_control() {
    auto& reg = Registry::instance();
    reg.set_close_timeout(Ms(300));
    Control control;
    CHECK(token_of(101) == 0 && ctl()->self() == 0);
    xi::ImagePool::bind_client(101, "a");
    const auto t = token_of(101);
    CHECK(t != 0 && evs()->self() == 0);

    Replies rep;
    CHECK(ctl()->submit(t, "{\"name\":\"x\",\"args\":{\"v\":1}}", &Replies::done, &rep) == 0);
    CHECK(ctl()->submit(t, "{\"name\":\"bad\"}", &Replies::done, &rep) == 0);
    CHECK(eventually([&] { return rep.size() == 2; }));
    CHECK(rep.got[0].first == 1 && rep.got[0].second == "{\"r\":1}" && rep.got[1].first == 0);
    CHECK(control.log[0] == "a \"name\":\"x\",\"args\":{\"v\":1}" && control.log[1] == "a \"name\":\"bad\",\"args\":{}");
    for (const char* bad : {"", "{", "[]", "{\"args\":{}}", "{\"name\":1}", "{\"name\":\"x\",\"args\":[]}"})
        CHECK(ctl()->submit(t, bad, nullptr, nullptr) == XI_CTRL_EINVAL);
    CHECK(ctl()->submit(t, nullptr, nullptr, nullptr) == XI_CTRL_EINVAL);
    CHECK(ctl()->submit(999999, "{\"name\":\"x\"}", nullptr, nullptr) == XI_CTRL_ESTALE);

    // call(): fine on our own thread, refused inside a plugin entry point / a callback.
    CHECK(ctl()->call(t, "{\"name\":\"x\"}", &Replies::done, &rep, 5000) == 1 && rep.size() == 3);
    CHECK(ctl()->call(t, "{\"name\":\"bad\"}", nullptr, nullptr, 5000) == 0);
    {
        xi::ImagePool::OwnerGuard g(101);
        CHECK(ctl()->call(t, "{\"name\":\"x\"}", nullptr, nullptr, 5000) == XI_CTRL_EDEADLK);
    }
    struct Nested { uint64_t t; std::atomic<int> rc{99}; } nested{t};
    ctl()->submit(t, "{\"name\":\"x\"}", [](void* c, int32_t, const char*, int32_t) {
        auto* n = static_cast<Nested*>(c);
        n->rc = ctl()->call(n->t, "{\"name\":\"x\"}", nullptr, nullptr, 5000);
    }, &nested);
    CHECK(eventually([&] { return nested.rc == XI_CTRL_EDEADLK; }));

    // Timeouts: withdrawn while queued (never runs) vs. already running.
    control.hold = true;
    std::this_thread::sleep_for(Ms(50));
    const int ran = control.ran;
    CHECK(ctl()->call(t, "{\"name\":\"never\"}", nullptr, nullptr, 20) == XI_CTRL_ETIMEDOUT);
    control.hold = false;
    std::this_thread::sleep_for(Ms(50));
    CHECK(control.ran == ran);
    CHECK(ctl()->call(t, "{\"name\":\"slow\"}", nullptr, nullptr, 60) == XI_CTRL_EINPROGRESS);
    CHECK(ctl()->call(t, "{\"name\":\"x\"}", nullptr, nullptr, 5000) == 1);   // waits its turn

    // Bound on outstanding requests; a project switch cancels the queued ones.
    control.hold = true;
    std::this_thread::sleep_for(Ms(50));
    Replies many;
    int accepted = 0;
    while (ctl()->submit(t, "{\"name\":\"x\"}", &Replies::done, &many) == 0) ++accepted;
    CHECK(accepted == Registry::kMaxOutstanding);
    reg.cancel_queued();
    CHECK(eventually([&] { return many.size() == (size_t)accepted; }));
    CHECK(many.got[0].first == XI_CTRL_ECANCELLED && many.got[0].second.find("cancelled") != std::string::npos);
    CHECK(eventually([&] { return ctl()->submit(t, "{\"name\":\"x\"}", nullptr, nullptr) == 0; }));

    // Destroy with outstanding requests: no reply reaches the dead instance, a blocked
    // call() returns, the token is stale, a new instance of the name has a new one.
    Replies dead;
    for (int i = 0; i < 5; ++i) CHECK(ctl()->submit(t, "{\"name\":\"x\"}", &Replies::done, &dead) == 0);
    std::atomic<int> call_rc{99};
    std::thread waiter([&] { call_rc = ctl()->call(t, "{\"name\":\"x\"}", nullptr, nullptr, 60000); });
    std::this_thread::sleep_for(Ms(50));
    CHECK(xi::ImagePool::close_client(101));
    waiter.join();
    CHECK(call_rc == XI_CTRL_ECANCELLED);
    const int ran2 = control.ran;
    control.hold = false;
    std::this_thread::sleep_for(Ms(50));
    CHECK(dead.size() == 0 && control.ran == ran2);
    CHECK(ctl()->submit(t, "{\"name\":\"x\"}", nullptr, nullptr) == XI_CTRL_ESTALE);
    CHECK(token_of(101) == 0);
    xi::ImagePool::bind_client(102, "a");
    CHECK(token_of(102) != 0 && token_of(102) != t);

    // A wedged callback: close() is bounded and says so; also after a rebind (a
    // reinit that gave up), until the callback really returned.
    const auto tw = token_of(102);
    std::atomic<int> gate{0};
    ctl()->submit(tw, "{\"name\":\"x\"}", [](void* c, int32_t, const char*, int32_t) {
        auto* g = static_cast<std::atomic<int>*>(c);
        *g = 1;
        while (*g != 2) std::this_thread::sleep_for(Ms(1));
    }, &gate);
    CHECK(eventually([&] { return gate == 1; }));
    const auto t0 = std::chrono::steady_clock::now();
    CHECK(!xi::ImagePool::close_client(102));
    CHECK(std::chrono::steady_clock::now() - t0 < Ms(2000));
    xi::ImagePool::bind_client(102, "a");
    CHECK(!xi::ImagePool::close_client(102));
    gate = 2;
    CHECK(eventually([&] { return reg.stats().live_threads == 0; }));
    CHECK(xi::ImagePool::close_client(102));
    return 0;
}

// ---- xi.events@1 -------------------------------------------------------------
struct Consumer {
    uint64_t token = 0, sub = 0;
    std::atomic<int> delay_ms{0}, lost{0}, calls{0}, notices{0};
    std::atomic<bool> dead{false}, after_death{false}, unsub_inside{false};
    std::mutex mu;
    std::vector<uint64_t> seqs;
    std::vector<int64_t> pack_n;
    static void on(void* ctx, const char* s, int32_t n, xi_pack_handle pack) {
        auto* c = static_cast<Consumer*>(ctx);
        if (c->dead) c->after_death = true;
        ++c->calls;
        if (int d = c->delay_ms) std::this_thread::sleep_for(Ms(d));
        Record r;
        if (parse_record(std::string_view(s, (size_t)n), r)) {
            std::lock_guard g(c->mu);
            c->seqs.push_back(r.seq);
            if (pack) c->pack_n.push_back(packs().pack(pack)->get_i64("n").value_or(-1));
        } else if (std::strstr(s, "\"events_lost\"")) {
            ++c->lost;
            const uint64_t from = std::strtoull(std::strstr(s, "resume_from\":") + 13, nullptr, 10);
            evs()->subscribe(c->token, nullptr, from, "run_result", &on, c, &c->sub);
        } else ++c->notices;
        if (c->unsub_inside) evs()->unsubscribe(c->token, c->sub);
        if (c->dead) c->after_death = true;
    }
    size_t count() { std::lock_guard g(mu); return seqs.size(); }
};

static int test_events(const fs::path& root) {
    auto& reg = Registry::instance();
    const size_t base = packs().live_frames();
    uint64_t dummy = 0;
    xi::ImagePool::bind_client(201, "s");
    const auto t = token_of(201);
    CHECK(evs()->subscribe(t, nullptr, 0, "", &Consumer::on, nullptr, &dummy) == XI_EVENTS_EHOST);
    Config c; c.dir = root / "ev"; c.boot_id = "e1"; c.ring_size = 64; c.sub_max_events = 32; c.packs = kOps;
    Journal j(c);
    reg.set_journal(&j);
    CHECK(evs()->subscribe(t, nullptr, 0, "nope", &Consumer::on, nullptr, &dummy) == XI_EVENTS_EINVAL);
    CHECK(evs()->subscribe(t, nullptr, 0, "", nullptr, nullptr, &dummy) == XI_EVENTS_EINVAL);
    CHECK(evs()->unsubscribe(t, 12345) == XI_EVENTS_ENOENT);

    // Filter, live start, packs, then unsubscribe: nothing afterwards.
    {
        Consumer a; a.token = t;
        j.append(kRunResult, "{}");
        CHECK(evs()->subscribe(t, nullptr, 0, " run_result , config", &Consumer::on, &a, &a.sub) == 0);
        j.append(kControl, "{}");
        for (int i = 0; i < 10; ++i) { j.append(kRunResult, "{}", make_pack(i), 1); std::this_thread::sleep_for(Ms(2)); }
        CHECK(eventually([&] { return a.count() == 10; }));
        CHECK(a.seqs[0] == 4 && a.pack_n.size() == 10 && a.pack_n[9] == 9);
        CHECK(evs()->unsubscribe(t, a.sub) == 0);
        a.dead = true;
        for (int i = 0; i < 50; ++i) j.append(kRunResult, "{}");
        std::this_thread::sleep_for(Ms(30));
        CHECK(!a.after_death && evs()->unsubscribe(t, a.sub) == XI_EVENTS_ENOENT);
    }
    // Slow subscriber: events_lost, then a gapless catch-up from resume_from.
    {
        Consumer a; a.token = t;
        a.delay_ms = 20;
        const uint64_t first = j.next_seq();
        CHECK(evs()->subscribe(t, nullptr, 0, "run_result", &Consumer::on, &a, &a.sub) == 0);
        j.append(kRunResult, "{}");
        CHECK(eventually([&] { return a.count() >= 1; }));
        std::this_thread::sleep_for(Ms(50));   // back to live
        for (int i = 0; i < 400; ++i) { j.append(kRunResult, "{}"); if (i % 16 == 15) j.flush(); }
        CHECK(eventually([&] { return a.lost >= 1; }));
        a.delay_ms = 0;
        CHECK(eventually([&] { return a.count() == 401; }));
        for (size_t i = 0; i < a.seqs.size(); ++i) CHECK(a.seqs[i] == first + i);
        CHECK(j.stats().lost_events == 0);
        CHECK(evs()->unsubscribe(t, a.sub) == 0);
    }
    // A start beyond the head waits; it is not "behind".
    {
        Consumer a; a.token = t;
        CHECK(evs()->subscribe(t, nullptr, j.next_seq() + 5, "", &Consumer::on, &a, &a.sub) == 0);
        std::this_thread::sleep_for(Ms(30));
        CHECK(a.calls == 0);
        CHECK(evs()->unsubscribe(t, a.sub) == 0);
    }
    // Unknown boot: an events_gap notice, then the oldest boot kept.
    {
        Consumer a; a.token = t;
        CHECK(evs()->subscribe(t, "gone", 7, "lifecycle", &Consumer::on, &a, &a.sub) == 0);
        CHECK(eventually([&] { return a.notices == 1 && a.count() >= 1; }));
        CHECK(a.seqs[0] == 1);
        CHECK(evs()->unsubscribe(t, a.sub) == 0);
    }
    // unsubscribe inside the own callback returns at once; from outside it is bounded.
    {
        Consumer a; a.token = t; a.unsub_inside = true;
        CHECK(evs()->subscribe(t, nullptr, 0, "", &Consumer::on, &a, &a.sub) == 0);
        j.append(kRunResult, "{}"); j.append(kRunResult, "{}");
        CHECK(eventually([&] { return a.calls == 1; }));
        std::this_thread::sleep_for(Ms(30));
        CHECK(a.calls == 1);
        Consumer b; b.token = t; b.delay_ms = 900;
        CHECK(evs()->subscribe(t, nullptr, 0, "", &Consumer::on, &b, &b.sub) == 0);
        j.append(kRunResult, "{}");
        CHECK(eventually([&] { return b.calls == 1; }));
        CHECK(evs()->unsubscribe(t, b.sub) == XI_EVENTS_EBUSY);   // close timeout 300 ms
        CHECK(eventually([&] { return b.count() == 1; }));
        std::this_thread::sleep_for(Ms(20));
        CHECK(b.calls == 1);
    }
    // A throwing callback ends its subscription and is reported.
    {
        static std::atomic<int> faults{0}, calls{0};
        xi::clients::Hooks h;
        h.on_fault = [](const char* n, const char* why) { if (std::string(n) == "s" && std::strstr(why, "boom")) ++faults; };
        reg.set_hooks(h);
        CHECK(evs()->subscribe(t, nullptr, 0, "", [](void*, const char*, int32_t, xi_pack_handle) { ++calls; throw std::runtime_error("boom"); },
                               nullptr, &dummy) == 0);
        j.append(kRunResult, "{}"); j.append(kRunResult, "{}");
        CHECK(eventually([&] { return faults == 1; }));
        std::this_thread::sleep_for(Ms(20));
        CHECK(calls == 1 && evs()->unsubscribe(t, dummy) == XI_EVENTS_ENOENT);
    }
    CHECK(xi::ImagePool::close_client(201));

    // Stress: instances come and go during delivery, replies and blocked calls while a
    // producer attaches packs. No callback after close(), no pack leak, nothing hangs.
    reg.set_close_timeout(Ms(5000));
    {
        Control control;
        std::atomic<bool> go{true};
        std::thread producer([&] {
            for (int i = 0; go; ++i) { j.append(kRunResult, "{}", make_pack(i), 1); if (i % 8 == 0) std::this_thread::yield(); }
        });
        std::atomic<int> bad{0};
        std::vector<std::thread> lanes;
        for (int l = 0; l < 3; ++l) lanes.emplace_back([&, l] {
            for (int i = 0; i < 150; ++i) {
                const uint32_t owner = 1000 + l * 1000 + i;
                xi::ImagePool::bind_client(owner, "z");
                Consumer a; a.token = token_of(owner);
                Replies rep;
                evs()->subscribe(a.token, nullptr, 0, "run_result", &Consumer::on, &a, &a.sub);
                std::thread own([&] {
                    for (;;) {
                        ctl()->submit(a.token, "{\"name\":\"x\"}", &Replies::done, &rep);
                        const int rc = ctl()->call(a.token, "{\"name\":\"x\"}", nullptr, nullptr, 30000);
                        if (rc != 1) { if (rc != XI_CTRL_ECANCELLED && rc != XI_CTRL_ESTALE) ++bad; break; }
                    }
                });
                std::this_thread::sleep_for(Ms(i % 7));
                if (!xi::ImagePool::close_client(owner)) ++bad;
                a.dead = true;
                const size_t n = rep.size();
                own.join();
                std::this_thread::sleep_for(Ms(1));
                if (a.after_death || rep.size() != n) ++bad;
            }
        });
        for (auto& x : lanes) x.join();
        go = false;
        producer.join();
        CHECK(bad == 0);
        CHECK(reg.stats().live_threads == 0 && reg.stats().subs.empty());
    }
    // Shutdown: ends everything, later use is refused.
    xi::ImagePool::bind_client(301, "m");
    Consumer a; a.token = token_of(301);
    CHECK(evs()->subscribe(a.token, nullptr, 0, "", &Consumer::on, &a, &a.sub) == 0);
    CHECK(reg.stop_all());
    a.dead = true;
    j.append(kRunResult, "{}");
    std::this_thread::sleep_for(Ms(20));
    CHECK(!a.after_death);
    CHECK(ctl()->submit(a.token, "{\"name\":\"x\"}", nullptr, nullptr) == XI_CTRL_ESTALE);
    CHECK(evs()->subscribe(a.token, nullptr, 0, "", &Consumer::on, &a, &dummy) == XI_EVENTS_ESTALE);
    CHECK(xi::ImagePool::close_client(301));
    reg.set_journal(nullptr);
    CHECK(j.close());
    CHECK(packs().live_frames() == base);
    return 0;
}

int main() {
    auto root = fs::current_path() / ("plugin-clients-test-" + std::to_string(std::random_device{}()));
    fs::create_directories(root);
    xi::install_pack_abi();
    xi::clients::install();
    int rc = test_refs(root);
    if (!rc) rc = test_control();
    if (!rc) rc = test_events(root);
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("plugin_clients: ok");
    return rc;
}
