//
// service_assets.cpp — project assets over WS: list_assets / get_asset / put_asset, what an
// open finds changed in the assets folder, and the copies the project carries of versions
// its defs still name (docs/internals/assets.md). Mechanism: xi/xi_assets.hpp; every new
// version goes through the config choke point as target "$asset:<name>".
//
// Control thread only. Files are read and written in pieces. Anybody can change a folder on
// this machine at any time, so what is handed out or recorded always goes through the store.
//
#include <algorithm>
#include <cctype>
#include <chrono>
#include <filesystem>
#include <fstream>
#include <map>
#include <memory>
#include <optional>
#include <set>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>

#include "service_cmds.hpp"
#include "service_override.hpp"
#include <xi/xi_assets.hpp>
#include <xi/xi_b64.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_plugin_clients.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_ws_server.hpp>

namespace fs = std::filesystem;
using xi::assets::path_of;
using xi::assets::u8;

namespace {

constexpr size_t kMaxPiece = 8u << 20;        // of get_asset; a WS message is at most 16 MiB
constexpr size_t kPiece = 1u << 20;
constexpr size_t kMaxUploads = 16;
constexpr auto   kUploadIdle = std::chrono::minutes(10);

fs::path g_machine_assets;                    // <machine-dir>/assets
bool g_sync = false;                          // a def or an asset changed: look at .pinned again (control thread only, like all here)

// One assets folder: the open project's, or this machine's (layer "machine": no project
// carries it; a machine override may name it). Layer "package": the folder of a loaded
// package, read-only; its files have no history.
struct Root {
    fs::path dir;
    std::string project, layer;
    bool working_copy = false;
};
std::optional<Root> root_(const std::string& layer, std::string& err) {
    if (layer == "machine") return Root{g_machine_assets, "", layer, false};
    if (layer != "project") { err = "layer must be \"project\" or \"machine\""; return std::nullopt; }
    const std::string folder = g_eng.plugin_mgr().project().folder_path;
    if (folder.empty() || g_eng.project_folder.empty()) { err = "no project is open"; return std::nullopt; }
    return Root{fs::path(folder) / "assets", config_project_(), layer, g_eng.plugin_mgr().has_working_copy()};
}

// The folder of the package that offers the file `name`. Of two packages with one name it is
// the first without an error, as in list_plugins (the project's packages go first).
std::optional<Root> package_root_(const std::string& package, const std::string& name, std::string& err) {
    err = "no package '" + package + "' is loaded";
    for (auto& p : g_eng.plugin_mgr().package_report().entries) {
        if (p.loose || p.name != package) continue;
        if (!p.errors.empty()) { err = "package '" + package + "' has an error: " + p.errors[0]; continue; }
        if (p.offers(path_of(name))) return Root{p.path, "", "package", false};
        err = "package '" + package + "' does not list '" + name + "' under plets or assets";
        break;
    }
    return std::nullopt;
}

struct Version { std::string sha, media_type; uint64_t size = 0, gen = 0; };

std::optional<Version> version_of_(const xi::config::Entry& e) {
    std::string err;
    const auto def = e.hash.empty() ? std::nullopt : config_entry_def_(e, err);
    const auto j = xi::Json::parse(def.value_or("{}"));
    Version v{j["sha256"].as_string(), j["media_type"].as_string(), (uint64_t)j["size"].as_double(), e.def_gen};
    return v.sha.empty() ? std::nullopt : std::optional(v);
}
std::string target_(const std::string& name) { return std::string(xi::config::kAssetTarget) + name; }
std::string name_of_(const xi::config::Entry& e) { return e.instance.substr(xi::config::kAssetTarget.size()); }
std::optional<Version> head_(const Root& r, const std::string& name) {
    const auto e = config_head_(r.project, target_(name));
    return e ? version_of_(*e) : std::nullopt;
}

// The file of a name. Refused: a name that differs only in case from one that is there (the
// same file on Windows, another one elsewhere), and a way out of the folder through a link.
std::optional<fs::path> file_of_(const Root& r, const std::string& name, std::string& err) {
    const auto low = [](std::string s) { for (char& c : s) c = (char)std::tolower((unsigned char)c); return s; };
    std::error_code ec;
    fs::path at = r.dir;
    const fs::path rel = path_of(name);
    for (auto& part : rel) {
        const auto want = u8(part);
        for (fs::directory_iterator it(at, ec), end; !ec && it != end; it.increment(ec)) {
            const auto have = u8(it->path().filename());
            if (have == want || low(have) != low(want)) continue;
            err = "'" + name + "': the folder has '" + have + "', which differs only in case";
            return std::nullopt;
        }
        at /= part;
    }
    const auto base = fs::weakly_canonical(r.dir, ec);
    const auto real = ec ? fs::path() : fs::weakly_canonical(at, ec);
    const auto inside = real.lexically_relative(base);
    if (ec || inside.empty() || *inside.begin() == "..") {
        err = "'" + name + "' is outside its folder (a link?)";
        return std::nullopt;
    }
    return at;
}

// Record what `name` has now through the choke point. `v` nullopt: it is gone.
uint64_t record_(const Root& r, const std::string& principal, const std::string& op, const std::string& name,
                 const std::optional<Version>& old, const std::optional<Version>& v, bool persisted) {
    ConfigExtra x;
    x.project = r.project;
    x.plugin = std::string();
    x.layer = r.layer;
    x.persisted = persisted;
    const auto def = [&](const std::optional<Version>& a) -> std::optional<std::string> {
        if (!a) return std::nullopt;
        return xi::Json::object().set("$asset", name).set("sha256", a->sha).set("size", (int64_t)a->size)
            .set("media_type", a->media_type).dump();
    };
    return apply_config_change_(principal, target_(name), op, def(old), def(v), x);
}

// `busy`: it is there and cannot be read, so nobody knows what it names.
std::string read_text_(const fs::path& p, bool& busy) {
    std::string s;
    std::FILE* f = xi::assets::detail::open_read(p, &busy);
    if (!f) return s;
    char buf[4096];
    while (const size_t n = std::fread(buf, 1, sizeof buf, f)) s.append(buf, n);
    busy = busy || std::ferror(f);
    std::fclose(f);
    return s;
}

// The versions the project must carry: what its files and its live defs name, without what
// only the machine's override brings in.
std::vector<xi::assets::Ref> project_refs_(const Root& r, bool& busy) {
    std::vector<xi::assets::Ref> out;
    const auto add = [&](const std::string& json) {
        for (auto& x : xi::assets::refs_of(json))
            if (std::find(out.begin(), out.end(), x) == out.end()) out.push_back(x);
    };
    const fs::path folder = r.dir.parent_path();
    add(read_text_(folder / "project.json", busy));
    std::error_code ec;
    for (fs::directory_iterator it(folder / "instances", ec), end; !ec && it != end; it.increment(ec))
        add(read_text_(it->path() / "instance.json", busy));
    // What an override hides is not in the def that runs, but the next save writes it.
    auto& over = machine_overrides_();
    for (auto& [n, ii] : g_eng.plugin_mgr().project().instances)
        if (const auto o = over.get(n); o && o->plugin == ii.plugin_name)
            if (const auto p = over.project(n)) add(*p);
    for (auto& e : config_asset_users_()) {
        std::string err;
        if (const auto def = config_entry_def_(e, err))
            add(e.plugin.empty() ? *def : machine_overrides_().project_layer(e.instance, e.plugin, *def));
    }
    return out;
}

// A def names bytes, the folder has the newest file of each name. Versions that a def still
// names and no file has any more go along as assets/.pinned/<sha256>: so the project is
// complete wherever it is copied, committed or exported to. `soon`: the file of that name is
// about to be replaced (nothing is removed then). Returns what could not be written.
// `left`: one that nobody needs could not be removed (in use).
std::string sync_pinned_(const Root& r, const std::string& soon = {}, bool* left = nullptr) {
    auto& st = xi::assets::store();
    std::string bad;
    std::set<std::string> keep;
    const auto dir = r.dir / xi::assets::kPinnedDir;
    bool busy = false;
    for (auto& ref : project_refs_(r, busy)) {
        if (ref.name != soon && st.file_sha(r.dir / path_of(ref.name)) == ref.sha256) continue;
        keep.insert(ref.sha256);
        if (st.file_sha(dir / ref.sha256) == ref.sha256) continue;
        std::string err;
        try {
            if (const auto pin = st.acquire(ref, err)) st.copy_to(ref.sha256, dir / ref.sha256);
        } catch (const std::exception& e) { err = e.what(); }
        if (!err.empty()) bad += (bad.empty() ? "" : "; ") + err;
    }
    std::error_code ec;
    if (busy) g_sync = true;   // look again after the next command
    else if (soon.empty()) {
        std::vector<fs::path> gone;
        for (fs::directory_iterator it(dir, ec), end; !ec && it != end; it.increment(ec))
            if (const auto n = u8(it->path().filename()); !keep.count(n) && (xi::assets::is_sha(n) || n.ends_with(".tmp")))
                gone.push_back(it->path());
        for (auto& p : gone) {
            xi::assets::detail::discard(p);
            if (left && fs::exists(p, ec)) *left = true;
        }
        fs::remove(dir, ec);   // only when it is empty
    }
    return bad;
}

// A stored blob becomes the newest version of `name`. Throws; then nothing changed.
uint64_t publish_(const Root& r, const std::string& principal, const std::string& name, const std::string& sha,
                  uint64_t size, std::string& media, std::string& warning) {
    std::string err;
    const auto file = file_of_(r, name, err);
    if (!file) throw std::runtime_error(err);
    const auto old = head_(r, name);
    if (media.empty() && old) media = old->media_type;
    // Before the file changes: a version a def still names must never be in no file at all.
    g_sync = true;   // also when this fails: what is pinned here is not needed then
    if (r.layer == "project") warning = sync_pinned_(r, name);
    // The half-written file is in .pinned/, so that what a crash leaves is found without
    // looking through every folder.
    const auto tmp = r.dir / xi::assets::kPinnedDir;
    if (xi::assets::store().file_sha(*file) != sha) xi::assets::store().copy_to(sha, *file, tmp);
    if (r.layer == "machine") { std::error_code ec; fs::remove(tmp, ec); }   // the sync is the project's
    if (old && old->sha == sha && old->media_type == media) return old->gen;
    return record_(r, principal, "put_asset", name, old, Version{sha, media, size}, !r.working_copy);
}

// ---- uploads in pieces ------------------------------------------------------------
struct Upload {
    std::unique_ptr<xi::assets::Store::Writer> w;
    std::string name, layer, project, media, want, principal;
    xi::ws::ConnId conn = 0;
    std::chrono::steady_clock::time_point at;
};
std::map<std::string, Upload> g_uploads;
uint64_t g_upload_seq = 0;

std::string layer_of_(const xp::ParsedCmd* cmd) {
    return xp::get_string_field(cmd->args_json, "layer").value_or("project");
}

} // namespace

