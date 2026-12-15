// Ordered sink (a PLC stand-in): counts deliveries and out-of-order ones.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <string>

class OrderSink : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut&) override {
        const int id = (int)in.i64("id").value_or(0);
        ++received_;
        if (id <= last_) ++disorder_;
        last_ = id;
    }
    std::string exchange(const std::string& c) override {
        const auto cmd = xi::Json::parse(c)["command"].as_string();
        if (cmd != "get_status") return exchange_unknown_command(cmd);
        return xi::Json::object().set("received", received_).set("disorder", disorder_).dump();
    }

private:
    int received_ = 0, disorder_ = 0, last_ = 0;   // non-reentrant: the host serializes us
};

XI_PLUGIN_IMPL(OrderSink)
XI_PLUGIN_PACK_DOOR(OrderSink)
