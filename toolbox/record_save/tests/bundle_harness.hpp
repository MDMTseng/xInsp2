#pragma once
// bundle_harness.hpp: BundleCore over the real pack registry, for the tests of the save
// bundle. The host's control plane is a stub that answers what the writer asks.

#include <xi/xi_image_pool.hpp>
#include <xi/xi_pack_abi.hpp>

#include "../bundle_writer.hpp"

#include <future>

static int g_failures = 0;
#define CHECK(cond) \
    do { if (!(cond)) { std::fprintf(stderr, "FAIL line %d: %s\n", __LINE__, #cond); ++g_failures; } } while (0)

inline const xi_pack_v1* fi;

// The "assets" rows of get_config_gen: "" = the defs name none.
static std::string& host_assets() { static std::string s; return s; }

// The host's control plane: one thread answers in order, never inside submit(). A closing
// instance gets ESTALE and no more answers. Its history is bwt_machine/history.
struct Host {
    struct Cmd { std::string text; xi_control_done_fn done; void* ctx; };
    std::mutex mu;
    std::condition_variable cv;
    std::deque<Cmd> queue;
    bool closing = false, busy = false, hold = false;
    std::string pruned;      // the error of get_config_gen, "" = it knows the generation
    std::thread th{[this] { run(); }};

    static std::string data(const std::string& c) {
        if (c.find("get_config_gen") != std::string::npos) {
            const auto gen = std::stoi(c.substr(c.find("\"gen\":") + 6));
            return "{\"script\":{\"source_hash\":\"" + std::string(64, 'a') + "\",\"main\":\"inspect.cpp\",\"archive\":\"bwt_src\"},"
                   "\"targets\":[{\"name\":\"det\",\"plugin\":\"p\",\"dll_sha256\":\"d1\",\"def\":{\"t\":" + std::to_string(gen) + "}}]" +
                   (host_assets().empty() ? "" : ",\"assets\":[" + host_assets() + "]") + "}";
        }
        if (c.find("list_workflows") != std::string::npos)
            return "{\"script_generation\":1,\"workflows\":[{\"name\":\"w\",\"used\":[\"det\"],\"used_complete\":true}]}";
        if (c.find("list_plugins") != std::string::npos) return "[]";
        if (c.find("machine_info") != std::string::npos) return "{\"machine_dir\":\"bwt_machine\"}";
        if (c.find("\"history\"") != std::string::npos) return "{\"project\":\"proj\"}";
        return "{}";
    }
    void run() {
        std::unique_lock<std::mutex> g(mu);
        for (;;) {
            cv.wait(g, [&] { return !queue.empty() && !hold; });
            const Cmd c = std::move(queue.front());
            queue.pop_front();
            if (!c.done) return;
            busy = true;
            const bool no = !pruned.empty() && c.text.find("get_config_gen") != std::string::npos;
            const std::string rsp = no ? "{\"ok\":false,\"error\":\"" + pruned + "\"}" : "{\"ok\":true,\"data\":" + data(c.text) + "}";
            g.unlock();
            c.done(c.ctx, no ? 0 : 1, rsp.c_str(), (int32_t)rsp.size());
            g.lock();
            busy = false;
            cv.notify_all();
        }
    }
    void settle() {
        std::unique_lock<std::mutex> g(mu);
        cv.wait(g, [&] { return queue.empty() && !busy; });
    }
    void close() {
        std::unique_lock<std::mutex> g(mu);
        closing = true;
        queue.clear();
        cv.wait(g, [&] { return !busy; });
    }
};
static Host& host() { static Host& h = *new Host; return h; }
static int32_t submit_(uint64_t, const char* cmd, xi_control_done_fn done, void* ctx) {
    std::lock_guard<std::mutex> g(host().mu);
    if (host().closing) return XI_CTRL_ESTALE;
    host().queue.push_back({cmd, done, ctx});
    host().cv.notify_all();
    return 0;
}
static const xi_control_v1 g_control = {[]() -> uint64_t { return 1; }, &submit_, nullptr};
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

static bool g_compress = false;   // else the frames stay raw

struct Bundle {
    fs::path dir;
    std::shared_ptr<BundleCore> core = std::make_shared<BundleCore>();
    std::thread th;
    xi_host_api api{};
    BundleOptions opt;
    uint64_t seq = 0, wf_seq = 0;
    int gen = 1;

    explicit Bundle(const char* name, BundleOptions o = {}, bool fresh = true) : dir(fs::path("bwt") / name), opt(o) {
        if (fresh) fs::remove_all(dir);
        api.get_interface = &iface_;
        { std::lock_guard<std::mutex> g(host().mu); host().closing = false; }
        opt.dir = dir.generic_string();
        if (!g_compress) opt.keep_ok = opt.keep_ng = Keep::kOff;
        if (!o.max_frames || o.max_frames == 64) opt.max_frames = 100000;
        core->configure(&api, fi, xi::pack_v4_iface(), opt);
        th = std::thread([c = core] { c->run(); });
    }
    void result(bool ok, const char* origin = "live", size_t bytes = 1000) {
        xi_pack_builder b = fi->builder_new();
        std::string px(bytes, 'x');
        const auto n = std::to_string(wf_seq + 1);
        px.replace(0, n.size(), n);
        fi->builder_add_str(b, "px", px.data(), (int32_t)px.size());
        const xi_pack_handle p = fi->builder_seal(b);
        result(ok, p, origin);
        fi->release(p);
    }
    void result(bool ok, xi_pack_handle p, const char* origin = "live") {
        ++seq;
        const auto n = std::to_string(++wf_seq);
        core->on_event("{\"seq\":" + std::to_string(seq) + ",\"boot_id\":\"B\",\"ts_ms\":" + std::to_string(1000 + seq) +
                       ",\"kind\":\"run_result\",\"data\":{\"code\":1,\"class\":\"" + (ok ? "ok" : "ng") + "\",\"$origin\":\"" + origin +
                       "\",\"prov\":{\"workflow\":\"w\",\"wf_seq\":" + n + ",\"wf_gen\":" + std::to_string(gen) + "}}}", p);
    }
    // Returns how long it took, in ms.
    long long stop(bool answered = true) {
        if (answered) host().settle();
        host().close();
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
    int resolved = 0, given_up = 0;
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
        } else if (type == "resolved") ++(str("config").empty() ? s.given_up : s.resolved);
        else if (type == "lost") { s.lost += num("events"); ++s.why[str("reason")]; }
        else if (type == "begin") ++s.begins;
        else if (type == "end") { ++s.ends; if (yyjson_is_true(yyjson_obj_get(r, "complete"))) ++s.complete; }
        else if (type == "pruned") s.pruned = (int)num("records");
        yyjson_doc_free(d);
    }
    return s;
}
