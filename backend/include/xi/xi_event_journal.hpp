#pragma once
// xi_event_journal.hpp — the host event journal (`xi.event/1`).
//
// docs/roadmap/production-ready-core.md §4. One journal per backend process:
//
//   producer  append(kind, data): one fetch_add for `seq` (gapless per boot) plus one
//             ring-slot write under a per-slot try-flag. Never blocks, never spins,
//             never waits on a consumer, never notifies one (they poll). A reader takes
//             the flag only of a slot that already holds the event it wants; when that
//             slot is needed for a newer event meanwhile (the reader is a full ring lap
//             behind), the new event goes to a side table instead, so a reader never
//             costs an event. An event overwritten before the writer persisted it (the
//             ring was really full) becomes a `journal_gap`.
//   writer    one background thread drains the ring into segment files under
//             <machine-dir>/events/ (two families: `main` and `audit`), rotates by
//             size and age, and applies retention (§4.2a) at startup, at rotation and
//             on a timer. Bytes count only after a successful flush; a failed
//             write/flush truncates the segment back to its last flushed length.
//   readers   Cursor replays disk, then the ring, then live, across boots. A torn
//             last record (crash mid-write) is skipped on read.
//
// Envelope (one JSON line on disk, the `data` of a WS `journal` event):
//   {"seq":N,"boot_id":"<hex>","ts_ms":T,"kind":"<kind>","data":{...}}
// with `"pack":{"id":N}` before "data" when a pack was attached (§4.2c); a reader that
// can no longer get the pack sees `"pack":{"id":N,"expired":true}`.
// Segment file name: <family>-<boot_ord>-<boot_id>-<first_seq>.jsonl, boot_ord from
// <dir>/boot_counter (monotonic per machine dir, not the wall clock).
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
#include <functional>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <set>
#include <string>
#include <string_view>
#include <thread>
#include <type_traits>
#include <utility>
#include <vector>

namespace xi::journal {

namespace fs = std::filesystem;

// ---- kinds -------------------------------------------------------------------
// Producers pass these literals (the event keeps the pointer: no per-event copy).
inline constexpr const char* kRunResult     = "run_result";
inline constexpr const char* kControl       = "control";
inline constexpr const char* kConfig        = "config";
inline constexpr const char* kLifecycle     = "lifecycle";
// Produced by the health registry's row notifier (P2a, service_health.cpp).
inline constexpr const char* kInstanceState = "instance_state";
// Reserved for P2b (accepted by subscribe filters, not produced yet).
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
    uint64_t    pack = 0;            // attached pack id (= its handle); 0 = none
};

// The pack plane, seen from here as two function pointers (the journal stays free of
// the registry). retain: false = the handle is dead.
struct PackOps {
    bool (*retain)(uint64_t) = nullptr;
    void (*release)(uint64_t) = nullptr;
};

// One owned pack ref (move-only).
class PackHold {
    uint64_t h_ = 0;
    void (*rel_)(uint64_t) = nullptr;
public:
    PackHold() = default;
    PackHold(uint64_t h, void (*rel)(uint64_t)) : h_(h), rel_(rel) {}
    PackHold(PackHold&& o) noexcept : h_(std::exchange(o.h_, 0)), rel_(o.rel_) {}
    PackHold& operator=(PackHold&& o) noexcept {
        if (this != &o) { reset(); h_ = std::exchange(o.h_, 0); rel_ = o.rel_; }
        return *this;
    }
    ~PackHold() { reset(); }
    void reset() { if (h_ && rel_) rel_(h_); h_ = 0; }
    uint64_t get() const { return h_; }
};

// §4.2c: the pack refs of the in-memory window, a side table indexed like the ring
// (seq & mask). Touched only by events that carry a pack, so an event without one costs
// nothing. Holds one ref per entry; dropped when the entry leaves the ring window, when
// the byte budget is exceeded (oldest first; the event stays), or on clear().
// Dropping is bookkeeping; the RELEASE (it may free many large images) runs on the
// journal's writer thread. Only when more than a quarter of the budget waits for that
// thread (a stalled disk) does the producer release the backlog itself.
// Nothing here allocates after the first attach, so no path can lose or repeat a ref.
class PackRefs {
    struct Ref { uint64_t seq = 0, pack = 0, bytes = 0; };
    mutable std::mutex mu_;
    std::vector<Ref> slots_;                // ring_ entries, made by the first attach
    std::vector<uint64_t> doomed_;          // dropped, not yet released; capacity fixed
    uint64_t oldest_ = 0;                   // <= every held seq (while n_ > 0)
    uint64_t bytes_ = 0, doomed_bytes_ = 0, evicted_ = 0;
    std::atomic<size_t> n_{0}, n_doomed_{0};
    std::mutex free_mu_;                    // held while a batch is released; taken before mu_
    std::vector<uint64_t> freeing_;
    PackOps  ops_;
    uint64_t budget_ = 0;
    size_t   ring_ = 0;
    std::atomic<bool> deferred_{false};     // the writer thread calls reclaim()

