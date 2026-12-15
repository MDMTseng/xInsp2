#pragma once
//
// xi_wf_node.hpp — one frame of the workflow call chain (P2b-3): a triggered run
// (parent == nullptr) or a xi::workflow(..).call made from it. Kept apart from
// xi_wf_call.hpp because every run context embeds one.
//
namespace xi::wf {

struct WorkflowRt;
struct CallNode {
    WorkflowRt*     wf     = nullptr;   // immortal per name
    const CallNode* parent = nullptr;   // the caller; outlives this frame
};

} // namespace xi::wf
