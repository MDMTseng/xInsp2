#pragma once
//
// xi_assets.hpp — project assets on the host side: the content-addressed blob store, the
// `$asset` references in defs, and the xi.asset@1 plane (docs/internals/assets.md).
//
// A blob is a file named after the SHA-256 of its bytes and never changes. The human file
// <project>/assets/<name> is a copy of the newest version of a name; a def never reads it,
// it names the bytes: {"$asset":"models/det.onnx","sha256":"<64 hex>"}. The core knows
// nothing else about assets: no kinds, no media types.
//
// Lifetime: a blob that somebody pins is never deleted. Pins are held by the adapter of an
// instance for its live and its staged def, by a plugin through xi.asset@1, and by whoever
// writes or reads a blob right now. sweep() (the history's retention thread) deletes what
// is neither pinned nor needed, nor was pinned within kGrace.
//
// Files are hashed and copied in pieces, never loaded whole. Nothing here runs per frame.
// Lock order: Plane::mu_ -> Store::mu_, Store::adopt_mu_ -> Store::mu_. No file content is
// read or written under either mu_.

#include "xi_image_pool.hpp"
#include "xi_sha256.hpp"
#include "yyjson.h"

#include <algorithm>
#include <atomic>
#include <cctype>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <functional>
#include <map>
#include <mutex>
#include <optional>
#include <stdexcept>
#include <string>
#include <string_view>
#include <thread>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#include <windows.h>
#include <io.h>
#else
#include <fcntl.h>
#include <sys/stat.h>
#include <unistd.h>
#endif

