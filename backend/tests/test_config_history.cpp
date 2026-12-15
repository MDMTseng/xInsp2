// test_config_history.cpp — xi::config::History (service_config.hpp): def_gen
// counter, (project, target) identity, content-addressed dedup + integrity,
// persisted flips, rollback lookup, script archive of the pre-compile snapshot,
// torn-tail repair + restart resume, the ownership lock, the config audit record
// shape, and retention (what is kept, size cap, a change during a pass, a crash at
// every step of a pass).
#include "../src/service_config.hpp"
#include <random>
#include <regex>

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

// ---- retention ---------------------------------------------------------------
static constexpr int64_t kDay = 86400000;

// Make every line written so far `days` older.
static void age(const fs::path& dir, int days,
                std::vector<std::string> files = {"index.jsonl", "workflows.jsonl", "scripts.jsonl"}) {
    for (auto& name : files) {
        std::string out;
        for (auto& l : lines(dir / name)) {
            std::smatch m;
            if (std::regex_search(l, m, std::regex(R"("ts":(\d+))")))
                l = m.prefix().str() + "\"ts\":" + std::to_string(std::stoll(m[1]) - days * kDay) + m.suffix().str();
            out += l + '\n';
        }
        std::ofstream(dir / name, std::ios::binary | std::ios::trunc) << out;
    }
}

static std::string def_n(int n) { return "{\"n\":" + std::to_string(n) + ",\"pad\":\"" + std::string(1000, 'x') + "\"}"; }
static bool blob(const fs::path& dir, const std::string& def) {
    return fs::exists(dir / "defs" / (xi::sha256::sha256_bytes(def.data(), def.size()) + ".json"));
}

// Every def a kept line names is on disk and intact. `exact`: and nothing else is.
static bool store_ok(const fs::path& dir, bool exact) {
    std::set<std::string> want, have;
    for (auto name : {"index.jsonl", "workflows.jsonl"})
        for (auto& l : lines(dir / name)) {
            if (!xi::config::canonical(l)) { std::fprintf(stderr, "bad line %s\n", l.c_str()); return false; }
            const std::regex re("\"hash\":\"([0-9a-f]{64})\"");
            for (std::sregex_iterator it(l.begin(), l.end(), re), end; it != end; ++it) want.insert((*it)[1]);
        }
    for (auto& e : fs::directory_iterator(dir / "defs")) have.insert(e.path().filename().string());
    for (auto& h : want) {
        auto b = xi::config::detail::read_file(dir / "defs" / (h + ".json"));
        if (!b || xi::sha256::sha256_bytes(b->data(), b->size()) != h) { std::fprintf(stderr, "lost def %s\n", h.c_str()); return false; }
    }
    return !exact || have.size() == want.size();
}

static const std::string P = "c:/proj/a", Q = "c:/proj/b";
static xi::config::SourceSnapshot source(const std::string& text) {
    xi::config::SourceSnapshot s;
    s.source = "inspect.cpp";
    s.files = {{"inspect.cpp", text}};
    s.hash = xi::sha256::sha256_bytes(text.data(), text.size());
    return s;
}

// cam: gens 1-3 old, 5 new. idle: gen 4 old (its newest). side: last line old, names cam
// gen 1 and script 1. Script 2 is old and only in an old line of main.
static void fill(const fs::path& dir) {
    using namespace xi::config;
    auto set = [](History& h, const std::string& project, const std::string& name, int n) {
        return h.commit(project, name, "probe", "set_instance_def", "a", def_n(n), false).gen;
    };
    {
        History h;
        h.open(dir, "boot-old");
        set(h, P, "cam", 1);
        h.record_script(P, 1, source("one"), {}, "a", {"main", "side"});
        h.append_workflows(h.reserve_workflows(P, 1, {{"side", {{"cam"}}}}, {{"cam", 1}}));
        set(h, P, "cam", 2);
        h.record_script(P, 2, source("two"), {}, "a", {"main"});
        h.append_workflows(h.reserve_workflows(P, 2, {{"main", {{"cam"}}}}, {{"cam", 2}}));
        set(h, P, "cam", 3);
        set(h, Q, "idle", 4);
        h.close();
    }
    age(dir, 400);
    History h;
    h.open(dir, "boot-new");
    h.mark_persisted(P, {"cam"});   // a save today does not make gen 3 younger
    set(h, P, "cam", 5);
    h.record_script(P, 1, source("three"), {}, "a", {"main"});
    h.close();
}

