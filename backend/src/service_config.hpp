#pragma once
// service_config.hpp — Config history: def generations, content-addressed def store, script archive and rollback lookup.
//
// Control plane only (production-ready-core.md §2.2/§2.3). The backend owns one
// History, opened on <machine-dir>/history, and only apply_config_change_
// (service_main.cpp) calls commit(), so it is the only code that bumps def_gen.
//
// def_gen comes from ONE global, monotonically increasing counter that resumes
// from the index after a restart. Each instance's generation is the counter
// value of its latest change, so per-instance generations increase but are not
// contiguous, and a (instance, def_gen) pair is unique across boots.
//
// Layout under <machine-dir>/history/:
//   defs/<sha256>.json   canonical JSON of a def, written once per hash
//   index.jsonl          {def_gen, instance, op, hash, layer, principal, ts, boot_id, persisted[, from]}
//   scripts.jsonl        {script_generation, source, source_hash, dll_hash, archived, ...}
//   scripts/<hash>/...   the script source tree, archived once per source hash
//   workflows.jsonl      {workflow:"main", wf_gen, script_generation, used:[]} (P2 fills `used`)
// All files are append-only. A `persisted` flip is a new index line.

#include <xi/xi_clock.hpp>
#include <xi/xi_sha256.hpp>
#include <yyjson.h>
#include <algorithm>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <sstream>
#include <string>
#include <string_view>
#include <vector>

namespace xi::config {
namespace fs = std::filesystem;

namespace detail {
inline yyjson_mut_val* sorted_copy(yyjson_mut_doc* doc, yyjson_val* v) {
    if (yyjson_is_obj(v)) {
        std::vector<std::pair<std::string_view, yyjson_val*>> kv;
        size_t i, n;
        yyjson_val *k, *val;
        yyjson_obj_foreach(v, i, n, k, val) kv.emplace_back(std::string_view(yyjson_get_str(k), yyjson_get_len(k)), val);
        // Stable: duplicate keys keep their order (first wins for readers).
        std::stable_sort(kv.begin(), kv.end(), [](auto& a, auto& b) { return a.first < b.first; });
        auto obj = yyjson_mut_obj(doc);
        for (auto& [key, child] : kv)
            yyjson_mut_obj_add(obj, yyjson_mut_strncpy(doc, key.data(), key.size()), sorted_copy(doc, child));
        return obj;
    }
    if (yyjson_is_arr(v)) {
        auto arr = yyjson_mut_arr(doc);
        size_t i, n;
        yyjson_val* item;
        yyjson_arr_foreach(v, i, n, item) yyjson_mut_arr_append(arr, sorted_copy(doc, item));
        return arr;
    }
    return yyjson_val_mut_copy(doc, v);
}

inline std::string write(yyjson_mut_doc* doc) {
    std::string out;
    if (char* s = yyjson_mut_write(doc, YYJSON_WRITE_ALLOW_INVALID_UNICODE, nullptr)) {
        out = s;
        std::free(s);
    }
    return out;
}

inline void append_line(const fs::path& file, const std::string& line) {
    fs::create_directories(file.parent_path());
    std::ofstream out(file, std::ios::binary | std::ios::app);
    out.exceptions(std::ios::badbit | std::ios::failbit);
    out << line << '\n';
}

inline void write_file_once(const fs::path& file, std::string_view bytes) {
    if (fs::exists(file)) return;
    fs::create_directories(file.parent_path());
    auto tmp = file;
    tmp += ".tmp";
    {
        std::ofstream out(tmp, std::ios::binary | std::ios::trunc);
        out.exceptions(std::ios::badbit | std::ios::failbit);
        out.write(bytes.data(), (std::streamsize)bytes.size());
    }
    std::error_code ec;
    fs::rename(tmp, file, ec);
    if (ec) fs::remove(tmp, ec);
}

inline std::string read_file(const fs::path& file) {
    std::ifstream in(file, std::ios::binary);
    std::ostringstream ss;
    ss << in.rdbuf();
    return ss.str();
}

inline std::string u8(const fs::path& p) {
    auto s = p.u8string();
    return std::string(s.begin(), s.end());
}
} // namespace detail

// Canonical JSON: object keys sorted bytewise (recursively), no whitespace.
// nullopt when `json` does not parse.
inline std::optional<std::string> canonical(std::string_view json) {
    yyjson_doc* in = yyjson_read(json.data(), json.size(), 0);
    if (!in) return std::nullopt;
    yyjson_mut_doc* doc = yyjson_mut_doc_new(nullptr);
    yyjson_mut_doc_set_root(doc, detail::sorted_copy(doc, yyjson_doc_get_root(in)));
    yyjson_doc_free(in);
    std::string out = detail::write(doc);
    yyjson_mut_doc_free(doc);
    if (out.empty()) return std::nullopt;
    return out;
}

// Source files that make up a script's tree: the script's folder, recursively,
// skipping hidden folders and the project's non-source subtrees.
inline std::vector<fs::path> script_sources(const fs::path& script) {
    static const std::set<std::string> exts = {".c", ".cc", ".cpp", ".cxx", ".h", ".hh", ".hpp", ".hxx", ".inl", ".ipp"};
    static const std::set<std::string> skip = {"instances", "plugins", "script_build", "build", "node_modules"};
    std::vector<fs::path> out;
    const fs::path root = script.parent_path();
    std::error_code ec;
    fs::recursive_directory_iterator it(root, fs::directory_options::skip_permission_denied, ec), end;
    for (; !ec && it != end; it.increment(ec)) {
        const auto name = detail::u8(it->path().filename());
        if (it->is_directory(ec)) {
            if (name.empty() || name[0] == '.' || skip.count(name)) it.disable_recursion_pending();
            continue;
        }
        auto ext = detail::u8(it->path().extension());
        std::transform(ext.begin(), ext.end(), ext.begin(), [](unsigned char c) { return (char)std::tolower(c); });
        if (it->is_regular_file(ec) && exts.count(ext)) out.push_back(it->path().lexically_relative(root));
    }
    std::sort(out.begin(), out.end());
    return out;
}

struct Entry {
    uint64_t def_gen = 0;
    std::string instance, op, hash, principal, boot_id, from;
    int64_t ts = 0;
    bool persisted = false;
};

class History {
public:
    struct Script {
        std::string source_hash, dll_hash;
        uint64_t wf_gen = 0;
        bool archived = false;
    };

