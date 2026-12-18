//
// test_plugin_load_checks.cpp — the warn-only checks the host runs when it loads a
// plugin DLL: unknown plugin.json keys (xi_pm_parse.hpp) and shared native DLL
// conflicts (xi_native_deps.hpp). Neither may ever stop a load.
//
#include <xi/xi_plugin_manager.hpp>

#include <cstdio>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <map>
#include <set>
#include <string>

#if defined(_WIN32)
#  include <io.h>
#  define dup   _dup
#  define dup2  _dup2
#  define fileno _fileno
#  define close _close
#else
#  include <unistd.h>
#endif

namespace fs = std::filesystem;

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::printf("[test] %s\n", name)

static void write_file(const fs::path& p, const std::string& body) {
    fs::create_directories(p.parent_path());
    std::ofstream(p, std::ios::binary) << body;
}
static std::string read_file(const fs::path& p) {
    std::ifstream f(p, std::ios::binary);
    return {std::istreambuf_iterator<char>(f), {}};
}
static size_t count_of(const std::string& text, const std::string& what) {
    size_t n = 0;
    for (size_t at = 0; (at = text.find(what, at)) != std::string::npos; at += what.size()) ++n;
    return n;
}

static void test_unknown_keys() {
    SECTION("unknown plugin.json keys: nearest name, annotations ignored, top level only");
    auto d = xi::parse_declarations(
        R"({"name":"x","reentrent":true,"Sink":true,"_note":"ok","$schema":"s",
            "frobnicate_everything":1,"manifest":{"whatever":1}})");
    CHECK(d.unknown_keys.size() == 3);
    if (d.unknown_keys.size() == 3) {
        CHECK(d.unknown_keys[0] == "'reentrent' (did you mean 'reentrant'?)");
        CHECK(d.unknown_keys[1] == "'Sink' (did you mean 'sink'?)");
        CHECK(d.unknown_keys[2] == "'frobnicate_everything'");
    }
    CHECK(xi::parse_declarations("not json").unknown_keys.empty());
    CHECK(xi::parse_declarations("[1,2]").unknown_keys.empty());
    // ABI v13: keys with no effect are named as such, not as unknown.
    auto r = xi::parse_declarations(
        R"({"name":"x","trigger_policy":"any","isolation":"process","json_fallback":true,
            "manifest":{"isolation":1}})");
    CHECK(r.unknown_keys.empty());
    CHECK(r.retired_keys.size() == 3);
}

static void test_schema_matches_host() {
    SECTION("sdk/plugin.schema.json properties == the host's known keys");
    auto text = read_file(PLUGIN_SCHEMA);
    auto* doc = yyjson_read(text.data(), text.size(), 0);
    CHECK(doc != nullptr);
    if (!doc) return;
    std::set<std::string> schema, host(std::begin(xi::kManifestKeys), std::end(xi::kManifestKeys));
    size_t i, n;
    yyjson_val *key, *value;
    yyjson_obj_foreach(yyjson_obj_get(yyjson_doc_get_root(doc), "properties"), i, n, key, value)
        schema.insert(yyjson_get_str(key));
    yyjson_doc_free(doc);
    schema.erase("$schema");
    for (auto& k : schema) if (!host.count(k)) std::fprintf(stderr, "  schema only: %s\n", k.c_str());
    for (auto& k : host) if (!schema.count(k)) std::fprintf(stderr, "  host only: %s\n", k.c_str());
    CHECK(schema == host);
}

