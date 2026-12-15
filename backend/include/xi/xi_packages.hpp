#pragma once

// Package discovery, ABI ranges and contract diagnostics at load time.
// Plugin construction stays in the existing PM paths. Everything here runs on
// plugin scan / project open / close only — never per run (docs/reference/packages.md).
#include "xi_pm_parse.hpp"
#include "xi_pm_json.hpp"
#include "xi_abi.h"
#include <yyjson.h>
#include <algorithm>
#include <charconv>
#include <map>
#include <memory>
#include <set>
#include <sstream>

namespace xi::packages {
namespace fs = std::filesystem;

inline bool compatible(const std::string& range, unsigned host) {
    std::istringstream input(range);
    std::string term;
    bool any = false;
    while (input >> term) {
        auto pos = term.find_first_of("0123456789");
        if (pos == std::string::npos) return false;
        unsigned n;
        auto end = term.data() + term.size();
        auto parsed = std::from_chars(term.data() + pos, end, n);
        if (parsed.ec != std::errc{} || parsed.ptr != end) return false;
        auto op = term.substr(0, pos);
        if (!(op.empty() ? host == n : op == ">=" ? host >= n :
              op == "<=" ? host <= n : op == ">" ? host > n :
              op == "<" ? host < n : false)) return false;
        any = true;
    }
    return any;
}

struct Diagnostic { std::string level, message; };
struct Package {
    std::string name, version;
    fs::path path;
    bool project = false, loose = false;
    std::vector<std::string> produces, consumes, errors;
    std::vector<std::pair<std::string, fs::path>> plugins;
    std::vector<std::string> plets, assets;   // as listed: folders and files relative to `path`

    // Is `file` (relative, with `/`) one that the package offers to clients: listed under
    // `plets` or `assets`, or in a folder that is?
    bool offers(const fs::path& file) const {
        for (auto* list : {&plets, &assets})
            for (auto& s : *list) {
                const fs::path rel(std::u8string(s.begin(), s.end()));
                if (s.empty() || !path_is_contained(path, rel)) continue;
                const auto in = (path / file).lexically_normal().lexically_relative((path / rel / "").lexically_normal());
                if (!in.empty() && *in.begin() != "..") return true;
            }
        return false;
    }
};

inline Package read(const fs::path& dir, bool project, bool loose = false) {
    Package p;
    p.path = dir;
    p.project = project;
    p.loose = loose;
    p.name = dir.filename().string();
    auto file = dir / (loose ? "plugin.json" : "package.json");
    std::unique_ptr<yyjson_doc, decltype(&yyjson_doc_free)> doc(
        yyjson_read_file(file.string().c_str(), 0, nullptr, nullptr), yyjson_doc_free);
    auto root = yyjson_doc_get_root(doc.get());
    auto field = [&](const char* key) -> std::string {
        auto s = yyjson_get_str(yyjson_obj_get(root, key));
        return s ? s : "";
    };
    auto strings = [](yyjson_val* array) {
        std::vector<std::string> result;
        size_t i, count;
        yyjson_val* v;
        yyjson_arr_foreach(array, i, count, v)
            if (auto s = yyjson_get_str(v)) result.emplace_back(s);
        return result;
    };
    if (!loose) {
        p.plets = strings(yyjson_obj_get(root, "plets"));
        p.assets = strings(yyjson_obj_get(root, "assets"));
    }
    auto name = field("name");
    if (!name.empty()) p.name = name;
    p.version = field("version");
    if (!loose) {
        if (name.empty() || p.version.empty()) {
            p.errors.push_back("invalid package.json (expected name and version)");
            return p;
        }
        auto abi = field("abi");
        if (abi.empty()) {
            p.errors.push_back("missing \"abi\" range (e.g. \">=12 <14\"); host ABI " +
                               std::to_string(XI_ABI_VERSION));
            return p;
        }
        if (!compatible(abi, XI_ABI_VERSION)) {
            p.errors.push_back("requires ABI '" + abi + "', host ABI " + std::to_string(XI_ABI_VERSION));
            return p;
        }
    }
    auto contracts = yyjson_obj_get(root, "contracts");
    p.produces = strings(yyjson_obj_get(contracts, "produces"));
    p.consumes = strings(yyjson_obj_get(contracts, "consumes"));
    auto listed = yyjson_obj_get(root, "plugins");
    if (!loose && listed && !yyjson_is_arr(listed))
        p.errors.push_back("plugins must be an array");
    auto paths = loose ? std::vector<std::string>{"."} : strings(listed);
    if (!loose && paths.size() != yyjson_arr_size(listed))
        p.errors.push_back("plugin paths must be strings");
    for (auto& rel : paths) {
        if (rel.empty() || !path_is_contained(dir, rel)) {
            p.errors.push_back("invalid plugin path: " + rel);
            continue;
        }
        auto folder = loose ? dir : (dir / rel).lexically_normal();
        auto info = parse_manifest((folder / "plugin.json").string(), folder.string());
        if (info.name.empty()) p.errors.push_back("missing or invalid plugin.json in " + rel);
        else p.plugins.emplace_back(info.name, folder);
    }
    return p;
}

inline std::vector<Package> discover(const fs::path& root, bool project) {
    std::vector<Package> result;
    std::error_code ec;
    for (auto& e : fs::directory_iterator(root, ec)) {
        if (!e.is_directory(ec)) continue;
        bool loose = !fs::exists(e.path() / "package.json", ec);
        if (loose && !fs::exists(e.path() / "plugin.json", ec)) continue;
        result.push_back(read(e.path(), project, loose));
    }
    return result;
}

struct Report {
    std::vector<Package> entries;
    std::map<std::string, fs::path> selected;
    std::vector<Diagnostic> diagnostics;