void assets_open_(const fs::path& machine_dir, bool history) {
    // Without the history lock another backend owns the machine's blobs (and may delete
    // them): this process then keeps its own, as long as it lives.
    const auto dir = history ? machine_dir / "history" / "assets" : fs::path(g_eng.work_dir) / "assets";
    g_machine_assets = machine_dir / "assets";
    xi::assets::store().set_machine(g_machine_assets);
    std::error_code ec;
    if (history) fs::remove_all(g_machine_assets / xi::assets::kPinnedDir, ec);   // a crash left it
    try { xi::assets::store().open(dir); }
    catch (const std::exception& e) {
        std::fprintf(stderr, "[xinsp2] WARNING: no asset store (%s): an instance whose def names an asset cannot load\n",
                     e.what());
    }
    xi::assets::Plane::instance().submit = [](xi::ImagePoolOwnerId o, const char* c, xi_control_done_fn d, void* x) {
        return xi::clients::Registry::instance().submit_as(o, c, d, x);
    };
}

// What names an asset in this machine's folder and is in no history entry: an override. It
// outlives its instance (a later one of that name gets it again), so also without one.
void assets_machine_refs_(const fs::path& machine_dir, std::unordered_set<std::string>& out) {
    const auto dir = machine_dir / "overrides";
    std::error_code ec;
    if (!fs::exists(dir, ec)) {
        if (ec) throw std::runtime_error("cannot look into " + u8(dir) + ": " + ec.message());
        return;
    }
    for (fs::directory_iterator it(dir, ec), end; !ec && it != end; it.increment(ec)) {
        if (it->path().extension() != ".json") continue;
        bool busy = false;
        const auto text = read_text_(it->path(), busy);
        if (busy) throw std::runtime_error("cannot read " + u8(it->path()));
        for (auto& r : xi::assets::refs_of(text)) out.insert(r.sha256);
    }
    if (ec) throw std::runtime_error("cannot list " + u8(dir) + ": " + ec.message());
}

