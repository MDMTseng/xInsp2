#pragma once
// service_config.hpp — Config history: def generations, content-addressed def store, script archive and rollback lookup.
//
// Control plane only (production-ready-core.md §2.2/§2.3). The backend owns one
// History, opened on <machine-dir>/history, and only apply_config_change_
// (service_main.cpp) calls commit(), so it is the only code that bumps def_gen.
//
// Identity: a history target is (project, target). `project` is the canonical
// project folder (normalized; "" when no project is open), `target` an instance
// name, "$param:<name>" or "$script". Each entry also carries the plugin name, so
// rollback can refuse a snapshot taken from a different plugin.
//
// def_gen comes from ONE global, monotonically increasing counter that resumes
// from the index after a restart. Each target's generation is the counter value
// of its latest change, so per-target generations increase but are not
// contiguous. A generation whose index write FAILED is still consumed (the live
// change happened) and reported via the audit record's history_error; it is absent
// from the index. No generation, def or workflow, is ever handed out twice: each
// counter only moves inside a block whose end is durable in gens.json before the
// first number of the block is used. A clean close() writes the exact counters; after
// a crash open() resumes past the block, which leaves a gap. When no block can be
// reserved (a full disk) there is no generation to give: 0, with the error.
//
// Ownership: open() takes an exclusive lock on history/history.lock for the
// object's lifetime. A second backend on the same machine dir fails open() and
// runs with history disabled (never two writers on one counter).
//
// Layout under <machine-dir>/history/:
//   history.lock         exclusive ownership lock (held while open)
//   defs/<sha256>.json   canonical JSON of a def, written once per hash (verified on read)
//   index.jsonl          {def_gen, project, instance, plugin, op, hash, layer, principal, ts, boot_id, persisted[, from]}
//   scripts.jsonl        {script_generation, project, source, source_hash, dll_hash, archived, ...}
//   scripts/<hash>/...   the script source tree, archived once per source hash
//   gens.json            {def_gen, wf_gen}: no generation above these was ever used
//   workflows.jsonl      {workflow, project, wf_gen, script_generation,
//                         used:[{instance, def_gen, hash[, retired]}][, cause | causes]}
//                        (one per workflow per script swap: used [] (traces reset); one per
//                        def change of a used instance: cause = that change; one per
//                        commit_group that changed several: causes = all of them)
// All .jsonl files are append-only; open() truncates an unterminated (torn) last
// line before anything is appended. A `persisted` flip is a new index line.

#include <xi/xi_clock.hpp>
#include <xi/xi_sha256.hpp>
#include <yyjson.h>
#include <algorithm>
#include <atomic>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <sstream>
#include <stdexcept>
#include <string>
#include <string_view>
#include <vector>

#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#include <share.h>
#include <sys/stat.h>
#else
#include <fcntl.h>
#include <sys/file.h>
#include <unistd.h>
#endif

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

inline std::string u8(const fs::path& p) {
    auto s = p.u8string();
    return std::string(s.begin(), s.end());
}

// Append one line; returns the byte offset the line starts at. Throws on failure.
inline uint64_t append_line(const fs::path& file, const std::string& line) {
    fs::create_directories(file.parent_path());
    std::ofstream out(file, std::ios::binary | std::ios::app);
    out.exceptions(std::ios::badbit | std::ios::failbit);
    out.seekp(0, std::ios::end);
    const uint64_t at = (uint64_t)out.tellp();
    out << line << '\n';
    out.flush();
    return at;
}

inline std::optional<std::string> read_file(const fs::path& file) {
    std::ifstream in(file, std::ios::binary);
    if (!in) return std::nullopt;
    std::ostringstream ss;
    ss << in.rdbuf();
    if (in.bad()) return std::nullopt;
    return ss.str();
}

