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

using Ms = std::chrono::milliseconds;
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

        // ---- catch-up vs. the writer: a record it took but has not flushed yet is
        //      waited for, although the ring has dropped it and the disk lacks it -----
        {
            Config c; c.dir = root / "held"; c.boot_id = "h1"; c.ring_size = 16;
            Journal j(c);
            CHECK(j.flush());
            j.pause_writer(true);
            std::this_thread::sleep_for(Ms(30));   // past its current round
            std::atomic<int> gate{0};
            j.test_before_commit = [&] { if (gate == 0) { gate = 1; while (gate != 2) std::this_thread::sleep_for(Ms(1)); } };
            for (int i = 0; i < 10; ++i) j.append(i % 3 ? kRunResult : kControl, "{}");   // seq 2..11
            j.pause_writer(false);
            while (gate != 1) std::this_thread::sleep_for(Ms(1));
            for (int i = 0; i < 60; ++i) j.append(kRunResult, "{}");   // the ring wraps: 12..71
            Cursor cur(j, "h1", 2, {});
            std::vector<std::string> lines;
            for (int i = 0; i < 50; ++i) CHECK(cur.next_batch(lines, 100, 1 << 20) == 0);
            CHECK(cur.next() == 2 && !cur.more());
            gate = 2;
            CHECK(j.flush());
            std::vector<uint64_t> got;
            for (auto& r : drain_cursor(cur)) got.push_back(r.seq);
            CHECK(got.size() >= 10 + 16);
            for (uint64_t i = 0; i < 10; ++i) CHECK(got[i] == i + 2);   // all it held
            CHECK(got[10] == 71 - 16 + 1);   // 12..55 were lost before the writer got there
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
            Event first;
            CHECK(j.get(1, first) == Journal::Slot_::Present);
            CHECK(first.data == "{\"event\":\"boot_boundary\",\"prev_boot_id\":\"aaa\",\"prev_last_seq\":7}");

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

        // ---- slot contention: the producer never waits on a reader ---------------
        // A reader preempted mid-copy holds a slot; the producer lapping onto it puts its
        // event aside (nothing is dropped) instead of spinning. A second reader
        // thread copies realistic bodies the whole time.
        {
            Config c; c.dir = root / "slot"; c.boot_id = "s1"; c.ring_size = 16;
            Journal j(c);
            CHECK(j.flush());
            const std::string body = "{\"code\":1,\"msg\":\"\",\"run_id\":7,\"vars\":[" + std::string(400, ' ') + "]}";
            std::atomic<bool> run{true};
            std::thread reader([&] {
                Event ev;
                while (run.load()) for (uint64_t s = j.ring_low(); s < j.next_seq(); ++s) (void)j.get(s, ev);
            });
            const uint64_t held = j.next_seq() + 3;   // its slot, held across many laps
            j.test_hold_slot(held);
            double max_us = 0;
            for (int i = 0; i < 20000; ++i) {
                std::string b = body;
                const auto t0 = std::chrono::steady_clock::now();
                j.append(kRunResult, std::move(b));
                max_us = std::max(max_us, std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count());
            }
            j.test_release_slot(held);
            run = false;
            reader.join();
            std::printf("append with a held slot + active reader: max %.1f us\n", max_us);
            CHECK(max_us < 20000);   // never waits for the holder (it never released during the loop)
            CHECK(j.stats().append_failures == 0);   // a reader never costs an event
            Event ev;
            CHECK(j.get(held, ev) == Journal::Slot_::Gone);
        }
        {
            Config c; c.dir = root / "spill"; c.boot_id = "sp1"; c.ring_size = 16;
            Journal j(c);
            for (int i = 0; i < 20; ++i) { j.append(kRunResult, "{}"); CHECK(j.flush()); }
            const uint64_t held = j.next_seq() + 2;
            j.test_hold_slot(held);
            for (int i = 0; i < 5; ++i) j.append(kControl, "{\"i\":" + std::to_string(i) + "}");
            Event ev;
            CHECK(j.get(held, ev) == Journal::Slot_::Present && ev.seq == held && ev.data == "{\"i\":2}");
            CHECK(j.flush());   // the writer takes it from the side table too
            j.test_release_slot(held);
            CHECK(j.stats().lost_events == 0 && j.stats().gap_events == 0);
            CHECK(tail(c.dir, Family::Audit, 10).size() == 5);
        }

        // ---- live readers below capacity: zero losses -----------------------------
        // Several cursors poll at the head the whole time (each looks at seqs that are
        // reserved but not published yet) while producers append at low load.
        {
            Config c; c.dir = root / "live"; c.boot_id = "lv1";
            Journal j(c);
            std::atomic<bool> run{true};
            std::atomic<int> started{0}, bad{0};
            constexpr int kEvents = 4 * 6000;
            std::vector<std::thread> readers, producers;
            for (int r = 0; r < 4; ++r)
                readers.emplace_back([&, r] {
                    Cursor cur(j, "", 0, {});
                    started.fetch_add(1);
                    uint64_t seen = 0, last = 0;
                    std::vector<std::string> batch;
                    for (bool more = true; more;) {
                        const bool last_round = !run.load();
                        batch.clear();
                        cur.next_batch(batch, 64, 1 << 20);
                        for (auto& l : batch) {
                            Record rec;
                            if (!parse_record(l, rec) || (last && rec.seq != last + 1)) bad.fetch_add(1);
                            last = rec.seq;
                            ++seen;
                        }
                        more = !last_round || !batch.empty() || cur.more();   // more(): its scan budget ran out
                    }
                    if (seen != (uint64_t)kEvents) bad.fetch_add(1);
                    (void)r;
                });
            while (started.load() < 4) std::this_thread::yield();
            for (int p = 0; p < 4; ++p)
                producers.emplace_back([&, p] {
                    for (int i = 0; i < kEvents / 4; ++i) {
                        j.append(p == 0 ? kControl : kRunResult, "{\"i\":" + std::to_string(i) + "}");
                        while (j.next_seq() - 1 > j.written_through() + 1024) std::this_thread::yield();   // below capacity
                    }
                });
            for (auto& t : producers) t.join();
            CHECK(j.flush(std::chrono::milliseconds(10000)));
            run = false;
            for (auto& t : readers) t.join();
            const auto s = j.stats();
            std::printf("live readers: lost=%llu failures=%llu gaps=%llu bad=%d\n", (unsigned long long)s.lost_events,
                        (unsigned long long)s.append_failures, (unsigned long long)s.gap_events, bad.load());
            CHECK(s.lost_events == 0 && s.append_failures == 0 && s.gap_events == 0 && bad.load() == 0);
        }

        // ---- shutdown with a pending gap: the final drain persists its journal_gap
        {
            Config c; c.dir = root / "shut"; c.boot_id = "sh1"; c.ring_size = 16;
            {
                Journal j(c);
                CHECK(j.flush());
                j.pause_writer(true);
                for (int i = 0; i < 1000; ++i) j.append(kRunResult, "{}");
                CHECK(j.close());
            }
            bool gap = false;
            for (auto& r : all_records(c.dir, "sh1"))
                if (data_str(r).find("\"journal_gap\"") != std::string::npos) gap = true;
            CHECK(gap);
        }

        // ---- rotation during replay: catch-up refreshes the segment list ---------
        {
            Config c; c.dir = root / "rot"; c.boot_id = "rr"; c.ring_size = 16; c.segment_bytes = 4096;
            Journal j(c);
            const std::string pad(100, 'y');
            auto put = [&](int n) {
                for (int i = 0; i < n; ++i) {
                    j.append(kRunResult, "{\"p\":\"" + pad + "\"}");
                    if (i % 8 == 7) CHECK(j.flush());
                }
                CHECK(j.flush());
                return 0;
            };
            if (put(100)) return 1;
            Cursor cur(j, "rr", 1, {});
            std::vector<Record> got;
            std::vector<std::string> batch;
            for (int round = 0; round < 50; ++round) {
                batch.clear();
                cur.next_batch(batch, 7, 1 << 20);
                for (auto& l : batch) { Record r; if (parse_record(l, r)) got.push_back(r); }
                if (put(9)) return 1;   // rotates segments and laps the ring meanwhile
            }
            for (auto& r : drain_cursor(cur)) got.push_back(r);
            CHECK(j.stats().gap_events == 0);
            CHECK(list_segments(c.dir, Family::Main).size() > 3);
            CHECK(got.size() == j.next_seq() - 1);
            for (size_t i = 0; i < got.size(); ++i) CHECK(got[i].seq == i + 1);
        }

        // ---- failed flush + audit deletion: no delete before the notice is on disk
        {
            const auto dir = root / "afail";
            {
                Config c; c.dir = dir; c.boot_id = "fa0";
                Journal j(c);
                for (int i = 0; i < 20; ++i) j.append(kControl, "{\"i\":" + std::to_string(i) + "}");
                CHECK(j.flush());
            }
            const auto old_seg = list_segments(dir, Family::Audit).at(0).path;
            Config c; c.dir = dir; c.boot_id = "fa1"; c.retention_interval_ms = 100;
            Journal j(c);
            CHECK(j.flush());
            j.test_fail_flushes(Family::Audit, 1000000);
            fs::last_write_time(old_seg, fs::file_time_type::clock::now() - std::chrono::hours(24 * 400));
            for (int i = 0; i < 30; ++i) { j.append(kControl, "{}"); std::this_thread::sleep_for(std::chrono::milliseconds(50)); j.flush(); }
            CHECK(fs::exists(old_seg));   // the notice never reached disk: nothing deleted
            CHECK(j.stats().write_errors > 0);
            j.test_fail_flushes(Family::Audit, 0);
            for (int i = 0; i < 60 && fs::exists(old_seg); ++i) { std::this_thread::sleep_for(std::chrono::milliseconds(50)); j.flush(); }
            CHECK(!fs::exists(old_seg));
            bool notice = false;
            for (auto& r : tail(dir, Family::Audit, 100000))
                if (data_str(r).find("\"audit_truncated\"") != std::string::npos &&
                    data_str(r).find("\"reason\":\"age\"") != std::string::npos) notice = true;
            CHECK(notice);
        }

        // ---- boot order: a persisted counter, above legacy (wall-ms) ordinals -----
        {
            const auto dir = root / "ord";
            fs::create_directories(dir);
            { std::ofstream o(dir / "main-9999999999990-legacy-000000000001.jsonl", std::ios::binary);
              o << "{\"seq\":1,\"boot_id\":\"legacy\",\"ts_ms\":0,\"kind\":\"lifecycle\",\"data\":{}}\n"; }
            { Config c; c.dir = dir; c.boot_id = "o1"; Journal j(c); CHECK(j.flush()); }
            { Config c; c.dir = dir; c.boot_id = "o2"; Journal j(c);
              CHECK(j.flush());
              Event first;
              CHECK(j.get(1, first) == Journal::Slot_::Present);
              CHECK(first.data.find("\"prev_boot_id\":\"o1\"") != std::string::npos); }
            auto boots = list_boots(dir);
            CHECK(boots.size() == 3 && boots[0] == "legacy" && boots[1] == "o1" && boots[2] == "o2");
            CHECK(fs::exists(dir / "boot_counter"));
        }

        // ---- cancellation: a filtered cursor over a long history stays bounded ----
        {
            const auto dir = root / "scan";
            {
                Config c; c.dir = dir; c.boot_id = "sc0"; c.ring_size = 1 << 16;
                Journal j(c);
                for (int i = 0; i < 60000; ++i) j.append(kRunResult, "{}");
                CHECK(j.flush(std::chrono::milliseconds(10000)));
            }
            Config c; c.dir = dir; c.boot_id = "sc1";
            Journal j(c);
            Cursor cur(j, "sc0", 1, {"config"});   // matches nothing in sc0
            std::vector<std::string> batch;
            const auto t0 = std::chrono::steady_clock::now();
            CHECK(cur.next_batch(batch, 256, 1 << 20, 4096) == 0);
            const double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
            std::printf("filtered scan batch: %.1f ms\n", ms);
            CHECK(cur.more());        // stopped on its scan budget, not at the end
            CHECK(ms < 2000);
            std::atomic<bool> stop{true};
            CHECK(cur.next_batch(batch, 256, 1 << 20, 4096, &stop) == 0 && cur.more());
            int calls = 0;
            while (cur.next_batch(batch, 256, 1 << 20, 4096) == 0 && cur.more() && calls < 1000) ++calls;
            CHECK(calls >= 10 && calls < 1000);   // made progress in bounded steps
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
