#pragma once
// bundle_writer.hpp: record_save's save bundle (xi.bundle/1, docs/contracts/bundle.md):
// every run_result with the pack the script attached, plus the config it ran with, so
// tools/xi_repro.py can run the same frames again offline and compare the codes.
//
// Threads: on_event() runs on the instance's delivery thread and only queues (a retained
// pack ref + the event text) and submits get_config_gen at the first frame of a generation.
// One writer thread does everything slow: encoding, hashing, files. No dispatch thread ever
// comes here. When the writer falls `max_frames` behind, the frame is recorded without its
// pack and counted.
//
// The config is asked for in event order, not when the frame gets its turn: by then the
// project may be closed, and a closing instance gets no answers. A frame whose answer never
// came is written with `config_pending`; whoever opens the folder next, with the same history
// and project, asks again and appends a `resolved` record (resolve_).
//
// Nothing goes missing silently. A result has a record, or it is inside an `omitted` range
// (the settings did not want it), or a `lost` marker says that results are gone. A marker
// that cannot be written waits in memory for the next write that works, and the session's
// `end` record, with `complete`, comes last. So whatever kills the writer, the reader sees
// at least a `begin` without its `end`.
//
// Crash safety: every file but records.jsonl is named after the SHA-256 of its content and
// written with a temp name + rename BEFORE the record that names it. So a record never
// names a file that was not completely written, and a torn record line is not valid JSON.
// Retention goes the other way round: records.jsonl is replaced first, then files go. It
// counts and removes only files this writer made.
//
// Frames are saved raw, as fast as before. Compressing them comes after (bundle_compress.hpp):
// a thread of the lowest priority writes the small file next to the raw one and checks it,
// then this writer swaps them. The raw file goes last, so at any moment one of the two is
// whole. Which frames wait is in memory, bounded; opening a folder finds the rest again.
//
// A full disk takes the whole station down, so the writer stops well before: below
// `min_free` bytes free no frame is saved and the instance is degraded.

#include <xi/xi_abi.hpp>
#include <xi/xi_atomic_io.hpp>
#include <xi/xi_clock.hpp>
#include <xi/xi_control.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_pack_contract.hpp>
#include <xi/xi_sha256.hpp>
#include <xi/xi_thread.hpp>
#include <yyjson.h>

#include "bundle_compress.hpp"
#include "xex1_pack_dump.hpp"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <cstdlib>
#include <deque>
#include <filesystem>
#include <fstream>
#include <functional>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <set>
#include <stdexcept>
#include <string>
#include <string_view>
#include <system_error>
#include <thread>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

#ifndef _WIN32
#include <dlfcn.h>
#include <fcntl.h>
#include <unistd.h>
#endif

namespace fs = std::filesystem;

struct BundleOptions {
    std::string dir;              // "" = off
    int         max_frames = 64;  // packs that may wait
    bool        non_live = false;
    int         ok_every = 1;     // 1 = every OK result, 0 = none, N = every Nth of a workflow
    static constexpr uint64_t kAuto = UINT64_MAX;
    uint64_t    max_bytes = kAuto;         // 0 = no limit; kAuto = 50 GB, at most a tenth of the disk
    int64_t     max_age_ms = 0;            // 0 = no limit
    uint64_t    min_free = 5ull << 30;     // no frame is saved with less than this free; 0 = no floor
    int         keep_ok = Keep::kLossless, keep_ng = Keep::kLossless;   // ng = everything that is not ok
};

// The writer and its state. Shared with its thread: one that is stuck in a disk call at
// shutdown keeps it alive after the plugin object is gone.
class BundleCore {
public:
    using Clock = std::chrono::steady_clock;
    static constexpr std::chrono::milliseconds kDrain{2000};   // at stop: for what is queued
    static constexpr std::chrono::milliseconds kStall{2000};   // then for the disk call in progress

    // Test seam: called before each disk step ("open", "append", "put", "prune", and of a
    // compressed frame "swap", "unraw"); true makes it fail.
    static inline std::function<bool(const char* step)> test_fail;
    // Test seam: the free space and size of the disk a folder is on. nullopt = cannot tell.
    static inline std::function<std::optional<fs::space_info>(const fs::path&)> space = [](const fs::path& p) {
        std::error_code ec;
        const auto s = fs::space(p, ec);
        return ec ? std::nullopt : std::optional(s);
    };
    // Retention reads records.jsonl into memory, and results without a frame add to it too:
    // with a size limit on, it has this one of its own.
    static inline uint64_t max_log = 512ull << 20;
    static inline size_t max_waiting = 4096;   // frames known to wait for the compressor; the rest is looked up again
    static inline std::chrono::milliseconds zip_retry{10000};   // after the compressor could not write
    static inline std::chrono::milliseconds tick_every{1000};   // ranges, sync, retention

    void configure(const xi_host_api* host, const xi_pack_v1* pack, const xi_pack_v4* pack4, const BundleOptions& o) {
        ctl_.bind(host);
        health_.bind(host);
        std::lock_guard<std::mutex> g(mu_);
        if (!pack_) { pack_ = pack; pack4_ = pack4; }   // before the first event; never changes
        const bool move = o.dir != opt_.dir;
        const bool rules = o.ok_every != opt_.ok_every || o.non_live != opt_.non_live ||
                           o.keep_ok != opt_.keep_ok || o.keep_ng != opt_.keep_ng;
        opt_ = o;
        // New rules start a new session, whose `begin` says them. Results omitted so far
        // belong to the old one.
        if (move || (rules && !o.dir.empty())) {
            for (auto& [k, r] : omit_pending_) queue_.push_back(omit_item_(k, r, 0));
            omit_pending_.clear();
            Item open{Item::Open, o.dir};
            open.rules = std::make_shared<const BundleOptions>(o);
            queue_.push_back(std::move(open));
        }
        cv_.notify_all();
    }

    // {"active":..,"dir":..,"records":..,"frames":..,"skipped":N,"skipped_by":{reason:n},
    //  "filtered":..,"lost":..,"config_pending":..,"pruned":..,"bytes":..,"queued":..,"max_bytes":..,"free_bytes":..,
    //  "low_disk":..,"error":..,"compressed":..,"compress_saved_bytes":..,"compress_waiting":..,
    //  "compress_paused":..,"compress_error":..}
    std::string status_json() {
        std::lock_guard<std::mutex> g(mu_);
        const auto num = [](uint64_t n) { return std::to_string(n); };
        std::string o = "{\"active\":";
        o += open_ ? "true" : "false";   // off is when the last record is written, not when it was asked for
        o += ",\"dir\":" + xi::json_escape(opt_.dir) + ",\"records\":" + num(records_) + ",\"frames\":" + num(frames_);
        uint64_t total = 0;
        std::string by;
        for (auto& [why, n] : skipped_) {
            total += n;
            by += (by.empty() ? "" : ",") + xi::json_escape(why) + ":" + num(n);
        }
        o += ",\"skipped\":" + num(total) + ",\"skipped_by\":{" + by + "},\"filtered\":" + num(filtered_) +
             ",\"lost\":" + num(lost_total_) + ",\"config_pending\":" + num(pending_) + ",\"pruned\":" + num(pruned_) + ",\"bytes\":" + num(total_()) +
             ",\"queued\":" + num(queue_.size()) + ",\"max_bytes\":" + num(cap_) + ",\"free_bytes\":" + num(free_) +
             ",\"low_disk\":" + (low_disk_ ? "true" : "false") + ",\"error\":" + xi::json_escape(error_) +
             ",\"compressed\":" + num(zipped_) + ",\"compress_saved_bytes\":" + num(zip_saved_) + ",\"compress_waiting\":" + num(zip_waiting_) +
             ",\"compress_paused\":" + (zip_.paused ? "true" : "false") + ",\"compress_error\":" + xi::json_escape(zip_error_) + "}";
        return o;
    }

    void request_stop() {
        {
            std::lock_guard<std::mutex> g(mu_);
            stop_at_ = Clock::now() + kDrain;
            stopping_ = true;
        }
        zip_.request_stop();
        cv_.notify_all();
    }
    // False: the writer is still inside a disk call after the bound.
    bool wait_stopped() {
        std::unique_lock<std::mutex> g(mu_);
        return done_cv_.wait_until(g, stop_at_ + kStall, [&] { return done_; });
    }