// Write `bytes` to `tmp`, flush + close with error checks, then rename onto
// `file` (replacing it). Throws on any failure; the tmp file never survives one.
inline void write_durable(const fs::path& file, const fs::path& tmp, std::string_view bytes) {
    fs::create_directories(file.parent_path());
    std::error_code ec;
    {
        std::FILE* f = nullptr;
#ifdef _WIN32
        if (_wfopen_s(&f, tmp.c_str(), L"wb") != 0) f = nullptr;
#else
        f = std::fopen(tmp.c_str(), "wb");
#endif
        if (!f) throw std::runtime_error("cannot create " + u8(tmp));
        const bool wrote = bytes.empty() || std::fwrite(bytes.data(), 1, bytes.size(), f) == bytes.size();
        const bool flushed = std::fflush(f) == 0;
        const bool closed = std::fclose(f) == 0;
        if (!wrote || !flushed || !closed) {
            fs::remove(tmp, ec);
            throw std::runtime_error("write failed: " + u8(tmp));
        }
    }
    fs::rename(tmp, file, ec);
    if (ec) {
        std::error_code ec2;
        fs::remove(tmp, ec2);
        throw std::runtime_error("rename " + u8(tmp) + " failed: " + ec.message());
    }
}

// Drop an unterminated last line (a crash mid-append) so the next append starts a
// fresh line. Returns the file's (repaired) content.
inline std::string load_repaired(const fs::path& file) {
    std::error_code ec;
    if (!fs::exists(file, ec)) return {};
    auto bytes = read_file(file);
    if (!bytes) throw std::runtime_error("cannot read " + u8(file));
    if (!bytes->empty() && bytes->back() != '\n') {
        const auto nl = bytes->rfind('\n');
        const size_t keep = nl == std::string::npos ? 0 : nl + 1;
        std::fprintf(stderr, "[xinsp2] config history: dropping torn tail (%zu bytes) of %s\n",
                     bytes->size() - keep, u8(file).c_str());
        bytes->resize(keep);
        fs::resize_file(file, keep, ec);
        if (ec) throw std::runtime_error("cannot repair torn tail of " + u8(file) + ": " + ec.message());
    }
    return *bytes;
}

template <class Fn>
inline void for_each_line(const std::string& text, Fn&& fn) {
    size_t at = 0;
    while (at < text.size()) {
        size_t nl = text.find('\n', at);
        if (nl == std::string::npos) nl = text.size();
        fn(std::string_view(text).substr(at, nl - at), (uint64_t)at);
        at = nl + 1;
    }
}

// Exclusive, process-lifetime lock on a file (released by the OS on exit).
class FileLock {
public:
    FileLock() = default;
    FileLock(const FileLock&) = delete;
    FileLock& operator=(const FileLock&) = delete;
    ~FileLock() { release(); }
    bool acquire(const fs::path& file) {
        release();
        fs::create_directories(file.parent_path());
#ifdef _WIN32
        int fd = -1;
        if (_wsopen_s(&fd, file.c_str(), _O_RDWR | _O_CREAT | _O_BINARY, _SH_DENYRW, _S_IREAD | _S_IWRITE) != 0) return false;
        fd_ = fd;
#else
        // TODO(linux): flock is advisory and per open-file-description; fine for
        // two backend processes, which is the case this guards.
        int fd = ::open(file.c_str(), O_RDWR | O_CREAT, 0644);
        if (fd < 0) return false;
        if (::flock(fd, LOCK_EX | LOCK_NB) != 0) { ::close(fd); return false; }
        fd_ = fd;
#endif
        return true;
    }
    void release() {
        if (fd_ < 0) return;
#ifdef _WIN32
        _close(fd_);
#else
        ::close(fd_);
#endif
        fd_ = -1;
    }

private:
    int fd_ = -1;
};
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

// The script source tree as read at one moment (before compiling it), plus its
// hash: sha256 over name \0 size \0 bytes of every file in order.
struct SourceSnapshot {
    fs::path source;   // the script entry file
    std::vector<std::pair<fs::path, std::string>> files;
    std::string hash;   // empty: no source (prebuilt DLL / unreadable)
};

inline SourceSnapshot snapshot_sources(const fs::path& script) {
    SourceSnapshot s;
    s.source = script;
    std::error_code ec;
    if (script.empty() || !fs::is_regular_file(script, ec)) return s;
    const fs::path root = script.parent_path();
    sha256::detail::State st;
    for (auto& rel : script_sources(script)) {
        auto bytes = detail::read_file(root / rel);
        if (!bytes) continue;
        const auto name = detail::u8(rel.generic_u8string());
        const auto size = std::to_string(bytes->size());
        st.update((const uint8_t*)name.data(), name.size());
        st.update((const uint8_t*)"", 1);
        st.update((const uint8_t*)size.data(), size.size());
        st.update((const uint8_t*)"", 1);
        st.update((const uint8_t*)bytes->data(), bytes->size());
        s.files.emplace_back(rel, std::move(*bytes));
    }
    uint8_t out[32];
    st.finalize(out);
    s.hash = sha256::detail::to_hex(out);
    return s;
}

