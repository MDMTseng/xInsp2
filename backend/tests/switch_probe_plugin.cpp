// switch_probe_plugin.cpp — an output plugin (xi::OutputSwitch) for test_switch_rebuild.cpp.
// get_def() can be held at a latch, and made to crash.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_switch.hpp>

#include <atomic>
#include <chrono>
#include <thread>

static std::atomic<int> g_hold{0}, g_waiting{0};   // hold: get_def() number `hold` waits while it is set
#ifdef _WIN32
#  define PROBE_API extern "C" __declspec(dllexport)
#else
#  define PROBE_API extern "C" __attribute__((visibility("default")))
#endif
PROBE_API std::atomic<int>* probe_hold() { return &g_hold; }
PROBE_API std::atomic<int>* probe_waiting() { return &g_waiting; }

class SwitchProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    std::string get_def() const override {
        if (crash_) { volatile int* p = nullptr; *p = 1; }
        auto d = xi::Json::object().set("n", n_);
        out_.write_def(d);
        if (g_hold > 0 && --g_hold == 0) {
            g_waiting = 1;
            while (g_waiting) std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        return d.dump();
    }
    bool set_def(const std::string& j) override {
        if (reject_ > 0) { --reject_; return false; }
        const auto d = xi::Json::parse(j);
        n_ = d["n"].as_int(n_);
        out_.read_def(d);
        return true;
    }
    std::string exchange(const std::string& j) override {
        const auto c = xi::Json::parse(j);
        out_.command(c["command"].as_string());
        n_ = c["n"].as_int(n_);
        reject_ = c["reject"].as_int(reject_);   // the next N defs
        crash_ = c["crash_get_def"].as_bool(crash_);
        auto s = xi::Json::object().set("n", n_);
        return out_.write_status(s).dump();
    }

private:
    int n_ = 0, reject_ = 0;
    bool crash_ = false;
    xi::OutputSwitch<int> out_;
};
XI_PLUGIN_IMPL(SwitchProbe)
