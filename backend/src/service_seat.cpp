//
// service_seat.cpp — multi-client WS seat POLICY (the transport, xi::ws::Server,
// only tracks WHICH connection holds the Control seat; this TU decides what each
// seat may do). Runs entirely on the WS poll thread — never on the inspection path.
//
//   * Control seat  — exactly one connection (the first while the seat is free, or
//                     whoever claim_control's it). Runs every command: today's
//                     semantics, unchanged.
//   * Observer seat — every other connection. Receives all broadcasts (events, logs,
//                     push frames) and may run read-only commands only: the core
//                     allow-list below, plus exchange_instance for the exchange
//                     commands a plugin's plugin.json lists in `readonly_commands`.
//                     Everything else is refused with an error naming the fix.
//
// Also here: the `claim_control` command, the per-connection `hello`, the seat-change
// notices, the `$conn` tag stamped onto WS-originated exchanges, and the connection-
// close notice to plugins that opted in (`conn_events`). See ws-protocol.md "Seats".
//
#include <atomic>
#include <cstdlib>
#include <mutex>
#include <string>
#include <string_view>
#include <vector>
#include <unordered_set>

#include <yyjson.h>

#include "service_guard.hpp"
#include <xi/xi_plugin_clients.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_ws_server.hpp>

namespace {

// Core commands an observer may run: they only READ (status / listings / health /
// diagnostics) or are session-local (ping/version/claim_control). Anything that
// mutates the project, a script, an instance, the dispatch, the process, or the
// crash-report store is absent on purpose — a new command is control-only until it is
// deliberately added here.
const std::unordered_set<std::string_view> kObserverCmds = {
    "ping", "version", "machine_info", "claim_control",
    "status", "metrics", "dispatch_stats", "image_pool_stats", "recent_errors",
    "crash_reports", "open_project_warnings", "get_health", "get_unsaved", "get_mode", "list_workflows", "toolchain_health",
    "list_params", "list_instances", "list_plugins",
    "get_instance_def", "get_state", "get_plugin_ui", "list_assets", "get_asset", "get_dashboard",
    "subscribe_events", "unsubscribe_events",   // event journal (audit kinds withheld from observers)
};

// The exchange `command` of an exchange_instance request, read with yyjson (the same
// first-key-wins parse the plugins use, so the gate and the plugin agree on which
// command a request carries). Empty when absent / malformed.
std::string exchange_command_(std::string_view args_json) {
    std::string out;
    yyjson_doc* doc = yyjson_read(args_json.data(), args_json.size(), 0);
    if (!doc) return out;
    if (yyjson_val* root = yyjson_doc_get_root(doc)) {
        yyjson_val* cmd = yyjson_obj_get(root, "cmd");
        yyjson_val* c   = cmd ? yyjson_obj_get(cmd, "command") : nullptr;
        if (c && yyjson_is_str(c)) out = yyjson_get_str(c);
    }
    yyjson_doc_free(doc);
    return out;
}

bool plugin_marks_readonly_(const std::string& instance, const std::string& command) {
    if (command.empty()) return false;
    auto inst = xi::InstanceRegistry::instance().find(instance);
    if (!inst) return false;   // script-declared instances declare nothing → control-only
    if (auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get())) return a->is_readonly(command);   // one snapshot
    auto* pi = g_eng.plugin_mgr().find_plugin(inst->plugin_name());
    if (!pi) return false;
    for (auto& c : pi->readonly_commands)
        if (c == command) return true;
    return false;
}

} // namespace

bool seat_observer_cmd_(std::string_view name) { return kObserverCmds.count(name) != 0; }

