#pragma once
// xi_def_channel.hpp — the ONE owner of an instance's staging state (prepare / commit).
//
// Every instance has one: a plugin instance in its CAbiInstanceAdapter, a script instance
// in the service's per-load map (a script reload drops the map, so no record survives it).
// Design: docs/internals/def-channel.md.
//
//   Idle       nothing staged, no pins
//   Preparing  the prepare hook runs (ungated, next to process()); what was staged is gone
//   Staged     def + pins + base held; the plugin's slot is full (or, unstaged, the def is live)
//   Committing the commit hook runs at the drained barrier
//
// live_seq counts every change of the live def that is not this channel's own commit.
// A staged entry is eligible iff state == Staged && base == live_seq: computed in one
// place (take_for_commit), never stored.
//
// Ordering: begin_prepare stores Preparing (seq_cst) BEFORE it reads live_seq; an exchange
// loads the state (seq_cst) AFTER its plugin call and bumps unless Idle. So either the
// exchange sees the prepare and makes it stale, or its change came before the prepare.
#include "xi_assets.hpp"

#include <atomic>
#include <cstdint>
#include <mutex>
#include <optional>
#include <string>
#include <utility>

namespace xi {

class DefChannel {
public:
    enum class State : int { Idle, Preparing, Staged, Committing };
    // Why the channel is Idle with nothing eligible (for the reply's "stale").
    enum class Why : int { None, Superseded, Failed, Rollback };
    enum class Take : int { Ok, NotStaged, Stale };

    struct Entry {
        std::string def;
        std::optional<std::string> project;   // the project layer once it is live (machine override)
        assets::Hold hold;                    // pins of the def's assets
        uint64_t base = 0;                    // live_seq when the prepare began
    };

    // Preparing: whatever was staged goes (with its pins). Returns the base.
    uint64_t begin_prepare() {
        std::optional<Entry> old;
        {
            std::lock_guard<std::mutex> lk(mu_);
            old = std::move(entry_);
            entry_.reset();
            why_ = Why::None;
            state_.store(State::Preparing, std::memory_order_seq_cst);
        }
        return live_seq_.load(std::memory_order_seq_cst);
    }
    void staged(Entry e) {
        std::lock_guard<std::mutex> lk(mu_);
        entry_ = std::move(e);
        state_.store(State::Staged, std::memory_order_seq_cst);
    }
    // Back to Idle; the pins go. `why` is what a later commit reports.
    void idle(Why why) {
        std::optional<Entry> old;
        std::lock_guard<std::mutex> lk(mu_);
        old = std::move(entry_);
        entry_.reset();
        why_ = why;
        state_.store(State::Idle, std::memory_order_seq_cst);
    }
    void set_project(std::optional<std::string> p) {
        std::lock_guard<std::mutex> lk(mu_);
        if (entry_) entry_->project = std::move(p);
    }
    // Commit: Ok moves the entry out and enters Committing; Stale drops it (Idle,
    // Superseded); NotStaged changes nothing.
    Take take_for_commit(Entry& out) {
        std::lock_guard<std::mutex> lk(mu_);
        if (state_.load(std::memory_order_seq_cst) != State::Staged || !entry_) return Take::NotStaged;
        if (entry_->base != live_seq_.load(std::memory_order_seq_cst)) {
            entry_.reset();
            why_ = Why::Superseded;
            state_.store(State::Idle, std::memory_order_seq_cst);
            return Take::Stale;
        }
        out = std::move(*entry_);
        entry_.reset();
        state_.store(State::Committing, std::memory_order_seq_cst);
        return Take::Ok;
    }
    void end_commit(bool ok) {
        std::lock_guard<std::mutex> lk(mu_);
        why_ = ok ? Why::None : Why::Failed;
        state_.store(State::Idle, std::memory_order_seq_cst);
    }

    // The live def changed outside this channel's commit.
    void bump() { live_seq_.fetch_add(1, std::memory_order_seq_cst); }
    // After an exchange's plugin call. Idle: one atomic load, nothing else.
    template <class IsReadonly>
    void after_exchange(IsReadonly&& is_readonly) {
        if (state_.load(std::memory_order_seq_cst) == State::Idle) return;
        if (!is_readonly()) bump();
    }

    State state() const { return state_.load(std::memory_order_seq_cst); }
    uint64_t live_seq() const { return live_seq_.load(std::memory_order_seq_cst); }
    Why why() const { std::lock_guard<std::mutex> lk(mu_); return why_; }
    // The instance is leaked (a wedged callback): its staged pins stay with it.
    void leak() {
        std::lock_guard<std::mutex> lk(mu_);
        if (entry_) new Entry(std::move(*entry_));
        entry_.reset();
    }
    bool holds() const { std::lock_guard<std::mutex> lk(mu_); return entry_.has_value(); }
    // Staged and still eligible (for a drop of an obsolete one).
    bool stale() const {
        std::lock_guard<std::mutex> lk(mu_);
        return entry_ && entry_->base != live_seq_.load(std::memory_order_seq_cst);
    }
    std::optional<std::string> staged_def() const {
        std::lock_guard<std::mutex> lk(mu_);
        return entry_ ? std::optional<std::string>(entry_->def) : std::nullopt;
    }

private:
    mutable std::mutex mu_;
    std::atomic<State> state_{State::Idle};
    std::atomic<uint64_t> live_seq_{0};
    std::optional<Entry> entry_;   // mu_
    Why why_ = Why::None;          // mu_
};

// `"command":"<name>"` of an exchange (cold path: only while something is staged).
inline std::string exchange_command_name(const std::string& cmd_json) {
    const auto k = cmd_json.find("\"command\"");
    if (k == std::string::npos) return {};
    auto q = cmd_json.find('"', cmd_json.find(':', k + 9));
    if (q == std::string::npos) return {};
    const auto e = cmd_json.find('"', q + 1);
    return e == std::string::npos ? std::string() : cmd_json.substr(q + 1, e - q - 1);
}

} // namespace xi
