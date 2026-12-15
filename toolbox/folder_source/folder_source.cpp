//
// folder_source.cpp — a SOURCE that emits image files from a folder or from a
// project testset asset (xi.testset/1, docs/contracts/testset.md) as
// xi.frame/1 packs. Every emitted pack is non-live input:
//
//   frame     xi/image blob (decoded by the xi.image.decode capability)
//   $origin   "inject"            (xi.origin/1 — sinks skip it)
//   $file     item path, relative to the folder / testset root, '/'-separated
//   $label    the testset label, only when one is known
//   index     i64 item index in this source's list
//
// A file that cannot be served (missing, unreadable, undecodable, invalid
// testset entry, no decoder loaded) still produces a sealed pack carrying the
// same metadata plus $fault (xi.fault/1), and the cursor advances past it, so
// one bad item cannot wedge a run.
//
// Item list:
//   * <path>/testset.json present (or `path` names it): the explicit `items`
//     list in file order; unlisted files on disk are ignored; a listed file
//     that is missing stays in the list (index alignment) and faults on emit.
//   * otherwise: every png/bmp/jpg/jpeg/tif/tiff file under <path>
//     (recursive), sorted by relative UTF-8 path, unlabeled.
//   * `pattern` (optional glob, '*' and '?', ASCII case-insensitive) narrows
//     either list: matched against the file name, or against the whole
//     relative path when the pattern contains '/'.
// A relative `path` resolves against the PROJECT folder (the parent of this
// instance's instances/<name>/ folder), so "assets/testsets/<name>" works as
// written; the backend's working directory is the fallback when there is none.
//
// Driving (all three share one cursor):
//   * pack door tick (process): emit the next item; an i64 `index` entry in
//     the tick pack emits that item instead (seek + emit).
//   * exchange: next, seek {index, emit?}, rewind, rescan, list {offset,
//     limit}, status/get_status, configure {path, pattern, loop, fps},
//     start/stop.
//   * timed mode: `fps` > 0 plus `start` runs a worker that emits at fps until
//     `stop`, fps -> 0, or the end of the list (loop off).
//
// Decode is the xi.image.decode capability (imgcodec); this plugin adds no
// decoder. Per frame: one file read, the decode, then adoption of the decoded
// blob into the emitted pack (@4 hosts copy). No preload, no cache.
//
// Threads: process/exchange/set_def are serialized by the host (the plugin is
// not reentrant); the timed worker is not, so the item list + cursor live
// under mu_ and an emission works on a shared_ptr snapshot of the list (a
// rescan mid-decode swaps the list without invalidating the in-flight item).
//

#include <xi/xi_abi.hpp>
#include <xi/xi_frame.hpp>          // xi.frame/1 `acq`
#include <xi/xi_contract.hpp>       // fault_json vocabulary (missing_input / wrong_type)
#include <xi/xi_pack_contract.hpp>  // kFrame, kOrigin, kOriginInject, kFault*
#include <xi/xi_thread.hpp>         // xi::spawn_worker — SEH-safe worker thread
#include "yyjson.h"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>
#include <thread>
#include <utility>
#include <vector>

namespace fs = std::filesystem;

