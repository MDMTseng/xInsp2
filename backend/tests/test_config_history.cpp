// test_config_history.cpp — xi::config::History (service_config.hpp): def_gen
// counter, (project, target) identity, content-addressed dedup + integrity,
// persisted flips, rollback lookup, script archive of the pre-compile snapshot,
// torn-tail repair + restart resume, the ownership lock, and the config audit
// record shape.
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

        const std::string P = "c:/proj/a", Q = "c:/proj/b";
        const auto d1 = *canonical(R"({"value":1})");
        const auto d2 = *canonical(R"({"value":2})");
        std::string err;
        {
        History h;
        h.open(dir, "boot-1");
        // Exclusive ownership: a second History on the same dir refuses to open.
        {
            History other;
            bool refused = false;
            try { other.open(dir, "boot-x"); } catch (const std::exception&) { refused = true; }
            CHECK(refused);
        }
        CHECK(h.gen(P, "cam") == 0);
        // One commit = one bump, global counter; identity is (project, target).
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "alice", d1, false).gen == 1);
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "alice", d2, false).gen == 2);
        CHECK(h.commit(P, "other", "probe", "create_instance", "bob", d1, true).gen == 3);
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "alice", d1, false).gen == 4);
        CHECK(h.commit(Q, "cam", "probe2", "set_instance_def", "carol", d2, false).gen == 5);
        CHECK(h.gen(P, "cam") == 4 && h.gen(P, "other") == 3 && h.gen(Q, "cam") == 5);
        // Dedup: two distinct defs -> two store files, despite five commits.
        CHECK(count_files(dir / "defs") == 2);
        CHECK(lines(dir / "index.jsonl").size() == 5);
        CHECK(lines(dir / "index.jsonl").front().find("\"project\":\"c:/proj/a\"") != std::string::npos);
        CHECK(lines(dir / "index.jsonl").front().find("\"plugin\":\"probe\"") != std::string::npos);

        // Rollback lookup is per project: Q's gen 5 is not visible from P.
        CHECK(h.def_at(P, "cam", 2, err) == d2);
        CHECK(!h.def_at(P, "cam", 3, err) && !err.empty());   // gen 3 belongs to "other"
        CHECK(!h.def_at(P, "cam", 5, err));                    // gen 5 belongs to project Q
        CHECK(h.entry_at(Q, "cam", 5, err)->plugin == "probe2");
        CHECK(!h.def_at(P, "cam", 99, err));

        // Persisted flips: only the named targets of the named project, once.
        CHECK(h.mark_persisted(P, {"cam"}) == 1);
        CHECK(h.mark_persisted(P, {"cam"}) == 0);
        CHECK(h.mark_persisted(P, {"cam", "other"}) == 0);   // "other" was created persisted
        CHECK(h.head(Q, "cam")->persisted == false);         // other project untouched
        auto idx = lines(dir / "index.jsonl");
        CHECK(idx.size() == 6);
        CHECK(idx.back().find("\"def_gen\":4") != std::string::npos);
        CHECK(idx.back().find("\"persisted\":true") != std::string::npos);
        CHECK(idx.front().find("\"layer\":\"project\"") != std::string::npos);
        CHECK(idx.front().find("\"boot_id\":\"boot-1\"") != std::string::npos);

        // Removal (no def) and keep_hash (reinit). A working-copy removal becomes
        // persisted through `removed`.
        CHECK(h.commit(P, "other", "probe", "remove_instance", "bob", std::nullopt, false).gen == 6);
        CHECK(h.hash(P, "other").empty());
        CHECK(!h.def_at(P, "other", 6, err));
        CHECK(h.mark_persisted(P, {}, /*removed=*/true) == 1);
        CHECK(h.head(P, "other")->persisted);
        const auto cam_hash = h.hash(P, "cam");
        CHECK(h.commit(P, "cam", "probe", "reinit", "host", std::nullopt, false, {}, true).gen == 7);
        CHECK(h.hash(P, "cam") == cam_hash);
        CHECK(h.commit(P, "cam2", "probe", "rename_instance", "alice", d2, false, "cam").gen == 8);
        CHECK(lines(dir / "index.jsonl").back().find("\"from\":\"cam\"") != std::string::npos);

        // entries_json: newest N, oldest first, plus the current gen.
        auto ej = h.entries_json(P, "cam", 2);
        CHECK(ej.rfind("{\"def_gen\":7,", 0) == 0);
        CHECK(ej.find("\"def_gen\":4") != std::string::npos && ej.find("\"def_gen\":7") != std::string::npos);
        CHECK(ej.find("\"def_gen\":1,") == std::string::npos);
        CHECK(h.entries_json(P, "cam", 1).find("\"def_gen\":4") == std::string::npos);

        // Blob store: a blob that cannot be renamed into place (a directory sits
        // at its path) fails the write; the generation is consumed in memory but no
        // index entry points at a missing def.
        const auto d3 = *canonical(R"({"value":3})");
        const auto h3 = xi::sha256::sha256_bytes(d3.data(), d3.size());
        fs::create_directories(dir / "defs" / (h3 + ".json") / "blocker");
        const auto n_idx = lines(dir / "index.jsonl").size();
        auto bad = h.commit(P, "cam", "probe", "set_instance_def", "alice", d3, false);
        CHECK(bad.gen == 9 && !bad.error.empty());
        CHECK(lines(dir / "index.jsonl").size() == n_idx);
        CHECK(!h.def_at(P, "cam", 9, err));
        CHECK(h.gen(P, "cam") == 9);
        for (auto& e : fs::directory_iterator(dir / "defs")) CHECK(e.path().extension() != ".tmp");
        fs::remove_all(dir / "defs" / (h3 + ".json"));
        auto good = h.commit(P, "cam", "probe", "set_instance_def", "alice", d3, false);
        CHECK(good.gen == 10 && good.error.empty());
        CHECK(h.def_at(P, "cam", 10, err) == d3);
        // A corrupt existing blob: read refuses it (hash mismatch); the next put of
        // the same content rewrites it.
        std::ofstream(dir / "defs" / (h3 + ".json"), std::ios::binary | std::ios::trunc) << R"({"value":4})";
        CHECK(!h.def_at(P, "cam", 10, err) && err.find("corrupt") != std::string::npos);
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "alice", d3, false).error.empty());
        CHECK(h.def_at(P, "cam", 10, err) == d3);

        // Script archive: the snapshot taken BEFORE the compile is what is archived,
        // once per source hash; DLL hashed; workflows main entry.
        auto proj = root / "proj";
        fs::create_directories(proj / "sub");
        fs::create_directories(proj / "instances" / "x");
        std::ofstream(proj / "inspect.cpp") << "#include \"sub/a.hpp\"\nint main(){}\n";
        std::ofstream(proj / "sub" / "a.hpp") << "#pragma once\n";
        std::ofstream(proj / "instances" / "x" / "skip.hpp") << "//not source tree\n";
        std::ofstream(proj / "notes.txt") << "not source\n";
        std::ofstream(root / "fake.dll") << "MZ";
        auto snap1 = snapshot_sources(proj / "inspect.cpp");
        std::ofstream(proj / "inspect.cpp", std::ios::app) << "// saved during the compile\n";
        auto s1 = h.record_script(P, 1, snap1, root / "fake.dll", "alice");
        CHECK(s1.archived && s1.source_hash.size() == 64 && s1.dll_hash.size() == 64 && s1.wf_gen == 1);
        CHECK(fs::exists(dir / "scripts" / s1.source_hash / "inspect.cpp"));
        CHECK(fs::exists(dir / "scripts" / s1.source_hash / "sub" / "a.hpp"));
        CHECK(!fs::exists(dir / "scripts" / s1.source_hash / "instances"));
        CHECK(!fs::exists(dir / "scripts" / s1.source_hash / "notes.txt"));
        CHECK(lines(dir / "scripts" / s1.source_hash / "inspect.cpp").size() == 2);   // pre-save content
        auto s2 = h.record_script(P, 2, snap1, root / "fake.dll", "alice");
        CHECK(!s2.archived && s2.source_hash == s1.source_hash && s2.wf_gen == 2);
        auto s3 = h.record_script(P, 3, snapshot_sources(proj / "inspect.cpp"), root / "fake.dll", "alice");
        CHECK(s3.archived && s3.source_hash != s1.source_hash);
        CHECK(count_files(dir / "scripts") == 2);
        CHECK(lines(dir / "scripts.jsonl").size() == 3);
        auto wf = lines(dir / "workflows.jsonl");
        CHECK(wf.size() == 3);
        CHECK(wf[0].find("\"workflow\":\"main\",\"wf_gen\":1,\"script_generation\":1,\"used\":[]") != std::string::npos);
        auto prebuilt = h.record_script(P, 4, SourceSnapshot{}, root / "fake.dll", "alice");
        CHECK(prebuilt.source_hash.empty() && !prebuilt.archived);
        CHECK(lines(dir / "scripts.jsonl").back().find("\"source_hash\":null") != std::string::npos);
        h.close();
        }

        // Restart: counters and heads resume from the files.
        {
        History h2;
        h2.open(dir, "boot-2");
        CHECK(h2.gen(P, "cam") == 11 && h2.gen(P, "cam2") == 8 && h2.gen(Q, "cam") == 5);
        CHECK(h2.commit(P, "cam", "probe", "set_instance_def", "alice", d2, false).gen == 12);
        CHECK(h2.record_script(P, 5, SourceSnapshot{}, {}, "host").wf_gen == 5);
        CHECK(h2.def_at(P, "cam", 2, err) == d2);
        // P2b-3: a used instance's def change gives each workflow its own new gen +
        // one line whose `used` names the defs; the counter is the shared one.
        auto bump = h2.reserve_workflows(P, 5, {{"main", {{"cam"}, {"gone"}}}, {"side", {{"cam"}}}}, {{"cam", 12}});
        auto& g = bump.gens;
        CHECK(g.size() == 2 && g["main"] == 6 && g["side"] == 7);
        CHECK(lines(dir / "workflows.jsonl").size() == 5);         // nothing on disk yet
        CHECK(h2.append_workflows(bump).empty());
        auto wl = lines(dir / "workflows.jsonl");
        CHECK(wl.back().find("\"workflow\":\"side\",\"wf_gen\":7,\"script_generation\":5,\"used\":[{\"instance\":\"cam\",\"def_gen\":12,\"hash\":\"" +
                             h2.hash(P, "cam")) != std::string::npos);
        CHECK(wl.back().find("\"cause\":{\"instance\":\"cam\",\"def_gen\":12}") != std::string::npos);
        CHECK(wl[wl.size() - 2].find("{\"instance\":\"gone\",\"def_gen\":0,\"hash\":null}") != std::string::npos);
        // One commit that changed several instances: one gen per workflow, all causes;
        // a retired dependency is not resolved to the instance that has its name now.
        auto multi = h2.reserve_workflows(P, 5, {{"main", {{"cam", true}, {"cam2"}}}}, {{"cam2", 8}, {"x", 9}});
        CHECK(multi.gens["main"] == 8 && h2.append_workflows(multi).empty());
        wl = lines(dir / "workflows.jsonl");
        CHECK(wl.back().find("{\"instance\":\"cam\",\"def_gen\":0,\"hash\":null,\"retired\":true}") != std::string::npos);
        CHECK(wl.back().find("\"causes\":[{\"instance\":\"cam2\",\"def_gen\":8},{\"instance\":\"x\",\"def_gen\":9}]") != std::string::npos);
        h2.close();
        }
        // Torn trailing lines (crash mid-append) in index.jsonl and workflows.jsonl:
        // repaired on open, so the next append is a clean line that survives another
        // restart, and its generation is unique.
        { std::ofstream(dir / "index.jsonl", std::ios::app) << "{\"def_gen\":13,\"inst"; }
        { std::ofstream(dir / "workflows.jsonl", std::ios::app) << "{\"workflow\":\"main\",\"wf_g"; }
        {
        History h3;
        h3.open(dir, "boot-3");
        CHECK(h3.gen(P, "cam") == 12);
        CHECK(h3.commit(P, "cam", "probe", "set_instance_def", "alice", d1, false).gen == 13);
        CHECK(h3.record_script(P, 6, SourceSnapshot{}, {}, "host").wf_gen == 9);
        h3.close();
        }
        {
        History h4;
        h4.open(dir, "boot-4");
        CHECK(h4.gen(P, "cam") == 13);
        CHECK(h4.def_at(P, "cam", 13, err) == d1);
        CHECK(h4.commit(P, "cam", "probe", "set_instance_def", "alice", d2, false).gen == 14);
        CHECK(h4.record_script(P, 7, SourceSnapshot{}, {}, "host").wf_gen == 10);
        size_t n13 = 0;
        for (auto& l : lines(dir / "index.jsonl")) n13 += l.find("\"def_gen\":13,") != std::string::npos;
        CHECK(n13 == 1);
        for (auto& l : lines(dir / "index.jsonl")) CHECK(canonical(l).has_value());
        h4.close();
        }

        // No generation is handed out twice after a restart, also when its write failed
        // and the process then died without close().
        {
        const auto d2dir = root / "history2";
        uint64_t last_def = 0, last_wf = 0;
        auto h = std::make_unique<History>();
        h->open(d2dir, "b1");
        h->commit(P, "cam", "probe", "set_instance_def", "a", d1, false);
        // Both files turn unwritable: a directory takes their place.
        fs::remove(d2dir / "index.jsonl");
        fs::create_directories(d2dir / "index.jsonl");
        fs::create_directories(d2dir / "workflows.jsonl");
        auto c = h->commit(P, "cam", "probe", "set_instance_def", "a", d2, false);
        CHECK(c.gen == 2 && !c.error.empty());
        auto b = h->reserve_workflows(P, 1, {{"w1", {{"cam"}}}, {"w2", {{"cam"}}}}, {{"cam", 2}});
        CHECK(b.gens["w2"] == 2 && !h->append_workflows(b).empty());
        last_def = c.gen; last_wf = b.gens["w2"];
        h.reset();                                        // a crash: no close()
        fs::remove_all(d2dir / "index.jsonl");
        fs::remove_all(d2dir / "workflows.jsonl");
        h = std::make_unique<History>();
        h->open(d2dir, "b2");
        CHECK(h->commit(P, "cam", "probe", "set_instance_def", "a", d1, false).gen > last_def);
        CHECK(h->reserve_workflows(P, 1, {{"w1", {}}}, {{"cam", 3}}).gens["w1"] > last_wf);
        // With no block to take from, a change gets no generation, never a risky one.
        fs::remove(d2dir / "gens.json");
        fs::create_directories(d2dir / "gens.json" / "blocker");
        uint64_t prev = 0;
        for (int i = 0; i < 1000; ++i) {
            auto r = h->reserve(P, "cam", "probe", "set_instance_def", "a", d1, false);
            if (r.e.def_gen == 0) { CHECK(!r.error.empty()); prev = 0; break; }
            CHECK(prev == 0 || r.e.def_gen == prev + 1);
            prev = r.e.def_gen;
        }
        CHECK(prev == 0);
        h.reset();
        }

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
        r.ok = true; r.history_error = "index: disk full";
        CHECK(r.line().find("\"history_error\":\"index: disk full\"") != std::string::npos);
        r.old_def.reset();
        CHECK(r.line().find("\"old\":null") != std::string::npos);
        return 0;
    }();
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("config_history: OK");
    return rc;
}
