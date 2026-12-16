#pragma once
//
// xi_heartbeat.hpp — the FE's read side of the backend's heartbeat file, and the decision
// whether a serving backend is alive. Pure (no I/O, no clock), so it is unit-tested.
//
// The file (written by backend/src/service_heartbeat.cpp) is one of
//
//     <counter>
//     <counter> busy <budget_ms> <command>\n
//
// The counter goes up about once per second from the backend's serving loop. That loop also
// runs the commands, and one of them may take longer than the stale window (it waits for the
// runs to end, a camera reconnects, a compiler runs). Then the backend writes the second form
// once: no more beats for at most `budget_ms`. Past that the command has overrun and the
// backend counts as wedged like any other. An older backend never writes it; an older FE
// reads the first number and sees one more beat.
//
#include <algorithm>
#include <cstdint>
#include <sstream>
#include <string>

namespace xi {

struct Heartbeat {
    long long   counter = -1;     // -1: file missing or unreadable ("no advance")
    int64_t     budget_ms = 0;    // > 0: busy with `command`
    std::string command;
};

inline Heartbeat parse_heartbeat(const std::string& text) {
    Heartbeat h;
    std::istringstream in(text);
    if (!(in >> h.counter)) { h.counter = -1; return h; }
    std::string busy, command;
    int64_t budget = 0;
    // Without its newline the line is half written: the next read has all of it.
    if (!text.empty() && text.back() == '\n' && in >> busy >> budget >> command && busy == "busy" && budget > 0) {
        h.budget_ms = budget;
        h.command = command;
    }
    return h;
}

// One per backend process.
class HeartbeatMonitor {
public:
    // Feed what was read at `now_ms` (a monotonic clock). False: wedged, kill it.
    bool alive(const Heartbeat& h, int64_t now_ms, int64_t stale_ms) {
        if (!armed_ || h.counter != last_.counter) { armed_ = true; last_ = h; since_ms_ = now_ms; }
        else if (h.budget_ms > 0) last_ = h;   // the rest of a half-written line
        return now_ms - since_ms_ <= (std::max)(stale_ms, last_.budget_ms);
    }
    // The command it is busy with, "" = none.
    const std::string& command() const { return last_.command; }
    int64_t budget_ms() const { return last_.budget_ms; }

private:
    bool      armed_ = false;
    Heartbeat last_;
    int64_t   since_ms_ = 0;
};

}  // namespace xi