namespace {

// ---- keys + limits ----------------------------------------------------------
// $file / $label are the xi.testset/1 correlation keys (docs/contracts/
// testset.md). They live here, not in xi_pack_contract.hpp: the core gives
// them no meaning.
constexpr const char* kFile  = "$file";
constexpr const char* kLabel = "$label";
constexpr const char* kIndex = "index";

constexpr std::string_view kTestsetSchema = "xi.testset/1";
constexpr std::string_view kTestsetPrefix = "xi.testset/";
constexpr const char*      kTestsetJson   = "testset.json";
constexpr const char*      kDecodeCap     = "xi.image.decode";

constexpr size_t  kMaxItems        = 1000000;      // list cap (huge folders)
constexpr int64_t kMaxFileBytes    = 1LL << 30;    // request bin entries are int32-sized
constexpr int64_t kMaxTestsetBytes = 64LL << 20;   // testset.json read cap
constexpr int64_t kListDefault     = 200;
constexpr int64_t kListMax         = 5000;
constexpr double  kMaxFps          = 1000.0;
constexpr size_t  kMaxWarnings     = 50;

// ---- UTF-8 <-> filesystem ---------------------------------------------------
// Every string this plugin handles (def values, testset.json, pack entries,
// replies) is UTF-8. std::filesystem::path(std::string) would read the bytes
// in the ANSI code page on Windows, so conversions go through char8_t.
fs::path u8path(std::string_view s) {
    return fs::path(std::u8string(reinterpret_cast<const char8_t*>(s.data()), s.size()));
}
std::string u8str(const fs::path& p) {   // generic form: '/' separators
    std::u8string u = p.generic_u8string();
    return std::string(reinterpret_cast<const char*>(u.data()), u.size());
}

char lower_ascii(char c) { return (c >= 'A' && c <= 'Z') ? char(c - 'A' + 'a') : c; }

// Length of the UTF-8 sequence starting with lead byte c (1 on a stray byte).
size_t u8len(unsigned char c) {
    if (c < 0x80) return 1;
    if ((c >> 5) == 0x6) return 2;
    if ((c >> 4) == 0xE) return 3;
    if ((c >> 3) == 0x1E) return 4;
    return 1;
}

// Glob with '*' (any run) and '?' (one code point); ASCII case-insensitive.
// Iterative single-star backtracking: linear-ish, no recursion.
bool glob_match(std::string_view pat, std::string_view s) {
    size_t p = 0, i = 0, star = std::string_view::npos, mark = 0;
    while (i < s.size()) {
        if (p < pat.size() && pat[p] == '?') {
            i = std::min(s.size(), i + u8len((unsigned char)s[i]));
            ++p;
        } else if (p < pat.size() && pat[p] == '*') {
            star = p++;
            mark = i;
        } else if (p < pat.size() && lower_ascii(pat[p]) == lower_ascii(s[i])) {
            ++p; ++i;
        } else if (star != std::string_view::npos) {
            p = star + 1;
            mark = std::min(s.size(), mark + u8len((unsigned char)s[mark]));
            i = mark;
        } else {
            return false;
        }
    }
    while (p < pat.size() && pat[p] == '*') ++p;
    return p == pat.size();
}

// `pattern` matches the file name, or the whole relative path if it has a '/'.
bool pattern_ok(const std::string& pattern, std::string_view rel) {
    if (pattern.empty()) return true;
    if (pattern.find('/') != std::string::npos) return glob_match(pattern, rel);
    const size_t slash = rel.rfind('/');
    return glob_match(pattern, slash == std::string_view::npos ? rel : rel.substr(slash + 1));
}

bool is_image_ext(const fs::path& p) {
    std::string e = u8str(p.extension());
    for (char& c : e) c = lower_ascii(c);
    return e == ".png" || e == ".bmp" || e == ".jpg" || e == ".jpeg" ||
           e == ".tif" || e == ".tiff";
}

// ---- the item list ------------------------------------------------------------
enum class ItemState : uint8_t { Ok, Missing, Invalid };

struct Item {
    std::string file;                  // $file: relative, '/'-separated UTF-8
    std::optional<std::string> label;  // $label (testset only)
    ItemState state = ItemState::Ok;
    std::string error;                 // why Invalid (empty otherwise)
    std::string acq;                   // JSON object: the item's `acq` ("" = none)
};

struct Index {
    std::string mode = "none";         // none | folder | testset
    fs::path    root;                  // folder / testset directory (resolved)
    std::string name, description;     // testset metadata
    std::vector<Item> items;
    size_t missing = 0, invalid = 0;
    bool truncated = false;
    std::string error;                 // set => no usable list
    std::vector<std::string> warnings;