namespace xi::assets {
namespace fs = std::filesystem;

inline constexpr const char* kRefKey = "$asset";
inline constexpr const char* kPinnedDir = ".pinned";   // <project>/assets/.pinned/<sha256>

inline std::string u8(const fs::path& p) { auto s = p.generic_u8string(); return {s.begin(), s.end()}; }
inline fs::path path_of(std::string_view s) { return fs::path(std::u8string(s.begin(), s.end())); }

inline bool is_sha(std::string_view s) {
    return s.size() == 64 && s.find_first_not_of("0123456789abcdef") == std::string_view::npos;
}

// A name is a relative path with `/`, the same on every system: no traversal, nothing
// Windows reserves or strips, no component that starts with a dot (those are the core's).
inline bool valid_name(std::string_view n, std::string& why) {
    const auto bad = [&](const char* w) { why = "bad asset name '" + std::string(n.substr(0, 200)) + "': " + w; return false; };
    if (n.empty()) return bad("empty");
    if (n.size() > 200) return bad("longer than 200 bytes");
    for (size_t i = 0; i < n.size(); ++i) {
        const unsigned char c = (unsigned char)n[i];
        if (c < 0x20 || c == 0x7f || std::strchr("\\:*?\"<>|", c)) return bad("a character that is not allowed in file names");
        const int more = c < 0x80 ? 0 : (c >= 0xc2 && c < 0xe0) ? 1 : (c >= 0xe0 && c < 0xf0) ? 2 : (c >= 0xf0 && c < 0xf5) ? 3 : -1;
        if (more < 0 || i + (size_t)more >= n.size() + (more == 0)) return bad("not UTF-8");
        for (int k = 1; k <= more; ++k) if (((unsigned char)n[i + (size_t)k] & 0xc0) != 0x80) return bad("not UTF-8");
        i += (size_t)more;
    }
    for (size_t at = 0; at <= n.size();) {
        const size_t end = (std::min)(n.find('/', at), n.size());
        const auto part = n.substr(at, end - at);
        if (part.empty()) return bad("an empty path component");
        if (part.front() == '.') return bad("a component that starts with a dot");
        if (part.back() == '.' || part.back() == ' ' || part.front() == ' ') return bad("a component that starts or ends with a space or ends with a dot");
        std::string stem(part.substr(0, part.find('.')));
        while (!stem.empty() && stem.back() == ' ') stem.pop_back();
        std::transform(stem.begin(), stem.end(), stem.begin(), [](unsigned char c) { return (char)std::toupper(c); });
        static const std::unordered_set<std::string> reserved = {"CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$", "CLOCK$"};
        // COM1..9 / LPT1..9, also with the superscript digits Windows takes for 1 2 3.
        const bool port = (stem.starts_with("COM") || stem.starts_with("LPT")) &&
                          ((stem.size() == 4 && stem[3] >= '1' && stem[3] <= '9') ||
                           (stem.size() == 5 && (stem.ends_with("\xc2\xb9") || stem.ends_with("\xc2\xb2") || stem.ends_with("\xc2\xb3"))));
        if (reserved.count(stem) || port) return bad("a device name Windows reserves");
        at = end + 1;
    }
    return true;
}

struct Ref {
    std::string name, sha256;
    bool operator==(const Ref&) const = default;
    bool operator<(const Ref& o) const { return std::tie(sha256, name) < std::tie(o.sha256, o.name); }
};

namespace detail {
inline std::string str(yyjson_val* o, const char* k) {
    auto v = yyjson_obj_get(o, k);
    return yyjson_is_str(v) ? std::string(yyjson_get_str(v), yyjson_get_len(v)) : std::string();
}
inline bool walk(yyjson_val* v, std::vector<Ref>& out, std::string& err) {
    size_t i, n;
    yyjson_val *k, *c;
    if (yyjson_is_arr(v)) {
        yyjson_arr_foreach(v, i, n, c) if (!walk(c, out, err)) return false;
        return true;
    }
    if (!yyjson_is_obj(v)) return true;
    if (yyjson_obj_get(v, kRefKey)) {
        Ref r{str(v, kRefKey), str(v, "sha256")};
        if (!valid_name(r.name, err)) return false;
        if (!is_sha(r.sha256)) {
            err = "the reference to asset '" + r.name + "' has no sha256 (64 lowercase hex digits; put_asset and get_asset give it)";
            return false;
        }
        if (std::find(out.begin(), out.end(), r) == out.end()) out.push_back(std::move(r));
        return true;
    }
    yyjson_obj_foreach(v, i, n, k, c) if (!walk(c, out, err)) return false;
    return true;
}
inline std::FILE* open(const fs::path& p, const char* mode) {
    std::FILE* f = nullptr;
#ifdef _WIN32
    const std::wstring m(mode, mode + std::strlen(mode));
    if (_wfopen_s(&f, p.c_str(), m.c_str()) != 0) f = nullptr;
#else
    f = std::fopen(p.c_str(), mode);
#endif
    return f;
}
// For reading. A file that is there but cannot be opened (a virus scanner, a copy in progress)
// is waited for, up to a second; then `busy`. Not there: nullptr at once.
inline std::FILE* open_read(const fs::path& p, bool* busy = nullptr) {
    for (int tries = 0;; ++tries) {
        if (std::FILE* f = open(p, "rb")) return f;
        std::error_code ec;
        if (fs::status(p, ec).type() == fs::file_type::not_found) return nullptr;
        if (tries == 50) { if (busy) *busy = true; return nullptr; }
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
    }
}
inline bool flush(std::FILE* f) {
    if (std::fflush(f) != 0) return false;
#ifdef _WIN32
    return _commit(_fileno(f)) == 0;
#else
    return ::fsync(::fileno(f)) == 0;
#endif
}
inline void set_read_only(const fs::path& p, bool on) {
    std::error_code ec;
    constexpr auto w = fs::perms::owner_write | fs::perms::group_write | fs::perms::others_write;
    if (on) fs::permissions(p, w, fs::perm_options::remove, ec);
    else fs::permissions(p, fs::perms::owner_write, fs::perm_options::add, ec);
}
// What tells one content of a file from the next without reading it: `change` is the time the
// system sets itself at every write, rename and attribute change. The modification time is
// no use here: a tool that restores a file puts the old one back.
struct Stamp {
    uint64_t size = 0, id = 0;
    int64_t change = 0;   // 0: this file system has none, so nothing can be remembered
    bool same(const Stamp& o) const { return change && size == o.size && id == o.id && change == o.change; }
};
inline std::optional<Stamp> stamp(const fs::path& p) {
    std::error_code ec;
    if (!fs::is_regular_file(p, ec)) return std::nullopt;
    Stamp s;
#ifdef _WIN32
    const HANDLE h = CreateFileW(p.c_str(), FILE_READ_ATTRIBUTES, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr, OPEN_EXISTING, 0, nullptr);
    if (h == INVALID_HANDLE_VALUE) return std::nullopt;
    FILE_BASIC_INFO b{};
    BY_HANDLE_FILE_INFORMATION i{};
    const bool ok = GetFileInformationByHandle(h, &i) && GetFileInformationByHandleEx(h, FileBasicInfo, &b, sizeof b);
    CloseHandle(h);
    if (!ok) return std::nullopt;
    s = {(uint64_t)i.nFileSizeHigh << 32 | i.nFileSizeLow, (uint64_t)i.nFileIndexHigh << 32 | i.nFileIndexLow, b.ChangeTime.QuadPart};
#else
    struct ::stat st {};
    if (::stat(p.c_str(), &st) != 0) return std::nullopt;
#ifdef __APPLE__
    s = {(uint64_t)st.st_size, (uint64_t)st.st_ino, (int64_t)st.st_ctimespec.tv_sec * 1000000000 + st.st_ctimespec.tv_nsec};
#else
    s = {(uint64_t)st.st_size, (uint64_t)st.st_ino, (int64_t)st.st_ctim.tv_sec * 1000000000 + st.st_ctim.tv_nsec};
#endif
#endif
    return s;
}
// While it lives nobody can write, replace or delete the file. Linux has no such lock: there
// the Stamp has to do.
class ReadLock {
public:
    ReadLock() = default;
#ifdef _WIN32
    explicit ReadLock(const fs::path& p) {
        for (int tries = 0; tries <= 50; ++tries) {   // like open_read()
            if (tries) std::this_thread::sleep_for(std::chrono::milliseconds(20));
            h_ = CreateFileW(p.c_str(), GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr);
            if (h_ != INVALID_HANDLE_VALUE) return;
            h_ = nullptr;
            if (const auto e = GetLastError(); e == ERROR_FILE_NOT_FOUND || e == ERROR_PATH_NOT_FOUND) return;
        }
    }
    ~ReadLock() { if (h_) CloseHandle(h_); }
    explicit operator bool() const { return h_ != nullptr; }
private:
    HANDLE h_ = nullptr;
public:
#else
    explicit ReadLock(const fs::path&) {}
    explicit operator bool() const { return false; }
    void* h_ = nullptr;
#endif
    ReadLock(ReadLock&& o) noexcept : h_(std::exchange(o.h_, nullptr)) {}
    ReadLock& operator=(ReadLock&& o) noexcept { std::swap(h_, o.h_); return *this; }
};
inline void discard(const fs::path& p) {
    std::error_code ec;
    set_read_only(p, false);
    fs::remove(p, ec);
}
} // namespace detail

// Every `$asset` reference in a JSON text, at any depth. False + err: one is malformed.
// A text that is not JSON has none.
inline bool refs_of(std::string_view json, std::vector<Ref>& out, std::string& err) {
    // `$` or `a`.. may be escaped: then only a parse can tell.
    if (json.find(kRefKey) == std::string_view::npos && json.find("\\u") == std::string_view::npos) return true;
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    if (!d) return true;
    const bool ok = detail::walk(yyjson_doc_get_root(d), out, err);
    yyjson_doc_free(d);
    return ok;
}
inline std::vector<Ref> refs_of(std::string_view json) {
    std::vector<Ref> out;
    std::string err;
    refs_of(json, out, err);
    return out;
}

class Store;

// While it lives, the blob is not deleted.
class Pin {
public:
    Pin() = default;
    Pin(Pin&& o) noexcept : s_(std::exchange(o.s_, nullptr)), sha_(std::move(o.sha_)) {}
    Pin& operator=(Pin&& o) noexcept { if (this != &o) { drop(); s_ = std::exchange(o.s_, nullptr); sha_ = std::move(o.sha_); } return *this; }
    ~Pin() { drop(); }
    inline void drop();
    const std::string& sha256() const { return sha_; }
    explicit operator bool() const { return s_ != nullptr; }
private:
    friend class Store;
    Store* s_ = nullptr;
    std::string sha_;
};
using Hold = std::vector<Pin>;   // of every asset one def names

class Store {
public:
    static constexpr size_t kPiece = 1u << 20;
    static constexpr std::chrono::seconds kGrace{600};