    // Resume counters and per-instance heads from an existing index.
    void open(fs::path dir, std::string boot_id) {
        std::lock_guard lock(mu_);
        dir_ = std::move(dir);
        boot_id_ = std::move(boot_id);
        gen_ = wf_gen_ = 0;
        head_.clear();
        for (auto& e : read_index_locked_()) {
            gen_ = std::max(gen_, e.def_gen);
            auto& h = head_[e.instance];
            if (e.def_gen >= h.def_gen) h = e;
        }
        std::ifstream wf(dir_ / "workflows.jsonl", std::ios::binary);
        for (std::string line; std::getline(wf, line);) {
            if (yyjson_doc* d = yyjson_read(line.data(), line.size(), 0)) {
                wf_gen_ = std::max(wf_gen_, (uint64_t)yyjson_get_uint(yyjson_obj_get(yyjson_doc_get_root(d), "wf_gen")));
                yyjson_doc_free(d);
            }
        }
    }

    const fs::path& dir() const { return dir_; }

    // The one def_gen bump. `def` is canonical JSON, or nullopt when the target
    // no longer has a def (removed) or the def could not be read. `keep_hash`
    // reuses the target's current hash (a change that does not alter the def,
    // e.g. reinit). Throws on I/O failure, before the counter moves.
    uint64_t commit(const std::string& target, const std::string& op, const std::string& principal,
                    const std::optional<std::string>& def, bool persisted,
                    const std::string& from = {}, bool keep_hash = false) {
        std::lock_guard lock(mu_);
        Entry e;
        e.def_gen = gen_ + 1;
        e.instance = target;
        e.op = op;
        e.principal = principal;
        e.boot_id = boot_id_;
        e.from = from;
        e.ts = wall_ms();
        e.persisted = persisted;
        if (def) {
            e.hash = sha256::sha256_bytes(def->data(), def->size());
            detail::write_file_once(dir_ / "defs" / (e.hash + ".json"), *def);
        } else if (keep_hash) {
            auto it = head_.find(target);
            if (it != head_.end()) e.hash = it->second.hash;
        }
        detail::append_line(dir_ / "index.jsonl", line_(e));
        gen_ = e.def_gen;
        head_[target] = e;
        return e.def_gen;
    }

    uint64_t gen(const std::string& target) const {
        std::lock_guard lock(mu_);
        auto it = head_.find(target);
        return it == head_.end() ? 0 : it->second.def_gen;
    }
    std::string hash(const std::string& target) const {
        std::lock_guard lock(mu_);
        auto it = head_.find(target);
        return it == head_.end() ? std::string() : it->second.hash;
    }

    // Append a persisted:true line for each current, unpersisted head (one target
    // or all when `target` is null). Returns how many flipped.
    size_t mark_persisted(const std::string* target) {
        std::lock_guard lock(mu_);
        size_t n = 0;
        for (auto& [name, e] : head_) {
            if (target && name != *target) continue;
            if (e.persisted || e.hash.empty()) continue;
            Entry flip = e;
            flip.persisted = true;
            flip.ts = wall_ms();
            flip.boot_id = boot_id_;
            detail::append_line(dir_ / "index.jsonl", line_(flip));
            e.persisted = true;
            ++n;
        }
        return n;
    }

