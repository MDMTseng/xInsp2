#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_switch.hpp>
#include <atomic>
#include <chrono>
#include <cstdio>
#include <thread>

class CamProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~CamProbe() override { source_.close(); }
    std::string get_def() const override {
        auto d = xi::Json::object();
        source_.write_def(d);
        return d.set("refuse", refuse_).dump();
    }
    bool set_def(const std::string& j) override {
        auto d = xi::Json::parse(j);
        refuse_ = d["refuse"].as_bool(false);
        if (refuse_) return false;   // "the device is not there"
        source_.read_def(d, host_, name() + "-source", [this](bool) { return frame_(); });
        return true;
    }
    std::string exchange(const std::string& j) override {
        auto d = xi::Json::parse(j);
        const std::string c = d["command"].as_string();
        if (c == "start") source_.start(name() + "-source", [this](bool) { return frame_(); });
        else if (c == "stop") source_.stop();
        else if (c == "mute") mute_ = d["value"].as_bool(true);
        else if (c == "sleep") std::this_thread::sleep_for(std::chrono::milliseconds(d["ms"].as_int()));
        return xi::Json::object().set("streaming", source_.on()).set("frames", (int)n_.load()).dump();
    }
    void process(xi::PackIn& in, xi::PackOut&) override {
        if (in.has("hang")) {   // for good, and with the lock that every log line of the backend needs
#ifdef _WIN32
            _lock_file(stderr);
#else
            flockfile(stderr);
#endif
            for (;;) std::this_thread::sleep_for(std::chrono::seconds(1));
        }
        *(volatile int*)nullptr = 1;
    }

private:
    std::chrono::microseconds frame_() {
        if (!mute_) { auto p = new_pack(); p.i64("seq", n_++); p.str("$tag", "A"); emit(std::move(p)); }
        return std::chrono::milliseconds(50);
    }
    bool refuse_ = false;
    std::atomic<bool> mute_{false};
    std::atomic<int64_t> n_{0};
    xi::SourceSwitch source_;
};
XI_PLUGIN_IMPL(CamProbe)
XI_PLUGIN_PACK_DOOR(CamProbe)
