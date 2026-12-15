#pragma once
//
// xi_wf_node.hpp — one frame of the workflow call chain (P2b-3): a triggered run
// (parent == nullptr) or a xi::workflow(..).call made from it. Kept apart from
// xi_wf_call.hpp because every run context embeds one.
//
#include <atomic>
#include <condition_variable>
#include <cstdint>

namespace xi::wf {

struct WorkflowRt;
class CallTask;

// The async calls of one frame (CallPool's bookkeeping; everything but `own` is
// guarded by the pool mutex). It belongs to the frame, not to its value: a copied
// frame starts with none.
struct ScopeTasks {
    std::atomic<uint32_t>   own{0};          // unfinished calls THIS frame started; the pool's last access to a frame
    uint32_t                run  = 0;        // root frame: every unfinished call of the run
    CallTask*               head = nullptr;  // root frame: their list
    std::condition_variable done;            // root frame: one of them finished
    ScopeTasks() = default;
    ScopeTasks(const ScopeTasks&) noexcept {}
    ScopeTasks& operator=(const ScopeTasks&) noexcept { return *this; }
};

struct CallNode {
    WorkflowRt*              wf        = nullptr;   // immortal per name
    const CallNode*          parent    = nullptr;   // the caller; outlives this frame
    const std::atomic<bool>* cancelled = nullptr;   // a call_async frame: its cancel flag
    int                      wd_slot   = -1;        // root frame: the run's watchdog slot
    const void*              lane      = nullptr;   // root frame: the dispatch lane it runs on (identity only)
    mutable ScopeTasks       tasks;
};

inline const CallNode& root_of(const CallNode& n) {
    const CallNode* c = &n;
    while (c->parent) c = c->parent;
    return *c;
}

// Is this frame part of a cancelled async call?
inline bool chain_cancelled(const CallNode& n) {
    for (const CallNode* c = &n; c; c = c->parent)
        if (c->cancelled && c->cancelled->load(std::memory_order_relaxed)) return true;
    return false;
}

} // namespace xi::wf
