// TEST ONLY: the smallest provider of xi.license.check (docs/contracts/license-check.md).
// The answer is a file in the instance folder: {"ok": true, "detail": "..", "check_again_s": 1}.
// "delay_ms": it takes that long to say it. No such file: yes, and no timed check. {"fault": true}: no answer.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <chrono>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <thread>

class LicenseFile : public xi::Plugin {
public:
    LicenseFile(const xi_host_api* host, const std::string& name) : xi::Plugin(host, name) {
        if (host && host->get_interface)
            if (auto* p = static_cast<const xi_cap_provider_v1*>(host->get_interface("xi.cap.provider", 1)))
                p->register_capability("xi.license.check", &check_, this);
    }
    std::string exchange(const std::string&) override { return xi::Json::object().set("asked", asked_.load()).dump(); }

private:
    static xi_pack_handle check_(void* self, xi_pack_handle) {
        auto* me = static_cast<LicenseFile*>(self);
        ++me->asked_;
        std::ifstream f(std::filesystem::path(me->folder_path()) / "answer.json", std::ios::binary);
        const auto j = xi::Json::parse(f ? std::string(std::istreambuf_iterator<char>(f), {}) : std::string("{\"ok\":true}"));
        f.close();
        std::this_thread::sleep_for(std::chrono::milliseconds(j["delay_ms"].as_int(0)));
        const std::string detail = j["detail"].as_string();
        const auto* pk = me->pack_iface();
        xi_pack_builder b = pk->builder_new();
        if (j["fault"].as_bool(false)) pk->builder_add_str(b, "$fault", "the dongle does not answer", 26);
        else {
            pk->builder_add_bool(b, "ok", j["ok"].as_bool(false));
            pk->builder_add_str(b, "detail", detail.data(), (int32_t)detail.size());
            pk->builder_add_i64(b, "check_again_s", j["check_again_s"].as_int(0));
        }
        return pk->builder_seal(b);
    }
    std::atomic<int> asked_{0};
};
XI_PLUGIN_IMPL(LicenseFile)
