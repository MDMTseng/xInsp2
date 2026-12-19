// switch_probe_plugin.cpp — an output plugin (xi::OutputSwitch) for test_switch_rebuild.cpp.
// get_def() and process() can be held at a latch, get_def() and made to crash. "t" may be an asset reference: the
// status has the text of that file as "asset". n = 13 is refused. With PROBE_STAGED it stages
// n and t (XI_PLUGIN_STAGED). exchange can make it misbehave: "drop_commits": the next commits
// fail (they return false; "keep_on_fail" leaves the staged def in place then, "refuse_drop":
// the next drops fail); "commits" in the status counts commit() calls; "teach": the next def it takes comes with this "t" instead, as if
// it had taught itself an asset; "t": the same, now. "call" in a def: the capability that set_def()
// calls.
#include <xi/xi_abi.hpp>
#include <xi/xi_asset.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_switch.hpp>

#include <atomic>
#include <chrono>
#include <fstream>
#include <iterator>
#include <mutex>
#include <optional>
#include <thread>
#include <utility>

static std::atomic<int> g_hold{0}, g_waiting{0};   // hold: get_def() or process() number `hold` waits while it is set
#ifdef _WIN32
#  define PROBE_API extern "C" __declspec(dllexport)
#else
#  define PROBE_API extern "C" __attribute__((visibility("default")))
#endif
PROBE_API std::atomic<int>* probe_hold() { return &g_hold; }
static std::atomic<int> g_big_calls{0};   // exchange({"big":N}) runs (ABI v13: once per call)
PROBE_API std::atomic<int>* probe_big_calls() { return &g_big_calls; }
PROBE_API std::atomic<int>* probe_waiting() { return &g_waiting; }

class SwitchProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    std::string get_def() const override {
        if (crash_) { volatile int* p = nullptr; *p = 1; }
        auto d = xi::Json::object().set("n", conf_.n).set("t", xi::Json::parse(conf_.t));
        out_.write_def(d);
        if (!call_.empty()) d.set("call", call_);
        latch_();
        return d.dump();
    }
    void process(xi::PackIn&, xi::PackOut&) override { latch_(); }
    bool set_def(const std::string& j) override {
        if (const int t = std::exchange(set_throw_, 0)) { if (t == 1) throw std::runtime_error("set_def threw"); throw 42; }
        if (reject_ > 0) { --reject_; return false; }
        const auto d = xi::Json::parse(j);
        Conf c = conf_;
        if (!read_(d, c)) return false;
        conf_ = c;
        taught_();
        if (d["call"].is_string() && !(call_ = d["call"].as_string()).empty()) {
            const auto* cap = static_cast<const xi_cap_v1*>(host()->get_interface("xi.cap", 1));
            const auto* pk = pack_iface();
            const xi_pack_handle in = pk->builder_seal(pk->builder_new());
            xi_pack_handle out = XI_PACK_NULL;
            (void)cap->call(call_.c_str(), in, &out);
            pk->release(in);
            if (out != XI_PACK_NULL) pk->release(out);
        }
        out_.read_def(d);
        return true;
    }
#ifdef PROBE_STAGED
    bool prepare(const std::string& j, const std::string&) override {
        if (slow_prepare_ms_ > 0) std::this_thread::sleep_for(std::chrono::milliseconds(slow_prepare_ms_));
        Conf c = conf_;
        if (!read_(xi::Json::parse(j), c)) return false;
        std::lock_guard<std::mutex> g(mu_);
        staged_ = c;
        staged_def_ = j;
        if (overwrite_fail_ > 0) { --overwrite_fail_; return false; }   // slot overwritten, then fails
        return true;
    }
    bool commit() override {   // v13: a dropped commit says so
        std::lock_guard<std::mutex> g(mu_);
        ++commits_;
        if (drop_commits_ > 0) { --drop_commits_; if (!keep_on_fail_) staged_.reset(); return false; }
        if (staged_) { conf_ = *staged_; taught_(); out_.read_def(xi::Json::parse(staged_def_)); }
        staged_.reset();
        return true;
    }
    bool drop_staged() override {
        std::lock_guard<std::mutex> g(mu_);
        if (refuse_drop_ > 0) { --refuse_drop_; return false; }
        staged_.reset();
        return true;
    }
#endif
    std::string exchange(const std::string& j) override {
        const auto c = xi::Json::parse(j);
        if (c["big"].valid()) {   // a reply larger than the host's first buffer
            ++g_big_calls;
            return "{\"pad\":\"" + std::string((size_t)c["big"].as_int(0), 'x') + "\"}";
        }
        out_.command(c["command"].as_string());
        if (c["crash"].as_bool()) { volatile int* p = nullptr; *p = 1; }
        conf_.n = c["n"].as_int(conf_.n);
        reject_ = c["reject"].as_int(reject_);   // the next N defs
        drop_commits_ = c["drop_commits"].as_int(drop_commits_);
        keep_on_fail_ = c["keep_on_fail"].as_bool(keep_on_fail_);
        refuse_drop_ = c["refuse_drop"].as_int(refuse_drop_);
        overwrite_fail_ = c["overwrite_fail"].as_int(overwrite_fail_);   // the next N prepares
        slow_prepare_ms_ = c["slow_prepare_ms"].as_int(slow_prepare_ms_);   // every prepare sleeps this long
        set_throw_ = c["set_throw"].as_int(set_throw_);   // next set_def throws: 1 std, 2 not std
        if (c["teach"].valid()) teach_ = c["teach"].dump();
        if (c["t"].valid()) conf_.t = c["t"].dump();
        crash_ = c["crash_get_def"].as_bool(crash_);
        auto s = xi::Json::object().set("n", conf_.n).set("asset", conf_.asset).set("commits", commits_);
        return out_.write_status(s).dump();
    }

private:
    static void latch_() {
        if (g_hold > 0 && --g_hold == 0) {
            g_waiting = 1;
            while (g_waiting) std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
    }
    struct Conf { int n = 0; std::string t = "\"\"", asset; };
    void taught_() { if (!teach_.empty()) conf_.t = std::exchange(teach_, {}); }
    // A part of a def: what it does not have stays as it is in `c`.
    bool read_(const xi::Json& d, Conf& c) {
        if (d["t"].valid()) {
            c.asset.clear();
            if (const auto ref = xi::AssetRef::from(d["t"])) {
                assets_.bind(host());
                const auto a = assets_.open(*ref);
                if (!a) return false;
                std::ifstream in(a.path(), std::ios::binary);
                c.asset.assign(std::istreambuf_iterator<char>(in), {});
            }
            c.t = d["t"].dump();
        }
        c.n = xi::def_value(d["n"], c.n, 0);
        return c.n != 13;
    }
    xi::AssetClient assets_;
    Conf conf_;
    std::mutex mu_;
    std::optional<Conf> staged_;
    std::string staged_def_;
    std::string teach_, call_;
    int reject_ = 0, drop_commits_ = 0, refuse_drop_ = 0, commits_ = 0, overwrite_fail_ = 0, slow_prepare_ms_ = 0, set_throw_ = 0;
    bool keep_on_fail_ = false;
    bool crash_ = false;
    xi::OutputSwitch<int> out_;
};
XI_PLUGIN_IMPL(SwitchProbe)
XI_PLUGIN_PACK_DOOR(SwitchProbe)
#ifdef PROBE_STAGED
XI_PLUGIN_STAGED(SwitchProbe)
#endif
