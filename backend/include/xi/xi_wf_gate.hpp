#pragma once
//
// xi_wf_gate.hpp — HOST side: the admission half of the workflow-scoped commit
// barrier (production-ready-core.md §1.2, P2b-3). Engine-free, unit-tested in
// test_workflows.cpp; WorkflowBarrier (service_dispatch.cpp) drives it.
//
// The barrier holds the workflows whose traces touch the commit's targets. A
// workflow OUTSIDE that set is free to run, so it must be impossible for its runs
// to reach a target, or the body of a held workflow, while the commit is going on.
// Both are visible as a trace bit that is not set yet:
//   * the first use() of an instance by a workflow (WorkflowRt::trace),
//   * the first call of a workflow by a workflow   (WorkflowRt::callees).
// Every bit is set under THIS mutex, and the barrier computes the held set under
// it too. So a first use / call is ordered either before the scan (the barrier
// sees it, holds the workflow and drains the run) or after it (the run waits
// here until the commit is done, and then sees only the new definitions).
//
// Steady state costs one relaxed load + branch per chain frame; the mutex is taken
// once per (workflow, instance) and (workflow, callee).
//
// No deadlock: a waiting run holds no plugin CallScope and no host lock (use() and
// call() are entered from script code only), and the barrier only drains HELD runs,
// which never wait here. What the host cannot see is a lock the SCRIPT holds across
// a use(): parked() tells the barrier that a run waits while its drain makes no
// progress, and it then falls back to the global barrier.
//
#include <algorithm>
#include <condition_variable>
#include <cstdint>
#include <mutex>
#include <utility>
#include <vector>

#include "xi_wf_node.hpp"
#include "xi_workflow_table.hpp"

namespace xi::wf {

class CommitGate {
public:
    static CommitGate& instance() { static CommitGate* g = new CommitGate(); return *g; }

    // The run of `n` is about to enter instance `idx`. Records it in the trace of
    // every workflow on the chain (their runs depend on it). May wait for a commit.
    // false = that commit failed half way: do not enter the instance.
    bool use(const CallNode& n, uint32_t idx) {
        if (idx == TraceIndex::kNone) return true;
        for (const CallNode* c = &n; c; c = c->parent)
            if (c->wf && !c->wf->trace.has(idx)) return first_(n, idx, nullptr);
        return true;
    }
    // ... is about to run `callee`. Same contract.
    bool call(const CallNode& n, const WorkflowRt* callee) {
        for (const CallNode* c = &n; c; c = c->parent)
            if (c->wf && !c->wf->callees.has(callee->index)) return first_(n, callee->index, callee);
        return true;
    }

    // ---- barrier side (one at a time) ----
    // Close the gate for `targets` (trace indices) and the workflows `scan()`
    // returns; `scan` runs under the gate mutex. The held set only grows until
    // release(). Returns whether it grew.
    template <class Scan>
    bool close(std::vector<uint32_t> targets, Scan&& scan) {
        bool grew = false;
        {
            std::lock_guard<std::mutex> lk(mu_);
            active_ = true;
            targets_ = std::move(targets);
            for (const WorkflowRt* w : scan())
                if (!held_(w)) { held_set_.push_back(w); grew = true; }
        }
        cv_.notify_all();   // a waiting run may belong to a newly held workflow: it must finish
        return grew;
    }
    // The commit failed half way: from now on nothing that waits (or comes) gets in.
    void refuse() {
        { std::lock_guard<std::mutex> lk(mu_); refuse_ = true; }
        cv_.notify_all();
    }
    void release() {
        {
            std::lock_guard<std::mutex> lk(mu_);
            for (auto& d : deferred_) note_(*d.wf, d.idx, d.call);
            deferred_.clear();
            targets_.clear();
            held_set_.clear();
            active_ = refuse_ = false;
        }
        cv_.notify_all();
    }
    int parked() const { std::lock_guard<std::mutex> lk(mu_); return parked_; }

    // Called under the gate mutex around a wait (the service suspends the run's
    // watchdog deadline). Set once at startup.
    void (*on_park)(const CallNode& root, bool begin) = nullptr;

private:
    struct Deferred { WorkflowRt* wf; uint32_t idx; bool call; };

    bool held_(const WorkflowRt* w) const {
        return std::find(held_set_.begin(), held_set_.end(), w) != held_set_.end();
    }
    // An index past the trace capacity is not told apart from others: blocked.
    bool blocked_(const WorkflowRt* w, uint32_t idx, const WorkflowRt* callee) const {
        if (!w || held_(w)) return false;
        if (idx >= TraceSet::kBits) return true;
        return callee ? held_(callee) : std::find(targets_.begin(), targets_.end(), idx) != targets_.end();
    }
    static void note_(WorkflowRt& w, uint32_t idx, bool call) {
        if (call) w.callees.note(idx);
        else w.note_use(idx);
    }
    bool first_(const CallNode& n, uint32_t idx, const WorkflowRt* callee) {
        std::unique_lock<std::mutex> lk(mu_);
        const CallNode& root = root_of(n);
        if (active_ && blocked_(root.wf, idx, callee)) {
            ++parked_;
            if (on_park) on_park(root, true);
            cv_.wait(lk, [&] { return !active_ || refuse_ || !blocked_(root.wf, idx, callee); });
            if (on_park) on_park(root, false);
            --parked_;
            if (active_ && blocked_(root.wf, idx, callee)) return false;   // refused
        }
        for (const CallNode* c = &n; c; c = c->parent) {
            if (!c->wf) continue;
            // A held run going through a workflow that is NOT held: setting that
            // workflow's bit now would open the fast path to its other runs.
            if (active_ && blocked_(c->wf, idx, callee)) deferred_.push_back({c->wf, idx, callee != nullptr});
            else note_(*c->wf, idx, callee != nullptr);
        }
        return true;
    }

    mutable std::mutex             mu_;
    std::condition_variable        cv_;
    bool                           active_ = false, refuse_ = false;
    int                            parked_ = 0;
    std::vector<uint32_t>          targets_;
    std::vector<const WorkflowRt*> held_set_;
    std::vector<Deferred>          deferred_;
};

} // namespace xi::wf