    // Test seams. Called after each step a crash could follow ("part", "stored", "copied",
    // "swept"); may throw.
    std::function<void(const char* step)> on_step;
    std::chrono::nanoseconds grace = kGrace;

    // `dir` belongs to this process alone (the history lock, or a private temp folder).
    void open(const fs::path& dir) {
        fs::create_directories(dir);
        std::error_code ec;
        for (fs::directory_iterator it(dir, ec), end; !ec && it != end; it.increment(ec)) {
            const auto n = u8(it->path().filename());
            if (n.ends_with(".tmp") || n.ends_with(".trash")) detail::discard(it->path());   // a crash left it
        }
        std::lock_guard lk(mu_);
        dir_ = dir;
        verified_.clear();
        touched_.clear();
    }
    bool ready() const { std::lock_guard lk(mu_); return !dir_.empty(); }
    fs::path dir() const { std::lock_guard lk(mu_); return dir_; }

    // Where the bytes of a reference are looked for when the store does not have them: an
    // assets folder of the open project (PluginManager sets it), one of this machine.
    void set_project(const fs::path& assets) { std::lock_guard lk(mu_); project_ = assets; }
    void set_machine(const fs::path& assets) { std::lock_guard lk(mu_); machine_ = assets; }

    // Files whose bytes are an encoding of the version they stand for (an exported bundle may
    // have some, xi.deploy/1 `encoded`): hash of the file -> hash of the decoded bytes. Such a
    // file counts as that version everywhere; `decode` writes it to `dst` when it is needed.
    struct Encoded { std::string sha256, encoding; };
    using DecodeFn = std::function<bool(const fs::path& src, const fs::path& dst, const Encoded& e, std::string& err)>;
    void set_encoded(std::unordered_map<std::string, Encoded> files, DecodeFn decode) {
        std::lock_guard lk(mu_);
        encoded_ = std::move(files);
        decode_ = std::move(decode);
        files_.clear();
    }

