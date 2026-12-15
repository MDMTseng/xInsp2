// bundle_writer_test.cpp: the save bundle under trouble (bundle_writer.hpp). Every result
// that was delivered has a record, is inside an `omitted` range, or is covered by a `lost`
// marker, and a session that lost something does not end with complete:true.
//
// Drives BundleCore directly over the real pack registry; the host's control plane is a
// stub that answers what the writer asks.

#include <xi/xi_image_pool.hpp>
#include <xi/xi_pack_abi.hpp>

#include "../bundle_writer.hpp"

#include <future>

static int g_failures = 0;
#define CHECK(cond) \
    do { if (!(cond)) { std::fprintf(stderr, "FAIL line %d: %s\n", __LINE__, #cond); ++g_failures; } } while (0)

static const xi_pack_v1* fi;
static int g_gen_def = 1;   // the def value of the generation that get_config_gen is asked for

static int32_t call_(uint64_t, const char* cmd, xi_control_done_fn reply, void* ctx, int32_t) {
    const std::string c = cmd;
    std::string data = "{}";
    if (c.find("get_config_gen") != std::string::npos) {
        const auto gen = std::stoi(c.substr(c.find("\"gen\":") + 6));
        data = "{\"script\":{\"source_hash\":\"" + std::string(64, 'a') + "\",\"main\":\"inspect.cpp\",\"archive\":\"bwt_src\"},"
               "\"targets\":[{\"name\":\"det\",\"plugin\":\"p\",\"dll_sha256\":\"d1\",\"def\":{\"t\":" + std::to_string(gen) + "}}]}";
    } else if (c.find("list_workflows") != std::string::npos)
        data = "{\"script_generation\":1,\"workflows\":[{\"name\":\"w\",\"used\":[\"det\"],\"used_complete\":true}]}";
    else if (c.find("list_plugins") != std::string::npos) data = "[]";
    const std::string rsp = "{\"type\":\"rsp\",\"ok\":true,\"data\":" + data + "}";
    reply(ctx, 1, rsp.c_str(), (int32_t)rsp.size());
    return 1;
}
static const xi_control_v1 g_control = {[]() -> uint64_t { return 1; }, nullptr, &call_};
static std::atomic<int32_t> g_health{XI_HEALTH_OK};
static std::atomic<bool> g_low_disk{false};   // the reason of the last report
static const xi_health_v1 g_health_iface = {[]() -> uint64_t { return 1; },
    [](uint64_t, int32_t s, const char* why, const char*) -> int32_t {
        g_low_disk = std::string(why) == "bundle_low_disk";
        g_health = s;
        return 0;
    }, nullptr};
static const void* iface_(const char* name, uint32_t) {
    const std::string n = name;
    if (n == "xi.health") return &g_health_iface;
    return n == "xi.control" ? &g_control : nullptr;
}

struct Bundle {
    fs::path dir;
    std::shared_ptr<BundleCore> core = std::make_shared<BundleCore>();
    std::thread th;
    xi_host_api host{};
    BundleOptions opt;
    uint64_t seq = 0, wf_seq = 0;
    int gen = 1;

    explicit Bundle(const char* name, BundleOptions o = {}, bool fresh = true) : dir(fs::path("bwt") / name), opt(o) {
        if (fresh) fs::remove_all(dir);
        host.get_interface = &iface_;
        opt.dir = dir.generic_string();
        if (!o.max_frames || o.max_frames == 64) opt.max_frames = 100000;
        core->configure(&host, fi, xi::pack_v4_iface(), opt);
        th = std::thread([c = core] { c->run(); });
    }
    void result(bool ok, const char* origin = "live", size_t bytes = 1000) {
        xi_pack_builder b = fi->builder_new();
        std::string px(bytes, 'x');
        const auto n = std::to_string(++wf_seq);
        px.replace(0, n.size(), n);
        fi->builder_add_str(b, "px", px.data(), (int32_t)px.size());
        const xi_pack_handle p = fi->builder_seal(b);
        core->on_event("{\"seq\":" + std::to_string(++seq) + ",\"boot_id\":\"B\",\"ts_ms\":" + std::to_string(1000 + seq) +
                       ",\"kind\":\"run_result\",\"data\":{\"code\":1,\"class\":\"" + (ok ? "ok" : "ng") + "\",\"$origin\":\"" + origin +
                       "\",\"prov\":{\"workflow\":\"w\",\"wf_seq\":" + n + ",\"wf_gen\":" + std::to_string(gen) + "}}}", p);
        fi->release(p);
    }
    // Returns how long it took, in ms.
    long long stop() {
        const auto t0 = std::chrono::steady_clock::now();
        core->request_stop();
        if (core->wait_stopped()) th.join(); else th.detach();
        return std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - t0).count();
    }
    void settle() {
        for (int i = 0; i < 500 && core->status_json().find("\"queued\":0") == std::string::npos; ++i)
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        std::this_thread::sleep_for(std::chrono::milliseconds(300));   // the last one is being written
    }
    std::string text() const {
        std::ifstream in(dir / "records.jsonl", std::ios::binary);
        return {std::istreambuf_iterator<char>(in), {}};
    }
};

struct Seen {
    int frames = 0, begins = 0, ends = 0, torn = 0, complete = 0, pruned = 0;
    uint64_t lost = 0;
    std::set<uint64_t> covered;     // wf_seq with a record or inside an omitted range
    std::map<std::string, int> omitted, skips, why;
    std::vector<std::string> configs;
};
static Seen read(const std::string& text) {
    Seen s;
    for (size_t at = 0, nl; at < text.size(); at = nl + 1) {
        nl = text.find('\n', at);
        if (nl == std::string::npos) { ++s.torn; break; }
        yyjson_doc* d = yyjson_read(text.data() + at, nl - at, 0);
        yyjson_val* r = yyjson_doc_get_root(d);
        if (!r) { ++s.torn; continue; }
        auto str = [&](const char* k) { auto v = yyjson_obj_get(r, k); return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string(); };
        auto num = [&](const char* k) { return yyjson_get_uint(yyjson_obj_get(r, k)); };
        const auto type = str("type");
        if (type == "frame") {
            ++s.frames;
            s.covered.insert(yyjson_get_uint(yyjson_obj_get(yyjson_obj_get(yyjson_obj_get(r, "result"), "prov"), "wf_seq")));
            if (!str("skip").empty()) ++s.skips[str("skip")];
            else s.configs.push_back(str("config"));
        } else if (type == "omitted") {
            for (uint64_t n = num("from"); n <= num("to"); ++n) { s.covered.insert(n); ++s.omitted[str("reason")]; }
        } else if (type == "lost") { s.lost += num("events"); ++s.why[str("reason")]; }
        else if (type == "begin") ++s.begins;
        else if (type == "end") { ++s.ends; if (yyjson_is_true(yyjson_obj_get(r, "complete"))) ++s.complete; }
        else if (type == "pruned") s.pruned = (int)num("records");
        yyjson_doc_free(d);
    }
    return s;
}

int main() {
    xi::install_pack_abi();
    fi = xi::pack_v1_iface();
    static std::atomic<uint64_t> disk_free{100ull << 30}, disk_size{400ull << 30};   // not this machine's
    BundleCore::space = [](const fs::path&) { return std::optional(fs::space_info{disk_size, disk_free, disk_free}); };
    const auto tick = [] { std::this_thread::sleep_for(std::chrono::milliseconds(1400)); };   // the writer looks once a second
    const auto has = [](Bundle& b, const char* what) { return b.core->status_json().find(what) != std::string::npos; };
    fs::create_directories("bwt_src");
    std::ofstream("bwt_src/inspect.cpp") << "// source\n";
    fs::remove_all("bwt");   // what a failed run left
    const auto live = [] { return xi::PackRegistry::instance().live_frames(); };
    const auto base = live();

    {   // Closed at once after a burst: everything is there, and it says so.
        Bundle b("burst");
        for (int i = 0; i < 50; ++i) b.result(i % 3 == 0);
        b.stop();
        const auto s = read(b.text());
        CHECK(s.begins == 1 && s.ends == 1 && s.complete == 1 && s.frames == 50 && s.covered.size() == 50 && !s.lost);
        CHECK(s.skips.empty() && live() == base);
    }
    {   // NG only, then every 3rd OK; a non-live result. None of it counts as lost.
        BundleOptions o;
        o.ok_every = 0;
        Bundle b("filter", o);
        for (int i = 0; i < 10; ++i) b.result(i != 4);
        b.result(false, "replay");
        b.settle();
        b.opt.ok_every = 3;
        b.core->configure(&b.host, fi, xi::pack_v4_iface(), b.opt);
        for (int i = 0; i < 9; ++i) b.result(true);
        const auto status = b.core->status_json();
        b.stop();
        const auto s = read(b.text());
        CHECK(s.begins == 2 && s.ends == 2 && s.complete == 2 && !s.lost);
        CHECK(s.frames == 1 + 3 && s.omitted.at("filtered") == 9 + 6 && s.omitted.at("non_live") == 1);
        CHECK(s.covered.size() == 20 && status.find("\"filtered\":15,\"lost\":0") != std::string::npos);
    }
    {   // The queue is full: what could not even wait is counted on disk.
        Bundle b("full");
        std::promise<void> go;
        auto wait = go.get_future().share();
        std::atomic<bool> held{false};
        BundleCore::test_fail = [&](const char* s) { if (std::string(s) == "put" && !held.exchange(true)) wait.wait(); return false; };
        b.result(true);
        while (!held) std::this_thread::yield();
        for (int i = 0; i < 20100; ++i) b.core->on_event(
            "{\"seq\":" + std::to_string(++b.seq) + ",\"boot_id\":\"B\",\"ts_ms\":1,\"kind\":\"run_result\",\"data\":{\"code\":1,\"class\":\"ok\","
            "\"prov\":{\"workflow\":\"w\",\"wf_seq\":" + std::to_string(++b.wf_seq) + ",\"wf_gen\":1}}}", XI_PACK_NULL);
        go.set_value();
        for (int i = 0; i < 600 && b.core->status_json().find("\"queued\":0") == std::string::npos; ++i)
            std::this_thread::sleep_for(std::chrono::milliseconds(50));
        BundleCore::test_fail = {};
        b.stop();
        const auto s = read(b.text());
        CHECK(s.frames == 20001 && s.lost == 100 && s.why.at("overload") == 1 && s.ends == 1 && !s.complete);
    }
    {   // Half a record on a full disk, then space again: the next one is not glued to it,
        // and the loss stays on record although later frames are fine.
        Bundle b("torn");
        b.result(true);
        b.settle();
        int n = 0;
        BundleCore::test_fail = [&](const char* s) { return std::string(s) == "append" && ++n == 1; };
        b.result(true);
        b.settle();
        CHECK(read(b.text()).torn == 1);
        b.result(true);
        b.settle();
        BundleCore::test_fail = {};
        b.stop();
        const auto s = read(b.text());
        CHECK(!s.torn && s.frames == 2 && s.lost == 1 && s.why.at("write_failed") == 1 && s.ends == 1 && !s.complete);
        CHECK(live() == base);
    }
    {   // The folder cannot be opened at first.
        std::atomic<bool> broken{true};
        BundleCore::test_fail = [&](const char* s) { return std::string(s) == "open" && broken; };
        Bundle b("late");
        b.result(true);
        b.result(true);
        std::this_thread::sleep_for(std::chrono::milliseconds(200));
        broken = false;
        std::this_thread::sleep_for(std::chrono::milliseconds(2200));
        b.result(true);
        b.stop();
        BundleCore::test_fail = {};
        const auto s = read(b.text());
        CHECK(s.frames == 1 && s.lost == 2 && !s.complete);
    }
    {   // Closed while the disk does not answer: bounded, and the cut is recorded once it does.
        Bundle b("stall");
        std::promise<void> go;
        auto wait = go.get_future().share();
        std::atomic<bool> held{false};
        BundleCore::test_fail = [&](const char* s) { if (std::string(s) == "put" && !held.exchange(true)) wait.wait(); return false; };
        for (int i = 0; i < 30; ++i) b.result(true);
        while (!held) std::this_thread::yield();
        const auto ms = b.stop();
        CHECK(ms >= 3500 && ms < 5500);
        CHECK(read(b.text()).ends == 0);
        auto core = b.core;
        go.set_value();
        CHECK(core->wait_stopped() || [&] { std::this_thread::sleep_for(std::chrono::seconds(2)); return core->wait_stopped(); }());
        BundleCore::test_fail = {};
        const auto s = read(b.text());
        CHECK(s.frames == 1 && s.lost == 29 && s.why.at("shutdown") == 1 && s.ends == 1 && !s.complete);
        CHECK(live() == base);
    }
    {   // The host could not deliver everything before the close; one it caught up with.
        Bundle b("cut");
        b.result(true);
        b.core->on_event(R"({"boot_id":"B","kind":"events_lost","data":{"resume_from":2,"lag":5000}})", XI_PACK_NULL);
        b.result(true);
        b.settle();
        CHECK(read(b.text()).why.at("events_lost") == 1);
        b.core->on_event(R"({"boot_id":"B","kind":"events_lost","data":{"resume_from":3,"lag":7,"closing":true}})", XI_PACK_NULL);
        b.stop();
        const auto s = read(b.text());
        CHECK(s.frames == 2 && s.ends == 1 && !s.complete && s.why.at("events_lost") == 2);
    }
    {   // Retention: the folder stays below the limit, the oldest go, and every kept frame
        // has its image, its snapshot, that one's defs and the script.
        BundleOptions o;
        o.max_bytes = 400000;
        Bundle b("retention", o);
        for (int i = 0; i < 80; ++i) {
            if (i == 40) b.gen = 2;
            if (i == 79) b.gen = 3;
            b.result(true, "live", 20000);
            if (i % 20 == 19) { b.settle(); std::this_thread::sleep_for(std::chrono::milliseconds(1100)); }
        }
        b.settle();
        std::this_thread::sleep_for(std::chrono::milliseconds(1500));
        b.stop();
        const auto s = read(b.text());
        CHECK(s.pruned > 40 && s.frames == 80 - s.pruned && s.covered.count(80) && !s.lost && s.complete == 1 && s.begins == 1);
        uint64_t size = 0;
        std::set<std::string> files;
        for (auto& f : fs::recursive_directory_iterator(b.dir))
            if (f.is_regular_file()) { size += f.file_size(); files.insert(f.path().filename().string()); }
        CHECK(size <= o.max_bytes + 60000);
        const auto text = b.text();
        for (auto& c : s.configs) {
            CHECK(files.count(c + ".json"));
            std::ifstream in(b.dir / "configs" / (c + ".json"));
            const std::string cfg{std::istreambuf_iterator<char>(in), {}};
            const auto at = cfg.find("\"def\":\"") + 7;
            CHECK(files.count(cfg.substr(at, 64) + ".json"));
        }
        for (size_t at = 0; (at = text.find("\"frame\":\"", at)) != std::string::npos; ++at) CHECK(files.count(text.substr(at + 9, 64) + ".xex1"));
        int configs = 0;
        for (auto& f : fs::directory_iterator(b.dir / "configs")) { (void)f; ++configs; }
        CHECK(configs <= 2 && fs::exists(b.dir / "scripts" / std::string(64, 'a') / "inspect.cpp"));   // the first one is gone
        CHECK(live() == base);
    }
    {   // The default limit: a tenth of the disk, at most 50 GB. An unknown disk: 50 GB.
        for (auto [size, want] : {std::pair{400ull, 40ull}, {4000ull, 50ull}}) {
            disk_size = size << 30;
            Bundle b("auto");
            b.settle();
            CHECK(has(b, ("\"max_bytes\":" + std::to_string(want << 30) + ",").c_str()));
            b.stop();
        }
        const auto real = std::exchange(BundleCore::space, [](const fs::path&) { return std::optional<fs::space_info>(); });
        Bundle b("auto");
        b.result(true);
        b.settle();
        CHECK(has(b, ("\"max_bytes\":" + std::to_string(50ull << 30) + ",").c_str()) && has(b, "\"frames\":1,") && g_health == XI_HEALTH_OK);
        b.stop();
        BundleCore::space = real;
    }
    {   // The disk runs full and is emptied again: nothing is saved meanwhile, it shows, and
        // the recording says so. Just above the floor is not enough to go on.
        Bundle b("low");
        b.result(true);
        b.settle();
        CHECK(g_health == XI_HEALTH_OK);
        disk_free = (5ull << 30) - 1;
        tick();
        const auto files = [&] { return std::distance(fs::directory_iterator(b.dir / "frames"), fs::directory_iterator()); };
        for (int i = 0; i < 5; ++i) b.result(i % 2);
        b.settle();
        CHECK(g_health == XI_HEALTH_DEGRADED && g_low_disk && files() == 1 && live() <= base + 1);
        CHECK(has(b, "\"low_disk\":5") && has(b, "\"low_disk\":true"));
        disk_free = (5ull << 30) + 1;
        tick();
        b.result(true);
        CHECK(has(b, "\"low_disk\":6"));
        disk_free = 6ull << 30;
        tick();
        CHECK(g_health == XI_HEALTH_OK);
        b.result(true);
        b.stop();
        const auto s = read(b.text());
        CHECK(s.frames == 2 && s.omitted.at("low_disk") == 6 && s.covered.size() == 8 && s.ends == 1 && !s.complete);
        CHECK(live() == base);
        disk_free = 1;
        BundleOptions o;
        o.min_free = 0;
        Bundle off("nofloor", o);
        off.result(true);
        off.stop();
        CHECK(read(off.text()).frames == 1 && read(off.text()).complete == 1);
        Bundle from_start("low_start");
        from_start.settle();
        from_start.result(true);
        from_start.stop();
        CHECK(read(from_start.text()).frames == 0 && read(from_start.text()).omitted.at("low_disk") == 1 && g_health == XI_HEALTH_OK);
        disk_free = 100ull << 30;
    }
    {   // Files it did not write do not count against the limit and stay.
        BundleOptions o;
        o.max_bytes = 200000;
        const fs::path dir = "bwt/foreign";
        const fs::path mine[] = {dir / "photo.bmp", dir / "frames/note.txt", dir / ("frames/" + std::string(64, 'b') + ".png"),
                                 dir / "scripts/mine/a.cpp"};
        for (auto& f : mine) {
            fs::create_directories(f.parent_path());
            std::ofstream(f, std::ios::binary) << std::string(300000, 'm');
        }
        Bundle b("foreign", o, false);
        for (int i = 0; i < 20; ++i) b.result(true, "live", 20000);
        b.settle();
        tick();
        tick();
        b.stop();
        const auto s = read(b.text());
        CHECK(s.pruned > 5 && s.frames >= 6 && s.frames == 20 - s.pruned);   // 20 frames in 200000 bytes: 8 or 9 stay
        for (auto& f : mine) CHECK(fs::file_size(f) == 300000);
        fs::create_directories("bwt/other");
        std::ofstream("bwt/other/records.jsonl", std::ios::binary) << "{}\n";
        Bundle c("other", {}, false);
        c.settle();
        CHECK(has(c, "not a bundle's"));
        c.stop();
        CHECK(read(c.text()).begins == 0 && c.text() == "{}\n");
    }
    {   // Results without a frame: records.jsonl has its own limit.
        BundleCore::max_log = 30000;
        Bundle b("log");
        for (int i = 0; i < 400; ++i) b.core->on_event(
            "{\"seq\":" + std::to_string(++b.seq) + ",\"boot_id\":\"B\",\"ts_ms\":1,\"kind\":\"run_result\",\"data\":{\"code\":1,\"class\":\"ok\","
            "\"prov\":{\"workflow\":\"w\",\"wf_seq\":" + std::to_string(++b.wf_seq) + ",\"wf_gen\":1}}}", XI_PACK_NULL);
        b.settle();
        tick();
        tick();
        b.stop();
        BundleCore::max_log = 512ull << 20;
        const auto s = read(b.text());
        CHECK(b.text().size() <= 30000 && s.pruned > 100 && s.frames == 400 - s.pruned && s.covered.count(400) && s.complete == 1);
    }
    if (!g_failures) { fs::remove_all("bwt"); fs::remove_all("bwt_src"); }
    std::printf(g_failures ? "bundle_writer_test: %d FAILED\n" : "bundle_writer_test: ok\n", g_failures);
    return g_failures ? 1 : 0;
}
