#pragma once
//
// xi_native_deps.hpp — load-time diagnostics for shared native DLLs (ORT, OpenCV,
// camera SDKs, ...).
//
// Windows keeps ONE module per DLL base name per process for dependencies resolved
// by name, so a plugin that brings its own foo.dll silently runs against whichever
// foo.dll another plugin loaded first. native_dep_warnings() reports that right
// before a plugin DLL is loaded, for
//   * every .dll bundled beside the plugin DLL, and
//   * every plugin.json "native_deps" entry the plugin does not bundle.
// It only builds messages: the load always proceeds. Plugin load is the only
// caller; nothing here runs per frame.
//
// The offline companion is tools/native_dll_lint.py.
// @doc docs/guides/write-a-plugin.md#shared-native-dlls
//
#include <algorithm>
#include <cctype>
#include <cstdint>
#include <filesystem>
#include <functional>
#include <optional>
#include <set>
#include <string>
#include <vector>

#include "xi_dynlib.hpp"
#if defined(_WIN32) && defined(_MSC_VER)
#  pragma comment(lib, "version.lib")
#endif

namespace xi {

// One plugin.json "native_deps" entry. `version` may be empty (name only).
struct NativeDep {
    std::string name, version;
};

namespace native_deps {
namespace fs = std::filesystem;

struct Module {
    fs::path    path;
    std::string version;   // "a.b.c.d"; empty = no version resource
};

inline std::string lower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c) { return (char)std::tolower(c); });
    return s;
}

// "OnnxRuntime" and "onnxruntime.dll" name the same module.
inline std::string base_name(const std::string& name) {
    auto s = lower(name);
    if (s.size() < 4 || s.compare(s.size() - 4, 4, ".dll") != 0) s += ".dll";
    return s;
}

// A declared version matches on whole leading components: "1.17" accepts
// "1.17.1.0" but not "1.170.0.0". Empty declares no version.
inline bool version_matches(const std::string& declared, const std::string& actual) {
    return declared.empty() || (actual + ".").compare(0, declared.size() + 1, declared + ".") == 0;
}

// "foo_v12.dll" -> "foo": the source compiler numbers the DLL of each rebuild and
// leaves earlier ones in build/. They are the plugin itself, not dependencies.
inline std::string plugin_stem(const std::string& base) {
    auto s = base.substr(0, base.rfind('.'));
    auto v = s.rfind("_v");
    if (v != std::string::npos && v + 2 < s.size() &&
        std::all_of(s.begin() + (std::ptrdiff_t)v + 2, s.end(),
                    [](unsigned char c) { return std::isdigit(c) != 0; }))
        s.resize(v);
    return s;
}

// File version from the PE version resource; empty when there is none.
inline std::string file_version(const fs::path& path) {
#ifdef _WIN32
    DWORD ignored = 0;
    DWORD size = GetFileVersionInfoSizeW(path.c_str(), &ignored);
    if (!size) return {};
    std::vector<char> data(size);
    VS_FIXEDFILEINFO* info = nullptr;
    UINT len = 0;
    if (!GetFileVersionInfoW(path.c_str(), 0, size, data.data()) ||
        !VerQueryValueW(data.data(), L"\\", reinterpret_cast<void**>(&info), &len) || !info)
        return {};
    return std::to_string(HIWORD(info->dwFileVersionMS)) + "." +
           std::to_string(LOWORD(info->dwFileVersionMS)) + "." +
           std::to_string(HIWORD(info->dwFileVersionLS)) + "." +
           std::to_string(LOWORD(info->dwFileVersionLS));
#else
    // TODO(linux): shared objects carry the version in the soname, not a resource.
    (void)path;
    return {};
#endif
}

// The module already mapped under this base name, if any.
inline std::optional<Module> loaded_module(const std::string& base) {
#ifdef _WIN32
    HMODULE h = GetModuleHandleW(fs::path(base).c_str());
    if (!h) return std::nullopt;
    std::wstring buf(32768, L'\0');
    buf.resize(GetModuleFileNameW(h, buf.data(), (DWORD)buf.size()));
    fs::path path(buf);
    return Module{path, file_version(path)};
#else
    // TODO(linux): walk dl_iterate_phdr and match on soname.
    (void)base;
    return std::nullopt;
#endif
}

using LoadedFn  = std::function<std::optional<Module>(const std::string& base)>;
using VersionFn = std::function<std::string(const fs::path&)>;

// Messages for `plugin`, whose DLL at `dll_path` is about to be loaded. The two
// probes are parameters so the rule can be tested without real DLLs.
inline std::vector<std::string> warnings(const std::string& plugin, const fs::path& dll_path,
                                         const std::vector<NativeDep>& declared,
                                         const LoadedFn& loaded = loaded_module,
                                         const VersionFn& version_of = file_version) {
    std::vector<std::string> out;
    auto shown = [](const std::string& v) { return v.empty() ? std::string("(no version)") : v; };
    auto report = [&](const std::string& base, const std::string& wants, const Module& have) {
        out.push_back("plugin '" + plugin + "' " + wants + ", but this process already loaded " +
                      base + " " + shown(have.version) + " from " + have.path.string() +
                      ". One process holds one DLL per base name, so the plugin will use the loaded "
                      "copy (docs/guides/write-a-plugin.md, \"Shared native DLLs\")");
    };

    std::set<std::string> bundled;
    const auto own = plugin_stem(lower(dll_path.filename().string()));
    std::error_code ec;
    for (fs::directory_iterator it(dll_path.parent_path(), ec), end; !ec && it != end; it.increment(ec)) {
        auto base = lower(it->path().filename().string());
        if (it->path().extension().empty() || base_name(base) != base || plugin_stem(base) == own) continue;
        bundled.insert(base);
        auto have = loaded(base);
        std::error_code ignored;
        if (!have || fs::equivalent(have->path, it->path(), ignored)) continue;
        auto mine = version_of(it->path());
        // Without version resources on both sides, size is the cheap tell.
        bool same = mine.empty() || have->version.empty()
            ? mine == have->version && fs::file_size(it->path(), ignored) == fs::file_size(have->path, ignored)
            : mine == have->version;
        if (!same) report(base, "bundles " + base + " " + shown(mine) + " (" + it->path().string() + ")", *have);
    }
    for (auto& dep : declared) {
        auto base = base_name(dep.name);
        if (bundled.count(base)) continue;
        auto have = loaded(base);
        if (have && !version_matches(dep.version, have->version))
            report(base, "declares " + base + " " + dep.version, *have);
    }
    return out;
}

} // namespace native_deps
} // namespace xi