static int retention(const fs::path& root, const std::string& self) {
    using namespace xi::config;
    std::string err;
    const auto one = source("one").hash, two = source("two").hash, three = source("three").hash;
    {
        const auto dir = root / "keep";
        fill(dir);
        History h;
        h.open(dir, "boot-3");
        CHECK(h.prune({0, 0}).entries == 0 && h.prune({500, 0}).entries == 0);
        const auto p = h.prune({});
        CHECK(p.entries == 4 && p.workflows == 4 && p.scripts == 1);   // gens 1, 2, 3 + the flip of 3
        CHECK(blob(dir, def_n(1)));                                    // side's last line
        CHECK(!blob(dir, def_n(2)) && !blob(dir, def_n(3)));
        CHECK(h.def_at(Q, "idle", 4, err) == def_n(4));                // newest of its target
        CHECK(h.def_at(P, "cam", 5, err) == def_n(5));
        CHECK(fs::exists(dir / "scripts" / one / "inspect.cpp") && fs::exists(dir / "scripts" / three));
        CHECK(!fs::exists(dir / "scripts" / two) && count_files(dir / "scripts") == 2);
        CHECK(store_ok(dir, true));
        for (uint64_t g : {1, 2, 3}) {
            CHECK(!h.def_at(P, "cam", g, err) && err.find("no longer in the history") != std::string::npos);
        }
        CHECK(!h.def_at(P, "cam", 99, err) && err.find("no generation 99") != std::string::npos);
        // The line offsets moved: reads and appends still hit the right lines.
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "a", def_n(6), false).gen == 6);
        CHECK(h.def_at(P, "cam", 6, err) == def_n(6) && h.entry_at(Q, "idle", 4, err)->instance == "idle");
        CHECK(canonical(h.entries_json(P, "cam", 50)) && h.entries_json(P, "cam", 50).find("pruned") == std::string::npos);
        const auto size = fs::file_size(dir / "index.jsonl");
        CHECK(h.prune({}).files == 0 && fs::file_size(dir / "index.jsonl") == size);   // nothing left to do
        h.close();
        History h2;
        h2.open(dir, "boot-4");
        CHECK(!h2.def_at(P, "cam", 2, err) && err.find("up to generation 3 were removed") != std::string::npos);
        CHECK(h2.def_at(P, "cam", 5, err) == def_n(5) && h2.gen(P, "cam") == 6 && h2.gen(Q, "idle") == 4);
        // A later pass keeps one line per target, with the newest removed generation.
        CHECK(h2.prune({}, xi::wall_ms() + 800 * kDay).entries == 1);
        CHECK(!h2.def_at(P, "cam", 5, err) && err.find("up to generation 5") != std::string::npos);
        CHECK(h2.def_at(P, "cam", 6, err) && lines(dir / "index.jsonl").size() == 3);
        h2.close();
    }
    {   // Changes made while a pass runs.
        const auto dir = root / "race";
        fill(dir);
        History h;
        h.open(dir, "boot-3");
        int n = 0;
        h.on_prune_step = [&](const char* s) {
            if (std::string(s) == "file") return;
            h.commit(P, "cam", "probe", "set_instance_def", "a", def_n(100 + n), false);   // into the file being replaced
            h.commit(P, "other", "probe", "set_instance_def", "a", def_n(++n % 2 ? 2 : 3), false);   // a def about to go
        };
        CHECK(h.prune({}).entries == 4 && n == 6);
        h.on_prune_step = nullptr;
        CHECK(blob(dir, def_n(2)) && blob(dir, def_n(3)) && store_ok(dir, true));
        CHECK(h.def_at(P, "other", h.gen(P, "other"), err) == def_n(3));
        for (int i = 0; i < n; ++i) CHECK(h.def_at(P, "cam", 6 + 2 * i, err) == def_n(100 + i));
        h.close();
    }
    {   // Metadata that cannot be read ends the pass before the first change.
        const auto dir = root / "stat";
        fill(dir);
        History h;
        h.open(dir, "boot-3");
        std::string what;
        auto fails_on = [&](const std::string& name) {
            h.on_stat = [=](const fs::path& f, std::error_code& ec) {
                if (f.filename().string().find(name) == 0) ec = std::make_error_code(std::errc::io_error);
            };
            try { h.prune({}); return false; } catch (const std::exception& e) { what = e.what(); return true; }
        };
        const auto count = [&] { return count_files(dir / "defs") + count_files(dir / "scripts") * 100 + lines(dir / "index.jsonl").size() * 1000; };
        const auto before = count();
        for (auto name : {"workflows.jsonl", "scripts.jsonl", "index.jsonl", "inspect.cpp"}) {
            CHECK(fails_on(name) && what.find(name) != std::string::npos);
            CHECK(count() == before && store_ok(dir, false) && blob(dir, def_n(1)) && blob(dir, def_n(2)));
        }
        h.on_stat = nullptr;
        // An unreadable line still protects what it names.
        const std::string hash = xi::sha256::sha256_bytes(def_n(2).data(), def_n(2).size());
        std::ofstream(dir / "workflows.jsonl", std::ios::binary | std::ios::app) << "{\"hash\":\"" << hash << "\",,\n";
        CHECK(h.prune({}).entries == 4 && blob(dir, def_n(2)) && !blob(dir, def_n(3)));
        h.close();
    }
    {   // A def read while a pass removes its generation: looked up = readable.
        const auto dir = root / "reader";
        fill(dir);
        History h;
        h.open(dir, "boot-3");
        size_t entries = 0;
        h.on_def_lookup = [&] { entries = h.prune({}).entries; };
        std::string plugin;
        CHECK(h.def_at(P, "cam", 2, err, &plugin) == def_n(2) && entries == 4 && plugin == "probe");
        h.on_def_lookup = nullptr;
        CHECK(!h.def_at(P, "cam", 2, err) && blob(dir, def_n(2)));
        h.prune({});                                                   // no reader any more
        CHECK(!blob(dir, def_n(2)) && store_ok(dir, true));
        h.close();
    }
    {   // Size cap: oldest first, the last minutes and the newest of each target stay.
        const auto dir = root / "cap";
        {
            History h;
            h.open(dir, "b");
            for (int i = 0; i < 50; ++i) h.commit(P, i ? "cam" : "idle", "probe", "set_instance_def", "a", def_n(i), false);
            CHECK(h.prune({0, 20000}).entries == 0);   // all younger than the last minutes
            h.close();
        }
        // One day apart.
        std::string out;
        int i = 0;
        for (auto l : lines(dir / "index.jsonl"))
            out += std::regex_replace(l, std::regex(R"("ts":\d+)"),
                                      "\"ts\":" + std::to_string(xi::wall_ms() - (60 - i++) * kDay)) + '\n';
        std::ofstream(dir / "index.jsonl", std::ios::binary | std::ios::trunc) << out;
        History h;
        h.open(dir, "b2");
        CHECK(h.prune({0, 20000}).entries > 30);
        uint64_t bytes = fs::file_size(dir / "index.jsonl");
        for (auto& e : fs::directory_iterator(dir / "defs")) bytes += e.file_size();
        CHECK(bytes <= 20000 && bytes > 14000 && store_ok(dir, true));
        CHECK(h.def_at(P, "idle", 1, err) == def_n(0) && h.def_at(P, "cam", 50, err) && h.def_at(P, "cam", 45, err));
        CHECK(!h.def_at(P, "cam", 10, err));
        CHECK(h.prune({0, 10}).entries > 0 && h.def_at(P, "idle", 1, err) && h.def_at(P, "cam", 50, err));   // cap out of reach
        h.close();
    }
    // A process killed after any step: the next start reads everything that is named,
    // and the next pass finishes the job.
    int crashes = 0;
    for (int step = 1;; ++step) {
        const auto dir = root / ("crash" + std::to_string(step));
        fill(dir);
        std::ofstream(dir / "index.jsonl.prune.tmp") << "{\"half";   // an earlier crash mid-write
        std::ofstream(dir / "defs" / "x.boot-x-1.tmp") << "half";
#ifdef _WIN32
        const std::string cmd = "\"\"" + self + "\" --crash " + std::to_string(step) + " \"" + dir.string() + "\"\"";
#else
        const std::string cmd = "\"" + self + "\" --crash " + std::to_string(step) + " \"" + dir.string() + "\"";
#endif
        const bool crashed = std::system(cmd.c_str()) != 0;
        History h;
        h.open(dir, "boot-5");
        CHECK(store_ok(dir, false));
        CHECK(h.def_at(P, "cam", 5, err) == def_n(5) && h.def_at(Q, "idle", 4, err) == def_n(4));
        auto g2 = h.def_at(P, "cam", 2, err);
        CHECK(g2 ? *g2 == def_n(2) : err.find("no longer in the history") != std::string::npos);
        CHECK(h.commit(P, "cam", "probe", "set_instance_def", "a", def_n(7), false).gen > 5);
        h.prune({});
        CHECK(store_ok(dir, true) && blob(dir, def_n(1)) && !blob(dir, def_n(2)));
        CHECK(count_files(dir / "scripts") == 2 && !h.def_at(P, "cam", 2, err));
        CHECK(!fs::exists(dir / "index.jsonl.prune.tmp"));
        h.close();
        if (!crashed) break;
        ++crashes;
    }
    CHECK(crashes == 9);   // 3 files x (written, swapped) + 2 defs + 1 archive
    {   // The background thread: a pass at start, then on the timer; close() ends it.
        const auto dir = root / "thread";
        fill(dir);
        History h;
        h.open(dir, "boot-3");
        h.start_retention({}, std::chrono::milliseconds(20));
        auto gone = [&](uint64_t g) {
            for (int i = 0; i < 500; ++i) {
                if (!h.def_at(P, "cam", g, err) && err.find("no longer") != std::string::npos) return true;
                std::this_thread::sleep_for(std::chrono::milliseconds(10));
            }
            return false;
        };
        CHECK(gone(2));
        for (int i = 0; i < 200; ++i) h.commit(P, "cam", "probe", "set_instance_def", "a", def_n(i), false);
        h.close();
        CHECK(store_ok(dir, false) && lines(dir / "index.jsonl").size() == 203);   // 1 mark, idle 4, cam 5, 200 new
    }
    {   // events.json
        const auto f = root / "events.json";
        Retention r;
        CHECK(load_retention(f, r, err) && r.max_age_days == 365 && r.max_bytes == (1ull << 30));
        auto load = [&](const char* text) { std::ofstream(f, std::ios::trunc) << text; return load_retention(f, r, err); };
        CHECK(load(R"({"audit":{"max_age_days":3}})") && r.max_age_days == 365);
        CHECK(load(R"({"history":{"max_age_days":730}})") && r.max_age_days == 730 && r.max_bytes == (1ull << 30));
        for (auto bad : {R"({"history":{"max_age_days":-1}})", R"({"history":{"max_bytes":"1"}})",
                         R"({"history":{"max_age_days":0.5}})", R"({"history":5})", "{"})
            CHECK(!load(bad) && !err.empty() && r.max_age_days == 730);
    }
    return 0;
}

