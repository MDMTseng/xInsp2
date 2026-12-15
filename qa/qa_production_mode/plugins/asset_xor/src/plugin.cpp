// TEST ONLY: the smallest provider of xi.asset.decode (docs/contracts/asset-decode.md).
// XOR with one byte is an encoding, not encryption.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <filesystem>
#include <fstream>
#include <string>
#include <vector>

class AssetXor : public xi::Plugin {
public:
    AssetXor(const xi_host_api* host, const std::string& name) : xi::Plugin(host, name) {
        if (host && host->get_interface)
            if (auto* p = static_cast<const xi_cap_provider_v1*>(host->get_interface("xi.cap.provider", 1)))
                p->register_capability("xi.asset.decode", &decode_, this);
    }
    std::string exchange(const std::string&) override { return xi::Json::object().set("decoded", decoded_.load()).dump(); }

private:
    static std::string str_(const xi_pack_v1* pk, xi_pack_handle f, const char* key) {
        const char* s = nullptr;
        int32_t n = 0;
        return pk->get_str(f, key, &s, &n) ? std::string(s, (size_t)n) : std::string();
    }
    // In: src, dst (files), sha256 (of what must come out), encoding. Out: ok, or $fault.
    static xi_pack_handle decode_(void* self, xi_pack_handle in) {
        auto* me = static_cast<AssetXor*>(self);
        const auto* pk = me->pack_iface();
        const auto path = [&](const char* k) { const auto s = str_(pk, in, k); return std::filesystem::path(std::u8string(s.begin(), s.end())); };
        std::string why;
        if (str_(pk, in, "encoding") != "test-xor-5a") why = "unknown encoding";
        else {
            std::ifstream src(path("src"), std::ios::binary);
            std::ofstream dst(path("dst"), std::ios::binary);
            std::vector<char> buf(1u << 20);
            while (src && dst) {
                src.read(buf.data(), (std::streamsize)buf.size());
                const auto n = src.gcount();
                for (std::streamsize i = 0; i < n; ++i) buf[(size_t)i] = (char)(buf[(size_t)i] ^ 0x5a);
                dst.write(buf.data(), n);
            }
            dst.close();
            if (!src.eof() || !dst) why = "cannot read or write the file";
        }
        xi_pack_builder b = pk->builder_new();
        if (why.empty()) { ++me->decoded_; pk->builder_add_bool(b, "ok", 1); }
        else pk->builder_add_str(b, "$fault", why.data(), (int32_t)why.size());
        return pk->builder_seal(b);
    }
    std::atomic<int> decoded_{0};
};
XI_PLUGIN_IMPL(AssetXor)
