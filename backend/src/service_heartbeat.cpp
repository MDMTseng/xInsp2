//
// service_heartbeat.cpp — the heartbeat file the FE supervisor polls (--heartbeat-file;
// fe/include/xi/xi_heartbeat.hpp reads it, docs/internals/fe-be.md "Liveness detection").
//
// The beats come from the serving loop only (a turn of it, or a command that is done), so a
// wedged loop stops them. The loop also runs the commands. When one takes longer than a second, a helper thread writes ONCE that the
// loop is busy with it, and for how long that can be normal. It never beats: a command that
// does not come back is past its deadline some time, and the FE then kills the process.
//
#include <algorithm>
#include <condition_variable>
#include <cstdio>
#include <filesystem>
#include <mutex>
#include <string>
#include <string_view>
#include <thread>

#include "service_cmds.hpp"
#include <xi/xi_clock.hpp>

namespace {
struct Beat {
    std::mutex mu;
    std::condition_variable cv;
    std::string path;
    unsigned long long counter = 0;
    std::string command;        // "" = none is running
    int64_t started = 0, budget = 0;
    bool told = false, overrun = false, quit = false;
    int64_t plain_budget = 60000;
    std::thread helper;

    int64_t beat_at = 0;

    // Under mu. A reader never sees half of it. False: not written (on Windows: the FE had the
    // file open); the caller tries again. Nothing is flushed to the disk: it is only for now.
    bool write(const std::string& tail) {
        const std::filesystem::path to(path), tmp(path + ".tmp");
        FILE* f = std::fopen(tmp.string().c_str(), "wb");
        if (!f) return false;
        const bool ok = std::fprintf(f, "%llu%s\n", counter + 1, tail.c_str()) > 0;
        std::error_code ec;
        if (std::fclose(f) != 0 || !ok) return false;
        std::filesystem::rename(tmp, to, ec);
        if (ec) return false;
        ++counter;
        beat_at = xi::mono_ms();
        return true;
    }
    void watch() {
        std::unique_lock<std::mutex> lk(mu);
        while (!quit) {
            cv.wait_for(lk, std::chrono::milliseconds(500));
            if (quit || command.empty()) continue;
            const int64_t ran = xi::mono_ms() - started;
            if (!told && ran >= 1000)
                told = write(" busy " + std::to_string((std::max<int64_t>)(1, budget - ran)) + " " + command);
            if (!overrun && ran > budget) {
                overrun = true;
                std::fprintf(stderr, "[xinsp2] ERROR: command '%s' has run for %lld ms, longer than its deadline\n",
                             command.c_str(), (long long)ran);
                std::fflush(stderr);
            }
        }
    }
};
Beat& beat_() { static Beat* b = new Beat(); return *b; }   // never destroyed: the helper may outlive main()

// How long a command can take and still be fine. 50 s is what the host itself waits for runs,
// and again for plugin notices, before it refuses the command (quiesce_dispatch_for_lifecycle_op_).
int64_t budget_of_(std::string_view name, int64_t plain) {
    for (auto n : {"compile_and_load", "open_project", "create_project", "discard_working_copy", "recompile_project_plugin",
                   "rebuild_plugins", "export_project_plugin", "rescan_plugins"})
        if (name == n) return 900000;   // runs a compiler, perhaps once per plugin
    for (auto n : {"set_instance_def", "clear_override", "rollback", "prepare_instance", "commit_group", "accept_partial_commit",
                   "create_instance", "remove_instance", "rename_instance", "save_instance_config", "save_project",
                   "load_project", "close_project", "commit_working_copy", "set_mode", "shutdown"})
        if (name == n) return (std::max<int64_t>)(180000, plain);   // two such waits, and the work
    return plain;
}
} // namespace

void heartbeat_start_(const std::string& path, int plain_budget_ms) {
    if (path.empty()) return;
    auto& b = beat_();
    b.path = path;
    if (plain_budget_ms > 0) b.plain_budget = plain_budget_ms;
    heartbeat_();   // at once, so that the FE sees it early
    b.helper = std::thread([&b] { b.watch(); });
}

void heartbeat_() {
    auto& b = beat_();
    if (b.path.empty()) return;
    std::lock_guard<std::mutex> lk(b.mu);
    b.write("");
}

void heartbeat_stop_() {
    auto& b = beat_();
    { std::lock_guard<std::mutex> lk(b.mu); b.quit = true; }
    b.cv.notify_all();
    if (b.helper.joinable()) b.helper.join();
}

CommandDeadline::CommandDeadline(std::string_view name) {
    auto& b = beat_();
    if (b.path.empty()) return;
    std::lock_guard<std::mutex> lk(b.mu);
    b.command = name;
    b.started = xi::mono_ms();
    b.budget = budget_of_(name, b.plain_budget);
    b.told = b.overrun = false;
}

CommandDeadline::~CommandDeadline() {
    auto& b = beat_();
    if (b.path.empty()) return;
    std::lock_guard<std::mutex> lk(b.mu);
    b.command.clear();
    // After a long one the 15 s window counts again. And a client can send many short ones in
    // one go, which run before the loop comes round: each that is done is a sign of life.
    if (b.told || xi::mono_ms() - b.beat_at >= 1000) b.write("");
}
