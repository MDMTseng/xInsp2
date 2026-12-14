#pragma once
// service_audit.hpp — Command audit records, recent tail and bounded background JSONL writer.

#include <xi/xi_clock.hpp>
#include <xi/xi_json.hpp>
#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <deque>
#include <filesystem>
#include <fstream>
#include <functional>
#include <memory>
#include <mutex>
#include <thread>

namespace xi::audit {
struct Record {
    int64_t ts = wall_ms();
    std::string boot_id, principal;
    uint64_t conn = 0;
    std::string cmd = "<malformed>", args, error;
    bool ok = true;   // explicit result (set from the reply sent), never inferred from error text
    double duration_ms = 0;

    static constexpr size_t limit = 2048;
    bool truncated = false;

    void capture(std::string_view name, std::string_view json) {
        cmd = name.substr(0, limit);
        args = json.substr(0, limit);
        truncated = json.size() > limit;
    }

    // Empty on allocation failure (the caller counts it as a dropped record).
    std::string line() const {
        // Parse only complete, bounded args. Never splice untrusted text into JSONL.
        auto doc = yyjson_mut_doc_new(nullptr);
        if (!doc) return {};
        auto obj = yyjson_mut_obj(doc);
        yyjson_mut_doc_set_root(doc, obj);
        yyjson_mut_obj_add_str(doc, obj, "type", "control");
        yyjson_mut_obj_add_sint(doc, obj, "ts", ts);
        yyjson_mut_obj_add_str(doc, obj, "boot_id", boot_id.c_str());
        yyjson_mut_obj_add_str(doc, obj, "principal", principal.c_str());
        yyjson_mut_obj_add_uint(doc, obj, "conn", conn);
        yyjson_mut_obj_add_strn(doc, obj, "cmd", cmd.data(), cmd.size());
        auto parsed = truncated ? nullptr : yyjson_read(args.data(), args.size(), 0);
        if (parsed) {
            yyjson_mut_obj_add_val(doc, obj, "args", yyjson_val_mut_copy(doc, yyjson_doc_get_root(parsed)));
            yyjson_doc_free(parsed);
        } else yyjson_mut_obj_add_strn(doc, obj, "args", args.data(), args.size());
        yyjson_mut_obj_add_bool(doc, obj, "truncated", truncated);
        yyjson_mut_obj_add_bool(doc, obj, "ok", ok);
        if (!ok) yyjson_mut_obj_add_strn(doc, obj, "error", error.data(), error.size());
        yyjson_mut_obj_add_real(doc, obj, "duration_ms", duration_ms);
        // A truncated prefix can end in the middle of a UTF-8 character.
        char* data = yyjson_mut_write(doc, YYJSON_WRITE_ALLOW_INVALID_UNICODE | YYJSON_WRITE_ESCAPE_UNICODE, nullptr);
        yyjson_mut_doc_free(doc);
        if (!data) return {};
        std::string out;
        try { out = data; } catch (...) {}
        std::free(data);
        return out;
    }
};

struct Entry {
    int64_t ts;
    std::string line;
};

inline auto daily_file(std::filesystem::path dir) {
    return [dir = std::move(dir)](const Entry& entry) {
        using namespace std::chrono;
        year_month_day day(floor<days>(sys_time<milliseconds>(milliseconds(entry.ts))));
        char file[32];
        std::snprintf(file, sizeof file, "audit-%04d%02u%02u.jsonl",
                      int(day.year()), unsigned(day.month()), unsigned(day.day()));
        std::filesystem::create_directories(dir);
        std::ofstream out(dir / file, std::ios::binary | std::ios::app);
        out.exceptions(std::ios::badbit | std::ios::failbit);
        out << entry.line << '\n';
        out.close();
    };
}

// Multi-producer: the command thread appends control records and the config choke
// point may append from a worker (on_fault reinit). recent_ has its own mutex. No filesystem operation runs with the queue mutex held.
// Loss is never silent: queue overflow and sink failures bump `dropped` (reported
// by tail()) and warn on stderr (overflow rate-limited; once per disk-error streak).
// append() never throws. Shutdown is bounded: the destructor waits at most
// `drain_timeout` for the queue to drain, then reports the loss and abandons the
// (possibly wedged) worker, which keeps the shared state alive on its own.
class Writer {
    struct State {
        std::function<void(const Entry&)> sink;
        std::deque<Entry> pending;
        std::mutex mu;
        std::condition_variable ready, idle;
        bool closing = false, busy = false, failing = false;
        uint64_t streak = 0;
        std::atomic<uint64_t> dropped{0};
        std::atomic<int64_t> last_overflow_warn{INT64_MIN / 2};
    };
    std::shared_ptr<State> st_;
    std::deque<std::string> recent_;
    mutable std::mutex recent_mu_;
    std::chrono::milliseconds drain_timeout_;

