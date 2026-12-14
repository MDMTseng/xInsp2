//
// service_health.cpp — the core-owned health/state contract's service surface
// (adoption-map item 10 / triage Bucket E). Design: docs/new_gen/04-health-contract.md.
//
// The state machine + the stored health (top-level state, script health, the
// per-instance runtime-fault overlay) live in the header-only xi::HealthRegistry
// (xi_health.hpp), so they are unit-testable without the Engine. THIS TU owns the
// two things that need g_eng:
//
//   * install_health_notifier_() — routes HealthRegistry's health_changed events
//     to the WS clients (called once at boot, like status_sink / binary_sink).
//   * cmd_get_health_() — assembles the get_health reply: the registry's stored
//     state/script/overlay, MERGED with the components whose truth lives in their
//     existing owners (instances → PluginManager InstState; groups → the dispatch
//     lanes; sources → TriggerBus emit ages). Nothing here is a second copy of
//     that state — it is read at query time so it cannot drift.
//
#include <filesystem>
#include <set>
#include <fstream>
#include <string>
#include <vector>

#include "service_state.hpp"
#include "service_cmds.hpp"
#include <xi/xi_plugin_manager.hpp>  // IWYU: PluginManager methods (formerly transitive via service_state.hpp; now pimpl-hidden)
#include <xi/xi_ws_server.hpp>
#include <xi/xi_health.hpp>
#include <xi/xi_health_mirror.hpp>
#include <xi/xi_event_journal.hpp>
#include <xi/xi_instance.hpp>
#include <xi/xi_cabi_adapter.hpp>

// FE mirror: the top-level health, written to a tiny file the FE supervisor polls
// (it can't read get_health — that would hold a WS connection slot; since multi-client
// seats that is no longer exclusive, but the file keeps the FE independent of the WS
// plane; see docs/internals/fe-be.md). Set once at boot from
// install_health_notifier_(); empty = no mirror (a bare/manually-run BE).
static std::string g_health_mirror_path;

// Write the mirror so a mid-write poll never reads a torn file. Delegates to
// xi::write_health_mirror_file, which (a) serializes all writers under a
// function-static mutex — the notifier fires with HealthRegistry::mu_ RELEASED, so
// two workers faulting different instances can reach here concurrently — and
// (b) writes via xi::atomic_write (tmp + FlushFileBuffers + rename), which leaves
// the canonical file intact on any failure (no in-place truncation). Lifecycle-rate
// (only on health_changed), so the I/O is cheap and off the per-frame path.
// Best-effort — a failed mirror must never affect the BE.
static void write_health_mirror_() {
    if (g_health_mirror_path.empty()) return;
    xi::write_health_mirror_file(g_health_mirror_path, xi::health().mirror_json());
}

// Route HealthRegistry state changes to WS clients AND mirror the top-level state
// to the FE's status file. The event JSON is already built by the registry; we
// just push it (best-effort, like the `status` push) and re-write the mirror.
// Installed once from main(). `health_file` empty disables the mirror.
// ---- xi.health@1 (P2a plugin self-report) ---------------------------------
// The token is the calling instance's owner id; the registry binds it to the
// instance name lazily through this resolver (a scan of the live instances —
// control plane, once per token) and forgets it when the adapter is destroyed.
namespace {
uint64_t health_self_() { return (uint64_t)xi::ImagePool::current_owner(); }
int32_t health_report_(uint64_t self, int32_t service, const char* reason, const char* detail) {
    return xi::health().token_report(self, service, reason, detail);
}
int32_t health_set_custom_(uint64_t self, const char* token) {
    return xi::health().token_set_custom(self, token);
}
const xi_health_v1 g_health_v1 = { &health_self_, &health_report_, &health_set_custom_ };
void health_forget_(xi::ImagePoolOwnerId owner) { xi::health().forget_token((uint64_t)owner); }
std::string health_resolve_(uint64_t token) {
    for (auto& p : xi::InstanceRegistry::instance().list()) {
        auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(p.get());
        if (a && (uint64_t)a->owner_id() == token) return a->name();
    }
    return {};
}
} // namespace

