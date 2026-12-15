#pragma once
// xi_asset.hpp — plugin-side helpers over xi.asset@1 (project assets: models, templates,
// calibration files). The contract is in xi_abi.h; docs/reference/assets.md has the rules.
//
//   class Matcher : public xi::Plugin {
//       xi::AssetClient assets_;
//       bool set_def(const std::string& j) override {
//           assets_.bind(host());                        // inside any entry point, not the constructor
//           auto ref = xi::AssetRef::from(xi::Json::parse(j)["template"]);
//           if (!ref) return true;                       // none configured
//           xi::Asset file = assets_.open(*ref);         // pinned while `file` lives
//           if (!file) return false;
//           ... load file.path() ...; keep *ref for get_def()
//       }
//   };
//
// get_def() must give the reference back as it came (AssetRef::json), never the bytes.
// Loading can take long: a plugin with XI_PLUGIN_STAGED does it in prepare() and only swaps
// a pointer in commit().

#include <xi/xi_abi.hpp>
#include <xi/xi_control.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <filesystem>
#include <memory>
#include <optional>
#include <string>
#include <string_view>
#include <utility>

namespace xi {

// {"$asset":"<name>","sha256":"<64 hex>"} in a def. The name says which asset is meant, the
// hash which bytes: two references with one hash are the same content.
struct AssetRef {
    std::string name, sha256;
    static std::optional<AssetRef> from(const Json& j) {
        AssetRef r{j["$asset"].as_string(), j["sha256"].as_string()};
        return r.name.empty() || r.sha256.empty() ? std::nullopt : std::optional(std::move(r));
    }
    Json json() const { return std::move(Json::object().set("$asset", name).set("sha256", sha256)); }
    bool operator==(const AssetRef&) const = default;
};

// An open asset: its file exists and does not change while this object lives.
class Asset {
public:
    Asset() = default;
    Asset(Asset&& o) noexcept : iface_(std::exchange(o.iface_, nullptr)), handle_(std::exchange(o.handle_, 0)), path_(std::move(o.path_)) {}
    Asset& operator=(Asset&& o) noexcept {
        if (this != &o) {
            reset();
            iface_ = std::exchange(o.iface_, nullptr);
            handle_ = std::exchange(o.handle_, 0);
            path_ = std::move(o.path_);
        }
        return *this;
    }
    ~Asset() { reset(); }
    void reset() {
        if (iface_ && handle_) iface_->close(handle_);
        iface_ = nullptr;
        handle_ = 0;
        path_.clear();
    }
    explicit operator bool() const { return handle_ != 0; }
    // Read-only; the file is named after its hash, so a loader that goes by the extension
    // must be told the format.
    const std::filesystem::path& path() const { return path_; }

private:
    friend class AssetClient;
    Asset(const xi_asset_v1* i, uint64_t h) : iface_(i), handle_(h) {
        std::string buf(512, '\0');
        int32_t n = i->path(h, buf.data(), (int32_t)buf.size());
        if (n < 0) { buf.resize((size_t)-n); n = i->path(h, buf.data(), (int32_t)buf.size()); }
        if (n <= 0) { reset(); return; }
        path_ = std::filesystem::path(std::u8string(buf.begin(), buf.begin() + n));
    }
    const xi_asset_v1*    iface_ = nullptr;
    uint64_t              handle_ = 0;
    std::filesystem::path path_;
};

class AssetClient {
public:
    using Done = ControlClient::Done;
    AssetClient() = default;
    AssetClient(const AssetClient&) = delete;
    AssetClient& operator=(const AssetClient&) = delete;

    // Call inside a plugin entry point. False: an older host, or called from the
    // constructor. Cheap; call it again in every set_def/prepare/exchange.
    bool bind(const xi_host_api* host) {
        if (!iface_.load() && host && host->get_interface)
            iface_.store(static_cast<const xi_asset_v1*>(host->get_interface("xi.asset", 1)));
        if (auto* i = iface_.load())
            if (uint64_t t = i->self()) token_.store(t);
        return bound();
    }
    bool bound() const { return iface_.load() && token_.load(); }