    void warn(std::string w) {
        if (warnings.size() < kMaxWarnings) warnings.push_back(std::move(w));
    }
};

const char* state_name(ItemState s) {
    switch (s) {
        case ItemState::Missing: return "missing";
        case ItemState::Invalid: return "invalid";
        default:                 return "ok";
    }
}

bool regular_file(const fs::path& p) {
    std::error_code ec;
    return fs::is_regular_file(p, ec);
}

// A testset entry must stay inside the testset directory.
bool safe_relative(const fs::path& p) {
    if (p.empty() || p.has_root_name() || p.has_root_directory()) return false;
    for (const fs::path& part : p)
        if (part == "..") return false;
    return true;
}

void scan_folder(Index& ix, const std::string& pattern) {
    ix.mode = "folder";
    ix.name = u8str(ix.root.filename());
    std::error_code ec;
    fs::recursive_directory_iterator it(
        ix.root, fs::directory_options::skip_permission_denied, ec);
    if (ec) { ix.error = "cannot read folder"; return; }
    for (const fs::recursive_directory_iterator end; it != end; it.increment(ec)) {
        if (ec) { ix.warn("folder scan stopped early (filesystem error)"); break; }
        std::error_code fe;
        if (!it->is_regular_file(fe) || !is_image_ext(it->path())) continue;
        std::string rel = u8str(it->path().lexically_relative(ix.root));
        if (rel.empty() || !pattern_ok(pattern, rel)) continue;
        if (ix.items.size() >= kMaxItems) { ix.truncated = true; break; }
        ix.items.push_back(Item{std::move(rel), std::nullopt, ItemState::Ok, {}});
    }
    std::sort(ix.items.begin(), ix.items.end(),
              [](const Item& a, const Item& b) { return a.file < b.file; });
    if (ix.truncated)
        ix.warn("more than " + std::to_string(kMaxItems) + " images; list truncated");
}

std::optional<std::string> read_small_file(const fs::path& p, std::string& err) {
    std::error_code ec;
    const auto sz = fs::file_size(p, ec);
    if (ec) { err = "cannot stat"; return std::nullopt; }
    if ((int64_t)sz > kMaxTestsetBytes) { err = "file too large"; return std::nullopt; }
    std::ifstream in(p, std::ios::binary);
    if (!in) { err = "cannot open"; return std::nullopt; }
    std::string s((size_t)sz, '\0');
    in.read(s.data(), (std::streamsize)sz);
    if ((size_t)in.gcount() != (size_t)sz) { err = "short read"; return std::nullopt; }
    return s;
}

void load_testset(Index& ix, const fs::path& json_path, const std::string& pattern) {
    ix.mode = "testset";
    ix.name = u8str(ix.root.filename());
    std::string err;
    auto text = read_small_file(json_path, err);
    if (!text) { ix.error = "testset.json: " + err; return; }

    yyjson_read_err rerr{};
    yyjson_doc* doc = yyjson_read_opts(text->data(), text->size(),
                                       YYJSON_READ_ALLOW_BOM, nullptr, &rerr);
    if (!doc) {
        ix.error = "testset.json: parse error at byte " + std::to_string(rerr.pos) +
                   ": " + (rerr.msg ? rerr.msg : "?");
        return;
    }
    struct DocGuard { yyjson_doc* d; ~DocGuard() { yyjson_doc_free(d); } } guard{doc};
    yyjson_val* root = yyjson_doc_get_root(doc);
    if (!yyjson_is_obj(root)) { ix.error = "testset.json: root is not an object"; return; }

    yyjson_val* schema = yyjson_obj_get(root, "schema");
    if (yyjson_is_str(schema)) {
        std::string_view sv(yyjson_get_str(schema), yyjson_get_len(schema));
        if (sv != kTestsetSchema) {
            ix.error = "testset.json: unsupported schema '" + std::string(sv) +
                       "' (this plugin reads " + std::string(kTestsetSchema) + ")";
            return;
        }
    } else if (schema) {
        ix.error = "testset.json: schema must be a string"; return;
    } else {
        ix.warn("testset.json has no schema field; read as xi.testset/1");
    }
    if (yyjson_val* n = yyjson_obj_get(root, "name"); yyjson_is_str(n))
        ix.name.assign(yyjson_get_str(n), yyjson_get_len(n));
    if (yyjson_val* d = yyjson_obj_get(root, "description"); yyjson_is_str(d))
        ix.description.assign(yyjson_get_str(d), yyjson_get_len(d));

    std::optional<std::string> default_label;
    if (yyjson_val* defs = yyjson_obj_get(root, "defaults"); yyjson_is_obj(defs)) {
        yyjson_val* dl = yyjson_obj_get(defs, "label");
        if (yyjson_is_str(dl)) default_label.emplace(yyjson_get_str(dl), yyjson_get_len(dl));
        else if (dl && !yyjson_is_null(dl)) ix.warn("defaults.label is not a string or null; ignored");
    }

    yyjson_val* items = yyjson_obj_get(root, "items");
    if (!yyjson_is_arr(items)) { ix.error = "testset.json: items must be an array"; return; }

    size_t n = 0, max = 0;
    yyjson_val* e = nullptr;
    yyjson_arr_foreach(items, n, max, e) {
        Item it;
        yyjson_val* f = yyjson_is_obj(e) ? yyjson_obj_get(e, "file") : nullptr;
        if (!yyjson_is_obj(e)) {
            it.state = ItemState::Invalid; it.error = "item is not an object";
        } else if (!yyjson_is_str(f) || yyjson_get_len(f) == 0) {
            it.state = ItemState::Invalid; it.error = "item has no file";
        } else {
            std::string_view raw(yyjson_get_str(f), yyjson_get_len(f));
            std::string norm(raw);
            std::replace(norm.begin(), norm.end(), '\\', '/');
            const fs::path rel = u8path(norm).lexically_normal();
            it.file = u8str(rel);
            if (!safe_relative(rel)) {
                it.file.assign(raw);
                it.state = ItemState::Invalid;
                it.error = "file must be a relative path inside the testset";
            }
        }
        if (yyjson_is_obj(e)) {
            yyjson_val* l = yyjson_obj_get(e, "label");
            if (!l)                    it.label = default_label;
            else if (yyjson_is_str(l)) it.label.emplace(yyjson_get_str(l), yyjson_get_len(l));
            else if (!yyjson_is_null(l))
                ix.warn("item " + std::to_string(n) + ": label is not a string or null; ignored");
            if (yyjson_val* a = yyjson_obj_get(e, "acq"); yyjson_is_obj(a)) {
                if (char* s = yyjson_val_write(a, 0, nullptr)) { it.acq = s; std::free(s); }
            } else if (a) ix.warn("item " + std::to_string(n) + ": acq is not an object; ignored");
        }
        if (it.state == ItemState::Ok && !pattern_ok(pattern, it.file)) continue;
        if (ix.items.size() >= kMaxItems) { ix.truncated = true; break; }
        if (it.state == ItemState::Ok && !regular_file(ix.root / u8path(it.file)))
            it.state = ItemState::Missing;
        if (it.state == ItemState::Missing) ++ix.missing;
        if (it.state == ItemState::Invalid) ++ix.invalid;
        ix.items.push_back(std::move(it));
    }
    if (ix.truncated)
        ix.warn("more than " + std::to_string(kMaxItems) + " items; list truncated");
    if (ix.missing)
        ix.warn(std::to_string(ix.missing) + " listed file(s) missing on disk");
}

// Build the list for a resolved path. Never throws (filesystem conversion
// errors become ix.error).
std::shared_ptr<const Index> build_index(const fs::path& resolved, const std::string& pattern) {
    auto ix = std::make_shared<Index>();
    try {
        std::error_code ec;
        if (fs::is_regular_file(resolved, ec) && resolved.filename() == kTestsetJson) {
            ix->root = resolved.parent_path();
            load_testset(*ix, resolved, pattern);
        } else if (fs::is_directory(resolved, ec)) {
            ix->root = resolved;
            const fs::path tj = resolved / kTestsetJson;
            if (regular_file(tj)) load_testset(*ix, tj, pattern);
            else                  scan_folder(*ix, pattern);
        } else {
            ix->root = resolved;
            ix->error = "path not found";
        }
    } catch (const std::exception&) {
        ix->items.clear();
        ix->error = "path is not representable on this filesystem";
    }
    if (!ix->error.empty()) { ix->items.clear(); ix->missing = ix->invalid = 0; }
    return ix;
}

// ---- yyjson reply helpers ---------------------------------------------------
void add_str(yyjson_mut_doc* d, yyjson_mut_val* o, const char* k, std::string_view v) {
    yyjson_mut_obj_add_strncpy(d, o, k, v.data(), v.size());
}

std::string write_doc(yyjson_mut_doc* d) {
    size_t len = 0;
    char* s = yyjson_mut_write(d, 0, &len);
    std::string out = s ? std::string(s, len) : std::string("{}");
    std::free(s);
    yyjson_mut_doc_free(d);
    return out;
}

} // namespace