void assets_conn_closed_(xi::ws::ConnId conn) {
    std::erase_if(g_uploads, [&](auto& u) { return u.second.conn == conn; });
}

void assets_project_loaded_(const std::string& principal, const char* op) {
    std::string err;
    const auto r = root_("project", err);
    if (!r) return;
    const auto canon = fs::path(g_eng.plugin_mgr().canonical_path()) / "assets";
    auto& st = xi::assets::store();
    // The names the history or a def knows. Other files (a test set of thousands of images)
    // become assets when somebody puts or references them.
    std::set<std::string> names;
    for (auto& e : config_asset_heads_(r->project)) names.insert(name_of_(e));
    bool unread = false;
    for (auto& ref : project_refs_(*r, unread)) names.insert(ref.name);
    for (auto& n : names) {
        const auto old = head_(*r, n);
        const auto f = file_of_(*r, n, err);
        bool busy = false;
        const auto sha = f ? st.file_sha(*f, &busy) : std::string();
        if (busy) {   // not gone: the next open looks again
            std::fprintf(stderr, "[xinsp2] WARNING: asset '%s' cannot be read now (in use?); its recorded version stays\n",
                         n.c_str());
            continue;
        }
        const bool persisted = !r->working_copy || st.file_sha(canon / path_of(n)) == sha;
        if (sha.empty() ? !old : old && old->sha == sha) {
            // A commit that was cut short, finished by this open.
            if (const auto e = config_head_(r->project, target_(n)); persisted && e && !e->persisted) config_mark_persisted_({target_(n)}, true);
            continue;
        }
        std::optional<Version> now;
        xi::assets::Pin pin;
        if (!sha.empty()) {
            uint64_t size = 0;
            try {
                pin = st.import(*f);
                if (!st.find(pin.sha256(), err, &size)) throw std::runtime_error(err);
            } catch (const std::exception& e) {
                std::fprintf(stderr, "[xinsp2] WARNING: asset '%s' was changed in the folder but could not be recorded: %s\n",
                             n.c_str(), e.what());
                continue;
            }
            now = Version{pin.sha256(), old ? old->media_type : std::string(), size};
        }
        record_(*r, principal, op, n, old, now, persisted);
    }
    g_sync = true;
}