    // The stored def of `target` at generation `gen`.
    std::optional<std::string> def_at(const std::string& target, uint64_t gen, std::string& err) const {
        std::lock_guard lock(mu_);
        for (auto& e : read_index_locked_()) {
            if (e.instance != target || e.def_gen != gen) continue;
            if (e.hash.empty()) { err = "generation " + std::to_string(gen) + " of '" + target + "' has no def"; return std::nullopt; }
            auto file = dir_ / "defs" / (e.hash + ".json");
            if (!fs::exists(file)) { err = "def " + e.hash + " missing from the history store"; return std::nullopt; }
            return detail::read_file(file);
        }
        err = "no generation " + std::to_string(gen) + " for '" + target + "'";
        return std::nullopt;
    }

    // {"instance":..,"def_gen":<current>,"entries":[newest `limit` entries, oldest first]}
    std::string entries_json(const std::string& target, size_t limit) const {
        std::lock_guard lock(mu_);
        std::vector<std::string> lines;
        for (auto& e : read_index_locked_())
            if (target.empty() || e.instance == target) lines.push_back(line_(e));
        const size_t first = lines.size() - std::min(limit, lines.size());
        auto it = head_.find(target);
        std::string out = "{\"def_gen\":" + std::to_string(it == head_.end() ? 0 : it->second.def_gen) + ",\"entries\":[";
        for (size_t i = first; i < lines.size(); ++i) {
            if (i > first) out += ',';
            out += lines[i];
        }
        return out + "]}";
    }

    // Script swap: hash the source tree and the DLL, archive the tree once per
    // hash, append scripts.jsonl and the `main` workflows.jsonl entry.
    Script record_script(int64_t script_generation, const fs::path& source, const fs::path& dll,
                         const std::string& principal) {
        std::lock_guard lock(mu_);
        Script s;
        std::error_code ec;
        if (!source.empty() && fs::is_regular_file(source, ec)) {
            const fs::path root = source.parent_path();
            std::vector<std::pair<fs::path, std::string>> files;
            std::string blob;
            for (auto& rel : script_sources(source)) {
                std::string bytes = detail::read_file(root / rel);
                auto name = detail::u8(rel.generic_u8string());
                blob += name;
                blob += '\0';
                blob += std::to_string(bytes.size());
                blob += '\0';
                blob += bytes;
                files.emplace_back(rel, std::move(bytes));
            }
            s.source_hash = sha256::sha256_bytes(blob.data(), blob.size());
            auto dest = dir_ / "scripts" / s.source_hash;
            if (!fs::exists(dest)) {
                auto tmp = dest;
                tmp += ".tmp";
                fs::remove_all(tmp, ec);
                for (auto& [rel, bytes] : files) {
                    fs::create_directories((tmp / rel).parent_path());
                    std::ofstream out(tmp / rel, std::ios::binary);
                    out.exceptions(std::ios::badbit | std::ios::failbit);
                    out.write(bytes.data(), (std::streamsize)bytes.size());
                }
                fs::create_directories(tmp);
                fs::rename(tmp, dest);
                s.archived = true;
            }
        }
        if (!dll.empty() && fs::is_regular_file(dll, ec)) s.dll_hash = sha256::sha256_file(detail::u8(dll));
        s.wf_gen = wf_gen_ + 1;

        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        const auto ts = wall_ms();
        yyjson_mut_obj_add_sint(doc, obj, "script_generation", script_generation);
        auto src = detail::u8(source);
        yyjson_mut_obj_add_strcpy(doc, obj, "source", src.c_str());
        add_hash_(doc, obj, "source_hash", s.source_hash);
        add_hash_(doc, obj, "dll_hash", s.dll_hash);
        yyjson_mut_obj_add_bool(doc, obj, "archived", s.archived);
        yyjson_mut_obj_add_strcpy(doc, obj, "principal", principal.c_str());
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
        std::string script_line = detail::write(doc);
        yyjson_mut_doc_free(doc);

        doc = yyjson_mut_doc_new(nullptr);
        obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_str(doc, obj, "workflow", "main");
        yyjson_mut_obj_add_uint(doc, obj, "wf_gen", s.wf_gen);
        yyjson_mut_obj_add_sint(doc, obj, "script_generation", script_generation);
        yyjson_mut_obj_add_val(doc, obj, "used", yyjson_mut_arr(doc));
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
        std::string wf_line = detail::write(doc);
        yyjson_mut_doc_free(doc);

        detail::append_line(dir_ / "scripts.jsonl", script_line);
        detail::append_line(dir_ / "workflows.jsonl", wf_line);
        wf_gen_ = s.wf_gen;
        return s;
    }

private:
    static void add_hash_(yyjson_mut_doc* doc, yyjson_mut_val* obj, const char* key, const std::string& h) {
        if (h.empty()) yyjson_mut_obj_add_null(doc, obj, key);
        else yyjson_mut_obj_add_strcpy(doc, obj, key, h.c_str());
    }