// Normalized project identity for a folder ("" stays "").
inline std::string project_id(const std::string& folder) {
    if (folder.empty()) return {};
    std::error_code ec;
    const fs::path in(std::u8string(folder.begin(), folder.end()));
    auto p = fs::weakly_canonical(in, ec);
    if (ec) p = fs::absolute(in, ec);
    auto s = detail::u8(p.lexically_normal().generic_u8string());
    while (s.size() > 1 && s.back() == '/') s.pop_back();
#ifdef _WIN32
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return (char)std::tolower(c); });
#endif
    return s;
}

struct Entry {
    uint64_t def_gen = 0;
    std::string project, instance, plugin, op, hash, principal, boot_id, from;
    std::string layer = "project";   // P4a: "project" | "machine" | "both" (which layer the change wrote)
    int64_t ts = 0;
    bool persisted = false;
};

class History {
public:
    struct Script {
        std::string source_hash, dll_hash;
        uint64_t wf_gen = 0;                        // `main`'s generation (0 = no main)
        std::map<std::string, uint64_t> wf_gens;    // every workflow's generation (P2b-1)
        bool archived = false;
    };
    // The outcome of one commit: `gen` is always the consumed generation (the
    // live change happened); `error` is non-empty when the index entry or the
    // def blob could not be written.
    struct Commit {
        uint64_t gen = 0;
        std::string error;
    };

    // Lock the directory, repair torn tails, and resume counters + heads. Throws
    // when another process owns the directory or the index cannot be read.
    void open(fs::path dir, std::string boot_id) {
        std::lock_guard lock(mu_);
        dir_ = std::move(dir);
        boot_id_ = std::move(boot_id);
        gen_ = wf_gen_ = {};
        head_.clear();
        lines_.clear();
        if (!lock_.acquire(dir_ / "history.lock"))
            throw std::runtime_error("history directory " + detail::u8(dir_) +
                                     " is locked by another backend process");
        auto text = detail::load_repaired(dir_ / "index.jsonl");
        detail::for_each_line(text, [&](std::string_view line, uint64_t at) {
            Entry e;
            if (!parse_(line, e)) return;
            gen_.n = std::max(gen_.n, e.def_gen);
            const auto k = key_(e.project, e.instance);
            lines_[k].push_back({e.def_gen, at});
            auto& h = head_[k];
            if (e.def_gen >= h.def_gen) h = std::move(e);
        });
        auto wf = detail::load_repaired(dir_ / "workflows.jsonl");
        detail::for_each_line(wf, [&](std::string_view line, uint64_t) {
            if (yyjson_doc* d = yyjson_read(line.data(), line.size(), 0)) {
                wf_gen_.n = std::max(wf_gen_.n, (uint64_t)yyjson_get_uint(yyjson_obj_get(yyjson_doc_get_root(d), "wf_gen")));
                yyjson_doc_free(d);
            }
        });
        detail::load_repaired(dir_ / "scripts.jsonl");
        std::error_code ec;
        if (fs::exists(dir_ / "gens.json", ec)) {
            auto marks = detail::read_file(dir_ / "gens.json");
            yyjson_doc* d = marks ? yyjson_read(marks->data(), marks->size(), 0) : nullptr;
            if (!d) throw std::runtime_error("cannot read " + detail::u8(dir_ / "gens.json"));
            gen_.n = std::max(gen_.n, (uint64_t)yyjson_get_uint(yyjson_obj_get(yyjson_doc_get_root(d), "def_gen")));
            wf_gen_.n = std::max(wf_gen_.n, (uint64_t)yyjson_get_uint(yyjson_obj_get(yyjson_doc_get_root(d), "wf_gen")));
            yyjson_doc_free(d);
        }
        write_marks_(gen_.n + kBlock, wf_gen_.n + kBlock);
        open_ = true;
    }

