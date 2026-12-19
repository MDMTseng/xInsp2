#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
#include <chrono>
#include <thread>
static xi::Param<int> work_ms{"work_ms", 20, {0, 1000}};
static xi::Param<int> ask_cam{"ask_cam", 0, {0, 1}};   // the run enters the source plugin
static xi::Param<int> off{"off", 0, {0, 2}};           // the script switches the output off; 2: and on again
XI_SCRIPT_EXPORT
void xi_inspect_entry(int64_t frame) {
    if (work_ms > 0) std::this_thread::sleep_for(std::chrono::milliseconds((int)work_ms + (frame % 5 == 0 ? 20 : 0)));
    if (ask_cam) {
        xi::ScriptPackBuilder q;
        q.add_str("command", "get_status");
        xi::use("cam").process(q.seal());
    }
    if (off) xi::use("plc").exchange(R"({"command":"disable"})");
    if (off == 2) {
        std::this_thread::sleep_for(std::chrono::milliseconds(5));   // the host is in get_def() now
        xi::use("plc").exchange(R"({"command":"enable"})");
    }
    xi::ScriptPackBuilder b;
    b.add_i64("$seq", (int64_t)xi::run_id());
    xi::use("plc").push(b.seal());
    xi::result(1, "ok");
}