static void test_native_rule(const fs::path& dir) {
    SECTION("native DLL rule with fake modules and versions");
    namespace nd = xi::native_deps;
    CHECK(nd::version_matches("1.17", "1.17.1.0"));
    CHECK(nd::version_matches("1.17.1.0", "1.17.1.0"));
    CHECK(!nd::version_matches("1.17", "1.170.0.0"));
    CHECK(!nd::version_matches("1.17", ""));
    CHECK(nd::version_matches("", "anything"));

    auto folder = dir / "fake";
    for (auto* f : {"me_v3.dll", "me_v2.dll", "Ort.DLL", "same.dll", "free.dll", "ui.txt"})
        write_file(folder / f, "mine");
    write_file(dir / "other" / "x.dll", "a different size");
    std::map<std::string, nd::Module> loaded = {
        {"ort.dll",  {dir / "other" / "x.dll", "1.16.0.0"}},
        {"same.dll", {dir / "other" / "x.dll", "2.0.0.0"}},
        {"me_v2.dll", {dir / "other" / "x.dll", "9.0.0.0"}},
        {"cam.dll",  {dir / "other" / "x.dll", "5.1.0.0"}},
    };
    auto lookup = [&](const std::string& b) -> std::optional<nd::Module> {
        auto it = loaded.find(b);
        return it == loaded.end() ? std::nullopt : std::optional<nd::Module>(it->second);
    };
    auto version = [](const fs::path& p) {
        return p.filename() == "same.dll" ? std::string("2.0.0.0") : std::string("1.17.1.0");
    };
    auto run = [&](std::vector<xi::NativeDep> deps) {
        return nd::warnings("me", folder / "me_v3.dll", deps, lookup, version);
    };

    auto w = run({});                       // only ort: same.dll agrees, free.dll is not loaded
    CHECK(w.size() == 1);
    if (w.size() == 1) {
        CHECK(w[0].find("bundles ort.dll 1.17.1.0") != std::string::npos);
        CHECK(w[0].find("loaded ort.dll 1.16.0.0") != std::string::npos);
    }
    CHECK(run({{"ort", "1.17"}}).size() == 1);          // bundled wins, not reported twice
    CHECK(run({{"Cam", "5.1"}}).size() == 1);           // declared and satisfied
    CHECK(run({{"cam.dll", "6"}}).size() == 2);         // declared, other version loaded
    CHECK(run({{"cam", ""}, {"absent", "1"}}).size() == 1);

    loaded["ort.dll"].path = folder / "Ort.DLL";        // the loaded copy IS this one
    CHECK(run({}).empty());
    loaded["ort.dll"] = {dir / "other" / "x.dll", ""};  // no version there: differs
    CHECK(run({}).size() == 1);
}

// The whole load path: a manifest typo and a clashing native DLL are reported on
// stderr, once for the typo, and the plugin still loads.
static void test_load_path(const fs::path& dir) {
    SECTION("PluginManager load: warns and still loads");
    for (auto* name : {"typo_a", "typo_b"}) {
        auto folder = dir / "proj" / "plugins" / name;
        write_file(folder / "plugin.json", std::string("{\"name\":\"") + name +
            "\",\"build\":\"cmake\",\"dll\":\"" + name + ".dll\",\"reentrent\":true,"
            "\"native_deps\":[{\"name\":\"kernel32\",\"version\":\"0.1\"}]}");
        fs::create_directories(folder / "build");
        fs::copy_file(TEST_PLUGIN_DLL, folder / "build" / (std::string(name) + ".dll"));
    }
    // version.dll is mapped in this process (xi_native_deps.hpp links it).
    write_file(dir / "proj/plugins/typo_a/build/version.dll", "not the system version.dll");
    write_file(dir / "proj/project.json",
        R"({"name":"p","plugin_dirs":["./plugins"],"plugins":{
            "a":{"path":"typo_a","compile":true},"b":{"path":"typo_b","compile":true}}})");

    std::fflush(stderr);
    auto log = dir / "stderr.txt";
    int saved = dup(fileno(stderr));
    if (!std::freopen(log.string().c_str(), "w", stderr)) return;
    bool loaded = true;
    {
        xi::PluginManager pm;
        for (int round = 0; round < 2; ++round) {
            // assert_no_dispatch: bare PluginManager, no dispatch pool in this test.
            loaded = pm.open_project(xi::QuiesceToken::assert_no_dispatch(), (dir / "proj").string()) && loaded;
            for (auto* name : {"typo_a", "typo_b"}) {
                auto* p = pm.find_plugin(name);
                loaded = loaded && p && p->handle;
            }
            pm.close_project(xi::QuiesceToken::assert_no_dispatch());
        }
    }
    std::fflush(stderr);
    dup2(saved, fileno(stderr));
    close(saved);
    auto text = read_file(log);
    std::fprintf(stderr, "%s", text.c_str());
    CHECK(loaded);
    for (auto* name : {"typo_a", "typo_b"})
        CHECK(count_of(text, std::string("plugin '") + name + "': plugin.json has unknown keys, "
                             "ignored: 'reentrent' (did you mean 'reentrant'?)") == 1);
#ifdef _WIN32
    CHECK(count_of(text, "plugin 'typo_a' bundles version.dll (no version)") == 2);
    CHECK(count_of(text, "declares kernel32.dll 0.1") == 4);
#endif
}

int main() {
    auto dir = fs::temp_directory_path() / "xi_plugin_load_checks";
    std::error_code ec;
    fs::remove_all(dir, ec);
    fs::create_directories(dir);
    test_unknown_keys();
    test_schema_matches_host();
    test_native_rule(dir);
    test_load_path(dir);
    fs::remove_all(dir, ec);
    if (g_failures) { std::fprintf(stderr, "\n%d FAILURES\n", g_failures); return 1; }
    std::printf("\nALL TESTS PASSED\n");
    return 0;
}
