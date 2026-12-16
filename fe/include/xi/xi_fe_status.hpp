#pragma once
//
// xi_fe_status.hpp — the FE supervisor's authoritative status, rendered as JSON.
//
// The VS Code extension (attach mode) and any operator HMI can't ask the FE
// anything directly — the FE has no WS client/server (it stays dependency-light;
// see docs/internals/fe-be.md). Before this, the UI inferred "backend down ->
// line safe" purely from a WebSocket *disconnect*, which can't distinguish a
// transient respawn from a latched RespawnLimitExceeded, can't show the death
// reason or respawn budget, and says nothing about the comms gateway (the
// gateway was removed 2026-05; the comms fields in FeStatus are inert/reserved
// for wire-format stability — see comms_enabled / comms_state below).
//
// The FE instead publishes its true state to a small JSON **status file** that it
// rewrites (atomically) on every transition. A reader polls/watches the file. A
// file — not a socket — keeps the FE thin and mirrors the BE's heartbeat-file
// pattern; crash-history.jsonl is its append-only sibling (the timeline), this is
// the live snapshot.
//
// This header is the PURE renderer (FeStatus::render()) so it can be unit-tested.
// The atomic file swap is the only platform-specific bit and lives in fe_main.cpp.
//
// Portable: <string>/<cstdint> + json_escape from xi_crash_history.hpp. No Win32.
//
#include <cstdint>
#include <string>
#include <vector>

#include <xi/xi_crash_history.hpp>   // xi::json_escape
#include <xi/xi_be_exit.hpp>

namespace xi {

// The FE's live state snapshot. Mutated in place by the supervisor at each
// transition, then render()'d to the status file. Field semantics mirror the
// supervisor's own variables (state, RespawnTracker.consecutive, etc.).
struct FeStatus {
    // "starting" (spawned, not yet serving) | "healthy" (serving)
    // | "degraded" (up and repairable, but it does not inspect: `reason` says whether the
    //   project did not open or the script did not load; see be_health for a line that runs)
    // | "down" (backend died; recovering, or latched if the respawn cap tripped)
    // | "stopped" (FE shutting down). Driving the production line to a safe state
    // on a "down" transition is a comms plugin's own sidecar, not the FE.
    std::string state        = "starting";
    std::string reason;              // death/classification reason while not healthy, else ""
    bool        latched      = false;// RespawnLimitExceeded -> awaiting manual restart
    int         consecutive  = 0;    // consecutive BE failures since last recovery
    int         respawn_max  = 0;    // the cap
    int         backend_pid  = 0;    // current BE pid (0 if none)
    int         port         = 0;
    bool        working_copy = false;
    // INERT/reserved wire-compat fields — the out-of-process comms gateway was
    // removed 2026-05. The FE never sets these; they are always false/"" at runtime.
    // Retained byte-for-byte in render() for JSON wire-format stability (the VS Code
    // extension may parse the "comms" object; test_qa_edge.cpp:257 exercises them).
    bool        comms_enabled = false;
    std::string comms_state;         // always "" now; was "up"|"down"|"gaveup" (disabled)
    // The most recent death's forensics (empty until the first death).
    bool           has_last_event = false;
    BeExitEvent    last_event;
    std::string crash_history;       // path to the JSONL timeline (for the UI)
    int64_t     ts_ms = 0;           // when this snapshot was written

    // BE canonical health, mirrored from the backend's health-file (schema
    // xi.health/1 top-level, via xi_be_health.hpp). The FE reflects it WITHOUT
    // holding the single WS client slot (docs/internals/fe-be.md). These are the
    // BE's own view of itself (running/degraded/fault …), distinct from the FE's
    // process-level `state` above (starting/healthy/down/stopped). `has_be_health`
    // is false until the FE has read a valid mirror -> rendered as null.
    bool        has_be_health = false;
    std::string be_state;            // boot|project_loaded|running|degraded|draining|fault
    int64_t     be_since_ms = 0;     // wall-ms the BE entered be_state
    std::string be_last_reason;      // plugin_fault|compile_error|watchdog_trip|source_off|...|""
    std::string be_component;        // the instance / source / script the reason is about
    std::vector<std::string> be_sources_off;   // sources that make no frames now, for whatever reason
    // A command that keeps the backend's serving loop busy ("" = none): why a UI gets no answer.
    std::string busy_command;
    int64_t     busy_until_ms = 0;   // wall ms: after that the FE takes it for a hang