    // Orderly end: the exact counters, then the directory lock. No commit after it.
    void close() {
        std::lock_guard lock(mu_);
        if (open_) {
            try { write_marks_(gen_.n, wf_gen_.n); }
            catch (const std::exception&) {}   // the reserved block stays: a gap, no reuse
        }
        lock_.release();
        open_ = false;
    }

    const fs::path& dir() const { return dir_; }

    // The one def_gen bump, in two steps: reserve() makes the generation current in
    // memory (no file I/O but a block reservation), write() puts it on disk. `def` is
    // canonical JSON, or nullopt when the target no longer has a def (removed).
    // `keep_hash` reuses the target's current hash (a change that does not alter the
    // def).
    struct Reserved {
        Entry e;
        std::optional<std::string> def;
        std::string error;
    };
    Reserved reserve(const std::string& project, const std::string& target, const std::string& plugin,
                     const std::string& op, const std::string& principal, std::optional<std::string> def,
                     bool persisted, const std::string& from = {}, bool keep_hash = false,
                     const std::string& layer = "project") {
        Reserved r;
        Entry& e = r.e;
        e.layer = layer.empty() ? "project" : layer;
        e.project = project;
        e.instance = target;
        e.plugin = plugin;
        e.op = op;
        e.principal = principal;
        e.boot_id = boot_id_;
        e.from = from;
        e.ts = wall_ms();
        e.persisted = persisted;
        if (def) e.hash = sha256::sha256_bytes(def->data(), def->size());
        std::lock_guard lock(mu_);
        const auto k = key_(project, target);
        if (!def && keep_hash) {
            auto it = head_.find(k);
            if (it != head_.end()) e.hash = it->second.hash;
        }
        e.def_gen = take_(gen_, 1, r.error);
        if (e.def_gen) head_[k] = e;
        r.def = std::move(def);
        return r;
    }
    // The def blob is durable before the index entry. Returns the error ("" = both
    // are on disk); the generation is consumed either way.
    std::string write(const Reserved& r) {
        if (!r.error.empty()) return r.error;
        if (r.def) {
            try { put_blob_(r.e.hash, *r.def); }   // outside mu_: content-addressed, unique tmp
            catch (const std::exception& ex) { return std::string("def store: ") + ex.what(); }
        }
        std::lock_guard lock(mu_);
        try {
            lines_[key_(r.e.project, r.e.instance)].push_back(
                {r.e.def_gen, detail::append_line(dir_ / "index.jsonl", line_(r.e))});
        } catch (const std::exception& ex) { return std::string("index: ") + ex.what(); }
        return {};
    }
    Commit commit(const std::string& project, const std::string& target, const std::string& plugin,
                  const std::string& op, const std::string& principal, const std::optional<std::string>& def,
                  bool persisted, const std::string& from = {}, bool keep_hash = false,
                  const std::string& layer = "project") {
        auto r = reserve(project, target, plugin, op, principal, def, persisted, from, keep_hash, layer);
        return {r.e.def_gen, write(r)};
    }

    uint64_t gen(const std::string& project, const std::string& target) const {
        std::lock_guard lock(mu_);
        auto it = head_.find(key_(project, target));
        return it == head_.end() ? 0 : it->second.def_gen;
    }
    std::optional<Entry> head(const std::string& project, const std::string& target) const {
        std::lock_guard lock(mu_);
        auto it = head_.find(key_(project, target));
        if (it == head_.end()) return std::nullopt;
        return it->second;
    }
    std::string hash(const std::string& project, const std::string& target) const {
        auto h = head(project, target);
        return h ? h->hash : std::string();
    }

    // Append a persisted:true line for each current, unpersisted head of `project`
    // whose target is in `targets`; with `removed`, also every unpersisted
    // removal (hashless) head of the project. Returns how many flipped.
    size_t mark_persisted(const std::string& project, const std::set<std::string>& targets, bool removed = false) {
        std::lock_guard lock(mu_);
        size_t n = 0;
        for (auto& [k, e] : head_) {
            if (e.project != project || e.persisted) continue;
            if (!targets.count(e.instance) && !(removed && e.hash.empty())) continue;
            Entry flip = e;
            flip.persisted = true;
            flip.ts = wall_ms();
            flip.boot_id = boot_id_;
            lines_[k].push_back({flip.def_gen, detail::append_line(dir_ / "index.jsonl", line_(flip))});
            e.persisted = true;
            ++n;
        }
        return n;
    }