    Ref* find_(uint64_t seq) const {        // under mu_
        if (slots_.empty()) return nullptr;
        auto& r = const_cast<Ref&>(slots_[seq & (ring_ - 1)]);
        return r.pack && r.seq == seq ? &r : nullptr;
    }
    void doom_(uint64_t pack, uint64_t bytes) {   // under mu_
        if (doomed_.size() == doomed_.capacity()) { if (ops_.release) ops_.release(pack); return; }
        doomed_.push_back(pack);
        doomed_bytes_ += bytes;
        n_doomed_.store(doomed_.size(), std::memory_order_release);
    }
    void drop_(Ref& r) {                    // under mu_
        doom_(r.pack, r.bytes);
        bytes_ -= r.bytes;
        r = {};
        n_.store(n_.load(std::memory_order_relaxed) - 1, std::memory_order_release);
    }
    Ref& first_() {                         // under mu_, n_ > 0; every seq is walked once
        for (size_t i = 0; i < ring_; ++i, ++oldest_) if (Ref* r = find_(oldest_)) return *r;
        oldest_ = UINT64_MAX;
        for (auto& r : slots_) if (r.pack) oldest_ = std::min(oldest_, r.seq);
        return *find_(oldest_);
    }
    void expire_(uint64_t low) {            // under mu_
        while (n_.load(std::memory_order_relaxed) && oldest_ < low) {
            Ref& r = first_();
            if (r.seq >= low) return;
            drop_(r);
        }
    }
public:
    void configure(PackOps ops, uint64_t budget, size_t ring, bool deferred) {   // ring: a power of two
        ops_ = ops; budget_ = budget; ring_ = ring; deferred_ = deferred;
    }
    void release_inline() { deferred_ = false; }   // the writer is going away

    // Takes over the caller's ref. `low` = the oldest seq still in the window. True =
    // a batch is waiting: worth waking the writer before its next tick, so the freed
    // buffers are back in the pixel pool's shelf (32 per size) for the next frames.
    static constexpr size_t kBatch = 16;
    bool backlog() const { return n_doomed_.load(std::memory_order_acquire) >= kBatch; }
    bool add(uint64_t seq, uint64_t pack, uint64_t bytes, uint64_t low) noexcept {
        size_t before, after;
        bool now = !deferred_.load(std::memory_order_relaxed);
        {
            std::lock_guard lk(mu_);
            before = doomed_.size();
            if (slots_.empty()) {
                try {
                    doomed_.reserve(2 * ring_ + 64);
                    freeing_.reserve(2 * ring_ + 64);
                    slots_.resize(ring_);
                } catch (...) {}   // no memory: the event stays, its pack reads as expired
            }
            if (slots_.empty()) {
                if (ops_.release) ops_.release(pack);
                return false;
            }
            expire_(low);
            Ref& s = slots_[seq & (ring_ - 1)];
            if (s.pack && s.seq > seq) doom_(pack, bytes);   // lapped by a newer event
            else {
                if (s.pack) drop_(s);
                const size_t n = n_.load(std::memory_order_relaxed);
                oldest_ = n ? std::min(oldest_, seq) : seq;
                s = Ref{seq, pack, bytes};
                bytes_ += bytes;
                n_.store(n + 1, std::memory_order_release);
                while (n_.load(std::memory_order_relaxed) && bytes_ > budget_) { drop_(first_()); ++evicted_; }
            }
            after = doomed_.size();
            now = now || after > ring_ || doomed_bytes_ > budget_ / 4;
        }
        if (now) reclaim();
        return !now && before < kBatch && after >= kBatch;
    }
    // Release what was dropped. Returns when no release of this table is running.
    void reclaim() noexcept {
        std::lock_guard one(free_mu_);
        {
            std::lock_guard lk(mu_);
            freeing_.swap(doomed_);
            doomed_bytes_ = 0;
            n_doomed_.store(0, std::memory_order_release);
        }
        if (ops_.release) for (auto h : freeing_) ops_.release(h);
        freeing_.clear();
    }
    // Writer tick: the window moved on (two loads when there is nothing to do).
    void tick(uint64_t low) noexcept {
        if (n_.load(std::memory_order_acquire)) { std::lock_guard lk(mu_); expire_(low); }
        if (n_doomed_.load(std::memory_order_acquire)) reclaim();
    }
    void drop(uint64_t seq) noexcept {
        {
            std::lock_guard lk(mu_);
            if (Ref* r = find_(seq)) drop_(*r);
        }
        if (!deferred_.load(std::memory_order_relaxed)) reclaim();
    }
    // Everything is released when it returns.
    void clear() noexcept {
        {
            std::lock_guard lk(mu_);
            expire_(UINT64_MAX);
        }
        reclaim();
    }
    // The pack of `seq`, with a ref of its own for the caller; empty = expired.
    PackHold acquire(uint64_t seq) const {
        std::lock_guard lk(mu_);
        const Ref* r = find_(seq);
        if (!r || !ops_.retain || !ops_.retain(r->pack)) return {};
        return PackHold(r->pack, ops_.release);
    }
    bool held(uint64_t seq) const {
        std::lock_guard lk(mu_);
        return find_(seq) != nullptr;
    }
    void stats(uint64_t& n, uint64_t& bytes, uint64_t& evicted) const {
        std::lock_guard lk(mu_);
        n = n_.load(); bytes = bytes_; evicted = evicted_;
    }
};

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
    int         retention_interval_ms = 60000;   // age retention timer (writer thread)
    uint64_t    pack_ref_bytes = 256ull << 20;   // §4.2c budget of attached packs held in the window (0 = hold none)
    PackOps     packs;                           // set by the host; not configurable
};