// Gate: may `conn` run `cmd`? conn 0 (the headless autostart feeding handle_command
// directly, no WS client) is the host itself and always may. On refusal `why` carries
// the client-facing message.
bool seat_allows_(xi::ws::Server& srv, xi::ws::ConnId conn,
                  const xp::ParsedCmd& cmd, bool& readonly, std::string& why) {
    readonly = kObserverCmds.count(cmd.name) != 0;
    if (conn == 0) return true;
    // A plugin (xi.control@1) has no seat: the seat check is waived, the role check
    // and the audit are not. Connection-scoped commands make no sense for it.
    const bool plugin = xi::clients::Registry::is_plugin_conn(conn);
    if (plugin && cmd.name == "set_mode") {
        why = "a plugin cannot change the mode";
        return false;
    }
    if (plugin && (cmd.name == "claim_control" || cmd.name == "subscribe_events" || cmd.name == "unsubscribe_events")) {
        why = cmd.name == "claim_control" ? "a plugin needs no control seat"
                                          : "a plugin subscribes through xi.events@1";
        return false;
    }
    // Host-internal exchange commands ("$conn_closed", ...) are the core's to send: a
    // client (either seat) must never be able to forge one — e.g. to drop another
    // connection's subscriptions.
    if (cmd.name == "exchange_instance") {
        auto command = exchange_command_(cmd.args_json);
        if (command.rfind("$conn", 0) == 0) {
            why = "exchange command names starting with '$conn' are reserved for the host";
            return false;
        }
        auto inst = xp::get_string_field(cmd.args_json, "name");
        readonly = inst && plugin_marks_readonly_(*inst, command);
        if (readonly || plugin || srv.seat_of(conn) == xi::ws::Seat::Control) return true;
        why = "observer seat: exchange_instance '" + command
            + "' is not marked readonly by the plugin (plugin.json readonly_commands); "
              "requires the control seat (claim_control)";
        return false;
    }
    if (readonly || plugin || srv.seat_of(conn) == xi::ws::Seat::Control) return true;
    why = "observer seat: command '" + cmd.name + "' requires the control seat "
          + (srv.control_conn() == 0 ? "(the seat is free — send claim_control)"
                                    : "(held by another connection — send claim_control, force:true to take it)");
    return false;
}

// claim_control {force?: bool} -> {conn, role:"control", previous}
//   Succeeds when the seat is free, already yours, or force:true. force demotes the
//   current controller to observer; everyone is told via a `control_changed` event.
//   Without force on a held seat it fails and nothing changes.
void cmd_claim_control_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
    const xi::ws::ConnId me = srv.current_conn();
    if (me == 0) { send_rsp_err(srv, id, "claim_control needs a WS connection"); return; }
    const bool force = xp::get_bool_field(parsed->args_json, "force", false);
    xi::ws::ConnId prev = 0;
    if (!srv.claim_control(me, force, &prev)) {
        send_rsp_err(srv, id, "control seat held by connection " + std::to_string(prev)
                              + " (pass force:true to take it)");
        return;
    }
    if (prev != me) {   // an actual handover (free→me or demote) — tell everyone
        xp::Event ev; ev.name = "control_changed";
        ev.data_json = "{\"controller\":" + std::to_string(me) + ",\"previous\":" + std::to_string(prev) + "}";
        srv.send_text(ev.to_json());
    }
    send_rsp_ok(srv, id, "{\"conn\":" + std::to_string(me) + ",\"role\":\"control\",\"previous\":"
                         + std::to_string(prev) + "}");
}

// Per-connection hello: the version + THIS connection's id and seat.
void send_hello(xi::ws::Server& srv, xi::ws::ConnId conn, xi::ws::Seat seat) {
    xp::Event e;
    e.name = "hello";
    e.data_json = std::string(R"({"version":")") + XINSP2_VERSION
                + R"(","commit":")" + XINSP2_COMMIT
                + R"(","abi":)" + std::to_string(xi::proto::kWsProtocolAbi) + R"(,"conn":)" + std::to_string(conn)
                + R"(,"role":")" + (seat == xi::ws::Seat::Control ? "control" : "observer")
                + R"(","controller":)" + std::to_string(srv.control_conn())
                + R"(,"mode":")" + mode_name_() + "\"}";
    srv.send_text_to(conn, e.to_json());
}

// A connection went away. Plugins that opted in (`conn_events`) get
// exchange({"command":"$conn_closed","conn":N}) so they can drop its per-connection
// state; if it held the Control seat, tell the remaining observers it is free.
//
// The plugin notice is delivered OFF the WS poll thread: for a non-reentrant plugin
// exchange() is serialized against process() (CallScope), so a long run would otherwise
// stall the poll thread — every connection's I/O and the liveness heartbeat. It runs on
// g_eng.inflight (the detached-worker owner), so lifecycle
// ops that unload plugin DLLs pause + drain it exactly as they do runs. When a launch
// is refused (paused for such an op, at the in-flight cap) the ids stay queued and
// seat_flush_pending_() — called every poll tick — retries; nothing is lost.
static std::mutex                 g_close_mu;
static std::vector<xi::ws::ConnId> g_close_pending;   // guarded by g_close_mu
static std::atomic<bool>          g_close_has{false};
static std::atomic<bool>          g_close_running{false};