    Pin pin(const std::string& sha) {
        Pin p;
        std::lock_guard lk(mu_);
        ++pins_[sha];
        touch_(sha);
        p.s_ = this;
        p.sha_ = sha;
        return p;
    }

    // Bytes on their way in: a temp file in the store and their running hash.
    class Writer {
    public:
        explicit Writer(Store& s) : s_(s) {
            const auto dir = s.dir();
            if (dir.empty()) throw std::runtime_error("no asset store");
            tmp_ = dir / ("in-" + std::to_string(s.seq_.fetch_add(1)) + ".tmp");
            f_ = detail::open(tmp_, "wb");
            if (!f_) throw std::runtime_error("cannot create " + u8(tmp_));
        }
        ~Writer() { if (f_) std::fclose(f_); detail::discard(tmp_); }
        Writer(const Writer&) = delete;
        Writer& operator=(const Writer&) = delete;
        void add(const void* data, size_t n) {
            if (n && std::fwrite(data, 1, n, f_) != n) throw std::runtime_error("cannot write to the asset store (disk full?)");
            hash_.update(static_cast<const uint8_t*>(data), n);
            size_ += n;
        }
        uint64_t size() const { return size_; }
        // The blob, durable and pinned. `want`: the hash it must have ("" = any).
        Pin finish(const std::string& want = {}) {
            uint8_t h[32];
            hash_.finalize(h);
            const std::string sha = sha256::detail::to_hex(h);
            const bool ok = detail::flush(f_);
            const bool closed = std::fclose(std::exchange(f_, nullptr)) == 0;
            if (!ok || !closed) throw std::runtime_error("cannot write to the asset store (disk full?)");
            if (!want.empty() && sha != want) throw std::runtime_error("the content has sha256 " + sha + ", not " + want);
            s_.step_("part");
            return s_.adopt_(tmp_, sha);
        }
    private:
        Store& s_;
        fs::path tmp_;
        std::FILE* f_ = nullptr;
        sha256::detail::State hash_;
        uint64_t size_ = 0;
    };

    // Copy a file in. Throws.
    Pin import(const fs::path& file, const std::string& want = {}) {
        if (const auto e = encoding_(file)) return decode_file_(file, *e, want);
        return import_bytes_(file, want);
    }

    // SHA-256 of any file (an encoded one: of what it stands for), "" when it is not there, or
    // (`busy`) there but cannot be read. Hashed again only when its size or time changed since
    // this process last did.
    std::string file_sha(const fs::path& file, bool* busy = nullptr) {
        const auto sha = raw_sha_(file, busy);
        std::lock_guard lk(mu_);
        const auto it = encoded_.find(sha);
        return it == encoded_.end() ? sha : it->second.sha256;
    }

private:
    std::optional<Encoded> encoding_(const fs::path& file) {
        { std::lock_guard lk(mu_); if (encoded_.empty()) return std::nullopt; }
        const auto sha = raw_sha_(file, nullptr);
        std::lock_guard lk(mu_);
        const auto it = encoded_.find(sha);
        return it == encoded_.end() ? std::nullopt : std::optional(it->second);
    }
    Pin decode_file_(const fs::path& file, const Encoded& e, const std::string& want) {
        DecodeFn fn;
        fs::path tmp;
        { std::lock_guard lk(mu_); fn = decode_; tmp = dir_ / ("dec-" + std::to_string(seq_.fetch_add(1)) + ".tmp"); }
        struct Litter { fs::path p; ~Litter() { detail::discard(p); } } litter{tmp};
        std::string err;
        if (!want.empty() && want != e.sha256) throw std::runtime_error(u8(file) + " stands for another version");
        if (Pin have = pin(e.sha256); find(e.sha256, err)) return have;   // decoded before
        err.clear();
        if (!fn || !fn(file, tmp, e, err))
            throw std::runtime_error("cannot decode " + u8(file.filename()) + " (" + e.encoding + "): " + (err.empty() ? "no decoder" : err));
        return import_bytes_(tmp, e.sha256);   // what it gave is checked like any other bytes
    }
    Pin import_bytes_(const fs::path& file, const std::string& want) {
        std::FILE* f = detail::open_read(file);
        if (!f) throw std::runtime_error("cannot read " + u8(file));
        struct Close { std::FILE* f; ~Close() { std::fclose(f); } } close{f};
        Writer w(*this);
        std::vector<char> buf(kPiece);
        while (const size_t n = std::fread(buf.data(), 1, buf.size(), f)) w.add(buf.data(), n);
        if (std::ferror(f)) throw std::runtime_error("cannot read " + u8(file));
        return w.finish(want);
    }

