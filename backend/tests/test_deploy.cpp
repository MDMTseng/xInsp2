// xi_deploy.hpp: the manifest of an exported bundle, what counts as damage and what as
// tuning, what a working copy must not bring in; and encoded assets in the store.
#include <xi/xi_deploy.hpp>
#include <xi/xi_atomic_io.hpp>

#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <functional>
#include <string>
#include <tuple>

namespace fs = std::filesystem;
namespace dp = xi::deploy;

#define CHECK(c) do { if (!(c)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #c); std::exit(1); } } while (0)

static fs::path g_root;
static void put(const std::string& rel, const std::string& text) {
    const auto p = g_root / rel;
    fs::create_directories(p.parent_path());
    std::ofstream(p, std::ios::binary) << text;
}
static std::string sha(const std::string& s) { return xi::sha256::sha256_bytes(s.data(), s.size()); }
static std::string get(const std::string& rel) { return dp::read_text(g_root / rel); }

static const char* kProject = R"({"schema":"xi.project/1","name":"p","script":"script.dll","workflows":{"main":{}},"params":[{"name":"a","value":1}]})";
static void bundle(int abi = XI_ABI_VERSION) {
    std::error_code ec;
    fs::remove_all(g_root, ec);
    put("bin/xinsp-backend.exe", "exe");
    put("plugins/cam/plugin.json", "{}");
    put("plugins/cam/cam.dll", "dll");
    put("project/script.dll", "script");
    put("project/project.json", kProject);
    put("project/instances/cam/instance.json", R"({"plugin":"cam","config":{"x":1}})");
    put("project/assets/a.bin", "ENC:hello");
    put("run.bat", "start");
    std::string files;
    for (auto& e : fs::recursive_directory_iterator(g_root))
        if (e.is_regular_file()) {
            const auto rel = xi::assets::u8(e.path().lexically_relative(g_root));
            files += (files.empty() ? "" : ",") + ("\"" + rel + "\":\"" + sha(get(rel)) + "\"");
        }
    put("deploy.json", "{\"schema\":\"xi.deploy/1\",\"id\":\"b1\",\"name\":\"p\",\"abi\":" + std::to_string(abi) +
        ",\"script\":{\"dll\":\"project/script.dll\"},\"instances\":{\"cam\":\"cam\"},\"hooks\":{\"license\":true},"
        "\"project\":{\"name\":\"p\",\"script\":\"script.dll\",\"workflows\":{\"main\":{}}},"
        "\"encoded\":{\"project/assets/a.bin\":{\"sha256\":\"" + sha("hello") + "\",\"encoding\":\"x\"}},\"files\":{" + files + "}}");
}
static dp::Check check(bool project_only = false) {
    std::string err;
    const auto m = dp::read(g_root, err);
    if (!m) std::fprintf(stderr, "read: %s\n", err.c_str());
    CHECK(m);
    auto c = dp::check(*m, dp::Part::Project);
    if (project_only) return c;
    auto all = dp::check(*m, dp::Part::Program);
    all.errors.insert(all.errors.end(), c.errors.begin(), c.errors.end());
    all.tuned.insert(all.tuned.end(), c.tuned.begin(), c.tuned.end());
    return all;
}
static bool one(const dp::Check& c, const std::string& word) {
    if (c.errors.size() == 1 && c.errors[0].find(word) != std::string::npos) return true;
    for (auto& e : c.errors) std::fprintf(stderr, "  %s\n", e.c_str());
    return false;
}

static void manifest() {
    std::string err;
    bundle();
    auto m = dp::read(g_root, err);
    CHECK(m && m->id == "b1" && m->license && m->script == "project/script.dll" && m->encoded.size() == 1);
    CHECK(check().errors.empty() && check().tuned.empty());
    fs::remove(g_root / "deploy.json");
    CHECK(!dp::read(g_root, err) && err.empty());                      // not a bundle
    for (const char* bad : {"{", "[]", "{\"schema\":\"xi.bundle/1\"}", "{\"schema\":\"xi.deploy/1\"}",
                            "{\"schema\":\"xi.deploy/1\",\"id\":\"i\",\"script\":{\"dll\":\"s\"},\"files\":{\"../x\":\"\"}}"}) {
        put("deploy.json", bad);
        CHECK(!dp::read(g_root, err) && !err.empty());                 // one that says nothing usable
    }
    bundle(XI_ABI_VERSION + 1);
    CHECK(one(check(), "plugin ABI"));
}

