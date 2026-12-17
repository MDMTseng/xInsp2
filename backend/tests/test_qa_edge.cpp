//
// test_qa_edge.cpp — QA Agent EDGE unit for the FE crash-report parser.
//
// Viewpoint: resource / security / edge cases (test plan §1 CR-U*). This pins
// xi::enrich_from_crash_report (proposed extraction of fe_main.cpp's file-static
// enrich_from_crash_report into the portable header xi_crash_report.hpp). The
// parser is the bit of the FE that turns a dead backend's log into the forensic
// fields an operator/PLC sees in the safe-state line, so its NEGATIVE behaviour
// (no minidump line, missing/corrupt json, multiple lines) matters as much as
// the happy path: it must never throw and must degrade to empty fields.
//
// Self-contained: each case writes its own be.log + sibling .dmp/.json into a
// unique temp dir, so the minidump path the log names resolves to a real file
// the parser reads — exactly the runtime contract. No process spawning, no
// network; mirrors the CHECK(cond) + tmpfile style of test_safe_state.cpp.
//
// Build: see CMake add lines in the EDGE report. Run: test_qa_edge[.exe].
//
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <vector>

#include <xi/xi_crash_report.hpp>
#include <xi/xi_log_keep.hpp>
#include <xi/xi_crash_history.hpp>
#include <xi/xi_fe_status.hpp>
#include <xi/xi_be_health.hpp>
#include <xi/xi_heartbeat.hpp>
#include <xi/xi_be_exit.hpp>

namespace fs = std::filesystem;

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)