    std::string raw_sha_(const fs::path& file, bool* busy) {
        const auto st = detail::stamp(file);
        if (!st) {
            std::error_code ec;
            if (busy && fs::status(file, ec).type() != fs::file_type::not_found) *busy = true;
            return {};
        }
        const auto key = u8(file);
        {
            std::lock_guard lk(mu_);
            if (auto it = files_.find(key); it != files_.end() && it->second.st.same(*st)) return it->second.sha;
        }
        const auto sha = hash_(file, busy);
        const auto after = detail::stamp(file);
        if (sha.empty() || !after || !after->same(*st)) return sha;   // it is being written: do not remember
        std::lock_guard lk(mu_);
        if (files_.size() > 4096) files_.clear();
        files_[key] = {*st, sha};
        return sha;
    }

public:
    // The blob's file, its bytes checked. While somebody pins the blob that is done once: the
    // file is held open so that nobody can change it (ReadLock). Without a pin nothing is
    // remembered, so whoever acquires it next gets bytes that were checked for him.
    // nullopt = it is not there, or damaged: `err` says which.
    std::optional<fs::path> find(const std::string& sha, std::string& err, uint64_t* size = nullptr) {
        const auto dir = this->dir();
        if (dir.empty()) { err = "no asset store"; return std::nullopt; }
        const auto p = dir / sha;
        const auto st = detail::stamp(p);
        if (!st) { err = "its content is not in the asset store"; return std::nullopt; }
        if (size) *size = st->size;
        {
            std::lock_guard lk(mu_);
            if (auto it = verified_.find(sha); it != verified_.end() && (it->second.lock || it->second.st.same(*st))) return p;
        }
        bool busy = false;
        detail::ReadLock lock(p);
        const auto have = hash_(p, &busy);
        if (busy) { err = "its file in the asset store is there but cannot be read (in use?)"; return std::nullopt; }
        if (have != sha) { err = "its content in the asset store is damaged (hash mismatch)"; return std::nullopt; }
        keep_verified_(sha, *st, std::move(lock));
        return p;
    }

    // Make the bytes of a reference available: from the store, else from the folders of the
    // project and the machine, where only a file with exactly this hash counts.
    std::optional<Pin> acquire(const Ref& r, std::string& err, fs::path* path = nullptr, uint64_t* size = nullptr) {
        Pin pin = this->pin(r.sha256);
        std::string why;
        auto p = find(r.sha256, why, size);
        fs::path from[2];
        { std::lock_guard lk(mu_); from[0] = project_; from[1] = machine_; }
        bool other = false, busy = false;
        for (int i = 0; i < 4 && !p && ready(); ++i) {
            const auto& root = from[i / 2];
            if (root.empty()) continue;
            const auto f = i % 2 ? root / path_of(r.name) : root / kPinnedDir / r.sha256;
            const auto have = file_sha(f, &busy);
            other = other || (!have.empty() && have != r.sha256);
            if (have != r.sha256) continue;
            try { import(f, r.sha256); p = find(r.sha256, why, size); }
            catch (const std::exception& e) { why = e.what(); }
        }
        if (!p) {
            err = "asset '" + r.name + "' (sha256 " + r.sha256.substr(0, 12) + "..) is not available: " + why +
                  (other ? "; the file of that name has other content" : "") +
                  (busy ? "; a file in the project or machine folder is there but cannot be read (in use?)" : "");
            return std::nullopt;
        }
        if (path) *path = *p;
        return pin;
    }
    // How many pins hold this blob now (tests / diagnostics).
    int pin_count(const std::string& sha) const {
        std::lock_guard lk(mu_);
        auto it = pins_.find(sha);
        return it == pins_.end() ? 0 : it->second;
    }
    // Every reference of a def. False + err = at least one is malformed or not available.
    bool hold(std::string_view def, Hold& out, std::string& err) {
        std::vector<Ref> refs;
        if (!refs_of(def, refs, err)) return false;
        Hold h;
        for (auto& r : refs) {
            auto p = acquire(r, err);
            if (!p) return false;
            h.push_back(std::move(*p));
        }
        out = std::move(h);
        return true;
    }

