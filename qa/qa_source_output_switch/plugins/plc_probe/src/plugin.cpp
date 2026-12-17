// A PLC stand-in behind xi::OutputSwitch. The "device" takes send_ms per command and can
// be unplugged.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_switch.hpp>
#include <chrono>
#include <thread>
#include <vector>

class PlcProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    std::string get_def() const override {
        auto d = xi::Json::object().set("send_ms", send_ms_);
        out_.write_def(d);
        if (def_ms_ > 0) std::this_thread::sleep_for(std::chrono::milliseconds(def_ms_));
        return d.dump();
    }
    bool set_def(const std::string& j) override {
        auto p = xi::Json::parse(j);
        if (!p.valid()) return false;
        send_ms_ = p["send_ms"].as_int(send_ms_);
        out_.read_def(p);
        return true;
    }
    std::string exchange(const std::string& j) override {
        auto p = xi::Json::parse(j);
        const std::string c = p["command"].as_string();
        if (c == "arm_crash") crash_ = true;
        else if (c == "slow_get_def") def_ms_ = p["ms"].as_int();
        else if (c == "device") { device_ = p["up"].as_bool(); if (device_) out_.set_connected(true); }
        else if (!out_.command(c) && c != "get_status") return exchange_unknown_command(c);
        out_.flush(send_);
        auto s = xi::Json::object();
        out_.write_status(s);
        auto last = xi::Json::array();
        for (auto v : last_) last.push(v);
        return s.set("last", last).dump();
    }
    void process(xi::PackIn& in, xi::PackOut& out) override {
        if (crash_) { crash_ = false; volatile int* p = nullptr; *p = 1; }
        if (!out_.push(in.i64("$seq").value_or(-1), send_)) out.fault("not_delivered", "plc");
    }

private:   // not reentrant: the host serializes process / exchange / set_def
    int send_ms_ = 0, def_ms_ = 0;
    bool device_ = true, crash_ = false;
    std::vector<int64_t> last_;   // the last commands the device got
    std::function<bool(const int64_t&)> send_ = [this](const int64_t& seq) {
        if (!device_) return false;
        if (send_ms_ > 0) std::this_thread::sleep_for(std::chrono::milliseconds(send_ms_));
        last_.push_back(seq);
        if (last_.size() > 8) last_.erase(last_.begin());
        return true;
    };
    xi::OutputSwitch<int64_t> out_;
};
XI_PLUGIN_IMPL(PlcProbe)
XI_PLUGIN_PACK_DOOR(PlcProbe)
