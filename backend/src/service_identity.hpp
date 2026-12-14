#pragma once
// service_identity.hpp — Machine directory resolution, WS principals and role policy.

#include <xi/xi_cli_args.hpp>
#include <xi/xi_ws_server.hpp>
#include <yyjson.h>
#include <filesystem>
#include <fstream>
#include <functional>
#include <map>
#include <set>
#include <stdexcept>

namespace xi::identity {
namespace fs = std::filesystem;

struct MachineDir {
    fs::path path;
    bool explicit_ = false;   // from --machine-dir / XINSP2_MACHINE_DIR (must already exist)
    std::string source;       // human-readable origin, for the startup log
};

inline MachineDir machine_dir(int argc, char** argv) {
    MachineDir out;
    auto path = cli::parse_str_flag(argc, argv, "--machine-dir");
    out.source = "--machine-dir";
    if (path.empty()) {
        if (auto env = std::getenv("XINSP2_MACHINE_DIR"); env && *env) {
            path = env;
            out.source = "XINSP2_MACHINE_DIR";
        }
    }
    out.explicit_ = !path.empty();
    if (!out.explicit_) out.source = "default <bin>/../machine";
    out.path = fs::absolute(path.empty() ? cli::get_exe_dir_path().parent_path() / "machine"
                                         : fs::path(path)).lexically_normal();
    return out;
}

// An explicitly configured machine directory that does not exist is a deployment
// error (a typo would otherwise silently drop auth.json and grant anonymous
// control). Returns the startup error text, empty when usable. The default
// directory may be missing; the audit writer creates it on demand.
inline std::string check_machine_dir(const MachineDir& d) {
    if (!d.explicit_) return {};
    std::error_code ec;
    if (fs::is_directory(d.path, ec)) return {};
    auto u8 = d.path.u8string();
    return "machine directory '" + std::string(u8.begin(), u8.end()) + "' (from " + d.source +
           ") does not exist or is not a directory; create it or fix the path";
}

// Immutable after startup. Only an absent file enables anonymous access.
class Policy {
    struct Role {
        bool all = false;
        std::set<std::string> commands;
    };
    std::map<std::string, Role> roles_;
    std::map<std::string, ws::Identity> tokens_;
    std::string source_ = "none";

public:
    static constexpr size_t max_name = 128;

private:

    static std::string required(yyjson_val* v) {
        if (!yyjson_is_str(v) || !yyjson_get_len(v) ||
            std::strlen(yyjson_get_str(v)) != yyjson_get_len(v))
            throw std::runtime_error("expected nonempty string");
        return yyjson_get_str(v);
    }

    static void unique_keys(yyjson_val* obj) {
        if (!yyjson_is_obj(obj)) throw std::runtime_error("expected object");
        std::set<std::string> keys;
        size_t i, n;
        yyjson_val *key, *value;
        yyjson_obj_foreach(obj, i, n, key, value) {
            if (!keys.insert(required(key)).second) throw std::runtime_error("duplicate field");
        }
    }