// Apply <machine-dir>/events.json. Missing file = defaults (true). Unknown keys are
// ignored; a malformed file or a bad value returns false with `err` (defaults kept).
//   {"segment_bytes":N, "ring_size":N,
//    "main":{"max_bytes":N,"max_age_days":N}, "audit":{...},
//    "subscriber":{"max_events":N,"max_bytes":N,"stall_ms":N}, "pack_ref_bytes":N}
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
    num(root, "pack_ref_bytes", c.pack_ref_bytes, 0);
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
    if (e.pack) {
        out += "\",\"pack\":{\"id\":";
        out += std::to_string(e.pack);
        out += "},\"data\":";
    } else out += "\",\"data\":";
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

// The attached pack id of an envelope line (0 = none). Only the prefix we wrote
// ourselves (before "data") is searched.
inline constexpr std::string_view kPackKey = ",\"pack\":{\"id\":";
inline uint64_t pack_of(std::string_view line) {
    const auto head = line.substr(0, line.find(",\"data\":"));
    const auto at = head.find(kPackKey);
    if (at == std::string_view::npos) return 0;
    uint64_t id = 0;
    for (size_t i = at + kPackKey.size(); i < head.size() && head[i] >= '0' && head[i] <= '9'; ++i)
        id = id * 10 + uint64_t(head[i] - '0');
    return id;
}
inline void mark_pack_expired(std::string& line) {
    const auto at = line.find(kPackKey);
    if (at == std::string::npos) return;
    const auto end = line.find('}', at);
    if (end != std::string::npos) line.insert(end, ",\"expired\":true");
}

// ---- segments ------------------------------------------------------------------
struct Segment {
    fs::path    path;
    Family      family = Family::Main;
    int64_t     boot_ord = 0;     // boot ordinal (orders boots; see next_boot_ordinal)
    std::string boot_id;
    uint64_t    first_seq = 0;
    uint64_t    bytes = 0;
};

inline std::string segment_name(Family f, int64_t boot_ord, const std::string& boot, uint64_t first) {
    char buf[64];
    std::snprintf(buf, sizeof buf, "%s-%013lld-", family_name(f), (long long)boot_ord);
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
        s.boot_ord = std::stoll(name.substr(d1 + 1, d2 - d1 - 1));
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
        if (a.boot_ord != b.boot_ord) return a.boot_ord < b.boot_ord;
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

// This boot's ordinal: one more than both the persisted counter (<dir>/boot_counter)
// and every ordinal already on disk, persisted (tmp + rename) before use. Boot order
// therefore never depends on the wall clock (RTC corrections, rollbacks). Segments of
// older versions carry their boot start ms in this field; the counter continues above.
inline int64_t next_boot_ordinal(const fs::path& dir) {
    int64_t mx = 0;
    {
        std::ifstream in(dir / "boot_counter");
        long long v = 0;
        if (in >> v && v > 0) mx = v;
    }
    for (auto& s : list_segments(dir)) mx = std::max(mx, s.boot_ord);
    const int64_t n = mx + 1;
    const fs::path tmp = dir / "boot_counter.tmp";
    bool ok;
    {
        std::ofstream o(tmp, std::ios::binary | std::ios::trunc);
        o << n << '\n';
        o.flush();
        ok = o.good();
    }
    std::error_code ec;
    if (ok) fs::rename(tmp, dir / "boot_counter", ec);
    if (!ok || ec)
        std::fprintf(stderr, "[xinsp2] WARNING: event journal: cannot persist boot_counter (boot order "
                             "falls back to the segment names)\n");
    return n;
}

// Sequential line reader over a list of segment files. A line that does not parse is
// skipped, as is a last line without its newline in a file that is followed by
// another (torn by a crash). At the end of the LAST file the reader stays put after the
// last complete line: that file may still grow, and add_files() may append segments
// created after the reader was built (rotation during replay).
class SegmentReader {
    std::vector<fs::path> files_;
    size_t idx_ = 0;   // next file to open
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
            if (!in_.is_open() && !open_next_()) return nullptr;
            const auto pos = in_.tellg();
            if (std::getline(in_, line) && !in_.eof()) {
                if (!line.empty() && line.back() == '\r') line.pop_back();
                Record r;
                if (parse_record(line, r)) { peek_ = std::move(r); return &*peek_; }
                continue;
            }
            if (idx_ < files_.size()) { in_.close(); continue; }   // torn tail of a finished file
            in_.clear();   // last file: rewind to the last complete line, retry later
            if (pos != std::streampos(-1)) in_.seekg(pos);
            return nullptr;
        }
    }
    void pop() { peek_.reset(); }
    // Append files not seen yet (in the given order).
    void add_files(const std::vector<fs::path>& more) {
        for (auto& p : more)
            if (std::find(files_.begin(), files_.end(), p) == files_.end()) files_.push_back(p);
        if (!in_.is_open()) open_next_();
    }
};

