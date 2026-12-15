#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_workflow.hpp>
#include <chrono>
#include <thread>

// The loader wants a `main`, even when the workflows block never routes to it.
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }

XI_WORKFLOW(insp, XI_IN(i64, id)) {
    xi::use("op").process(wf.in);
    std::this_thread::sleep_for(std::chrono::milliseconds(15));
    xi::ScriptPackBuilder b;
    b.add_i64("id", *wf.in.get_i64("id"));
    b.add_i64("$seq", (int64_t)xi::run_id());
    xi::use("sink").push(b.seal());
    xi::ok(1);
}