void assets_note_change_() { g_sync = true; }
std::string assets_complete_() {
    g_sync = false;
    std::string err;
    const auto r = root_("project", err);
    if (!r) return {};
    bool left = false;
    auto bad = sync_pinned_(*r, {}, &left);
    if (bad.empty() && g_sync) bad = "a file of the project cannot be read now (in use?)";
    g_sync = g_sync || left;
    return bad;
}
void assets_sync_() {
    if (!std::exchange(g_sync, false)) return;
    std::string err;
    const auto r = root_("project", err);
    if (!r) return;
    bool left = false;
    auto bad = sync_pinned_(*r, {}, &left);
    if (left) g_sync = true;   // look again after the next command
    if (!bad.empty()) {
        bad = "the project folder does not have every asset version its defs name: " + bad;
        std::fprintf(stderr, "[xinsp2] WARNING: %s\n", bad.c_str());
        push_recent_error("assets", bad);
    }
}

// list_assets {prefix?, layer?, limit?} -> {layer, assets:[{name, size, sha256, media_type,
// def_gen}], truncated}. A file nobody put or referenced yet has no history: its sha256 and
// the rest are null (it was not hashed; get_asset does). def_gen null with a sha256: the file
// was changed in the folder since.
void cmd_list_assets_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    std::string err;
    const auto r = root_(layer_of_(cmd), err);
    if (!r) return send_rsp_err(srv, id, "list_assets: " + err);
    const auto prefix = xp::get_string_field(cmd->args_json, "prefix").value_or("");
    const auto limit = (size_t)std::clamp(xp::get_number_field(cmd->args_json, "limit").value_or(10000), 1.0, 100000.0);
    std::map<std::string, Version> known;
    for (auto& e : config_asset_heads_(r->project)) if (auto v = version_of_(e)) known[name_of_(e)] = *v;
    std::map<std::string, uint64_t> files;
    bool more = false;
    std::error_code ec, e2;
    for (fs::recursive_directory_iterator it(r->dir, fs::directory_options::skip_permission_denied, ec), end;
         !ec && it != end; it.increment(ec)) {
        if (u8(it->path().filename()).starts_with(".")) { it.disable_recursion_pending(); continue; }
        if (!it->is_regular_file(e2)) continue;
        const auto n = u8(it->path().lexically_relative(r->dir));
        std::string why;
        if (!n.starts_with(prefix) || !xi::assets::valid_name(n, why)) continue;
        if (files.size() >= limit) { more = true; break; }
        const auto size = it->file_size(e2);
        files[n] = e2 ? 0 : size;
    }
    std::string out = "{\"layer\":\"" + r->layer + "\",\"assets\":[";
    bool first = true;
    for (auto& [n, size] : files) {
        auto j = xi::Json::object();
        j.set("name", n);
        j.set("size", (int64_t)size);
        const auto k = known.find(n);
        const auto sha = k == known.end() ? std::string() : xi::assets::store().file_sha(r->dir / path_of(n));
        if (sha.empty()) j.set_null("sha256"); else j.set("sha256", sha);
        if (sha.empty() || sha != k->second.sha) { j.set_null("media_type"); j.set_null("def_gen"); }
        else { j.set("media_type", k->second.media_type); j.set("def_gen", (int64_t)k->second.gen); }
        out += (first ? "" : ",") + j.dump();
        first = false;
    }
    send_rsp_ok(srv, id, out + "],\"truncated\":" + (more ? "true}" : "false}"));
}