// Readers over one boot's segments of both families, merged by seq.
class BootReader {
    SegmentReader fam_[2];
    static void list_(const fs::path& dir, const std::string& boot, std::vector<fs::path> (&f)[2]) {
        for (auto& s : list_segments(dir))
            if (s.boot_id == boot) f[(int)s.family].push_back(s.path);
    }
public:
    BootReader() = default;
    BootReader(const fs::path& dir, const std::string& boot) {
        std::vector<fs::path> f[2];
        list_(dir, boot, f);
        fam_[0] = SegmentReader(std::move(f[0]));
        fam_[1] = SegmentReader(std::move(f[1]));
    }
    // Pick up segments created since (the writer rotated while this reader ran).
    void refresh(const fs::path& dir, const std::string& boot) {
        std::vector<fs::path> f[2];
        list_(dir, boot, f);
        fam_[0].add_files(f[0]);
        fam_[1].add_files(f[1]);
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

// The last valid record of one segment file, read from its tail (a 64 KiB window,
// widened only while no complete valid line is found). False = none.
inline bool last_record(const fs::path& p, Record& out) {
    std::ifstream in(p, std::ios::binary);
    if (!in) return false;
    in.seekg(0, std::ios::end);
    const int64_t size = (int64_t)in.tellg();
    if (size <= 0) return false;
    for (int64_t chunk = 64 << 10;; chunk *= 4) {
        const int64_t from = std::max<int64_t>(0, size - chunk);
        std::string buf((size_t)(size - from), '\0');
        in.clear();
        in.seekg(from);
        in.read(buf.data(), (std::streamsize)buf.size());
        buf.resize((size_t)in.gcount());
        size_t end = buf.rfind('\n');   // only newline-terminated lines are complete
        while (end != std::string::npos) {
            const size_t nl = end == 0 ? std::string::npos : buf.rfind('\n', end - 1);
            if (nl == std::string::npos && from > 0) break;   // partial first line: widen
            const size_t b = nl == std::string::npos ? 0 : nl + 1;
            std::string_view line(buf.data() + b, end - b);
            if (!line.empty() && line.back() == '\r') line.remove_suffix(1);
            if (parse_record(line, out)) return true;
            if (nl == std::string::npos) break;
            end = nl;
        }
        if (from == 0) return false;
    }
}

// ---- the journal ---------------------------------------------------------------
class Journal {
public:
    struct Stats {
        uint64_t head_seq = 0, persisted_seq = 0;
        uint64_t gap_events = 0, lost_events = 0, write_errors = 0, append_failures = 0;
        uint64_t subscriber_drops = 0;
        uint64_t pack_refs = 0, pack_ref_bytes = 0, pack_refs_evicted = 0;
    };

    explicit Journal(Config cfg) : cfg_(std::move(cfg)) {
        size_t n = 16;
        while (n < cfg_.ring_size) n <<= 1;
        cfg_.ring_size = n;
        mask_ = n - 1;
        refs_.configure(cfg_.packs, cfg_.pack_ref_bytes, n, /*deferred=*/!cfg_.dir.empty());
        ring_ = std::make_unique<Slot[]>(n);
        // Previous boot on disk -> this boot's seq 1 is the boot_boundary. Only the
        // tail of each family's newest segment of that boot is read.
        std::string prev_boot;
        uint64_t prev_last = 0;
        if (!cfg_.dir.empty()) {
            std::error_code ec;
            fs::create_directories(cfg_.dir, ec);
            const auto segs = list_segments(cfg_.dir);
            for (auto& s : segs)
                if (s.boot_id != cfg_.boot_id) prev_boot = s.boot_id;   // sorted: the last one wins
            if (!prev_boot.empty())
                for (int f = 0; f < 2; ++f)
                    for (size_t i = segs.size(); i-- > 0;) {
                        if (segs[i].boot_id != prev_boot || (int)segs[i].family != f) continue;
                        Record r;
                        if (last_record(segs[i].path, r)) { prev_last = std::max(prev_last, r.seq); break; }
                    }
            boot_ord_ = next_boot_ordinal(cfg_.dir);
        }
        auto j = Json::object();
        j.set("event", "boot_boundary");
        if (prev_boot.empty()) j.set_null("prev_boot_id"); else j.set("prev_boot_id", prev_boot);
        j.set("prev_last_seq", (int64_t)prev_last);
        append(kLifecycle, j.dump());
        if (!cfg_.dir.empty()) writer_ = std::thread([this] { writer_loop_(); });
    }

    ~Journal() { close(); }   // owners leak a wedged journal instead of destroying it (see close)

    // Stop the writer after a final drain (idempotent). Bounded: if the writer is
    // wedged (a dead disk) for longer than `timeout`, it is detached and false is
    // returned; the caller must then keep the Journal alive (leak it) until exit.
    bool close(std::chrono::milliseconds timeout = std::chrono::milliseconds(2000)) {
        refs_.release_inline();
        refs_.clear();
        {
            std::unique_lock lk(mu_);
            if (!closing_) { closing_ = true; cv_.notify_all(); }
            if (!writer_.joinable()) return writer_done_ || cfg_.dir.empty();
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
    // object (moved into the ring slot: no allocation). Returns the event's seq.
    uint64_t append(const char* kind, std::string data) noexcept {
        return publish_(kind, family_of(kind), std::move(data), 0, 0);
    }
    // Same, with an attached pack (§4.2c): takes over the caller's ref of `pack`
    // (`bytes` = what it pins, for the budget). The ref is registered before the event
    // becomes visible, so a live reader never sees a fresh pack as expired.
    uint64_t append(const char* kind, std::string data, uint64_t pack, uint64_t bytes) noexcept {
        return publish_(kind, family_of(kind), std::move(data), pack, bytes);
    }
    PackRefs& pack_refs() { return refs_; }
    // Same, into an explicit family (the audit_truncated lifecycle record).
    uint64_t append_to(Family fam, const char* kind, std::string data) noexcept {
        return publish_(kind, fam, std::move(data), 0, 0);
    }

    // Next seq to be assigned (so head = next_seq() - 1).
    uint64_t next_seq() const { return next_.load(std::memory_order_acquire); }
    uint64_t persisted_seq() const { return persisted_.load(std::memory_order_acquire); }
    // Every seq <= this has been handled by the writer: on disk (flushed) or lost.
    uint64_t written_through() const { return written_.load(std::memory_order_acquire); }
    // The writer is at, or past, this seq: it may hold a copy that is not on disk yet.
    // Read it only after get() said Gone: a smaller value then proves that the writer
    // will find the seq gone as well (it is lost).
    uint64_t claimed_through() const { return claimed_.load(std::memory_order_acquire); }

    enum class Slot_ { Present, NotYet, Gone };
    // Ring lookup of one seq. `out` receives a copy (readers only; never the
    // producer). Gone only when the slot holds a newer event (or the side table moved
    // on); a reserved but unpublished seq is NotYet however far the ring has moved on,
    // and looking at it never touches the slot's flag (its producer needs it).
    Slot_ get(uint64_t seq, Event& out) const {
        if (seq == 0 || seq >= next_seq()) return Slot_::NotYet;
        Slot& s = ring_[seq & mask_];
        uint64_t at = s.seq.load(std::memory_order_acquire);
        if (at == seq) {
            lock_(s);   // a reader may wait briefly on a producer's swap; never the reverse
            at = s.seq.load(std::memory_order_relaxed);
            bool ok = true;
            if (at == seq) {
                try { out = s.ev; } catch (...) { ok = false; }
            }
            unlock_(s);
            if (at == seq) return ok ? Slot_::Present : Slot_::Gone;
        }
        if (at > seq) return Slot_::Gone;
        if (s.spilled.load(std::memory_order_acquire) < seq) return Slot_::NotYet;
        std::lock_guard lk(spill_mu_);
        auto it = spill_.find(seq);
        if (it == spill_.end()) return Slot_::Gone;
        try { out = it->second; } catch (...) { return Slot_::Gone; }
        return Slot_::Present;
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
        refs_.stats(s.pack_refs, s.pack_ref_bytes, s.pack_refs_evicted);
        return s;
    }
    void note_subscriber_drop() { subscriber_drops_.fetch_add(1, std::memory_order_relaxed); }

    // Test hooks: pause/resume the writer (simulates a writer that falls behind);
    // hold/release the ring slot of `seq` as a reader preempted mid-copy would;
    // make the next flush of a family fail (simulates a full disk).
    void pause_writer(bool p) { paused_.store(p); if (!p) cv_.notify_all(); }
    void test_hold_slot(uint64_t seq) const { lock_(ring_[seq & mask_]); }
    void test_release_slot(uint64_t seq) const { unlock_(ring_[seq & mask_]); }
    void test_fail_flushes(Family f, int n) { fail_flushes_[(int)f].store(n); }
    // Runs on the writer thread between taking records and flushing them. Set it before
    // the first append it should see, with the writer paused.
    std::function<void()> test_before_commit;

private:
    struct Slot {
        std::atomic_flag lock = ATOMIC_FLAG_INIT;
        std::atomic<uint64_t> spilled{0};   // newest seq put in the side table: the slot was busy
        std::atomic<uint64_t> seq{0};       // the event in `ev`; written under `lock`
        Event ev;
    };
    static void lock_(Slot& s) {   // readers only
        while (s.lock.test_and_set(std::memory_order_acquire)) std::this_thread::yield();
    }
    static void unlock_(Slot& s) { s.lock.clear(std::memory_order_release); }

    // The producer never waits for a slot: if it is held (a reader a full ring lap
    // behind is copying the old event, or a lapped producer is writing it) the event
    // goes to the side table. Only an allocation failure there loses it.
    void spill_event_(Slot& s, const char* kind, Family fam, std::string&& data, uint64_t pack, uint64_t seq,
                      int64_t ts) noexcept {
        {
            std::lock_guard lk(spill_mu_);
            const uint64_t low = ring_low();
            while (!spill_.empty() && spill_.begin()->first < low) spill_.erase(spill_.begin());
            try {
                Event ev;
                ev.seq = seq; ev.ts_ms = ts; ev.kind = kind; ev.family = fam; ev.pack = pack;
                ev.data = std::move(data);
                spill_.emplace(seq, std::move(ev));
            } catch (...) {
                append_failures_.fetch_add(1, std::memory_order_relaxed);
                if (pack) refs_.drop(seq);
            }
        }
        uint64_t cur = s.spilled.load(std::memory_order_relaxed);   // after the insert: readers look there
        while (cur < seq && !s.spilled.compare_exchange_weak(cur, seq, std::memory_order_release)) {}
    }

    uint64_t publish_(const char* kind, Family fam, std::string&& data, uint64_t pack, uint64_t bytes) noexcept {
        const uint64_t seq = next_.fetch_add(1, std::memory_order_acq_rel);
        if (pack && refs_.add(seq, pack, bytes, seq >= cfg_.ring_size ? seq - cfg_.ring_size + 1 : 0))
            cv_.notify_all();   // no lock: a wakeup missed is the writer's next tick
        const int64_t ts = wall_ms();
        std::string old;
        Slot& s = ring_[seq & mask_];
        if (s.lock.test_and_set(std::memory_order_acquire)) {
            spill_event_(s, kind, fam, std::move(data), pack, seq, ts);
            return seq;
        }
        // A lapped (slow) producer never overwrites a newer event.
        const bool fresh = s.seq.load(std::memory_order_relaxed) < seq;
        if (fresh) {
            s.ev.seq = seq;
            s.ev.ts_ms = ts;
            s.ev.kind = kind;
            s.ev.family = fam;
            s.ev.pack = pack;
            old.swap(s.ev.data);
            s.ev.data.swap(data);
            s.seq.store(seq, std::memory_order_release);
        }
        unlock_(s);
        if (!fresh) {
            append_failures_.fetch_add(1, std::memory_order_relaxed);
            if (pack) refs_.drop(seq);
        }
        return seq;   // the evicted body is freed here, outside the slot flag
    }

    // ---- writer thread ---------------------------------------------------------
    struct PendingDelete {
        fs::path path;
        uint64_t after_seq;   // its audit_truncated record (0 = main: no notice)
        std::string notice;
        std::chrono::steady_clock::time_point retry_at{};
    };

    struct Open {
        std::ofstream out;
        fs::path path;
        uint64_t good = 0;      // file length after the last successful flush
        uint64_t pending = 0;   // bytes written since (buffered, unconfirmed)
        uint64_t pending_n = 0, pending_max = 0;
        std::vector<uint64_t> announce;   // audit_truncated seqs among the pending lines
        std::chrono::steady_clock::time_point opened;
    };

    void writer_loop_() {
        auto next_retention = std::chrono::steady_clock::now();
        for (;;) {
            bool closing;
            {
                std::unique_lock lk(mu_);
                cv_.wait_for(lk, std::chrono::milliseconds(cfg_.writer_interval_ms),
                             [&] { return closing_ || flush_req_ || refs_.backlog(); });
                closing = closing_;
                flush_req_ = false;
            }
            refs_.tick(ring_low());   // §4.2c: window count + the releases
            if (!paused_.load() || closing) {
                const auto now = std::chrono::steady_clock::now();
                if (now >= next_retention) {   // startup, then on a timer (age bound)
                    next_retention = now + std::chrono::milliseconds(cfg_.retention_interval_ms);
                    age_rotate_(now);
                    retention_(Family::Main);
                    retention_(Family::Audit);
                }
                drain_();
                // Closing: the drain's own journal_gap (appended past its snapshot) too.
                for (int k = 0; closing && k < 4 && read_ < next_seq(); ++k) drain_();
                finish_pending_deletes_();
            }
            {
                std::lock_guard lk(mu_);
                drained_ = read_ - 1;
            }
            done_cv_.notify_all();
            if (closing) break;
        }
        for (int f = 0; f < 2; ++f) close_segment_(f);
        {
            std::lock_guard lk(mu_);
            writer_done_ = true;
        }
        done_cv_.notify_all();
    }

    void drain_() {
        const uint64_t hi = next_seq();
        {
            std::lock_guard lk(spill_mu_);
            const uint64_t low = ring_low();
            while (!spill_.empty() && spill_.begin()->first < low) spill_.erase(spill_.begin());
        }
        uint64_t gap_from = 0;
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
            Event ev;
            claimed_.store(read_, std::memory_order_release);   // before the copy (claimed_through)
            const auto st = get(read_, ev);
            if (st == Slot_::NotYet) {   // claimed by its producer, not yet published: next tick
                claimed_.store(read_ - 1, std::memory_order_release);   // we hold no copy of it
                break;
            }
            if (st == Slot_::Gone) {
                if (!gap_from) gap_from = read_;
                ++read_;
                continue;
            }
            close_gap(read_ - 1);
            write_(ev);
            ++read_;
        }
        close_gap(read_ - 1);
        if (test_before_commit) test_before_commit();
        commit_(0);
        commit_(1);
        written_.store(read_ - 1, std::memory_order_release);
    }

    void write_(const Event& ev) {
        const int f = (int)ev.family;
        std::string line;
        try { line = envelope(cfg_.boot_id, ev); line += '\n'; }
        catch (...) { write_errors_.fetch_add(1); lost_events_.fetch_add(1); return; }
        Open& o = open_[f];
        if (o.out.is_open() && o.good + o.pending > 0 && o.good + o.pending + line.size() > cfg_.segment_bytes) {
            close_segment_(f);
            retention_pending_[f] = true;
        }
        if (!o.out.is_open()) {
            o.path = cfg_.dir / segment_name(ev.family, boot_ord_, cfg_.boot_id, ev.seq);
            o.out.open(o.path, std::ios::binary | std::ios::app);
            std::error_code ec;
            o.good = (uint64_t)fs::file_size(o.path, ec);
            if (ec) o.good = 0;
            o.pending = o.pending_n = o.pending_max = 0;
            o.announce.clear();
            o.opened = std::chrono::steady_clock::now();
            if (!o.out) {
                if (!write_failing_) std::fprintf(stderr, "[xinsp2] WARNING: event journal: cannot open segment\n");
                write_failing_ = true;
                write_errors_.fetch_add(1);
                lost_events_.fetch_add(1);
                return;
            }
        }
        o.out.write(line.data(), (std::streamsize)line.size());
        if (!o.out.good()) { lost_events_.fetch_add(1); fail_(f); return; }   // this line; fail_ counts the buffered ones
        o.pending += line.size();
        ++o.pending_n;
        o.pending_max = ev.seq;
        if (announce_seqs_.count(ev.seq)) o.announce.push_back(ev.seq);
        if (retention_pending_[f]) { retention_pending_[f] = false; retention_(ev.family); }
    }

    // Flush a family's buffered lines. Only a successful flush counts their bytes,
    // advances persisted_seq and confirms audit_truncated notices.
    bool commit_(int f) {
        Open& o = open_[f];
        if (!o.out.is_open() || !o.pending_n) return true;
        o.out.flush();
        if (fail_flushes_[f].load() > 0) {
            fail_flushes_[f].fetch_sub(1);
            o.out.setstate(std::ios::badbit);
        }
        if (!o.out.good()) { fail_(f); return false; }
        o.good += o.pending;
        o.pending = o.pending_n = 0;
        for (uint64_t s : o.announce) confirmed_.insert(s);
        o.announce.clear();
        if (o.pending_max > persisted_.load(std::memory_order_relaxed))
            persisted_.store(o.pending_max, std::memory_order_release);
        if (write_failing_) { std::fprintf(stderr, "[xinsp2] event journal writes recovered\n"); write_failing_ = false; }
        return true;
    }

    // Commit and close the open segment of a family (rotation, shutdown).
    void close_segment_(int f) {
        Open& o = open_[f];
        if (!o.out.is_open()) return;
        const bool ok = commit_(f);   // a failed commit was counted (and the file cut back)
        if (!o.out.is_open()) return;
        o.out.close();
        if (ok && o.out.fail()) write_errors_.fetch_add(1);
    }

    // A failed write/flush: the buffered lines are lost; cut the segment back to its
    // last flushed length so the next record never lands after a partial line (on
    // failure the next write opens a fresh segment).
    void fail_(int f) {
        Open& o = open_[f];
        if (!write_failing_)
            std::fprintf(stderr, "[xinsp2] WARNING: event journal write failed; records are being lost\n");
        write_failing_ = true;
        write_errors_.fetch_add(1);
        lost_events_.fetch_add(o.pending_n, std::memory_order_relaxed);
        o.pending = o.pending_n = 0;
        o.announce.clear();
        o.out.close();
        std::error_code ec;
        fs::resize_file(o.path, o.good, ec);
        if (!ec) {
            o.out.clear();
            o.out.open(o.path, std::ios::binary | std::ios::app);
        }
    }

    // A family's open segment older than its age bound is closed, so retention can age
    // it out (a low-volume family never reaches segment_bytes).
    void age_rotate_(std::chrono::steady_clock::time_point now) {
        for (int f = 0; f < 2; ++f) {
            const Retention& r = f == (int)Family::Audit ? cfg_.audit : cfg_.main;
            if (r.max_age_days > 0 && open_[f].out.is_open() &&
                now - open_[f].opened > std::chrono::hours(24) * r.max_age_days)
                close_segment_(f);
        }
    }

    // §4.2a: delete oldest segments of `fam` over the size or age bound; never the
    // open one. Audit deletions are announced by an audit_truncated record first and
    // performed once that record is confirmed on disk (re-announced if it was lost).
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
                if (!fs::remove(s.path, ec) && ec && fs::exists(s.path)) {   // e.g. a reader holds it: retry
                    pending_deletes_.push_back({s.path, 0, {}});
                    pending_set_.insert(s.path);
                }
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
            PendingDelete d{s.path, 0, j.dump()};
            announce_(d);
            pending_deletes_.push_back(std::move(d));
            pending_set_.insert(s.path);
        }
    }

    void announce_(PendingDelete& d) {
        d.after_seq = append_to(Family::Audit, kLifecycle, d.notice);
        announce_seqs_.insert(d.after_seq);
        d.retry_at = std::chrono::steady_clock::now() + std::chrono::seconds(1);
    }

    void finish_pending_deletes_() {
        const auto now = std::chrono::steady_clock::now();
        for (auto it = pending_deletes_.begin(); it != pending_deletes_.end();) {
            if (it->after_seq && !confirmed_.count(it->after_seq)) {
                // Not on disk yet. Once the writer is past it, it never will be
                // (overwritten in the ring or its write/flush failed): announce again.
                if (read_ > it->after_seq && now >= it->retry_at) {
                    announce_seqs_.erase(it->after_seq);
                    announce_(*it);
                }
                ++it;
                continue;
            }
            std::error_code ec;
            fs::remove(it->path, ec);
            if (ec && fs::exists(it->path, ec)) { ++it; continue; }   // e.g. a reader holds it: retry
            if (it->after_seq) { confirmed_.erase(it->after_seq); announce_seqs_.erase(it->after_seq); }
            pending_set_.erase(it->path);
            it = pending_deletes_.erase(it);
        }
    }

    Config cfg_;
    size_t mask_ = 0;
    std::unique_ptr<Slot[]> ring_;
    mutable std::mutex spill_mu_;          // the side table (rare: see spill_event_)
    std::map<uint64_t, Event> spill_;
    PackRefs refs_;
    int64_t boot_ord_ = 0;
    std::atomic<uint64_t> next_{1};
    std::atomic<uint64_t> persisted_{0}, written_{0}, claimed_{0};
    std::atomic<uint64_t> gap_events_{0}, lost_events_{0}, write_errors_{0}, append_failures_{0}, subscriber_drops_{0};
    std::atomic<bool> paused_{false};
    std::atomic<int> fail_flushes_[2] = {0, 0};

    std::mutex mu_;
    std::condition_variable cv_, done_cv_;
    bool closing_ = false, flush_req_ = false, writer_done_ = false;
    uint64_t drained_ = 0;
    std::thread writer_;

    // writer-thread only
    uint64_t read_ = 1;
    Open open_[2];
    bool retention_pending_[2] = {false, false};
    bool write_failing_ = false;
    std::vector<PendingDelete> pending_deletes_;
    std::set<fs::path> pending_set_;
    std::set<uint64_t> announce_seqs_, confirmed_;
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
    // The last next_batch stopped on its scan budget or `stop` (call again at once).
    bool more() const { return more_; }

    // Append up to max_events envelope lines; returns how many were added. At most
    // `max_scan` records are examined (filtered-out and skipped ones included) and
    // `stop` is checked between records, so a filtered subscriber scanning a long
    // history stays cancellable.
    size_t next_batch(std::vector<std::string>& out, size_t max_events, size_t max_bytes,
                      size_t max_scan = 4096, const std::atomic<bool>* stop = nullptr) {
        return scan_([&](std::string&& line, uint64_t, PackHold&&) { out.push_back(std::move(line)); },
                     false, max_events, max_bytes, max_scan, stop);
    }
    // One event with a ref of its attached pack (empty = none or expired). False = none
    // now (see more()).
    bool next_event(std::string& line, uint64_t& seq, PackHold& pack, const std::atomic<bool>* stop = nullptr) {
        return scan_([&](std::string&& l, uint64_t s, PackHold&& p) { line = std::move(l); seq = s; pack = std::move(p); },
                     true, 1, SIZE_MAX, 4096, stop) != 0;
    }
    // Journal events between this cursor and the head of the running boot (UINT64_MAX
    // while it is still replaying an older boot).
    uint64_t lag() const {
        if (old_) return UINT64_MAX;
        const uint64_t head = j_.next_seq();
        return head > next_ ? head - next_ : 0;
    }

private:
    template <class Sink>
    size_t scan_(Sink&& sink, bool want_pack, size_t max_events, size_t max_bytes, size_t max_scan,
                 const std::atomic<bool>* stop) {
        size_t n = 0, bytes = 0, scanned = 0;
        more_ = false;
        // `pack`: the id in the envelope. Only the running boot's window can hold it.
        auto take = [&](const std::string& kind, std::string line, uint64_t seq, uint64_t pack) {
            if (!kinds_.empty() && !kinds_.count(kind)) return;
            PackHold hold;
            if (pack) {
                bool have = false;
                if (!old_) {
                    if (want_pack) { hold = j_.pack_refs().acquire(seq); have = hold.get() != 0; }
                    else have = j_.pack_refs().held(seq);
                }
                if (!have) mark_pack_expired(line);
            }
            bytes += line.size();
            ++n;
            sink(std::move(line), seq, std::move(hold));
        };
        while (n < max_events && bytes < max_bytes) {
            if (scanned++ >= max_scan || (stop && stop->load(std::memory_order_relaxed))) { more_ = true; break; }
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
                if (r->seq >= next_) { next_ = r->seq + 1; take(r->kind, r->line, r->seq, pack_of(r->line)); }
                reader_->pop();
                continue;
            }
            if (reader_) {   // current boot, catching up from disk
                const Record* r = reader_->peek();
                if (r && r->seq < next_) { reader_->pop(); continue; }
                if (r && r->seq == next_) {
                    next_ = r->seq + 1;
                    refreshed_ = false;
                    take(r->kind, r->line, r->seq, pack_of(r->line));
                    reader_->pop();
                    continue;
                }
                // Disk EOF (or a hole). Back to the ring if it still has next_.
                const bool have = r != nullptr;
                const uint64_t rseq = have ? r->seq : 0;
                Event ev;
                if (j_.get(next_, ev) != Journal::Slot_::Gone) {
                    reader_.reset();
                    refreshed_ = false;
                    continue;
                }
                // Gone from the ring. If the writer had not reached next_ yet, it will
                // find it gone too (lost, journal_gap). If it has, but has not finished
                // it, the record may sit in its buffer: wait for the flush. Later seqs
                // are judged one by one, each by its own ring lookup.
                const uint64_t claimed = j_.claimed_through();
                const uint64_t w = j_.written_through();
                if (next_ > w) {
                    if (next_ <= claimed) break;
                    ++next_;
                    refreshed_ = false;
                    continue;
                }
                // The writer is past next_: it is on disk or lost. Re-list segments once
                // (rotation since this reader listed them) before deciding.
                if (!refreshed_) {
                    reader_->refresh(j_.config().dir, j_.boot_id());
                    refreshed_ = true;
                    refresh_w_ = w;
                    continue;
                }
                const uint64_t to = refresh_w_ + 1;
                next_ = have ? std::min(rseq, to) : to;
                refreshed_ = false;
                continue;
            }
            Event ev;
            const auto st = j_.get(next_, ev);
            if (st == Journal::Slot_::NotYet) break;
            if (st == Journal::Slot_::Gone) {
                reader_ = std::make_unique<BootReader>(j_.config().dir, j_.boot_id());
                refreshed_ = false;
                continue;
            }
            ++next_;
            take(ev.kind, envelope(j_.boot_id(), ev), ev.seq, ev.pack);
        }
        return n;
    }

    Journal& j_;
    std::set<std::string> kinds_;
    std::vector<std::string> boots_;
    size_t bi_ = 0;
    std::string boot_;
    uint64_t next_ = 1;
    bool old_ = false, resumed_gap_ = false, more_ = false, refreshed_ = false;
    uint64_t refresh_w_ = 0;
    std::unique_ptr<BootReader> reader_;
};

} // namespace xi::journal
