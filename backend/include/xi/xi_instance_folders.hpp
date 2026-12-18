#pragma once
//
// xi_instance_folders.hpp — name→folder lookup the host_api delegates to.
//
// The PluginManager registers an instance's folder *before* the plugin
// factory runs, so plugins can ask host->instance_folder(name, ...)
// from inside their constructor (or any method) and get a usable path.
//

#include <filesystem>
#include <mutex>
#include <shared_mutex>
#include <string>
#include <unordered_map>

namespace xi {

class InstanceFolderRegistry {
public:
    static InstanceFolderRegistry& instance() {
        static InstanceFolderRegistry r;
        return r;
    }

    // ABI v13: the folder is stored as UTF-8, taken from the native path (no ANSI
    // code-page narrowing), and host_api.instance_folder hands those bytes out.
    void set(const std::string& name, const std::filesystem::path& folder) {
        const auto u = folder.u8string();
        std::unique_lock<std::shared_mutex> lk(mu_);
        map_[name] = std::string(u.begin(), u.end());
    }

    void clear(const std::string& name) {
        std::unique_lock<std::shared_mutex> lk(mu_);
        map_.erase(name);
    }

    // UTF-8 bytes ("" = unknown name).
    std::string get(const std::string& name) const {
        std::shared_lock<std::shared_mutex> lk(mu_);
        auto it = map_.find(name);
        return it == map_.end() ? std::string{} : it->second;
    }

private:
    mutable std::shared_mutex mu_;
    std::unordered_map<std::string, std::string> map_;
};

} // namespace xi