    // Copy a blob to `dest` (a temp file next to it, then a rename). Throws; `dest` is then
    // what it was.
    // `tmp_dir`: where the half-written file is, on the same volume (default: beside `dest`).
    void copy_to(const std::string& sha, const fs::path& dest, fs::path tmp_dir = {}) {
        std::string err;
        const auto src = find(sha, err);
        if (!src) throw std::runtime_error(err);
        fs::create_directories(dest.parent_path());
        if (tmp_dir.empty()) tmp_dir = dest.parent_path(); else fs::create_directories(tmp_dir);
        auto tmp = tmp_dir / (".xi-" + sha.substr(0, 16) + "-" + std::to_string(seq_.fetch_add(1)) + ".tmp");
        struct Litter { fs::path p; ~Litter() { if (!p.empty()) detail::discard(p); } } litter{tmp};
        {
            std::FILE* in = detail::open_read(*src);
            std::FILE* out = in ? detail::open(tmp, "wb") : nullptr;
            bool ok = in && out;
            std::vector<char> buf(kPiece);
            sha256::detail::State h;
            while (ok) {
                const size_t n = std::fread(buf.data(), 1, buf.size(), in);
                if (!n) { ok = !std::ferror(in); break; }
                h.update(reinterpret_cast<const uint8_t*>(buf.data()), n);
                ok = std::fwrite(buf.data(), 1, n, out) == n;
            }
            uint8_t d[32];
            h.finalize(d);
            ok = ok && sha256::detail::to_hex(d) == sha && detail::flush(out);
            if (in) std::fclose(in);
            if (out) ok = std::fclose(out) == 0 && ok;
            if (!ok) throw std::runtime_error("cannot write " + u8(dest));
        }
        step_("copied");
        fs::rename(tmp, dest);   // replaces
        litter.p.clear();
        if (const auto st = detail::stamp(dest)) {
            std::lock_guard lk(mu_);
            files_[u8(dest)] = {*st, sha};
        }
    }

    // ---- retention: one pass = begin_pass(), find out what is needed, sweep() --------
    void begin_pass() { std::lock_guard lk(mu_); pass_ = Clock::now(); }
    std::unordered_map<std::string, uint64_t> list() const {   // hash -> bytes
        std::unordered_map<std::string, uint64_t> out;
        const auto dir = this->dir();
        std::error_code ec, ec2;
        if (dir.empty()) return out;
        for (fs::directory_iterator it(dir, ec), end; !ec && it != end; it.increment(ec)) {
            const auto n = u8(it->path().filename());
            if (is_sha(n)) { const auto s = it->file_size(ec2); out[n] = ec2 ? 0 : s; }
        }
        if (ec) throw std::runtime_error("cannot list " + u8(dir) + ": " + ec.message());
        return out;
    }
    // Not deletable now, whatever the history says.
    bool in_use(const std::string& sha) const { std::lock_guard lk(mu_); return in_use_(sha); }
    template <class Needed>
    size_t sweep(Needed&& needed, const std::atomic<bool>* stop = nullptr) {
        size_t gone = 0;
        for (auto& [sha, bytes] : list()) {
            if (stop && *stop) break;
            if (needed(sha)) continue;
            fs::path trash;
            {
                std::lock_guard lk(mu_);
                if (in_use_(sha)) continue;
                trash = dir_ / (sha + ".trash");
                std::error_code ec;
                fs::rename(dir_ / sha, trash, ec);
                if (ec) continue;   // open somewhere: the next pass
                touched_.erase(sha);
            }
            detail::discard(trash);
            ++gone;
            step_("swept");
        }
        return gone;
    }

private:
    friend class Pin;
    using Clock = std::chrono::steady_clock;
    struct Known { detail::Stamp st; std::string sha; };
    struct Verified { detail::Stamp st; detail::ReadLock lock; };
#ifdef _WIN32
    static constexpr bool kLocks = true;
#else
    static constexpr bool kLocks = false;   // the Stamp alone
#endif
    void keep_verified_(const std::string& sha, const detail::Stamp& st, detail::ReadLock lock) {
        std::lock_guard lk(mu_);
        if (pins_.count(sha) && (lock || !kLocks)) verified_[sha] = {st, std::move(lock)};
    }

    static std::string hash_(const fs::path& p, bool* busy = nullptr) {
        std::FILE* f = detail::open_read(p, busy);
        if (!f) return {};
        sha256::detail::State h;
        std::vector<char> buf(kPiece);
        while (const size_t n = std::fread(buf.data(), 1, buf.size(), f)) h.update(reinterpret_cast<const uint8_t*>(buf.data()), n);
        const bool ok = !std::ferror(f);
        std::fclose(f);
        uint8_t out[32];
        h.finalize(out);
        return ok ? sha256::detail::to_hex(out) : std::string();
    }
    void step_(const char* s) { if (on_step) on_step(s); }
    void touch_(const std::string& sha) { touched_[sha] = Clock::now(); }
    bool in_use_(const std::string& sha) const {
        if (pins_.count(sha)) return true;
        auto it = touched_.find(sha);
        return it != touched_.end() && (it->second >= pass_ || Clock::now() - it->second < grace);
    }
    void unpin_(const std::string& sha) {
        std::lock_guard lk(mu_);
        touch_(sha);
        if (auto it = pins_.find(sha); it != pins_.end() && --it->second == 0) { pins_.erase(it); verified_.erase(sha); }
    }
    // A complete temp file becomes the blob. One that is there already stays when its bytes
    // are right, and is replaced when they are not.
    Pin adopt_(const fs::path& tmp, const std::string& sha) {
        Pin p = pin(sha);   // before looking: a sweep cannot take it from here on
        std::lock_guard one(adopt_mu_);   // two with the same bytes: the second finds the first's
        std::string err;
        if (find(sha, err)) return p;
        const auto dest = dir() / sha;
        std::error_code ec;
        if (fs::exists(dest, ec)) std::fprintf(stderr, "[xinsp2] asset store: replacing damaged %s\n", sha.c_str());
        detail::set_read_only(dest, false);
        detail::set_read_only(tmp, true);
        fs::rename(tmp, dest, ec);
        if (ec) throw std::runtime_error("cannot store the asset: " + ec.message());
#ifndef _WIN32
        if (int d = ::open(dest.parent_path().c_str(), O_RDONLY); d >= 0) { ::fsync(d); ::close(d); }
#endif
        // Hashed while it was written, into a file only this process knows.
        if (const auto st = detail::stamp(dest)) keep_verified_(sha, *st, detail::ReadLock(dest));
        step_("stored");
        return p;
    }

