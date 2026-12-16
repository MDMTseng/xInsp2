#pragma once
// bundle_compress.hpp: the thread that makes the frames of a save bundle smaller, after they
// were saved raw.
//
// It is one lowest-priority thread with a single job slot, and it never holds anything the
// saver waits for: the slot changes hands by an atomic, there is no lock between the two.
// The thread only reads raw files and writes `<hash>.xex1z.tmp` / `<hash>.xex1j.tmp`. It
// compares what it wrote, read back from the disk, with the original. Everything that
// changes the bundle (the rename, the record, removing the raw file) is the saver's, so the
// saver alone decides what a frame is kept as.
//
// Between steps of half a megabyte it stops while the saver has frames to write, and while
// the rest of the machine keeps more than 70 % of the CPU busy.

#include "bundle_codec.hpp"

#include <xi/xi_json_escape.hpp>
#include <xi/xi_thread.hpp>
#include <xi/xi_wait.hpp>
#include <yyjson.h>

#include <atomic>
#include <chrono>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <functional>
#include <map>
#include <optional>
#include <string>
#include <string_view>
#include <thread>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

#ifndef _WIN32
#include <fcntl.h>
#include <sys/resource.h>
#include <sys/stat.h>
#include <sys/syscall.h>
#include <time.h>
#include <unistd.h>
#endif

// How a frame is kept: raw, lossless, or as JPEG with a quality.
struct Keep {
    static constexpr int kOff = -1, kLossless = 0;   // else 1..100
    // "off" | "lossless" | "jpeg:<1..100>"
    static std::optional<int> parse(std::string_view s) {
        if (s == "off") return kOff;
        if (s == "lossless") return kLossless;
        if (!s.starts_with("jpeg:") || s.size() < 6 || s.size() > 8) return std::nullopt;
        int q = 0;
        for (char c : s.substr(5)) { if (c < '0' || c > '9') return std::nullopt; q = q * 10 + (c - '0'); }
        return q >= 1 && q <= 100 ? std::optional(q) : std::nullopt;
    }
    static std::string text(int k) { return k == kOff ? "off" : k == kLossless ? "lossless" : "jpeg:" + std::to_string(k); }
    // A frame that two results share is kept as the more careful of the two says.
    static int careful(int a, int b) { return a <= kLossless || b <= kLossless ? std::min(a, b) : std::max(a, b); }
    static const char* ext(int k) { return k > kLossless ? ".xex1j" : ".xex1z"; }
};

class FrameCompressor {
public:
    struct Job {
        enum Kind { Scan, Frame } kind = Frame;
        std::filesystem::path root;
        std::string hash;          // Frame
        int         keep = 0;      // Frame
        uint64_t    log_size = 0;  // Scan: whole records up to here
        size_t      limit = 0;     // Scan
        std::unordered_set<std::string> skip = {};   // Scan: not these
    };
    struct Result {
        bool        made = false;   // Frame: the .tmp file is complete and checked
        bool        damaged = false;   // the raw file is not what its name says
        std::string error;
        uint64_t    size = 0;
        int         quality = 0;    // of the file: 0 = lossless, also when JPEG was asked for
        std::vector<std::pair<std::string, int>> found;   // Scan: raw frames and how to keep them, oldest first
        uint64_t    more = 0;       // Scan: this many beyond `limit`
    };

    // Test seams, called on this thread: fail a step; how busy the rest of the machine is
    // (0..1). With `load` the thread keeps its priority: a test cannot wait for a quiet machine.
    static inline std::function<bool(const char* step)> test_fail;
    static inline std::function<double()> load;

    std::atomic<bool>     saving{false};     // set by the saver: it has frames to write
    std::atomic<uint64_t> temp_bytes{0};     // on disk in the unfinished file
    std::atomic<bool>     paused{false};     // waiting for a quieter machine