// get_asset {name, sha256?, layer?, package?, offset?, length?}. The bytes come in pieces; a
// client on this machine (by its socket, not by its word) gets the blob's path instead, unless
// it asks for bytes with `offset`. length 0: no bytes, only which version there is.
// `package`: a file that a loaded package lists. It goes through the store too, so that what
// is read in pieces is one version, whatever happens to the file.
void cmd_get_asset_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    const auto& a = cmd->args_json;
    const auto fail = [&](const std::string& e) { send_rsp_err(srv, id, "get_asset: " + e); };
    std::string err;
    const auto name = xp::get_string_field(a, "name");
    if (!name) return fail("missing name");
    if (!xi::assets::valid_name(*name, err)) return fail(err);
    const auto package = xp::get_string_field(a, "package");
    const auto r = package ? package_root_(*package, *name, err) : root_(layer_of_(cmd), err);
    if (!r) return fail(err);
    const auto offset = xp::get_number_field(a, "offset");
    const double len = xp::get_number_field(a, "length").value_or((double)kPiece);
    if ((offset && !(*offset >= 0 && *offset <= 9e15)) || !(len >= 1 || len == 0)) return fail("bad offset or length");
    auto& st = xi::assets::store();
    const auto head = package ? std::nullopt : head_(*r, *name);
    const std::string what = package ? "file '" + *name + "' of package '" + *package + "'" : "asset '" + *name + "'";
    xi::assets::Pin pin;
    if (const auto want = xp::get_string_field(a, "sha256")) {
        if (!xi::assets::is_sha(*want)) return fail("sha256 must be 64 lowercase hex digits");
        if (package) {
            pin = st.pin(*want);
            const auto f = st.find(*want, err) ? std::nullopt : file_of_(*r, *name, err);
            try { if (f) st.import(*f, *want); } catch (const std::exception&) {}   // said below
            if (!st.find(*want, err)) return fail(what + " no longer has the content " + want->substr(0, 12) + "..");
        } else {
            auto p = st.acquire({*name, *want}, err);
            if (!p) return fail(err);
            pin = std::move(*p);
        }
    } else {
        const auto f = file_of_(*r, *name, err);
        if (!f) return fail(err);
        bool busy = false;
        const auto sha = st.file_sha(*f, &busy);
        if (sha.empty()) return fail(busy ? what + " is there but cannot be read (in use?)" : package ? what + " does not exist" : "no " + what);
        try {
            pin = st.pin(sha);
            if (!st.find(sha, err)) pin = st.import(*f);
        } catch (const std::exception& e) { return fail(e.what()); }
    }
    uint64_t size = 0;
    const auto blob = st.find(pin.sha256(), err, &size);
    if (!blob) return fail(what + ": " + err);
    auto j = xi::Json::object();
    j.set("name", *name);
    j.set("sha256", pin.sha256());
    j.set("size", (int64_t)size);
    j.set("media_type", head && head->sha == pin.sha256() ? head->media_type : std::string());
    j.set("layer", r->layer);
    const bool local = srv.current_is_local();
    if (local) j.set("path", u8(*blob));
    if (len > 0 && (!local || offset)) {
        const uint64_t at = std::min<uint64_t>((uint64_t)offset.value_or(0), size);
        std::string bytes((size_t)std::min<uint64_t>((uint64_t)std::min(len, (double)kMaxPiece), size - at), '\0');
        std::ifstream in(*blob, std::ios::binary);
        in.seekg((std::streamoff)at);
        if (!bytes.empty() && !in.read(bytes.data(), (std::streamsize)bytes.size())) return fail("cannot read the blob");
        j.set("offset", (int64_t)at);
        j.set("bytes", xi::b64_encode(bytes.data(), bytes.size()));
        if (at + bytes.size() < size) j.set("next_offset", (int64_t)(at + bytes.size())); else j.set_null("next_offset");
    }
    send_rsp_ok(srv, id, j.dump());
}