// config_at: a wf_gen resolves to the script and the def of every target a run of it saw.
static int resolve_generation(const fs::path& dir) {
    using namespace xi::config;
    History h;
    std::string err;
    h.open(dir, "boot-1");
    auto set = [&](const std::string& project, const std::string& name, int n) {
        return h.commit(project, name, name[0] == '$' ? "" : "probe", "set_instance_def", "a", def_n(n), false).gen;
    };
    auto bump = [&](std::vector<History::Cause> why) {
        auto b = h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, why);
        h.append_workflows(b);
        return b.gens["main"];
    };
    auto defs = [&](uint64_t gen) {   // "cam=1 side=2 "
        std::string s;
        auto c = h.config_at(P, "main", gen, err);
        if (!c) return "error: " + err;
        for (auto& t : c->targets) {
            auto d = h.def_of(t, err);
            s += t.instance + "=" + std::to_string(std::stoi(d->substr(5))) + " ";
        }
        return s;
    };
    set(P, "stale", 9);   // an earlier opening of the project: not part of this one
    h.begin_session();
    set(P, "cam", 1);
    set(P, "side", 2);
    set(P, "gone", 3);
    set(Q, "other", 4);
    const auto g1 = h.record_script(P, 1, source("one"), {}, "a").wf_gens["main"];
    CHECK(defs(g1) == "cam=1 gone=3 side=2 " && h.config_at(P, "main", g1, err)->current);
    set(P, "side", 5);    // no trace names it: still generation g1, whose later runs may use it
    CHECK(defs(g1) == "cam=1 gone=3 side=5 ");
    auto c = set(P, "cam", 6);
    const auto g2 = bump({{"cam", c}});
    h.commit(P, "gone", "probe", "remove_instance", "a", std::nullopt, false);
    c = set(P, "$param:lim", 7);
    const auto g3 = bump({{"$param:lim", c, true}});
    set(P, "side", 8);
    const auto s4 = h.record_script(P, 2, source("two"), {}, "a");
    const auto g4 = s4.wf_gens.at("main");
    set(P, "side", 10);
    CHECK(defs(g1) == "cam=1 gone=3 side=5 ");   // up to the change that ended it
    CHECK(defs(g2) == "cam=6 side=5 ");
    CHECK(defs(g3) == "$param:lim=7 cam=6 side=8 ");
    CHECK(defs(g4) == "$param:lim=7 cam=6 side=10 ");
    auto at = h.config_at(P, "main", g2, err);
    CHECK(at && !at->current && at->script_generation == 1 && at->source_hash == source("one").hash);
    CHECK(h.config_at(P, "main", g4, err)->source_hash == source("two").hash);
    // Two changes of one commit: neither belongs to the generation before.
    const auto a = set(P, "cam", 11), b = set(P, "side", 12);
    const auto g5 = bump({{"side", b}, {"cam", a}});
    CHECK(defs(g4) == "$param:lim=7 cam=6 side=10 " && defs(g5) == "$param:lim=7 cam=11 side=12 ");
    CHECK(defs(g5 + 1).find("no generation") != std::string::npos && defs(0).find("error") == 0);
    CHECK(!h.config_at(Q, "main", g1, err) && !h.config_at(P, "nope", g1, err));
    // Opened again: the old generation keeps its own defs.
    h.begin_session();
    set(P, "cam", 13);
    h.record_script(P, 3, source("one"), {}, "a");
    CHECK(defs(g5) == "$param:lim=7 cam=11 side=12 ");
    h.close();
    {
        History h2;   // the same after a restart
        h2.open(dir, "boot-2");
        auto x = h2.config_at(P, "main", g2, err);
        CHECK(x && x->targets.size() == 2 && x->script_generation == 1);
        h2.close();
        age(dir, 400, {"index.jsonl"});
    }
    // Retention took a def this generation needs: an error, never an older def or a hole.
    History h3;
    h3.open(dir, "boot-3");
    CHECK(h3.prune({}).entries > 0);
    CHECK(!h3.config_at(P, "main", g5, err) && err.find("removed by the history retention") != std::string::npos);
    h3.close();
    return 0;
}

