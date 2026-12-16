// A PLC stand-in. {"command":"mode","mode":"ok|fault|crash|slow|hang"}
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <chrono>
#include <string>
#include <thread>

class TruthSink : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut& out) override {
        switch (mode_.load()) {
        case 'f': out.fault("link_down", "plc", "the PLC did not take it"); return;
        case 'c': { volatile int* p = nullptr; *p = 1; } return;
        case 's': std::this_thread::sleep_for(std::chrono::milliseconds(450)); break;
        case 'h': for (;;) std::this_thread::sleep_for(std::chrono::seconds(1));
        default: break;
        }
        ++received_;
    }
    std::string exchange(const std::string& c) override {
        const auto j = xi::Json::parse(c);
        if (j["command"].as_string() == "mode") mode_ = j["mode"].as_string().c_str()[0];
        return xi::Json::object().set("received", received_.load()).dump();
    }

private:
    std::atomic<char> mode_{'o'};
    std::atomic<int>  received_{0};
};

XI_PLUGIN_IMPL(TruthSink)
XI_PLUGIN_PACK_DOOR(TruthSink)