void install_health_notifier_(const std::string& health_file) {
    // Rows: every change is one `instance_state` journal record (called under
    // the registry lock, so journal order is change order; append never calls
    // back into health).
    xi::health().set_row_notifier([](const std::string& row) {
        if (auto* j = journal_()) j->append(xi::journal::kInstanceState, row);
    });
    xi::health().set_token_resolver(&health_resolve_);
    xi::ImagePool::publish_health_forget(&health_forget_);
    xi::ImagePool::publish_health_iface(&g_health_v1);
    g_health_mirror_path = health_file;
    xi::health().set_notifier([](const std::string& event_json) {
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire))
            s->send_text(event_json);
        write_health_mirror_();
    });
    // Publish the initial state (boot) immediately so the FE has a value to read
    // before the first transition, mirroring the FE's own initial status write.
    write_health_mirror_();
}

// ---- core lifecycle fill-ins (P2a) ---------------------------------------
static std::vector<std::pair<std::string, std::string>> instance_plugins_() {
    std::vector<std::pair<std::string, std::string>> out;
    for (auto& snap : g_eng.plugin_mgr().snapshot_instances())
        out.emplace_back(snap.name, snap.plugin_name);
    return out;
}

void health_instances_stopping_(const std::string& plugin) {
    for (auto& [n, p] : instance_plugins_())
        if (plugin.empty() || p == plugin) xi::health().set_lifecycle(n, xi::Lifecycle::Stopping);
}

void health_instances_resync_(const std::string& plugin) {
    auto& H = xi::health();
    std::set<std::string> live;
    for (auto& [n, p] : instance_plugins_()) {
        if (!plugin.empty() && p != plugin) continue;
        if (!xi::InstanceRegistry::instance().find(n)) continue;   // no live adapter
        live.insert(n);
        H.set_lifecycle(n, xi::Lifecycle::Starting);
        H.clear_plugin_fields(n);              // a fresh plugin object reports anew
        H.clear_core_if(n, xi::kReasonLoadFailed);
        H.set_lifecycle(n, xi::Lifecycle::Ready);
    }
    // Rows left stopping whose instance did not come back.
    for (auto& n : H.row_names()) {
        xi::Lifecycle lc;
        if (live.count(n) || !H.lifecycle_of(n, lc) || lc != xi::Lifecycle::Stopping) continue;
        H.set_lifecycle(n, xi::Lifecycle::Starting);
        H.set_core_service(n, xi::Service::Fault, xi::kReasonLoadFailed);
    }
}

void health_open_warnings_() {
    for (auto& w : g_eng.plugin_mgr().open_warnings()) {
        if (w.instance.empty()) continue;
        xi::health().set_lifecycle(w.instance, xi::Lifecycle::Starting);
        xi::health().set_core_service(w.instance, xi::Service::Fault, xi::kReasonLoadFailed);
    }
}

