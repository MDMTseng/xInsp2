// A tunable op; exchange {"command":"crash"} is an access violation.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <string>

class Tunable : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { thr_ = xi::Json::parse(j)["thr"].as_int(thr_); return true; }
    std::string get_def() const override { return xi::Json::object().set("thr", thr_).dump(); }
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("thr", thr_); }
    std::string exchange(const std::string& c) override {
        const auto cmd = xi::Json::parse(c)["command"].as_string();
        if (cmd == "crash") { volatile int* p = nullptr; *p = 1; }
        return exchange_unknown_command(cmd);
    }

private:
    int thr_ = 0;
};

XI_PLUGIN_IMPL(Tunable)
XI_PLUGIN_PACK_DOOR(Tunable)