    // The stored entry of `target` at generation `gen` (index lookup).
    std::optional<Entry> entry_at(const std::string& project, const std::string& target, uint64_t gen,
                                  std::string& err) const {
        uint64_t at = 0;
        bool found = false;
        {
            std::lock_guard lock(mu_);
            auto it = lines_.find(key_(project, target));
            if (it != lines_.end())
                for (auto& [g, off] : it->second)
                    if (g == gen) { at = off; found = true; break; }
        }
        if (!found) {
            err = "no generation " + std::to_string(gen) + " for '" + target + "' in this project";
            return std::nullopt;
        }
        auto lines = read_lines_({at});
        Entry e;
        if (lines.empty() || !parse_(lines[0], e)) { err = "index line for generation " + std::to_string(gen) + " unreadable"; return std::nullopt; }
        return e;
    }

    // The stored def of an entry, verified against its content hash.
    std::optional<std::string> def_of(const Entry& e, std::string& err) const {
        if (e.hash.empty()) { err = "generation " + std::to_string(e.def_gen) + " of '" + e.instance + "' has no def"; return std::nullopt; }
        auto bytes = detail::read_file(dir_ / "defs" / (e.hash + ".json"));
        if (!bytes) { err = "def " + e.hash + " missing from the history store"; return std::nullopt; }
        if (sha256::sha256_bytes(bytes->data(), bytes->size()) != e.hash) {
            err = "def " + e.hash + " is corrupt in the history store (hash mismatch)";
            return std::nullopt;
        }
        return bytes;
    }

    std::optional<std::string> def_at(const std::string& project, const std::string& target, uint64_t gen,
                                      std::string& err) const {
        auto e = entry_at(project, target, gen, err);
        if (!e) return std::nullopt;
        return def_of(*e, err);
    }

    // {"project":..,"instance":..,"def_gen":<current>,"entries":[newest `limit`
    // index lines, oldest first]}. Reads only those lines (per-target offsets).
    std::string entries_json(const std::string& project, const std::string& target, size_t limit) const {
        std::vector<uint64_t> offs;
        uint64_t cur = 0;
        {
            std::lock_guard lock(mu_);
            const auto k = key_(project, target);
            if (auto it = lines_.find(k); it != lines_.end()) {
                const auto& v = it->second;
                for (size_t i = v.size() - std::min(limit, v.size()); i < v.size(); ++i) offs.push_back(v[i].second);
            }
            if (auto it = head_.find(k); it != head_.end()) cur = it->second.def_gen;
        }
        std::string out = "{\"def_gen\":" + std::to_string(cur) + ",\"entries\":[";
        bool first = true;
        for (auto& l : read_lines_(offs)) {
            if (!first) out += ',';
            first = false;
            out += l;
        }
        return out + "]}";
    }