// put_asset {name, layer?, media_type?, bytes?, sha256?, last?, upload?, offset?}:
//   bytes, last absent/true     one message
//   bytes, last:false           opens an upload -> {upload, received}; every further piece
//                               says upload + offset (= received); the one with last:true ends it
//   sha256 without bytes        a stored version becomes the newest one again
// With bytes, sha256 is checked against what arrived.
void cmd_put_asset_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    const auto& a = cmd->args_json;
    const auto fail = [&](const std::string& e) { send_rsp_err(srv, id, "put_asset: " + e); };
    std::string err, raw;
    const auto now = std::chrono::steady_clock::now();
    std::erase_if(g_uploads, [&](auto& u) { return now - u.second.at > kUploadIdle; });
    const auto upload = xp::get_string_field(a, "upload");
    const auto bytes = xp::get_string_field(a, "bytes");
    const auto want = xp::get_string_field(a, "sha256");
    const bool last = xp::get_bool_field(a, "last", true);
    if (xp::get_string_field(a, "package")) return fail("the files of a package are read-only");
    const std::string principal = config_principal_(srv);
    if (want && !xi::assets::is_sha(*want)) return fail("sha256 must be 64 lowercase hex digits");
    if (bytes && !xi::b64_decode(*bytes, raw)) return fail("bytes is not base64");

    Upload u;
    std::string key;
    if (upload) {
        const auto it = g_uploads.find(*upload);
        if (it == g_uploads.end() || it->second.principal != principal || it->second.conn != srv.current_conn())
            return fail("no upload '" + *upload + "' (it ended, or was idle for too long)");
        if (!bytes) return fail("missing bytes");
        const auto offset = xp::get_number_field(a, "offset");
        if (!offset || *offset != (double)it->second.w->size())   // a piece sent twice does no harm
            return fail("offset must be " + std::to_string(it->second.w->size()) + ": what the upload has so far");
        key = it->first;
        u = std::move(it->second);
        g_uploads.erase(it);   // back below, unless it ends or fails here
        if (want) u.want = *want;
    } else {
        const auto name = xp::get_string_field(a, "name");
        if (!name) return fail("missing name");
        if (!xi::assets::valid_name(*name, err)) return fail(err);
        if (!bytes && !want) return fail("expected bytes, or the sha256 of a stored version");
        u.name = *name;
        u.layer = layer_of_(cmd);
        u.media = xp::get_string_field(a, "media_type").value_or("");
        u.want = want.value_or("");
        u.principal = principal;
        u.conn = srv.current_conn();
        if (u.media.size() > 200) return fail("media_type is too long");
    }
    const auto r = root_(u.layer, err);
    if (!r) return fail(err);
    if (upload && u.project != r->project) return fail("another project was opened since this upload began");
    u.project = r->project;
    if (!file_of_(*r, u.name, err)) return fail(err);
    auto& st = xi::assets::store();
    try {
        xi::assets::Pin pin;
        if (!bytes) {
            auto p = st.acquire({u.name, u.want}, err);
            if (!p) return fail(err);
            pin = std::move(*p);
        } else {
            if (!u.w) u.w = std::make_unique<xi::assets::Store::Writer>(st);
            u.w->add(raw.data(), raw.size());
            if (!last) {
                if (key.empty()) {
                    if (g_uploads.size() >= kMaxUploads) return fail("too many uploads at once");
                    key = "u" + std::to_string(++g_upload_seq);
                }
                u.at = now;
                const auto got = u.w->size();
                g_uploads[key] = std::move(u);
                return send_rsp_ok(srv, id, "{\"upload\":\"" + key + "\",\"received\":" + std::to_string(got) + "}");
            }
            pin = u.w->finish(u.want);
        }
        std::string warning;
        uint64_t size = 0;
        if (!st.find(pin.sha256(), err, &size)) return fail(err);
        const uint64_t gen = publish_(*r, principal, u.name, pin.sha256(), size, u.media, warning);
        auto j = xi::Json::object();
        j.set("name", u.name);
        j.set("sha256", pin.sha256());
        j.set("size", (int64_t)size);
        j.set("media_type", u.media);
        j.set("layer", r->layer);
        if (!warning.empty()) j.set("warning", warning);
        send_rsp_ok(srv, id, with_def_gen_(j.dump(), gen));
    } catch (const std::exception& e) { fail(e.what()); }
}

