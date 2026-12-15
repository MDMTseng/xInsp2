#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <fstream>
class LineGw : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    std::string get_def() const override { return "{\"line\":" + xi::json_escape(line_) + "}"; }
    bool set_def(const std::string& s) override {
        line_ = xi::Json::parse(s)["line"].as_string();
        if (!line_.empty()) std::ofstream(line_, std::ios::app) << "connected\n";
        return true;
    }
private:
    std::string line_;
};
XI_PLUGIN_IMPL(LineGw)
