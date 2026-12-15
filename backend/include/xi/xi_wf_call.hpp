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
//     waiting thread, so a waiter only ever waits for a RUNNING task. A poll of
//     ready() from inside an async call (on its pool thread or on a helper the call
//     started and waits for) adds a thread when every other one is busy.
//   * cancel() reaches one task and what it started itself, nothing else — also
//     what it starts afterwards: a child of a cancelled task never runs.
//   * start() never runs the task on the caller: past max_per_run unfinished calls
//     of one run it refuses, so the backlog stays bounded and the caller knows.
// One mutex guards all task state; it is never held while a task runs or gives up
// its input. Each run keeps its own list of tasks, so a run pays for its own calls
// only: a scope that started none drains with one load of its own counter.
//
// Completion is published by the release decrement of the owner's ScopeTasks::own,
// the last thing the pool does to a scope; drain() reads it with acquire.
//
#include <algorithm>
#include <atomic>
#include <condition_variable>
#include <cstddef>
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
    virtual void never_ran() = 0;       // cancelled before it started
private:
    enum class State { Idle, Queued, Running, Ending, Done };   // Ending: cancelled, never_ran() pending
    State                     state_ = State::Idle;
    const CallNode*           root_  = nullptr;
    std::shared_ptr<CallTask> self_;                          // while unfinished
    CallTask *live_prev_ = nullptr, *live_next_ = nullptr;    // the run's unfinished tasks
    CallTask *q_prev_ = nullptr, *q_next_ = nullptr;          // the queue
};
using CallTaskPtr = std::shared_ptr<CallTask>;

class CallPool {
public:
    enum class Started { Queued, Cancelled, Full };

    // `on_thread` runs once on each pool thread (SEH translator, stack reserve).
    CallPool(int threads, size_t max_per_run, void (*on_thread)() = nullptr)
        : want_(std::max(1, threads)), max_per_run_(max_per_run), on_thread_(on_thread) {}
    ~CallPool() { stop_threads(); }
    CallPool(const CallPool&) = delete;
    CallPool& operator=(const CallPool&) = delete;

    // Queue `t` (owner + node.parent set). Cancelled = the caller's own call was
    // cancelled: `t` is finished through never_ran(). Full = `t` is finished and the
    // caller sets its outcome (it is the only one who knows `t`).
    Started start(const CallTaskPtr& t) {
        t->node.cancelled = &t->token.cancelled;
        Started r = Started::Queued;
        {
            std::lock_guard<std::mutex> lk(mu_);
            t->root_ = &root_of(*t->owner);
            // cancel() marks a task under this mutex: either it finds `t` in the
            // run's list, or `t` finds the mark here.
            if (chain_cancelled(*t->owner)) r = Started::Cancelled;
            else if (t->root_->tasks.run >= max_per_run_ || !ensure_threads_locked_()) r = Started::Full;
            else {
                link_locked_(t);
                push_locked_(t.get());
            }
            if (r != Started::Queued) t->state_ = CallTask::State::Done;
        }
        if (r == Started::Queued) cv_.notify_one();
        else if (r == Started::Cancelled) {
            t->token.cancelled.store(true, std::memory_order_relaxed);
            t->never_ran();
        }
        return r;
    }
    // An already finished task (a refused call).
    static void finished(CallTask& t) { t.state_ = CallTask::State::Done; }