    // Instances used by `workflows` got new def generations (`causes`): give each
    // workflow ONE new wf_gen. Memory only: `lines` (one workflows.jsonl line per
    // workflow, whose `used` maps the generation to the current defs) is what
    // append_workflows puts on disk. `workflows`: name -> its use-trace. On a failed
    // reservation `gens` holds 0 and `lines` is empty.
    struct Dep { std::string instance; bool retired = false; };   // retired: that instance is gone (§1.2)
    struct Cause { std::string instance; uint64_t def_gen = 0; };
    struct WfBump {
        std::map<std::string, uint64_t> gens;
        std::string lines, error;
    };
    WfBump reserve_workflows(const std::string& project, int64_t script_generation,
                             const std::map<std::string, std::vector<Dep>>& workflows,
                             const std::vector<Cause>& causes) {
        std::lock_guard lock(mu_);
        WfBump b;
        const uint64_t first = take_(wf_gen_, workflows.size(), b.error);
        uint64_t next = first;
        for (auto& [w, used] : workflows) b.gens[w] = first ? next++ : 0;
        if (!first) return b;
        for (auto& [w, used] : workflows) {
            auto doc = yyjson_mut_doc_new(nullptr);
            auto obj = yyjson_mut_obj(doc);
            yyjson_mut_doc_set_root(doc, obj);
            yyjson_mut_obj_add_strcpy(doc, obj, "workflow", w.c_str());
            yyjson_mut_obj_add_uint(doc, obj, "wf_gen", b.gens[w]);
            yyjson_mut_obj_add_sint(doc, obj, "script_generation", script_generation);
            auto arr = yyjson_mut_arr(doc);
            for (auto& n : used) {
                // A retired dependency is not the instance that has its name now.
                auto it = n.retired ? head_.end() : head_.find(key_(project, n.instance));
                auto u = yyjson_mut_arr_add_obj(doc, arr);
                yyjson_mut_obj_add_strcpy(doc, u, "instance", n.instance.c_str());
                yyjson_mut_obj_add_uint(doc, u, "def_gen", it == head_.end() ? 0 : it->second.def_gen);
                add_hash_(doc, u, "hash", it == head_.end() ? std::string() : it->second.hash);
                if (n.retired) yyjson_mut_obj_add_bool(doc, u, "retired", true);
            }
            yyjson_mut_obj_add_val(doc, obj, "used", arr);
            auto whys = yyjson_mut_arr(doc);
            yyjson_mut_val* why = nullptr;
            for (auto& c : causes) {
                why = yyjson_mut_obj(doc);
                yyjson_mut_obj_add_strcpy(doc, why, "instance", c.instance.c_str());
                yyjson_mut_obj_add_uint(doc, why, "def_gen", c.def_gen);
                if (causes.size() > 1) yyjson_mut_arr_append(whys, why);
            }
            if (causes.size() > 1) yyjson_mut_obj_add_val(doc, obj, "causes", whys);
            else if (why) yyjson_mut_obj_add_val(doc, obj, "cause", why);
            yyjson_mut_obj_add_strcpy(doc, obj, "project", project.c_str());
            yyjson_mut_obj_add_sint(doc, obj, "ts", wall_ms());
            yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
            if (!b.lines.empty()) b.lines += '\n';
            b.lines += detail::write(doc);
            yyjson_mut_doc_free(doc);
        }
        return b;
    }
    // One open + flush for the whole bump. Returns the error, "" = written.
    std::string append_workflows(const WfBump& b) {
        if (!b.error.empty() || b.lines.empty()) return b.error;
        std::lock_guard lock(mu_);
        try { detail::append_line(dir_ / "workflows.jsonl", b.lines); }
        catch (const std::exception& ex) { return ex.what(); }
        return {};
    }