class FolderSource : public xi::Plugin {
public:
    FolderSource(const xi_host_api* host, const std::string& name)
        : xi::Plugin(host, name) {
        if (host && host->get_interface)
            cap_ = static_cast<const xi_cap_v1*>(host->get_interface("xi.cap", 1));
        auto ix = std::make_shared<Index>();
        ix->error = "no path configured";
        idx_ = std::move(ix);
    }

    ~FolderSource() override { stop_(); }

    // ---- pack door: the per-tick pump ----------------------------------------
    // Emits the next item (or, with an i64 `index` in the tick, that item).
    // `out` stays empty (the source ack); the payload rides emit().
    void process(xi::PackIn& in, xi::PackOut& /*out*/) override {
        if (!pack_iface()) return;
        std::string why;
        std::optional<Pick> p;
        if (auto want = in.i64(kIndex)) p = pick_at_(*want, /*emit=*/true, why);
        else                            p = pick_next_(why);
        if (p) emit_pick_(*p);
    }

    std::string exchange(const std::string& cmd_json) override {
        yyjson_doc* doc = yyjson_read(cmd_json.c_str(), cmd_json.size(), 0);
        struct DocGuard { yyjson_doc* d; ~DocGuard() { yyjson_doc_free(d); } } guard{doc};
        yyjson_val* root = doc ? yyjson_doc_get_root(doc) : nullptr;
        yyjson_val* c = yyjson_is_obj(root) ? yyjson_obj_get(root, "command") : nullptr;
        const std::string command = yyjson_is_str(c) ? yyjson_get_str(c) : "";

        if (command == "status" || command == "get_status" || command.empty())
            return reply_({});

        if (command == "next") {
            if (!pack_iface()) return reply_err_("no_pack_plane", nullptr, nullptr);
            std::string why;
            auto p = pick_next_(why);
            if (!p) return reply_fail_(why);
            return reply_emitted_(*p, emit_pick_(*p));
        }

        if (command == "seek") {
            yyjson_val* v = yyjson_obj_get(root, kIndex);
            if (!v) return reply_err_(xi::contract::kMissingInput, kIndex, "int");
            if (!yyjson_is_int(v)) return reply_err_(xi::contract::kWrongType, kIndex, "int");
            yyjson_val* em = yyjson_obj_get(root, "emit");
            const bool do_emit = !yyjson_is_bool(em) || yyjson_get_bool(em);
            if (do_emit && !pack_iface()) return reply_err_("no_pack_plane", nullptr, nullptr);
            const int64_t want = yyjson_is_sint(v) ? yyjson_get_sint(v)
                               : (yyjson_get_uint(v) > (uint64_t)INT64_MAX ? INT64_MAX
                                                                           : (int64_t)yyjson_get_uint(v));
            std::string why;
            auto p = pick_at_(want, do_emit, why);
            if (!why.empty()) return reply_fail_(why);
            if (!p) return reply_({{"ok", "true"}});
            return reply_emitted_(*p, emit_pick_(*p));
        }

        if (command == "rewind") {
            { std::lock_guard<std::mutex> lk(mu_); pos_ = 0; current_ = -1; }
            return reply_({{"ok", "true"}});
        }

        if (command == "rescan") {
            rescan_();
            return reply_({{"ok", "true"}});
        }

        if (command == "list") {
            int64_t off = 0, lim = kListDefault;
            yyjson_val* o = yyjson_obj_get(root, "offset");
            yyjson_val* l = yyjson_obj_get(root, "limit");
            if (o && !yyjson_is_int(o)) return reply_err_(xi::contract::kWrongType, "offset", "int");
            if (l && !yyjson_is_int(l)) return reply_err_(xi::contract::kWrongType, "limit", "int");
            if (o) off = yyjson_is_sint(o) ? yyjson_get_sint(o) : (int64_t)std::min<uint64_t>(yyjson_get_uint(o), INT64_MAX);
            if (l) lim = yyjson_is_sint(l) ? yyjson_get_sint(l) : (int64_t)std::min<uint64_t>(yyjson_get_uint(l), INT64_MAX);
            return reply_list_(std::max<int64_t>(0, off), std::clamp<int64_t>(lim, 0, kListMax));
        }

        if (command == "configure") {
            if (auto bad = apply_config_(root))
                return reply_err_(xi::contract::kWrongType, bad->key, bad->type);
            return reply_({{"ok", "true"}});
        }

        if (command == "start") {
            std::string err = start_();
            if (!err.empty()) return reply_fail_(err);
            return reply_({{"ok", "true"}});
        }

        if (command == "stop") {
            stop_();
            return reply_({{"ok", "true"}});
        }

        return exchange_unknown_command(command);
    }