// A throw out of the parser is itself a failure (the FE calls it on the death
// path and must not let an exception abort going safe).
#define CHECK_NOTHROW(stmt)                                                    \
    do {                                                                       \
        try { stmt; }                                                          \
        catch (const std::exception& e) {                                     \
            std::fprintf(stderr, "FAIL %s:%d: threw %s\n", __FILE__, __LINE__, e.what()); \
            ++g_failures;                                                      \
        } catch (...) {                                                        \
            std::fprintf(stderr, "FAIL %s:%d: threw (non-std)\n", __FILE__, __LINE__); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)

static void write_file(const fs::path& p, const std::string& s) {
    std::ofstream f(p, std::ios::binary);
    f << s;
}

// Make a unique scratch dir for one case so sibling .dmp/.json resolve cleanly.
static fs::path scratch(const char* tag) {
    fs::path d = fs::temp_directory_path() / ("xinsp2-qa-edge-" + std::string(tag));
    std::error_code ec;
    fs::remove_all(d, ec);
    fs::create_directories(d, ec);
    return d;
}

static std::string read_file(const fs::path& p) {
    std::ifstream f(p, std::ios::binary);
    return std::string(std::istreambuf_iterator<char>(f), {});
}

// The log of a dead backend is moved aside, the last 5 of them.
static void log_keep() {
    fs::path d = scratch("logkeep");
    const std::string log = (d / "be.log").string();
    const auto kept = [&] {
        std::vector<std::string> v;
        for (auto& e : fs::directory_iterator(d)) if (e.path() != log) v.push_back(read_file(e.path()));
        std::sort(v.begin(), v.end());
        return v;
    };
    const auto died = [&](const std::string& text, int age_s) {
        write_file(log, text);
        fs::last_write_time(log, fs::file_time_type::clock::now() - std::chrono::seconds(age_s));
        return xi::keep_log(log);
    };
    CHECK(xi::keep_log(log).empty());             // the first start
    for (int i = 1; i <= 7; ++i) {
        const std::string name = died(std::to_string(i), 100 - i);
        CHECK(read_file(name) == std::to_string(i) && !fs::exists(log));
    }
    const std::vector<std::string> last = {"3", "4", "5", "6", "7"};
    CHECK(kept() == last);
    CHECK(died("", 0).empty() && kept() == last); // an empty one does not push out a real one

    // The oldest cannot be replaced: the next one is. None can: nothing changes.
    const auto block = [&](const char* text) {
        for (int i = 1; i <= xi::kKeptLogs; ++i) {
            const fs::path p = log + "." + std::to_string(i);
            if (!fs::is_regular_file(p) || read_file(p) != text) continue;
            fs::remove(p);
            fs::create_directories(p / "x");
            fs::last_write_time(p, fs::file_time_type::clock::now() - std::chrono::hours(1));
        }
    };
    block("3");
    CHECK(!died("8", 10).empty());
    for (const char* t : {"5", "6", "7", "8"}) block(t);
    CHECK(died("9", 5).empty() && read_file(log) == "9");
    CHECK(xi::keep_log(d.string()).empty());      // not a file
    std::error_code ec;
    fs::remove_all(d, ec);
}

int main() {
    using xi::BeExitEvent;
    log_keep();

    // CR-U1: parse a known-good report -> fills exception/module/last_phase.
    {
        fs::path d = scratch("u1");
        fs::path dmp = d / "xinsp-backend-1234-20260530.dmp";
        write_file(dmp, std::string("MDMP", 4));  // contents irrelevant; parser only needs the path
        write_file(fs::path(dmp).replace_extension(".json"),
                   R"({"exception":{"name":"ACCESS_VIOLATION","module":"plugin_v0.dll"},)"
                   R"("context":{"last_phase":"inspect"}})");
        write_file(d / "be.log",
                   "[backend] booting\n"
                   "[backend] FATAL — minidump: " + dmp.string() + "\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(ev.exception_name == "ACCESS_VIOLATION");
        CHECK(ev.faulting_module == "plugin_v0.dll");
        CHECK(ev.last_phase == "inspect");
        CHECK(!ev.report_path.empty());
        CHECK(fs::path(ev.report_path).extension() == ".json");
    }

    // CR-U2: context.last_phase empty -> threads[] fallback, prefers "inspect".
    // The first thread carries a non-empty breadcrumb ("idle"); a later one
    // carries "inspect" — the parser must end on "inspect", not the first hit.
    {
        fs::path d = scratch("u2");
        fs::path dmp = d / "be-crash.dmp";
        write_file(dmp, "x");
        write_file(fs::path(dmp).replace_extension(".json"),
                   R"({"exception":{"name":"ACCESS_VIOLATION"},)"
                   R"("context":{"last_phase":""},)"
                   R"("threads":[{"last_phase":"idle"},{"last_phase":"inspect"},{"last_phase":"teardown"}]})");
        write_file(d / "be.log", "minidump: " + dmp.string() + "\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(ev.last_phase == "inspect");
        CHECK(ev.exception_name == "ACCESS_VIOLATION");
    }

    // CR-U3: be.log has NO "minidump:" line -> no throw, fields stay empty.
    {
        fs::path d = scratch("u3");
        write_file(d / "be.log",
                   "[backend] booting\n[backend] healthy (port up)\n[backend] shutting down\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(ev.report_path.empty());
        CHECK(ev.exception_name.empty());
        CHECK(ev.faulting_module.empty());
        CHECK(ev.last_phase.empty());
    }

    // CR-U3b: be.log itself missing -> no throw, everything empty.
    {
        fs::path d = scratch("u3b");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "does-not-exist.log").string(), ev));
        CHECK(ev.report_path.empty());
        CHECK(ev.exception_name.empty());
    }

    // CR-U4: sibling .json MISSING -> report_path set (so the operator can look),
    // other fields empty, no throw.
    {
        fs::path d = scratch("u4");
        fs::path dmp = d / "orphan.dmp";
        write_file(dmp, "x");  // .dmp exists, .json deliberately does NOT
        write_file(d / "be.log", "minidump: " + dmp.string() + "\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(!ev.report_path.empty());
        CHECK(fs::path(ev.report_path).extension() == ".json");
        CHECK(ev.exception_name.empty());
        CHECK(ev.faulting_module.empty());
        CHECK(ev.last_phase.empty());
    }

    // CR-U4b: sibling .json CORRUPT (not valid JSON) -> report_path set, no throw,
    // forensic fields empty (yyjson_read returns null, parser bails cleanly).
    {
        fs::path d = scratch("u4b");
        fs::path dmp = d / "corrupt.dmp";
        write_file(dmp, "x");
        write_file(fs::path(dmp).replace_extension(".json"),
                   "{ this is not valid json :: <<>> ");
        write_file(d / "be.log", "minidump: " + dmp.string() + "\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(!ev.report_path.empty());
        CHECK(ev.exception_name.empty());
        CHECK(ev.last_phase.empty());
    }

    // CR-U5: multiple "minidump:" lines -> LAST wins (most recent crash). The
    // first names a stale report (WRONG_OLD); the parser must read the second.
    {
        fs::path d = scratch("u5");
        fs::path old_dmp = d / "old.dmp";
        fs::path new_dmp = d / "new.dmp";
        write_file(old_dmp, "x");
        write_file(new_dmp, "x");
        write_file(fs::path(old_dmp).replace_extension(".json"),
                   R"({"exception":{"name":"WRONG_OLD","module":"stale.dll"}})");
        write_file(fs::path(new_dmp).replace_extension(".json"),
                   R"({"exception":{"name":"ACCESS_VIOLATION","module":"plugin_v0.dll"},)"
                   R"("context":{"last_phase":"inspect"}})");
        write_file(d / "be.log",
                   "first run — minidump: " + old_dmp.string() + "\n"
                   "respawn, crashed again — minidump: " + new_dmp.string() + "\n");
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(ev.exception_name == "ACCESS_VIOLATION");   // not WRONG_OLD
        CHECK(ev.faulting_module == "plugin_v0.dll");     // not stale.dll
        CHECK(ev.last_phase == "inspect");
        CHECK(fs::path(ev.report_path).stem() == "new");  // resolved to the LAST dmp
    }

    // CR-U6 (edge/security): a "minidump:" path containing spaces + an embedded
    // ".dmp" earlier in the string. Non-greedy (.+?\.dmp) stops at the FIRST
    // ".dmp"; we just require no throw and that report_path is the .json sibling.
    {
        fs::path d = scratch("u6");
        fs::path dmp = d / "weird name.dmp";
        write_file(dmp, "x");
        write_file(fs::path(dmp).replace_extension(".json"),
                   R"({"exception":{"name":"ACCESS_VIOLATION"}})");
        write_file(d / "be.log", "minidump: " + dmp.string() + "  \r\n");  // trailing ws/CR
        BeExitEvent ev;
        CHECK_NOTHROW(xi::enrich_from_crash_report((d / "be.log").string(), ev));
        CHECK(!ev.report_path.empty());
        CHECK(fs::path(ev.report_path).extension() == ".json");
    }

    // ---- crash_history_line (pure JSONL builder) ----------------------------
    // CH-U1: a fully-populated event -> all fields present; a Windows path's
    // backslashes are JSON-escaped (\\), the count + cap flag are unquoted.
    {
        BeExitEvent ev;
        ev.reason          = xi::BeExitReason::BackendExit;
        ev.backend_rc      = (int)0xC0000005;
        ev.exception_name  = "ACCESS_VIOLATION";
        ev.faulting_module = "plugin_v0.dll";
        ev.last_phase      = "inspect";
        ev.dump_path       = R"(C:\tmp\xinsp2\crashdumps\be-1.dmp)";
        ev.report_path     = R"(C:\tmp\xinsp2\crashdumps\be-1.json)";
        ev.ts_ms           = 1717200000000LL;
        std::string line = xi::crash_history_line(ev, /*consecutive=*/3, /*cap_hit=*/false);
        CHECK(line.front() == '{' && line.back() == '}');
        CHECK(line.find("\"reason\":\"BackendExit\"") != std::string::npos);
        CHECK(line.find("\"exception\":\"ACCESS_VIOLATION\"") != std::string::npos);
        CHECK(line.find("\"module\":\"plugin_v0.dll\"") != std::string::npos);
        CHECK(line.find("\"phase\":\"inspect\"") != std::string::npos);
        CHECK(line.find("\"consecutive\":3") != std::string::npos);
        CHECK(line.find("\"cap_hit\":false") != std::string::npos);
        CHECK(line.find("\"ts_ms\":1717200000000") != std::string::npos);
        // backslashes escaped, no raw single backslash before a drive letter
        CHECK(line.find(R"(C:\\tmp\\xinsp2)") != std::string::npos);
        CHECK(line.find("\"dump\":\"") != std::string::npos);
    }

    // CH-U2: empty/default event still yields valid JSON with empty strings and
    // cap_hit=true honored. No throw on empties.
    {
        BeExitEvent ev;  // defaults: reason=BackendExit, all strings empty
        std::string line = xi::crash_history_line(ev, /*consecutive=*/6, /*cap_hit=*/true);
        CHECK(line.find("\"exception\":\"\"") != std::string::npos);
        CHECK(line.find("\"module\":\"\"") != std::string::npos);
        CHECK(line.find("\"dump\":\"\"") != std::string::npos);
        CHECK(line.find("\"cap_hit\":true") != std::string::npos);
        CHECK(line.find("\"consecutive\":6") != std::string::npos);
    }

    // CH-U3: control chars + quotes in a field are escaped (defensive — phase is
    // attacker-adjacent only via a corrupt report, but the builder must be total).
    {
        BeExitEvent ev;
        ev.last_phase = "a\"b\tc\nd";
        std::string line = xi::crash_history_line(ev, 1, false);
        CHECK(line.find(R"(\"b\tc\nd)") != std::string::npos);  // " \t \n all escaped
    }

    // ---- CrashHistory: bounded JSONL rotation + preserve-dir pruning --------
    // Guards the disk-fill bug (record() was pure-append, preserve_dir unbounded);
    // a chronically flapping line over weeks would otherwise fill the disk.
    // CH-U1: the JSONL rotates to a single .1 generation once it passes max_bytes.
    {
        fs::path d = scratch("ch1");
        fs::path jsonl = d / "crash-history.jsonl";
        // Tiny cap so a few records trip rotation; no preserve dir for this case.
        xi::CrashHistory hist(jsonl.string(), /*preserve_dir=*/std::string(),
                              /*max_bytes=*/200, /*max_preserved=*/100);
        BeExitEvent ev; ev.reason = xi::BeExitReason::BackendExit;
        for (int i = 0; i < 40; ++i) CHECK_NOTHROW(hist.record(ev, i, false));
        // Live file stays bounded (≈ one record past the cap), and a rotated .1
        // generation exists — so total on-disk is bounded, not 40 records growing.
        CHECK(fs::exists(jsonl));
        CHECK(fs::exists(d / "crash-history.jsonl.1"));
        CHECK(fs::file_size(jsonl) < 600u);   // not the full 40-record history
    }

    // CH-U2: preserve_dir keeps only the newest max_preserved dump+json pairs.
    {
        fs::path d = scratch("ch2");
        fs::path dumps = d / "dumps";        // a stable preserve dir
        for (int i = 0; i < 6; ++i) {        // 6 source dumps -> copied + pruned
            fs::path dmp = d / ("crash-" + std::to_string(i) + ".dmp");
            write_file(dmp, "MDMP");
            write_file(fs::path(dmp).replace_extension(".json"), "{}");
            // A fresh CrashHistory per record (the FE has one long-lived; here we
            // just exercise the prune). Cap to 4 preserved files.
            xi::CrashHistory hist((d / "h.jsonl").string(), dumps.string(),
                                  /*max_bytes=*/4u*1024*1024, /*max_preserved=*/4);
            BeExitEvent ev; ev.dump_path = dmp.string();
            CHECK_NOTHROW(hist.record(ev, i, false));
        }
        // 6 records each copy a .dmp+.json (12 files) but the dir is pruned to ≤4.
        size_t n = 0;
        std::error_code ec;
        for (auto& e : fs::directory_iterator(dumps, ec)) { (void)e; ++n; }
        CHECK(n <= 4);
    }

    // ---- FeStatus::render (pure status snapshot -> JSON) --------------------
    // FS-U1: healthy snapshot, no last_event -> "last_event":null, comms object.
    {
        xi::FeStatus st;
        st.state = "healthy"; st.port = 7823; st.respawn_max = 5;
        st.backend_pid = 4242; st.consecutive = 0; st.ts_ms = 123;
        st.comms_enabled = true; st.comms_state = "up";
        std::string j = st.render();
        CHECK(j.find("\"state\":\"healthy\"") != std::string::npos);
        CHECK(j.find("\"reason\":\"\"") != std::string::npos);
        CHECK(j.find("\"latched\":false") != std::string::npos);
        CHECK(j.find("\"backend_pid\":4242") != std::string::npos);
        CHECK(j.find("\"comms\":{\"enabled\":true,\"state\":\"up\"}") != std::string::npos);
        CHECK(j.find("\"last_event\":null") != std::string::npos);
    }

    // FS-U2: latched safe-state with forensics -> last_event object carries the
    // reason/exception/dump; latched=true; reason surfaced at top level.
    {
        xi::FeStatus st;
        st.state = "safe"; st.reason = "RespawnLimitExceeded"; st.latched = true;
        st.consecutive = 6; st.respawn_max = 5;
        xi::BeExitEvent e;
        e.reason = xi::BeExitReason::BackendExit;
        e.backend_rc = (int)0xC0000005;
        e.exception_name = "ACCESS_VIOLATION";
        e.faulting_module = "plugin_v0.dll";
        e.last_phase = "inspect";
        e.dump_path = R"(C:\t\be.dmp)";
        st.set_event(e);
        std::string j = st.render();
        CHECK(j.find("\"latched\":true") != std::string::npos);
        CHECK(j.find("\"reason\":\"RespawnLimitExceeded\"") != std::string::npos);
        CHECK(j.find("\"consecutive\":6") != std::string::npos);
        CHECK(j.find("\"last_event\":{") != std::string::npos);
        CHECK(j.find("\"exception\":\"ACCESS_VIOLATION\"") != std::string::npos);
        CHECK(j.find(R"("dump":"C:\\t\\be.dmp")") != std::string::npos);  // path escaped
    }

    // ---- BE health mirror: parse_be_health + FeStatus.be_health -------------
    // The FE reads the BE's health-mirror file (it can't call get_health without
    // stealing the single WS client slot) and re-exposes it in fe_status. These
    // pin the parser (BH-U*) and the render (FS-U3).
    {
        // BH-U1: a well-formed mirror parses into all three fields.
        xi::BeHealth bh;
        CHECK(xi::parse_be_health(
            R"({"state":"degraded","since_ms":1751430000123,"last_reason":"plugin_fault","ts_ms":1751430000200})",
            bh));
        CHECK(bh.valid);
        CHECK(bh.state == "degraded");
        CHECK(bh.since_ms == 1751430000123LL);
        CHECK(bh.last_reason == "plugin_fault");

        // BH-U2: a clean running mirror -> empty reason.
        xi::BeHealth bh2;
        CHECK(xi::parse_be_health(R"({"state":"running","since_ms":10,"last_reason":"","ts_ms":11})", bh2));
        CHECK(bh2.state == "running");
        CHECK(bh2.last_reason.empty());

        // BH-U3: torn / empty / no-"state" reads are rejected (valid=false), so a
        // mid-write poll just leaves the last-known health in place.
        xi::BeHealth bad;
        CHECK(xi::parse_be_health(R"({"state":"degraded","last_reason":"source_off","component":"cam","sources_off":["cam","c2"]})", bad));
        CHECK(bad.component == "cam" && bad.sources_off == std::vector<std::string>({"cam", "c2"}));
        xi::FeStatus s2;
        CHECK(s2.render().find("\"busy\":null") != std::string::npos);
        CHECK(s2.set_be_health(bad.state, 1, bad.last_reason, bad.component, bad.sources_off));
        CHECK(!s2.set_be_health(bad.state, 1, bad.last_reason, bad.component, bad.sources_off));
        CHECK(s2.set_be_health(bad.state, 1, bad.last_reason, bad.component, {}));
        s2.busy_command = "rollback"; s2.busy_until_ms = 5;
        CHECK(s2.render().find("\"busy\":{\"command\":\"rollback\",\"until_ms\":5}") != std::string::npos);
        CHECK(!xi::parse_be_health("", bad));
        CHECK(!bad.valid);
        CHECK(!xi::parse_be_health(R"({"state":"degrad)", bad));       // truncated JSON
        CHECK(!xi::parse_be_health(R"({"since_ms":5})", bad));         // no state key
        CHECK(!xi::parse_be_health(R"({"state":""})", bad));           // empty state
    }

    // heartbeat: a command that announced itself is waited for, until its deadline
    {
        const auto alive = [](xi::HeartbeatMonitor& m, const char* text, int64_t at) { return m.alive(xi::parse_heartbeat(text), at, 15000); };
        CHECK(xi::parse_heartbeat("57").counter == 57 && xi::parse_heartbeat("57").budget_ms == 0);
        CHECK(xi::parse_heartbeat("").counter == -1 && xi::parse_heartbeat("busy").counter == -1);
        CHECK(xi::parse_heartbeat("58 busy 600").budget_ms == 0);             // half written
        const auto h = xi::parse_heartbeat("58 busy 60000 set_instance_def\n");
        CHECK(h.counter == 58 && h.budget_ms == 60000 && h.command == "set_instance_def");
        xi::HeartbeatMonitor a;                                               // an older backend, or a wedge between commands
        CHECK(alive(a, "1", 0) && alive(a, "2", 1000) && alive(a, "2", 16000) && !alive(a, "2", 16001));
        xi::HeartbeatMonitor b;
        const char* busy = "3 busy 60000 set_instance_def\n";
        CHECK(alive(b, "2", 0) && alive(b, busy, 2000) && b.command() == "set_instance_def");
        CHECK(alive(b, busy, 62000));
        CHECK(!alive(b, busy, 62001));                                        // it overran: a hang
        xi::HeartbeatMonitor d;                                               // it came back: the normal window counts again
        CHECK(alive(d, busy, 0) && alive(d, "4", 40000) && d.command().empty() && !alive(d, "4", 55001));
        xi::HeartbeatMonitor e;                                               // a deadline shorter than the window shortens nothing
        CHECK(alive(e, "3 busy 10 ping\n", 0) && alive(e, "3 busy 10 ping\n", 15000));
        xi::HeartbeatMonitor g;                                               // unreadable for a while (review 7)
        CHECK(alive(g, busy, 0) && alive(g, "", 1000) && alive(g, busy, 2000) && alive(g, "", 59000) && !alive(g, busy, 60001));
        xi::HeartbeatMonitor i;
        CHECK(alive(i, "7", 0) && alive(i, "", 5000) && alive(i, "7", 10000) && !alive(i, "", 15001));
        xi::HeartbeatMonitor j;                                               // an older backend: half of "57" is no beat
        CHECK(alive(j, "57", 0) && alive(j, "5", 9000) && alive(j, "57", 9500) && !alive(j, "57", 15001));
        xi::HeartbeatMonitor k;                                               // the file of the process before could not go
        CHECK(alive(k, "57\n", 0) && alive(k, "1\n", 14000) && alive(k, "1\n", 28000));
        xi::HeartbeatMonitor f;                                               // no file at all
        CHECK(alive(f, "", 0) && !alive(f, "", 15001));
    }

    // FS-U3: FeStatus renders be_health as null until set, then as an object; a
    // real change is reported by set_be_health (drives the FE's publish-on-change).
    {
        xi::FeStatus st;
        st.state = "healthy";
        CHECK(st.render().find("\"be_health\":null") != std::string::npos);
        CHECK(st.set_be_health("running", 1751430000000LL, ""));   // first set -> changed
        CHECK(!st.set_be_health("running", 1751430000000LL, ""));  // identical -> no change
        CHECK(st.set_be_health("degraded", 1751430009999LL, "plugin_fault"));  // transition
        std::string j = st.render();
        CHECK(j.find("\"be_health\":{") != std::string::npos);
        CHECK(j.find("\"state\":\"degraded\"") != std::string::npos);
        CHECK(j.find("\"since_ms\":1751430009999") != std::string::npos);
        CHECK(j.find("\"last_reason\":\"plugin_fault\"") != std::string::npos);
    }

    // Cleanup scratch dirs (best-effort).
    {
        std::error_code ec;
        for (const char* t : {"u1","u2","u3","u3b","u4","u4b","u5","u6","ch1","ch2"})
            fs::remove_all(fs::temp_directory_path() / ("xinsp2-qa-edge-" + std::string(t)), ec);
    }

    if (g_failures == 0) {
        std::printf("ALL TESTS PASSED\n");
        return 0;
    }
    std::fprintf(stderr, "%d CHECK(s) FAILED\n", g_failures);
    return 1;
}