static void damage() {
    const auto broken = [](const char* rel, const char* text, const char* word, bool opened = false) {
        bundle();
        if (opened) put(dp::kOpened, "");
        if (text) put(rel, text); else fs::remove(g_root / rel);
        return one(check(), word);
    };
    for (bool opened : {false, true}) {                                // code: always
        CHECK(broken("project/script.dll", "x", "script.dll was changed", opened));
        CHECK(broken("plugins/cam/cam.dll", nullptr, "cam.dll is missing", opened));
        CHECK(broken("bin/evil.DLL", "x", "bin/evil.DLL is not part of the bundle", opened));
        CHECK(broken("plugins/x/plugin.json", "{}", "not part of the bundle", opened));
        CHECK(broken("project/instances/b/instance.json", "{\"plugin\":\"cam\"}", "instance 'b' is not part", opened));
    }
    CHECK(broken("project/instances/cam/instance.json", R"({"plugin":"cam","config":{"x":2}})", "instance.json was changed"));
    CHECK(broken("project/instances/cam/instance.json", R"({"plugin":"other"})", "another plugin", true));
    CHECK(broken("project/instances/cam/instance.json", "{", "not JSON", true));
    CHECK(broken("project/project.json", R"({"name":"p","script":"other.dll","workflows":{"main":{}}})", "more than params", true));
    CHECK(broken("project/project.json", R"({"name":"p","script":"script.dll","workflows":{"main":{}},"plugins":{}})", "more than params", true));
    bundle();                                                          // a log is nobody's business
    put("plugins/cam/cam.log", "x");
    CHECK(check().errors.empty());
    put("bin/xinsp-backend.exe", "y");
    CHECK(check(true).errors.empty() && one(check(), "xinsp-backend.exe"));
}

static void tuning() {
    bundle();
    put(dp::kOpened, "");
    put("project/instances/cam/instance.json", R"({"plugin":"cam","config":{"x":2}})");
    put("project/project.json", R"({"schema":"xi.project/1","name":"p","script":"script.dll","workflows":{"main":{}},"params":[{"name":"a","value":7}]})");
    put("project/assets/a.bin", "new");
    put("project/assets/b.bin", "more");
    put("project/instances/cam/notes.txt", "x");
    put("run.bat", "start --machine-dir=D:\\m");
    const auto c = check();
    for (auto& e : c.errors) std::fprintf(stderr, "  %s\n", e.c_str());
    CHECK(c.errors.empty() && c.tuned.size() == 4);
    bundle();
    put("run.bat", "x");
    CHECK(check().errors.empty());                                     // also before the first open
}

static void working_copy() {
    bundle();
    const auto canon = g_root / "project", scratch = canon / ".xinsp_work";
    const auto again = [&] {
        std::error_code ec;
        fs::remove_all(scratch, ec);
        fs::create_directories(scratch);
        for (const char* x : {"script.dll", "project.json", "instances", "assets"}) fs::copy(canon / x, scratch / x, fs::copy_options::recursive);
    };
    again();
    put("project/.xinsp_work/instances/cam/instance.json", "{\"plugin\":\"cam\",\"config\":{\"x\":3}}");
    put("project/.xinsp_work/assets/new.bin", "x");
    for (const char* f : {"recipes/a.json", "line.log", "result.csv"}) put(std::string("project/.xinsp_work/") + f, "new");   // data beside it
    put("project/line.log", "old");
    put("project/old.csv", "gone in the copy");
    CHECK(dp::code_changes(scratch, canon).empty());
    for (const char* f : {"more.cpp", "lib/CMakeLists.txt", "plugins/p/model.bin"}) {
        again();
        put(std::string("project/.xinsp_work/") + f, "x");
        CHECK(dp::code_changes(scratch, canon).size() == 1);
    }
    for (auto [rel, text] : {std::pair{"instances/b/instance.json", "{\"plugin\":\"cam\"}"}, std::pair{"instances/cam/instance.json", "{\"plugin\":\"b\"}"}}) {
        again();
        put(std::string("project/.xinsp_work/") + rel, text);
        CHECK(dp::code_changes(scratch, canon).size() == 1 && dp::code_changes(scratch, canon, /*unfinished=*/true).empty());
    }
    again();
    fs::remove_all(scratch / "instances" / "cam");
    CHECK(dp::code_changes(scratch, canon).size() == 1);
    again();
    put("project/.xinsp_work/script.dll", "script2");
    CHECK(dp::code_changes(scratch, canon) == std::vector<std::string>{"script.dll"});
    again();
    put("project/.xinsp_work/plugins/p/plugin.json", "{}");
    CHECK(dp::code_changes(scratch, canon).size() == 1);
    again();
    fs::remove(scratch / "script.dll");                                // a commit would delete it
    CHECK(dp::code_changes(scratch, canon).size() == 1);
    again();
    put("project/.xinsp_work/project.json", "{\"name\":\"p\",\"script\":\"x.dll\"}");
    CHECK(dp::code_changes(scratch, canon) == std::vector<std::string>{"project.json"});
}

