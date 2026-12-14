// test_config_history.cpp — xi::config::History (service_config.hpp): def_gen
// counter, content-addressed dedup, persisted flips, rollback lookup, script
// archive once per hash, restart resume, and the config audit record shape.
#include "../src/service_config.hpp"
#include <random>

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

namespace fs = std::filesystem;

static std::vector<std::string> lines(const fs::path& f) {
    std::vector<std::string> out;
    std::ifstream in(f, std::ios::binary);
    for (std::string l; std::getline(in, l);) out.push_back(l);
    return out;
}

static size_t count_files(const fs::path& dir) {
    size_t n = 0;
    std::error_code ec;
    for (auto& e : fs::directory_iterator(dir, ec)) n += e.is_regular_file() || e.is_directory();
    return n;
}

int main() {
    using namespace xi::config;
    auto root = fs::current_path() / ("config-history-test-" + std::to_string(std::random_device{}()));
    fs::create_directories(root);
    const auto dir = root / "history";
    int rc = 0;
    rc = [&]() -> int {
        // Canonical JSON: key order and whitespace do not change the hash.
        CHECK(canonical(R"({ "b":1, "a":{"y":2,"x":[3,{"d":1,"c":2}]} })") ==
              std::string(R"({"a":{"x":[3,{"c":2,"d":1}],"y":2},"b":1})"));
        CHECK(!canonical("{"));

        History h;
        h.open(dir, "boot-1");
        CHECK(h.gen("cam") == 0);
        const auto d1 = *canonical(R"({"value":1})");
        const auto d2 = *canonical(R"({"value":2})");
        // One commit = one bump, global counter.
        CHECK(h.commit("cam", "set_instance_def", "alice", d1, false) == 1);
        CHECK(h.commit("cam", "set_instance_def", "alice", d2, false) == 2);
        CHECK(h.commit("other", "create_instance", "bob", d1, true) == 3);
        CHECK(h.commit("cam", "set_instance_def", "alice", d1, false) == 4);
        CHECK(h.gen("cam") == 4 && h.gen("other") == 3);
        // Dedup: two distinct defs -> two store files, despite four commits.
        CHECK(count_files(dir / "defs") == 2);
        CHECK(lines(dir / "index.jsonl").size() == 4);

        // Rollback lookup.
        std::string err;
        CHECK(h.def_at("cam", 2, err) == d2);
        CHECK(!h.def_at("cam", 3, err) && !err.empty());   // gen 3 belongs to "other"
        CHECK(!h.def_at("cam", 99, err));

        // Persisted flips are new lines; only unpersisted heads flip, once.
        const std::string cam = "cam";
        CHECK(h.mark_persisted(&cam) == 1);
        CHECK(h.mark_persisted(&cam) == 0);
        CHECK(h.mark_persisted(nullptr) == 0);   // "other" was created persisted
        auto idx = lines(dir / "index.jsonl");
        CHECK(idx.size() == 5);
        CHECK(idx.back().find("\"def_gen\":4") != std::string::npos);
        CHECK(idx.back().find("\"persisted\":true") != std::string::npos);
        CHECK(idx.front().find("\"layer\":\"project\"") != std::string::npos);
        CHECK(idx.front().find("\"boot_id\":\"boot-1\"") != std::string::npos);

        // Removal (no def) and keep_hash (reinit).
        CHECK(h.commit("other", "remove_instance", "bob", std::nullopt, true) == 5);
        CHECK(h.hash("other").empty());
        CHECK(!h.def_at("other", 5, err));
        const auto cam_hash = h.hash("cam");
        CHECK(h.commit("cam", "reinit", "host", std::nullopt, false, {}, true) == 6);
        CHECK(h.hash("cam") == cam_hash);
        CHECK(h.commit("cam2", "rename_instance", "alice", d2, false, "cam") == 7);
        CHECK(lines(dir / "index.jsonl").back().find("\"from\":\"cam\"") != std::string::npos);

        // entries_json: newest N, oldest first, plus the current gen.
        auto ej = h.entries_json("cam", 2);
        CHECK(ej.rfind("{\"def_gen\":6,", 0) == 0);
        CHECK(ej.find("\"def_gen\":4") != std::string::npos && ej.find("\"def_gen\":6") != std::string::npos);
        CHECK(ej.find("\"def_gen\":1,") == std::string::npos);

        // Script archive: once per source hash; DLL hashed; workflows main entry.
        auto proj = root / "proj";
        fs::create_directories(proj / "sub");
        fs::create_directories(proj / "instances" / "x");
        std::ofstream(proj / "inspect.cpp") << "#include \"sub/a.hpp\"\nint main(){}\n";
        std::ofstream(proj / "sub" / "a.hpp") << "#pragma once\n";
        std::ofstream(proj / "instances" / "x" / "skip.hpp") << "//not source tree\n";
        std::ofstream(proj / "notes.txt") << "not source\n";
        std::ofstream(root / "fake.dll") << "MZ";
        auto s1 = h.record_script(1, proj / "inspect.cpp", root / "fake.dll", "alice");
        CHECK(s1.archived && s1.source_hash.size() == 64 && s1.dll_hash.size() == 64 && s1.wf_gen == 1);
        CHECK(fs::exists(dir / "scripts" / s1.source_hash / "inspect.cpp"));
        CHECK(fs::exists(dir / "scripts" / s1.source_hash / "sub" / "a.hpp"));
        CHECK(!fs::exists(dir / "scripts" / s1.source_hash / "instances"));
        CHECK(!fs::exists(dir / "scripts" / s1.source_hash / "notes.txt"));
        auto s2 = h.record_script(2, proj / "inspect.cpp", root / "fake.dll", "alice");
        CHECK(!s2.archived && s2.source_hash == s1.source_hash && s2.wf_gen == 2);
        std::ofstream(proj / "sub" / "a.hpp", std::ios::app) << "// edit\n";
        auto s3 = h.record_script(3, proj / "inspect.cpp", root / "fake.dll", "alice");
        CHECK(s3.archived && s3.source_hash != s1.source_hash);
        CHECK(count_files(dir / "scripts") == 2);
        CHECK(lines(dir / "scripts.jsonl").size() == 3);
        auto wf = lines(dir / "workflows.jsonl");
        CHECK(wf.size() == 3);
        CHECK(wf[0] == wf[0] && wf[0].find("\"workflow\":\"main\",\"wf_gen\":1,\"script_generation\":1,\"used\":[]") != std::string::npos);
        auto prebuilt = h.record_script(4, {}, root / "fake.dll", "alice");
        CHECK(prebuilt.source_hash.empty() && !prebuilt.archived);
        CHECK(lines(dir / "scripts.jsonl").back().find("\"source_hash\":null") != std::string::npos);

        // Restart: counters and heads resume from the files.
        History h2;
        h2.open(dir, "boot-2");
        CHECK(h2.gen("cam") == 6 && h2.gen("cam2") == 7 && h2.hash("cam") == cam_hash);
        CHECK(h2.commit("cam", "set_instance_def", "alice", d2, false) == 8);
        CHECK(h2.record_script(5, {}, {}, "host").wf_gen == 5);
        CHECK(h2.def_at("cam", 2, err) == d2);
        // A torn trailing line (crash mid-append) is skipped, not fatal.
        { std::ofstream(dir / "index.jsonl", std::ios::app) << "{\"def_gen\":9,\"inst"; }
        History h3;
        h3.open(dir, "boot-3");
        CHECK(h3.gen("cam") == 8);

        // Config audit record: embedded JSON under the cap, text prefix above it.
        Record r;
        r.boot_id = "b"; r.principal = "alice"; r.target = "cam"; r.op = "set_instance_def";
        r.old_def = d1; r.new_def = d2; r.def_gen = 2;
        auto line = r.line();
        CHECK(line.find("\"type\":\"config\"") != std::string::npos);
        CHECK(line.find("\"old\":{\"value\":1},\"new\":{\"value\":2},\"truncated\":false,\"def_gen\":2,\"ok\":true") != std::string::npos);
        r.new_def = "{\"blob\":\"" + std::string(5000, 'x') + "\"}";
        r.ok = false; r.error = "boom";
        line = r.line();
        CHECK(line.find("\"truncated\":true") != std::string::npos);
        CHECK(line.find("\"error\":\"boom\"") != std::string::npos);
        CHECK(line.size() < 4096);
        r.old_def.reset();
        CHECK(r.line().find("\"old\":null") != std::string::npos);
        return 0;
    }();
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("config_history: OK");
    return rc;
}
