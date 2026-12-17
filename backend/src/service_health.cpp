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
#include <condition_variable>
#include <filesystem>
#include <mutex>
#include <thread>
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
// xi::write_health_mirror_file, which serializes writers under a function-static
// mutex and writes via xi::atomic_write (tmp + FlushFileBuffers + rename), leaving
// the canonical file intact on any failure. Best-effort — a failed mirror must
// never affect the BE.
static void write_health_mirror_() {
    if (g_health_mirror_path.empty()) return;
    xi::write_health_mirror_file(g_health_mirror_path, xi::health().mirror_json());
}

// ---- health fan-out (review #23) ------------------------------------------
// A health transition can fire on a dispatch worker (a caught fault, a
// fault_streak edge). The mirror's atomic write (with its FlushFileBuffers)
// must not run there: the notifier only marks the mirror dirty and one
// background thread rewrites it ONCE per wake-up (coalesced — the mirror is the
// latest top-level state, read at write time). The WS broadcast stays INLINE on
// the notifying thread: Server::send_text is a non-blocking, thread-safe
// enqueue, and only inline keeps a command's health_changed ahead of that
// command's own rsp (a deferred send reordered them — compile_and_load's script
// health_changed then landed after its rsp and broke strict-order clients).
// The fatal `fault` state writes the mirror inline: the process hard-exits next.
// Leaked like the registry (never joined): it must outlive static destruction.
namespace {
struct HealthFanout {
    std::mutex mu;
    std::condition_variable cv;
    bool mirror_dirty = false;
    bool started = false;

    void post(const std::string& ev) {
        if (auto* s = g_eng.srv_for_bp.load(std::memory_order_acquire)) s->send_text(ev);
        {
            std::lock_guard<std::mutex> lk(mu);
            mirror_dirty = true;
            if (!started) { started = true; std::thread([this] { run(); }).detach(); }
        }
        cv.notify_one();
    }
    // Write the mirror now on the caller's thread (fatal path).
    void flush_inline() {
        bool dirty;
        { std::lock_guard<std::mutex> lk(mu); dirty = mirror_dirty; mirror_dirty = false; }
        if (dirty) write_health_mirror_();
    }
    void run() {
        for (;;) {
            {
                std::unique_lock<std::mutex> lk(mu);
                cv.wait(lk, [&] { return mirror_dirty; });
                mirror_dirty = false;
            }
            write_health_mirror_();
        }
    }
};
HealthFanout& fanout_() { static HealthFanout* f = new HealthFanout(); return *f; }
} // namespace

// ---- xi.health@1 (P2a plugin self-report) ---------------------------------
// The token is the calling instance's owner id. The adapter binds it to its
// name when it adopts the id and forgets it in its dtor (ImagePool slot
// bridge); the registry resolves + mutates under one lock. No adapter is ever
// looked up or retained from a (possibly plugin-owned) reporting thread.
namespace {
uint64_t health_self_() { return (uint64_t)xi::ImagePool::current_owner(); }
int32_t health_report_(uint64_t self, int32_t service, const char* reason, const char* detail) {
    return xi::health().token_report(self, service, reason, detail);
}
int32_t health_set_custom_(uint64_t self, const char* token) {
    return xi::health().token_set_custom(self, token);
}
const xi_health_v1 g_health_v1 = { &health_self_, &health_report_, &health_set_custom_ };
int32_t source_accepting_() { const auto rs = g_eng.routing.load(); return rs && rs->has_lanes; }
int32_t source_declare_(uint64_t self, int32_t on, int32_t expected, int32_t max_gap_ms) {
    return xi::health().token_source(self, on != 0, expected != 0, max_gap_ms);
}
const xi_source_v1 g_source_v1 = { &health_self_, &source_accepting_, &source_declare_ };
void health_forget_(xi::ImagePoolOwnerId owner) { xi::health().forget_token((uint64_t)owner); }
void health_bind_(xi::ImagePoolOwnerId owner, const char* name) {
    xi::health().bind_token((uint64_t)owner, name ? name : "");
}
} // namespace

