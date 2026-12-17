#pragma once
//
// xi_log_keep.hpp — keeps the log of the last backends. The supervisor empties the backend
// log before every start; this moves the old one aside first. Portable, header only.
//
#include <algorithm>
#include <filesystem>
#include <iterator>
#include <string>
#include <system_error>
#include <utility>

namespace xi {

inline constexpr int kKeptLogs = 5;

// Renames `log` to `log`.1 ... .5: a free number, else the one written longest ago (so the
// newest is the one with the newest file time, not the highest number). One rename and no
// shifting: whatever fails, the other kept logs are as they were.
// Best effort, never throws. Returns the new name, "" = nothing was kept: the log is empty
// (a start that failed) or not a plain file, or somebody has it open. The caller empties
// `log` itself in any case.
inline std::string keep_log(const std::string& log) {
    try {
        namespace fs = std::filesystem;
        std::error_code ec;
        if (!fs::is_regular_file(fs::symlink_status(log, ec)) || fs::file_size(log, ec) == 0 || ec) return {};
        std::pair<fs::file_time_type, std::string> slot[kKeptLogs];
        for (int i = 0; i < kKeptLogs; ++i) {
            slot[i].second = log + "." + std::to_string(i + 1);
            slot[i].first = fs::last_write_time(slot[i].second, ec);
            if (ec) slot[i].first = (fs::file_time_type::min)();   // free
        }
        std::sort(std::begin(slot), std::end(slot));
        for (auto& s : slot) {   // a reader can hold one of them open
            fs::rename(log, s.second, ec);
            if (!ec) return s.second;
        }
    } catch (...) {}
    return {};
}

} // namespace xi
