// test_event_journal.cpp — xi::journal (xi_event_journal.hpp): gapless seq, ring
// wrap -> journal_gap with a never-blocking producer, segment rotation + retention
// for both families + audit_truncated, torn-tail skip, events.json overrides, and
// replay across a restart with the boot_boundary record.
#include <xi/xi_event_journal.hpp>
#include <random>

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

namespace fs = std::filesystem;
using namespace xi::journal;

static std::vector<Record> all_records(const fs::path& dir, const std::string& boot) {
    std::vector<Record> out;
    BootReader r(dir, boot);
    while (auto* rec = r.peek()) { out.push_back(*rec); r.pop(); }
    return out;
}

static std::vector<Record> drain_cursor(Cursor& c) {
    std::vector<Record> out;
    std::vector<std::string> batch;
    for (int i = 0; i < 1000; ++i) {
        batch.clear();
        if (!c.next_batch(batch, 64, 1 << 20)) break;
        for (auto& l : batch) { Record r; if (parse_record(l, r)) out.push_back(r); }
    }
    return out;
}

static std::string data_str(const Record& r) { return std::string(data_of(r.line)); }

int main() {
    auto root = fs::current_path() / ("event-journal-test-" + std::to_string(std::random_device{}()));
    fs::create_directories(root);
    int rc = [&]() -> int {
        // ---- envelope, gapless seq, persistence, audit family -------------------
        {
            Config c; c.dir = root / "a"; c.boot_id = "b1";
            Journal j(c);
            for (int i = 0; i < 100; ++i) j.append(kRunResult, "{\"run_id\":" + std::to_string(i) + "}");
            j.append(kControl, "{\"type\":\"control\",\"cmd\":\"run\"}");
            j.append(kConfig, "{\"type\":\"config\"}");
            CHECK(j.flush());
            CHECK(j.persisted_seq() == 103);
            auto recs = all_records(c.dir, "b1");
            CHECK(recs.size() == 103);
            for (size_t i = 0; i < recs.size(); ++i) CHECK(recs[i].seq == i + 1);
            CHECK(recs[0].kind == "lifecycle");
            CHECK(data_str(recs[0]).find("\"boot_boundary\"") != std::string::npos);
            CHECK(recs[1].kind == "run_result" && data_str(recs[1]) == "{\"run_id\":0}");
            CHECK(list_segments(c.dir, Family::Audit).size() == 1);
            auto t = tail(c.dir, Family::Audit, 10);
            CHECK(t.size() == 2 && t[0].kind == "control" && t[1].kind == "config");
        }

        // ---- ring wrap: the producer never blocks; overwritten range -> journal_gap
        {
            Config c; c.dir = root / "gap"; c.boot_id = "g1"; c.ring_size = 16;
            Journal j(c);
            CHECK(j.flush());
            j.pause_writer(true);
            const auto t0 = std::chrono::steady_clock::now();
            for (int i = 0; i < 100000; ++i) j.append(kRunResult, "{}");
            const double ns = std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - t0).count() / 100000;
            std::printf("append: %.0f ns/event (writer paused, ring 16)\n", ns);
            CHECK(ns < 20000);   // would hang/explode if the producer waited for the writer
            j.pause_writer(false);
            CHECK(j.flush());
            CHECK(j.flush());   // the journal_gap record itself
            auto s = j.stats();
            CHECK(s.gap_events == 1);
            CHECK(s.lost_events == 100000 - 16);
            auto recs = all_records(c.dir, "g1");
            bool gap = false;
            for (auto& r : recs)
                if (data_str(r).find("\"journal_gap\"") != std::string::npos) {
                    gap = data_str(r) == "{\"event\":\"journal_gap\",\"from\":2,\"to\":" + std::to_string(100001 - 16) + "}";
                }
            CHECK(gap);
            // Persisted seqs are increasing; the cursor skips the lost range.
            for (size_t i = 1; i < recs.size(); ++i) CHECK(recs[i].seq > recs[i - 1].seq);
        }

        // ---- concurrent producers: unique gapless seqs --------------------------
        {
            Config c; c.boot_id = "m1"; c.ring_size = 1 << 16;   // memory only
            Journal j(c);
            std::vector<std::thread> th;
            for (int t = 0; t < 4; ++t) th.emplace_back([&] { for (int i = 0; i < 10000; ++i) j.append(kRunResult, "{}"); });
            for (auto& x : th) x.join();
            CHECK(j.next_seq() == 40002);
            Cursor cur(j, "m1", 1, {});
            auto recs = drain_cursor(cur);
            CHECK(recs.size() == 40001);
            for (size_t i = 0; i < recs.size(); ++i) CHECK(recs[i].seq == i + 1);
        }

        // ---- rotation + retention, both families + audit_truncated --------------
        {
            Config c; c.dir = root / "ret"; c.boot_id = "r1";
            c.segment_bytes = 4096;
            c.main = {12000, 30};
            c.audit = {12000, 365};
            Journal j(c);
            const std::string pad(200, 'x');
            for (int i = 0; i < 400; ++i) {
                j.append(kRunResult, "{\"p\":\"" + pad + "\"}");
                j.append(kControl, "{\"p\":\"" + pad + "\"}");
                if (i % 20 == 0) CHECK(j.flush());
            }
            CHECK(j.flush());
            CHECK(j.flush());   // pending audit deletions run after their record is on disk
            uint64_t main_total = 0, audit_total = 0;
            auto ms = list_segments(c.dir, Family::Main), as = list_segments(c.dir, Family::Audit);
            for (auto& s : ms) main_total += s.bytes;
            for (auto& s : as) audit_total += s.bytes;
            CHECK(ms.size() >= 2 && as.size() >= 2);
            CHECK(main_total <= 12000 + 4096);
            CHECK(audit_total <= 12000 + 4096);
            for (auto& s : ms) CHECK(s.bytes <= 4096);
            // Every audit deletion was announced in the audit family first.
            bool truncated = false;
            for (auto& r : tail(c.dir, Family::Audit, 100000))
                if (data_str(r).find("\"audit_truncated\"") != std::string::npos) {
                    truncated = true;
                    CHECK(r.kind == "lifecycle");
                    CHECK(data_str(r).find("\"before_seq\":") != std::string::npos);
                }
            CHECK(truncated);
        }

        // ---- age retention (main) at startup ------------------------------------
        {
            const auto dir = root / "age";
            {
                Config c; c.dir = dir; c.boot_id = "old1";
                Journal j(c);
                j.append(kRunResult, "{}");
                CHECK(j.flush());
            }
            for (auto& s : list_segments(dir))
                fs::last_write_time(s.path, fs::file_time_type::clock::now() - std::chrono::hours(24 * 40));
            Config c; c.dir = dir; c.boot_id = "new1";
            Journal j(c);
            j.append(kRunResult, "{}");
            CHECK(j.flush());
            for (auto& s : list_segments(dir, Family::Main)) CHECK(s.boot_id == "new1");
        }

        // ---- torn tail skipped; replay across a restart with boot_boundary -------
        {
            const auto dir = root / "boot";
            {
                Config c; c.dir = dir; c.boot_id = "aaa";
                Journal j(c);
                for (int i = 0; i < 5; ++i) j.append(kRunResult, "{\"i\":" + std::to_string(i) + "}");
                j.append(kConfig, "{\"x\":1}");
                CHECK(j.flush());
            }
            // Crash mid-write: a partial line at the end of the main segment.
            auto ms = list_segments(dir, Family::Main);
            CHECK(ms.size() == 1);
            { std::ofstream o(ms[0].path, std::ios::binary | std::ios::app); o << "{\"seq\":7,\"boot_id\":\"aaa\",\"ts"; }
            CHECK(all_records(dir, "aaa").size() == 7);   // boundary + 5 + config; torn line skipped

            Config c; c.dir = dir; c.boot_id = "bbb";
            Journal j(c);
            j.append(kRunResult, "{\"i\":100}");
            CHECK(j.flush());
            // seq 1 of the new boot names the previous boot and its last seq.
            EventPtr first;
            CHECK(j.get(1, first) == Journal::Slot_::Present);
            CHECK(first->data == "{\"event\":\"boot_boundary\",\"prev_boot_id\":\"aaa\",\"prev_last_seq\":7}");

            Cursor cur(j, "aaa", 3, {});
            auto recs = drain_cursor(cur);
            CHECK(recs.size() == 5 + 2);   // aaa 3..7, then bbb 1..2
            CHECK(recs[0].boot_id == "aaa" && recs[0].seq == 3);
            CHECK(recs[4].boot_id == "aaa" && recs[4].seq == 7);
            CHECK(recs[5].boot_id == "bbb" && recs[5].seq == 1 && recs[5].kind == "lifecycle");
            CHECK(recs[6].boot_id == "bbb" && recs[6].seq == 2);

            // kinds filter + live continuation.
            Cursor k(j, "aaa", 1, {"config"});
            auto only = drain_cursor(k);
            CHECK(only.size() == 1 && only[0].kind == "config");
            j.append(kConfig, "{\"x\":2}");
            only = drain_cursor(k);
            CHECK(only.size() == 1 && only[0].boot_id == "bbb" && only[0].seq == 3);

            // Unknown boot: resumes at the oldest boot on disk, flagged.
            Cursor u(j, "zzz", 9, {});
            CHECK(u.resumed_gap());
            CHECK(drain_cursor(u).front().boot_id == "aaa");
        }

        // ---- current boot: catch-up from disk once the ring has moved on ---------
        {
            Config c; c.dir = root / "catch"; c.boot_id = "c1"; c.ring_size = 16;
            Journal j(c);
            for (int i = 0; i < 200; ++i) {
                j.append(kRunResult, "{\"i\":" + std::to_string(i) + "}");
                if (i % 8 == 0) CHECK(j.flush());
            }
            CHECK(j.flush());
            CHECK(j.stats().gap_events == 0);
            Cursor cur(j, "c1", 5, {});
            auto recs = drain_cursor(cur);
            CHECK(recs.size() == 197);
            for (size_t i = 0; i < recs.size(); ++i) CHECK(recs[i].seq == i + 5);
        }

        // ---- events.json overrides ---------------------------------------------
        {
            const auto f = root / "events.json";
            { std::ofstream o(f); o << R"({"segment_bytes":8192,"main":{"max_bytes":1000000},"subscriber":{"max_events":7,"stall_ms":50}})"; }
            Config c;
            std::string err;
            CHECK(load_config(f, c, err));
            CHECK(c.segment_bytes == 8192 && c.main.max_bytes == 1000000 && c.main.max_age_days == 30);
            CHECK(c.sub_max_events == 7 && c.sub_stall_ms == 50 && c.audit.max_bytes == (256ull << 20));
            { std::ofstream o(f); o << R"({"segment_bytes":-1})"; }
            Config d;
            CHECK(!load_config(f, d, err) && d.segment_bytes == (64ull << 20));
            CHECK(load_config(root / "missing.json", d, err));
        }
        return 0;
    }();
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("event_journal: OK");
    return rc;
}
