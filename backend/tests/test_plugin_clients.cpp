// test_plugin_clients.cpp — P3: attached pack refs in the journal window (§4.2c) and
// the host side of xi.control@1 / xi.events@1 (xi_plugin_clients.hpp).
#include <xi/xi_cap_abi.hpp>
#include <xi/xi_control.hpp>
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
        // An event whose slot is held by a reader is kept aside, and its pack with it.
        const auto next = j.next_seq();
        j.test_hold_slot(next);
        j.append(kRunResult, "{}", make_pack(3), 1);
        j.test_release_slot(next);
        {
            Cursor aside(j, "b", next, {});
            CHECK(aside.next_event(line, seq, hold) && seq == next && hold.get());
            CHECK(packs().pack(hold.get())->get_i64("n").value_or(-1) == 3);
            hold.reset();
        }
        j.pack_refs().clear();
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
            CHECK(eventually([&] { return j.stats().pack_refs == 0 && packs().live_frames() == base; }));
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

// Dropped refs are released by the writer thread, not by the producer, unless the
// backlog passes a quarter of the budget (here: the writer is stuck in a flush).
static int test_reclaim(const fs::path& root) {
    static std::atomic<int> on_producer, elsewhere;
    static std::thread::id producer;
    producer = std::this_thread::get_id();
    Config c; c.dir = root / "reclaim"; c.boot_id = "q"; c.ring_size = 16; c.pack_ref_bytes = 1000;
    c.packs.retain = [](uint64_t) { return true; };
    c.packs.release = [](uint64_t) { ++(std::this_thread::get_id() == producer ? on_producer : elsewhere); };
    Journal j(c);
    CHECK(j.flush());
    for (uint64_t i = 1; i <= 30; ++i) {
        j.append(kRunResult, "{}", i, 100);
        CHECK(j.stats().pack_ref_bytes <= 1000);
        CHECK(eventually([&] { return elsewhere == std::max(0, (int)i - 10); }));
    }
    CHECK(on_producer == 0 && j.stats().pack_refs == 10);
    std::atomic<bool> stuck{false}, go{false};
    j.pause_writer(true);
    std::this_thread::sleep_for(Ms(30));   // past its current round
    j.test_before_commit = [&] { stuck = true; while (!go) std::this_thread::sleep_for(Ms(1)); };
    j.pause_writer(false);
    CHECK(eventually([&] { return stuck.load(); }));
    const int before = elsewhere;
    for (uint64_t i = 31; i <= 60; ++i) {
        j.append(kRunResult, "{}", i, 100);
        CHECK((int)i - 10 - on_producer - elsewhere <= 3);   // at most budget/4 (+ this one) unreleased
    }
    CHECK(elsewhere == before && on_producer >= 27);
    go = true;
    j.pack_refs().clear();
    CHECK(on_producer + elsewhere == 60);   // each exactly once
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
static const xi_host_api& host() { static xi_host_api h = xi::ImagePool::make_host_api(); return h; }
// One turn of the control thread; the number of commands it ran.
static int pump_control(const std::function<void(const std::string& cmd)>& on = {}) {
    int n = 0;
    Registry::instance().run_pending(64, [&](const std::string&, uint64_t, const std::string& cmd, std::string& rsp) {
        ++n;
        if (on) on(cmd);
        rsp = "{\"r\":1}";
        return true;
    });
    return n;
}
// A callback announces itself (arrive) and stays until the test opens the latch.
struct Latch {
    std::atomic<bool> in{false}, open{false};
    void arrive() { in = true; while (!open) std::this_thread::sleep_for(Ms(1)); }
    bool wait_in() { return eventually([&] { return in.load(); }); }
};
// Run `f` on its own thread and see whether it is blocked.
struct Blocked {
    std::atomic<bool> done{false};
    std::thread th;
    template <class F> explicit Blocked(F f) : th([this, f] { f(); done = true; }) {}
    bool still() { std::this_thread::sleep_for(Ms(60)); return !done; }
    void join() { if (th.joinable()) th.join(); }
    ~Blocked() { join(); }
};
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
    reg.project_switch_begin();
    reg.project_switch_end();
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

// Every interleaving here is forced with a latch, not hit by chance.
static std::string lib_dll_copy;   // cap_test_plugin under a private name
static std::shared_ptr<xi::CAbiInstanceAdapter> make_lib(HMODULE dll, const char* name) {
    auto create = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
    xi::ImagePoolOwnerScope scope;
    void* raw = scope.run_factory([&] { return create(&host(), name); });
    auto ad = std::make_shared<xi::CAbiInstanceAdapter>(name, "cap_test_plugin", dll, raw, /*reentrant=*/true);
    ad->adopt_owner_id(scope.release());
    ad->arm_reinit(create, &host());
    xi::InstanceRegistry::instance().add(ad);
    return ad;
}
static bool mapped(const std::string& dll) {
    HMODULE h = nullptr;
    return GetModuleHandleExA(GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT, dll.c_str(), &h) && h;
}
static int32_t cap_call(const char* name, int64_t x, void* gate = nullptr) {
    auto b = packs().new_builder();
    packs().builder(b)->add_i64("x", x);
    packs().builder(b)->add_i64("gate", (int64_t)(intptr_t)gate);
    const auto in = packs().seal(b);
    xi_pack_handle out = XI_PACK_NULL;
    const int32_t rc = static_cast<const xi_cap_v1*>(host().get_interface("xi.cap", 1))->call(name, in, &out);
    if (out != XI_PACK_NULL) packs().release_as(out, 0);
    packs().release(in);
    return rc;
}

static int test_interleavings(Journal& j) {
    auto& reg = Registry::instance();
    uint64_t sub = 0;

    // A provider is reloaded while another plugin's event callback is inside its
    // capability: its code stays mapped until the handler returned, then goes.
    {
        HMODULE dll = LoadLibraryA(lib_dll_copy.c_str());
        CHECK(dll);
        auto lib = make_lib(dll, "lib");
        xi::ImagePool::bind_client(401, "consumer");
        struct Ctx { std::atomic<int> gate{0}, rc{99}; } ctx;
        CHECK(evs()->subscribe(token_of(401), nullptr, 0, "run_result", [](void* c, const char*, int32_t, xi_pack_handle) {
            auto* x = static_cast<Ctx*>(c);
            x->rc = cap_call("test.block", 1, &x->gate);
        }, &ctx, &sub) == 0);
        j.append(kRunResult, "{}");
        CHECK(eventually([&] { return ctx.gate == 1; }));
        xi::InstanceRegistry::instance().remove("lib");
        lib.reset();
        FreeLibrary(dll);
        CHECK(mapped(lib_dll_copy));
        ctx.gate = 2;
        CHECK(eventually([&] { return ctx.rc != 99; }));
        CHECK(ctx.rc == XI_CAP_OK);
        CHECK(eventually([&] { return !mapped(lib_dll_copy); }));
        CHECK(xi::ImagePool::close_client(401));
    }
    // A callback that reaches its own instance's rebuild: refused, not executed, and the
    // object is not given up while that callback runs, however often it is closed.
    {
        HMODULE dll = LoadLibraryA(lib_dll_copy.c_str());
        auto lib = make_lib(dll, "lib");
        struct Ctx { xi::CAbiInstanceAdapter* ad; Latch l; std::atomic<int> cap_rc{99}, reinit{99}; std::atomic<bool> pending{false}; } ctx;
        ctx.ad = lib.get();
        CHECK(evs()->subscribe(token_of(lib->owner_id()), nullptr, 0, "run_result", [](void* c, const char*, int32_t, xi_pack_handle) {
            auto* x = static_cast<Ctx*>(c);
            x->ad->request_reinit();
            x->cap_rc = cap_call("test.echo", 1);
            x->pending = x->ad->reinit_pending();
            x->reinit = x->ad->reinit();
            x->l.arrive();
        }, &ctx, &sub) == 0);
        void* object = lib->raw_instance();
        j.append(kRunResult, "{}");
        CHECK(ctx.l.wait_in());
        CHECK(ctx.cap_rc == XI_CAP_EREENTRY && ctx.pending && ctx.reinit == 0);
        CHECK(lib->raw_instance() == object && reg.stats().wedged == 1);
        reg.set_close_timeout(Ms(50));
        CHECK(!xi::ImagePool::close_client(lib->owner_id()));
        reg.set_close_timeout(Ms(5000));
        Blocked remove([&] { xi::InstanceRegistry::instance().remove("lib"); lib.reset(); });
        CHECK(remove.still());
        ctx.l.open = true;
        remove.join();
        CHECK(eventually([&] { return reg.stats().wedged == 0 && reg.stats().live_threads == 0; }));
        FreeLibrary(dll);
        CHECK(!mapped(lib_dll_copy));   // destroyed, not leaked
    }

    // A capability call keeps an object of the closed project alive, in the next project
    // an instance has its name: the old object's commands never run there, whenever they
    // were submitted. A machine provider, live in both, goes on.
    {
        HMODULE dll = LoadLibraryA(lib_dll_copy.c_str());
        xi::clients::Hooks h;
        h.live = &xi::is_live_instance;
        reg.set_hooks(h);
        auto old = make_lib(dll, "cam");
        auto machine = make_lib(dll, "@auto:lib");
        std::atomic<int> gate{0}, rc{99};
        Blocked pinned([&] { rc = cap_call("test.block", 1, &gate); });   // pins `old`
        CHECK(eventually([&] { return gate == 1; }));
        const auto t_old = token_of(old->owner_id()), t_machine = token_of(machine->owner_id());
        reg.project_switch_begin();
        xi::InstanceRegistry::instance().remove("cam");
        std::weak_ptr<xi::CAbiInstanceAdapter> gone = old;
        old.reset();
        CHECK(!gone.expired());
        auto now = make_lib(dll, "cam");
        reg.project_switch_end();
        Replies r_old, r_now, r_machine;
        CHECK(ctl()->submit(t_old, "{\"name\":\"commit_group\"}", &Replies::done, &r_old) == 0);
        CHECK(ctl()->submit(token_of(now->owner_id()), "{\"name\":\"x\"}", &Replies::done, &r_now) == 0);
        CHECK(ctl()->submit(t_machine, "{\"name\":\"y\"}", &Replies::done, &r_machine) == 0);
        std::string ran;
        CHECK(pump_control([&](const std::string& c) { ran += c; }) == 2 && ran.find("commit_group") == std::string::npos);
        CHECK(eventually([&] { return r_old.size() == 1 && r_now.size() == 1 && r_machine.size() == 1; }));
        CHECK(r_old.got[0].first == XI_CTRL_ECANCELLED && r_now.got[0].first == 1 && r_machine.got[0].first == 1);
        gate = 2;
        pinned.join();
        CHECK(rc == XI_CAP_OK && gone.expired());
        for (const char* n : {"cam", "@auto:lib"}) xi::InstanceRegistry::instance().remove(n);
        now.reset(); machine.reset();
        reg.set_hooks({});
        FreeLibrary(dll);
    }

    xi::ImagePool::bind_client(402, "sdk");
    const auto t = token_of(402);
    auto subscribe = [&](xi::EventSubscription& s, xi::EventSubscription::Fn fn, uint64_t from = 0, const char* boot = "") {
        xi::ImagePool::OwnerGuard g(402);
        return s.subscribe(&host(), "run_result", std::move(fn), from, boot);
    };
    // Unsubscribe times out while the delivery is on its way into the callback, and
    // another thread has already subscribed again: the host's pointer stays valid.
    {
        // The real interface, but the delivery stops between the host and the helper.
        static Latch entering;
        static xi_event_fn real_fn;
        static xi_events_v1 slow;
        slow = *evs();
        slow.subscribe = [](uint64_t tk, const char* b, uint64_t s, const char* k, xi_event_fn f, void* x, uint64_t* id) -> int32_t {
            real_fn = f;
            return evs()->subscribe(tk, b, s, k, [](void* c, const char* e, int32_t n, xi_pack_handle p) {
                if (!entering.in) entering.arrive();
                real_fn(c, e, n, p);
            }, x, id);
        };
        static xi_host_api slow_host;
        slow_host = host();
        slow_host.get_interface = [](const char* id, uint32_t v) -> const void* {
            return std::strcmp(id, "xi.events") == 0 ? &slow : host().get_interface(id, v);
        };
        reg.set_close_timeout(Ms(200));
        auto payload = std::make_shared<std::atomic<int>>(0);   // freed with the first callback
        std::weak_ptr<std::atomic<int>> alive = payload;
        xi::EventSubscription s;
        auto sub_slow = [&](xi::EventSubscription::Fn fn) {
            xi::ImagePool::OwnerGuard g(402);
            return s.subscribe(&slow_host, "run_result", std::move(fn));
        };
        CHECK(sub_slow([payload](const xi::HostEvent&) { ++*payload; }) == 0);
        payload.reset();
        j.append(kRunResult, "{}");
        CHECK(entering.wait_in());
        std::atomic<int> un_rc{99};
        Blocked un([&] { un_rc = s.unsubscribe(); });
        CHECK(eventually([&] { return !s.active(); }));   // it has begun ...
        std::atomic<int> second{0};
        CHECK(sub_slow([&](const xi::HostEvent&) { ++second; }) == 0);   // ... and is replaced meanwhile
        un.join();
        CHECK(un_rc == XI_EVENTS_EBUSY);
        CHECK(!alive.expired());                          // was freed here
        entering.open = true;
        CHECK(eventually([&] { auto p = alive.lock(); return p && *p == 1; }));
        j.append(kRunResult, "{}");
        CHECK(eventually([&] { return second == 1; }));
        CHECK(s.unsubscribe() == 0);
        CHECK(sub_slow([](const xi::HostEvent&) {}) == 0);   // the next subscribe frees what is over
        CHECK(alive.expired());
        CHECK(s.unsubscribe() == 0);
        reg.set_close_timeout(Ms(5000));
    }
    // Behind from the very first event (no read ever finds the stream idle), with all 32
    // slots in use: events_lost comes, the helper gets its slot back, nothing is missed.
    // Then an unsubscribe during the events_lost callback waits for that callback.
    for (bool unsubscribe : {false, true}) {
        std::vector<uint64_t> others(Registry::kMaxSubs - 1);
        for (auto& id : others)   // a start far ahead: they wait, and are never behind
            CHECK(evs()->subscribe(t, nullptr, j.next_seq() + 1000000, "config", [](void*, const char*, int32_t, xi_pack_handle) {}, nullptr, &id) == 0);
        Latch first, lost;
        std::atomic<bool> over{false}, late{false};
        std::atomic<int> n_lost{0};
        std::mutex mu;
        std::vector<uint64_t> seqs;
        auto s = std::make_unique<xi::EventSubscription>();
        const uint64_t from = j.next_seq();
        CHECK(subscribe(*s, [&](const xi::HostEvent& e) {
            if (over) late = true;
            Record r;
            if (parse_record(e.json, r)) {
                { std::lock_guard g(mu); seqs.push_back(r.seq); }
                if (r.seq == from) first.arrive();
            } else if (++n_lost == 1) lost.arrive();
            if (over) late = true;
        }) == 0);
        CHECK(evs()->subscribe(t, nullptr, 0, "", &Consumer::on, nullptr, &sub) == XI_EVENTS_EBUSY);   // full
        j.append(kRunResult, "{}");
        CHECK(first.wait_in());
        for (int i = 1; i < 200; ++i) { j.append(kRunResult, "{}"); if (i % 16 == 15) j.flush(); }
        first.open = true;
        CHECK(lost.wait_in());
        CHECK(s->active());   // between the two: not the caller's business
        if (unsubscribe) {
            std::atomic<int> rc{99};
            Blocked un([&] { rc = s->unsubscribe(); over = true; });
            CHECK(un.still());
            lost.open = true;
            un.join();
            CHECK(rc == 0 && !s->active());
            j.append(kRunResult, "{}");
            std::this_thread::sleep_for(Ms(30));
            CHECK(!late && seqs.size() == 1);
        } else {
            lost.open = true;
            CHECK(eventually([&] { std::lock_guard g(mu); return seqs.size() == 200; }));
            for (size_t i = 0; i < seqs.size(); ++i) CHECK(seqs[i] == from + i);
            CHECK(s->active() && s->unsubscribe() == 0);
        }
        for (auto id : others) CHECK(evs()->unsubscribe(t, id) == 0);
        s.reset();
    }
    // A fault ends the subscription for a notice as for a record, and the helper says so.
    {
        std::atomic<int> calls{0};
        xi::EventSubscription s;
        CHECK(subscribe(s, [&](const xi::HostEvent&) { ++calls; throw std::runtime_error("boom"); }, 1, "no-such-boot") == 0);
        CHECK(eventually([&] { return calls == 1 && !s.active(); }));   // events_gap
        CHECK(subscribe(s, [&](const xi::HostEvent&) { ++calls; throw std::runtime_error("boom"); }) == 0);
        CHECK(s.active());
        j.append(kRunResult, "{}"); j.append(kRunResult, "{}");
        CHECK(eventually([&] { return calls == 2 && !s.active(); }));
        std::this_thread::sleep_for(Ms(20));
        CHECK(calls == 2);
    }
    // A fault is reported on the control thread only, and not for an object that is gone.
    {
        static std::atomic<int> faults{0};
        static std::atomic<std::thread::id> where{};
        xi::clients::Hooks h;
        h.on_fault = [](const char*, const char*) { ++faults; where = std::this_thread::get_id(); };
        reg.set_hooks(h);
        pump_control();   // the two above
        CHECK(faults >= 1 && where.load() == std::this_thread::get_id());
        faults = 0;
        xi::ImagePool::bind_client(403, "gone");
        const auto tg = token_of(403);
        CHECK(evs()->subscribe(tg, nullptr, 0, "", [](void*, const char*, int32_t, xi_pack_handle) { throw 1; }, nullptr, &sub) == 0);
        j.append(kRunResult, "{}");
        CHECK(eventually([&] { return evs()->active(tg, sub) == 0; }));
        CHECK(xi::ImagePool::close_client(403));
        pump_control();
        CHECK(faults == 0);
        reg.set_hooks({});
    }
    // An on_reply that runs on the plugin's own thread is covered by close() too.
    {
        xi::ImagePool::bind_client(404, "caller");
        const auto tc = token_of(404);
        Latch l;
        std::atomic<int> rc{99}, closed{99};
        std::thread own([&] {
            rc = ctl()->call(tc, "{\"name\":\"x\"}", [](void* c, int32_t, const char*, int32_t) { static_cast<Latch*>(c)->arrive(); }, &l, 60000);
        });
        CHECK(eventually([&] { return reg.stats().queued == 1; }));
        CHECK(pump_control() == 1);
        CHECK(l.wait_in());
        Blocked close([&] { closed = xi::ImagePool::close_client(404); });
        CHECK(close.still());
        l.open = true;
        close.join();
        own.join();
        CHECK(closed == 1 && rc == 1 && reg.stats().wedged == 0);
    }
    // A blocking call() that removes its own instance: cancelled, on_reply never runs.
    {
        xi::ImagePool::bind_client(405, "suicide");
        const auto tc = token_of(405);
        std::atomic<int> rc{99}, replies{0};
        std::thread own([&] {
            rc = ctl()->call(tc, "{\"name\":\"remove_me\"}", [](void* c, int32_t, const char*, int32_t) { ++*static_cast<std::atomic<int>*>(c); }, &replies, 60000);
        });
        CHECK(eventually([&] { return reg.stats().queued == 1; }));
        bool closed = false;
        CHECK(pump_control([&](const std::string&) { closed = xi::ImagePool::close_client(405); }) == 1);
        own.join();
        CHECK(closed && rc == XI_CTRL_ECANCELLED && replies == 0);
    }
    // A project switch: what a surviving instance submitted before or during it never
    // runs; what an instance of the new project submits while it is being made does.
    {
        xi::ImagePool::bind_client(406, "machine");
        const auto tm = token_of(406);
        Replies old, fresh;
        CHECK(ctl()->submit(tm, "{\"name\":\"before\"}", &Replies::done, &old) == 0);
        reg.project_switch_begin();
        CHECK(ctl()->submit(tm, "{\"name\":\"during\"}", &Replies::done, &old) == 0);
        xi::ImagePool::bind_client(407, "new");
        const auto tn = token_of(407);
        CHECK(ctl()->submit(tn, "{\"name\":\"new\"}", &Replies::done, &fresh) == 0);
        reg.project_switch_end();
        CHECK(ctl()->submit(tm, "{\"name\":\"after\"}", &Replies::done, &fresh) == 0);
        std::string ran;
        CHECK(pump_control([&](const std::string& c) { ran += c.substr(8, 3); }) == 2 && ran == "newaft");
        CHECK(eventually([&] { return old.size() == 2 && fresh.size() == 2; }));
        CHECK(old.got[0].first == XI_CTRL_ECANCELLED && old.got[1].first == XI_CTRL_ECANCELLED);
        CHECK(fresh.got[0].first == 1 && fresh.got[1].first == 1);
        // Not yet run when the next switch begins: gone as well.
        CHECK(ctl()->submit(tn, "{\"name\":\"x\"}", nullptr, nullptr) == 0);
        reg.project_switch_begin();
        reg.project_switch_end();
        CHECK(pump_control() == 0);
        CHECK(xi::ImagePool::close_client(406) && xi::ImagePool::close_client(407));
    }
    // Replies that never stop do not starve events.
    {
        xi::ImagePool::bind_client(408, "gateway");
        struct Storm { uint64_t t; std::atomic<bool> on{true}; std::atomic<long> n{0}; } storm{token_of(408)};
        static xi_control_done_fn again;
        again = [](void* c, int32_t, const char*, int32_t) {
            auto* s = static_cast<Storm*>(c);
            ++s->n;
            if (s->on) ctl()->submit(s->t, "{\"name\":\"x\"}", again, s);
            std::this_thread::sleep_for(Ms(1));   // slower than the control thread: never empty
        };
        Consumer a; a.token = storm.t;
        CHECK(evs()->subscribe(a.token, nullptr, 0, "run_result", &Consumer::on, &a, &a.sub) == 0);
        Control control;
        for (int i = 0; i < 100; ++i) CHECK(ctl()->submit(storm.t, "{\"name\":\"x\"}", again, &storm) == 0);
        CHECK(eventually([&] { return storm.n > 20; }));
        for (int i = 0; i < 20; ++i) j.append(kRunResult, "{}");
        CHECK(eventually([&] { return a.count() == 20; }));
        storm.on = false;
        CHECK(xi::ImagePool::close_client(408));
    }
    // The byte bound over all instances; a removed instance gives its share back at once.
    {
        xi::ImagePool::bind_client(409, "hog");
        xi::ImagePool::bind_client(410, "other");
        const std::string big = "{\"name\":\"x\",\"args\":{\"v\":\"" + std::string(15u << 20, 'a') + "\"}}";
        int n = 0;
        while (n < 10 && ctl()->submit(token_of(409), big.c_str(), nullptr, nullptr) == 0) ++n;
        CHECK(n == 4 && reg.stats().bytes <= Registry::kMaxBytes);
        CHECK(ctl()->submit(token_of(410), big.c_str(), nullptr, nullptr) == XI_CTRL_EBUSY);
        CHECK(ctl()->submit(token_of(410), "{\"name\":\"x\"}", nullptr, nullptr) == 0);
        CHECK(xi::ImagePool::close_client(409));
        CHECK(reg.stats().queued == 1 && reg.stats().bytes < 100);
        CHECK(ctl()->submit(token_of(410), std::string((16u << 20) + 1, ' ').c_str(), nullptr, nullptr) == XI_CTRL_EINVAL);
        CHECK(pump_control() == 1 && reg.stats().bytes == 0);
        CHECK(xi::ImagePool::close_client(410));
    }
    CHECK(xi::ImagePool::close_client(402));
    CHECK(reg.stats().wedged == 0 && reg.stats().live_threads == 0);
    return 0;
}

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
        CHECK(eventually([&] { return calls == 1 && evs()->active(t, dummy) == 0; }));
        std::this_thread::sleep_for(Ms(20));
        CHECK(faults == 0);   // reported by the control thread only
        pump_control();
        CHECK(faults == 1);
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
    if (int rc = test_interleavings(j)) return rc;
    // The instance goes right after a burst: what is journaled is still delivered. What the
    // bound cuts is said, in the last callback.
    {
        reg.set_close_timeout(Ms(2000));
        xi::ImagePool::bind_client(310, "quick");
        xi::ImagePool::bind_client(311, "slow");
        Consumer quick, slow;
        quick.token = token_of(310);
        slow.token = token_of(311);
        slow.delay_ms = 150;
        for (auto* c : {&quick, &slow})
            CHECK(evs()->subscribe(c->token, nullptr, 0, kRunResult, &Consumer::on, c, &c->sub) == 0);
        const auto first = j.next_seq();
        for (int i = 0; i < 12; ++i) j.append(kRunResult, "{}");
        CHECK(xi::ImagePool::close_client(310));
        quick.dead = true;
        CHECK(quick.seqs.size() == 12 && quick.seqs.front() == first && quick.seqs.back() == first + 11 && !quick.lost);
        const auto t0 = std::chrono::steady_clock::now();
        CHECK(xi::ImagePool::close_client(311));
        slow.dead = true;
        CHECK(std::chrono::steady_clock::now() - t0 < Ms(1800));
        CHECK(!slow.seqs.empty() && slow.seqs.size() < 12 && slow.lost == 1);
        std::this_thread::sleep_for(Ms(50));
        CHECK(!quick.after_death && !slow.after_death);
        reg.set_close_timeout(Ms(5000));
    }
    // Teardown begins in the middle of a batch: the rest of it never runs, it is
    // cancelled; later submissions are refused.
    {
        reg.set_hooks({});
        xi::ImagePool::bind_client(300, "m");
        const auto tm = token_of(300);
        Replies r;
        for (const char* c : {"{\"name\":\"shutdown\"}", "{\"name\":\"open_project\"}", "{\"name\":\"start\"}"})
            CHECK(ctl()->submit(tm, c, &Replies::done, &r) == 0);
        std::atomic<int> call_rc{99};
        std::thread waiter([&] { call_rc = ctl()->call(tm, "{\"name\":\"x\"}", nullptr, nullptr, 60000); });
        CHECK(eventually([&] { return reg.stats().queued == 4; }));
        CHECK(pump_control([&](const std::string&) { reg.halt(); }) == 1);
        waiter.join();
        CHECK(call_rc == XI_CTRL_ECANCELLED);
        CHECK(eventually([&] { return r.size() == 3; }));
        // The running one is answered after the two it cancelled.
        CHECK(r.got[0].first == XI_CTRL_ECANCELLED && r.got[1].first == XI_CTRL_ECANCELLED && r.got[2].first == 1);
        CHECK(ctl()->submit(tm, "{\"name\":\"x\"}", nullptr, nullptr) == XI_CTRL_ESTALE);
        CHECK(pump_control() == 0 && reg.stats().bytes == 0);
        CHECK(xi::ImagePool::close_client(300));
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
    lib_dll_copy = (root / ("client_lib" + fs::path(CAP_TEST_PLUGIN_DLL).extension().string())).string();
    fs::copy_file(CAP_TEST_PLUGIN_DLL, lib_dll_copy);
    xi::install_seh_translator();
    xi::install_pack_abi();
    xi::install_cap_plane();
    xi::clients::install();
    int rc = test_refs(root);
    if (!rc) rc = test_reclaim(root);
    if (!rc) rc = test_control();
    if (!rc) rc = test_events(root);
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("plugin_clients: ok");
    return rc;
}
