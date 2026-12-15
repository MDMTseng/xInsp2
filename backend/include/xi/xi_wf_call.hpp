#pragma once
//
// xi_wf_call.hpp — HOST side primitives of xi::workflow(..).call / call_async
// (production-ready-core.md §1.2 "Two ways in" (b), P2b-3): the call chain and
// the bounded pool that runs async calls. Engine-free so it is unit-testable
// (test_workflows.cpp); the wiring to the script DLL, the I/O check and the run
// context lives in backend/src/service_wf_call.cpp.
//
// Rules the pool enforces:
//   * A call never outlives the scope (run or call) that started it: the scope
//     owner calls drain(&node) before the node dies; what has not finished is
//     cancelled and waited for. So a task may borrow its owner chain.
//   * No deadlock on nesting: get() on a task nobody started runs it on the
//     waiting thread, so a waiter only ever waits for a RUNNING task.
//   * cancel() reaches one task and what it started itself, nothing else.
// One mutex guards all task state; it is never held while a task runs.
//
#include <algorithm>
#include <atomic>
#include <condition_variable>
#include <cstddef>
#include <deque>
#include <memory>
#include <mutex>
#include <string>
#include <system_error>
#include <thread>
#include <vector>

#include "xi_async.hpp"            // CancelToken
#include "xi_wf_node.hpp"          // CallNode
#include "xi_workflow_table.hpp"   // WorkflowRt

namespace xi::wf {

// The use-trace of a call is attributed to every workflow on the chain: their
// runs depend on it (§1.2). One extra load + branch per use() outside a call.
inline void note_use_chain(const CallNode& n, uint32_t idx) {
    for (const CallNode* c = &n; c; c = c->parent)
        if (c->wf) c->wf->note_use(idx);
}

// "a>b>a" when calling `callee` from `n` would close a cycle, else "". (Frames
// without a workflow are links only.)
inline std::string call_cycle(const CallNode& n, const WorkflowRt* callee) {
    const CallNode* hit = &n;
    while (hit && hit->wf != callee) hit = hit->parent;
    if (!hit) return {};
    std::string path = callee->name;
    for (const CallNode* c = &n; ; c = c->parent) {
        if (c->wf) path = c->wf->name + ">" + path;
        if (c == hit) return path;
    }
}

class CallTask {
public:
    virtual ~CallTask() = default;
    const CallNode* owner = nullptr;   // the scope that started it (outlives it: see drain)
    CallNode        node;              // this call's chain frame; on the chain of all it starts
    CancelToken     token;
protected:
    friend class CallPool;
    virtual void execute() = 0;         // run it; must not throw
    virtual void never_ran() = 0;       // cancelled before it started (pool mutex held)
private:
    enum class State { Queued, Running, Done };
    State state_ = State::Queued;
};
using CallTaskPtr = std::shared_ptr<CallTask>;

class CallPool {
public:
    // `on_thread` runs once on each pool thread (SEH translator, stack reserve).
    CallPool(int threads, size_t max_queue, void (*on_thread)() = nullptr)
        : want_(std::max(1, threads)), max_queue_(max_queue), on_thread_(on_thread) {}
    ~CallPool() { stop_threads(); }
    CallPool(const CallPool&) = delete;
    CallPool& operator=(const CallPool&) = delete;

    // Queue `t` (owner + node.parent set). A full queue runs it right here: that
    // is the back-pressure, the backlog stays bounded.
    void start(const CallTaskPtr& t) {
        bool here = false;
        {
            std::lock_guard<std::mutex> lk(mu_);
            live_.push_back(t);
            live_n_.store(live_.size(), std::memory_order_relaxed);
            if (q_.size() < max_queue_ && ensure_threads_locked_()) {
                q_.push_back(t);
            } else {
                t->state_ = CallTask::State::Running;
                here = true;
            }
        }
        if (here) run_(t);
        else cv_.notify_one();
    }
    // An already finished task (a refused call).
    static void finished(CallTask& t) { t.state_ = CallTask::State::Done; }