    std::string get_def() const override {
        yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
        yyjson_mut_val* o = yyjson_mut_obj(d);
        yyjson_mut_doc_set_root(d, o);
        std::lock_guard<std::mutex> lk(mu_);
        add_str(d, o, "path", path_);
        add_str(d, o, "pattern", pattern_);
        yyjson_mut_obj_add_bool(d, o, "loop", loop_);
        yyjson_mut_obj_add_real(d, o, "fps", fps_);
        return write_doc(d);
    }

    bool set_def(const std::string& json) override {
        yyjson_doc* doc = yyjson_read(json.c_str(), json.size(), 0);
        struct DocGuard { yyjson_doc* d; ~DocGuard() { yyjson_doc_free(d); } } guard{doc};
        yyjson_val* root = doc ? yyjson_doc_get_root(doc) : nullptr;
        if (!yyjson_is_obj(root)) return false;
        if (auto bad = apply_config_(root)) {
            log_error(name() + ": set_def: '" + bad->key + "' must be a " + bad->type);
            return false;
        }
        return true;
    }

private:
    struct Pick {
        std::shared_ptr<const Index> ix;
        size_t i = 0;
    };

    // ---- config -----------------------------------------------------------------
    // Shared by set_def and exchange "configure". Absent keys keep their value;
    // a key of the wrong type fails the whole call without applying anything
    // (returns {key, expected type}). A changed path/pattern (or the first
    // config) rescans synchronously.
    struct BadKey { const char* key; const char* type; };
    std::optional<BadKey> apply_config_(yyjson_val* root) {
        yyjson_val* p  = yyjson_obj_get(root, "path");
        yyjson_val* pt = yyjson_obj_get(root, "pattern");
        yyjson_val* lp = yyjson_obj_get(root, "loop");
        yyjson_val* fp = yyjson_obj_get(root, "fps");
        if (p  && !yyjson_is_str(p))   return BadKey{"path", "string"};
        if (pt && !yyjson_is_str(pt))  return BadKey{"pattern", "string"};
        if (lp && !yyjson_is_bool(lp)) return BadKey{"loop", "bool"};
        if (fp && !yyjson_is_num(fp))  return BadKey{"fps", "number"};

        std::string new_path, new_pattern;
        bool rescan = false;
        {
            std::lock_guard<std::mutex> lk(mu_);
            new_path    = p  ? std::string(yyjson_get_str(p),  yyjson_get_len(p))  : path_;
            new_pattern = pt ? std::string(yyjson_get_str(pt), yyjson_get_len(pt)) : pattern_;
            rescan = !configured_ || new_path != path_ || new_pattern != pattern_;
            path_ = new_path;
            pattern_ = new_pattern;
            configured_ = true;
            if (lp) loop_ = yyjson_get_bool(lp);
            if (fp) {
                const double f = yyjson_get_num(fp);
                fps_ = (f > 0.0 && f == f) ? std::min(f, kMaxFps) : 0.0;
            }
        }
        if (rescan) rescan_();
        return std::nullopt;
    }

    // ---- list build + swap --------------------------------------------------------
    void rescan_() {
        std::string path, pattern;
        { std::lock_guard<std::mutex> lk(mu_); path = path_; pattern = pattern_; }
        std::shared_ptr<const Index> ix;
        if (path.empty()) {
            auto e = std::make_shared<Index>();
            e->error = "no path configured";
            ix = std::move(e);
        } else {
            ix = build_index(resolve_(path), pattern);   // heavy part, unlocked
        }
        if (!path.empty() && !ix->error.empty())
            log_warn(name() + ": " + ix->error + " (" + path + ")");
        std::lock_guard<std::mutex> lk(mu_);
        idx_ = std::move(ix);
        pos_ = 0;
        current_ = -1;
    }