    // Script swap: archive the snapshot taken before the compile (once per hash),
    // hash the DLL, append scripts.jsonl and the `main` workflows.jsonl entry.
    // The file copy runs outside the history mutex.
    // `workflows`: the names the new script declares (P2b-1); one workflows.jsonl
    // line per workflow, each with its own generation from the shared counter.
    // `used` stays empty: a swap resets every use-trace.
    Script record_script(const std::string& project, int64_t script_generation, const SourceSnapshot& src,
                         const fs::path& dll, const std::string& principal,
                         const std::vector<std::string>& workflows = {"main"}) {
        Script s;
        std::error_code ec;
        s.source_hash = src.hash;
        if (!s.source_hash.empty()) {
            auto dest = dir_ / "scripts" / s.source_hash;
            if (!fs::exists(dest, ec)) {
                auto tmp = dest;
                tmp += "." + unique_() + ".tmp";
                fs::remove_all(tmp, ec);
                for (auto& [rel, bytes] : src.files) {
                    auto f = tmp / rel;
                    auto part = f;
                    part += ".part";
                    detail::write_durable(f, part, bytes);
                }
                fs::create_directories(tmp);
                fs::rename(tmp, dest, ec);
                if (ec) {
                    std::error_code ec2;
                    fs::remove_all(tmp, ec2);
                    if (!fs::exists(dest, ec2)) throw std::runtime_error("archive rename failed: " + ec.message());
                } else {
                    s.archived = true;
                }
            }
        }
        if (!dll.empty() && fs::is_regular_file(dll, ec)) s.dll_hash = sha256::sha256_file(detail::u8(dll));

        std::lock_guard lock(mu_);
        // Reserve BEFORE the individually fallible appends below (#7): a failed
        // append leaves a gap in wf_gen, never a reused number.
        std::string err;
        uint64_t next = take_(wf_gen_, workflows.size(), err);
        if (!err.empty()) throw std::runtime_error(err);
        for (auto& w : workflows) s.wf_gens[w] = next++;
        if (auto it = s.wf_gens.find("main"); it != s.wf_gens.end()) s.wf_gen = it->second;
        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        const auto ts = wall_ms();
        yyjson_mut_obj_add_sint(doc, obj, "script_generation", script_generation);
        yyjson_mut_obj_add_strcpy(doc, obj, "project", project.c_str());
        auto srcpath = detail::u8(src.source);
        yyjson_mut_obj_add_strcpy(doc, obj, "source", srcpath.c_str());
        add_hash_(doc, obj, "source_hash", s.source_hash);
        add_hash_(doc, obj, "dll_hash", s.dll_hash);
        yyjson_mut_obj_add_bool(doc, obj, "archived", s.archived);
        yyjson_mut_obj_add_strcpy(doc, obj, "principal", principal.c_str());
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
        std::string script_line = detail::write(doc);
        yyjson_mut_doc_free(doc);

        std::string wf_lines;
        for (auto& w : workflows) {
            doc = yyjson_mut_doc_new(nullptr);
            obj = yyjson_mut_obj(doc);
            yyjson_mut_doc_set_root(doc, obj);
            yyjson_mut_obj_add_strcpy(doc, obj, "workflow", w.c_str());
            yyjson_mut_obj_add_uint(doc, obj, "wf_gen", s.wf_gens[w]);
            yyjson_mut_obj_add_sint(doc, obj, "script_generation", script_generation);
            yyjson_mut_obj_add_val(doc, obj, "used", yyjson_mut_arr(doc));
            yyjson_mut_obj_add_strcpy(doc, obj, "project", project.c_str());
            yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
            yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
            if (!wf_lines.empty()) wf_lines += '\n';
            wf_lines += detail::write(doc);
            yyjson_mut_doc_free(doc);
        }

        detail::append_line(dir_ / "scripts.jsonl", script_line);
        if (!wf_lines.empty()) detail::append_line(dir_ / "workflows.jsonl", wf_lines);
        return s;
    }

private:
    static constexpr uint64_t kBlock = 256;
    struct Counter { uint64_t n = 0, limit = 0; };   // last used; end of the durable block

    void write_marks_(uint64_t def_end, uint64_t wf_end) {
        const auto file = dir_ / "gens.json";
        auto tmp = file;
        tmp += "." + unique_() + ".tmp";
        detail::write_durable(file, tmp, "{\"def_gen\":" + std::to_string(def_end) +
                                         ",\"wf_gen\":" + std::to_string(wf_end) + "}");
        gen_.limit = def_end;
        wf_gen_.limit = wf_end;
    }
    // The first of `count` new numbers, or 0 + err when no block can be reserved.
    uint64_t take_(Counter& c, size_t count, std::string& err) {
        if (c.n + count > c.limit) {
            auto end = [&](Counter& x) { return &x == &c ? x.n + count + kBlock : x.limit; };
            try { write_marks_(end(gen_), end(wf_gen_)); }
            catch (const std::exception& ex) { err = std::string("no generation reserved: ") + ex.what(); return 0; }
        }
        const uint64_t first = c.n + 1;
        c.n += count;
        return first;
    }

    static std::string key_(const std::string& project, const std::string& target) {
        return project + '\x1f' + target;
    }

    std::string unique_() {
        return boot_id_ + "-" + std::to_string(++tmp_seq_);
    }

    // Content-addressed put: an existing blob is trusted only if its bytes still
    // hash to the name; a missing or corrupt one is rewritten.
    void put_blob_(const std::string& hash, const std::string& bytes) {
        const auto file = dir_ / "defs" / (hash + ".json");
        if (auto have = detail::read_file(file); have && sha256::sha256_bytes(have->data(), have->size()) == hash) return;
        std::error_code ec;
        if (fs::is_regular_file(file, ec))
            std::fprintf(stderr, "[xinsp2] config history: rewriting corrupt def %s\n", hash.c_str());
        auto tmp = file;
        tmp += "." + unique_() + ".tmp";
        detail::write_durable(file, tmp, bytes);
    }