    void set_event(const BeExitEvent& ev) { last_event = ev; has_last_event = true; }

    // Update the mirrored BE health; returns true if anything changed (so the
    // supervisor only re-publishes the status file on a real transition, keeping
    // the FE write lifecycle-rate too).
    bool set_be_health(const std::string& state, int64_t since_ms,
                       const std::string& reason, const std::string& component = {},
                       const std::vector<std::string>& sources_off = {}) {
        if (has_be_health && be_state == state && be_since_ms == since_ms &&
            be_last_reason == reason && be_component == component && be_sources_off == sources_off)
            return false;
        has_be_health  = true;
        be_state       = state;
        be_since_ms    = since_ms;
        be_last_reason = reason;
        be_component   = component;
        be_sources_off = sources_off;
        return true;
    }

    std::string render() const {
        std::string o = "{";
        o += "\"schema\":1";
        o += ",\"ts_ms\":" + std::to_string(static_cast<long long>(ts_ms));
        o += ",\"state\":\"" + json_escape(state) + "\"";
        o += ",\"reason\":\"" + json_escape(reason) + "\"";
        o += ",\"latched\":" + std::string(latched ? "true" : "false");
        o += ",\"consecutive\":" + std::to_string(consecutive);
        o += ",\"respawn_max\":" + std::to_string(respawn_max);
        o += ",\"backend_pid\":" + std::to_string(backend_pid);
        o += ",\"port\":" + std::to_string(port);
        o += ",\"working_copy\":" + std::string(working_copy ? "true" : "false");
        o += ",\"comms\":{\"enabled\":" + std::string(comms_enabled ? "true" : "false");
        o += ",\"state\":\"" + json_escape(comms_state) + "\"}";
        o += ",\"crash_history\":\"" + json_escape(crash_history) + "\"";
        // BE canonical health mirror (null until the FE has read a valid one).
        if (has_be_health) {
            o += ",\"be_health\":{";
            o += "\"state\":\"" + json_escape(be_state) + "\"";
            o += ",\"since_ms\":" + std::to_string(static_cast<long long>(be_since_ms));
            o += ",\"last_reason\":\"" + json_escape(be_last_reason) + "\"";
            o += ",\"component\":\"" + json_escape(be_component) + "\"";
            o += ",\"sources_off\":[";
            for (size_t i = 0; i < be_sources_off.size(); ++i)
                o += (i ? ",\"" : "\"") + json_escape(be_sources_off[i]) + "\"";
            o += "]";
            o += "}";
        } else {
            o += ",\"be_health\":null";
        }
        if (busy_command.empty()) o += ",\"busy\":null";
        else o += ",\"busy\":{\"command\":\"" + json_escape(busy_command) + "\",\"until_ms\":" +
                  std::to_string(static_cast<long long>(busy_until_ms)) + "}";
        if (has_last_event) {
            const BeExitEvent& e = last_event;
            o += ",\"last_event\":{";
            o += "\"reason\":\"" + std::string(to_string(e.reason)) + "\"";
            o += ",\"rc\":" + std::to_string(e.backend_rc);
            o += ",\"exception\":\"" + json_escape(e.exception_name) + "\"";
            o += ",\"module\":\""    + json_escape(e.faulting_module) + "\"";
            o += ",\"phase\":\""     + json_escape(e.last_phase) + "\"";
            o += ",\"report\":\""    + json_escape(e.report_path) + "\"";
            o += ",\"dump\":\""      + json_escape(e.dump_path) + "\"";
            o += ",\"ts_ms\":" + std::to_string(static_cast<long long>(e.ts_ms));
            o += "}";
        } else {
            o += ",\"last_event\":null";
        }
        o += "}";
        return o;
    }
};

} // namespace xi