    fs::path resolve_(const std::string& path) const {
        try {
            fs::path p = u8path(path);
            if (p.is_relative()) {
                fs::path base = project_root_();
                if (base.empty()) {
                    std::error_code ec;
                    base = fs::current_path(ec);
                }
                p = base / p;
            }
            return p.lexically_normal();
        } catch (const std::exception&) {
            return fs::path();
        }
    }

    // <project>/instances/<name>/ -> <project>. The host hands the folder as a
    // narrow string; read it as UTF-8 first, then as the native narrow form.
    fs::path project_root_() const {
        const std::string f = folder_path();
        if (f.empty()) return {};
        fs::path dir;
        for (int attempt = 0; attempt < 2 && dir.empty(); ++attempt) {
            try {
                fs::path cand = attempt == 0 ? u8path(f) : fs::path(f);
                std::error_code ec;
                if (fs::is_directory(cand, ec)) dir = cand;
            } catch (const std::exception&) {}
        }
        if (dir.empty()) return {};
        dir = dir.lexically_normal();
        if (!dir.has_filename()) dir = dir.parent_path();   // trailing separator
        if (dir.parent_path().filename() != "instances") return {};
        return dir.parent_path().parent_path();
    }

    // ---- cursor -----------------------------------------------------------------
    std::optional<Pick> pick_next_(std::string& why) {
        std::lock_guard<std::mutex> lk(mu_);
        if (idx_->items.empty()) { why = idx_->error.empty() ? "empty" : "no_list"; return std::nullopt; }
        if (pos_ >= idx_->items.size()) {
            if (!loop_) { why = "end"; return std::nullopt; }
            pos_ = 0;
        }
        const size_t i = pos_++;
        current_ = (int64_t)i;
        return Pick{idx_, i};
    }

    // emit=true: select `index` for emission (cursor continues after it).
    // emit=false: only move the cursor so `index` is emitted next.
    std::optional<Pick> pick_at_(int64_t index, bool emit, std::string& why) {
        std::lock_guard<std::mutex> lk(mu_);
        if (index < 0 || (uint64_t)index >= idx_->items.size()) {
            why = "out_of_range";
            return std::nullopt;
        }
        if (!emit) { pos_ = (size_t)index; return std::nullopt; }
        pos_ = (size_t)index + 1;
        current_ = index;
        return Pick{idx_, (size_t)index};
    }

    // ---- emission ---------------------------------------------------------------
    // Emit one item. Returns the $fault code ("" on a clean frame).
    std::string emit_pick_(const Pick& p) {
        const Item& it = p.ix->items[p.i];
        xi::PackOut f = new_pack();
        if (!f.valid()) return "no_pack_plane";
        f.str(xi::pack_contract::kOrigin.data(), xi::pack_contract::kOriginInject);
        f.str(kFile, it.file);
        if (it.label) f.str(kLabel, *it.label);
        f.i64(kIndex, (int64_t)p.i);
        if (!it.acq.empty()) xi::frame::write_acq_json(f, it.acq);

        std::string code, key = kFile, detail;
        if (it.state == ItemState::Invalid) {
            code = "invalid_item";
            detail = it.error;
        } else {
            decode_into_(f, p.ix->root / u8path(it.file), code, key, detail);
        }
        if (!code.empty()) {
            f.fault(code.c_str(), key.c_str(), detail);
            faults_.fetch_add(1, std::memory_order_relaxed);
        } else {
            frames_.fetch_add(1, std::memory_order_relaxed);
        }
        emit(std::move(f));
        return code;
    }