    static void run(std::shared_ptr<State> st) {
        for (;;) {
            std::unique_lock lock(st->mu);
            st->busy = false;
            st->idle.notify_all();
            st->ready.wait(lock, [&] { return st->closing || !st->pending.empty(); });
            if (st->pending.empty()) return;
            auto e = std::move(st->pending.front());
            st->pending.pop_front();
            st->busy = true;
            lock.unlock();
            const char* err = nullptr;
            std::string what;
            try { st->sink(e); }
            catch (const std::exception& ex) { try { what = ex.what(); } catch (...) {} err = "exception"; }
            catch (...) { err = "unknown exception"; }
            if (err) {
                const auto total = ++st->dropped;
                if (!st->failing) {   // first failure of a streak always warns
                    std::fprintf(stderr, "[xinsp2] WARNING: audit write failed (%s); records are being lost (dropped=%llu)\n",
                                 what.empty() ? err : what.c_str(), (unsigned long long)total);
                }
                st->failing = true;
                ++st->streak;
            } else if (st->failing) {
                std::fprintf(stderr, "[xinsp2] audit writes recovered after %llu failed record(s)\n",
                             (unsigned long long)st->streak);
                st->failing = false;
                st->streak = 0;
            }
        }
    }

    void drop_(const char* why) noexcept {
        const auto total = ++st_->dropped;
        const int64_t now = mono_ms();
        int64_t last = st_->last_overflow_warn.load();
        if (now - last >= 10000 && st_->last_overflow_warn.compare_exchange_strong(last, now))
            std::fprintf(stderr, "[xinsp2] WARNING: audit record dropped (%s); dropped=%llu\n",
                         why, (unsigned long long)total);
    }

public:
    static constexpr size_t capacity = 1024, history = 256;
    explicit Writer(std::function<void(const Entry&)> sink,
                    std::chrono::milliseconds drain_timeout = std::chrono::milliseconds(2000))
        : st_(std::make_shared<State>()), drain_timeout_(drain_timeout) {
        st_->sink = std::move(sink);
        std::thread(run, st_).detach();
    }
    ~Writer() {
        std::unique_lock lock(st_->mu);
        st_->closing = true;
        st_->ready.notify_one();
        if (st_->idle.wait_for(lock, drain_timeout_, [&] { return st_->pending.empty() && !st_->busy; }))
            return;   // drained; the worker exits on its own (closing && empty)
        const size_t lost = st_->pending.size() + (st_->busy ? 1 : 0);
        st_->dropped += st_->pending.size();
        st_->pending.clear();
        std::fprintf(stderr, "[xinsp2] WARNING: audit writer did not drain within %lld ms; "
                     "abandoning it, %zu record(s) lost or unconfirmed\n",
                     (long long)drain_timeout_.count(), lost);
    }

    uint64_t dropped() const { return st_->dropped.load(); }

    void append(const Record& record) noexcept {
        try { append_line(record.ts, record.line()); } catch (...) { drop_("out of memory"); }
    }

    // Append one already-serialized record (control or config). Empty = dropped.
    void append_line(int64_t ts, std::string line) noexcept {
        try {
            if (line.empty()) { drop_("serialization failed"); return; }
            bool full;
            {
                std::lock_guard lock(st_->mu);
                full = st_->pending.size() >= capacity;
                if (!full) st_->pending.push_back({ts, line});
            }
            if (full) drop_("queue full");
            else st_->ready.notify_one();
            std::lock_guard lock(recent_mu_);
            recent_.push_back(std::move(line));
            if (recent_.size() > history) recent_.pop_front();
        } catch (...) { drop_("out of memory"); }
    }

    std::string tail(size_t n) const {
        std::lock_guard lock(recent_mu_);
        std::string out = "{\"records\":[";
        for (size_t i = recent_.size() - std::min(n, recent_.size()); i < recent_.size(); ++i) {
            if (out.back() != '[') out += ',';
            out += recent_[i];
        }
        return out + "],\"dropped\":" + std::to_string(dropped()) + "}";
    }
};
} // namespace xi::audit