    void resolve() {
        std::sort(entries.begin(), entries.end(), [](auto& a, auto& b) {
            if (a.project != b.project) return a.project;
            if (a.path.filename() != b.path.filename()) return a.path.filename() < b.path.filename();
            return a.path < b.path;
        });
        std::set<std::string> produced, consumed;
        std::map<std::string, bool> winner_loose;
        for (auto& p : entries) {
            // Keep only winners in the registration plan, even if two entries
            // point to the very same folder.
            auto& plugins = p.plugins;
            bool active = p.plugins.empty() && p.errors.empty();
            plugins.erase(std::remove_if(plugins.begin(), plugins.end(), [&](auto& item) {
                auto& [name, folder] = item;
                auto [it, first] = selected.emplace(name, folder);
                if (first) { active = true; return false; }
                // The same folder reached twice (a project ref into a global
                // root) is one plugin, not a conflict.
                if (it->second == folder) return true;
                // Loose-vs-loose keeps the legacy "project plugin shadows the
                // global one" rule silent-ish; a clash involving a declared
                // package is an error on the later entry.
                if (p.loose && winner_loose[name])
                    diagnostics.push_back({"info", "plugin '" + name + "' at " + folder.string() +
                                                   " is shadowed by " + it->second.string()});
                else
                    p.errors.push_back("duplicate plugin '" + name + "', already provided by " + it->second.string());
                return true;
            }), plugins.end());
            for (auto& item : plugins) winner_loose.emplace(item.first, p.loose);
            for (auto& e : p.errors) diagnostics.push_back({"error", "package '" + p.name + "': " + e});
            if (active) {
                produced.insert(p.produces.begin(), p.produces.end());
                consumed.insert(p.consumes.begin(), p.consumes.end());
            }
        }
        for (auto& c : consumed)
            if (!produced.count(c)) diagnostics.push_back({"warn", "no producer for contract " + c});
        for (auto& c : produced)
            if (!consumed.count(c)) diagnostics.push_back({"info", "unused contract " + c});
    }

    std::string json() const {
        // Only declared packages; loose plugins (implicit single-plugin
        // packages) are already in list_plugins' data array.
        std::string out = "[";
        for (auto& p : entries) {
            if (p.loose) continue;
            if (out.size() > 1) out += ",";
            out += "{\"name\":";
            pm_json_escape(out, p.name);
            out += ",\"version\":";
            pm_json_escape(out, p.version);
            out += ",\"path\":";
            pm_json_escape(out, p.path.string());
            out += p.errors.empty() ? ",\"ok\":true" : ",\"ok\":false";
            out += ",\"errors\":[";
            for (size_t i = 0; i < p.errors.size(); ++i) {
                if (i) out += ",";
                pm_json_escape(out, p.errors[i]);
            }
            out += "],\"plets\":[";
            for (size_t i = 0; i < p.plets.size(); ++i) {
                if (i) out += ",";
                pm_json_escape(out, p.plets[i]);
            }
            out += "]}";
        }
        return out + "]";
    }
};
} // namespace xi::packages