    static std::string line_(const Entry& e) {
        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_uint(doc, obj, "def_gen", e.def_gen);
        yyjson_mut_obj_add_strcpy(doc, obj, "instance", e.instance.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "op", e.op.c_str());
        add_hash_(doc, obj, "hash", e.hash);
        yyjson_mut_obj_add_str(doc, obj, "layer", "project");
        yyjson_mut_obj_add_strcpy(doc, obj, "principal", e.principal.c_str());
        yyjson_mut_obj_add_sint(doc, obj, "ts", e.ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", e.boot_id.c_str());
        yyjson_mut_obj_add_bool(doc, obj, "persisted", e.persisted);
        if (!e.from.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "from", e.from.c_str());
        std::string out = detail::write(doc);
        yyjson_mut_doc_free(doc);
        return out;
    }

    std::vector<Entry> read_index_locked_() const {
        std::vector<Entry> out;
        std::ifstream in(dir_ / "index.jsonl", std::ios::binary);
        for (std::string line; std::getline(in, line);) {
            yyjson_doc* d = yyjson_read(line.data(), line.size(), 0);
            if (!d) continue;   // a torn last line after a crash
            auto root = yyjson_doc_get_root(d);
            auto str = [&](const char* k) {
                auto v = yyjson_obj_get(root, k);
                return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string();
            };
            Entry e;
            e.def_gen = yyjson_get_uint(yyjson_obj_get(root, "def_gen"));
            e.instance = str("instance");
            e.op = str("op");
            e.hash = str("hash");
            e.principal = str("principal");
            e.boot_id = str("boot_id");
            e.from = str("from");
            e.ts = yyjson_get_sint(yyjson_obj_get(root, "ts"));
            e.persisted = yyjson_get_bool(yyjson_obj_get(root, "persisted"));
            yyjson_doc_free(d);
            if (e.def_gen && !e.instance.empty()) out.push_back(std::move(e));
        }
        return out;
    }

    mutable std::mutex mu_;
    fs::path dir_;
    std::string boot_id_;
    uint64_t gen_ = 0, wf_gen_ = 0;
    std::map<std::string, Entry> head_;
};

// The `config` audit record (one per choke-point call). old/new are embedded as
// JSON when they fit the cap, otherwise as a text prefix with truncated:true.
struct Record {
    static constexpr size_t limit = 2048;
    int64_t ts = wall_ms();
    std::string boot_id, principal, target, op, from, error;
    std::optional<std::string> old_def, new_def;
    uint64_t def_gen = 0;
    bool ok = true;

    std::string line() const {
        auto doc = yyjson_mut_doc_new(nullptr);
        if (!doc) return {};
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_str(doc, obj, "type", "config");
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "principal", principal.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "target", target.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "op", op.c_str());
        if (!from.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "from", from.c_str());
        bool truncated = false;
        auto add = [&](const char* key, const std::optional<std::string>& v) {
            if (!v) { yyjson_mut_obj_add_null(doc, obj, key); return; }
            yyjson_doc* parsed = v->size() <= limit ? yyjson_read(v->data(), v->size(), 0) : nullptr;
            if (parsed) {
                yyjson_mut_obj_add_val(doc, obj, key, yyjson_val_mut_copy(doc, yyjson_doc_get_root(parsed)));
                yyjson_doc_free(parsed);
                return;
            }
            truncated = truncated || v->size() > limit;
            const size_t n = std::min(v->size(), limit);
            yyjson_mut_obj_add_val(doc, obj, key, yyjson_mut_strncpy(doc, v->data(), n));
        };
        add("old", old_def);
        add("new", new_def);
        yyjson_mut_obj_add_bool(doc, obj, "truncated", truncated);
        yyjson_mut_obj_add_uint(doc, obj, "def_gen", def_gen);
        yyjson_mut_obj_add_bool(doc, obj, "ok", ok);
        if (!ok) yyjson_mut_obj_add_strncpy(doc, obj, "error", error.data(), std::min(error.size(), limit));
        char* data = yyjson_mut_write(doc, YYJSON_WRITE_ALLOW_INVALID_UNICODE | YYJSON_WRITE_ESCAPE_UNICODE, nullptr);
        yyjson_mut_doc_free(doc);
        if (!data) return {};
        std::string out;
        try { out = data; } catch (...) {}
        std::free(data);
        return out;
    }
};
} // namespace xi::config
