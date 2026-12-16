#pragma once
//
// xi_switch.hpp — the two switches of the plugin conventions (docs/guides/plugin-conventions.md
// "Switches"). Dispatch is always on: what stops an inspection is its SOURCE, what protects
// equipment is the OUTPUT plugin. Header only; plugin side; the core knows neither.
//
//   SourceSwitch      the capture thread of a source: off at open, `start` / `stop`.
//   OutputSwitch<T>   the gate in front of a device: off at open, `enable` / `disable`,
//                     what arrives while it is off is counted and dropped, or held.
//
#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdint>
#include <deque>
#include <functional>
#include <mutex>
#include <string>
#include <thread>
#include <utility>

#ifdef _WIN32
#  include <process.h>
#else
#  include <unistd.h>
#endif

#include "xi_json.hpp"
#include "xi_thread.hpp"
#include "xi_wait.hpp"

namespace xi {

// One worker thread that makes frames while the switch is on.
//
// stop() only sets the flag and returns. It NEVER joins: the thread may be inside emit(),
// waiting for a slot in a full "block" lane, and the run that would free the slot may be
// waiting to enter this very plugin, which is inside exchange(stop) — a deadlock. At most
// the one frame that is being made when stop() returns still comes out.
//
// Declare it as the LAST member, or call close() first in the destructor: close() joins
// (the host ends every wait in emit() while it destroys an instance).
class SourceSwitch {
public:
    using Wait = std::chrono::microseconds;
    // Makes and emits one frame; `first` = the first one since start(). Returns the time
    // until the next one.
    using Frame = std::function<Wait(bool first)>;

    SourceSwitch() = default;
    ~SourceSwitch() { close(); }
    SourceSwitch(const SourceSwitch&) = delete;
    SourceSwitch& operator=(const SourceSwitch&) = delete;

    bool on() const { return on_.load(); }

    void start(const std::string& thread_name, Frame frame) {
        std::unique_lock<std::mutex> lk(mu_);
        if (on_ || quit_) return;
        on_ = true;
        ++starts_;
        if (alive_) { cv_.notify_all(); return; }
        if (th_.joinable()) th_.join();   // it ended by itself: a fault in `frame`
        alive_ = true;
        th_ = spawn_worker(thread_name, [this, frame = std::move(frame)] { run_(frame); });
    }
    void stop() {
        { std::lock_guard<std::mutex> lk(mu_); on_ = false; }
        cv_.notify_all();
    }
    void close() {
        { std::lock_guard<std::mutex> lk(mu_); on_ = false; quit_ = true; }
        cv_.notify_all();
        if (th_.joinable()) th_.join();
    }

private:
    void run_(const Frame& frame) {
        struct Ended {   // also when `frame` throws
            SourceSwitch* s;
            ~Ended() { std::lock_guard<std::mutex> lk(s->mu_); s->alive_ = false; s->on_ = false; }
        } ended{this};
        uint64_t seen = 0;
        std::unique_lock<std::mutex> lk(mu_);
        while (!quit_) {
            if (!on_) { cv_.wait(lk, [&] { return on_ || quit_; }); continue; }
            const bool first = std::exchange(seen, starts_) != starts_;
            lk.unlock();
            const Wait w = frame(first);
            lk.lock();
            cv_.precise_wait_for(lk, w, [&] { return !on_ || quit_ || seen != starts_; });
        }
    }

    std::mutex              mu_;
    PreciseCv               cv_;
    std::atomic<bool>       on_{false};   // written under mu_
    bool                    quit_ = false, alive_ = false;
    uint64_t                starts_ = 0;
    std::thread             th_;
};

// The gate in front of a device. T = what is sent (a message, a command).
//
// The gate is open while the output is enabled AND connected. Off at open: the enabled
// state is not configuration. `auto_enable` (a machine_only key) turns the output on with
// the first def. After set_enabled(false) has returned, nothing is sent any more.
//
// plugin.json: "machine_only": ["auto_enable"], "manifest": {"switch": "output", "sticky": ["switched_off"]}.
//
// `switched_off` is how "an operator switched this off" survives whatever replaces the
// instance (rebuild, fault reinit, discarded working copy, project closed and opened, a new
// backend): the host keeps it (xi_machine_override.hpp "sticky keys") and puts it in the
// first def of the new one, always with the id of the process that runs then. This process' id
// = switched off; "" = somebody enabled it after that; id + ":idle" = off, but not because somebody said so (auto_enable was
// set after the open): off in each new object until the project is opened again.
template <class T>
class OutputSwitch {
public:
    using Clock = std::chrono::steady_clock;
    struct Counts { uint64_t sent = 0, blocked = 0, expired = 0, held = 0; };

