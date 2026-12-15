#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
class Scale : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut& out) override { out.i64("v", in.i64_or("v", 0) * k_); }
    std::string get_def() const override { return "{\"k\":" + std::to_string(k_) + "}"; }
    bool set_def(const std::string& s) override { k_ = xi::Json::parse(s)["k"].as_int(k_); return true; }
private:
    int k_ = 1;
};
XI_PLUGIN_IMPL(Scale)
XI_PLUGIN_PACK_DOOR(Scale)
