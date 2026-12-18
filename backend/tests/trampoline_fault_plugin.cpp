// trampoline_fault_plugin.cpp — a plugin written the normal way (XI_PLUGIN_IMPL and
// friends) that faults on request in any entry point. Built twice, /EHa and /EHsc:
// the host must see the same failure from both (test_fault_policy.cpp).
// Arm with exchange {"arm":"<entry>:<crash|throw|odd|overflow>"}; one shot.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <stdexcept>
#include <string>

static volatile int g_sink = 0;
static void overflow(volatile int depth) {
    volatile char frame[16 * 1024];
    frame[0] = (char)depth;
    if (depth < 1000000) overflow(depth + 1);
    g_sink += frame[0];
}

class TrampolineFault : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        fire("set_def");
        v_ = xi::Json::parse(j)["v"].as_int(v_);
        return v_ >= 0;                       // a plain refusal, no fault
    }
    std::string get_def() const override {
        const_cast<TrampolineFault*>(this)->fire("get_def");
        return xi::Json::object().set("v", v_).dump();
    }
    void process(xi::PackIn&, xi::PackOut& out) override { fire("process"); out.i64("v", v_); }
    std::string exchange(const std::string& c) override {
        fire("exchange");
        const auto j = xi::Json::parse(c);
        arm_ = j["arm"].as_string("");
        return j["empty"].as_bool(false) ? "" : "{}";
    }
    bool prepare(const std::string& d, const std::string&) override {
        fire("prepare");
        next_ = xi::Json::parse(d)["v"].as_int(0);
        return true;
    }
    bool commit() override { fire("commit"); v_ = next_; return true; }
    bool drop_staged() override { return true; }

private:
    void fire(const std::string& where) {
        if (arm_.rfind(where + ":", 0) != 0) return;
        const std::string how = arm_.substr(where.size() + 1);
        arm_.clear();
        if (how == "crash") { volatile int* p = nullptr; *p = 1; }
        if (how == "overflow") overflow(0);
        if (how == "odd") throw 7;
        throw std::runtime_error("deliberate " + where);
    }
    int v_ = 1, next_ = 0;
    std::string arm_;
};

XI_PLUGIN_IMPL(TrampolineFault)
XI_PLUGIN_STAGED(TrampolineFault)
XI_PLUGIN_PACK_DOOR(TrampolineFault)