    std::vector<std::string> read_lines_(const std::vector<uint64_t>& offs) const {
        std::vector<std::string> out;
        if (offs.empty()) return out;
        std::ifstream in(dir_ / "index.jsonl", std::ios::binary);
        for (auto at : offs) {
            in.clear();
            in.seekg((std::streamoff)at);
            std::string l;
            if (std::getline(in, l)) out.push_back(std::move(l));
        }
        return out;
    }

    static void add_hash_(yyjson_mut_doc* doc, yyjson_mut_val* obj, const char* key, const std::string& h) {
        if (h.empty()) yyjson_mut_obj_add_null(doc, obj, key);
        else yyjson_mut_obj_add_strcpy(doc, obj, key, h.c_str());
    }

    static std::string line_(const Entry& e) {
        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_uint(doc, obj, "def_gen", e.def_gen);
        yyjson_mut_obj_add_strcpy(doc, obj, "project", e.project.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "instance", e.instance.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "plugin", e.plugin.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "op", e.op.c_str());
        add_hash_(doc, obj, "hash", e.hash);
        yyjson_mut_obj_add_strcpy(doc, obj, "layer", e.layer.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "principal", e.principal.c_str());
        yyjson_mut_obj_add_sint(doc, obj, "ts", e.ts);
        yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", e.boot_id.c_str());
        yyjson_mut_obj_add_bool(doc, obj, "persisted", e.persisted);
        if (!e.from.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "from", e.from.c_str());
        std::string out = detail::write(doc);
        yyjson_mut_doc_free(doc);
        return out;
    }

    static bool parse_(std::string_view line, Entry& e) {
        yyjson_doc* d = yyjson_read(line.data(), line.size(), 0);
        if (!d) return false;
        auto root = yyjson_doc_get_root(d);
        auto str = [&](const char* k) {
            auto v = yyjson_obj_get(root, k);
            return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string();
        };
        e.def_gen = yyjson_get_uint(yyjson_obj_get(root, "def_gen"));
        e.project = str("project");
        e.instance = str("instance");
        e.plugin = str("plugin");
        e.op = str("op");
        e.hash = str("hash");
        e.principal = str("principal");
        e.boot_id = str("boot_id");
        e.from = str("from");
        e.layer = str("layer");
        if (e.layer.empty()) e.layer = "project";
        e.ts = yyjson_get_sint(yyjson_obj_get(root, "ts"));
        e.persisted = yyjson_get_bool(yyjson_obj_get(root, "persisted"));
        yyjson_doc_free(d);
        return e.def_gen && !e.instance.empty();
    }

    mutable std::mutex mu_;
    fs::path dir_;
    std::string boot_id_;
    Counter gen_, wf_gen_;   // def_gen, wf_gen
    std::atomic<uint64_t> tmp_seq_{0};
    bool open_ = false;
    detail::FileLock lock_;
    std::map<std::string, Entry> head_;
    std::map<std::string, std::vector<std::pair<uint64_t, uint64_t>>> lines_;   // key -> (def_gen, byte offset)
};

// The `config` audit record (one per choke-point call). old/new are embedded as
// JSON when they fit the cap, otherwise as a text prefix with truncated:true.
// `history_error`: the change went live but its history entry could not be
// written. `warning`: the change went live with a caveat (e.g. a def restore the
// plugin rejected).
struct Record {
    static constexpr size_t limit = 2048;
    int64_t ts = wall_ms();
    std::string boot_id, principal, project, target, plugin, op, from, error, history_error, warning;
    std::string layer = "project";   // P4a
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
        yyjson_mut_obj_add_strcpy(doc, obj, "project", project.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "target", target.c_str());
        if (!plugin.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "plugin", plugin.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "op", op.c_str());
        if (!from.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "from", from.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "layer", layer.c_str());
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
        if (!history_error.empty())
            yyjson_mut_obj_add_strncpy(doc, obj, "history_error", history_error.data(), std::min(history_error.size(), limit));
        if (!warning.empty())
            yyjson_mut_obj_add_strncpy(doc, obj, "warning", warning.data(), std::min(warning.size(), limit));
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
