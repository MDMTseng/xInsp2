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
#include <mutex>
#include <thread>

namespace xi::audit {
struct Record {
    int64_t ts = wall_ms();
    std::string boot_id, principal;
    uint64_t conn = 0;
    std::string cmd = "<malformed>", args, error;
    double duration_ms = 0;

    static constexpr size_t limit = 2048;
    bool truncated = false;

    void capture(std::string_view name, std::string_view json) {
        cmd = name.substr(0, limit);
        args = json.substr(0, limit);
        truncated = json.size() > limit;
    }

    std::string line() const {
        // Parse only complete, bounded args. Never splice untrusted text into JSONL.
        auto doc = yyjson_mut_doc_new(nullptr);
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
        yyjson_mut_obj_add_bool(doc, obj, "ok", error.empty());
        if (!error.empty()) yyjson_mut_obj_add_strn(doc, obj, "error", error.data(), error.size());
        yyjson_mut_obj_add_real(doc, obj, "duration_ms", duration_ms);
        // A truncated prefix can end in the middle of a UTF-8 character.
        char* data = yyjson_mut_write(doc, YYJSON_WRITE_ALLOW_INVALID_UNICODE | YYJSON_WRITE_ESCAPE_UNICODE, nullptr);
        std::string out(data);
        std::free(data);
        yyjson_mut_doc_free(doc);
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

// One producer (command thread) owns recent_. Only the bounded pending queue
// crosses threads. No filesystem operation runs with mu_ held.
class Writer {
    std::function<void(const Entry&)> sink_;
    std::deque<std::string> recent_;
    std::deque<Entry> pending_;
    std::mutex mu_;
    std::condition_variable ready_;
    bool closing_ = false;
    std::atomic<uint64_t> dropped_{0};
    std::thread worker_;

    void run() {
        for (;;) {
            std::unique_lock lock(mu_);
            ready_.wait(lock, [&] { return closing_ || !pending_.empty(); });
            if (pending_.empty()) return;
            auto e = std::move(pending_.front());
            pending_.pop_front();
            lock.unlock();
            try { sink_(e); }
            catch (const std::exception& ex) {
                if (++dropped_ == 1) std::fprintf(stderr, "[xinsp2] audit write failed: %s\n", ex.what());
            }
        }
    }

public:
    static constexpr size_t capacity = 1024, history = 256;
    explicit Writer(std::function<void(const Entry&)> sink)
        : sink_(std::move(sink)), worker_([this] { run(); }) {}
    ~Writer() {
        { std::lock_guard lock(mu_); closing_ = true; }
        ready_.notify_one();
        worker_.join();
    }

    void append(const Record& record) {
        recent_.push_back(record.line());
        if (recent_.size() > history) recent_.pop_front();
        {
            std::lock_guard lock(mu_);
            if (pending_.size() >= capacity) { ++dropped_; return; }
            pending_.push_back({record.ts, recent_.back()});
        }
        ready_.notify_one();
    }

    std::string tail(size_t n) const {
        std::string out = "{\"records\":[";
        for (size_t i = recent_.size() - std::min(n, recent_.size()); i < recent_.size(); ++i) {
            if (out.back() != '[') out += ',';
            out += recent_[i];
        }
        return out + "],\"dropped\":" + std::to_string(dropped_.load()) + "}";
    }
};
} // namespace xi::audit
