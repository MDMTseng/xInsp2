#pragma once
//
// xi_deploy.hpp — the manifest of an exported bundle, `deploy.json` (xi.deploy/1,
// docs/contracts/deploy.md): what files it has, and whether they are still those.
// Control plane only: read at start, checked when its project opens.
//
// Two kinds of files. The CODE of a bundle (executables, plugins, the script DLL, the HMI)
// never changes after the export. Its CONFIG (instance defs, params, assets) may: tuning and
// re-teaching write there. So config must match the export only until the bundle was opened
// once; later a difference is `tuned`, not damage.
//
#include "xi_abi.h"
#include "xi_assets.hpp"
#include "xi_sha256.hpp"

#include <algorithm>
#include <atomic>
#include <cstdint>
#include <filesystem>
#include <map>
#include <memory>
#include <set>
#include <string>
#include <string_view>
#include <thread>
#include <vector>

#include <yyjson.h>

namespace xi::deploy {

namespace fs = std::filesystem;
inline constexpr const char* kFile   = "deploy.json";
inline constexpr const char* kSchema = "xi.deploy/1";
// In the bundle folder, written after its first open: from then on its config may differ.
inline constexpr const char* kOpened = ".opened";

using Doc = std::shared_ptr<yyjson_doc>;

// An asset the export encoded: its file holds other bytes than the version it stands for.
struct Encoded { std::string file_sha, sha256, encoding; };

struct Manifest {
    fs::path root;
    std::string id, name, created, script;             // script: the DLL, relative to root
    int abi = 0;
    bool license = false;                              // it ships a licence check, so one must answer
    std::map<std::string, std::string> files;          // path relative to root -> sha256
    std::map<std::string, std::string> instances;      // name -> plugin
    std::map<std::string, Encoded> encoded;            // path -> what it stands for
    Doc doc;
    yyjson_val* root_val() const { return yyjson_doc_get_root(doc.get()); }
};

inline Doc parse(const std::string& text) {
    return Doc(yyjson_read(text.data(), text.size(), 0), [](yyjson_doc* d) { if (d) yyjson_doc_free(d); });
}
// "" when it cannot be read.
inline std::string read_text(const fs::path& p) {
    std::string s;
    std::FILE* f = assets::detail::open_read(p);
    if (!f) return s;
    char buf[8192];
    while (const size_t n = std::fread(buf, 1, sizeof buf, f)) s.append(buf, n);
    const bool bad = std::ferror(f) != 0;
    std::fclose(f);
    return bad ? std::string() : s;
}

inline std::string lower(std::string s) {
    for (char& c : s) if (c >= 'A' && c <= 'Z') c = (char)(c - 'A' + 'a');
    return s;
}

// Files that run or decide what runs. One of them that the manifest does not list is as bad
// as a changed one; a log or a cache beside them is nobody's business.
inline bool is_code(const fs::path& p) {
    const auto ext = lower(assets::u8(p.extension())), name = lower(assets::u8(p.filename()));
    return ext == ".dll" || ext == ".exe" || ext == ".so" || name == "plugin.json" || name == "package.json" ||
           name == "pluginlet.json";
}

// What a DLL is built from.
inline bool is_source(const fs::path& p) {
    static const std::set<std::string> ext = {".c", ".cc", ".cpp", ".cxx", ".h", ".hh", ".hpp", ".hxx", ".inl", ".ipp", ".cu", ".cmake", ".def", ".lib", ".rc"};
    return ext.count(lower(assets::u8(p.extension()))) || lower(assets::u8(p.filename())) == "cmakelists.txt";
}
// In a source project: not a log, a recipe or a result beside it.
inline bool is_program(const fs::path& rel) {
    const auto first = lower(assets::u8(*rel.begin()));
    return is_code(rel) || is_source(rel) || first == "plugins" || first == "packages";
}

// `rel` is relative to a project folder. What tuning writes: defs, params, assets.
inline bool is_config(const fs::path& rel) {
    if (rel.empty()) return false;
    const auto first = lower(assets::u8(*rel.begin()));
    return first == "instances" || first == "assets" || rel == fs::path("project.json");
}

// The manifest in `root`. nullptr + empty err: there is none.
inline std::shared_ptr<const Manifest> read(const fs::path& root, std::string& err) {
    err.clear();
    std::error_code ec;
    if (!fs::exists(root / kFile, ec)) return nullptr;
    const auto fail = [&](const std::string& why) { err = std::string(kFile) + ": " + why; return nullptr; };
    auto m = std::make_shared<Manifest>();
    m->root = root;
    m->doc = parse(read_text(root / kFile));
    auto* r = m->doc ? m->root_val() : nullptr;
    if (!yyjson_is_obj(r)) return fail("cannot be read, or is not JSON");
    const auto str = [](yyjson_val* o, const char* k) { return assets::detail::str(o, k); };
    if (str(r, "schema") != kSchema) return fail("schema '" + str(r, "schema") + "', expected '" + kSchema + "'");
    m->id = str(r, "id");
    m->name = str(r, "name");
    m->created = str(r, "created");
    m->script = str(yyjson_obj_get(r, "script"), "dll");
    m->abi = (int)yyjson_get_int(yyjson_obj_get(r, "abi"));
    m->license = yyjson_get_bool(yyjson_obj_get(yyjson_obj_get(r, "hooks"), "license"));
    size_t i, n;
    yyjson_val *k, *v;
    yyjson_obj_foreach(yyjson_obj_get(r, "files"), i, n, k, v)
        m->files[std::string(yyjson_get_str(k), yyjson_get_len(k))] = yyjson_is_str(v) ? yyjson_get_str(v) : "";
    yyjson_obj_foreach(yyjson_obj_get(r, "instances"), i, n, k, v)
        m->instances[std::string(yyjson_get_str(k), yyjson_get_len(k))] = yyjson_is_str(v) ? yyjson_get_str(v) : "";
    yyjson_obj_foreach(yyjson_obj_get(r, "encoded"), i, n, k, v) {
        const std::string p(yyjson_get_str(k), yyjson_get_len(k));
        auto f = m->files.find(p);
        m->encoded[p] = {f == m->files.end() ? std::string() : f->second, str(v, "sha256"), str(v, "encoding")};
        if (!assets::is_sha(m->encoded[p].sha256)) return fail("encoded asset " + p + " has no sha256");
    }
    if (m->id.empty() || m->script.empty() || m->files.empty()) return fail("id, script and files are required");
    for (auto& [p, sha] : m->files) {
        const fs::path rel = assets::path_of(p);
        bool inside = !p.empty() && !rel.is_absolute() && !rel.has_root_name();
        for (auto& part : rel) inside = inside && part != "..";
        if (!inside || !assets::is_sha(sha)) return fail("bad entry '" + p + "'");
    }
    return m;
}

// What project.json says beside the params and the script's own instances: the plugins, the
// workflows, the lanes. The manifest has a copy.
inline bool same_project_(yyjson_val* want, yyjson_val* have) {
    static const std::set<std::string> data = {"params", "instances", "schema"};
    const auto covers = [&](yyjson_val* a, yyjson_val* b) {
        size_t i, n;
        yyjson_val *k, *v;
        yyjson_obj_foreach(a, i, n, k, v) {
            if (data.count(yyjson_get_str(k))) continue;
            if (!yyjson_equals(v, yyjson_obj_getn(b, yyjson_get_str(k), yyjson_get_len(k)))) return false;
        }
        return true;
    };
    return yyjson_is_obj(want) && yyjson_is_obj(have) && covers(want, have) && covers(have, want);
}

struct Check {
    std::vector<std::string> errors;   // it is not the exported bundle
    std::vector<std::string> tuned;    // config that is no longer as exported
};

// In a copy of a project: not its content, and nobody's change.
inline bool is_by_the_way_(const fs::path& rel) {
    const auto first = assets::u8(*rel.begin());
    if (first.starts_with(".")) return true;             // the host's own, .git, an editor's
    if (first != "plugins" && first != "packages") return false;
    return std::any_of(rel.begin(), rel.end(), [](const fs::path& x) { return x == "build"; });   // compiled here
}

// The program: all but project/, checked when the process starts. The project: checked at each
// open, when an interrupted commit has been finished; until then its files may be torn.
enum class Part { Program, Project };

// `copy`: a working copy or an unfinished commit, checked as the project in place of
// project/. Its config may differ.
inline Check check(const Manifest& m, Part part, const fs::path& copy = {}) {
    Check out;
    const auto project = copy.empty() ? m.root / "project" : copy;
    if (part == Part::Program && m.abi != XI_ABI_VERSION)
        out.errors.push_back("built for plugin ABI " + std::to_string(m.abi) + ", this backend has " + std::to_string(XI_ABI_VERSION));
    std::error_code ec;
    const bool opened = fs::exists(m.root / kOpened, ec);
    const auto in_project = [](const std::string& p) { return p.rfind("project/", 0) == 0; };
    struct Item { const std::string* path; const std::string* want; std::string have; bool busy = false; };
    std::vector<Item> items;
    for (auto& [p, sha] : m.files)
        if (in_project(p) == (part == Part::Project))
            if (copy.empty() || !is_config(assets::path_of(p.substr(8)))) items.push_back({&p, &sha, {}});
    // Reading and hashing some hundred MB: use the cores, the line is waiting.
    std::atomic<size_t> next{0};
    const auto work = [&] {
        for (size_t i; (i = next++) < items.size();) {
            auto& it = items[i];
            const auto f = in_project(*it.path) ? project / assets::path_of(it.path->substr(8)) : m.root / assets::path_of(*it.path);
            if (std::FILE* h = assets::detail::open_read(f, &it.busy)) {
                sha256::detail::State s;
                std::vector<char> buf(1u << 20);
                while (const size_t n = std::fread(buf.data(), 1, buf.size(), h)) s.update(reinterpret_cast<const uint8_t*>(buf.data()), n);
                it.busy = std::ferror(h) != 0;
                std::fclose(h);
                uint8_t d[32];
                s.finalize(d);
                if (!it.busy) it.have = sha256::detail::to_hex(d);
            }
        }
    };
    std::vector<std::thread> pool;
    for (unsigned i = 1; i < std::min(8u, std::max(1u, std::thread::hardware_concurrency())); ++i) pool.emplace_back(work);
    work();
    for (auto& t : pool) t.join();
    for (auto& it : items) {
        if (it.have == *it.want) continue;
        // How it is started (fe.json, run.bat) is the installer's to say.
        if (it.path->find('/') == std::string::npos && !it.busy) { out.tuned.push_back(*it.path); continue; }
        const bool config = in_project(*it.path) && is_config(assets::path_of(it.path->substr(8)));
        if (config && opened && !it.busy) { out.tuned.push_back(*it.path); continue; }
        out.errors.push_back(*it.path + (it.busy ? " cannot be read" : it.have.empty() ? " is missing" : " was changed"));
    }
    // Code nobody exported.
    for (const char* top : {"bin", "plugins", "project"}) {
        const bool of_project = std::string_view(top) == "project";
        if (of_project != (part == Part::Project)) continue;
        const auto dir = of_project ? project : m.root / top;
        for (fs::recursive_directory_iterator it(dir, ec), end; !ec && it != end; it.increment(ec)) {
            const auto in = it->path().lexically_relative(dir);
            // The host's own trees in project/ are checked as copies.
            if (copy.empty() ? it.depth() == 0 && assets::u8(in).starts_with(".xinsp_") : is_by_the_way_(in)) { it.disable_recursion_pending(); continue; }
            const auto rel = fs::path(top) / in;
            std::error_code e2;
            // (A copy that brings a source file is not just tuned, unless the project has it too.)
            if (it->is_regular_file(e2) && (is_code(rel) || (!copy.empty() && is_source(in) && read_text(it->path()) != read_text(m.root / rel))) && !m.files.count(assets::u8(rel)))
                out.errors.push_back(assets::u8(rel) + " is not part of the bundle");
        }
    }
    if (part == Part::Program) return out;
    // The instance set, and what project.json says beside values.
    std::set<std::string> have;
    for (fs::directory_iterator it(project / "instances", ec), end; !ec && it != end; it.increment(ec)) {
        std::error_code e2;
        if (!fs::exists(it->path() / "instance.json", e2)) continue;
        const auto name = assets::u8(it->path().filename());
        have.insert(name);
        const auto want = m.instances.find(name);
        if (want == m.instances.end()) { out.errors.push_back("instance '" + name + "' is not part of the bundle"); continue; }
        const auto d = parse(read_text(it->path() / "instance.json"));
        if (!d) out.errors.push_back("project/instances/" + name + "/instance.json is not JSON");
        else if (assets::detail::str(yyjson_doc_get_root(d.get()), "plugin") != want->second)
            out.errors.push_back("instance '" + name + "' has another plugin than '" + want->second + "'");
    }
    for (auto& [name, plugin] : m.instances)
        if (!have.count(name) && (opened || !copy.empty())) out.errors.push_back("instance '" + name + "' is missing");   // else: its file was reported
    const auto pj = parse(read_text(project / "project.json"));
    if (!pj || !same_project_(yyjson_obj_get(m.root_val(), "project"), yyjson_doc_get_root(pj.get())))
        out.errors.push_back("project/project.json: more than params and values was changed");
    return out;
}

// name -> plugin, of every instances/<name>/instance.json.
inline std::map<std::string, std::string> instances_of_(const fs::path& project) {
    std::map<std::string, std::string> out;
    std::error_code ec, e2;
    for (fs::directory_iterator it(project / "instances", ec), end; !ec && it != end; it.increment(ec)) {
        if (!fs::exists(it->path() / "instance.json", e2)) continue;
        const auto d = parse(read_text(it->path() / "instance.json"));
        out[assets::u8(it->path().filename())] = d ? assets::detail::str(yyjson_doc_get_root(d.get()), "plugin") : std::string();
    }
    return out;
}

// Files in which a working copy, or an unfinished commit, differs from its project other than
// in config: in production mode a source project must not get code that way. (A bundle has a
// manifest to compare with: check().) `unfinished`: the project may be torn, a commit that was cut
// short was writing it, so its instances say nothing. `limit`: enough to name.
inline std::vector<std::string> code_changes(const fs::path& scratch, const fs::path& canon, bool unfinished = false, size_t limit = 5) {
    std::vector<std::string> out;
    const auto walk = [&](const fs::path& a, const fs::path& b, bool compare) {
        std::error_code ec;
        for (fs::recursive_directory_iterator it(a, ec), end; !ec && it != end; it.increment(ec)) {
            if (out.size() >= limit) return;
            const auto rel = it->path().lexically_relative(a);
            std::error_code e2;
            if (is_by_the_way_(rel)) { it.disable_recursion_pending(); continue; }
            if (!it->is_regular_file(e2) || is_config(rel) || !is_program(rel)) continue;
            const bool same = fs::exists(b / rel, e2) &&
                (!compare || (fs::file_size(b / rel, e2) == it->file_size(e2) && read_text(b / rel) == read_text(it->path())));
            if (!same) out.push_back(assets::u8(rel));
        }
    };
    walk(scratch, canon, true);
    walk(canon, scratch, false);
    if (out.size() < limit) {
        const auto a = parse(read_text(scratch / "project.json")), b = parse(read_text(canon / "project.json"));
        // The project's own may be torn: a commit that was cut short was writing it.
        if (!a || (b && !same_project_(yyjson_doc_get_root(a.get()), yyjson_doc_get_root(b.get())))) out.push_back("project.json");
    }
    if (!unfinished) {
        const auto a = instances_of_(scratch), b = instances_of_(canon);
        for (auto& [n, p] : a)
            if (const auto it = b.find(n); it == b.end()) out.push_back("instance '" + n + "'");
            else if (p != it->second) out.push_back("plugin of instance '" + n + "'");
        for (auto& [n, p] : b) if (!a.count(n)) out.push_back("instance '" + n + "' (it is missing)");
    }
    return out;
}

} // namespace xi::deploy