    // Delivery thread: must stay short.
    void on_event(std::string_view json, xi_pack_handle pack) {
        const std::string text(json);
        Doc d(text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        const std::string kind = str_(d.root, "kind"), boot = str_(d.root, "boot_id");
        std::lock_guard<std::mutex> g(mu_);
        if (stopping_) return;
        if (json.rfind("{\"seq\":", 0) != 0) {   // a notice: the subscription fell behind, or ends behind
            Item i{Item::Marker};
            i.boot = boot;
            i.final = yyjson_is_true(yyjson_obj_get(data, "closing"));   // else it resumes by itself
            i.text = "{\"type\":\"lost\",\"reason\":" + xi::json_escape(kind) + ",\"boot_id\":" + xi::json_escape(boot) +
                     ",\"from_seq\":" + num_(data, "resume_from") + ",\"events\":" + num_(data, "lag") +
                     ",\"closing\":" + (i.final ? "true}" : "false}");
            if (i.final) ++lost_total_;
            push_(std::move(i));
            return;
        }
        const uint64_t seq = yyjson_get_uint(yyjson_obj_get(d.root, "seq"));
        if (kind != "run_result") {   // few and small, and the reader needs every one: no limit
            // What was answered may no longer be the whole picture (an instance that no
            // generation covers yet), so the next frame asks again.
            if (kind == "config") asks_.clear();
            push_({kind == "config" ? Item::Config : Item::Uses, text, boot, seq});
            return;
        }
        const bool full = queue_.size() >= kMaxItems;
        if (full) overloaded_();
        yyjson_val* prov = yyjson_obj_get(data, "prov");
        const std::string wf = str_(prov, "workflow"), origin = str_(data, "$origin");
        const bool foreign = !origin.empty() && origin != xi::pack_contract::kOriginLive && !opt_.non_live;
        bool filtered = false;
        if (!foreign && opt_.ok_every != 1 && str_(data, "class") == "ok")
            filtered = opt_.ok_every <= 0 || ok_seen_[wf]++ % (uint64_t)opt_.ok_every != 0;
        if (filtered) ++filtered_;
        if (foreign || filtered) {
            omit_({boot, wf, filtered ? "filtered" : "non_live"}, yyjson_get_uint(yyjson_obj_get(prov, "wf_seq")), full, seq);
            return;
        }
        if (low_disk_) {   // one range on disk, not a record each
            ++skipped_[kLowDisk];
            omit_({boot, wf, kLowDisk}, yyjson_get_uint(yyjson_obj_get(prov, "wf_seq")), full, seq);
            return;
        }
        if (full) { lose_("overload", boot, seq); return; }
        Item i{Item::Result, text, boot, seq};
        i.keep = str_(data, "class") == "ok" ? opt_.keep_ok : opt_.keep_ng;
        if (pack != XI_PACK_NULL) {
            if (packs_queued_ >= opt_.max_frames) { i.skip = "overload"; overloaded_(); }
            else {
                pack_->retain(pack);
                i.pack = pack;
                ++packs_queued_;
                zip_.saving = true;
                yyjson_val* gen = yyjson_obj_get(prov, "wf_gen");
                if (!wf.empty() && yyjson_is_uint(gen) && str_(data, "class") != "dropped") {
                    auto& a = asks_[{wf, yyjson_get_uint(gen)}];
                    if (!a) a = ask_config_(wf, yyjson_get_uint(gen), true);
                    i.ask = a;
                }
            }
        }
        push_(std::move(i));
    }

    void fail(const std::string& what) {
        std::lock_guard<std::mutex> g(mu_);
        if (std::exchange(error_, what) != what) report_();
    }

    // The writer thread.
    void run() {
        for (bool more = true; more;) {
            try { more = step_(); }
            catch (const std::exception& e) { fail(e.what()); }
        }
        if (last_ != XI_PACK_NULL) pack_->release(last_);
        zip_.join();
        std::lock_guard<std::mutex> g(mu_);
        done_ = true;
        done_cv_.notify_all();
    }

private:
    // Questions to the host about one config, and the answers. Under mu_ while left > 0.
    struct Ask {
        int left = 0;
        xi::ControlReply config, workflows, plugins;
    };
    using AskRef = std::shared_ptr<Ask>;

    struct Item {
        enum Kind { Open, Config, Uses, Marker, Result } kind;
        std::string    text;                  // Open: the folder; Marker: the record; else the event envelope
        std::string    boot;
        uint64_t       seq = 0;
        xi_pack_handle pack = XI_PACK_NULL;   // our ref
        std::string    skip;                  // why the pack is not here
        bool           final = false;         // Marker: nothing resumes after this loss
        AskRef         ask = {};              // Result: the config it ran with
        int            keep = Keep::kLossless;   // Result: how to keep its frame, as set when it came
        std::shared_ptr<const BundleOptions> rules = {};   // Open: the settings of the session
    };
    static constexpr const char* kLowDisk = "low_disk";
    static constexpr const char* kPending = "config_pending";
    static constexpr size_t kMaxItems = 20000;   // waiting, with or without a pack

    using RunKey = std::tuple<std::string, std::string, uint64_t>;   // boot, workflow, wf_gen

    // ---- under mu_ ------------------------------------------------------------------
    struct Range { uint64_t from = 0, to = 0; };
    using OmitKey = std::tuple<std::string, std::string, std::string>;   // boot, workflow, reason
    struct Lost { std::string boot; uint64_t events = 0, from = 0, to = 0; };

    // Any thread, never waits. Answers come on the delivery thread; after the instance began
    // to close none does.
    void put_question_(const AskRef& a, const std::string& cmd, xi::ControlReply Ask::*to) {
        ++a->left;
        const int rc = ctl_.submit(cmd, [this, a, to](const xi::ControlReply& r) {
            std::lock_guard<std::mutex> g(mu_);
            (*a).*to = r;
            if (!--a->left) cv_.notify_all();
        });
        if (rc) { ((*a).*to).rc = rc; --a->left; }
    }
    // `live`: of a run just now. Else the uses of today's workflows say nothing about it.
    AskRef ask_config_(const std::string& wf, uint64_t gen, bool live) {
        auto a = std::make_shared<Ask>();
        put_question_(a, xi::ControlClient::command("get_config_gen", "{\"workflow\":" + xi::json_escape(wf) + ",\"gen\":" +
                                                    std::to_string(gen) + "}"), &Ask::config);
        if (live) put_question_(a, xi::ControlClient::command("list_workflows"), &Ask::workflows);
        else a->workflows.rc = 0;
        put_question_(a, xi::ControlClient::command("list_plugins"), &Ask::plugins);
        return a;
    }

    void push_(Item i) {
        queue_.push_back(std::move(i));
        cv_.notify_one();
    }
    static std::string omit_line_(const OmitKey& k, const Range& r) {
        return "{\"type\":\"omitted\",\"reason\":" + xi::json_escape(std::get<2>(k)) + ",\"boot_id\":" +
               xi::json_escape(std::get<0>(k)) + ",\"workflow\":" + xi::json_escape(std::get<1>(k)) +
               ",\"from\":" + std::to_string(r.from) + ",\"to\":" + std::to_string(r.to) + "}";
    }
    // `low_disk` is the one reason the settings did not ask for: the session is not complete.
    static Item omit_item_(const OmitKey& k, const Range& r, uint64_t seq) {
        Item i{Item::Marker, omit_line_(k, r), std::get<0>(k), seq};
        i.final = std::get<2>(k) == kLowDisk;
        return i;
    }
    // Consecutive ones become one range; the writer takes the open ranges once a second.
    void omit_(const OmitKey& k, uint64_t wf_seq, bool full, uint64_t seq) {
        auto [it, fresh] = omit_pending_.try_emplace(k, Range{wf_seq, wf_seq});
        if (fresh) return;
        if (wf_seq == it->second.to + 1) { it->second.to = wf_seq; return; }
        if (full) { lose_("overload", std::get<0>(k), seq); return; }
        push_(omit_item_(k, it->second, seq));
        it->second = {wf_seq, wf_seq};
    }
    void lose_(const char* why, const std::string& boot, uint64_t seq) {
        ++lost_total_;
        auto& l = lost_pending_[why];
        if (!l.events++) { l.boot = boot; l.from = seq; }
        l.from = std::min(l.from, seq);
        l.to = std::max(l.to, seq);
    }
    void overloaded_() {
        overload_at_ = Clock::now();
        if (!std::exchange(overload_, true)) report_();
    }
    // Health row of the instance: frames that were not saved must be seen.
    void report_() {
        if (low_disk_) health_.report(XI_HEALTH_DEGRADED, "bundle_low_disk",
                                      "the disk is almost full: no frame is saved (bundle_status counts them)");
        else if (!error_.empty()) health_.report(XI_HEALTH_DEGRADED, "bundle_write_failed", error_.c_str());
        else if (overload_) health_.report(XI_HEALTH_DEGRADED, "bundle_overload",
                                           "the saver cannot keep up: frames are skipped (bundle_status counts them)");
        else health_.report(XI_HEALTH_OK);
    }

    // ---- writer thread --------------------------------------------------------------
    static bool failing_(const char* step) { return test_fail && test_fail(step); }

    struct PackRef {   // releases an item's pack, also when its step throws
        BundleCore& c;
        xi_pack_handle h;
        PackRef(BundleCore& core, xi_pack_handle pack) : c(core), h(pack) {}
        PackRef(const PackRef&) = delete;
        ~PackRef() {
            if (h == XI_PACK_NULL) return;
            std::lock_guard<std::mutex> g(c.mu_);
            c.pack_->release(h);
            c.zip_.saving = --c.packs_queued_ > 0;
        }
    };

    bool step_() {
        Item i{Item::Marker};
        bool have = false;
        {
            std::unique_lock<std::mutex> g(mu_);
            cv_.wait_for(g, std::chrono::milliseconds(trash_.empty() || Clock::now() < trash_at_ ? 1000 : 0), [&] { return stopping_ || !queue_.empty() || zip_.done(); });
            // Healthy again only after a while without a skip, so a watcher sees it.
            if (overload_ && Clock::now() - overload_at_ > std::chrono::seconds(3)) {
                overload_ = false;
                report_();
            }
            if (stopping_ && Clock::now() > stop_at_) {   // out of time: say what is cut
                for (auto& q : queue_) {
                    if (q.kind != Item::Open && q.kind != Item::Uses) lose_("shutdown", q.boot, q.seq);
                    if (q.pack != XI_PACK_NULL) { pack_->release(q.pack); --packs_queued_; }
                }
                queue_.clear();
            }
            if (!queue_.empty()) {
                i = std::move(queue_.front());
                queue_.pop_front();
                have = true;
            } else if (stopping_) {
                g.unlock();
                end_("shutdown");
                return false;
            }
        }
        std::optional<PackRef> ref;
        ref.emplace(*this, i.pack);
        if (have && i.kind == Item::Open) {
            end_("closed");
            drop_waiting_();
            want_ = i.text;
            rules_ = *i.rules;
            if (!want_.empty()) open_dir_();
            else { std::lock_guard<std::mutex> g(mu_); lost_pending_.clear(); }
        } else if (have && !want_.empty()) {   // off: what still arrives from before belongs to no bundle
            try { write_(i); }
            catch (const std::exception&) {
                session_lost_ = true;
                std::lock_guard<std::mutex> g(mu_);
                if (i.kind != Item::Uses) lose_("write_failed", i.boot, i.seq);
                throw;
            }
        }
        if (Clock::now() >= tick_) {
            tick_ = Clock::now() + tick_every;
            if (!want_.empty() && ready_()) {
                check_space_();
                flush_pending_();
                resolve_();
                sync_();
                prune_if_due_();
            }
        }
        ref.reset();
        if (!zip_.saving) compress_step_();
        zip_waiting_ = order_.size() + missed_ + looked_for_ + (zip_.idle() ? scan_due_ : 1);
        for (int n = have ? 2 : 32; n > 0 && !trash_.empty() && Clock::now() >= trash_at_; --n) {
            const auto it = trash_.upper_bound(stuck_);
            if (it == trash_.end()) {   // the rest is open elsewhere: look again later
                stuck_.clear();
                trash_at_ = Clock::now() + std::chrono::seconds(1);
                break;
            }
            std::error_code ec;
            fs::remove_all(*it, ec);
            if (ec) stuck_ = *it;       // it stays on the list and does not hold up the others
            else trash_.erase(it);
        }
        return true;
    }
    void write_(Item& i) {
        if (!ready_()) throw std::runtime_error("records.jsonl is not open");
        flush_lost_();
        switch (i.kind) {
            case Item::Config: config_event_(i.text); break;
            case Item::Uses:   uses_event_(i.text); break;
            case Item::Marker: session_lost_ = session_lost_ || i.final; append_(i.text); break;
            case Item::Result: result_(i); break;
            case Item::Open:   break;
        }
    }

    // ---- the session: begin ... end ---------------------------------------------------
    // An open that failed is tried again once a second, also one that got as far as `begin`:
    // without that record nobody knows how the frames after it are kept, so none is saved.
    bool ready_() {
        if (begun_) return true;
        if (Clock::now() < retry_) return false;
        if (log_.is_open() || torn_) begin_();
        else open_dir_();
        return true;
    }
    void open_dir_() {
        retry_ = Clock::now() + std::chrono::seconds(1);
        configs_.clear();
        uses_.clear();
        trash_.clear();
        forget_last_();
        root_ = u8path_(want_);
        std::error_code ec;
        if (failing_("open")) throw std::runtime_error("cannot create " + want_);
        for (auto* d : {"frames", "configs", "defs", "scripts"}) {
            fs::create_directories(root_ / d, ec);
            if (ec) throw std::runtime_error("cannot create " + want_ + ": " + ec.message());
        }
        const auto head = root_ / "bundle.json";
        if (auto have = read_(head)) {
            if (have->find("\"xi.bundle/1\"") == std::string::npos)
                throw std::runtime_error(want_ + " is not an xi.bundle/1 folder");
        } else if (fs::exists(root_ / "records.jsonl", ec))   // ours always comes after bundle.json
            throw std::runtime_error(want_ + " has a records.jsonl that is not a bundle's");
        else if (!xi::atomic_write(head, std::string("{\"schema\":\"xi.bundle/1\"}\n")))
            throw std::runtime_error("cannot write in " + want_);
        // A crash can leave half a line: end it, so the next record starts its own.
        log_path_ = root_ / "records.jsonl";
        char last = '\n';
        if (std::ifstream in(log_path_, std::ios::binary | std::ios::ate); in && in.tellg() > 0) {
            in.seekg(-1, std::ios::end);
            in.get(last);
        }
        log_.open(log_path_, std::ios::binary | std::ios::app);
        if (last != '\n') log_ << '\n' << std::flush;
        good_ = fs::file_size(log_path_, ec);
        if (!log_ || ec) {
            log_.close();
            log_.clear();
            throw std::runtime_error("cannot open records.jsonl in " + want_);
        }
        bytes_ = disk_bytes_();
        find_unresolved_();
        zip_at_ = {};
        scan_due_ = true;
        next_age_check_ = Clock::now();
        prune_again_ = 0;
        check_space_();
        session_lost_ = false;
        begin_();
    }
    void begin_() {
        retry_ = Clock::now() + std::chrono::seconds(1);
        const BundleOptions& o = rules_;
        append_("{\"type\":\"begin\",\"ts_ms\":" + std::to_string(xi::wall_ms()) + ",\"ok_every\":" +
                std::to_string(o.ok_every) + ",\"non_live\":" + (o.non_live ? "true" : "false") + ",\"compress\":{\"ok\":\"" +
                Keep::text(o.keep_ok) + "\",\"ng\":\"" + Keep::text(o.keep_ng) + "\"}}");
        begun_ = true;
        std::lock_guard<std::mutex> g(mu_);
        open_ = true;
        error_.clear();
        report_();
    }
    void end_(const char* why) {
        if (std::exchange(begun_, false)) {
            try {
                flush_pending_();
                resolve_();   // an answer since the last tick
                append_("{\"type\":\"end\",\"ts_ms\":" + std::to_string(xi::wall_ms()) + ",\"reason\":\"" + why +
                        "\",\"complete\":" + (session_lost_ ? "false}" : "true}"));
                sync_();
            } catch (const std::exception& e) { fail(e.what()); }   // no `end`: the reader sees that
        }
        if (log_.is_open()) log_.close();
        log_.clear();
        torn_ = false;
        std::lock_guard<std::mutex> g(mu_);
        open_ = false;
        if (std::exchange(low_disk_, false)) report_();
    }
    // The size limit and the floor, from the disk as it is now.
    void check_space_() {
        auto s = space(root_);
        if (s && !s->capacity) s.reset();   // some network drives
        std::lock_guard<std::mutex> g(mu_);
        free_ = s ? s->available : 0;
        uint64_t cap = opt_.max_bytes;
        if (cap == BundleOptions::kAuto) cap = std::min<uint64_t>(50ull << 30, s ? s->capacity / 10 : UINT64_MAX);
        if (std::exchange(cap_, cap) != cap) prune_again_ = 0;
        // Back on only a step above the floor, so that it does not flap.
        const bool low = s && free_ < opt_.min_free + (low_disk_ ? opt_.min_free / 10 : 0);
        if (std::exchange(low_disk_, low) != low) report_();
    }
    void flush_pending_() {
        flush_lost_();
        std::map<OmitKey, Range> omit;
        { std::lock_guard<std::mutex> g(mu_); omit.swap(omit_pending_); }
        for (auto& [k, r] : omit) {
            session_lost_ = session_lost_ || std::get<2>(k) == kLowDisk;
            append_(omit_line_(k, r));   // one that fails leaves a gap the reader reports
        }
    }
    void flush_lost_() {
        for (;;) {
            std::string why;
            Lost l;
            {
                std::lock_guard<std::mutex> g(mu_);
                if (lost_pending_.empty()) return;
                why = lost_pending_.begin()->first;
                l = lost_pending_.begin()->second;
            }
            session_lost_ = true;
            append_("{\"type\":\"lost\",\"reason\":" + xi::json_escape(why) + ",\"boot_id\":" + xi::json_escape(l.boot) +
                    ",\"from_seq\":" + std::to_string(l.from) + ",\"to_seq\":" + std::to_string(l.to) +
                    ",\"events\":" + std::to_string(l.events) + "}");
            std::lock_guard<std::mutex> g(mu_);
            auto it = lost_pending_.find(why);
            if (it->second.events == l.events) lost_pending_.erase(it);
            else it->second.events -= l.events;   // more came meanwhile
        }
    }

    // A record is on disk whole or not at all: what a failed append left behind is cut off
    // before the next one.
    void append_(const std::string& line) {
        if (torn_) {
            std::error_code ec;
            fs::resize_file(log_path_, good_, ec);
            if (ec) throw std::runtime_error("cannot repair records.jsonl: " + ec.message());
            log_.open(log_path_, std::ios::binary | std::ios::app);
            if (!log_) { log_.clear(); throw std::runtime_error("cannot open records.jsonl"); }
            torn_ = false;
        }
        if (failing_("append")) {
            log_ << line.substr(0, line.size() / 2) << std::flush;
            log_.setstate(std::ios::badbit);
        } else log_ << line << '\n' << std::flush;
        if (!log_) {
            log_.close();
            log_.clear();
            torn_ = true;
            throw std::runtime_error("cannot append to records.jsonl (disk full?)");
        }
        good_ += line.size() + 1;
        bytes_ += line.size() + 1;
        dirty_ = true;
    }
    // Once a second and at the end: a power loss takes at most that much, and the session
    // then has no `end`.
    void sync_() {
        if (!std::exchange(dirty_, false)) return;
#ifdef _WIN32
        const HANDLE h = CreateFileW(log_path_.c_str(), GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
                                     nullptr, OPEN_EXISTING, 0, nullptr);
        if (h == INVALID_HANDLE_VALUE) return;
        FlushFileBuffers(h);
        CloseHandle(h);
#else
        if (int f = ::open(log_path_.c_str(), O_RDONLY); f >= 0) { ::fsync(f); ::close(f); }
#endif
    }

    // ---- records ----------------------------------------------------------------------
    // A config change. `began_seq` and `wf_gens` tell the reader which runs it overlapped.
    void config_event_(const std::string& text) {
        Doc d(text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        std::string line = "{\"type\":\"config\"," + ids_(d.root) + ",\"target\":" + xi::json_escape(str_(data, "target")) +
                           ",\"op\":" + xi::json_escape(str_(data, "op")) + ",\"def_gen\":" + num_(data, "def_gen");
        for (const char* k : {"ok", "began_seq", "wf_gens"})
            if (yyjson_val* v = yyjson_obj_get(data, k)) line += std::string(",\"") + k + "\":" + json_(v);
        append_(line + "}");
    }
    // Which instances a workflow has used: what a reproduction has to create.
    void put_uses_(yyjson_val* w, const char* name, const std::string& boot, uint64_t script_gen) {
        const std::string wf = str_(w, name);
        yyjson_val* complete = yyjson_obj_get(w, "used_complete");
        const std::string line = "{\"type\":\"uses\",\"boot_id\":" + xi::json_escape(boot) + ",\"script_generation\":" +
                                 std::to_string(script_gen) + ",\"workflow\":" + xi::json_escape(wf) + ",\"used\":" +
                                 json_(yyjson_obj_get(w, "used")) +
                                 (complete && !yyjson_is_true(complete) ? ",\"complete\":false}" : "}");
        if (auto it = uses_.find(wf); it != uses_.end() && it->second == line) return;
        append_(line);
        uses_[wf] = line;
    }
    void uses_event_(const std::string& text) {
        Doc d(text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        if (yyjson_arr_size(yyjson_obj_get(data, "used")))
            put_uses_(data, "workflow", str_(d.root, "boot_id"), yyjson_get_uint(yyjson_obj_get(data, "script_generation")));
    }

    void result_(Item& i) {
        Doc d(i.text);
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        std::string frame, config, why = i.skip;
        if (str_(data, "class") == "dropped") why = "dropped";   // it never ran
        else if (why.empty() && i.pack == XI_PACK_NULL)
            why = yyjson_is_true(yyjson_obj_get(yyjson_obj_get(d.root, "pack"), "expired")) ? "pack_expired" : "no_pack";
        else if (why.empty()) {   // it was waiting when the disk fell below the floor
            std::lock_guard<std::mutex> g(mu_);
            if (low_disk_) why = kLowDisk;
        }
        std::string note;
        if (why.empty()) {
            try { frame = frame_(i.pack, i.keep); }
            catch (const std::exception& e) { why = "write_failed"; note = e.what(); }
        }
        if (why.empty()) {
            try {
                if (!i.ask) throw NoConfig("the result has no wf_gen (config history off?)");
                try {
                    if (auto c = config_(i.ask, i.boot, std::chrono::seconds(5))) config = *c;
                } catch (const NoConfig&) { throw; }
                catch (const std::exception& e) { note = e.what(); }   // the host has it, this disk did not take it
                if (config.empty()) {
                    why = kPending;
                    yyjson_val* prov = yyjson_obj_get(data, "prov");
                    auto& u = unresolved_[{i.boot, str_(prov, "workflow"), yyjson_get_uint(yyjson_obj_get(prov, "wf_gen"))}];
                    if (!u.ask) u.ask = i.ask;
                    ++u.frames;
                    ++u.ours;
                }
            } catch (const std::exception& e) { why = "no_config"; note = e.what(); }
        }
        std::string line = "{\"type\":\"frame\"," + ids_(d.root);
        if (!frame.empty())  line += ",\"frame\":\"" + frame + "\"";
        if (!config.empty()) line += ",\"config\":\"" + config + "\"";
        if (!why.empty())    line += ",\"skip\":" + xi::json_escape(why);
        if (!note.empty())   line += ",\"note\":" + xi::json_escape(note);
        append_(line + ",\"result\":" + json_(data) + "}");
        std::lock_guard<std::mutex> g(mu_);
        ++records_;
        if (why.empty()) ++frames_; else ++skipped_[why];
        const std::string error = note.empty() ? (why.empty() ? std::string() : error_) : why + ": " + note;
        if (std::exchange(error_, error) != error) report_();
    }

    // The attached pack as one canonical XEX1-v3 file. Workflows that share a source
    // attach the same pack: encoded once, stored once.
    std::string frame_(xi_pack_handle h, int keep) {
        if (h == last_ && have_frame_(last_hash_, keep)) return last_hash_;
        const xi::PackIn in(pack_, h, pack4_);
        namespace pc = xi::pack_contract;
        const std::string channel(in.str(pc::kChannel).value_or(""));
        const auto bytes = xi::xex1::encode_pack_v3(in, channel, (uint64_t)in.i64_or(pc::kSeq, 0),
                                                    in.has(pc::kChannel), in.has(pc::kSeq));
        const auto hash = xi::sha256::sha256_bytes(bytes.data(), bytes.size());
        if (!have_frame_(hash, keep, bytes.size())) {
            put_("frames", ".xex1", {reinterpret_cast<const char*>(bytes.data()), bytes.size()}, hash);
            // It was there as JPEG, and this result wants it exact.
            const auto jpeg = root_ / "frames" / (hash + ".xex1j");
            std::error_code ec;
            if (const auto n = fs::file_size(jpeg, ec); !ec && fs::remove(jpeg, ec)) bytes_ -= n;
            // Retention had removed it: what the compressor makes of the old file must not
            // replace this one.
            if (hash == active_) { stale_ = true; zip_.cancel(); }
            compress_later_(hash, keep);
        }
        forget_last_();
        pack_->retain(h);   // keeps the handle from meaning another pack while we compare with it
        last_ = h;
        last_hash_ = hash;
        return hash;
    }
    void forget_last_() {
        if (last_ != XI_PACK_NULL) pack_->release(last_);
        last_ = XI_PACK_NULL;
    }

    // ---- compressed frames --------------------------------------------------------------
    // One rule for every frame that waits, is worked on, or may come out of a running scan:
    // rule_ has the most careful setting of all results that name it. Each result puts its
    // own in (have_frame_), whatever state the frame is in, and the rule is looked at again
    // right before the raw file goes (compressed_). All of that is this thread, so nothing
    // comes in between. A frame that is not in rule_ is not going to change; the scan reads
    // the rule of those it finds from the records.

    // Is the frame there, as good as `keep` asks for?
    bool have_frame_(const std::string& hash, int keep, uint64_t size = 0) {
        const auto path = root_ / "frames" / hash;
        const auto with = [&](const char* ext) { auto p = path; p += ext; return p; };
        if (auto r = rule_.find(hash); r != rule_.end()) r->second.keep = Keep::careful(r->second.keep, keep);
        else if (scanning_) rule_.emplace(hash, Rule{keep, false});   // the scan does not see this result
        const bool was_trash = trash_.erase(with(".xex1")) != 0;
        for (auto* ext : {".xex1z", ".xex1j"}) trash_.erase(with(ext));
        std::error_code ec;
        if (const auto n = fs::file_size(with(".xex1"), ec); !ec && (!size || n == size)) {
            if (was_trash) compress_later_(hash, keep);
            return true;
        }
        return fs::exists(with(".xex1z"), ec) || (keep > Keep::kLossless && jpeg_quality_(with(".xex1j")) >= keep);
    }
    // Of a .xex1j file, from its header. 0 = there is none.
    static int jpeg_quality_(const fs::path& p) {
        char head[6] = {};
        std::ifstream in(p, std::ios::binary);
        return in.read(head, sizeof head) && head[4] == 2 ? (uint8_t)head[5] : 0;
    }
    // The folder changes, or its settings: what waits is found again by the scan.
    void drop_waiting_() {
        rule_.clear();
        order_.clear();
        leave_.clear();
        fails_.clear();
        missed_ = looked_for_ = 0;
        scan_due_ = false;
        if (!zip_.idle()) { stale_ = true; zip_.cancel(); }
    }
    // A raw file is there for a result that wants it `keep`.
    void compress_later_(const std::string& hash, int keep) {
        auto r = rule_.find(hash);
        if (r != rule_.end()) r->second.keep = Keep::careful(r->second.keep, keep);
        if ((r != rule_.end() && r->second.queued) || keep == Keep::kOff || leave_.count(hash)) return;
        if (order_.size() >= max_waiting) { ++missed_; return; }
        if (r == rule_.end()) r = rule_.emplace(hash, Rule{keep, false}).first;
        r->second.queued = true;
        order_.push_back(hash);
    }
    // Take what the compressor finished and give it the next one. Never waits for it.
    void compress_step_() {
        if (zip_.done()) compressed_();
        next_compress_();
    }
    void next_compress_() {
        if (want_.empty() || !zip_.idle() || Clock::now() < zip_at_ || !begun_) return;
        const auto start = [this](FrameCompressor::Job j) { zip_.start(std::move(j), [this] { cv_.notify_all(); }); };
        if (order_.empty() && missed_) scan_due_ = true;
        if (std::exchange(scan_due_, false)) {
            scanning_ = true;
            looked_for_ += std::exchange(missed_, 0);   // it finds those, not what is missed from here on
            start({FrameCompressor::Job::Scan, root_, {}, 0, good_, max_waiting, leave_});
            return;
        }
        while (!order_.empty()) {
            const std::string hash = order_.front();
            auto& rule = rule_.at(hash);
            std::error_code ec;
            const auto raw = root_ / "frames" / (hash + ".xex1");
            const uint64_t size = (uint64_t)fs::file_size(raw, ec);
            const bool wanted = !ec && rule.keep != Keep::kOff && !trash_.count(raw);
            if (wanted) {
                // It frees space in the end, so also below the floor; but it needs room first.
                uint64_t room;
                { std::lock_guard<std::mutex> g(mu_); room = free_; }
                if (room && room < size + (64ull << 20)) { zip_at_ = Clock::now() + std::chrono::seconds(5); return; }
            }
            order_.pop_front();
            if (!wanted) { rule_.erase(hash); continue; }
            rule.queued = false;
            active_ = hash;
            start({FrameCompressor::Job::Frame, root_, active_, rule.keep});
            return;
        }
    }
    void compressed_() {
        const auto job = zip_.job();
        const auto r = zip_.take();
        const bool scan = std::exchange(scanning_, false);
        const auto hash = std::exchange(active_, {});
        struct Temp {   // however this ends, the .tmp file is gone and not counted any more
            fs::path p;
            FrameCompressor& z;
            ~Temp() {
                std::error_code ec;
                if (!p.empty()) fs::remove(p, ec);
                z.temp_bytes = 0;
            }
        } temp{job.kind == job.Frame ? FrameCompressor::temp(job.root, job.hash, job.keep) : fs::path(), zip_};
        // Not queued = of this job, or noted for this scan: no longer needed when it is over.
        struct Done {
            BundleCore& c;
            ~Done() { std::erase_if(c.rule_, [](auto& e) { return !e.second.queued; }); }
        } done{*this};
        if (std::exchange(stale_, false)) return;
        if (scan) {
            if (!r.error.empty()) { scan_due_ = true; zip_at_ = Clock::now() + std::chrono::seconds(2); return; }
            missed_ += r.more;
            looked_for_ = 0;
            for (auto& [h, keep] : r.found) compress_later_(h, keep);
            return;
        }
        const auto failed = [&](const std::string& why) {
            zip_failed_(why);
            if (r.damaged || ++fails_[hash] >= 3) leave_.insert(hash);   // until the folder is opened again
            else {
                compress_later_(hash, job.keep);
                zip_at_ = Clock::now() + zip_retry;
            }
        };
        if (!r.error.empty()) return failed(r.error);
        if (!r.made) { leave_.insert(hash); return; }   // not smaller
        std::error_code ec;
        const auto raw = root_ / "frames" / (hash + ".xex1");
        const auto size = fs::file_size(raw, ec);
        if (ec || trash_.count(raw)) return;             // retention was faster
        // The rule now, not when the job began: another result may want it better, or raw.
        if (const int keep = rule_.at(hash).keep; keep != job.keep) { compress_later_(hash, keep); return; }
        const auto path = root_ / "frames" / (hash + Keep::ext(r.quality));
        const auto old = fs::file_size(path, ec);   // a crash came between the rename and the removal
        const uint64_t replaced = ec ? 0 : old;
        if (failing_("swap")) ec = std::make_error_code(std::errc::io_error);
        else fs::rename(temp.p, path, ec);
        if (ec) return failed("cannot rename " + path.filename().string() + ".tmp");
        bytes_ += r.size - replaced;
        zip_.temp_bytes = 0;
        if (r.quality)
            append_("{\"type\":\"lossy\",\"frame\":\"" + hash + "\",\"codec\":\"jpeg\",\"quality\":" + std::to_string(r.quality) + "}");
        if (failing_("unraw") || !fs::remove(raw, ec)) return failed("cannot remove " + raw.filename().string());   // open elsewhere
        bytes_ -= size;
        if (!r.quality)   // a crash had left a JPEG beside the raw file
            if (auto j = root_ / "frames" / (hash + ".xex1j"); true)
                if (const auto n = fs::file_size(j, ec); !ec && fs::remove(j, ec)) bytes_ -= n;
        ++zipped_;
        zip_saved_ += size - r.size;
        if (fails_.erase(hash)) zip_failed_({});
    }
    void zip_failed_(const std::string& e) {
        std::lock_guard<std::mutex> g(mu_);
        zip_error_ = e;
    }
    uint64_t total_() const { return bytes_ + zip_.temp_bytes; }

    // Content-addressed put. Returns the hash. A file gets its name only when it is
    // complete, so one of the right size is the content; it is not read again.
    std::string put_(const char* dir, const char* ext, std::string_view bytes, std::string hash = {}) {
        if (hash.empty()) hash = xi::sha256::sha256_bytes(bytes.data(), bytes.size());
        const auto path = root_ / dir / (hash + ext);
        trash_.erase(path);
        std::error_code ec;
        if (fs::file_size(path, ec) == bytes.size() && !ec) return hash;
        if (failing_("put") || !xi::atomic_write(path, bytes))
            throw std::runtime_error(std::string("cannot write ") + dir + "/" + hash + ext);
        bytes_ += bytes.size();
        return hash;
    }

    // The config snapshot of a run: asked for AFTER the run and at the first frame of each
    // generation, so it is far younger than anything retention removes. The generation covers
    // the defs, the params, the script and the plugin builds. nullopt: no answer so far.
    // Throws NoConfig when there is none to get.
    struct NoConfig : std::runtime_error { using std::runtime_error::runtime_error; };
    std::optional<std::string> config_(const AskRef& a, const std::string& boot, std::chrono::milliseconds wait) {
        if (auto it = configs_.find(a); it != configs_.end()) return it->second;
        {
            std::unique_lock<std::mutex> g(mu_);
            cv_.wait_for(g, wait, [&] { return !a->left || stopping_; });
            if (a->left || a->config.rc < 0 || a->workflows.rc < 0 || a->plugins.rc < 0) return std::nullopt;
        }
        Doc d(a->config.rsp);
        if (!a->config.ok()) throw NoConfig(str_(d.root, "error"));
        yyjson_val* data = yyjson_obj_get(d.root, "data");
        yyjson_val* script = yyjson_obj_get(data, "script");

        std::map<std::string, std::string> plugins;   // name -> SHA-256 of the DLL that ran
        std::string targets;
        size_t i, n;
        yyjson_val* t;
        yyjson_arr_foreach(yyjson_obj_get(data, "targets"), i, n, t) {
            size_t len = 0;
            char* raw = yyjson_val_write(yyjson_obj_get(t, "def"), YYJSON_WRITE_ALLOW_INVALID_UNICODE, &len);
            if (!raw) throw std::runtime_error("get_config_gen: a def is missing");
            const std::string def(raw, len);
            std::free(raw);
            const auto plugin = str_(t, "plugin");
            if (!plugin.empty()) plugins[plugin] = str_(t, "dll_sha256");
            targets += (targets.empty() ? "" : ",") + std::string("{\"name\":") + xi::json_escape(str_(t, "name")) +
                       ",\"plugin\":" + xi::json_escape(plugin) + ",\"def\":\"" + put_("defs", ".json", def) + "\"}";
        }
        const auto source = str_(script, "source_hash");
        const auto archive = str_(script, "archive");
        std::string text = "{\"schema\":\"xi.bundle-config/1\",\"script\":";
        if (source.empty() || archive.empty()) text += "null";
        else {
            put_script_(source, u8path_(archive));
            text += "{\"source_hash\":\"" + source + "\",\"main\":" + xi::json_escape(str_(script, "main")) + "}";
        }
        std::string assets;   // the files the defs name by their hash
        yyjson_arr_foreach(yyjson_obj_get(data, "assets"), i, n, t) {
            const auto sha = str_(t, "sha256");
            put_asset_(sha, u8path_(str_(t, "path")));
            assets += (assets.empty() ? "" : ",") + std::string("{\"name\":") + xi::json_escape(str_(t, "name")) + ",\"sha256\":\"" + sha +
                      "\",\"size\":" + num_(t, "size") + "}";
        }
        text += ",\"targets\":[" + targets + "]" + (assets.empty() ? "" : ",\"assets\":[" + assets + "]") + ",\"plugins\":[" + plugins_json_(plugins, a->plugins.rsp, !a->workflows.ok()) + "]}\n";
        if (a->workflows.ok()) {
            Doc w(a->workflows.rsp);
            yyjson_val* wd = yyjson_obj_get(w.root, "data");
            yyjson_arr_foreach(yyjson_obj_get(wd, "workflows"), i, n, t)
                put_uses_(t, "name", boot, yyjson_get_uint(yyjson_obj_get(wd, "script_generation")));
        }
        return configs_[a] = put_("configs", ".json", text);
    }

    // ---- frames whose config was not answered -----------------------------------------
    struct Unresolved { AskRef ask; uint64_t frames = 0, ours = 0; };   // ours: counted in skipped_

    // What earlier recordings in this folder left open.
    void find_unresolved_() {
        unresolved_.clear();
        history_.reset();
        resolve_at_ = {};
        std::ifstream in(log_path_, std::ios::binary);
        for (std::string line; std::getline(in, line);) {
            const bool frame = line.find("\"skip\":\"config_pending\"") != std::string::npos;
            if (!frame && line.find("\"type\":\"resolved\"") == std::string::npos) continue;
            Doc d(line);
            yyjson_val* o = frame ? yyjson_obj_get(yyjson_obj_get(d.root, "result"), "prov") : d.root;
            if (!o) continue;
            const RunKey k{str_(d.root, "boot_id"), str_(o, "workflow"), yyjson_get_uint(yyjson_obj_get(o, "wf_gen"))};
            if (frame) ++unresolved_[k].frames; else unresolved_.erase(k);
        }
        count_unresolved_();
    }
    void count_unresolved_() {
        uint64_t n = 0;
        for (auto& [k, u] : unresolved_) n += u.frames;
        std::lock_guard<std::mutex> g(mu_);
        pending_ = n;
    }
    // Once a second: write what was answered meanwhile, ask again for the rest. A frame is
    // given up only when its generation is certain to be gone from the history it was in.
    void resolve_() {
        if (unresolved_.empty()) return;
        for (auto it = unresolved_.begin(); it != unresolved_.end();) {
            auto& [k, u] = *it;
            bool done = false;
            if (u.ask) {
                std::string config, lost;
                try {
                    if (auto c = config_(u.ask, std::get<0>(k), std::chrono::milliseconds(0))) config = *c;
                } catch (const NoConfig& e) { lost = e.what(); if (lost.empty()) lost = "no config"; }
                catch (const std::exception& e) { fail(e.what()); ++it; continue; }   // not written: the next tick tries again
                if (!config.empty() || !lost.empty()) { resolved_(k, config, lost); done = true; }
                else {
                    std::lock_guard<std::mutex> g(mu_);
                    if (!u.ask->left) u.ask.reset();   // refused or cancelled
                }
            }
            if (done) it = unresolved_.erase(it); else ++it;
        }
        count_unresolved_();
        if (Clock::now() < resolve_at_ || std::all_of(unresolved_.begin(), unresolved_.end(), [](auto& x) { return !!x.second.ask; })) return;
        // Which history and which project are these? Generation numbers mean nothing elsewhere.
        std::unique_lock<std::mutex> g(mu_);
        if (!history_) {
            history_ = std::make_shared<Ask>();
            put_question_(history_, xi::ControlClient::command("machine_info"), &Ask::config);
            put_question_(history_, xi::ControlClient::command("history", "{\"instance\":\"$script\",\"limit\":0}"), &Ask::workflows);
            return;
        }
        if (history_->left) return;
        g.unlock();
        resolve_at_ = Clock::now() + std::chrono::minutes(1);
        if (!history_->config.ok() || !history_->workflows.ok()) { history_.reset(); return; }
        Doc m(history_->config.rsp), h(history_->workflows.rsp);
        const auto dir = u8path_(str_(yyjson_obj_get(m.root, "data"), "machine_dir")) / "history";
        const auto project = str_(yyjson_obj_get(h.root, "data"), "project");
        std::map<RunKey, std::string> lines;   // generation -> its project
        std::set<std::string> boots;
        for (auto* f : {"workflows.jsonl", "scripts.jsonl"}) {
            std::ifstream in(dir / f, std::ios::binary);
            for (std::string line; std::getline(in, line);) {
                Doc d(line);
                const auto boot = str_(d.root, "boot_id");
                boots.insert(boot);
                if (yyjson_val* gen = yyjson_obj_get(d.root, "wf_gen"))
                    lines[{boot, str_(d.root, "workflow"), yyjson_get_uint(gen)}] = str_(d.root, "project");
            }
        }
        bool asked = false;
        for (auto& [k, u] : unresolved_) {
            if (u.ask) continue;
            if (auto it = lines.find(k); it != lines.end()) {
                std::lock_guard<std::mutex> l(mu_);
                if (it->second == project) u.ask = ask_config_(std::get<1>(k), std::get<2>(k), false);
            } else if (boots.count(std::get<0>(k))) {
                u.ask = std::make_shared<Ask>();
                u.ask->config = {0, "{\"error\":\"generation " + std::to_string(std::get<2>(k)) + " is no longer in the config history\"}"};
                u.ask->workflows.rc = u.ask->plugins.rc = 0;
            } else continue;   // another machine's: the bundle may go back there
            if (u.ask) asked = true;
        }
        if (!asked) resolve_at_ = Clock::now() + std::chrono::minutes(10);
    }
    void resolved_(const RunKey& k, const std::string& config, const std::string& lost) {
        append_("{\"type\":\"resolved\",\"boot_id\":" + xi::json_escape(std::get<0>(k)) + ",\"workflow\":" +
                xi::json_escape(std::get<1>(k)) + ",\"wf_gen\":" + std::to_string(std::get<2>(k)) +
                (lost.empty() ? ",\"config\":\"" + config + "\"}" : ",\"lost\":" + xi::json_escape(lost) + "}"));
        const uint64_t ours = unresolved_[k].ours;
        if (!ours) return;
        std::lock_guard<std::mutex> g(mu_);
        auto& open = skipped_[kPending];
        if (!(open -= std::min(open, ours))) skipped_.erase(kPending);
        (lost.empty() ? frames_ : skipped_["no_config"]) += ours;
    }

    static std::string file_sha_(const fs::path& p) {
        std::ifstream in(p, std::ios::binary);
        xi::sha256::detail::State hash;
        std::string buf(1u << 20, '\0');
        while (in.read(buf.data(), (std::streamsize)buf.size()) || in.gcount())
            hash.update(reinterpret_cast<const uint8_t*>(buf.data()), (size_t)in.gcount());
        uint8_t sum[32];
        hash.finalize(sum);
        return in.bad() ? std::string() : xi::sha256::detail::to_hex(sum);
    }
    // Copied in pieces: a model can be larger than the memory one wants to spend on it. One that
    // is there already is read once by this writer: a file that was cut off or changed is
    // written again, not believed.
    void put_asset_(const std::string& sha, const fs::path& from) {
        const auto dir = root_ / "assets", dest = dir / sha;
        if (sha.size() != 64) throw std::runtime_error("get_config_gen: an asset without its hash");
        trash_.erase(dest);
        std::error_code ec;
        if (const auto have = fs::file_size(dest, ec); !ec) {
            if (const auto s = sound_.find(sha); s != sound_.end() && s->second == have) return;
            if (file_sha_(dest) == sha) { sound_[sha] = have; return; }
            bytes_ -= std::min<uint64_t>(bytes_, have);
        }
        std::ifstream in(from, std::ios::binary | std::ios::ate);
        if (!in) throw std::runtime_error("cannot read asset " + sha);
        const uint64_t size = (uint64_t)in.tellg();
        in.seekg(0);
        uint64_t floor;
        { std::lock_guard<std::mutex> g(mu_); floor = opt_.min_free; }
        if (const auto s = space(root_); s && s->available < size + floor) throw std::runtime_error("no room for asset " + sha);
        fs::create_directories(dir, ec);
        auto tmp = dest;
        tmp += ".tmp";
        xi::sha256::detail::State hash;
        try {
            std::ofstream out(tmp, std::ios::binary | std::ios::trunc);
            std::string buf(1u << 20, '\0');
            for (uint64_t at = 0; at < size;) {
                const auto n = (size_t)std::min<uint64_t>(buf.size(), size - at);
                { std::lock_guard<std::mutex> g(mu_); if (stopping_ && Clock::now() > stop_at_) throw std::runtime_error("no time left to copy asset " + sha); }
                if (failing_("asset") || !in.read(buf.data(), (std::streamsize)n) || !out.write(buf.data(), (std::streamsize)n))
                    throw std::runtime_error("cannot copy asset " + sha);
                hash.update(reinterpret_cast<const uint8_t*>(buf.data()), n);
                at += n;
            }
            out.close();
            uint8_t sum[32];
            hash.finalize(sum);
            if (!out || xi::sha256::detail::to_hex(sum) != sha) throw std::runtime_error("asset " + sha + (out ? " is damaged" : " cannot be written"));
            if (!xi::flush_file(tmp)) throw std::runtime_error("cannot write asset " + sha);
            fs::rename(tmp, dest, ec);
            if (ec) throw std::runtime_error("cannot write asset " + sha + ": " + ec.message());
        } catch (...) { fs::remove(tmp, ec); throw; }
        sound_[sha] = size;
        bytes_ += size;
    }

    void put_script_(const std::string& hash, const fs::path& archive) {
        const auto dest = root_ / "scripts" / hash;
        std::error_code ec;
        trash_.erase(dest);
        if (fs::is_directory(dest, ec)) return;
        auto tmp = dest;
        tmp += ".tmp";
        fs::remove_all(tmp, ec);
        fs::copy(archive, tmp, fs::copy_options::recursive, ec);
        if (!ec) fs::rename(tmp, dest, ec);
        if (ec) throw std::runtime_error("cannot copy the script source: " + ec.message());
        for (fs::recursive_directory_iterator f(dest, ec), end; !ec && f != end; f.increment(ec)) {
            std::error_code e2;
            if (const auto n = f->file_size(e2); !e2 && f->is_regular_file(e2)) bytes_ += n;
        }
    }

    // Name, version, DLL hash and declared reach of each plugin the config uses. The hash is
    // the host's, of the DLL that ran; the plugin's folder may hold a newer one by now. Asked
    // `late`, its manifest counts only when the DLL is still that one.
    std::string plugins_json_(const std::map<std::string, std::string>& plugins, const std::string& list, bool late) {
        Doc d(list);
        std::map<std::string, std::string> folders;
        size_t i, n;
        yyjson_val* p;
        yyjson_arr_foreach(yyjson_obj_get(d.root, "data"), i, n, p) folders[str_(p, "name")] = str_(p, "folder");
        std::string o;
        for (auto& [name, hash] : plugins) {
            std::string version, flags;
            // The folder is the DLL's: of a plugin the host built, a build/ below its plugin.json.
            auto dir = u8path_(folders[name]);
            for (int up = 0; up < 3 && !dir.empty(); ++up, dir = dir.parent_path())
                if (auto manifest = read_(dir / "plugin.json")) {
                    Doc m(*manifest);
                    if (str_(m.root, "name") != name) continue;
                    if (late) {
                        const auto dll = read_(u8path_(folders[name]) / u8path_(str_(m.root, "dll")));
                        if (!dll || xi::sha256::sha256_bytes(dll->data(), dll->size()) != hash) break;
                    }
                    version = str_(m.root, "version");
                    if (yyjson_is_true(yyjson_obj_get(m.root, "sink")) || str_(m.root, "role") == "sink") flags += ",\"sink\":true";
                    if (yyjson_val* x = yyjson_obj_get(m.root, "external"); yyjson_is_bool(x)) flags += ",\"external\":" + json_(x);
                    break;
                }
            o += (o.empty() ? "" : ",") + std::string("{\"name\":") + xi::json_escape(name) +
                 ",\"version\":" + xi::json_escape(version) + ",\"dll_sha256\":" + xi::json_escape(hash) + flags + "}";
        }
        return o;
    }

    // ---- retention --------------------------------------------------------------------
    // Only what this writer makes is counted and ever removed: <sha256><ext>, or that + ".tmp"
    // from a write that was cut off.
    static bool ours_(const fs::path& p, std::string_view ext) {
        std::u8string u = p.filename().u8string();
        std::string_view n(reinterpret_cast<const char*>(u.data()), u.size());
        if (n.ends_with(".tmp")) n.remove_suffix(4);
        if (ext == ".xex1" && (n.ends_with(".xex1z") || n.ends_with(".xex1j"))) n.remove_suffix(1);
        return n.size() == 64 + ext.size() && n.ends_with(ext) &&
               n.substr(0, 64).find_first_not_of("0123456789abcdef") == std::string_view::npos;
    }
    static constexpr std::pair<const char*, const char*> kKinds[] = {
        {"frames", ".xex1"}, {"configs", ".json"}, {"defs", ".json"}, {"assets", ""}, {"scripts", ""}};
    // The compressor's unfinished file: counted in temp_bytes, and not this writer's to remove.
    static bool temp_(const fs::path& p) {
        const auto u = p.filename().u8string();
        return FrameCompressor::is_temp({reinterpret_cast<const char*>(u.data()), u.size()});
    }
    uint64_t disk_bytes_() const {
        uint64_t n = 0;
        std::error_code ec, e2;
        const auto add = [&](const fs::directory_entry& f) {
            if (!f.is_regular_file(e2)) return;
            if (const auto size = f.file_size(e2); !e2) n += size;
        };
        for (auto* f : {"bundle.json", "records.jsonl"}) add(fs::directory_entry(root_ / f, e2));
        for (auto& [dir, ext] : kKinds)
            for (fs::directory_iterator it(root_ / dir, ec), end; !ec && it != end; it.increment(ec)) {
                if (!ours_(it->path(), ext) || temp_(it->path())) continue;
                if (it->is_regular_file(e2)) { add(*it); continue; }
                std::error_code e3;
                for (fs::recursive_directory_iterator f(it->path(), e3), last; !e3 && f != last; f.increment(e3)) add(*f);
            }
        return n;
    }
    void prune_if_due_() {
        uint64_t max;
        int64_t age;
        { std::lock_guard<std::mutex> g(mu_); max = cap_; age = opt_.max_age_ms; }
        // Below a limit by a step, so this does not run for every frame.
        const auto under = [](uint64_t n) { return n - std::min<uint64_t>(n / 10, 512u << 20); };
        const auto excess = [&](uint64_t have, uint64_t limit) { return max && have > limit; };
        const bool over = (excess(total_(), max) || excess(good_, max_log)) && total_() >= prune_again_;
        if (!over && !(age && Clock::now() >= next_age_check_)) return;
        if (scanning_) zip_.leave_log();   // Windows does not replace a file that is open; it looks again later
        next_age_check_ = Clock::now() + std::chrono::minutes(10);
        prune_(excess(total_(), max) ? under(max) : 0, excess(good_, max_log) ? under(max_log) : 0, age ? xi::wall_ms() - age : 0);
        // Still over: what is left cannot go. Not again before the folder has grown.
        prune_again_ = excess(total_(), max) || excess(good_, max_log) ? total_() + max / 100 : 0;
    }

    struct Rec {
        size_t at = 0, len = 0;
        char type = '?';   // first letter of the type, 'y' = lossy; '?' = torn or unknown
        int64_t ts = 0;
        uint64_t wf_seq = 0;
        std::string boot, wf, frame, config;
    };
    // Drop the oldest frame records until the folder is at `to_bytes` and records.jsonl at
    // `to_log` (0 = no such limit), and none is older than `cutoff`; the newest always stays.
    // Then every file that no record and no kept config names. What a kept frame needs is
    // named, so it stays.
    void prune_(uint64_t to_bytes, uint64_t to_log, int64_t cutoff) {
        const auto text = read_(log_path_);
        if (!text) return;
        std::vector<Rec> recs;
        std::unordered_map<std::string, size_t> last_use;   // frame file -> its last record
        uint64_t before = 0;                                // records that earlier passes removed
        size_t newest = 0;
        for (size_t at = 0, nl; (nl = text->find('\n', at)) != std::string::npos; at = nl + 1) {
            Rec r;
            r.at = at;
            r.len = nl + 1 - at;
            Doc d(text->substr(at, nl - at));
            const auto type = str_(d.root, "type");
            for (const char* known : {"frame", "config", "uses", "begin", "end", "lost", "omitted", "pruned", "resolved"})
                if (type == known) r.type = *known;
            r.boot = str_(d.root, "boot_id");
            if (r.type == 'r') r.config = str_(d.root, "config");
            if (type == "lossy") { r.type = 'y'; r.frame = str_(d.root, "frame"); }
            if (r.type == 'p') before = yyjson_get_uint(yyjson_obj_get(d.root, "records"));
            if (r.type == 'f') {
                r.ts = yyjson_get_sint(yyjson_obj_get(d.root, "ts_ms"));
                r.frame = str_(d.root, "frame");
                r.config = str_(d.root, "config");
                yyjson_val* prov = yyjson_obj_get(yyjson_obj_get(d.root, "result"), "prov");
                r.wf = str_(prov, "workflow");
                r.wf_seq = yyjson_get_uint(yyjson_obj_get(prov, "wf_seq"));
                if (!r.frame.empty()) last_use[r.frame] = recs.size();
                newest = recs.size();
            }
            recs.push_back(std::move(r));
        }
        size_t cut = 0;   // records before it lose their frames
        uint64_t freed = 0, freed_log = 0, gone = 0;
        for (size_t i = 0; i < newest; ++i) {
            auto& r = recs[i];
            if (r.type != 'f') continue;
            if (!(to_bytes && total_() > to_bytes + freed) && !(to_log && good_ > to_log + freed_log) && !(cutoff && r.ts < cutoff))
                break;
            freed += r.len;
            freed_log += r.len;
            std::error_code ec;
            if (!r.frame.empty() && last_use[r.frame] == i)
                for (auto* ext : {".xex1", ".xex1z", ".xex1j"})
                    if (const auto n = fs::file_size(root_ / "frames" / (r.frame + ext), ec); !ec) freed += n;
            ++gone;
            cut = i + 1;
        }
        if (!gone) return;

        std::unordered_set<std::string> boots, frames, configs;   // of the kept frames
        for (size_t i = cut; i < recs.size(); ++i)
            if (recs[i].type == 'f') {
                boots.insert(recs[i].boot);
                frames.insert(recs[i].frame);
                configs.insert(recs[i].config);
            }
        for (auto& r : recs) if (r.type == 'r' && boots.count(r.boot)) configs.insert(r.config);
        // Where each workflow's records start now: results before that are not a gap.
        std::map<std::pair<std::string, std::string>, uint64_t> upto;
        size_t session = 0;
        for (size_t i = 0; i < cut; ++i) {
            if (recs[i].type == 'b') session = i;
            if (recs[i].type != 'f' || !boots.count(recs[i].boot)) continue;
            auto& u = upto[{recs[i].boot, recs[i].wf}];
            u = std::max(u, recs[i].wf_seq);
        }
        std::string out = "{\"type\":\"pruned\",\"records\":" + std::to_string(before + gone) + ",\"upto\":[";
        bool first = true;
        for (auto& [k, n] : upto) {
            out += std::string(first ? "" : ",") + "{\"boot_id\":" + xi::json_escape(k.first) + ",\"workflow\":" +
                   xi::json_escape(k.second) + ",\"wf_seq\":" + std::to_string(n) + "}";
            first = false;
        }
        out += "]}\n";
        // Before the cut stay: config changes, uses and resolved configs of a boot that still has frames, and
        // the begin and the losses of the session the cut is in. Whole sessions go whole.
        for (size_t i = 0; i < recs.size(); ++i) {
            const auto& r = recs[i];
            const bool context = (r.type == 'c' || r.type == 'u' || r.type == 'r') && boots.count(r.boot);
            const bool current = i >= session && (r.type == 'b' || r.type == 'l' || r.type == '?');
            const bool keep = r.type == 'y' ? frames.count(r.frame) != 0 : r.type != 'p' && (i >= cut || context || current);
            if (keep) out.append(*text, r.at, r.len);
        }
        log_.close();
        torn_ = true;   // opened again at the right size, whichever file it is then
        if (failing_("prune") || !xi::atomic_write(log_path_, out))
            throw std::runtime_error("cannot rewrite records.jsonl (retention)");
        good_ = out.size();
        { std::lock_guard<std::mutex> g(mu_); pruned_ += gone; }

        // A cached name may have no record yet: what it names is written again when needed.
        configs_.clear();
        uses_.clear();
        forget_last_();
        std::unordered_set<std::string> defs, assets, scripts;
        bool whole = true;
        for (auto& c : configs) {
            if (c.empty()) continue;
            const auto t = read_(root_ / "configs" / (c + ".json"));
            Doc d(t ? *t : std::string());
            if (!d.root) { whole = false; continue; }
            scripts.insert(str_(yyjson_obj_get(d.root, "script"), "source_hash"));
            size_t i, n;
            yyjson_val* v;
            yyjson_arr_foreach(yyjson_obj_get(d.root, "targets"), i, n, v) defs.insert(str_(v, "def"));
            yyjson_arr_foreach(yyjson_obj_get(d.root, "assets"), i, n, v) assets.insert(str_(v, "sha256"));
        }
        const auto sweep = [&](const char* dir, const char* ext, const std::unordered_set<std::string>& keep) {
            std::error_code ec;
            for (fs::directory_iterator it(root_ / dir, ec), end; !ec && it != end; it.increment(ec))
                if (ours_(it->path(), ext) && !temp_(it->path()) && !keep.count(it->path().filename().string().substr(0, 64))) trash_.insert(it->path());
        };
        sweep("frames", ".xex1", frames);
        sweep("configs", ".json", configs);
        if (whole) { sweep("defs", ".json", defs); sweep("assets", "", assets); sweep("scripts", "", scripts); }
        uint64_t left = disk_bytes_();
        std::error_code ec;
        for (auto& p : trash_)
            if (fs::is_regular_file(p, ec)) left -= std::min<uint64_t>(left, fs::file_size(p, ec));
        bytes_ = left;
    }

    // ---- small helpers --------------------------------------------------------------
    struct Doc {
        explicit Doc(const std::string& s) : d(yyjson_read(s.data(), s.size(), 0)), root(yyjson_doc_get_root(d)) {}
        ~Doc() { yyjson_doc_free(d); }
        Doc(const Doc&) = delete;
        Doc& operator=(const Doc&) = delete;
        yyjson_doc* d;
        yyjson_val* root;
    };
    static std::string str_(yyjson_val* o, const char* k) {
        yyjson_val* v = yyjson_obj_get(o, k);
        return yyjson_is_str(v) ? std::string(yyjson_get_str(v), yyjson_get_len(v)) : std::string();
    }
    static std::string num_(yyjson_val* o, const char* k) { return std::to_string(yyjson_get_uint(yyjson_obj_get(o, k))); }
    static std::string json_(yyjson_val* v) {
        char* raw = v ? yyjson_val_write(v, YYJSON_WRITE_ALLOW_INVALID_UNICODE, nullptr) : nullptr;
        std::string s = raw ? raw : "null";
        std::free(raw);
        return s;
    }
    static std::string ids_(yyjson_val* e) {
        return "\"boot_id\":" + xi::json_escape(str_(e, "boot_id")) + ",\"seq\":" + num_(e, "seq") + ",\"ts_ms\":" + num_(e, "ts_ms");
    }
    static fs::path u8path_(const std::string& s) { return fs::path(std::u8string(s.begin(), s.end())); }
    static std::optional<std::string> read_(const fs::path& p) {
        std::ifstream in(p, std::ios::binary | std::ios::ate);
        if (!in) return std::nullopt;
        std::string s((size_t)in.tellg(), '\0');
        in.seekg(0);
        if (!s.empty() && !in.read(s.data(), (std::streamsize)s.size())) return std::nullopt;
        return s;
    }

    xi::ControlClient ctl_;
    xi::HealthSelf    health_;

    std::mutex              mu_;       // everything up to overload_at_
    std::condition_variable cv_, done_cv_;
    std::deque<Item>        queue_;
    const xi_pack_v1*       pack_ = nullptr;
    const xi_pack_v4*       pack4_ = nullptr;
    BundleOptions           opt_;
    int                     packs_queued_ = 0;
    std::map<std::pair<std::string, uint64_t>, AskRef> asks_;   // workflow, wf_gen; since the last config change
    uint64_t                pending_ = 0;   // frames without a config so far, of this folder
    bool                    open_ = false, overload_ = false, low_disk_ = false, stopping_ = false, done_ = false;
    uint64_t                records_ = 0, frames_ = 0, filtered_ = 0, lost_total_ = 0, pruned_ = 0;
    uint64_t                cap_ = 0, free_ = 0;   // what check_space_ found; cap_ 0 = no size limit
    std::map<std::string, uint64_t> skipped_, ok_seen_;   // by reason; OK results by workflow
    std::map<OmitKey, Range>    omit_pending_;
    std::map<std::string, Lost> lost_pending_;            // by reason
    std::string                 error_, zip_error_;
    Clock::time_point           stop_at_, overload_at_;

    std::atomic<uint64_t> bytes_{0};   // what the folder holds, without zip_'s unfinished file
    std::atomic<uint64_t> zipped_{0}, zip_saved_{0}, zip_waiting_{0};
    FrameCompressor       zip_;

    // Writer thread only.
    std::string    want_;              // the folder to write to
    fs::path       root_, log_path_;
    std::ofstream  log_;
    uint64_t       good_ = 0;          // records.jsonl is whole records up to here
    bool           torn_ = false;      // log_ is closed: cut the file to `good_`, open it again
    bool           dirty_ = false;     // appended since the last sync_
    bool           session_lost_ = false;
    Clock::time_point  tick_, retry_, next_age_check_;
    uint64_t           prune_again_ = 0;   // not before the folder holds this much
    std::map<std::string, uint64_t> sound_;   // assets whose content this writer knows to be right, and their size
    std::set<fs::path> trash_;         // files nothing names, deleted a few at a time
    fs::path           stuck_;         // the last one that could not be deleted
    Clock::time_point  trash_at_;      // not before: a round left some
    BundleOptions rules_;              // of this session: ok_every, non_live, keep_*
    bool          begun_ = false;      // its `begin` is on disk; then log_ is open, or torn_
    struct Rule { int keep; bool queued; };
    std::unordered_map<std::string, Rule> rule_;       // see have_frame_
    std::deque<std::string>              order_;       // the queued ones, oldest first
    std::string                          active_;      // the one it works on
    uint64_t missed_ = 0, looked_for_ = 0;   // raw frames beyond max_waiting; those of them that a scan looks for
    bool scan_due_ = false, scanning_ = false, stale_ = false;
    std::unordered_map<std::string, int> fails_;
    std::unordered_set<std::string>      leave_;       // stay raw: damaged, or not smaller
    Clock::time_point                    zip_at_;
    xi_pack_handle last_ = XI_PACK_NULL;
    std::string    last_hash_;
    std::map<AskRef, std::string>   configs_;      // the config files written so far
    std::map<RunKey, Unresolved>    unresolved_;
    AskRef                          history_;      // machine_info + history, for resolve_
    Clock::time_point               resolve_at_;
    std::map<std::string, std::string> uses_;      // workflow -> its last `uses` record
};

class BundleWriter {
public:
    ~BundleWriter() { stop(); }

    // From a plugin entry point. Takes effect after what is queued.
    void configure(const xi_host_api* host, const xi_pack_v1* pack, const xi_pack_v4* pack4, const BundleOptions& o) {
        if (!pack) return;   // no pack plane: nothing to save
        if (o.dir.empty()) sub_.unsubscribe();
        core_->configure(host, pack, pack4, o);
        if (o.dir.empty()) return;
        if (!writer_.joinable()) writer_ = xi::spawn_worker("record_save-bundle", [c = core_] { c->run(); });
        if (sub_.active()) return;
        const int rc = sub_.subscribe(host, "run_result,config,workflow_state",
                                      [c = core_](const xi::HostEvent& e) { c->on_event(e.json, e.pack); });
        if (rc) core_->fail("cannot subscribe to xi.events@1 (" + std::to_string(rc) + ")");
    }
    std::string status_json() { return core_->status_json(); }

    // Destructor only: the host has delivered what it could and ended the subscription, and
    // it wakes a blocked call(). Bounded: kDrain for the queue, kStall for a disk call that
    // does not return. After that the writer is left behind with its state, and this DLL
    // stays loaded; should the disk answer, it still records what was cut.
    void stop() {
        if (!writer_.joinable()) return;
        core_->request_stop();
        if (core_->wait_stopped()) { writer_.join(); return; }
        std::fprintf(stderr, "[record_save] the disk of the save bundle does not answer: its writer is left behind\n");
        pin_module_();
        writer_.detach();
    }

private:
    static void pin_module_() {
#ifdef _WIN32
        HMODULE m = nullptr;
        GetModuleHandleExW(GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_PIN,
                           reinterpret_cast<LPCWSTR>(&pin_module_), &m);
#else
        Dl_info i{};
        if (dladdr(reinterpret_cast<void*>(&pin_module_), &i) && i.dli_fname) (void)dlopen(i.dli_fname, RTLD_NOW | RTLD_NOLOAD);
#endif
    }
    std::shared_ptr<BundleCore> core_ = std::make_shared<BundleCore>();
    xi::EventSubscription       sub_;   // entry points only (serialized by the host)
    std::thread                 writer_;
};
