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
//   index.jsonl          {def_gen, session, project, instance, plugin, op, hash, layer, principal, ts, boot_id, persisted[, from][, key][, dll][, assets]}
//                        (dll = SHA-256 of the plugin build that held the def)
//   scripts.jsonl        {script_generation, project, source, source_hash, dll_hash, archived, ...}
//   scripts/<hash>/...   the script source tree, archived once per source hash
//   gens.json            {def_gen, wf_gen}: no generation above these was ever used
//   workflows.jsonl      {workflow, project, wf_gen, script_generation, session, mark,
//                         prev, used:[{instance, def_gen, hash[, retired]}][, cause | causes]}
//                        (one per workflow per script swap: used [] (traces reset); one per
//                        def change of a used instance: cause = that change; one per
//                        commit_group that changed several: causes = all of them)
//
// `session` is the project session: the first def_gen that could be issued after the
// project was opened. An open records every loaded instance again, so the entries of one
// session are the complete live config. `mark` is the last def_gen that still belongs to
// the workflow generation BEFORE this line. config_at() resolves a wf_gen with these two.
// `prev` is the workflow's generation before this one, whether or not its line could be
// written: a break in that chain, a def_gen named here that index.jsonl does not have, or
// an {unwritten, session, project, instance} line (an index write that failed, noted with
// the next one that worked) makes config_at() refuse instead of giving a partial config.
// All .jsonl files are append-only between retention passes; open() truncates an
// unterminated (torn) last line before anything is appended. A `persisted` flip is a
// new index line.
//
// Retention (start_retention): a background thread prunes at startup, then once an
// hour. A line goes when it is older than max_age_days, or, oldest first, while the
// store is over max_bytes. Always kept: the newest generation of every target, the
// newest line of every workflow, the newest script of every project and the script of
// every kept workflows.jsonl line. A def blob or script archive is deleted only when no
// kept line and no current head names it. The .jsonl files are rewritten first (tmp +
// fsync + rename), files are deleted after that: a crash at any point leaves at most
// unreferenced files, which the next pass removes. A pruned index.jsonl starts with one
// {pruned_to, project, instance} line per target that lost entries: the newest
// generation removed (no def_gen, so older backends skip it).
//
// Assets (xi_assets.hpp): a version of one is an entry of the target "$asset:<name>" whose
// def is a reference to it, {"$asset":name,"sha256":..,"size":..,"media_type":..}. An entry
// whose def names assets lists their hashes ("assets"), and their blobs (assets/<sha256>,
// the Store's) stay while such an entry stays, or somebody pins them. They are not part of
// max_bytes but have their own cap, max_asset_bytes: while the blobs are over it, the oldest
// asset versions go that no instance entry names and that are not the newest of their name.
// config_at() leaves the asset targets out: what a run used is what its defs name.

#include <xi/xi_assets.hpp>
#include <xi/xi_machine_override.hpp>   // project_id
#include <xi/xi_clock.hpp>
#include <xi/xi_sha256.hpp>
#include <yyjson.h>
#include <algorithm>
#include <atomic>
#include <cctype>
#include <chrono>
#include <cmath>
#include <condition_variable>
#include <cstdint>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <functional>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <sstream>
#include <stdexcept>
#include <string>
#include <string_view>
#include <thread>
#include <unordered_map>
#include <unordered_set>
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

inline std::FILE* open_write(const fs::path& p) {
    std::FILE* f = nullptr;
#ifdef _WIN32
    if (_wfopen_s(&f, p.c_str(), L"wb") != 0) f = nullptr;
#else
    f = std::fopen(p.c_str(), "wb");
#endif
    return f;
}

inline bool flush_to_disk(std::FILE* f) {
    if (std::fflush(f) != 0) return false;
#ifdef _WIN32
    return _commit(_fileno(f)) == 0;
#else
    return ::fsync(::fileno(f)) == 0;
#endif
}