// config_at gives the complete config or an error, whatever went missing.
static int incomplete_history(const fs::path& root) {
    using namespace xi::config;
    std::string err;
    auto refused = [&](History& h, uint64_t gen, const char* why) {
        err.clear();
        auto c = h.config_at(P, "main", gen, err);
        if (c || err.find(why) == std::string::npos) std::fprintf(stderr, "got: %s\n", c ? "a config" : err.c_str());
        return !c && err.find(why) != std::string::npos;
    };
    auto set = [&](History& h, const char* name, int n) {
        return h.commit(P, name, "probe", "set_instance_def", "a", def_n(n), false).gen;
    };
    // `file` cannot be appended to while this lives: a directory has its name.
    struct Block {
        fs::path f, keep;
        explicit Block(const fs::path& p) : f(p), keep(p) { keep += ".keep"; fs::rename(f, keep); fs::create_directory(f); }
        ~Block() { fs::remove(f); fs::rename(keep, f); }
    };
    {
        // An index write fails and a LATER change of the same target works.
        History h;
        h.open(root / "index", "b1");
        h.begin_session();
        set(h, "cam", 1);
        const auto g1 = h.record_script(P, 1, source("one"), {}, "a").wf_gens["main"];
        uint64_t lost;
        { Block b(root / "index" / "index.jsonl"); lost = set(h, "cam", 2); CHECK(refused(h, g1, "write failed")); }
        auto b2 = h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, {{"cam", lost}});
        h.append_workflows(b2);
        const auto c3 = set(h, "cam", 3);
        auto b3 = h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, {{"cam", c3}});
        h.append_workflows(b3);
        CHECK(h.config_at(P, "main", g1, err) && refused(h, b2.gens["main"], "write failed"));
        CHECK(h.config_at(P, "main", b3.gens["main"], err));
        h.close();
        History again;   // and it is still known after a restart
        again.open(root / "index", "b2");
        CHECK(again.config_at(P, "main", g1, err) && refused(again, b2.gens["main"], "write failed"));
        CHECK(again.config_at(P, "main", b3.gens["main"], err));
        again.close();
        // Without the note, the generation's own line says what it needs.
        auto text = *detail::read_file(root / "index" / "index.jsonl");
        const auto at = text.find("{\"unwritten\"");
        CHECK(at != std::string::npos);
        text.erase(at, text.find('\n', at) + 1 - at);
        std::ofstream(root / "index" / "index.jsonl", std::ios::binary | std::ios::trunc) << text;
        History bare;
        bare.open(root / "index", "b3");
        CHECK(refused(bare, b2.gens["main"], "is not in the history"));
        bare.close();
    }
    {
        // The line of the NEXT workflow generation is missing: where this one ended is unknown.
        History h;
        h.open(root / "wf", "b1");
        h.begin_session();
        set(h, "cam", 1);
        const auto g1 = h.record_script(P, 1, source("one"), {}, "a").wf_gens["main"];
        {
            Block b(root / "wf" / "workflows.jsonl");
            CHECK(!h.append_workflows(h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, {{"cam", set(h, "cam", 2)}})).empty());
        }
        CHECK(refused(h, g1, "the generation after it"));
        auto b3 = h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, {{"cam", set(h, "cam", 3)}});
        CHECK(h.append_workflows(b3).empty());
        CHECK(refused(h, g1, "the generation after it") && h.config_at(P, "main", b3.gens["main"], err));
        h.close();
    }
    {
        // Retention removed a needed def AND a newer one beyond this generation.
        History h;
        h.open(root / "ret", "b1");
        h.begin_session();
        set(h, "cam", 1);
        const auto g1 = h.record_script(P, 1, source("one"), {}, "a").wf_gens["main"];
        for (int n = 2; n < 5; ++n) {
            auto b = h.reserve_workflows(P, 1, {{"main", {{"cam"}}}}, {{"cam", set(h, "cam", n)}});
            h.append_workflows(b);
        }
        h.close();
        age(root / "ret", 400, {"index.jsonl"});
        h.open(root / "ret", "b2");
        CHECK(h.prune({}).entries == 3 && refused(h, g1, "removed by the history retention"));
        h.close();
    }
    {
        // A renamed instance: nothing is left under the old name.
        History h;
        h.open(root / "ren", "b1");
        h.begin_session();
        set(h, "det", 1);
        h.record_script(P, 1, source("one"), {}, "a");
        const auto gone = h.commit(P, "det", "probe", "rename_instance", "a", std::nullopt, false).gen;
        const auto made = h.commit(P, "det2", "probe", "rename_instance", "a", def_n(1), false, "det").gen;
        auto b = h.reserve_workflows(P, 1, {{"main", {{"det"}}}}, {{"det", gone}, {"det2", made}});
        h.append_workflows(b);
        auto c = h.config_at(P, "main", b.gens["main"], err);
        CHECK(c && c->targets.size() == 1 && c->targets[0].instance == "det2");
        h.close();
    }
    {
        // The history goes with the instance (its key), not with the name.
        const auto dir = root / "ids";
        const auto gens = [&](const History& h, const char* name) {
            const auto j = h.entries_json(P, name, 100);
            std::vector<uint64_t> out;
            yyjson_doc* d = yyjson_read(j.data(), j.size(), 0);
            size_t i, n; yyjson_val* e;
            yyjson_arr_foreach(yyjson_obj_get(yyjson_doc_get_root(d), "entries"), i, n, e)
                out.push_back(yyjson_get_uint(yyjson_obj_get(e, "def_gen")));
            yyjson_doc_free(d);
            return out;
        };
        using G = std::vector<uint64_t>;
        History h;
        h.open(dir, "b1");
        const auto g1 = set(h, "det", 1);   // a line as every older backend wrote it
        const auto g2 = h.commit(P, "det", "probe", "rename_instance", "a", std::nullopt, false, {}, false, "project", "det").gen;
        const auto g3 = h.commit(P, "main", "probe", "rename_instance", "a", def_n(1), false, "det", false, "project", "det").gen;
        const auto g4 = h.commit(P, "det", "probe", "create_instance", "a", def_n(7), false, {}, false, "project", "det~1").gen;
        const auto g5 = h.commit(P, "main", "probe", "set_instance_def", "a", def_n(2), false, {}, false, "project", "det").gen;
        for (int boot = 0; boot < 2; ++boot) {
            CHECK(gens(h, "main") == (G{g1, g2, g3, g5}) && gens(h, "det") == G{g4});
            CHECK(h.def_at(P, "main", g1, err) && !h.def_at(P, "det", g1, err) && !h.def_at(P, "main", g4, err));
            h.close();
            if (!boot) h.open(dir, "b2");
        }
    }
    return 0;
}

int main(int argc, char** argv) {
    using namespace xi::config;
    if (argc == 4 && std::string(argv[1]) == "--crash") {
        History h;
        h.open(argv[3], "boot-crash");
        int n = std::stoi(argv[2]);
        h.on_prune_step = [&](const char*) { if (--n == 0) std::_Exit(42); };
        h.prune({});
        std::_Exit(0);
    }
    auto root = fs::current_path() / ("config-history-test-" + std::to_string(std::random_device{}()));
    fs::create_directories(root);
    const auto dir = root / "history";
    int rc = 0;
    rc = [&]() -> int {
        // Canonical JSON: key order and whitespace do not change the hash.
        CHECK(canonical(R"({ "b":1, "a":{"y":2,"x":[3,{"d":1,"c":2}]} })") ==
              std::string(R"({"a":{"x":[3,{"c":2,"d":1}],"y":2},"b":1})"));
        CHECK(!canonical("{"));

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
        if (int rc = resolve_generation(root / "resolve")) return rc;
        if (int rc = incomplete_history(root / "incomplete")) return rc;
        return retention(root, fs::absolute(argv[0]).string());
    }();
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("config_history: OK");
    return rc;
}