static void notify_conn_closed_(xi::ws::ConnId conn) {
    const std::string msg = "{\"command\":\"$conn_closed\",\"conn\":" + std::to_string(conn) + "}";
    for (auto& inst : xi::InstanceRegistry::instance().list()) {
        auto* adapter = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        if (!adapter) continue;
        auto* pi = g_eng.plugin_mgr().find_plugin(inst->plugin_name());
        if (!pi || !pi->conn_events) continue;
        // Same fault boundary as an operator's exchange_instance: a crash is
        // attributed + policy-applied, never escapes the worker.
        (void)guarded_plugin_call(inst->name().c_str(), adapter, inst->plugin_name(),
                                  "exchange()", /*gate_quarantined=*/true,
                                  [&] { inst->exchange(msg); });
    }
}

void seat_flush_pending_() {
    if (!g_close_has.load(std::memory_order_acquire)) return;
    if (g_close_running.exchange(true)) return;          // a flusher is in flight; it re-checks
    const bool ok = g_eng.inflight.launch([] {
        for (;;) {
            std::vector<xi::ws::ConnId> ids;
            {
                std::lock_guard<std::mutex> g(g_close_mu);
                ids.swap(g_close_pending);
                if (ids.empty()) g_close_has.store(false, std::memory_order_release);
            }
            if (ids.empty()) break;
            for (auto id : ids) notify_conn_closed_(id);
        }
        g_close_running.store(false, std::memory_order_release);
    });
    if (!ok) g_close_running.store(false, std::memory_order_release);   // retry next tick
}

void seat_on_close_(xi::ws::Server& srv, xi::ws::ConnId conn, bool was_control) {
    {
        std::lock_guard<std::mutex> g(g_close_mu);
        g_close_pending.push_back(conn);
        g_close_has.store(true, std::memory_order_release);
    }
    seat_flush_pending_();
    if (was_control) {
        xp::Event ev; ev.name = "control_changed";
        ev.data_json = "{\"controller\":0,\"previous\":" + std::to_string(conn) + "}";
        srv.send_text(ev.to_json());
    }
}

// Stamp the originating connection onto an exchange cmd: {"$conn":N,...rest}. Any
// client-supplied top-level "$conn" is REMOVED first, so the plugin sees exactly one
// "$conn" whichever duplicate-key rule its JSON parser uses (yyjson is first-wins,
// nlohmann-style parsers last-wins). No tag for conn 0 (headless / script-side
// exchange); a payload that is not a JSON object passes through. This is the only way
// a plugin learns WHICH client is talking to it; it is a plain JSON field, no ABI change.
std::string seat_tag_exchange_(xi::ws::Server& srv, std::string cmd_json) {
    const xi::ws::ConnId conn = srv.current_conn();
    if (conn == 0) return cmd_json;
    yyjson_doc* doc = yyjson_read(cmd_json.data(), cmd_json.size(), 0);
    if (!doc) return cmd_json;
    std::string out = cmd_json;
    if (yyjson_val* root = yyjson_doc_get_root(doc); root && yyjson_is_obj(root)) {
        yyjson_mut_doc* m = yyjson_mut_doc_new(nullptr);
        yyjson_mut_val* mr = yyjson_val_mut_copy(m, root);
        while (yyjson_mut_obj_remove_key(mr, "$conn")) {}    // every duplicate
        // A plugin caller is not a connection: nothing could be sent back to it and
        // no $conn_closed would follow.
        if (!xi::clients::Registry::is_plugin_conn(conn)) yyjson_mut_obj_add_uint(m, mr, "$conn", conn);
        yyjson_mut_doc_set_root(m, mr);
        size_t len = 0;
        if (char* s = yyjson_mut_write(m, 0, &len)) { out.assign(s, len); free(s); }
        yyjson_mut_doc_free(m);
    }
    yyjson_doc_free(doc);
    return out;
}