    // ---- the saver's side: one thread, nothing here waits ----
    bool idle() const { return state_.load(std::memory_order_acquire) == kIdle; }
    bool done() const { return state_.load(std::memory_order_acquire) == kDone; }
    const Job& job() const { return job_; }
    // `wake` runs on the compressor's thread when a job is done.
    void start(Job j, std::function<void()> wake) {
        job_ = std::move(j);
        cancel_ = false;
        if (!th_.joinable()) {
            wake_ = std::move(wake);
            th_ = xi::spawn_worker("record_save-compress", [this] { run_(); });
        }
        state_.store(kReady, std::memory_order_release);
        state_.notify_one();
    }
    Result take() {
        Result r = std::move(result_);
        result_ = {};
        state_.store(kIdle, std::memory_order_release);
        return r;
    }
    void cancel() { cancel_ = true; }   // the job ends soon, with an error
    // A scan has records.jsonl closed when this returns, and does not open it again. Waits for
    // one read of it at most, which runs at normal priority.
    void leave_log() {
        cancel_ = true;
        while (in_log_) std::this_thread::sleep_for(std::chrono::milliseconds(1));
    }
    // Any thread.
    void request_stop() {
        stop_ = true;
        int s = kIdle;
        state_.compare_exchange_strong(s, kStop);   // working: it sees stop_
        state_.notify_one();
    }
    // The saver's thread, last. It would wait long for a thread that gets no CPU.
    void join() {
        if (!th_.joinable()) return;
#ifdef _WIN32
        SetThreadPriority(th_.native_handle(), THREAD_PRIORITY_NORMAL);
#endif
        while (!gone_) {
            if (const int s = state_; s == kIdle || s == kDone) { state_ = kStop; state_.notify_one(); }
            std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        th_.join();
    }

    static std::filesystem::path temp(const std::filesystem::path& root, const std::string& hash, int keep) {
        return root / "frames" / (hash + Keep::ext(keep) + ".tmp");
    }
    static bool is_temp(std::string_view name) { return name.ends_with(".xex1z.tmp") || name.ends_with(".xex1j.tmp"); }

private:
    using Clock = std::chrono::steady_clock;
    enum State : int { kIdle, kReady, kDone, kStop };

    void run_() {
        priority_(false);
        for (;;) {
            int s = state_.load(std::memory_order_acquire);
            while (s == kIdle || s == kDone) { state_.wait(s); s = state_.load(std::memory_order_acquire); }
            if (s == kStop || stop_) break;
            Result r;
            try {
                if (job_.kind == Job::Scan) scan_(r); else compress_(r);
            } catch (const std::exception& e) { r.error = e.what(); }
            if (!r.error.empty()) {
                r.made = false;
                if (job_.kind == Job::Frame) drop_temp_(job_.keep);
            }
            paused = false;
            result_ = std::move(r);
            if (stop_) break;
            state_.store(kDone, std::memory_order_release);
            wake_();
        }
        if (job_.kind == Job::Frame && !job_.hash.empty()) drop_temp_(job_.keep);
        gone_ = true;
    }
    void drop_temp_(int keep) {
        std::error_code ec;
        std::filesystem::remove(temp(job_.root, job_.hash, keep), ec);
        temp_bytes = 0;
    }

    static bool failing_(const char* step) { return test_fail && test_fail(step); }
    // Between two steps of work. False = the job is over.
    bool tick_() {
        for (;;) {
            if (stop_ || cancel_) return false;
            const bool busy = busy_();
            if (!busy && !saving) { paused = false; return true; }
            paused = busy;
            xi::precise_sleep(std::chrono::milliseconds(busy ? 20 : 2));
        }
    }

    void compress_(Result& r) {
        const auto tick = [this] { return tick_(); };
        const auto raw_path = job_.root / "frames" / (job_.hash + ".xex1");
        const auto tmp = temp(job_.root, job_.hash, job_.keep);
        Bytes raw;
        read_(raw_path, raw);
        const auto good = [&](const Bytes& b) {
            uint8_t h[32];
            xi::bundle_codec::detail::sha256(b.data(), b.size(), h, tick);
            return xi::sha256::detail::to_hex(h) == job_.hash;
        };
        const auto damaged = [&] { r.damaged = true; return std::runtime_error("frames/" + job_.hash + ".xex1 is damaged"); };
        if (job_.keep > 0 && !good(raw)) throw damaged();
        const size_t size = raw.size();
        {
            const Bytes out = xi::bundle_codec::encode(raw, job_.keep, tick, job_.hash);
            if (out.size() >= size) return;   // not worth it: stays raw
            r.size = out.size();
            r.quality = out[4] == 2 ? job_.keep : 0;
            write_(tmp, out);
        }
        Bytes back;
        read_(tmp, back);
        // Lossless: the hash it checks is the frame's name.
        const auto d = xi::bundle_codec::decode(back.data(), back.size(), tick);
        if (!d.error.empty() || d.raw.size() != size) {
            if (!good(raw)) throw damaged();
            throw std::runtime_error("what was written differs from the frame: " + d.error);
        }
        r.made = true;
    }

    // What is still raw in this folder, and how the recording it is from wanted to keep it.
    // Bundles without `compress` in their `begin` stay as they are.
    void scan_(Result& r) {
        namespace fs = std::filesystem;
        std::unordered_map<std::string, int> raw;   // hash -> keep; kUnknown: no record yet
        constexpr int kUnknown = 1000;
        std::error_code ec;
        for (fs::directory_iterator it(job_.root / "frames", ec), end; !ec && it != end; it.increment(ec)) {
            const auto u = it->path().filename().u8string();
            const std::string name(u.begin(), u.end());
            std::error_code e2;
            if (is_temp(name) && name.size() == 64 + 10) fs::remove(it->path(), e2);   // of a crash: this thread has none open now
            else if (name.size() == 64 + 5 && name.ends_with(".xex1")) raw.emplace(name.substr(0, 64), kUnknown);
        }
        std::vector<std::string> order;
        int ok = Keep::kOff, ng = Keep::kOff;
        Bytes buf;
        std::string line;
        for (uint64_t at = 0; at < job_.log_size && !raw.empty();) {
            if (!tick_()) throw xi::bundle_codec::Stopped();
            buf.resize((size_t)std::min<uint64_t>(1 << 20, job_.log_size - at));
            if (!read_log_(at, buf)) throw std::runtime_error("cannot read records.jsonl");
            at += buf.size();
            for (size_t i = 0; i < buf.size();) {
                const auto* nl = static_cast<const uint8_t*>(std::memchr(buf.data() + i, '\n', buf.size() - i));
                const size_t e = nl ? nl - buf.data() : buf.size();
                line.append(reinterpret_cast<const char*>(buf.data()) + i, e - i);
                i = e + 1;
                if (!nl) break;
                const std::string l = std::exchange(line, {});
                yyjson_doc* d = yyjson_read(l.data(), l.size(), 0);
                yyjson_val* o = yyjson_doc_get_root(d);
                const auto str = [](yyjson_val* v) { return yyjson_is_str(v) ? std::string(yyjson_get_str(v), yyjson_get_len(v)) : std::string(); };
                const auto type = str(yyjson_obj_get(o, "type"));
                if (type == "begin") {
                    yyjson_val* c = yyjson_obj_get(o, "compress");
                    ok = Keep::parse(str(yyjson_obj_get(c, "ok"))).value_or(Keep::kOff);
                    ng = Keep::parse(str(yyjson_obj_get(c, "ng"))).value_or(Keep::kOff);
                } else if (type == "frame") {
                    if (auto f = raw.find(str(yyjson_obj_get(o, "frame"))); f != raw.end()) {
                        const int k = str(yyjson_obj_get(yyjson_obj_get(o, "result"), "class")) == "ok" ? ok : ng;
                        if (f->second == kUnknown) { f->second = k; order.push_back(f->first); }
                        else f->second = Keep::careful(f->second, k);
                    }
                }
                yyjson_doc_free(d);
            }
        }
        for (auto& h : order) {
            if (raw[h] == Keep::kOff || job_.skip.count(h)) continue;
            if (r.found.size() == job_.limit) { ++r.more; continue; }
            r.found.emplace_back(h, raw[h]);
        }
    }

    // Opened for each piece, and not at the lowest priority: see leave_log.
    bool read_log_(uint64_t at, std::vector<uint8_t>& buf) {
        struct Open {
            std::atomic<bool>& f;
            explicit Open(std::atomic<bool>& x) : f(x) { priority_(true); f = true; }
            ~Open() { f = false; priority_(false); }
        } open(in_log_);
        if (cancel_) return false;
        std::ifstream in(job_.root / "records.jsonl", std::ios::binary);
        in.seekg((std::streamoff)at);
        return (bool)in.read(reinterpret_cast<char*>(buf.data()), (std::streamsize)buf.size());
    }

    // ---- files -----------------------------------------------------------------------
    // Open in a way that lets the saver remove or replace the file meanwhile, and with the
    // lowest I/O priority where there is one.
#ifdef _WIN32
    struct File {
        HANDLE h;
        explicit File(const std::filesystem::path& p, bool write)
            : h(CreateFileW(p.c_str(), write ? GENERIC_WRITE : GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr,
                            write ? CREATE_ALWAYS : OPEN_EXISTING, FILE_FLAG_SEQUENTIAL_SCAN, nullptr)) {
            FILE_IO_PRIORITY_HINT_INFO low{IoPriorityHintVeryLow};
            if (h != INVALID_HANDLE_VALUE) SetFileInformationByHandle(h, FileIoPriorityHintInfo, &low, sizeof low);
        }
        ~File() { if (*this) CloseHandle(h); }
        explicit operator bool() const { return h != INVALID_HANDLE_VALUE; }
        std::optional<uint64_t> size() const { LARGE_INTEGER n; return GetFileSizeEx(h, &n) ? std::optional((uint64_t)n.QuadPart) : std::nullopt; }
        bool read(uint8_t* p, size_t n) { DWORD got = 0; return ReadFile(h, p, (DWORD)n, &got, nullptr) && got == n; }
        bool write(const uint8_t* p, size_t n) { DWORD got = 0; return WriteFile(h, p, (DWORD)n, &got, nullptr) && got == n; }
        bool flush() { return FlushFileBuffers(h) != 0; }
    };
#else
    // The thread's idle I/O class (priority_) covers these.
    struct File {
        int f;
        explicit File(const std::filesystem::path& p, bool write) : f(::open(p.c_str(), write ? O_WRONLY | O_CREAT | O_TRUNC : O_RDONLY, 0644)) {}
        ~File() { if (f >= 0) ::close(f); }
        explicit operator bool() const { return f >= 0; }
        std::optional<uint64_t> size() const { struct stat s; return ::fstat(f, &s) ? std::nullopt : std::optional((uint64_t)s.st_size); }
        bool read(uint8_t* p, size_t n) {
            while (n) { const auto g = ::read(f, p, n); if (g <= 0) return false; p += g; n -= (size_t)g; }
            return true;
        }
        bool write(const uint8_t* p, size_t n) {
            while (n) { const auto g = ::write(f, p, n); if (g <= 0) return false; p += g; n -= (size_t)g; }
            return true;
        }
        bool flush() { return ::fsync(f) == 0; }
    };
#endif
    using Bytes = xi::bundle_codec::Bytes;
    void read_(const std::filesystem::path& p, Bytes& out) {
        File f(p, false);
        const auto n = f ? f.size() : std::nullopt;
        if (!n || failing_("read")) throw std::runtime_error("cannot read " + p.filename().string());
        out.resize((size_t)*n);
        for (size_t at = 0; at < out.size(); at += xi::bundle_codec::kStep) {
            if (!tick_()) throw xi::bundle_codec::Stopped();
            if (!f.read(out.data() + at, std::min(xi::bundle_codec::kStep, out.size() - at)))
                throw std::runtime_error("cannot read " + p.filename().string());
        }
    }
    void write_(const std::filesystem::path& p, const Bytes& b) {
        File f(p, true);
        bool ok = (bool)f;
        for (size_t at = 0; ok && at < b.size(); at += xi::bundle_codec::kStep) {
            if (!tick_()) throw xi::bundle_codec::Stopped();
            const size_t n = std::min(xi::bundle_codec::kStep, b.size() - at);
            ok = f.write(b.data() + at, n) && !failing_("write");
            temp_bytes += n;
        }
        // On the disk for real before the raw file goes: that has to survive a power loss too.
        if (!ok || !f.flush()) throw std::runtime_error("cannot write " + p.filename().string() + " (disk full?)");
    }

    // ---- the machine -------------------------------------------------------------------
    static void priority_(bool normal) {
        if (load) return;   // a test
#ifdef _WIN32
        SetThreadPriority(GetCurrentThread(), normal ? THREAD_PRIORITY_NORMAL : THREAD_PRIORITY_IDLE);
#else
        if (normal) return;   // no way back without privileges, and an open file is in nobody's way here
        const auto tid = (id_t)::syscall(SYS_gettid);
        (void)::setpriority(PRIO_PROCESS, tid, 19);
        (void)::syscall(SYS_ioprio_set, 1 /*IOPRIO_WHO_PROCESS*/, tid, 3 << 13 /*IOPRIO_CLASS_IDLE*/);
#endif
    }
    struct Usage { uint64_t all = 0, idle = 0, mine = 0; };   // CPU time, same unit
    static Usage usage_() {
        Usage u;
#ifdef _WIN32
        FILETIME i, k, us, c, e, mk, mu;
        const auto n = [](const FILETIME& f) { return (uint64_t)f.dwHighDateTime << 32 | f.dwLowDateTime; };
        if (GetSystemTimes(&i, &k, &us)) { u.all = n(k) + n(us); u.idle = n(i); }   // kernel time includes idle
        if (GetThreadTimes(GetCurrentThread(), &c, &e, &mk, &mu)) u.mine = n(mk) + n(mu);
#else
        if (std::FILE* f = std::fopen("/proc/stat", "r")) {
            unsigned long long v[8] = {};
            if (std::fscanf(f, "cpu %llu %llu %llu %llu %llu %llu %llu %llu", v, v + 1, v + 2, v + 3, v + 4, v + 5, v + 6, v + 7) == 8) {
                for (auto x : v) u.all += x;
                u.idle = v[3] + v[4];
            }
            std::fclose(f);
        }
        timespec t{};
        if (!::clock_gettime(CLOCK_THREAD_CPUTIME_ID, &t))
            u.mine = (uint64_t)(((double)t.tv_sec + t.tv_nsec * 1e-9) * (double)::sysconf(_SC_CLK_TCK));
#endif
        return u;
    }
    // Looked at about three times a second. Without this thread's own share.
    bool busy_() {
        if (load) return load() > 0.7;
        if (Clock::now() < look_at_) return busy_now_;
        look_at_ = Clock::now() + std::chrono::milliseconds(300);
        const Usage u = usage_();
        const double all = (double)(u.all - was_.all), used = all - (double)(u.idle - was_.idle) - (double)(u.mine - was_.mine);
        if (was_.all && all > 0) busy_now_ = used / all > 0.7;
        was_ = u;
        return busy_now_;
    }

    std::atomic<int>      state_{kIdle};
    std::atomic<bool>     stop_{false}, cancel_{false}, gone_{false}, in_log_{false};
    Job                   job_;        // the saver's while kIdle, else this thread's to read
    Result                result_;
    std::function<void()> wake_;
    std::thread           th_;
    Clock::time_point     look_at_;
    Usage                 was_;
    bool                  busy_now_ = false;
};