// The same against the manifest: what a bundle loads may be a copy of its project, and the
// project itself may be torn then (a commit that was cut short).
static void copy_of_a_bundle() {
    bundle();
    const auto canon = g_root / "project", copy = canon / ".xinsp_work";
    std::string err;
    const auto m = dp::read(g_root, err);
    const auto again = [&] {
        std::error_code ec;
        fs::remove_all(copy, ec);
        fs::create_directories(copy);
        for (const char* x : {"script.dll", "project.json", "instances", "assets"}) fs::copy(canon / x, copy / x, fs::copy_options::recursive);
    };
    const auto c = [&] { return dp::check(*m, dp::Part::Project, copy); };
    again();
    put("project/.xinsp_work/instances/cam/instance.json", "{\"plugin\":\"cam\",\"config\":{\"x\":3}}");
    put("project/.xinsp_work/assets/new.bin", "x");
    put("project/.xinsp_work/.vscode/x.json", "x");
    put("project/old.cpp", "x");
    put("project/.xinsp_work/old.cpp", "x");
    put("project/plugins/p/run.log", "x");
    put("project/.xinsp_work/plugins/p/run.log", "xy");
    put("project/recipe.json", "{}");                                  // also there, and grown since
    put("project/.xinsp_work/recipe.json", "{\"a\":1}");
    put("project/.xinsp_work/logs/line.log", "x");
    CHECK(c().errors.empty() && c().tuned.empty());
    put("project/project.json", "{\"na");                              // torn: not what is loaded
    put("project/instances/cam/instance.json", "");
    CHECK(c().errors.empty() && !check(true).errors.empty());
    for (auto [rel, text, word] : {std::tuple{"instances/cam/instance.json", "{\"plugin\":\"other\"}", "another plugin"},
                                   std::tuple{"instances/b/instance.json", "{\"plugin\":\"cam\"}", "instance 'b' is not part"},
                                   std::tuple{"script.dll", "x", "script.dll was changed"}, std::tuple{"x.dll", "x", "not part"}, std::tuple{"x.cpp", "x", "not part"},
                                   std::tuple{"plugins/x/plugin.json", "{}", "not part"}, std::tuple{"project.json", "{\"name\":\"q\"}", "more than params"}}) {
        bundle();
        again();
        put(std::string("project/.xinsp_work/") + rel, text);
        CHECK(one(c(), word) && check(true).errors.empty());
    }
    again();
    fs::remove_all(copy / "instances" / "cam");
    CHECK(one(c(), "'cam' is missing"));
}

static void encoded_assets() {
    bundle();
    auto& st = xi::assets::store();
    st.open(g_root / "store");
    st.set_project(g_root / "project" / "assets");
    const std::string plain = sha("hello"), enc = sha("ENC:hello");
    int calls = 0;
    std::string gives = "hello";
    bool works = true;
    st.set_encoded({{enc, {plain, "x"}}}, [&](const fs::path& src, const fs::path& dst, const xi::assets::Store::Encoded& e, std::string& err) {
        ++calls;
        CHECK(e.encoding == "x" && dp::read_text(src) == "ENC:hello");
        if (!works) { err = "no key"; return false; }
        std::ofstream(dst, std::ios::binary) << gives;
        return true;
    });
    const auto f = g_root / "project" / "assets" / "a.bin";
    const xi::assets::Ref ref{"a.bin", plain};
    std::string err;
    CHECK(st.file_sha(f) == plain && calls == 0);                      // it counts as that version, undecoded
    works = false;
    CHECK(!st.acquire(ref, err) && err.find("no key") != std::string::npos);
    works = true;
    gives = "other";                                                   // what a decoder gives is checked
    CHECK(!st.acquire(ref, err) && err.find("sha256") != std::string::npos);
    gives = "hello";
    {
        fs::path p;
        const auto pin = st.acquire(ref, err, &p);
        CHECK(pin && dp::read_text(p) == "hello");
    }
    const int n = calls;
    CHECK(st.acquire(ref, err) && st.import(f).sha256() == plain && calls == n);   // once
    put("project/assets/a.bin", "taught again");                       // a new version is a plain file
    CHECK(st.file_sha(f) == sha("taught again") && st.import(f).sha256() == sha("taught again") && calls == n);
    for (auto& e : fs::directory_iterator(g_root / "store")) CHECK(xi::assets::is_sha(xi::assets::u8(e.path().filename())));   // no litter
    for (auto& e : fs::directory_iterator(g_root / "store")) xi::assets::detail::set_read_only(e.path(), false);
}

int main() {
    g_root = fs::temp_directory_path() / ("xi_test_deploy_" + std::to_string(std::chrono::steady_clock::now().time_since_epoch().count()));
    manifest();
    damage();
    tuning();
    working_copy();
    copy_of_a_bundle();
    encoded_assets();
    std::error_code ec;
    fs::remove_all(g_root, ec);
    std::puts("ok");
    return 0;
}
