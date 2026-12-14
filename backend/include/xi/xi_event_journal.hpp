#pragma once
// xi_event_journal.hpp — the host event journal (`xi.event/1`).
//
// docs/roadmap/production-ready-core.md §4. One journal per backend process:
//
//   producer  append(kind, data): one fetch_add for `seq` (gapless per boot) plus one
//             ring-slot write under a per-slot spin flag. Never blocks, never waits
//             on a consumer, never notifies (consumers poll). A slot that has been
//             overwritten before the writer persisted it becomes a `journal_gap`.
//   writer    one background thread drains the ring into segment files under
//             <machine-dir>/events/ (two families: `main` and `audit`), rotates by
//             size and applies retention (§4.2a). Writes are checked; a failed write
//             truncates the segment back to its last good length (torn-tail repair).
//   readers   Cursor replays disk, then the ring, then live, across boots. A torn
//             last record (crash mid-write) is skipped on read.
//
// Envelope (one JSON line on disk, the `data` of a WS `journal` event):
//   {"seq":N,"boot_id":"<hex>","ts_ms":T,"kind":"<kind>","data":{...}}
// Segment file name: <family>-<boot_start_ms>-<boot_id>-<first_seq>.jsonl
//
// Header-only, std-only (cross-platform). Not on any hot path except append().

#include <xi/xi_clock.hpp>
#include <xi/xi_json.hpp>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <cstring>
#include <deque>
#include <filesystem>
#include <fstream>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <set>
#include <string>
#include <string_view>
#include <thread>
#include <type_traits>
#include <vector>