    void parse(const fs::path& path) {
        if (!fs::is_regular_file(path)) throw std::runtime_error("expected regular file");
        std::ifstream in(path, std::ios::binary);
        in.exceptions(std::ios::badbit | std::ios::failbit);
        std::string bytes(std::istreambuf_iterator<char>(in), {});
        std::unique_ptr<yyjson_doc, decltype(&yyjson_doc_free)> doc(
            yyjson_read(bytes.data(), bytes.size(), 0), yyjson_doc_free);
        if (!doc) throw std::runtime_error("invalid JSON");
        auto root = yyjson_doc_get_root(doc.get());
        unique_keys(root);
        if (auto roles = yyjson_obj_get(root, "roles")) {
            unique_keys(roles);
            size_t i, n;
            yyjson_val *key, *v;
            yyjson_obj_foreach(roles, i, n, key, v) {
                auto name = required(key);
                if (name.size() > max_name)
                    throw std::runtime_error("role name longer than " + std::to_string(max_name) + " bytes");
                if (name == "control" || name == "observer")
                    throw std::runtime_error("cannot redefine a built-in role");
                auto& role = roles_[name];
                if (yyjson_is_arr(v)) {
                    size_t j, count;
                    yyjson_val* cmd;
                    yyjson_arr_foreach(v, j, count, cmd) role.commands.insert(required(cmd));
                } else if (required(v) == "*") role.all = true;
                else throw std::runtime_error("expected role command array or wildcard");
            }
        }
        auto list = yyjson_obj_get(root, "principals");
        if (!yyjson_is_arr(list)) throw std::runtime_error("expected principals array");
        std::set<std::string> names;
        size_t i, n;
        yyjson_val* p;
        yyjson_arr_foreach(list, i, n, p) {
            unique_keys(p);
            auto name = required(yyjson_obj_get(p, "name"));
            auto role = required(yyjson_obj_get(p, "role"));
            auto hash = required(yyjson_obj_get(p, "token_sha256"));
            if (name.size() > max_name)
                throw std::runtime_error("principal name longer than " + std::to_string(max_name) + " bytes");
            if (name == "host" || name == "anonymous" || name.starts_with("plugin:") ||
                !names.insert(name).second) throw std::runtime_error("reserved or duplicate principal");
            if (role != "control" && role != "observer" && !roles_.count(role))
                throw std::runtime_error("unknown role");
            if (hash.size() != 64 || hash.find_first_not_of("0123456789abcdefABCDEF") != std::string::npos)
                throw std::runtime_error("invalid token_sha256");
            for (char& c : hash) if (c >= 'A' && c <= 'F') c += 'a' - 'A';
            if (!tokens_.emplace(hash, ws::Identity{name, role}).second)
                throw std::runtime_error("duplicate token_sha256");
        }
    }

public:
    // The server and policy share the main loop lifetime. A bad file installs
    // a deny-all resolver even if some valid entries preceded the error.
    bool configure(ws::Server& server, const fs::path& dir, const std::string& secret) {
        auto path = dir / "auth.json";
        bool file = false;
        try {
            file = fs::symlink_status(path).type() != fs::file_type::not_found;
            if (file) parse(path);
            const std::string ignored = file ? " (auth.json present but IGNORED)" : "";
            if (secret.starts_with("hmac:")) {
                source_ = "HMAC secret (--auth / XINSP2_AUTH)" + ignored;
                server.set_auth_secret(secret);
                return true;
            }
            if (!secret.empty()) {
                source_ = "shared secret (--auth / XINSP2_AUTH)" + ignored;
                tokens_.clear();
                tokens_[sha256::sha256_bytes(secret.data(), secret.size())] = {"default", "control"};
            } else if (!file) {
                source_ = "none (anonymous, role control)";
                return false;
            } else source_ = "auth.json (" + std::to_string(tokens_.size()) + " principal(s))";
            server.resolve_bearer = [this](std::string_view token) {
                auto digest = sha256::sha256_bytes(token.data(), token.size());
                ws::Identity match;
                for (const auto& [hash, user] : tokens_)
                    if (ws::detail::ct_equal(hash, digest)) match = user;
                return match;
            };
        } catch (const std::exception& e) {
            std::fprintf(stderr, "[xinsp2] auth.json: %s; refusing all WS connections\n", e.what());
            source_ = std::string("auth.json INVALID (") + e.what() + "); all WS connections refused";
            server.resolve_bearer = [](std::string_view) { return ws::Identity{}; };
        }
        return true;
    }

    // Which credential source won configure(); logged once at startup.
    const std::string& source() const { return source_; }

    // May a connection with this role be auto-granted the free Control seat at
    // accept? Only if the role can run at least one command the observer seat
    // cannot (`observer_cmd` = the seat's read-only allow-list). Startup data only.
    bool can_mutate(const std::string& role, const std::function<bool(std::string_view)>& observer_cmd) const {
        if (role == "control") return true;
        if (role == "observer") return false;
        auto it = roles_.find(role);
        if (it == roles_.end()) return false;
        if (it->second.all) return true;
        for (const auto& c : it->second.commands)
            if (c != "claim_control.force" && !observer_cmd(c)) return true;
        return false;
    }

    bool allows(const std::string& role, const std::string& cmd, bool readonly, bool force) const {
        if (role == "control") return true;
        if (role == "observer") return readonly && !force;
        auto it = roles_.find(role);
        if (it == roles_.end()) return false;
        const auto& r = it->second;
        return r.all || (r.commands.count(cmd) && (!force || r.commands.count("claim_control.force")));
    }
};
} // namespace xi::identity