    std::mutex adopt_mu_;   // before mu_
    mutable std::mutex mu_;
    fs::path dir_, project_, machine_;
    std::atomic<uint64_t> seq_{1};
    std::unordered_map<std::string, int> pins_;
    std::unordered_map<std::string, Clock::time_point> touched_;   // last pinned or unpinned
    Clock::time_point pass_{};
    std::unordered_map<std::string, Verified> verified_;           // pinned blobs whose bytes were checked
    std::unordered_map<std::string, Known> files_;                 // other files: their last hash
    std::unordered_map<std::string, Encoded> encoded_;
    DecodeFn decode_;
};

inline void Pin::drop() { if (auto* s = std::exchange(s_, nullptr)) s->unpin_(sha_); }

// Leaked: adapters can still be destroyed during static destruction.
inline Store& store() { static Store* s = new Store(); return *s; }

// ---- xi.asset@1 --------------------------------------------------------------------
// One token per live plugin object, never reused. The adapter binds it when it adopts its
// owner id and binds a fresh one for a rebuild (reinit): the old object's token then opens
// nothing any more. What an object opened stays pinned until it closes it or the adapter
// goes away.
class Plane {
public:
    static Plane& instance() { static Plane* p = new Plane(); return *p; }

    // Queue {"name":"put_asset",..} as the instance `owner`. The service sets it
    // (xi.control@1); null: this host cannot write assets.
    using SubmitFn = int32_t (*)(ImagePoolOwnerId owner, const char* cmd, xi_control_done_fn done, void* ctx);
    std::atomic<SubmitFn> submit{nullptr};

    void bind(ImagePoolOwnerId owner) {
        std::lock_guard lk(mu_);
        if (auto it = token_.find(owner); it != token_.end()) owner_.erase(it->second);
        owner_[token_[owner] = ++next_] = owner;
    }
    // The object is gone (after its destructor).
    void forget(ImagePoolOwnerId owner) {
        std::vector<Open> gone;   // unpinned outside the lock
        std::lock_guard lk(mu_);
        if (auto it = token_.find(owner); it != token_.end()) { owner_.erase(it->second); token_.erase(it); }
        for (auto it = open_.begin(); it != open_.end();) {
            if (it->second.owner != owner) { ++it; continue; }
            gone.push_back(std::move(it->second));
            it = open_.erase(it);
        }
    }