// Write `bytes` to `tmp`, flush + close with error checks, then rename onto
// `file` (replacing it). Throws on any failure; the tmp file never survives one.
inline void write_durable(const fs::path& file, const fs::path& tmp, std::string_view bytes) {
    fs::create_directories(file.parent_path());
    std::error_code ec;
    {
        std::FILE* f = open_write(tmp);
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
using xi::override_::project_id;

inline constexpr std::string_view kAssetTarget = "$asset:";   // + the asset's name
inline bool is_asset_target(std::string_view t) { return t.starts_with(kAssetTarget); }

struct Entry {
    uint64_t def_gen = 0;
    std::string project, instance, plugin, op, hash, principal, boot_id, from;
    std::string layer = "project";   // P4a: "project" | "machine" | "both" (which layer the change wrote)
    int64_t ts = 0;
    uint64_t session = 0;            // P4b: the project session (0: an older backend wrote the entry)
    bool persisted = false;
    std::string key;                 // xi::InstanceInfo::key(): who the instance is, whatever its name; "" = its name
    const std::string& id() const { return key.empty() ? instance : key; }
    std::string dll;                 // SHA-256 of the plugin DLL the instance ran; "" = no plugin / unknown
    std::vector<std::string> assets; // SHA-256 of every asset the def names
};

// How long the history is kept; 0 = no bound.
struct Retention {
    int64_t  max_age_days = 365;
    uint64_t max_bytes = 1ull << 30;
    uint64_t max_asset_bytes = 20ull << 30;
};

// The optional "history":{"max_age_days":N,"max_bytes":N,"max_asset_bytes":N} of <machine-dir>/events.json
// (the other keys belong to the event journal). False + err = `r` unchanged.
inline bool load_retention(const fs::path& file, Retention& r, std::string& err) {
    std::error_code ec;
    if (!fs::exists(file, ec)) return true;
    auto text = detail::read_file(file);
    yyjson_doc* d = text ? yyjson_read(text->data(), text->size(), 0) : nullptr;
    auto root = yyjson_doc_get_root(d);
    bool ok = yyjson_is_obj(root);
    if (!ok) err = "events.json: not a JSON object";
    auto h = yyjson_obj_get(root, "history");
    if (h && !yyjson_is_obj(h)) { ok = false; err = "events.json: history is not an object"; }
    Retention next = r;
    auto num = [&](const char* key, auto& out, double hi) {
        auto v = yyjson_obj_get(h, key);
        if (!v) return;
        const double n = yyjson_is_num(v) ? yyjson_get_num(v) : -1;
        if (n < 0 || n > hi || n != std::floor(n)) {
            ok = false;
            err = std::string("events.json: bad history.") + key;
        } else out = (std::remove_reference_t<decltype(out)>)n;
    };
    num("max_age_days", next.max_age_days, 1e6);
    num("max_bytes", next.max_bytes, 1e15);
    num("max_asset_bytes", next.max_asset_bytes, 1e15);
    yyjson_doc_free(d);
    if (ok) r = next;
    return ok;
}

class History {
public:
    History() = default;
    ~History() { stop_retention(); }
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
        ids_.clear();
        pruned_.clear();
        unwritten_.clear();
        wf_head_.clear();
        session_ = 0;
        if (!lock_.acquire(dir_ / "history.lock"))
            throw std::runtime_error("history directory " + detail::u8(dir_) +
                                     " is locked by another backend process");
        auto text = detail::load_repaired(dir_ / "index.jsonl");
        detail::for_each_line(text, [&](std::string_view line, uint64_t at) {
            Entry e;
            if (!parse_(line, e)) {
                std::string key;
                if (uint64_t g = read_pruned_(line, key)) pruned_[key] = std::max(pruned_[key], g);
                else if (auto u = read_unwritten_(line, key); u.gen) unwritten_[key].push_back(u);
                return;
            }
            gen_.n = std::max(gen_.n, e.def_gen);
            const auto k = key_(e.project, e.instance);
            lines_[k].push_back({e.def_gen, at, e.session, id_(e.id())});
            auto& h = head_[k];
            if (e.def_gen >= h.def_gen) h = std::move(e);
        });
        auto wf = detail::load_repaired(dir_ / "workflows.jsonl");
        detail::for_each_line(wf, [&](std::string_view line, uint64_t) {
            if (yyjson_doc* d = yyjson_read(line.data(), line.size(), 0)) {
                yyjson_val* l = yyjson_doc_get_root(d);
                const uint64_t g = yyjson_get_uint(yyjson_obj_get(l, "wf_gen"));
                wf_gen_.n = std::max(wf_gen_.n, g);
                auto& h = wf_head_[key_(str_(l, "project"), str_(l, "workflow"))];
                h = std::max(h, g);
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
        session_ = gen_.n + 1;
        open_ = true;
    }
    // A project was opened, created or closed: what is recorded from here on is another
    // live config. Call it before the new project's first entry.
    void begin_session() {
        std::lock_guard lock(mu_);
        session_ = gen_.n + 1;
    }
    uint64_t session() const { std::lock_guard lock(mu_); return session_; }

    // Orderly end: the exact counters, then the directory lock. No commit after it.
    void close() {
        stop_retention();
        std::lock_guard lock(mu_);
        if (open_) {
            try { write_marks_(gen_.n, wf_gen_.n); }
            catch (const std::exception&) {}   // the reserved block stays: a gap, no reuse
        }
        lock_.release();
        open_ = false;
    }

    const fs::path& dir() const { return dir_; }

    // The newest entry of every asset of `project` (hash "" = it was deleted).
    std::vector<Entry> asset_heads(const std::string& project) const {
        std::vector<Entry> out;
        const auto prefix = key_(project, std::string(kAssetTarget));
        std::lock_guard lock(mu_);
        for (auto it = head_.lower_bound(prefix); it != head_.end() && it->first.starts_with(prefix); ++it) out.push_back(it->second);
        return out;
    }

    // The heads of `project` in the current session that name assets.
    std::vector<Entry> asset_users(const std::string& project) const {
        std::vector<Entry> out;
        const auto prefix = key_(project, {});
        std::lock_guard lock(mu_);
        for (auto it = head_.lower_bound(prefix); it != head_.end() && it->first.starts_with(prefix); ++it)
            if (it->second.session == session_ && !it->second.assets.empty() && !is_asset_target(it->second.instance))
                out.push_back(it->second);
        return out;
    }

    // Every target of `project` that has a def in the current session, with its plugin.
    // Not its assets.
    std::vector<std::pair<std::string, std::string>> live_targets(const std::string& project) const {
        std::vector<std::pair<std::string, std::string>> out;
        const auto prefix = key_(project, {});
        std::lock_guard lock(mu_);
        for (auto it = head_.lower_bound(prefix); it != head_.end() && it->first.starts_with(prefix); ++it)
            if (it->second.session == session_ && !it->second.hash.empty() && !is_asset_target(it->second.instance))
                out.emplace_back(it->second.instance, it->second.plugin);
        return out;
    }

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
                     const std::string& layer = "project", const std::string& dll = {}, const std::string& key = {}) {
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
        e.dll = dll;
        if (key != target) e.key = key;
        if (def) {
            e.hash = sha256::sha256_bytes(def->data(), def->size());
            for (auto& a : assets::refs_of(*def)) e.assets.push_back(a.sha256);
        }
        std::lock_guard lock(mu_);
        e.session = session_;
        const auto k = key_(project, target);
        if (!def && keep_hash) {
            auto it = head_.find(k);
            if (it != head_.end()) { e.hash = it->second.hash; e.assets = it->second.assets; }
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
        Pin pin(*this, r.e.hash);
        if (r.def) {
            try { put_blob_(r.e.hash, *r.def); }   // outside mu_: content-addressed, unique tmp
            catch (const std::exception& ex) {
                std::lock_guard lock(mu_);
                return lost_(r, std::string("def store: ") + ex.what());
            }
        }
        std::lock_guard lock(mu_);
        added_.insert(r.e.hash);
        added_assets_.insert(r.e.assets.begin(), r.e.assets.end());
        const auto k = key_(r.e.project, r.e.instance);
        try {
            lines_[k].push_back({r.e.def_gen, detail::append_line(dir_ / "index.jsonl", line_(r.e)), r.e.session, id_(r.e.id())});
        } catch (const std::exception& ex) { return lost_(r, std::string("index: ") + ex.what()); }
        try {
            for (; !unnoted_.empty(); unnoted_.pop_back()) detail::append_line(dir_ / "index.jsonl", unnoted_.back());
        } catch (const std::exception&) {}   // with the next one
        return {};
    }
    Commit commit(const std::string& project, const std::string& target, const std::string& plugin,
                  const std::string& op, const std::string& principal, const std::optional<std::string>& def,
                  bool persisted, const std::string& from = {}, bool keep_hash = false,
                  const std::string& layer = "project", const std::string& key = {}) {
        auto r = reserve(project, target, plugin, op, principal, def, persisted, from, keep_hash, layer, {}, key);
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
            lines_[k].push_back({flip.def_gen, detail::append_line(dir_ / "index.jsonl", line_(flip)), flip.session, id_(flip.id())});
            e.persisted = true;
            ++n;
        }
        return n;
    }

private:
    struct Pin;
    // The stored entry of `target` at generation `gen` (index lookup). `pin` gets its def
    // pinned in the same step: retention cannot delete it between the lookup and the read.
    std::optional<Entry> entry_at_(const std::string& project, const std::string& target, uint64_t gen,
                                   std::string& err, std::optional<Pin>& pin) {
        uint64_t at = 0;
        bool found = false;
        std::vector<std::string> lines;
        Entry e;
        bool parsed = false;
        {
            std::lock_guard lock(mu_);
            uint64_t pruned = 0;
            for (auto& l : lines_of_(project, target, &pruned))
                if (l.gen == gen) { at = l.at; found = true; break; }
            if (found) {
                lines = read_lines_({at});
                parsed = !lines.empty() && parse_(lines[0], e);
                if (parsed) pin.emplace(*this, e.hash, lock);
            } else if (gen <= pruned) {
                err = "generation " + std::to_string(gen) + " of '" + target + "' is no longer in the history: "
                      "entries up to generation " + std::to_string(pruned) + " were removed by the history retention";
                return std::nullopt;
            }
        }
        if (!found) {
            err = "no generation " + std::to_string(gen) + " for '" + target + "' in this project";
            return std::nullopt;
        }
        if (!parsed) { err = "index line for generation " + std::to_string(gen) + " unreadable"; return std::nullopt; }
        return e;
    }

public:
    std::optional<Entry> entry_at(const std::string& project, const std::string& target, uint64_t gen, std::string& err) {
        std::optional<Pin> pin;
        return entry_at_(project, target, gen, err, pin);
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

    // The stored def of `target` at `gen`; `plugin` gets the one it was recorded for.
    std::optional<std::string> def_at(const std::string& project, const std::string& target, uint64_t gen,
                                      std::string& err, std::string* plugin = nullptr) {
        std::optional<Pin> pin;
        auto e = entry_at_(project, target, gen, err, pin);
        if (!e) return std::nullopt;
        if (plugin) *plugin = e->plugin;
        if (on_def_lookup) on_def_lookup();
        return def_of(*e, err);
    }
    // Test seam: between the lookup and the read.
    std::function<void()> on_def_lookup;

    // {"project":..,"instance":..,"def_gen":<current>,"entries":[newest `limit`
    // index lines, oldest first]}. Reads only those lines (per-target offsets). The lines
    // of an instance are those of every name it had.
    std::string entries_json(const std::string& project, const std::string& target, size_t limit) const {
        std::vector<std::string> lines;
        uint64_t cur = 0;
        {
            std::lock_guard lock(mu_);
            const auto v = lines_of_(project, target);
            std::vector<uint64_t> offs;
            for (size_t i = v.size() - std::min(limit, v.size()); i < v.size(); ++i) offs.push_back(v[i].at);
            lines = read_lines_(offs);
            if (auto it = head_.find(key_(project, target)); it != head_.end()) cur = it->second.def_gen;
        }
        std::string out = "{\"def_gen\":" + std::to_string(cur) + ",\"entries\":[";
        bool first = true;
        for (auto& l : lines) {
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
    struct Cause {
        std::string instance;
        uint64_t def_gen = 0;
        bool script_wide = false;   // a script param or script-declared instance: no use-trace shows who reads it
    };
    struct WfBump {
        std::map<std::string, uint64_t> gens;
        std::string lines, error;
        std::vector<std::string> hashes;   // the defs `lines` names; pinned until append_workflows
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
        uint64_t mark = gen_.n;
        for (auto& c : causes) if (c.def_gen) mark = std::min(mark, c.def_gen - 1);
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
                if (it != head_.end()) { b.hashes.push_back(it->second.hash); ++pins_[it->second.hash]; }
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
            yyjson_mut_obj_add_uint(doc, obj, "session", session_);
            yyjson_mut_obj_add_uint(doc, obj, "mark", mark);
            yyjson_mut_obj_add_uint(doc, obj, "prev", std::exchange(wf_head_[key_(project, w)], b.gens[w]));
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
        for (auto& h : b.hashes) { added_.insert(h); unpin_(h); }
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
        Pin pin(*this, src.hash);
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
            yyjson_mut_obj_add_uint(doc, obj, "session", session_);
            yyjson_mut_obj_add_uint(doc, obj, "mark", gen_.n);   // the swap's own `$script` entry comes after it
            yyjson_mut_obj_add_uint(doc, obj, "prev", std::exchange(wf_head_[key_(project, w)], s.wf_gens[w]));
            yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
            yyjson_mut_obj_add_strcpy(doc, obj, "boot_id", boot_id_.c_str());
            if (!wf_lines.empty()) wf_lines += '\n';
            wf_lines += detail::write(doc);
            yyjson_mut_doc_free(doc);
        }

        added_.insert(s.source_hash);
        detail::append_line(dir_ / "scripts.jsonl", script_line);
        if (!wf_lines.empty()) detail::append_line(dir_ / "workflows.jsonl", wf_lines);
        return s;
    }

    // The complete config a run with (`workflow`, `gen`) had: the script and every
    // target that has a def (instances, "$param:<name>"), not only the traced ones.
    // For each target the newest entry of that project session up to the change that
    // ended the generation: a change of a traced instance or a param ends it, and an
    // untraced instance was not used before that change, or its use would have put it
    // in the trace. So ask AFTER the run, and the newest is the one it saw.
    // Complete or an error: whatever the history lost (a failed write, retention, a line
    // it cannot read) is an error when this generation may have needed it.
    struct ConfigAt {
        bool current = false;        // no later generation of this workflow
        int64_t script_generation = 0;
        std::string source, source_hash, dll_hash;   // of the script; hashes may be ""
        std::vector<Entry> targets;
    };
    std::optional<ConfigAt> config_at(const std::string& project, const std::string& workflow, uint64_t gen,
                                      std::string& err) const {
        ConfigAt out;
        const std::string name = "generation " + std::to_string(gen) + " of workflow '" + workflow + "'";
        std::lock_guard lock(mu_);
        uint64_t session = 0, until = UINT64_MAX;
        std::optional<uint64_t> prev;            // of the line after this generation's
        std::map<std::string, uint64_t> needs;   // target -> def_gen the line itself names
        std::string boot;
        bool found = false;
        out.current = true;
        scan_back_(dir_ / "workflows.jsonl", [&](yyjson_val* l) {
            if (str_(l, "workflow") != workflow || str_(l, "project") != project) return false;
            const uint64_t g = yyjson_get_uint(yyjson_obj_get(l, "wf_gen"));
            if (g > gen) {
                out.current = false;
                const uint64_t s = yyjson_get_uint(yyjson_obj_get(l, "session"));
                until = s ? yyjson_get_uint(yyjson_obj_get(l, "mark")) : UINT64_MAX;
                session = s;   // of the generation that followed; compared below
                yyjson_val* p = yyjson_obj_get(l, "prev");
                prev = yyjson_is_uint(p) ? yyjson_get_uint(p) : 0;
                return false;
            }
            found = g == gen;
            if (found) {
                const uint64_t s = yyjson_get_uint(yyjson_obj_get(l, "session"));
                if (session != s) until = UINT64_MAX;   // the project was opened again in between
                session = s;
                boot = str_(l, "boot_id");
                out.script_generation = yyjson_get_sint(yyjson_obj_get(l, "script_generation"));
                auto need = [&](yyjson_val* d) {
                    if (!yyjson_get_bool(yyjson_obj_get(d, "retired")))
                        needs[str_(d, "instance")] = yyjson_get_uint(yyjson_obj_get(d, "def_gen"));
                };
                size_t i, n;
                yyjson_val* d;
                yyjson_arr_foreach(yyjson_obj_get(l, "used"), i, n, d) need(d);
                yyjson_arr_foreach(yyjson_obj_get(l, "causes"), i, n, d) need(d);
                if ((d = yyjson_obj_get(l, "cause"))) need(d);
            }
            return true;
        });
        if (!found) { err = "no " + name + " in this project's history (never recorded, or pruned)"; return std::nullopt; }
        if (!session) { err = name + " was recorded by an older backend that did not mark project sessions"; return std::nullopt; }
        if (auto h = wf_head_.find(key_(project, workflow)); prev ? *prev != gen : h == wf_head_.end() || h->second != gen) {
            err = name + " is incomplete: the history does not have the generation after it (its write failed), "
                  "so what ended it is unknown";
            return std::nullopt;
        }
        bool script = false;
        scan_back_(dir_ / "scripts.jsonl", [&](yyjson_val* l) {
            if (yyjson_get_sint(yyjson_obj_get(l, "script_generation")) != out.script_generation ||
                str_(l, "boot_id") != boot || str_(l, "project") != project) return false;
            out.source = str_(l, "source");
            out.source_hash = str_(l, "source_hash");
            out.dll_hash = str_(l, "dll_hash");
            return script = true;
        });
        if (!script) { err = name + " is incomplete: its script is not in the history"; return std::nullopt; }
        std::map<std::string, uint64_t> at;   // target key -> generation; heads too, a failed write has no line
        std::vector<uint64_t> offs;
        const std::string prefix = project + '\x1f';
        const auto mine = [&](const std::string& k) { return k.compare(0, prefix.size(), prefix) == 0; };
        const auto asset = [&](const std::string& k) { return is_asset_target(std::string_view(k).substr(prefix.size())); };
        for (auto it = lines_.lower_bound(prefix); it != lines_.end() && mine(it->first); ++it) {
            if (asset(it->first)) continue;
            const Loc* best = nullptr;
            for (auto& l : it->second)
                if (l.session == session && l.gen <= until && (!best || l.gen >= best->gen)) best = &l;
            if (best) { at[it->first] = best->gen; offs.push_back(best->at); }
        }
        // `pruned_` has only the NEWEST generation removed per target. One newer than
        // `until` does not say that nothing older went, so it counts too.
        for (auto it = pruned_.lower_bound(prefix); it != pruned_.end() && mine(it->first); ++it) {
            if (asset(it->first)) continue;
            auto b = at.find(it->first);
            if (it->second < session || (b != at.end() && it->second <= b->second)) continue;
            err = name + " is no longer complete: the def of '" + it->first.substr(prefix.size()) +
                  "' was removed by the history retention";
            return std::nullopt;
        }
        for (auto it = unwritten_.lower_bound(prefix); it != unwritten_.end() && mine(it->first); ++it)
            for (auto& u : it->second) {
                if (asset(it->first)) break;
                auto b = at.find(it->first);
                if (u.session != session || u.gen > until || (b != at.end() && u.gen < b->second)) continue;
                err = name + " is incomplete: def generation " + std::to_string(u.gen) + " of '" +
                      it->first.substr(prefix.size()) + "' is not in the history (its write failed)";
                return std::nullopt;
            }
        for (auto& [target, g] : needs)
            if (auto b = at.find(prefix + target); g >= session && (b == at.end() || b->second < g)) {
                err = name + " is incomplete: def generation " + std::to_string(g) + " of '" + target +
                      "' is not in the history";
                return std::nullopt;
            }
        for (auto it = head_.lower_bound(prefix); it != head_.end() && mine(it->first); ++it) {
            auto& h = it->second;
            if (asset(it->first)) continue;
            if (h.session == session && h.def_gen <= until && h.def_gen > at[it->first]) {
                err = name + " is incomplete: def generation " + std::to_string(h.def_gen) + " of '" + h.instance +
                      "' is not in the history (its write failed)";
                return std::nullopt;
            }
        }
        const auto lines = read_lines_(offs);
        if (lines.size() != offs.size()) { err = "cannot read the index for " + name; return std::nullopt; }
        for (auto& l : lines) {
            Entry e;
            if (!parse_(l, e)) { err = "unreadable index line for " + name; return std::nullopt; }
            if (!e.hash.empty() && e.instance != "$script") out.targets.push_back(std::move(e));
        }
        return out;
    }

    // ---- retention -------------------------------------------------------------
    struct Pruned { size_t entries = 0, workflows = 0, scripts = 0, files = 0, assets = 0; };

    // Prune on a background thread: now, then every `every`. Call after open(). A failed
    // pass is logged and tried again next time.
    void start_retention(Retention r, std::chrono::milliseconds every = std::chrono::hours(1)) {
        stop_retention();
        retention_thread_ = std::thread([this, r, every] {
            for (;;) {
                try {
                    const auto p = prune(r);
                    if (p.entries + p.workflows + p.scripts + p.assets)
                        std::fprintf(stderr, "[xinsp2] config history: retention removed %zu index, %zu workflow and "
                                     "%zu script lines, %zu files, %zu asset blobs\n", p.entries, p.workflows, p.scripts, p.files, p.assets);
                } catch (const std::exception& e) {
                    std::fprintf(stderr, "[xinsp2] WARNING: config history retention: %s (tried again later)\n", e.what());
                }
                std::unique_lock lk(stop_mu_);
                if (stop_cv_.wait_for(lk, every, [&] { return stop_.load(); })) return;
            }
        });
    }
    void stop_retention() {
        if (!retention_thread_.joinable()) return;
        { std::lock_guard lk(stop_mu_); stop_ = true; }
        stop_cv_.notify_all();
        retention_thread_.join();
        stop_ = false;
    }

    // Test seams: called after each step a crash could follow; may fail the reading of a
    // file's metadata.
    std::function<void(const char* step)> on_prune_step;
    std::function<void(const fs::path&, std::error_code&)> on_stat;

    // One retention pass. Reading and rewriting run without the history mutex; it is
    // held only to take the file sizes, to swap a rewritten file in (plus what was
    // appended meanwhile) and for each single deletion.
    // Anything that cannot be read (but exists) ends the pass with an exception before
    // the first change: what it names is unknown.
    Pruned prune(const Retention& r, int64_t now = wall_ms()) {
        struct Line {
            int64_t ts = 0;
            bool keep = false;                 // whatever its age
            uint64_t gen = 0;                  // index.jsonl
            std::string key, script;           // what "newest" is counted per; the script generation
            std::vector<std::string> hashes;   // defs (scripts.jsonl: the source archive)
            std::vector<std::string> assets;
            bool version = false;              // index.jsonl: of an asset
            uint64_t bytes = 0;
        };
        enum { Index, Workflows, Scripts };
        Pruned out;
        const fs::path files[3] = {dir_ / "index.jsonl", dir_ / "workflows.jsonl", dir_ / "scripts.jsonl"};
        uint64_t size[3];
        std::unordered_set<std::string> heads;   // def hashes of the current heads
        std::unordered_set<std::string> used;    // assets an instance entry names
        std::unordered_set<std::string> needed;  // assets any kept entry names
        auto* const blobs = assets_;
        if (blobs) blobs->begin_pass();
        {
            std::lock_guard lock(mu_);
            added_.clear();
            added_assets_.clear();
            for (int i = 0; i < 3; ++i) {
                size[i] = size_of_(files[i]);
            }
            for (auto& [k, e] : head_) {
                heads.insert(e.hash);
                (is_asset_target(e.instance) ? needed : used).insert(e.assets.begin(), e.assets.end());
            }
        }
        if (blobs && asset_roots_) asset_roots_(used);
        std::vector<Line> lines[3];
        for (int i = 0; i < 3; ++i) {
            const auto text = read_prefix_(files[i], size[i]);
            size[i] = text.size();
            detail::for_each_line(text, [&](std::string_view line, uint64_t) {
                if (!stop_) lines[i].push_back(parse_line_<Line>(line, i == Index, i == Workflows));
            });
            if (stop_) return out;
            std::unordered_map<std::string, size_t> newest;
            std::map<std::pair<std::string, uint64_t>, int64_t> changed;   // a generation is as old as its change,
            for (size_t n = 0; n < lines[i].size(); ++n) {                 // not as its later persisted flip
                auto& l = lines[i][n];
                if (l.keep) continue;
                if (i == Index) l.ts = changed.try_emplace({l.key, l.gen}, l.ts).first->second;
                auto [it, first] = newest.try_emplace(l.key, n);
                if (!first && l.gen >= lines[i][it->second].gen) it->second = n;
            }
            for (auto& l : lines[i])
                if (!l.keep) l.keep = &l == &lines[i][newest[l.key]] ||
                                      (i == Index && l.gen == lines[i][newest[l.key]].gen);
        }
        std::unordered_map<std::string, uint64_t> defs, archives;   // on disk: hash -> bytes
        std::vector<fs::path> litter;                               // temp files of a crash
        scan_files_(defs, archives, litter);

        // Which lines and files stay when everything older than `cut` goes.
        struct Plan {
            std::vector<char> keep[3];
            std::unordered_set<std::string> defs, archives;
            uint64_t bytes = 0;
        };
        auto plan_for = [&](int64_t cut) {
            Plan p;
            std::unordered_set<std::string> scripts;
            for (int i : {Index, Workflows, Scripts}) {
                for (auto& l : lines[i]) {
                    const bool keep = l.keep || l.ts >= cut || (i == Scripts && scripts.count(l.script));
                    p.keep[i].push_back(keep);
                    if (!keep) continue;
                    p.bytes += l.bytes;
                    if (i == Workflows) scripts.insert(l.script);
                    for (auto& h : l.hashes) (i == Scripts ? p.archives : p.defs).insert(h);
                }
            }
            p.defs.insert(heads.begin(), heads.end());
            for (auto& h : p.defs) if (auto it = defs.find(h); it != defs.end()) p.bytes += it->second;
            for (auto& h : p.archives) if (auto it = archives.find(h); it != archives.end()) p.bytes += it->second;
            return p;
        };
        const int64_t cut = r.max_age_days > 0 ? now - r.max_age_days * 86400000 : INT64_MIN;
        Plan plan = plan_for(cut);
        if (r.max_bytes && plan.bytes > r.max_bytes) {
            // Over the cap: the earliest cut that gets below 90 % of it (the bytes kept only
            // shrink as the cut moves on), or the latest one when nothing does. The last
            // minutes always stay: a change that is live may still be writing its lines.
            std::vector<int64_t> cuts;
            for (auto& v : lines)
                for (auto& l : v) if (!l.keep && l.ts >= cut) cuts.push_back(std::min(l.ts + 1, now - kMinAgeMs));
            std::sort(cuts.begin(), cuts.end());
            cuts.erase(std::unique(cuts.begin(), cuts.end()), cuts.end());
            size_t lo = 0, hi = cuts.empty() ? 0 : cuts.size() - 1;
            while (lo < hi && !stop_) {
                const size_t mid = (lo + hi) / 2;
                if (plan_for(cuts[mid]).bytes <= r.max_bytes / 10 * 9) hi = mid; else lo = mid + 1;
            }
            if (!cuts.empty() && cuts[lo] > cut) plan = plan_for(cuts[lo]);
        }
        if (blobs) drop_asset_versions_(lines[Index], plan.keep[Index], used, needed, blobs->list(), r.max_asset_bytes, now);

        size_t* dropped[3] = {&out.entries, &out.workflows, &out.scripts};
        for (int i : {Workflows, Scripts, Index}) {
            if (stop_) return out;
            const auto n = std::count(plan.keep[i].begin(), plan.keep[i].end(), char(0));
            if (!n) continue;
            std::map<std::string, uint64_t> gone;   // target -> newest generation removed
            if (i == Index)
                for (size_t k = 0; k < lines[i].size(); ++k)
                    if (!plan.keep[i][k]) { auto& g = gone[lines[i][k].key]; g = std::max(g, lines[i][k].gen); }
            swap_lines_(files[i], size[i], plan.keep[i], i == Index ? &gone : nullptr);
            *dropped[i] = (size_t)n;
        }

        // Files last, each under the mutex: not one that a change names again or is
        // writing right now.
        auto remove = [&](const fs::path& p, const std::string& hash) {
            if (stop_) return;
            std::error_code ec;
            fs::path trash = p;
            trash += ".trash";
            {
                std::lock_guard lock(mu_);
                if (pins_.count(hash) || added_.count(hash)) return;
                fs::rename(p, trash, ec);
                if (ec) return;   // in use: the next pass
            }
            fs::remove_all(trash, ec);
            ++out.files;
            step_("file");
        };
        for (auto& [h, n] : defs) if (!plan.defs.count(h)) remove(dir_ / "defs" / (h + ".json"), h);
        for (auto& [h, n] : archives) if (!plan.archives.count(h)) remove(dir_ / "scripts" / h, h);
        for (auto& p : litter) { std::error_code ec; fs::remove_all(p, ec); }
        // Whoever names a blob pins it until the entry is written, and the Store keeps what was
        // pinned since the pass began: only older blobs that nothing names can go.
        if (blobs)
            out.assets = blobs->sweep([&](const std::string& sha) {
                if (needed.count(sha)) return true;
                std::lock_guard lock(mu_);
                return added_assets_.count(sha) != 0;
            }, &stop_);
        return out;
    }

    // The blobs retention looks after (the Store opened on <dir>/assets).
    // `roots`: adds what files outside the history name, and throws when it cannot tell.
    void set_assets(assets::Store* s, std::function<void(std::unordered_set<std::string>&)> roots = {}) {
        std::lock_guard lock(mu_);
        assets_ = s;
        asset_roots_ = std::move(roots);
    }

private:
    // `needed`: in, the assets of the heads; out, of every entry that stays. While the blobs
    // are over `cap`, the oldest versions go that nothing but their own entry names.
    template <class Line>
    static void drop_asset_versions_(const std::vector<Line>& lines, std::vector<char>& keep,
                                     std::unordered_set<std::string>& used, std::unordered_set<std::string>& needed,
                                     const std::unordered_map<std::string, uint64_t>& disk, uint64_t cap, int64_t now) {
        for (size_t i = 0; i < lines.size(); ++i)
            if (keep[i] && !lines[i].version) used.insert(lines[i].assets.begin(), lines[i].assets.end());
        for (size_t i = 0; i < lines.size(); ++i)
            if (keep[i] && lines[i].keep) used.insert(lines[i].assets.begin(), lines[i].assets.end());   // the newest of a name
        needed.insert(used.begin(), used.end());
        std::vector<size_t> old;
        for (size_t i = 0; i < lines.size(); ++i) {
            if (!keep[i] || !lines[i].version || lines[i].keep) continue;
            needed.insert(lines[i].assets.begin(), lines[i].assets.end());
            old.push_back(i);
        }
        uint64_t bytes = 0;
        const auto size = [&](const std::string& h) { auto it = disk.find(h); return it == disk.end() ? 0 : it->second; };
        for (auto& h : needed) bytes += size(h);
        if (!cap || bytes <= cap) return;
        std::stable_sort(old.begin(), old.end(), [&](size_t a, size_t b) { return lines[a].ts < lines[b].ts; });
        std::unordered_map<std::string, int> names;   // how many of them name a blob
        for (size_t i : old) for (auto& h : lines[i].assets) ++names[h];
        for (size_t i : old) {
            if (bytes <= cap || lines[i].ts > now - kMinAgeMs) break;
            bool frees = false;
            for (auto& h : lines[i].assets) frees = frees || !used.count(h);
            if (!frees) continue;
            keep[i] = 0;
            for (auto& h : lines[i].assets)
                if (--names[h] == 0 && !used.count(h)) { needed.erase(h); bytes -= std::min(bytes, size(h)); }
        }
    }

    static constexpr uint64_t kBlock = 256;
    static constexpr int64_t kMinAgeMs = 10 * 60 * 1000;

    void step_(const char* s) { if (on_prune_step) on_prune_step(s); }

    // While it lives, retention does not delete the file of `hash`.
    struct Pin {
        Pin(History& owner, std::string hash) : h(owner), s(std::move(hash)) {
            std::lock_guard lock(h.mu_);
            ++h.pins_[s];
        }
        ~Pin() {
            std::lock_guard lock(h.mu_);
            h.unpin_(s);
        }
        Pin(History& owner, std::string hash, std::lock_guard<std::mutex>&) : h(owner), s(std::move(hash)) {
            ++h.pins_[s];   // the caller holds mu_
        }
        Pin(const Pin&) = delete;
        Pin& operator=(const Pin&) = delete;
        History& h;
        std::string s;
    };
    void unpin_(const std::string& s) {
        if (auto it = pins_.find(s); it != pins_.end() && --it->second == 0) pins_.erase(it);
    }

    // Bytes of a history file, 0 when there is none. Throws when that cannot be told.
    uint64_t size_of_(const fs::path& f) const {
        std::error_code ec;
        const auto n = fs::file_size(f, ec);
        if (on_stat) on_stat(f, ec);
        if (!ec) return (uint64_t)n;
        if (ec == std::errc::no_such_file_or_directory) return 0;
        throw std::runtime_error("cannot read the size of " + detail::u8(f) + ": " + ec.message());
    }

    // One line of a history file as retention sees it. A line it does not understand
    // is kept, with every hash it seems to name.
    template <class Line>
    static Line parse_line_(std::string_view line, bool index, bool workflow) {
        Line l;
        l.bytes = line.size() + 1;
        yyjson_doc* d = yyjson_read(line.data(), line.size(), 0);
        auto root = yyjson_doc_get_root(d);
        if (!d)
            for (size_t i = 0, n = 0; i < line.size(); ++i) {
                n = std::isxdigit((unsigned char)line[i]) ? n + 1 : 0;
                if (n >= 64) { l.hashes.emplace_back(line.substr(i - 63, 64)); l.assets.push_back(l.hashes.back()); }
            }
        auto str = [](yyjson_val* o, const char* k) {
            auto v = yyjson_obj_get(o, k);
            return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string();
        };
        const auto project = str(root, "project");
        l.ts = yyjson_get_sint(yyjson_obj_get(root, "ts"));
        l.keep = !yyjson_is_int(yyjson_obj_get(root, "ts"));
        if (index) {
            l.gen = yyjson_get_uint(yyjson_obj_get(root, "def_gen"));
            l.keep = l.keep || !l.gen;
            l.key = key_(project, str(root, "instance"));
            l.hashes.push_back(str(root, "hash"));
            l.version = is_asset_target(str(root, "instance"));
            size_t i, n;
            yyjson_val* a;
            yyjson_arr_foreach(yyjson_obj_get(root, "assets"), i, n, a) if (yyjson_is_str(a)) l.assets.push_back(yyjson_get_str(a));
        } else {
            l.script = project + '\x1f' + str(root, "boot_id") + '\x1f' +
                       std::to_string(yyjson_get_sint(yyjson_obj_get(root, "script_generation")));
            l.key = workflow ? key_(project, str(root, "workflow")) : project;
            if (!workflow) l.hashes.push_back(str(root, "source_hash"));
            size_t i, n;
            yyjson_val* u;
            yyjson_arr_foreach(yyjson_obj_get(root, "used"), i, n, u) l.hashes.push_back(str(u, "hash"));
        }
        yyjson_doc_free(d);
        return l;
    }

    // The complete lines in the first `n` bytes of `file`.
    static std::string read_prefix_(const fs::path& file, uint64_t n) {
        std::string s((size_t)n, '\0');
        if (!n) return s;
        std::ifstream in(file, std::ios::binary);
        if (!in.read(s.data(), (std::streamsize)n)) throw std::runtime_error("cannot read " + detail::u8(file));
        const auto nl = s.rfind('\n');
        s.resize(nl == std::string::npos ? 0 : nl + 1);
        return s;
    }

    void scan_files_(std::unordered_map<std::string, uint64_t>& defs, std::unordered_map<std::string, uint64_t>& archives,
                     std::vector<fs::path>& litter) const {
        auto is_hash = [](std::string_view s) {
            return s.size() == 64 && s.find_first_not_of("0123456789abcdef") == std::string_view::npos;
        };
        auto scan = [&](const fs::path& dir, auto&& take) {
            std::error_code ec;
            for (fs::directory_iterator it(dir, ec), end; !ec && it != end && !stop_; it.increment(ec)) {
                const auto name = detail::u8(it->path().filename());
                if (take(*it, name)) continue;
                if (name.ends_with(".trash") ||
                    (name.ends_with(".tmp") && name.find("." + boot_id_ + "-") == std::string::npos))
                    litter.push_back(it->path());
            }
            if (ec && ec != std::errc::no_such_file_or_directory)
                throw std::runtime_error("cannot list " + detail::u8(dir) + ": " + ec.message());
        };
        scan(dir_ / "defs", [&](const fs::directory_entry& e, const std::string& name) {
            if (!name.ends_with(".json") || !is_hash(std::string_view(name).substr(0, name.size() - 5))) return false;
            defs[name.substr(0, 64)] = size_of_(e.path());
            return true;
        });
        scan(dir_ / "scripts", [&](const fs::directory_entry& e, const std::string& name) {
            if (!is_hash(name)) return false;
            uint64_t n = 0;
            std::error_code ec, ec2;
            for (fs::recursive_directory_iterator f(e.path(), ec), end; !ec && f != end; f.increment(ec))
                if (f->is_regular_file(ec2)) n += size_of_(f->path());
            if (ec || ec2) throw std::runtime_error("cannot read " + detail::u8(e.path()) + ": " + (ec ? ec : ec2).message());
            archives[name] = n;
            return true;
        });
    }

    // Replace `file` by its kept lines: its first `size` bytes are filtered here (one
    // `keep` per line); what was appended since is copied under the mutex, then fsync +
    // rename. `gone` (index.jsonl only): the newest generation removed per target.
    void swap_lines_(const fs::path& file, uint64_t size, const std::vector<char>& keep,
                     const std::map<std::string, uint64_t>* gone) {
        const auto text = read_prefix_(file, size);
        std::string body, marks;
        std::unordered_map<uint64_t, uint64_t> moved;   // old -> new offset in `body`
        std::map<std::string, uint64_t> pruned;
        size_t n = 0;
        detail::for_each_line(text, [&](std::string_view line, uint64_t at) {
            if (!keep.at(n++)) return;
            std::string key;
            if (gone && read_pruned_(line, key)) return;   // written anew below
            moved[at] = body.size();
            body.append(line);
            body += '\n';
        });
        if (gone) {
            { std::lock_guard lock(mu_); pruned = pruned_; }
            for (auto& [k, g] : *gone) pruned[k] = std::max(pruned[k], g);
            for (auto& [k, g] : pruned) marks += pruned_line_(k, g) + '\n';
        }
        auto tmp = file;
        tmp += ".prune.tmp";
        std::FILE* f = detail::open_write(tmp);
        if (!f) throw std::runtime_error("cannot create " + detail::u8(tmp));
        auto put = [&](const std::string& s) { return std::fwrite(s.data(), 1, s.size(), f) == s.size(); };
        bool ok = put(marks) && put(body) && detail::flush_to_disk(f);   // the bulk, not under the mutex
        step_("written");
        {
            std::lock_guard lock(mu_);
            if (ok) {
                std::ifstream in(file, std::ios::binary | std::ios::ate);
                const auto end = in ? (uint64_t)in.tellg() : 0;
                std::string tail(end > text.size() ? (size_t)(end - text.size()) : 0, '\0');
                in.seekg((std::streamoff)text.size());
                ok = in && in.read(tail.data(), (std::streamsize)tail.size()) && put(tail) && detail::flush_to_disk(f);
            }
            ok = (std::fclose(f) == 0) && ok;
            std::error_code ec;
            if (ok) fs::rename(tmp, file, ec);
            if (!ok || ec) {
                const std::string why = ok ? ec.message() : "write failed";
                fs::remove(tmp, ec);
                throw std::runtime_error("cannot rewrite " + detail::u8(file) + ": " + why);
            }
            if (gone) {
                pruned_ = std::move(pruned);
                for (auto it = lines_.begin(); it != lines_.end();) {
                    auto& v = it->second;
                    std::erase_if(v, [&](auto& l) { return l.at < text.size() && !moved.count(l.at); });
                    for (auto& l : v)
                        l.at = marks.size() + (l.at < text.size() ? moved[l.at] : l.at - text.size() + body.size());
                    it = v.empty() ? lines_.erase(it) : std::next(it);
                }
            }
        }
#ifndef _WIN32
        if (int d = ::open(file.parent_path().c_str(), O_RDONLY); d >= 0) { ::fsync(d); ::close(d); }
#endif
        step_("swapped");
    }

    static std::string pruned_line_(const std::string& key, uint64_t gen) {
        const auto sep = key.find('\x1f');
        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_uint(doc, obj, "pruned_to", gen);
        yyjson_mut_obj_add_strncpy(doc, obj, "project", key.data(), sep);
        yyjson_mut_obj_add_strcpy(doc, obj, "instance", key.c_str() + sep + 1);
        std::string out = detail::write(doc);
        yyjson_mut_doc_free(doc);
        return out;
    }
    // The generation of a {pruned_to, project, instance} line; 0 = another line.
    static uint64_t read_pruned_(std::string_view line, std::string& key) {
        if (!line.starts_with("{\"pruned_to\"")) return 0;
        yyjson_doc* d = yyjson_read(line.data(), line.size(), 0);
        auto root = yyjson_doc_get_root(d);
        const uint64_t gen = yyjson_get_uint(yyjson_obj_get(root, "pruned_to"));
        auto p = yyjson_obj_get(root, "project"), t = yyjson_obj_get(root, "instance");
        const bool ok = yyjson_is_str(p) && yyjson_is_str(t);
        if (ok) key = key_(yyjson_get_str(p), yyjson_get_str(t));
        yyjson_doc_free(d);
        return ok ? gen : 0;
    }
    struct Unwritten { uint64_t gen = 0, session = 0; };
    static Unwritten read_unwritten_(std::string_view line, std::string& key) {
        Unwritten u;
        if (!line.starts_with("{\"unwritten\"")) return u;
        if (yyjson_doc* d = yyjson_read(line.data(), line.size(), 0)) {
            auto root = yyjson_doc_get_root(d);
            u = {yyjson_get_uint(yyjson_obj_get(root, "unwritten")), yyjson_get_uint(yyjson_obj_get(root, "session"))};
            key = key_(str_(root, "project"), str_(root, "instance"));
            yyjson_doc_free(d);
        }
        return u;
    }
    // Under mu_: the entry of `r` did not reach the disk. Returns `why`.
    std::string lost_(const Reserved& r, std::string why) {
        unwritten_[key_(r.e.project, r.e.instance)].push_back({r.e.def_gen, r.e.session});
        auto doc = yyjson_mut_doc_new(nullptr);
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_uint(doc, obj, "unwritten", r.e.def_gen);
        yyjson_mut_obj_add_uint(doc, obj, "session", r.e.session);
        yyjson_mut_obj_add_strcpy(doc, obj, "project", r.e.project.c_str());
        yyjson_mut_obj_add_strcpy(doc, obj, "instance", r.e.instance.c_str());
        unnoted_.push_back(detail::write(doc));
        yyjson_mut_doc_free(doc);
        return why;
    }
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

    struct Loc { uint64_t gen = 0, at = 0, session = 0; uint32_t id = 0; };   // one index.jsonl line
    uint32_t id_(const std::string& id) { return ids_.try_emplace(override_::fold(id), (uint32_t)ids_.size()).first->second; }
    // Under mu_: the index lines of the instance that has the name `target` now (or had it
    // last), also from before a rename; oldest first. `pruned`: the newest generation of
    // it that retention removed.
    std::vector<Loc> lines_of_(const std::string& project, const std::string& target, uint64_t* pruned = nullptr) const {
        std::vector<Loc> out;
        const auto h = head_.find(key_(project, target));
        const std::string who = h == head_.end() ? target : h->second.id();
        const auto id = ids_.find(override_::fold(who));
        const auto gone = [&](const std::string& k) {
            if (auto p = pruned_.find(k); pruned && p != pruned_.end()) *pruned = std::max(*pruned, p->second);
        };
        gone(key_(project, target));
        gone(key_(project, who));
        if (id == ids_.end()) return out;
        const auto prefix = key_(project, {});
        for (auto it = lines_.lower_bound(prefix); it != lines_.end() && it->first.starts_with(prefix); ++it) {
            const auto n = out.size();
            for (auto& l : it->second) if (l.id == id->second) out.push_back(l);
            if (out.size() > n) gone(it->first);
        }
        std::stable_sort(out.begin(), out.end(), [](auto& a, auto& b) { return a.gen < b.gen; });
        return out;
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

    static std::string str_(yyjson_val* o, const char* k) {
        auto v = yyjson_obj_get(o, k);
        return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string();
    }
    // Newest line first, until `fn` returns true. Under mu_ (a retention pass replaces
    // the file). Reads only as far back as needed.
    template <class Fn>
    static void scan_back_(const fs::path& file, Fn&& fn) {
        std::ifstream in(file, std::ios::binary | std::ios::ate);
        if (!in) return;
        uint64_t pos = (uint64_t)in.tellg();
        std::string buf;   // the bytes from `pos` up to the last line handled
        bool done = false;
        const auto line = [&](std::string_view l) {
            yyjson_doc* d = l.empty() ? nullptr : yyjson_read(l.data(), l.size(), 0);
            if (!d) return;
            done = fn(yyjson_doc_get_root(d));
            yyjson_doc_free(d);
        };
        while (pos && !done) {
            const size_t n = (size_t)std::min<uint64_t>(pos, 256 * 1024);
            std::string block(n, '\0');
            pos -= n;
            in.seekg((std::streamoff)pos);
            if (!in.read(block.data(), (std::streamsize)n)) return;
            buf.insert(0, block);
            for (size_t nl; !done && (nl = buf.rfind('\n')) != std::string::npos; buf.resize(nl))
                line(std::string_view(buf).substr(nl + 1));
        }
        if (!done && !pos) line(buf);
    }

    // Under mu_: a retention pass moves the offsets.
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
        yyjson_mut_obj_add_uint(doc, obj, "session", e.session);
        yyjson_mut_obj_add_bool(doc, obj, "persisted", e.persisted);
        if (!e.from.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "from", e.from.c_str());
        if (!e.key.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "key", e.key.c_str());
        if (!e.dll.empty()) yyjson_mut_obj_add_strcpy(doc, obj, "dll", e.dll.c_str());
        if (!e.assets.empty()) {
            auto arr = yyjson_mut_obj_add_arr(doc, obj, "assets");
            for (auto& a : e.assets) yyjson_mut_arr_add_strcpy(doc, arr, a.c_str());
        }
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
        e.dll = str("dll");
        e.key = str("key");
        e.layer = str("layer");
        if (e.layer.empty()) e.layer = "project";
        e.ts = yyjson_get_sint(yyjson_obj_get(root, "ts"));
        e.session = yyjson_get_uint(yyjson_obj_get(root, "session"));
        e.persisted = yyjson_get_bool(yyjson_obj_get(root, "persisted"));
        size_t i, n;
        yyjson_val* a;
        yyjson_arr_foreach(yyjson_obj_get(root, "assets"), i, n, a) if (yyjson_is_str(a)) e.assets.push_back(yyjson_get_str(a));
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
    std::unordered_map<std::string, uint32_t> ids_;   // Entry::id(), as a number
    std::map<std::string, std::vector<Loc>> lines_;   // key -> its index.jsonl lines (byte offsets)
    uint64_t session_ = 0;
    std::map<std::string, uint64_t> pruned_;        // key -> newest generation removed by retention
    std::map<std::string, std::vector<Unwritten>> unwritten_;   // key -> index entries that could not be written
    std::vector<std::string> unnoted_;              // their lines, for the next write that works
    std::map<std::string, uint64_t> wf_head_;       // project + workflow -> its newest generation
    std::unordered_map<std::string, int> pins_;     // hash -> writers that need its file right now
    assets::Store* assets_ = nullptr;
    std::function<void(std::unordered_set<std::string>&)> asset_roots_;   // set before start_retention()
    std::unordered_set<std::string> added_assets_;  // the same of asset hashes
    std::unordered_set<std::string> added_;         // hashes named by lines appended since the last pass began
    std::thread retention_thread_;
    std::mutex stop_mu_;
    std::condition_variable stop_cv_;
    std::atomic<bool> stop_{false};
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
    uint64_t began_seq = 0;          // journal seq: a result published from here on may have seen the new value
    std::map<std::string, uint64_t> wf_gens;   // the new generation of every workflow it moved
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
        if (began_seq) yyjson_mut_obj_add_uint(doc, obj, "began_seq", began_seq);
        if (!wf_gens.empty()) {
            auto gens = yyjson_mut_obj_add_obj(doc, obj, "wf_gens");
            for (auto& [w, g] : wf_gens) yyjson_mut_obj_add(gens, yyjson_mut_strcpy(doc, w.c_str()), yyjson_mut_uint(doc, g));
        }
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
