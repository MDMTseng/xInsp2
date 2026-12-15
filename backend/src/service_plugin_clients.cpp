//
// service_plugin_clients.cpp — plugins as control clients (xi.control@1) and
// in-process event subscribers (xi.events@1); production-ready-core.md §5. The
// mechanism (tokens, queue, delivery threads) is xi/xi_plugin_clients.hpp; this file
// connects it to the command shell, the journal and the fault bookkeeping.
//
#include <string>
#include <string_view>

#include <xi/xi_plugin_clients.hpp>
#include <xi/xi_ws_server.hpp>

#include "service_guard.hpp"

namespace {

// Fault boundary of a host callback (done / on_event). Like guarded_plugin_call, minus
// everything that needs the PluginManager or the adapter: this thread must never take
// the manager's lock or hold an adapter (a destroy holds that lock while it waits for
// this very callback). The on_fault policy is therefore not applied; the fault is
// charged to the instance's health afterwards, on the control thread (on_fault below).
bool guard_(const char* instance, const std::function<void()>& fn, std::string& why) {
    xi::crash::set_culprit(instance, "", "", "");
    try {
        fn();
        return true;
    } catch (const seh_exception& e) {
        char buf[64];
        std::snprintf(buf, sizeof(buf), "host callback crashed: 0x%08X", e.code);
        why = buf;
        std::fprintf(stderr, "[xinsp2] '%s' %s (%s)\n", instance, buf, e.what());
        xi::recover_seh_stack_or_die(e.code, "host callback");
    } catch (const std::exception& e) {
        why = std::string("host callback threw: ") + e.what();
        std::fprintf(stderr, "[xinsp2] '%s' %s\n", instance, why.c_str());
    } catch (...) {
        why = "host callback threw a non-std exception";
        std::fprintf(stderr, "[xinsp2] '%s' %s\n", instance, why.c_str());
    }
    return false;
}

} // namespace

void plugin_clients_install_() { xi::clients::install(); }

void plugin_clients_open_(xi::ws::Server& srv) {
    auto& reg = xi::clients::Registry::instance();
    xi::clients::Hooks h;
    h.wake = [&srv] { srv.wake(); };
    h.guard = &guard_;
    h.on_fault = [](const char* instance, const char* why) { note_instance_crash_(instance, why); };
    h.live = &xi::is_live_instance;
    h.must_not_wait = [] { return g_run_ctx != nullptr; };   // inside a run, whatever thread
    h.thread_init = [] { reserve_fault_stack(); xi::install_seh_translator(); };
    reg.set_hooks(std::move(h));
    reg.set_journal(journal_());
}

// One plugin command = one pass through the command shell with the plugin's principal
// and a pseudo connection id, its reply captured instead of sent. Every handler
// replies before it returns.
bool plugin_clients_poll_(xi::ws::Server& srv, CommandShellFn shell) {
    static int64_t next_id = 0;   // control thread only
    return xi::clients::Registry::instance().run_pending(
        8, [&](const std::string& instance, uint64_t conn, const std::string& cmd, std::string& rsp) {
            srv.dispatch_as(conn, {"plugin:" + instance, "control"},
                [&](std::string_view s) {
                    if (rsp.empty() && s.starts_with("{\"type\":\"rsp\"")) rsp = s;
                },
                [&] { shell(srv, "{\"type\":\"cmd\",\"id\":" + std::to_string(++next_id) + "," + cmd + "}"); });
            if (rsp.empty()) rsp = "{\"type\":\"rsp\",\"ok\":false,\"error\":\"the command produced no reply\"}";
            return rsp.find("\"ok\":true") < rsp.find(",\"data\":");   // the envelope's own field precedes data
        });
}

PluginClientsSwitch::PluginClientsSwitch() { xi::clients::Registry::instance().project_switch_begin(); }
PluginClientsSwitch::~PluginClientsSwitch() { xi::clients::Registry::instance().project_switch_end(); }
void plugin_clients_halt_() { xi::clients::Registry::instance().halt(); }

bool plugin_clients_stop_() {
    auto& reg = xi::clients::Registry::instance();
    const bool done = reg.stop_all();
    if (!done) std::fprintf(stderr, "[xinsp2] WARNING: a plugin event/reply thread did not stop in time\n");
    reg.set_journal(nullptr);
    return done;
}

std::string plugin_clients_stats_json_() {
    const auto s = xi::clients::Registry::instance().stats();
    std::string out = ",\"events_lost\":" + std::to_string(s.events_lost) +
                      ",\"plugin_commands_queued\":" + std::to_string(s.queued) + ",\"plugin_subscribers\":[";
    bool first = true;
    for (auto& x : s.subs) {
        if (!first) out += ',';
        first = false;
        out += "{\"instance\":";
        xp::json_escape_into(out, x.instance);
        // lag null = still replaying an older boot.
        out += ",\"id\":" + std::to_string(x.id) + ",\"lag\":" + (x.lag == UINT64_MAX ? "null" : std::to_string(x.lag)) +
               ",\"delivered\":" + std::to_string(x.delivered) + "}";
    }
    return out + "]";
}