void install_health_notifier_(const std::string& health_file) {
    // Rows: every change is one `instance_state` journal record (called under
    // the registry lock, so journal order is change order; append never calls
    // back into health and never blocks).
    xi::health().set_row_notifier([](const std::string& row) {
        if (auto* j = journal_()) j->append(xi::journal::kInstanceState, row);
        // P2b-1: a row change may move a workflow's propagated health. Called
        // under the registry lock, so only post (the reconcile reads rows).
        wf_reconcile_async_();
    });
    xi::ImagePool::publish_health_forget(&health_forget_);
    xi::ImagePool::publish_health_bind(&health_bind_);
    xi::ImagePool::publish_health_iface(&g_health_v1);
    xi::ImagePool::publish_source_iface(&g_source_v1);
    g_health_mirror_path = health_file;
    xi::health().set_notifier([](const std::string& event_json) {
        fanout_().post(event_json);
        // Fatal: the process hard-exits next — publish synchronously.
        if (xi::health().state() == xi::SysState::Fault) fanout_().flush_inline();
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

static bool live_adapter_(const std::string& n) {
    return (bool)xi::InstanceRegistry::instance().find(n);
}

void health_instances_stopping_(const std::string& plugin) {
    for (auto& [n, p] : instance_plugins_())
        if (plugin.empty() || p == plugin) xi::health().set_lifecycle(n, xi::Lifecycle::Stopping);
}

// After a SUCCESSFUL (re)load: every live instance (of `plugin`, or all) is a
// fresh adapter. Its core slot is reset (a quarantine / fault_streak / crash of
// the old object does not apply to the new one — review #13) unless the PM base
// state says its def was rejected; plugin fields written by a dead adapter go,
// a report the fresh one already made (during set_def / after insertion) stays
// (review #14).
void health_instances_resync_(const std::string& plugin) {
    auto& H = xi::health();
    std::set<std::string> live;
    for (auto& [n, p] : instance_plugins_()) {
        if (!plugin.empty() && p != plugin) continue;
        if (!live_adapter_(n)) continue;   // no live adapter
        live.insert(n);
        InstState base = InstState::Created; std::string err;
        g_eng.plugin_mgr().get_instance_state(n, base, err, nullptr);
        H.set_lifecycle(n, xi::Lifecycle::Starting);
        H.clear_stale_plugin_fields(n);
        H.clear_instance_degraded(n);
        H.set_undelivered(n, false);
        if (base == InstState::Faulted) {
            health_instance_faulted_(n);
        } else {
            H.set_lifecycle(n, xi::Lifecycle::Ready);
        }
    }
    // Rows left stopping whose instance did not come back.
    for (auto& n : H.row_names()) {
        xi::Lifecycle lc;
        if (live.count(n) || !H.lifecycle_of(n, lc) || lc != xi::Lifecycle::Stopping) continue;
        H.set_lifecycle(n, xi::Lifecycle::Starting);
        H.set_core_service(n, xi::Service::Fault, xi::kReasonLoadFailed, /*out=*/true);
    }
}

// Names the last open could not load (review #10): only a warning naming an
// instance folder of the opened project with no live adapter is a load
// failure. Manifest/override warnings on a live instance, plugin labels, group
// names, orphaned overrides and project.json phantoms are not.
static std::set<std::string> open_load_failures_() {
    std::set<std::string> out;
    std::filesystem::path idir;
    {
        auto& proj = g_eng.plugin_mgr().project();
        if (proj.folder_path.empty()) return out;
        idir = std::filesystem::path(proj.folder_path) / "instances";
    }
    for (auto& w : g_eng.plugin_mgr().open_warnings()) {
        if (w.instance.empty() || out.count(w.instance) || live_adapter_(w.instance)) continue;
        std::error_code ec;
        if (std::filesystem::is_directory(idir / w.instance, ec)) out.insert(w.instance);
    }
    return out;
}

void health_open_warnings_() {
    for (auto& n : open_load_failures_()) {
        xi::health().set_lifecycle(n, xi::Lifecycle::Starting);
        xi::health().set_core_service(n, xi::Service::Fault, xi::kReasonLoadFailed, /*out=*/true);
    }
}

const char* instance_fault_reason_(const std::string& name) {
    const auto inst = xi::InstanceRegistry::instance().find(name);
    const auto* a = dynamic_cast<const xi::CAbiInstanceAdapter*>(inst.get());
    if (!a) return g_eng.script_refused.count(name) ? xi::kReasonAssetMissing : xi::kReasonPrepareFailed;
    return a->refused() ? (a->asset_error().empty() ? xi::kReasonPrepareFailed : xi::kReasonAssetMissing)
                        : a->unconfirmed().empty() ? xi::kReasonPrepareFailed : xi::kReasonAssetMissing;
}

// `name` is Faulted. Either it does not run at all (its def was refused when it was made, or
// its asset is missing: the host turns every call away), or the plugin goes on with the def it
// had and only the new one was refused.
void health_instance_faulted_(const std::string& name) {
    const auto inst = xi::InstanceRegistry::instance().find(name);
    const auto* a = dynamic_cast<const xi::CAbiInstanceAdapter*>(inst.get());
    xi::health().set_core_service(name, xi::Service::Fault, instance_fault_reason_(name),
                                  /*out=*/a ? a->refused() : g_eng.script_refused.count(name) != 0);
}

// Does every output take what is pushed to it? Adapters keep the answer (not_taking); this
// tells health, a few times per second, so an output that fails now and then costs no more.
// One that an operator switched off owes nothing.
static void deliveries_check_() {
    static bool some = false;
    if (!xi::CAbiInstanceAdapter::delivery_due.exchange(false, std::memory_order_acq_rel) && !some) return;
    some = false;
    for (auto& inst : xi::InstanceRegistry::instance().list()) {
        auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
        if (!a) continue;
        // The miss first: one that a script's `enable` made possible comes after the note of it.
        const uint64_t miss = a->not_taking();
        if (miss && g_eng.plugin_mgr().switched_off(a->name())) {
            some = true;
            if (a->switch_used()) continue;   // it may be on by now: next time, when that is recorded
            a->excuse(miss);
        }
        const bool bad = a->not_taking() != 0;
        some = some || bad;
        if (!xi::health().set_undelivered(a->name(), bad) || !bad) continue;
        const std::string msg = "it did not take a pack that was pushed to it (undelivered)";
        std::fprintf(stderr, "[xinsp2] WARNING: instance '%s': %s\n", a->name().c_str(), msg.c_str());
        push_recent_error(a->name(), msg);
    }
}

// Main loop: do the sources do what they declared (xi.source@1)?
void health_sources_tick_() {
    static int64_t last = 0;
    const int64_t now = xi::mono_ms();
    if (now - last < 250) return;
    last = now;
    std::map<std::string, int64_t> ages;
    for (auto& [n, us] : xi::TriggerBus::instance().source_emit_ages_us()) ages[n] = us / 1000;
    for (auto& [n, reason] : xi::health().check_sources(now, ages, sources_not_inspected_(ages))) {
        const std::string msg = reason == xi::kReasonSourceOff ? "the source is off although it should be on"
                              : reason == xi::kReasonNotInspected ? "it makes frames, but no workflow of the script takes them"
                                                               : "no frame for longer than its max_gap_ms";
        std::fprintf(stderr, "[xinsp2] WARNING: instance '%s': %s\n", n.c_str(), msg.c_str());
        push_recent_error(n, msg);
    }
    deliveries_check_();
}

// The project was replaced (open / create / discard-working-copy). `ok`: the PM
// swapped projects — rows of instances that no longer exist go (removed:true),
// surviving names are resynced as fresh adapters, real load failures are
// marked. `!ok`: the PM may have refused BEFORE tearing anything down
// (missing folder, seeding failure) — the surviving instances keep their rows,
// outage history and custom state and just return from `stopping`; only rows
// whose instance really vanished are removed (review #22).
void health_project_replaced_(bool ok) {
    auto& H = xi::health();
    std::set<std::string> live;
    for (auto& [n, p] : instance_plugins_()) if (live_adapter_(n)) live.insert(n);
    if (ok) {
        wf_project_closed_();   // P2b-1: a different instance set; reset the use-traces
        const auto failed = open_load_failures_();
        for (auto& n : H.row_names())
            if (!live.count(n) && !failed.count(n)) H.remove_row(n);
        health_instances_resync_();
        health_open_warnings_();
        return;
    }
    for (auto& n : H.row_names()) {
        xi::Lifecycle lc;
        if (!H.lifecycle_of(n, lc) || lc != xi::Lifecycle::Stopping) continue;
        if (!live.count(n)) { H.remove_row(n); continue; }
        InstState base = InstState::Created; std::string err;
        g_eng.plugin_mgr().get_instance_state(n, base, err, nullptr);
        H.set_lifecycle(n, base == InstState::Faulted ? xi::Lifecycle::Starting : xi::Lifecycle::Ready);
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
        out += ",\"unsaved\":" + unsaved_summary_();   // get_unsaved has the list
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
        // P2b-1 (#14): ONE workflow snapshot for both projections — instance
        // used_by and the workflow rows — and the workflow rows derive against
        // the instance rows THIS reply lists (PM fault/starting overlay included).
        const auto wf_snap = wf_health_snapshot_();
        std::map<std::string, xi::HealthRegistry::RowView> listed_rows;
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
            uint64_t skipped = 0, undelivered = 0;
            if (const auto inst = xi::InstanceRegistry::instance().find(iname))
                if (auto* a = dynamic_cast<const xi::CAbiInstanceAdapter*>(inst.get())) {
                    skipped = a->turned_away();
                    undelivered = a->undelivered();
                }
            std::string extra = ",\"crash_count\":" + std::to_string(crashes)
                              + ",\"skipped_recovering\":" + std::to_string(skipped)
                              + ",\"undelivered\":" + std::to_string(undelivered)
                              + xi::HealthRegistry::row_extra(v)
                              + ",\"used_by\":" + wf_used_by_json_(wf_snap, iname);   // P2b-1 use-trace
            sep();
            xi::HealthRegistry::append_component(out, xi::kKindInstance, iname, v.health,
                                                 v.reason, v.since_ms, extra);
            listed.insert(iname);
            listed_rows[iname] = v;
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
        //     second staleness tracker). The core invents no threshold (the rate is
        //     source-specific): only a source that declared one (xi.source@1) can be other
        //     than ok. A declared source is listed also when it has made no frame yet.
        {
            auto declared = H.source_snapshot();
            auto row = [&](const std::string& sname, const std::string& extra) {
                const auto d = declared.find(sname);
                sep();
                if (d == declared.end())
                    return xi::HealthRegistry::append_component(out, xi::kKindSource, sname, xi::CompHealth::Ok, "", 0, extra);
                xi::HealthRegistry::append_component(out, xi::kKindSource, sname, d->second.health, d->second.reason,
                                                     d->second.since_ms, d->second.extra + extra);
                declared.erase(d);
            };
            for (auto& [sname, age_us] : xi::TriggerBus::instance().source_emit_ages_us())
                row(sname, ",\"last_emit_age_ms\":" + std::to_string(age_us / 1000));
            while (!declared.empty()) { const std::string n = declared.begin()->first; row(n, ""); }
        }

        // --- workflows (P2b-1, production-ready-core.md §1.2): state + propagated
        //     health from the use-trace; `health` is the legacy projection.
        wf_append_health_components_(out, first, wf_snap, listed_rows);

        mode_health_components_(out, first);   // an exported bundle, its licence

        out += "]}";
        send_rsp_ok(srv, id, out);
}