void cmd_get_health_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* parsed) {
        // The one canonical health read (subsumes get_state / status / the
        // dispatch_stats liveness fields). Point-query snapshot, same role as
        // dispatch_stats / image_pool_stats / metrics.
        auto& H = xi::health();

        xi::SysState st; int64_t since = 0;
        H.state_snapshot(st, since);

        std::string out = "{\"schema\":";
        xi::health_json_str(out, xi::kHealthSchema);
        out += ",\"state\":";
        xi::health_json_str(out, xi::sys_state_name(st));
        out += ",\"since_ms\":" + std::to_string(since);
        out += ",\"boot_id\":";    xi::health_json_str(out, g_eng.boot_id);
        out += ",\"station_id\":"; xi::health_json_str(out, g_eng.station_id);
        out += ",\"components\":[";
        bool first = true;
        auto sep = [&]() { if (!first) out += ","; first = false; };

        // --- script: the registry owns this one -------------------------------
        {
            std::string sname, sreason; xi::CompHealth sh; int64_t ssince = 0;
            if (H.script_snapshot(sname, sh, sreason, ssince)) {
                sep();
                xi::HealthRegistry::append_component(out, xi::kKindScript, sname, sh,
                                                     sreason, ssince);
            }
        }

        // --- instances: base = PluginManager InstState, OVERLAID with the
        //     registry's runtime-fault set. The PluginManager owns the base state
        //     (and migrates it atomically on rename/remove), so we read it here
        //     rather than keeping a parallel copy that could drift.
        // Locked snapshot instead of iterating project().instances unlocked (races
        // create/remove/rename_instance → erase-vs-read UAF). We only need the name;
        // the follow-up get_instance_state / instance_fault calls re-take mu_, so a
        // copied snapshot (lock released) is required — a locked visitor would deadlock.
        std::set<std::string> listed;
        auto append_row = [&](const std::string& iname, bool live, InstState base, long long crashes) {
            xi::HealthRegistry::RowView v;
            const bool has_row = H.row(iname, v);
            if (!has_row && live) {
                // No row yet: derive from the base state alone.
                v.lc = (base == InstState::Active) ? xi::Lifecycle::Ready : xi::Lifecycle::Starting;
            }
            if (live && base == InstState::Faulted && v.service == xi::Service::Ok) {
                // Faulted base the registry has not seen (e.g. a direct PM write).
                v.service = xi::Service::Fault; v.origin_core = true;
                v.reason = xi::kReasonPrepareFailed; v.health = xi::CompHealth::Failed;
            }
            std::string extra = ",\"crash_count\":" + std::to_string(crashes)
                              + xi::HealthRegistry::row_extra(v);
            sep();
            xi::HealthRegistry::append_component(out, xi::kKindInstance, iname, v.health,
                                                 v.reason, v.since_ms, extra);
            listed.insert(iname);
        };
        for (auto& snap : g_eng.plugin_mgr().snapshot_instances()) {
            const std::string& iname = snap.name;
            InstState base = InstState::Created;
            std::string err; long long crashes = 0;
            if (!g_eng.plugin_mgr().get_instance_state(iname, base, err, &crashes))
                base = InstState::Created;   // no tracked transition yet: born state
            append_row(iname, true, base, crashes);
        }
        // Rows with no live instance: load failures (skipped at open, lost in a
        // reload) and machine providers that reported. Listed so the failure is
        // visible; they go away with the project.
        for (auto& n : H.row_names())
            if (!listed.count(n)) append_row(n, false, InstState::Created, 0);

        // --- dispatch groups: a lane exists ⇒ ok. Derived from g_eng.lanes; carry
        //     the same queue/running/dropped a dispatch_stats reader would want.
        {
            std::vector<std::shared_ptr<GroupLane>> lanes;
            { std::lock_guard<std::mutex> lk(g_eng.lanes_mu); lanes = g_eng.lanes; }
            for (auto& lp : lanes) {
                size_t qn; { std::lock_guard<std::mutex> lk(lp->mu); qn = lp->q.size(); }
                std::string extra = ",\"queue_now\":" + std::to_string(qn)
                                  + ",\"running\":" + std::to_string(lp->running.load())
                                  + ",\"dropped\":" + std::to_string(lp->dropped.load());
                sep();
                xi::HealthRegistry::append_component(out, xi::kKindGroup, lp->cfg.name,
                                                     xi::CompHealth::Ok, "", 0, extra);
            }
        }

        // --- sources: liveness = the EXISTING TriggerBus emit-age tracking (no
        //     second staleness tracker). Always ok — core does not invent a
        //     staleness threshold (rate is source-specific; alerting is the
        //     consumer's call, same stance as dispatch_stats).
        {
            auto ages = xi::TriggerBus::instance().source_emit_ages_us();
            for (auto& [sname, age_us] : ages) {
                std::string extra = ",\"last_emit_age_ms\":" + std::to_string(age_us / 1000);
                sep();
                xi::HealthRegistry::append_component(out, xi::kKindSource, sname,
                                                     xi::CompHealth::Ok, "", 0, extra);
            }
        }

        out += "]}";
        send_rsp_ok(srv, id, out);
}