    uint64_t self() {
        const auto o = ImagePool::current_owner();
        std::lock_guard lk(mu_);
        auto it = token_.find(o);
        return o && it != token_.end() ? it->second : 0;
    }
    int32_t open(uint64_t token, const char* name, const char* sha, uint64_t* handle) {
        if (!name || !sha || !handle) return XI_ASSET_EINVAL;
        *handle = 0;
        Ref r{name, sha};
        std::string err;
        if (!valid_name(r.name, err) || !is_sha(r.sha256)) return XI_ASSET_EINVAL;
        if (!owner_of_(token)) return XI_ASSET_ESTALE;
        Open o;
        auto pin = store().acquire(r, err, &o.path);
        if (!pin) { std::fprintf(stderr, "[xinsp2] %s\n", err.c_str()); return XI_ASSET_ENOENT; }
        o.pin = std::move(*pin);
        return add_(token, std::move(o), handle);
    }
    int32_t path(uint64_t handle, char* buf, int32_t len) {
        std::string p;
        {
            std::lock_guard lk(mu_);
            auto it = open_.find(handle);
            if (it == open_.end()) return 0;
            const auto s = it->second.path.u8string();
            p.assign(s.begin(), s.end());
        }
        if (!buf || len <= (int32_t)p.size()) return -(int32_t)(p.size() + 1);
        std::memcpy(buf, p.c_str(), p.size() + 1);
        return (int32_t)p.size();
    }
    int32_t close(uint64_t handle) {
        Open o;
        std::lock_guard lk(mu_);
        auto it = open_.find(handle);
        if (it == open_.end()) return XI_ASSET_ENOENT;
        o = std::move(it->second);
        open_.erase(it);
        return 0;
    }
    // `file` null: `data`. Stores the bytes on the calling thread, then queues the command
    // that makes them the newest version of `name`.
    int32_t put(uint64_t token, const char* name, const char* media, const void* data, int64_t n, const char* file,
                char* sha_out, uint64_t* handle, xi_control_done_fn done, void* ctx) {
        std::string err;
        if (!name || !valid_name(name, err) || !sha_out || !handle || (!file && (n < 0 || (n && !data)))) return XI_ASSET_EINVAL;
        *handle = 0;
        const auto owner = owner_of_(token);
        if (!owner) return XI_ASSET_ESTALE;
        auto fn = submit.load();
        if (!fn) return XI_ASSET_EHOST;
        Open o;
        try {
            if (file) o.pin = store().import(path_of(file));
            else {
                Store::Writer w(store());
                for (int64_t at = 0; at < n; at += (int64_t)Store::kPiece)
                    w.add(static_cast<const char*>(data) + at, (size_t)(std::min<int64_t>)(n - at, (int64_t)Store::kPiece));
                o.pin = w.finish();
            }
            auto p = store().find(o.pin.sha256(), err);
            if (!p) throw std::runtime_error(err);
            o.path = *p;
        } catch (const std::exception& e) {
            std::fprintf(stderr, "[xinsp2] put of asset '%s': %s\n", name, e.what());
            return XI_ASSET_EIO;
        }
        const std::string sha = o.pin.sha256();
        if (int32_t rc = add_(token, std::move(o), handle)) return rc;
        std::string cmd = "{\"name\":\"put_asset\",\"args\":{\"name\":" + quote_(name) + ",\"sha256\":\"" + sha + "\"";
        if (media && *media) cmd += ",\"media_type\":" + quote_(media);
        if (int32_t rc = fn(owner, (cmd + "}}").c_str(), done, ctx)) {
            close(*handle);
            *handle = 0;
            return rc == XI_CTRL_ESTALE ? XI_ASSET_ESTALE : XI_ASSET_EBUSY;
        }
        std::memcpy(sha_out, sha.c_str(), 65);
        return 0;
    }

private:
    struct Open { ImagePoolOwnerId owner = 0; Pin pin; fs::path path; };
    ImagePoolOwnerId owner_of_(uint64_t token) {
        std::lock_guard lk(mu_);
        auto it = owner_.find(token);
        return it == owner_.end() ? 0 : it->second;
    }
    // The object may have gone while the bytes were read: then nothing is kept for it.
    int32_t add_(uint64_t token, Open o, uint64_t* handle) {
        std::lock_guard lk(mu_);
        auto it = owner_.find(token);
        if (it == owner_.end()) return XI_ASSET_ESTALE;
        o.owner = it->second;
        open_[*handle = ++next_] = std::move(o);
        return 0;
    }
    static std::string quote_(const char* s) {
        yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
        char* t = yyjson_mut_val_write(yyjson_mut_str(d, s), YYJSON_WRITE_ALLOW_INVALID_UNICODE, nullptr);
        std::string out = t ? t : "\"\"";
        std::free(t);
        yyjson_mut_doc_free(d);
        return out;
    }
    std::mutex mu_;
    uint64_t next_ = 0;
    std::unordered_map<ImagePoolOwnerId, uint64_t> token_;
    std::unordered_map<uint64_t, ImagePoolOwnerId> owner_;
    std::unordered_map<uint64_t, Open> open_;
};

// Publish xi.asset@1 (before any plugin loads).
inline void install() {
    static const xi_asset_v1 iface = {
        []() -> uint64_t { return Plane::instance().self(); },
        [](uint64_t t, const char* n, const char* s, uint64_t* h) -> int32_t {
            try { return Plane::instance().open(t, n, s, h); } catch (...) { return XI_ASSET_EIO; }
        },
        [](uint64_t h, char* b, int32_t n) -> int32_t {
            try { return Plane::instance().path(h, b, n); } catch (...) { return 0; }
        },
        [](uint64_t h) -> int32_t { return Plane::instance().close(h); },
        [](uint64_t t, const char* n, const char* m, const void* d, int64_t len, const char* file, char* sha, uint64_t* h,
           xi_control_done_fn done, void* ctx) -> int32_t {
            try { return Plane::instance().put(t, n, m, d, len, file, sha, h, done, ctx); } catch (...) { return XI_ASSET_EIO; }
        }};
    ImagePool::asset_iface_slot().store(&iface, std::memory_order_release);
}

} // namespace xi::assets