    // Read + decode `path` into f's `frame`. On failure fills code/key/detail
    // and adds nothing.
    void decode_into_(xi::PackOut& f, const fs::path& path,
                      std::string& code, std::string& key, std::string& detail) {
        std::error_code ec;
        const auto sz = fs::file_size(path, ec);
        if (ec) {
            std::error_code ee;
            code   = fs::exists(path, ee) ? "read_failed" : "missing_file";
            detail = code == "missing_file" ? "file not found" : "cannot stat file";
            return;
        }
        if (sz == 0) { code = "read_failed"; detail = "empty file"; return; }
        if ((int64_t)sz > kMaxFileBytes) { code = "too_large"; detail = "file exceeds 1 GiB"; return; }

        std::vector<uint8_t> bytes((size_t)sz);
        {
            std::ifstream in(path, std::ios::binary);
            if (in) in.read(reinterpret_cast<char*>(bytes.data()), (std::streamsize)sz);
            if (!in || (size_t)in.gcount() != (size_t)sz) {
                code = "read_failed"; detail = "cannot read file"; return;
            }
        }

        key = xi::pack_contract::kFrame.data();
        const xi_pack_v1* pk = pack_iface();
        if (!cap_ || !cap_->call || !cap_->available || !cap_->available(kDecodeCap)) {
            code = "no_decoder";
            detail = "no xi.image.decode provider: add an imgcodec instance "
                     "or start the backend with --autoload-lib";
            return;
        }
        xi_pack_builder b = pk->builder_new();
        pk->builder_add_bin(b, "data", bytes.data(), (int32_t)bytes.size());
        xi_pack_handle req = pk->builder_seal(b);
        if (req == XI_PACK_NULL) { code = "decode_failed"; detail = "cannot build decode request"; return; }
        xi_pack_handle rsp = XI_PACK_NULL;
        const int32_t rc = cap_->call(kDecodeCap, req, &rsp);
        pk->release(req);
        if (rc != XI_CAP_OK || rsp == XI_PACK_NULL) {
            if (rsp != XI_PACK_NULL) pk->release(rsp);
            code = "decode_failed";
            detail = "xi.image.decode refused the call (rc=" + std::to_string(rc) + ")";
            return;
        }
        xi::PackIn r(pk, rsp, pack4_iface(), pack5_iface());
        if (auto fc = r.str(xi::pack_contract::kFault)) {
            code = "decode_failed";
            auto fd = r.str(xi::pack_contract::kFaultDetail);
            detail = std::string(fd ? *fd : *fc);
            pk->release(rsp);
            return;
        }
        auto blob = r.blob("image");
        if (!blob || !r.image_blob("image")) {
            pk->release(rsp);
            code = "decode_failed";
            detail = "decoder reply carries no xi/image blob";
            return;
        }
        const char* frame_key = xi::pack_contract::kFrame.data();
        const bool ok = blob->handle != XI_IMAGE_NULL
            ? f.adopt_blob(frame_key, blob->handle)
            : f.blob(frame_key, blob->desc, blob->desc_len, blob->payload, blob->payload_len);
        pk->release(rsp);
        if (!ok) { code = "emit_failed"; detail = "cannot add the frame blob"; }
    }

    // ---- timed mode -----------------------------------------------------------------
    std::string start_() {
        std::lock_guard<std::mutex> tl(thread_mu_);
        if (streaming_.load()) return "";
        { std::lock_guard<std::mutex> lk(mu_); if (!(fps_ > 0.0)) return "fps_not_set"; }
        if (!pack_iface()) return "no_pack_plane";
        if (thread_.joinable()) thread_.join();   // a worker that ended on its own
        { std::lock_guard<std::mutex> wl(wake_mu_); stop_req_ = false; }
        streaming_.store(true);
        thread_ = xi::spawn_worker(name() + "-folder", [this] { run_loop_(); });
        return "";
    }

    void stop_() {
        std::lock_guard<std::mutex> tl(thread_mu_);
        { std::lock_guard<std::mutex> wl(wake_mu_); stop_req_ = true; }
        wake_cv_.notify_all();
        if (thread_.joinable()) thread_.join();
        streaming_.store(false);
    }

    void run_loop_() {
        using clock = std::chrono::steady_clock;
        auto next_t = clock::now();
        for (;;) {
            double fps;
            { std::lock_guard<std::mutex> lk(mu_); fps = fps_; }
            if (!(fps > 0.0)) break;
            std::string why;
            auto p = pick_next_(why);
            if (!p) break;              // end of list (loop off) or no list
            emit_pick_(*p);
            next_t += std::chrono::duration_cast<clock::duration>(
                std::chrono::duration<double>(1.0 / fps));
            const auto now = clock::now();
            if (next_t < now) next_t = now;   // late: no burst catch-up
            std::unique_lock<std::mutex> wl(wake_mu_);
            if (wake_cv_.wait_until(wl, next_t, [this] { return stop_req_; })) break;
        }
        streaming_.store(false);
    }

    // ---- replies --------------------------------------------------------------------
    // Every reply is the status object plus a few extras, so a panel can
    // refresh from any reply. Extras are (key, raw JSON literal) pairs.
    using Extras = std::vector<std::pair<const char*, std::string>>;

    void fill_status_(yyjson_mut_doc* d, yyjson_mut_val* o, std::shared_ptr<const Index>& ix) const {
        std::string path, pattern;
        bool loop;
        double fps;
        size_t pos;
        int64_t cur;
        {
            std::lock_guard<std::mutex> lk(mu_);
            ix = idx_;
            path = path_; pattern = pattern_; loop = loop_; fps = fps_;
            pos = pos_; cur = current_;
        }
        add_str(d, o, "path", path);
        add_str(d, o, "pattern", pattern);
        yyjson_mut_obj_add_bool(d, o, "loop", loop);
        yyjson_mut_obj_add_real(d, o, "fps", fps);
        add_str(d, o, "mode", ix->mode);
        add_str(d, o, "root", ix->root.empty() ? std::string() : u8str(ix->root));
        add_str(d, o, "name", ix->name);
        add_str(d, o, "description", ix->description);
        yyjson_mut_obj_add_uint(d, o, "total", ix->items.size());
        yyjson_mut_obj_add_uint(d, o, "position", pos);
        yyjson_mut_obj_add_sint(d, o, "current", cur);
        if (cur >= 0 && (size_t)cur < ix->items.size()) {
            const Item& it = ix->items[(size_t)cur];
            add_str(d, o, "current_file", it.file);
            if (it.label) add_str(d, o, "current_label", *it.label);
            else          yyjson_mut_obj_add_null(d, o, "current_label");
        }
        yyjson_mut_obj_add_bool(d, o, "streaming", streaming_.load());
        yyjson_mut_obj_add_uint(d, o, "frames", frames_.load());
        yyjson_mut_obj_add_uint(d, o, "faults", faults_.load());
        yyjson_mut_obj_add_uint(d, o, "missing", ix->missing);
        yyjson_mut_obj_add_uint(d, o, "invalid", ix->invalid);
        yyjson_mut_obj_add_bool(d, o, "truncated", ix->truncated);
        if (!ix->error.empty()) add_str(d, o, "list_error", ix->error);
        yyjson_mut_val* w = yyjson_mut_obj_add_arr(d, o, "warnings");
        for (const std::string& s : ix->warnings) yyjson_mut_arr_add_strncpy(d, w, s.data(), s.size());
        yyjson_mut_obj_add_bool(d, o, "decoder", cap_ && cap_->available && cap_->available(kDecodeCap));
    }