    void wait(const CallTaskPtr& t) {
        std::unique_lock<std::mutex> lk(mu_);
        if (t->state_ == CallTask::State::Done) return;
        if (t->state_ == CallTask::State::Queued) { run_here_(lk, t); return; }
        t->root_->tasks.done.wait(lk, [&] { return t->state_ == CallTask::State::Done; });
    }
    // Never waits for a running call. For a call started inside an async call it makes
    // sure the task can start: the pool threads may all be waiting for this very poll,
    // on whatever thread it runs. With no thread free, one is added (they stay until
    // stop_threads); past the thread cap the poll runs the task itself. A call the run
    // itself started needs none of that: no pool thread waits for the run.
    bool ready(const CallTaskPtr& t) {
        std::unique_lock<std::mutex> lk(mu_);
        if (t->state_ == CallTask::State::Done) return true;
        if (t->state_ == CallTask::State::Queued && inside_async_(*t) && idle_ == 0 && starting_ == 0) {
            if (threads_.size() >= want_ + kExtraThreads || !add_thread_locked_()) {
                run_here_(lk, t);
                return true;
            }
        }
        return false;
    }
    void cancel(const CallTaskPtr& t) {
        Dropped drop;
        {
            std::lock_guard<std::mutex> lk(mu_);
            if (t->state_ != CallTask::State::Queued && t->state_ != CallTask::State::Running) return;
            if (t->state_ == CallTask::State::Running) cancel_under_locked_(&t->node, *t->root_, drop);
            cancel_one_locked_(t.get(), drop);
        }
        finish_dropped_(drop);
    }
    // Cancel + wait out everything started (directly or not) under `scope`. Call
    // before `scope` dies, on every path. One load when `scope` started nothing.
    void drain(const CallNode* scope) {
        if (scope->tasks.own.load(std::memory_order_acquire) == 0) return;
        const CallNode& root = root_of(*scope);
        Dropped drop;
        {
            std::lock_guard<std::mutex> lk(mu_);
            cancel_under_locked_(scope, root, drop);
        }
        finish_dropped_(drop);
        std::unique_lock<std::mutex> lk(mu_);
        root.tasks.done.wait(lk, [&] { return scope->tasks.own.load(std::memory_order_acquire) == 0; });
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
    size_t live() const { std::lock_guard<std::mutex> lk(mu_); return live_n_; }
    size_t threads() const { std::lock_guard<std::mutex> lk(mu_); return threads_.size(); }

private:
    static constexpr size_t kExtraThreads = 64;
    using Dropped = std::vector<CallTaskPtr>;

    // Was `t` started by an async call, directly or not? (Its frames carry a flag.)
    static bool inside_async_(const CallTask& t) {
        for (const CallNode* c = t.owner; c; c = c->parent) if (c->cancelled) return true;
        return false;
    }

    bool add_thread_locked_() {
        try { threads_.emplace_back([this] { loop_(); }); }
        catch (const std::system_error&) { return false; }
        ++starting_;
        return true;
    }
    bool ensure_threads_locked_() {
        while (threads_.size() < want_ && add_thread_locked_()) {}
        return !threads_.empty();
    }
    void loop_() {
        if (on_thread_) on_thread_();
        bool first = true;
        for (;;) {
            CallTaskPtr t;
            {
                std::unique_lock<std::mutex> lk(mu_);
                if (first) { --starting_; first = false; }
                ++idle_;
                cv_.wait(lk, [&] { return stop_ || q_head_; });
                --idle_;
                if (!q_head_) return;
                t = q_head_->self_;
                unqueue_locked_(t.get());
                t->state_ = CallTask::State::Running;
            }
            run_(t);
        }
    }
    void run_here_(std::unique_lock<std::mutex>& lk, const CallTaskPtr& t) {
        unqueue_locked_(t.get());
        t->state_ = CallTask::State::Running;
        lk.unlock();
        run_(t);
    }
    void run_(const CallTaskPtr& t) {
        t->execute();
        std::lock_guard<std::mutex> lk(mu_);
        finish_locked_(t.get());
    }
    // `t` is kept alive by the caller. The owner (and with it the whole run) may be
    // gone the moment `own` drops, so that is the last access to either.
    void finish_locked_(CallTask* t) {
        t->state_ = CallTask::State::Done;
        ScopeTasks& run = t->root_->tasks;
        (t->live_prev_ ? t->live_prev_->live_next_ : run.head) = t->live_next_;
        if (t->live_next_) t->live_next_->live_prev_ = t->live_prev_;
        --run.run;
        --live_n_;
        run.done.notify_all();   // waiters re-check under mu_
        t->self_.reset();
        t->owner->tasks.own.fetch_sub(1, std::memory_order_release);
    }
    void link_locked_(const CallTaskPtr& t) {
        ScopeTasks& run = t->root_->tasks;
        t->self_ = t;
        t->live_next_ = run.head;
        if (run.head) run.head->live_prev_ = t.get();
        run.head = t.get();
        ++run.run;
        ++live_n_;
        t->owner->tasks.own.fetch_add(1, std::memory_order_relaxed);
    }
    void push_locked_(CallTask* t) {
        t->state_ = CallTask::State::Queued;
        t->q_prev_ = q_tail_;
        (q_tail_ ? q_tail_->q_next_ : q_head_) = t;
        q_tail_ = t;
    }
    void unqueue_locked_(CallTask* t) {
        (t->q_prev_ ? t->q_prev_->q_next_ : q_head_) = t->q_next_;
        (t->q_next_ ? t->q_next_->q_prev_ : q_tail_) = t->q_prev_;
        t->q_prev_ = t->q_next_ = nullptr;
    }
    void cancel_one_locked_(CallTask* t, Dropped& drop) {
        t->token.cancelled.store(true, std::memory_order_relaxed);
        if (t->state_ != CallTask::State::Queued) return;
        unqueue_locked_(t);
        t->state_ = CallTask::State::Ending;
        drop.push_back(t->self_);
    }
    // Every unfinished task of the run whose owner chain passes through `scope`. The
    // chains are readable: a live task's owners are alive (drain).
    void cancel_under_locked_(const CallNode* scope, const CallNode& root, Dropped& drop) {
        for (CallTask* l = root.tasks.head; l; l = l->live_next_)
            for (const CallNode* c = l->owner; c; c = c->parent)
                if (c == scope) { cancel_one_locked_(l, drop); break; }
    }
    // never_ran() releases packs and images: outside the mutex.
    void finish_dropped_(Dropped& drop) {
        if (drop.empty()) return;
        for (auto& t : drop) t->never_ran();
        std::lock_guard<std::mutex> lk(mu_);
        for (auto& t : drop) finish_locked_(t.get());
    }

    const size_t             want_;
    const size_t             max_per_run_;
    void (*const             on_thread_)();
    mutable std::mutex       mu_;
    std::condition_variable  cv_;
    CallTask                *q_head_ = nullptr, *q_tail_ = nullptr;
    size_t                   live_n_ = 0;          // queued + running, all runs
    size_t                   idle_ = 0, starting_ = 0;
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