namespace xi::journal {

namespace fs = std::filesystem;

// ---- kinds -------------------------------------------------------------------
// Producers pass these literals (the event keeps the pointer: no per-event copy).
inline constexpr const char* kRunResult     = "run_result";
inline constexpr const char* kControl       = "control";
inline constexpr const char* kConfig        = "config";
inline constexpr const char* kLifecycle     = "lifecycle";
// Reserved for P2 (accepted by subscribe filters, not produced yet).
inline constexpr const char* kInstanceState = "instance_state";
inline constexpr const char* kWorkflowState = "workflow_state";
inline constexpr const char* kWorkflow      = "workflow";

inline bool known_kind(std::string_view k) {
    for (const char* x : {kRunResult, kControl, kConfig, kLifecycle, kInstanceState, kWorkflowState, kWorkflow})
        if (k == x) return true;
    return false;
}

enum class Family : int { Main = 0, Audit = 1 };
inline const char* family_name(Family f) { return f == Family::Audit ? "audit" : "main"; }
// control/config are the audit; everything else is the main family.
inline Family family_of(std::string_view kind) {
    return (kind == kControl || kind == kConfig) ? Family::Audit : Family::Main;
}

struct Event {
    uint64_t    seq = 0;
    int64_t     ts_ms = 0;
    const char* kind = kLifecycle;   // static literal
    Family      family = Family::Main;
    std::string data;                // one JSON object
};
using EventPtr = std::shared_ptr<const Event>;

// ---- configuration (<machine-dir>/events.json overrides) ------------------------
struct Retention {
    uint64_t max_bytes;
    int64_t  max_age_days;
};

struct Config {
    fs::path    dir;                             // <machine-dir>/events; empty = memory only
    std::string boot_id;
    size_t      ring_size     = 4096;            // rounded up to a power of two
    uint64_t    segment_bytes = 64ull << 20;
    Retention   main  {1ull << 30, 30};
    Retention   audit {256ull << 20, 365};
    // Per-subscriber bounds (§4.2b): outbound backlog in events and bytes, and how
    // long a backlog may stay over the bound before the subscriber is dropped.
    size_t      sub_max_events = 4096;
    uint64_t    sub_max_bytes  = 64ull << 20;
    int         sub_stall_ms   = 2000;
    int         writer_interval_ms = 10;
};

// Apply <machine-dir>/events.json. Missing file = defaults (true). Unknown keys are
// ignored; a malformed file or a bad value returns false with `err` (defaults kept).
//   {"segment_bytes":N, "ring_size":N,
//    "main":{"max_bytes":N,"max_age_days":N}, "audit":{...},
//    "subscriber":{"max_events":N,"max_bytes":N,"stall_ms":N}}
inline bool load_config(const fs::path& file, Config& cfg, std::string& err) {
    std::error_code ec;
    if (!fs::exists(file, ec)) return true;
    std::ifstream in(file, std::ios::binary);
    std::string text((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
    yyjson_doc* doc = yyjson_read(text.data(), text.size(), 0);
    if (!doc || !yyjson_is_obj(yyjson_doc_get_root(doc))) {
        if (doc) yyjson_doc_free(doc);
        err = "events.json: not a JSON object";
        return false;
    }
    Config c = cfg;
    bool ok = true;
    auto num = [&](yyjson_val* obj, const char* key, auto& out, double lo) {
        yyjson_val* v = obj ? yyjson_obj_get(obj, key) : nullptr;
        if (!v) return;
        if (!yyjson_is_num(v) || yyjson_get_num(v) < lo) {
            ok = false;
            err = std::string("events.json: bad ") + key;
            return;
        }
        out = (std::remove_reference_t<decltype(out)>)yyjson_get_num(v);
    };
    yyjson_val* root = yyjson_doc_get_root(doc);
    num(root, "segment_bytes", c.segment_bytes, 4096);
    num(root, "ring_size", c.ring_size, 16);
    yyjson_val* m = yyjson_obj_get(root, "main");
    num(m, "max_bytes", c.main.max_bytes, 0);
    num(m, "max_age_days", c.main.max_age_days, 0);
    yyjson_val* a = yyjson_obj_get(root, "audit");
    num(a, "max_bytes", c.audit.max_bytes, 0);
    num(a, "max_age_days", c.audit.max_age_days, 0);
    yyjson_val* s = yyjson_obj_get(root, "subscriber");
    num(s, "max_events", c.sub_max_events, 1);
    num(s, "max_bytes", c.sub_max_bytes, 1);
    num(s, "stall_ms", c.sub_stall_ms, 0);
    yyjson_doc_free(doc);
    if (ok) cfg = c;
    return ok;
}

// ---- envelope ------------------------------------------------------------------
inline std::string envelope(const std::string& boot_id, const Event& e) {
    std::string out;
    out.reserve(e.data.size() + boot_id.size() + 96);
    out += "{\"seq\":";
    out += std::to_string(e.seq);
    out += ",\"boot_id\":\"";
    out += boot_id;   // hex
    out += "\",\"ts_ms\":";
    out += std::to_string(e.ts_ms);
    out += ",\"kind\":\"";
    out += e.kind;    // fixed identifier
    out += "\",\"data\":";
    out += e.data.empty() ? std::string_view("{}") : std::string_view(e.data);
    out += '}';
    return out;
}

// A parsed on-disk record. `line` is the whole envelope.
struct Record {
    uint64_t    seq = 0;
    std::string boot_id, kind, line;
};

// Validate + parse one envelope line. False = torn / foreign (skipped by readers).
inline bool parse_record(std::string_view line, Record& r) {
    yyjson_doc* doc = yyjson_read(line.data(), line.size(), 0);
    if (!doc) return false;
    yyjson_val* root = yyjson_doc_get_root(doc);
    yyjson_val* seq = yyjson_obj_get(root, "seq");
    yyjson_val* boot = yyjson_obj_get(root, "boot_id");
    yyjson_val* kind = yyjson_obj_get(root, "kind");
    const bool ok = yyjson_is_uint(seq) && yyjson_is_str(boot) && yyjson_is_str(kind) &&
                    yyjson_is_obj(yyjson_obj_get(root, "data"));
    if (ok) {
        r.seq = yyjson_get_uint(seq);
        r.boot_id = yyjson_get_str(boot);
        r.kind = yyjson_get_str(kind);
        r.line.assign(line.data(), line.size());
    }
    yyjson_doc_free(doc);
    return ok;
}

// The `data` object of an envelope line we wrote ourselves ("data" is the last key).
inline std::string_view data_of(std::string_view line) {
    auto at = line.find(",\"data\":");
    if (at == std::string_view::npos || line.size() < at + 9) return "{}";
    return line.substr(at + 8, line.size() - (at + 8) - 1);
}

// ---- segments ------------------------------------------------------------------
struct Segment {
    fs::path    path;
    Family      family = Family::Main;
    int64_t     start_ms = 0;     // boot start (orders boots)
    std::string boot_id;
    uint64_t    first_seq = 0;
    uint64_t    bytes = 0;
};

inline std::string segment_name(Family f, int64_t start_ms, const std::string& boot, uint64_t first) {
    char buf[64];
    std::snprintf(buf, sizeof buf, "%s-%013lld-", family_name(f), (long long)start_ms);
    std::string s = buf;
    s += boot;
    std::snprintf(buf, sizeof buf, "-%012llu.jsonl", (unsigned long long)first);
    return s + buf;
}

inline bool parse_segment_name(const fs::path& p, Segment& s) {
    const auto u = p.filename().u8string();
    std::string name(u.begin(), u.end());
    if (name.size() < 7 || name.compare(name.size() - 6, 6, ".jsonl") != 0) return false;
    name.resize(name.size() - 6);
    auto d1 = name.find('-');
    auto d2 = d1 == std::string::npos ? d1 : name.find('-', d1 + 1);
    auto d3 = name.rfind('-');
    if (d1 == std::string::npos || d2 == std::string::npos || d3 <= d2) return false;
    const std::string fam = name.substr(0, d1);
    if (fam == "main") s.family = Family::Main;
    else if (fam == "audit") s.family = Family::Audit;
    else return false;
    try {
        s.start_ms = std::stoll(name.substr(d1 + 1, d2 - d1 - 1));
        s.first_seq = std::stoull(name.substr(d3 + 1));
    } catch (...) { return false; }
    s.boot_id = name.substr(d2 + 1, d3 - d2 - 1);
    if (s.boot_id.empty()) return false;
    s.path = p;
    std::error_code ec;
    s.bytes = (uint64_t)fs::file_size(p, ec);
    if (ec) s.bytes = 0;
    return true;
}

// Segments of one family (or both when fam is empty), oldest first.
inline std::vector<Segment> list_segments(const fs::path& dir, std::optional<Family> fam = std::nullopt) {
    std::vector<Segment> out;
    std::error_code ec;
    if (dir.empty() || !fs::is_directory(dir, ec)) return out;
    for (auto it = fs::directory_iterator(dir, ec); !ec && it != fs::directory_iterator(); it.increment(ec)) {
        Segment s;
        if (!it->is_regular_file(ec) || !parse_segment_name(it->path(), s)) continue;
        if (fam && s.family != *fam) continue;
        out.push_back(std::move(s));
    }
    std::sort(out.begin(), out.end(), [](const Segment& a, const Segment& b) {
        if (a.start_ms != b.start_ms) return a.start_ms < b.start_ms;
        if (a.boot_id != b.boot_id) return a.boot_id < b.boot_id;
        if (a.first_seq != b.first_seq) return a.first_seq < b.first_seq;
        return a.family < b.family;
    });
    return out;
}

// Boots present on disk, oldest first.
inline std::vector<std::string> list_boots(const fs::path& dir) {
    std::vector<std::string> out;
    for (auto& s : list_segments(dir))
        if (std::find(out.begin(), out.end(), s.boot_id) == out.end()) out.push_back(s.boot_id);
    return out;
}

// Sequential line reader over a list of segment files. A last line without its
// newline (torn by a crash) and any line that does not parse are skipped.
class SegmentReader {
    std::vector<fs::path> files_;
    size_t idx_ = 0;
    std::ifstream in_;
    std::optional<Record> peek_;
    bool open_next_() {
        while (idx_ < files_.size()) {
            in_ = std::ifstream(files_[idx_++], std::ios::binary);
            if (in_) return true;
        }
        return false;
    }
public:
    SegmentReader() = default;
    explicit SegmentReader(std::vector<fs::path> files) : files_(std::move(files)) { open_next_(); }
    // Next valid record (nullptr at end).
    const Record* peek() {
        if (peek_) return &*peek_;
        std::string line;
        for (;;) {
            if (!in_.is_open()) return nullptr;
            if (!std::getline(in_, line)) {
                in_.close();
                if (!open_next_()) return nullptr;
                continue;
            }
            if (in_.eof()) continue;   // no trailing newline: torn (or still being written)
            Record r;
            if (!line.empty() && line.back() == '\r') line.pop_back();
            if (parse_record(line, r)) { peek_ = std::move(r); return &*peek_; }
        }
    }
    void pop() { peek_.reset(); }
};

// Readers over one boot's segments of both families, merged by seq.
class BootReader {
    SegmentReader fam_[2];
public:
    BootReader() = default;
    BootReader(const fs::path& dir, const std::string& boot) {
        std::vector<fs::path> f[2];
        for (auto& s : list_segments(dir))
            if (s.boot_id == boot) f[(int)s.family].push_back(s.path);
        fam_[0] = SegmentReader(std::move(f[0]));
        fam_[1] = SegmentReader(std::move(f[1]));
    }
    const Record* peek(int* which = nullptr) {
        const Record* a = fam_[0].peek();
        const Record* b = fam_[1].peek();
        int w = (!a || (b && b->seq < a->seq)) ? 1 : 0;
        if (which) *which = w;
        return w ? b : a;
    }
    void pop() {
        int w = 0;
        if (peek(&w)) fam_[w].pop();
    }
};

// Last `n` records of one family (all boots), oldest first.
inline std::vector<Record> tail(const fs::path& dir, Family fam, size_t n) {
    std::deque<Record> out;
    auto segs = list_segments(dir, fam);
    for (size_t i = segs.size(); i-- > 0 && out.size() < n;) {
        std::deque<Record> chunk;
        SegmentReader r({segs[i].path});
        while (auto* rec = r.peek()) {
            chunk.push_back(*rec);
            r.pop();
            if (chunk.size() > n) chunk.pop_front();
        }
        while (!chunk.empty() && out.size() < n) { out.push_front(std::move(chunk.back())); chunk.pop_back(); }
    }
    return {out.begin(), out.end()};
}

// ---- the journal ---------------------------------------------------------------
class Journal {
public:
    struct Stats {
        uint64_t head_seq = 0, persisted_seq = 0;
        uint64_t gap_events = 0, lost_events = 0, write_errors = 0, append_failures = 0;
        uint64_t subscriber_drops = 0;
    };

    explicit Journal(Config cfg) : cfg_(std::move(cfg)) {
        size_t n = 16;
        while (n < cfg_.ring_size) n <<= 1;
        cfg_.ring_size = n;
        mask_ = n - 1;
        ring_ = std::make_unique<Slot[]>(n);
        start_ms_ = wall_ms();
        // Previous boot on disk -> this boot's seq 1 is the boot_boundary.
        std::string prev_boot;
        uint64_t prev_last = 0;
        if (!cfg_.dir.empty()) {
            auto boots = list_boots(cfg_.dir);
            boots.erase(std::remove(boots.begin(), boots.end(), cfg_.boot_id), boots.end());
            if (!boots.empty()) {
                prev_boot = boots.back();
                BootReader r(cfg_.dir, prev_boot);
                while (auto* rec = r.peek()) { prev_last = rec->seq; r.pop(); }
            }
        }
        auto j = Json::object();
        j.set("event", "boot_boundary");
        if (prev_boot.empty()) j.set_null("prev_boot_id"); else j.set("prev_boot_id", prev_boot);
        j.set("prev_last_seq", (int64_t)prev_last);
        append(kLifecycle, j.dump());
        if (!cfg_.dir.empty()) {
            std::error_code ec;
            fs::create_directories(cfg_.dir, ec);
            writer_ = std::thread([this] { writer_loop_(); });
        }
    }

    ~Journal() { close(); }   // owners leak a wedged journal instead of destroying it (see close)

    // Stop the writer after a final drain (idempotent). Bounded: if the writer is
    // wedged (a dead disk) for longer than `timeout`, it is detached and false is
    // returned; the caller must then keep the Journal alive (leak it) until exit.
    bool close(std::chrono::milliseconds timeout = std::chrono::milliseconds(2000)) {
        {
            std::unique_lock lk(mu_);
            if (!closing_) { closing_ = true; cv_.notify_all(); }
            if (!writer_.joinable()) return true;
            if (!done_cv_.wait_for(lk, timeout, [&] { return writer_done_; })) {
                writer_.detach();
                std::fprintf(stderr, "[xinsp2] WARNING: event journal writer did not finish within %lld ms; "
                             "unpersisted events are lost\n", (long long)timeout.count());
                return false;
            }
        }
        writer_.join();
        return true;
    }

    const Config& config() const { return cfg_; }
    const std::string& boot_id() const { return cfg_.boot_id; }

    // Producer (any thread). `kind` must be one of the k* literals; `data` one JSON
    // object. Returns the event (nullptr on allocation failure, counted).
    EventPtr append(const char* kind, std::string data) noexcept {
        std::shared_ptr<Event> ev;
        try { ev = std::make_shared<Event>(); } catch (...) {
            append_failures_.fetch_add(1, std::memory_order_relaxed);
            return nullptr;
        }
        ev->kind = kind;
        ev->family = family_of(kind);
        ev->data = std::move(data);
        return publish_(std::move(ev));
    }
    // Same, into an explicit family (the audit_truncated lifecycle record).
    EventPtr append_to(Family fam, const char* kind, std::string data) noexcept {
        std::shared_ptr<Event> ev;
        try { ev = std::make_shared<Event>(); } catch (...) {
            append_failures_.fetch_add(1, std::memory_order_relaxed);
            return nullptr;
        }
        ev->kind = kind;
        ev->family = fam;
        ev->data = std::move(data);
        return publish_(std::move(ev));
    }

    // Next seq to be assigned (so head = next_seq() - 1).
    uint64_t next_seq() const { return next_.load(std::memory_order_acquire); }
    uint64_t persisted_seq() const { return persisted_.load(std::memory_order_acquire); }

    enum class Slot_ { Present, NotYet, Gone };
    // Ring lookup of one seq.
    Slot_ get(uint64_t seq, EventPtr& out) const {
        if (seq == 0 || seq >= next_seq()) return Slot_::NotYet;
        Slot& s = ring_[seq & mask_];
        lock_(s);
        const uint64_t at = s.seq;
        if (at == seq) out = s.ev;
        unlock_(s);
        if (at == seq) return Slot_::Present;
        return at > seq ? Slot_::Gone : (seq + cfg_.ring_size < next_seq() ? Slot_::Gone : Slot_::NotYet);
    }
    // Oldest seq that may still be in the ring.
    uint64_t ring_low() const {
        const uint64_t n = next_seq();
        return n > cfg_.ring_size ? n - cfg_.ring_size : 1;
    }

    // Wait (bounded) until everything appended before the call is on disk (or the
    // writer gave up on it). Control plane only.
    bool flush(std::chrono::milliseconds timeout = std::chrono::milliseconds(1000)) {
        if (cfg_.dir.empty()) return true;
        const uint64_t target = next_seq() - 1;
        std::unique_lock lk(mu_);
        flush_req_ = true;
        cv_.notify_all();
        return done_cv_.wait_for(lk, timeout, [&] { return drained_ >= target || closing_; });
    }

    Stats stats() const {
        Stats s;
        s.head_seq = next_seq() - 1;
        s.persisted_seq = persisted_seq();
        s.gap_events = gap_events_.load();
        s.lost_events = lost_events_.load();
        s.write_errors = write_errors_.load();
        s.append_failures = append_failures_.load();
        s.subscriber_drops = subscriber_drops_.load();
        return s;
    }
    void note_subscriber_drop() { subscriber_drops_.fetch_add(1, std::memory_order_relaxed); }

    // Test hook: pause/resume the writer (simulates a writer that falls behind).
    void pause_writer(bool p) { paused_.store(p); if (!p) cv_.notify_all(); }

private:
    struct Slot {
        std::atomic_flag lock = ATOMIC_FLAG_INIT;
        uint64_t seq = 0;
        EventPtr ev;
    };
    static void lock_(Slot& s) {
        while (s.lock.test_and_set(std::memory_order_acquire)) std::this_thread::yield();
    }
    static void unlock_(Slot& s) { s.lock.clear(std::memory_order_release); }

    EventPtr publish_(std::shared_ptr<Event> ev) noexcept {
        const uint64_t seq = next_.fetch_add(1, std::memory_order_acq_rel);
        ev->seq = seq;
        ev->ts_ms = wall_ms();
        EventPtr out = ev;
        EventPtr old;
        Slot& s = ring_[seq & mask_];
        lock_(s);
        if (s.seq < seq) {   // a lapped (slow) producer never overwrites a newer event
            old = std::move(s.ev);
            s.ev = std::move(ev);
            s.seq = seq;
        }
        unlock_(s);
        return out;   // `old` is released here, outside the slot flag
    }

    // ---- writer thread ---------------------------------------------------------
    struct Open {
        std::ofstream out;
        fs::path path;
        uint64_t bytes = 0;
    };

    void writer_loop_() {
        for (;;) {
            bool closing;
            {
                std::unique_lock lk(mu_);
                cv_.wait_for(lk, std::chrono::milliseconds(cfg_.writer_interval_ms),
                             [&] { return closing_ || flush_req_; });
                closing = closing_;
                flush_req_ = false;
            }
            if (!paused_.load() || closing) {
                if (!retention_done_) { retention_(Family::Main); retention_(Family::Audit); retention_done_ = true; }
                drain_();
                finish_pending_deletes_();
            }
            {
                std::lock_guard lk(mu_);
                drained_ = read_ - 1;
            }
            done_cv_.notify_all();
            if (closing) break;
        }
        for (auto& o : open_) if (o.out.is_open()) o.out.close();
        {
            std::lock_guard lk(mu_);
            writer_done_ = true;
        }
        done_cv_.notify_all();
    }

    void drain_() {
        const uint64_t hi = next_seq();
        uint64_t gap_from = 0;
        bool wrote[2] = {false, false};
        auto close_gap = [&](uint64_t to) {
            if (!gap_from) return;
            lost_events_.fetch_add(to - gap_from + 1, std::memory_order_relaxed);
            gap_events_.fetch_add(1, std::memory_order_relaxed);
            std::fprintf(stderr, "[xinsp2] WARNING: event journal gap: seq %llu..%llu overwritten before persisted\n",
                         (unsigned long long)gap_from, (unsigned long long)to);
            append(kLifecycle, "{\"event\":\"journal_gap\",\"from\":" + std::to_string(gap_from) +
                               ",\"to\":" + std::to_string(to) + "}");
            gap_from = 0;
        };
        while (read_ < hi) {
            EventPtr ev;
            const auto st = get(read_, ev);
            if (st == Slot_::NotYet) break;   // claimed, not yet published: next tick
            if (st == Slot_::Gone) {
                if (!gap_from) gap_from = read_;
                ++read_;
                continue;
            }
            close_gap(read_ - 1);
            write_(*ev);
            wrote[(int)ev->family] = true;
            persisted_.store(read_, std::memory_order_release);
            ++read_;
        }
        close_gap(read_ - 1);
        for (int f = 0; f < 2; ++f)
            if (wrote[f] && open_[f].out.is_open()) {
                open_[f].out.flush();
                if (!open_[f].out.good()) repair_(f);
            }
    }

    void write_(const Event& ev) {
        const int f = (int)ev.family;
        std::string line;
        try { line = envelope(cfg_.boot_id, ev); line += '\n'; }
        catch (...) { write_errors_.fetch_add(1); return; }
        Open& o = open_[f];
        if (o.out.is_open() && o.bytes > 0 && o.bytes + line.size() > cfg_.segment_bytes) {
            o.out.close();
            retention_pending_[f] = true;
        }
        if (!o.out.is_open()) {
            o.path = cfg_.dir / segment_name(ev.family, start_ms_, cfg_.boot_id, ev.seq);
            o.out.open(o.path, std::ios::binary | std::ios::app);
            std::error_code ec;
            o.bytes = (uint64_t)fs::file_size(o.path, ec);
            if (ec) o.bytes = 0;
            if (!o.out) {
                if (!write_failing_) std::fprintf(stderr, "[xinsp2] WARNING: event journal: cannot open segment\n");
                write_failing_ = true;
                write_errors_.fetch_add(1);
                return;
            }
        }
        o.out.write(line.data(), (std::streamsize)line.size());
        if (!o.out.good()) { repair_(f); write_errors_.fetch_add(1); return; }
        o.bytes += line.size();
        if (write_failing_) { std::fprintf(stderr, "[xinsp2] event journal writes recovered\n"); write_failing_ = false; }
        if (retention_pending_[f]) { retention_pending_[f] = false; retention_(ev.family); }
    }

    // A failed write/flush: cut the segment back to its last good length so the next
    // record never lands after a partial line; on failure start a new segment.
    void repair_(int f) {
        Open& o = open_[f];
        if (!write_failing_)
            std::fprintf(stderr, "[xinsp2] WARNING: event journal write failed; records are being lost\n");
        write_failing_ = true;
        o.out.close();
        std::error_code ec;
        fs::resize_file(o.path, o.bytes, ec);
        if (!ec) o.out.open(o.path, std::ios::binary | std::ios::app);
        // else: closed -> the next write opens a fresh segment named by its seq.
    }

    // §4.2a: delete oldest segments of `fam` over the size or age bound; never the
    // open one. Audit deletions are announced by an audit_truncated record first and
    // performed once that record is on disk.
    void retention_(Family fam) {
        const Retention& r = fam == Family::Audit ? cfg_.audit : cfg_.main;
        auto segs = list_segments(cfg_.dir, fam);
        uint64_t total = 0;
        for (auto& s : segs) total += s.bytes;
        const auto now = fs::file_time_type::clock::now();
        const auto max_age = std::chrono::hours(24) * r.max_age_days;
        const fs::path& cur = open_[(int)fam].path;
        for (size_t i = 0; i < segs.size(); ++i) {
            auto& s = segs[i];
            if (s.path == cur && open_[(int)fam].out.is_open()) break;
            if (pending_set_.count(s.path)) { total -= s.bytes; continue; }
            std::error_code ec;
            const auto mt = fs::last_write_time(s.path, ec);
            const bool old = !ec && r.max_age_days > 0 && now - mt > max_age;
            if (total <= r.max_bytes && !old) break;
            total -= s.bytes;
            if (fam == Family::Main) {
                fs::remove(s.path, ec);
                continue;
            }
            // Audit: announce first. "before" = the first record that survives.
            std::string before_boot = cfg_.boot_id;
            uint64_t before_seq = next_seq();
            if (i + 1 < segs.size()) { before_boot = segs[i + 1].boot_id; before_seq = segs[i + 1].first_seq; }
            const auto u = s.path.filename().u8string();
            auto j = Json::object();
            j.set("event", "audit_truncated")
                .set("segment", std::string(u.begin(), u.end()))
                .set("reason", old ? "age" : "size")
                .set("before_seq", (int64_t)before_seq)
                .set("before_boot_id", before_boot);
            auto ev = append_to(Family::Audit, kLifecycle, j.dump());
            pending_deletes_.push_back({s.path, ev ? ev->seq : 0});
            pending_set_.insert(s.path);
        }
    }

    void finish_pending_deletes_() {
        for (auto it = pending_deletes_.begin(); it != pending_deletes_.end();) {
            if (it->after_seq && persisted_seq() < it->after_seq) { ++it; continue; }
            std::error_code ec;
            fs::remove(it->path, ec);
            if (ec && fs::exists(it->path, ec)) { ++it; continue; }   // e.g. a reader holds it: retry
            pending_set_.erase(it->path);
            it = pending_deletes_.erase(it);
        }
    }

    Config cfg_;
    size_t mask_ = 0;
    std::unique_ptr<Slot[]> ring_;
    int64_t start_ms_ = 0;
    std::atomic<uint64_t> next_{1};
    std::atomic<uint64_t> persisted_{0};
    std::atomic<uint64_t> gap_events_{0}, lost_events_{0}, write_errors_{0}, append_failures_{0}, subscriber_drops_{0};
    std::atomic<bool> paused_{false};

    std::mutex mu_;
    std::condition_variable cv_, done_cv_;
    bool closing_ = false, flush_req_ = false, writer_done_ = false;
    uint64_t drained_ = 0;
    std::thread writer_;

    // writer-thread only
    uint64_t read_ = 1;
    Open open_[2];
    bool retention_pending_[2] = {false, false};
    bool retention_done_ = false;
    bool write_failing_ = false;
    struct PendingDelete { fs::path path; uint64_t after_seq; };
    std::vector<PendingDelete> pending_deletes_;
    std::set<fs::path> pending_set_;
};

// ---- replay cursor -------------------------------------------------------------
// Serves events from {boot_id, seq} onward: older boots from their segments (each
// followed by the next boot's seq-1 boot_boundary record), then the current boot from
// the ring, falling back to disk for anything the ring no longer holds, then live.
// Owned and driven by ONE delivery thread; never touches the producer path.
class Cursor {
public:
    // `from_boot` empty = live only (from the current head + 1).
    Cursor(Journal& j, const std::string& from_boot, uint64_t from_seq, std::set<std::string> kinds)
        : j_(j), kinds_(std::move(kinds)) {
        boot_ = j.boot_id();
        next_ = j.next_seq();
        if (from_boot.empty()) return;
        next_ = std::max<uint64_t>(from_seq, 1);
        if (from_boot == j.boot_id()) return;
        boots_ = list_boots(j.config().dir);
        boots_.erase(std::remove(boots_.begin(), boots_.end(), j.boot_id()), boots_.end());
        auto it = std::find(boots_.begin(), boots_.end(), from_boot);
        if (it == boots_.end()) {
            // Unknown or retired boot: start at the oldest one still on disk.
            resumed_gap_ = true;
            next_ = 1;
            if (boots_.empty()) return;   // nothing older: the current boot from seq 1
            it = boots_.begin();
        }
        bi_ = size_t(it - boots_.begin());
        boot_ = *it;
        old_ = true;
        reader_ = std::make_unique<BootReader>(j.config().dir, boot_);
    }

    bool resumed_gap() const { return resumed_gap_; }
    const std::string& boot() const { return boot_; }
    uint64_t next() const { return next_; }

    // Append up to max_events envelope lines; returns how many were added.
    size_t next_batch(std::vector<std::string>& out, size_t max_events, size_t max_bytes) {
        size_t n = 0, bytes = 0;
        auto take = [&](const std::string& kind, std::string line) {
            if (kinds_.empty() || kinds_.count(kind)) {
                bytes += line.size();
                out.push_back(std::move(line));
                ++n;
            }
        };
        while (n < max_events && bytes < max_bytes) {
            if (old_) {
                const Record* r = reader_->peek();
                if (!r) {   // end of an old boot: on to the next one, from seq 1
                    if (++bi_ < boots_.size()) {
                        boot_ = boots_[bi_];
                        reader_ = std::make_unique<BootReader>(j_.config().dir, boot_);
                    } else {
                        old_ = false;
                        boot_ = j_.boot_id();
                        reader_.reset();
                    }
                    next_ = 1;
                    continue;
                }
                if (r->seq >= next_) { next_ = r->seq + 1; take(r->kind, r->line); }
                reader_->pop();
                continue;
            }
            if (reader_) {   // current boot, catching up from disk
                const Record* r = reader_->peek();
                while (r && r->seq < next_) { reader_->pop(); r = reader_->peek(); }
                if (r && r->seq == next_) {
                    next_ = r->seq + 1;
                    take(r->kind, r->line);
                    reader_->pop();
                    continue;
                }
                reader_.reset();
                EventPtr ev;
                if (j_.get(next_, ev) == Journal::Slot_::Gone) {
                    // Neither on disk nor in the ring (the writer's journal_gap covers it).
                    if (r && r->seq > next_) next_ = r->seq;
                    else next_ = std::max(next_ + 1, j_.ring_low());
                }
                continue;
            }
            EventPtr ev;
            const auto st = j_.get(next_, ev);
            if (st == Journal::Slot_::NotYet) break;
            if (st == Journal::Slot_::Gone) {
                reader_ = std::make_unique<BootReader>(j_.config().dir, j_.boot_id());
                continue;
            }
            ++next_;
            take(ev->kind, envelope(j_.boot_id(), *ev));
        }
        return n;
    }

private:
    Journal& j_;
    std::set<std::string> kinds_;
    std::vector<std::string> boots_;
    size_t bi_ = 0;
    std::string boot_;
    uint64_t next_ = 1;
    bool old_ = false, resumed_gap_ = false;
    std::unique_ptr<BootReader> reader_;
};

} // namespace xi::journal