    // Call in set_def() / get_def().
    void read_def(const Json& d) {
        std::lock_guard<std::mutex> lk(mu_);
        if (d["auto_enable"].is_bool()) auto_ = d["auto_enable"].as_bool();
        if (d["off_policy"].is_string()) hold_ = d["off_policy"].as_string() == "hold";
        if (d["hold_max"].is_number()) max_ = (size_t)(std::max)(0, d["hold_max"].as_int());
        if (d["hold_max_age_ms"].is_number()) age_ = std::chrono::milliseconds((std::max)(0, d["hold_max_age_ms"].as_int()));
        if (first_.exchange(false)) {
            const std::string was = d["switched_off"].as_string("-");
            off_ = was == process_();
            const bool idle = was == process_() + ":idle";
            told_ = off_ || idle || was.empty();
            enabled_ = auto_ && !off_ && !idle;
        }
        trim_();
    }
    void write_def(Json& d) const {
        std::lock_guard<std::mutex> lk(mu_);
        d.set("auto_enable", auto_).set("off_policy", hold_ ? "hold" : "drop")
         .set("hold_max", (int)max_).set("hold_max_age_ms", (int)age_.count());
        if (off_) d.set("switched_off", process_());
        else if (enabled_ && told_) d.set("switched_off", "");
        else if (!enabled_ && (told_ || auto_)) d.set("switched_off", process_() + ":idle");
    }

    bool enabled() const { return enabled_.load(); }
    bool connected() const { return connected_.load(); }

    // The device is there / is gone: the same policy as switched off.
    void set_connected(bool on) { connected_ = on; }
    void set_enabled(bool on) {
        if (!on) enabled_ = false;             // at once: a flush in progress stops after its current item
        std::lock_guard<std::mutex> lk(mu_);   // off: a send in progress ends before this returns
        first_ = false;                        // said by an operator: no def turns it on after this
        enabled_ = on;
        off_ = !on;
        told_ = true;                          // also an enable: the host may know it as ":idle"
    }

    // `send(const T&) -> bool`; false = the device did not take it: the output counts as
    // disconnected and the item is treated as one that came while it was off. Items are
    // sent one at a time, held ones first, in order.
    template <class Send>
    void push(T item, Send&& send) {
        std::lock_guard<std::mutex> lk(mu_);
        drain_(send);
        if (open_() && q_.empty() && send_(item, send)) return;
        ++counts_.blocked;
        if (!hold_) return;
        q_.push_back({std::move(item), Clock::now()});
        trim_();
    }
    // Send what was held (after enable, after a reconnect). push() does it too.
    template <class Send>
    void flush(Send&& send) { std::lock_guard<std::mutex> lk(mu_); drain_(send); }

    Counts counts() { std::lock_guard<std::mutex> lk(mu_); trim_(); Counts c = counts_; c.held = q_.size(); return c; }
    void reset_counts() { std::lock_guard<std::mutex> lk(mu_); counts_ = {}; }

    // enable / disable / reset_counts. False = not one of them. Follow with flush().
    bool command(const std::string& c) {
        if (c == "enable") set_enabled(true);
        else if (c == "disable") set_enabled(false);
        else if (c == "reset_counts") reset_counts();
        else return false;
        return true;
    }
    // The state a client must be able to see.
    Json& write_status(Json& s) {
        const auto c = counts();
        return s.set("enabled", enabled()).set("connected", connected()).set("sent", (int64_t)c.sent)
                .set("blocked", (int64_t)c.blocked).set("held", (int64_t)c.held).set("expired", (int64_t)c.expired);
    }

private:
    struct Held { T item; Clock::time_point at; };
    bool open_() const { return enabled_ && connected_; }
    template <class Send> bool send_(const T& item, Send& send) {
        if (!send(item)) { connected_ = false; return false; }
        ++counts_.sent;
        return true;
    }
    template <class Send> void drain_(Send& send) {
        // A send takes time: the age of each item is checked right before its own send.
        while (open_() && (trim_(), !q_.empty()) && send_(q_.front().item, send)) q_.pop_front();
    }
    void trim_() {   // too many or too old: gone and counted
        if (q_.empty()) return;   // the normal case reads no clock
        const auto oldest = Clock::now() - age_;
        while (!q_.empty() && (!hold_ || q_.size() > max_ || q_.front().at < oldest)) { q_.pop_front(); ++counts_.expired; }
    }
    static std::string process_() {
#ifdef _WIN32
        return std::to_string(_getpid());
#else
        return std::to_string(getpid());
#endif
    }

    mutable std::mutex        mu_;
    std::atomic<bool>         enabled_{false}, connected_{true}, first_{true};
    bool                      auto_ = false, hold_ = false;
    bool                      off_ = false, told_ = false;   // an operator switched it off; the host may know a state of it
    size_t                    max_ = 100;
    std::chrono::milliseconds age_{5000};
    std::deque<Held>          q_;
    Counts                    counts_;
};

} // namespace xi
