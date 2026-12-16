#pragma once
//
// xi_heartbeat.hpp — the FE's read side of the backend's heartbeat file, and the decision
// whether a serving backend is alive. Pure (no I/O, no clock), so it is unit-tested.
//
// The file (written by backend/src/service_heartbeat.cpp) is one of
//
//     <counter>\n
//     <counter> busy <budget_ms> <command>\n
//
// and is replaced as a whole (an older backend writes the number without a newline, in place).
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
    bool        whole = false;    // the line has its end
};

inline Heartbeat parse_heartbeat(const std::string& text) {
    Heartbeat h;
    std::istringstream in(text);
    if (!(in >> h.counter)) { h.counter = -1; return h; }
    std::string busy, command;
    int64_t budget = 0;
    h.whole = text.back() == '\n';
    if (h.whole && in >> busy >> budget >> command && busy == "busy" && budget > 0) {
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
        // What cannot be read is no beat, and takes nothing back: the last one counts, with its
        // deadline. The number can only go down when the file of the process before was still
        // there, or when an older backend had written half of it.
        const bool valid = h.counter >= 0 && (h.counter >= last_.counter || h.whole);
        if (!armed_) { armed_ = true; since_ms_ = now_ms; if (valid) last_ = h; }
        else if (valid && h.counter != last_.counter) { last_ = h; since_ms_ = now_ms; }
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
