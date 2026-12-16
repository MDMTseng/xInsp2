// An operator that fails in the way its def names.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <string>

class TruthOp : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut& out) override {
        if (mode_ == "crash") { volatile int* p = nullptr; *p = 1; }
        if (mode_ == "quiet") return;                 // ran fine, nothing to say
        out.i64("count", 1);
    }
    xi_pack_handle door(xi_pack_handle in) { return mode_ == "null" ? XI_PACK_NULL : pack_door_abi(in); }
    bool set_def(const std::string& d) override { mode_ = xi::Json::parse(d)["mode"].as_string(); return true; }
    std::string get_def() const override { return xi::Json::object().set("mode", mode_).dump(); }

private:
    std::string mode_ = "ok";
};

XI_PLUGIN_IMPL(TruthOp)

// XI_PLUGIN_PACK_DOOR, plus the hard failure a C plugin can return.
extern "C" xi_pack_handle truth_door(void* inst, xi_pack_handle in) {
    try { return static_cast<TruthOp*>(inst)->door(in); }
    XI_PLUGIN_CATCH_("pack-door process()")
    return XI_PACK_NULL;
}
extern "C" XI_EXPORT const void* xi_plugin_get_interface(const char* id, uint32_t version) {
    static const xi_pack_proc_v1 iface = { &truth_door };
    return id && version == 1u && std::strcmp(id, "xi.pack") == 0 ? &iface : nullptr;
}