    // Empty on failure. The host has checked the references of a def before set_def() or
    // prepare() gets it, so there this fails only when the store itself is in trouble.
    Asset open(const AssetRef& r, std::string* err = nullptr) {
        uint64_t h = 0;
        const int32_t rc = bound() ? iface_.load()->open(token_.load(), r.name.c_str(), r.sha256.c_str(), &h) : XI_ASSET_ESTALE;
        if (rc == 0) return Asset(iface_.load(), h);
        if (err) *err = "asset '" + r.name + "': " + text(rc);
        return {};
    }

    // Write a new version of `name`. The bytes are stored and pinned when it returns, and
    // `out` names them, so the next get_def() may say it. The project's file and history
    // follow on the control thread; `done` (any answer, or none when the instance goes
    // first) runs on the instance's delivery thread, as of ControlClient::submit.
    // Not inside process().
    Asset put(const std::string& name, const std::string& media_type, std::string_view bytes, AssetRef* out,
              Done done = {}, std::string* err = nullptr) {
        return put_(name, media_type, bytes.data(), (int64_t)bytes.size(), nullptr, out, std::move(done), err);
    }
    Asset put_file(const std::string& name, const std::string& media_type, const std::filesystem::path& file, AssetRef* out,
                   Done done = {}, std::string* err = nullptr) {
        const auto u = file.u8string();
        return put_(name, media_type, nullptr, 0, std::string(u.begin(), u.end()).c_str(), out, std::move(done), err);
    }

    static const char* text(int32_t rc) {
        switch (rc) {
        case 0: return "ok";
        case XI_ASSET_EINVAL: return "bad name or hash";
        case XI_ASSET_ESTALE: return "not bound (call bind() inside an entry point)";
        case XI_ASSET_ENOENT: return "its content is not available";
        case XI_ASSET_EIO: return "cannot be read or stored";
        case XI_ASSET_EBUSY: return "the host is busy";
        case XI_ASSET_EHOST: return "this host cannot write assets";
        default: return "failed";
        }
    }

private:
    Asset put_(const std::string& name, const std::string& media, const char* data, int64_t n, const char* file,
               AssetRef* out, Done done, std::string* err) {
        char sha[65] = {};
        uint64_t h = 0;
        int32_t rc = XI_ASSET_ESTALE;
        if (bound()) {
            auto* key = done ? pending_->add(std::move(done)) : nullptr;
            rc = iface_.load()->put(token_.load(), name.c_str(), media.c_str(), data, n, file, sha, &h, key ? &Pending::done : nullptr, key);
            if (rc && key) pending_->take(key);
        }
        if (rc) {
            if (err) *err = "asset '" + name + "': " + text(rc);
            return {};
        }
        if (out) *out = {name, sha};
        return Asset(iface_.load(), h);
    }
    // Callbacks nobody answered yet: freed with the plugin, the host calls none after that.
    struct Pending {
        struct Node { Pending* self; Done fn; };
        std::mutex mu;
        std::map<Node*, std::unique_ptr<Node>> all;
        Node* add(Done d) {
            auto n = std::make_unique<Node>(Node{this, std::move(d)});
            Node* key = n.get();
            std::lock_guard<std::mutex> g(mu);
            all[key] = std::move(n);
            return key;
        }
        std::unique_ptr<Node> take(Node* key) {
            std::lock_guard<std::mutex> g(mu);
            auto it = all.find(key);
            if (it == all.end()) return nullptr;
            auto n = std::move(it->second);
            all.erase(it);
            return n;
        }
        static void done(void* ctx, int32_t ok, const char* rsp, int32_t len) {
            auto* key = static_cast<Node*>(ctx);
            if (auto n = key->self->take(key)) n->fn(ControlReply{ok, std::string(rsp, (size_t)len)});
        }
    };
    std::atomic<const xi_asset_v1*> iface_{nullptr};
    std::atomic<uint64_t>           token_{0};
    std::unique_ptr<Pending>        pending_ = std::make_unique<Pending>();
};

} // namespace xi