// Deprecated alias of get_asset {name:"dashboard[.<name>].json"}, for one release. It also
// finds the file where it was before there were assets: in the project folder itself.
void cmd_get_dashboard_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
    const auto nm = xp::get_string_field(parsed->args_json, "name").value_or("");
    const std::string file = nm.empty() ? "dashboard.json" : "dashboard." + nm + ".json";
    std::string content, why;
    bool found = false, truncated = false;
    if (file.find('/') == std::string::npos && xi::assets::valid_name(file, why) && !g_eng.project_folder.empty()) {
        // Capped: a damaged file must not be read without bound, nor embedded cut off.
        const fs::path work = g_eng.plugin_mgr().project().folder_path;
        for (const auto& p : {work / "assets" / path_of(file), fs::path(g_eng.project_folder) / path_of(file)}) {
            if (!read_file_capped(p, kMaxInlineFileBytes, content, truncated)) continue;
            found = !truncated && !content.empty();
            break;
        }
    }
    std::string out = "{\"found\":" + std::string(found ? "true" : "false") + ",\"name\":";
    xp::json_escape_into(out, nm);
    if (found) out += ",\"dashboard\":" + content;   // verbatim file (already JSON)
    if (truncated) out += ",\"truncated\":true";
    send_rsp_ok(srv, id, out + "}");
}