    void wait(const CallTaskPtr& t) {
        std::unique_lock<std::mutex> lk(mu_);
        if (t->state_ == CallTask::State::Queued) {
            unqueue_locked_(t.get());
            t->state_ = CallTask::State::Running;
            lk.unlock();
            run_(t);
            return;
        }
        done_.wait(lk, [&] { return t->state_ == CallTask::State::Done; });
    }
    bool ready(const CallTask& t) const {
        std::lock_guard<std::mutex> lk(mu_);
        return t.state_ == CallTask::State::Done;
    }
    void cancel(const CallTaskPtr& t) {
        std::lock_guard<std::mutex> lk(mu_);
        if (t->state_ == CallTask::State::Done) return;
        // Its own descendants first: their chains run through t->node.
        if (t->state_ == CallTask::State::Running) cancel_under_locked_(&t->node);
        cancel_one_locked_(t);
    }
    // Cancel + wait out everything started (directly or not) under `scope`. Call
    // before `scope` dies, on every path. Free when no async call is live.
    void drain(const CallNode* scope) {
        if (live_n_.load(std::memory_order_relaxed) == 0) return;
        std::unique_lock<std::mutex> lk(mu_);
        cancel_under_locked_(scope);
        done_.wait(lk, [&] {
            for (auto& l : live_) if (l->owner == scope) return false;
            return true;
        });
    }
    // Join the pool threads; they restart on the next start(). No task may be live.
    void stop_threads() {
        std::vector<std::thread> th;
        { std::lock_guard<std::mutex> lk(mu_); stop_ = true; th.swap(threads_); }
        cv_.notify_all();
        for (auto& t : th) t.join();
        std::lock_guard<std::mutex> lk(mu_);
        stop_ = false;
    }
    size_t live() const { return live_n_.load(std::memory_order_relaxed); }

private:
    bool ensure_threads_locked_() {
        while ((int)threads_.size() < want_) {
            try { threads_.emplace_back([this] { loop_(); }); }
            catch (const std::system_error&) { break; }
        }
        return !threads_.empty();
    }
    void loop_() {
        if (on_thread_) on_thread_();
        for (;;) {
            CallTaskPtr t;
            {
                std::unique_lock<std::mutex> lk(mu_);
                cv_.wait(lk, [&] { return stop_ || !q_.empty(); });
                if (q_.empty()) return;
                t = std::move(q_.front());
                q_.pop_front();
                t->state_ = CallTask::State::Running;
            }
            run_(t);
        }
    }
    void run_(const CallTaskPtr& t) {
        t->execute();
        {
            std::lock_guard<std::mutex> lk(mu_);
            finish_locked_(t.get());
        }
        done_.notify_all();
    }
    void finish_locked_(CallTask* t) {
        t->state_ = CallTask::State::Done;
        live_.erase(std::find_if(live_.begin(), live_.end(), [&](auto& l) { return l.get() == t; }));
        live_n_.store(live_.size(), std::memory_order_relaxed);
    }
    void unqueue_locked_(CallTask* t) {
        auto it = std::find_if(q_.begin(), q_.end(), [&](auto& l) { return l.get() == t; });
        if (it != q_.end()) q_.erase(it);
    }
    void cancel_one_locked_(CallTaskPtr t) {
        t->token.cancelled.store(true, std::memory_order_relaxed);
        if (t->state_ != CallTask::State::Queued) return;
        unqueue_locked_(t.get());
        t->never_ran();
        finish_locked_(t.get());
        done_.notify_all();
    }
    // Every live task whose owner chain passes through `scope`. The chains are
    // readable: a live task's owners are alive (drain).
    void cancel_under_locked_(const CallNode* scope) {
        std::vector<CallTaskPtr> hit;
        for (auto& l : live_)
            for (const CallNode* c = l->owner; c; c = c->parent)
                if (c == scope) { hit.push_back(l); break; }
        for (auto& h : hit) cancel_one_locked_(h);
    }

    const int                want_;
    const size_t             max_queue_;
    void (*const             on_thread_)();
    mutable std::mutex       mu_;
    std::condition_variable  cv_, done_;
    std::deque<CallTaskPtr>  q_;
    std::vector<CallTaskPtr> live_;      // queued + running
    std::atomic<size_t>      live_n_{0};
    std::vector<std::thread> threads_;
    bool                     stop_ = false;
};

// RAII for drain(): the scope's async calls end before the scope does, also when
// it unwinds. finish() = the early, explicit form.
struct CallDrain {
    CallPool&       pool;
    const CallNode* scope;
    CallDrain(CallPool& p, const CallNode* s) : pool(p), scope(s) {}
    void finish() { if (scope) { pool.drain(scope); scope = nullptr; } }
    ~CallDrain() { finish(); }
    CallDrain(const CallDrain&) = delete;
    CallDrain& operator=(const CallDrain&) = delete;
};

} // namespace xi::wf