    std::string reply_(const Extras& extras) const {
        yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
        yyjson_mut_val* o = yyjson_mut_obj(d);
        yyjson_mut_doc_set_root(d, o);
        std::shared_ptr<const Index> ix;
        fill_status_(d, o, ix);
        for (const auto& [k, raw] : extras) {
            yyjson_mut_val* v = yyjson_mut_rawncpy(d, raw.data(), raw.size());
            yyjson_mut_obj_put(o, yyjson_mut_str(d, k), v);
        }
        return write_doc(d);
    }

    static std::string json_str_(std::string_view s) {
        std::string out;
        xi::json_escape_into(out, s);
        return out;
    }

    std::string reply_fail_(const std::string& reason) const {
        return reply_({{"ok", "false"}, {"reason", json_str_(reason)}});
    }

    std::string reply_err_(const char* code, const char* key, const char* type) const {
        Extras ex{{"ok", "false"}, {"error", json_str_(code)}};
        if (key)  ex.push_back({"key", json_str_(key)});
        if (type) ex.push_back({"expected_type", json_str_(type)});
        return reply_(ex);
    }

    std::string reply_emitted_(const Pick& p, const std::string& fault) const {
        const Item& it = p.ix->items[p.i];
        std::string e = "{\"index\":" + std::to_string(p.i) + ",\"file\":" + json_str_(it.file) +
                        ",\"label\":" + (it.label ? json_str_(*it.label) : std::string("null"));
        if (!fault.empty()) e += ",\"fault\":" + json_str_(fault);
        e += "}";
        return reply_({{"ok", "true"}, {"emitted", e}});
    }

    std::string reply_list_(int64_t off, int64_t lim) const {
        yyjson_mut_doc* d = yyjson_mut_doc_new(nullptr);
        yyjson_mut_val* o = yyjson_mut_obj(d);
        yyjson_mut_doc_set_root(d, o);
        std::shared_ptr<const Index> ix;
        fill_status_(d, o, ix);
        yyjson_mut_obj_add_bool(d, o, "ok", true);
        yyjson_mut_obj_add_sint(d, o, "offset", off);
        yyjson_mut_val* arr = yyjson_mut_obj_add_arr(d, o, "items");
        const size_t n = ix->items.size();
        const size_t b = (size_t)std::min<int64_t>(off, (int64_t)n);
        const size_t e = (size_t)std::min<int64_t>((int64_t)b + lim, (int64_t)n);
        for (size_t i = b; i < e; ++i) {
            const Item& it = ix->items[i];
            yyjson_mut_val* r = yyjson_mut_arr_add_obj(d, arr);
            yyjson_mut_obj_add_uint(d, r, "index", i);
            add_str(d, r, "file", it.file);
            if (it.label) add_str(d, r, "label", *it.label);
            else          yyjson_mut_obj_add_null(d, r, "label");
            yyjson_mut_obj_add_str(d, r, "state", state_name(it.state));
            if (!it.error.empty()) add_str(d, r, "error", it.error);
        }
        return write_doc(d);
    }

    // ---- state ------------------------------------------------------------------------
    const xi_cap_v1* cap_ = nullptr;

    mutable std::mutex mu_;                 // guards everything below up to current_
    std::string path_, pattern_;
    bool   loop_ = false;
    double fps_  = 0.0;
    bool   configured_ = false;
    std::shared_ptr<const Index> idx_;
    size_t  pos_ = 0;                       // next item to emit
    int64_t current_ = -1;                  // last item selected for emission

    std::atomic<uint64_t> frames_{0}, faults_{0};

    std::mutex thread_mu_;                  // start/stop
    std::thread thread_;
    std::atomic<bool> streaming_{false};
    std::mutex wake_mu_;
    std::condition_variable wake_cv_;
    bool stop_req_ = false;                 // guarded by wake_mu_
};

XI_PLUGIN_IMPL(FolderSource)
// The xi.pack@1 door: each tick emits the next item (see process()).
XI_PLUGIN_PACK_DOOR(FolderSource)
