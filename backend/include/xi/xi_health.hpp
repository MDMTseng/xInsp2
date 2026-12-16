// xi_health.hpp — the core-owned health / state contract (schema xi.health/1).
//
// The coherence primitive four external reviews independently asked for (triage
// Bucket E / adoption-map item 10): ONE canonical read of the system's health,
// owned by core, subsuming the ad-hoc liveness side channels (get_state, status,
// dispatch_stats' last_emit_age, watchdog trips) under one small, versioned
// surface. Design: docs/new_gen/04-health-contract.md.
//
// This registry stores the top-level state, the script component's health, and
// one state row per instance (P2a: core lifecycle, the plugin's xi.health@1
// self-report, the core fill-in slot that used to be the runtime-fault overlay,
// and the plugin's custom token) — the pieces of health truth no other core
// owner already holds. Instance base state (PluginManager's InstState), dispatch groups
// (the lanes), and source liveness (TriggerBus emit ages) are read from their
// existing owners when get_health is answered, so they cannot drift. Duplicating
// them here is the exact hand-synced-representation failure the v3 architecture
// exists to kill (and the concrete bug the instance-state map hit before it was
// moved into the PluginManager).
//
// Cost discipline: updates are an atomic state word + a mutex-guarded map touched
// ONLY on lifecycle / fault events — NEVER on the per-frame path. A per-frame
// verdict does not touch health; a caught fault (the rare exception path) does.
//
// Header-only + inline (like xi_metrics.hpp) so the state machine is unit-testable
// without linking the service. It has no dependency on the Engine — the derived
// components are assembled by the service layer (service_health.cpp), which owns
// g_eng access.
//
#ifndef XI_HEALTH_HPP
#define XI_HEALTH_HPP

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdint>
#include <functional>
#include <map>
#include <mutex>
#include <optional>
#include <set>
#include <tuple>
#include <string>
#include <thread>
#include <vector>

#include "xi_clock.hpp"        // xi::wall_ms
#include "xi_json_escape.hpp"  // the ONE JSON string-escape primitive (std-only leaf)

namespace xi {

// The schema version stamped on get_health + every health_changed event. Bumped
// only on a breaking shape change (additive fields do NOT bump it).
inline constexpr const char* kHealthSchema = "xi.health/1";

// Top-level process state. See docs/new_gen/04-health-contract.md for the legal
// transition table.
enum class SysState { Boot, ProjectLoaded, Running, Degraded, Draining, Fault };

// Per-component health.
enum class CompHealth { Ok, Degraded, Failed };

// Per-instance row fields (P2a). `service` values are also the xi.health@1
// wire ints (XI_HEALTH_OK.. in xi_abi.h). Severity for the worst-wins merge:
// ok < degraded < fault < unavailable (unavailable = not serving at all).
enum class Service : int32_t { Ok = 0, Degraded = 1, Fault = 2, Unavailable = 3 };
enum class Lifecycle { Starting, Warming, Ready, Stopping };

inline int service_rank(Service s) {
    switch (s) {
        case Service::Ok:          return 0;
        case Service::Degraded:    return 1;
        case Service::Fault:       return 2;
        case Service::Unavailable: return 3;
    }
    return 0;
}
inline const char* service_name(Service s) {
    switch (s) {
        case Service::Ok:          return "ok";
        case Service::Degraded:    return "degraded";
        case Service::Fault:       return "fault";
        case Service::Unavailable: return "unavailable";
    }
    return "ok";
}
inline const char* lifecycle_name(Lifecycle l) {
    switch (l) {
        case Lifecycle::Starting: return "starting";
        case Lifecycle::Warming:  return "warming";
        case Lifecycle::Ready:    return "ready";
        case Lifecycle::Stopping: return "stopping";
    }
    return "starting";
}
// The legacy `health` enum, derived: fault/unavailable -> failed.
inline CompHealth legacy_health(Service s) {
    switch (s) {
        case Service::Ok:       return CompHealth::Ok;
        case Service::Degraded: return CompHealth::Degraded;
        default:                return CompHealth::Failed;
    }
}

// Component kinds (wire strings).
inline constexpr const char* kKindScript   = "script";
inline constexpr const char* kKindInstance = "instance";
inline constexpr const char* kKindGroup    = "group";
inline constexpr const char* kKindSource   = "source";

// Reason codes (wire strings). Empty == no reason (health ok).
inline constexpr const char* kReasonPluginFault   = "plugin_fault";    // caught process()/exchange() crash → degraded
inline constexpr const char* kReasonPrepareFailed = "prepare_failed";  // prepare/commit/set_def failed → failed
inline constexpr const char* kReasonAssetMissing  = "asset_missing";   // the configured def names an asset that is not available → failed
inline constexpr const char* kReasonCompileError  = "compile_error";   // compile_and_load failed → failed (script)
inline constexpr const char* kReasonWatchdogTrip  = "watchdog_trip";   // fatal → fault
inline constexpr const char* kReasonQuarantined   = "quarantined";     // on_fault=refuse pulled it from service → unavailable (item 14)
inline constexpr const char* kReasonLoadFailed    = "load_failed";     // instance could not be (re)created → fault
inline constexpr const char* kReasonFaultStreak   = "fault_streak";    // opt-in N consecutive fault packs → degraded
inline constexpr const char* kReasonSourceOff     = "source_off";      // a source is off although it should be on → degraded
inline constexpr const char* kReasonSourceSilent  = "source_silent";   // no frame for longer than its declared max_gap_ms → degraded

inline constexpr const char* kReasonUndelivered   = "undelivered";     // an output did not take the last pack pushed to it → degraded
inline constexpr const char* kReasonNotInspected  = "not_inspected";   // a source makes frames and no workflow takes them → degraded

inline const char* sys_state_name(SysState s) {
    switch (s) {
        case SysState::Boot:          return "boot";
        case SysState::ProjectLoaded: return "project_loaded";
        case SysState::Running:       return "running";
        case SysState::Degraded:      return "degraded";
        case SysState::Draining:      return "draining";
        case SysState::Fault:         return "fault";
    }
    return "boot";
}

inline const char* comp_health_name(CompHealth h) {
    switch (h) {
        case CompHealth::Ok:       return "ok";
        case CompHealth::Degraded: return "degraded";
        case CompHealth::Failed:   return "failed";
    }
    return "ok";
}

// Append `s` to `out` as a JSON string literal (quoted + escaped). One-line
// forwarder to the ONE escape primitive (xi_json_escape.hpp — a std-only leaf,
// so the unit test still links only leaf headers + yyjson).
inline void health_json_str(std::string& out, const std::string& s) {
    json_escape_into(out, s);
}

// P2a opt-in inferred outage counter (instance.json "health":{"fault_streak":N}).
// Owned per instance by the adapter. n == 0 = off: the caller branches on `n`
// and never calls note(). note() returns +1 when this fault reply reaches N (the
// latch edge), -1 when a non-fault reply ends a latched streak, else 0. One
// relaxed RMW per reply while on. Edges from concurrent workers can be
// published out of order, so the edge HANDLER (HealthRegistry::streak_edge)
// never trusts the edge's sign: under the registry lock it re-reads `count` and
// raises iff the streak is currently latched (count >= n), else clears. Every
// threshold crossing produces an edge, and the last handler to take the lock
// runs after the last crossing, so the published state converges (review #20).
struct FaultStreak {
    int n = 0;
    std::atomic<int> count{0};
    bool latched() const { return n > 0 && count.load(std::memory_order_relaxed) >= n; }
    int note(bool fault) {
        if (fault) return count.fetch_add(1, std::memory_order_relaxed) + 1 == n ? 1 : 0;
        if (count.load(std::memory_order_relaxed) == 0) return 0;
        return count.exchange(0, std::memory_order_relaxed) >= n ? -1 : 0;
    }
};

class HealthRegistry {
public:
    // Called with a ready-to-send `health_changed` event JSON on any change.
    // Installed once at boot (service_main), before any lifecycle activity.
    using Notifier = std::function<void(const std::string& event_json)>;

    // Intentionally leaked (never destroyed): the adapter dtor forgets its
    // xi.health@1 token here, and a never-closed project's adapters die in
    // static destruction (~PluginManager), possibly after a function-static
    // registry would already be gone.
    static HealthRegistry& instance() {
        static HealthRegistry* h = new HealthRegistry();
        return *h;
    }

    void set_notifier(Notifier fn) {
        std::lock_guard<std::mutex> lk(mu_);
        notifier_ = std::move(fn);
    }

    // --- top-level state machine --------------------------------------------

    // Request a top-level state transition. Coalesces a no-op (same state).
    // Applies the transition even if undocumented (logging is the service's job
    // via the notifier) — the machine never wedges. Emits health_changed on any
    // real change. Returns true if the state changed.
    bool set_state(SysState s) {
        std::unique_lock<std::mutex> lk(mu_);
        if (s == state_) return false;
        state_ = s;
        state_since_ms_ = xi::wall_ms();
        // Entering running re-derives from the EXISTING rows (review #11): an
        // outage reported while the project was merely loaded must make `start`
        // land in `degraded`, not a healthy `running` that a coalesced repeat
        // report would never correct.
        recompute_locked_();
        emit_(lk, nullptr);
        return true;
    }

    SysState state() const {
        std::lock_guard<std::mutex> lk(mu_);
        return state_;
    }

    int64_t state_since_ms() const {
        std::lock_guard<std::mutex> lk(mu_);
        return state_since_ms_;
    }

    // --- script component ----------------------------------------------------
    // Replaced on every compile_and_load; cleared when the script is unloaded at
    // a project boundary (clear_script).

    // No script any more (project open / create / close): drop the component so
    // get_health never shows the previous project's script status.
    void clear_script() {
        std::unique_lock<std::mutex> lk(mu_);
        if (!script_present_) return;
        script_present_ = false;
        script_health_ = CompHealth::Ok;
        script_reason_.clear();
        script_name_.clear();
        script_since_ = 0;
        recompute_locked_();
        emit_(lk, nullptr);
    }

    // Record the script component's health (ok on a good compile+load, failed +
    // compile_error otherwise). Re-derives running/degraded when applicable.
    void set_script(CompHealth h, const std::string& reason, const std::string& name) {
        std::unique_lock<std::mutex> lk(mu_);
        if (script_present_ && script_health_ == h && script_reason_ == reason &&
            script_name_ == name)
            return;   // coalesce
        script_present_ = true;
        script_health_  = h;
        script_reason_  = reason;
        script_name_    = name;
        script_since_   = xi::wall_ms();
        recompute_locked_();
        Comp c{ kKindScript, script_name_, script_health_, script_reason_, script_since_ };
        emit_(lk, &c);
    }

    // A component whose state is kept elsewhere (kind "host": the bundle, the licence)
    // changed: tell the clients and the FE mirror.
    void note_component(const char* kind, const std::string& name, CompHealth h, const std::string& reason) {
        std::unique_lock<std::mutex> lk(mu_);
        Comp c{ kind, name, h, reason, xi::wall_ms() };
        emit_(lk, &c);
    }

    // Read the script component for a get_health snapshot. Returns false when no
    // script is loaded.
    bool script_snapshot(std::string& name, CompHealth& health,
                         std::string& reason, int64_t& since_ms) const {
        std::lock_guard<std::mutex> lk(mu_);
        if (!script_present_) return false;
        name = script_name_; health = script_health_;
        reason = script_reason_; since_ms = script_since_;
        return true;
    }

    // --- per-instance rows (P2a, production-ready-core §1.1) -------------------
    //
    // One row per instance: core-owned `lifecycle`, a two-slot `service` (the
    // plugin's self-report via xi.health@1 and the core's fill-in; the worse one
    // is the effective value, ties go to core), the plugin's free `custom` token,
    // and the derived legacy `health`. The core slot is the old runtime-fault
    // overlay (plugin_fault / quarantined) plus prepare_failed / load_failed /
    // fault_streak. A plugin report never touches the core slot, so a plugin
    // cannot clear a core-set crash/quarantine by reporting ok.
    //
    // Every row change appends one `instance_state` journal record through the
    // row notifier (called UNDER mu_ so journal order == change order; the
    // notifier must not call back into the registry). health_changed stays the
    // WS projection and fires only when the derived legacy health/reason or the
    // top state changes. Control plane only: nothing here runs per frame.

    // Called with one row JSON (the `instance_state` record body) per change.
    using RowNotifier = std::function<void(const std::string& row_json)>;
    void set_row_notifier(RowNotifier fn) {
        std::lock_guard<std::mutex> lk(mu_);
        row_notifier_ = std::move(fn);
    }

    // Mark the core slot from the legacy CompHealth levels (kept for the existing
    // call sites): Degraded -> degraded; Failed + quarantined -> unavailable;
    // Failed otherwise -> fault.
    void mark_instance_fault(const std::string& name, CompHealth health,
                             const std::string& reason) {
        Service s = health == CompHealth::Ok ? Service::Ok
                  : health == CompHealth::Degraded ? Service::Degraded
                  : reason == kReasonQuarantined ? Service::Unavailable
                  : Service::Fault;
        set_core_service(name, s, reason);
    }

    // Set the core slot. Coalesces an identical value. An active quarantine is
    // only lifted by an explicit clear (clear_instance_degraded — operator
    // re-commit / successful reinit / fresh adapter): a later crash or a failed
    // recovery attempt (prepare_failed) never downgrades it, because the adapter
    // stays gated (review #12).
    // `out`: the instance does not run at all. It only matters for the prepare-time reasons
    // (load_time_): a def that was refused while the plugin goes on with the one before it
    // is the editor's problem and leaves the line `running`; an instance that is not there
    // is the line's problem and makes it `degraded`. Left out: as it was told for this reason.
    void set_core_service(const std::string& name, Service s, const std::string& reason,
                          std::optional<bool> out_now = std::nullopt) {
        std::unique_lock<std::mutex> lk(mu_);
        Row& r = rows_[name];
        const bool out = s != Service::Ok && out_now.value_or(r.c_svc == s && r.c_reason == reason && r.c_out);
        if (r.c_svc == s && r.c_reason == reason && r.c_out == out) { prune_if_default_(name); return; }
        if (s != Service::Ok && r.c_reason == kReasonQuarantined &&
            service_rank(s) <= service_rank(r.c_svc)) { prune_if_default_(name); return; }
        r.c_svc = s;
        r.c_out = out;
        r.c_reason = (s == Service::Ok) ? std::string() : reason;
        changed_(lk, name);
    }

    // Set the core slot only when it is ok or holds a milder value (an inferred
    // fault_streak never masks a crash/quarantine/prepare failure).
    void raise_core_service(const std::string& name, Service s, const std::string& reason) {
        std::unique_lock<std::mutex> lk(mu_);
        Row& r = rows_[name];
        if (r.c_svc != Service::Ok && service_rank(r.c_svc) >= service_rank(s)) {
            prune_if_default_(name); return;
        }
        r.c_svc = s; r.c_reason = reason; r.c_out = false;
        changed_(lk, name);
    }

    // Clear the core slot (re-activated / reinit ok / commit). No-op (no event)
    // when the core slot was already ok. Returns true if it changed.
    bool clear_instance_degraded(const std::string& name) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() || it->second.c_svc == Service::Ok) return false;
        it->second.c_svc = Service::Ok;
        it->second.c_reason.clear();
        changed_(lk, name);
        return true;
    }

    // Clear the core slot only if it currently holds `reason` (fault_streak).
    bool clear_core_if(const std::string& name, const std::string& reason) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() || it->second.c_svc == Service::Ok || it->second.c_reason != reason)
            return false;
        it->second.c_svc = Service::Ok;
        it->second.c_reason.clear();
        changed_(lk, name);
        return true;
    }

    // A fault_streak edge (P2a opt-in). The edge's sign is only a hint: under the
    // lock re-read the streak and publish what it is NOW (see FaultStreak).
    void streak_edge(const std::string& name, const FaultStreak& fs) {
        std::unique_lock<std::mutex> lk(mu_);
        Row& r = rows_[name];
        if (fs.latched()) {
            if (r.c_svc != Service::Ok) { prune_if_default_(name); return; }   // never masks
            r.c_svc = Service::Degraded; r.c_reason = kReasonFaultStreak;
        } else {
            if (r.c_svc == Service::Ok || r.c_reason != kReasonFaultStreak) {
                prune_if_default_(name); return;
            }
            r.c_svc = Service::Ok; r.c_reason.clear();
        }
        changed_(lk, name);
    }

    // An output did not take the last pack pushed to it (or does again). Apart from the core
    // slot: taking a pack again says nothing about a crash or a refused def.
    // True if it changed.
    bool set_undelivered(const std::string& name, bool on) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() ? !on : it->second.undelivered == on) return false;
        rows_[name].undelivered = on;
        changed_(lk, name);
        return true;
    }

    // Drop every core slot (legacy: project open). One row event per change.
    void clear_all_instance_degraded() {
        std::vector<std::string> names;
        {
            std::lock_guard<std::mutex> lk(mu_);
            for (auto& [n, r] : rows_) if (r.c_svc != Service::Ok) names.push_back(n);
        }
        for (auto& n : names) clear_instance_degraded(n);
    }

    // The core slot as the legacy overlay (true when it is not ok).
    bool instance_fault(const std::string& name, CompHealth& health,
                        std::string& reason, int64_t& since_ms) const {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() || it->second.c_svc == Service::Ok) return false;
        health = legacy_health(it->second.c_svc);
        reason = it->second.c_reason;
        since_ms = it->second.c_since;
        return true;
    }

    // Core-only lifecycle. Coalesced.
    void set_lifecycle(const std::string& name, Lifecycle lc) {
        std::unique_lock<std::mutex> lk(mu_);
        Row& r = rows_[name];
        if (r.present && r.lc == lc) return;
        r.lc = lc;
        changed_(lk, name);
    }

    bool lifecycle_of(const std::string& name, Lifecycle& lc) const {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() || !it->second.present) return false;
        lc = it->second.lc;
        return true;
    }

    // Plugin self-report into the plugin slot. Returns true if anything changed
    // (an identical repeat is a compare and nothing else).
    bool plugin_report(const std::string& name, Service s, const std::string& reason,
                       const std::string& detail) {
        std::unique_lock<std::mutex> lk(mu_);
        return plugin_report_locked_(lk, name, 0, s, reason, detail);
    }

    bool plugin_set_custom(const std::string& name, const std::string& token) {
        std::unique_lock<std::mutex> lk(mu_);
        return plugin_set_custom_locked_(lk, name, 0, token);
    }

    // Reset the plugin-owned fields unless they were written through a token
    // that is still bound (= by a live adapter). Used after a reload/reopen: the
    // dead plugin object's report goes, while a report the FRESH adapter made
    // during its initial set_def or right after insertion survives (review #14).
    void clear_stale_plugin_fields(const std::string& name) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end()) return;
        Row& r = it->second;
        if (r.p_token != 0 && tokens_.count(r.p_token)) return;
        if (r.p_svc == Service::Ok && r.custom.empty()) return;
        r.p_svc = Service::Ok; r.p_reason.clear(); r.p_detail.clear(); r.custom.clear();
        r.p_token = 0;
        changed_(lk, name);
    }

    // Reset the plugin-owned fields (a fresh plugin object: reinit). Emits once.
    void clear_plugin_fields(const std::string& name) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end()) return;
        Row& r = it->second;
        if (r.p_svc == Service::Ok && r.custom.empty()) return;
        r.p_svc = Service::Ok; r.p_reason.clear(); r.p_detail.clear(); r.custom.clear();
        r.p_token = 0;
        changed_(lk, name);
    }

    // The instance is gone (remove / rename-away / project close). Emits one
    // final record with "removed":true. Tokens bound to it go stale.
    void remove_row(const std::string& name) {
        std::unique_lock<std::mutex> lk(mu_);
        // Tokens first, row or no row: an instance removed before its first report
        // has no row yet, and its late report would create one.
        for (auto t = tokens_.begin(); t != tokens_.end();)
            t = (t->second == name) ? tokens_.erase(t) : std::next(t);
        auto it = rows_.find(name);
        if (it == rows_.end()) return;
        Row gone = it->second;
        rows_.erase(it);
        pending_.erase(name);
        if (gone.present && row_notifier_) row_notifier_(row_json_(name, gone, true));
        const bool legacy_bad = gone.pub_h != CompHealth::Ok || !gone.pub_reason.empty();
        recompute_locked_();
        if (legacy_bad || pub_state_ != state_) emit_(lk, nullptr);
    }

    void remove_all_rows() {
        std::vector<std::string> names = row_names();
        for (auto& n : names) remove_row(n);
    }

    std::vector<std::string> row_names() const {
        std::lock_guard<std::mutex> lk(mu_);
        std::vector<std::string> out;
        for (auto& [n, r] : rows_) if (r.present) out.push_back(n);
        return out;
    }

    // A row as get_health serves it. Returns false when there is no row.
    struct RowView {
        Lifecycle lc = Lifecycle::Starting;
        Service service = Service::Ok;
        bool origin_core = true;
        std::string reason, detail, custom;
        int64_t since_ms = 0;
        CompHealth health = CompHealth::Ok;
    };
    bool row(const std::string& name, RowView& v) const {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = rows_.find(name);
        if (it == rows_.end() || !it->second.present) return false;
        const Row& r = it->second;
        v.lc = r.lc; v.service = r.eff; v.origin_core = r.eff_core;
        v.reason = r.eff_reason; v.detail = r.eff_core ? std::string() : r.p_detail;
        v.custom = r.custom; v.since_ms = r.eff_since; v.health = legacy_health(r.eff);
        return true;
    }

    // The extra row fields appended to an instance component (`,"k":v` form).
    static std::string row_extra(const RowView& v) {
        std::string o = ",\"lifecycle\":";
        health_json_str(o, lifecycle_name(v.lc));
        o += ",\"service\":";  health_json_str(o, service_name(v.service));
        o += ",\"origin\":";   health_json_str(o, v.origin_core ? "core" : "plugin");
        o += ",\"custom\":";   health_json_str(o, v.custom);
        o += ",\"detail\":";   health_json_str(o, v.detail);
        return o;
    }

    // --- xi.health@1 tokens ---------------------------------------------------
    // A token is the instance adapter's ImagePool owner id. Owner ids come from
    // one monotonic counter and are never reused, so the token IS a generation
    // tag: a removed-then-recreated instance gets a new token and the old one
    // can never address the new row. Binding is EXPLICIT: the adapter binds its
    // id when it adopts it (before its initial set_def, so a startup report is
    // kept — review #14) and forgets it in its dtor. There is no lazy resolver:
    // resolving + mutating happen under ONE acquisition of mu_, touching only
    // this map — a plugin-owned reporting thread never holds (or extends the
    // lifetime of) any adapter (reviews #2 / #9). remove_row drops every token
    // bound to the row, so a late report from a removed instance answers -1 and
    // cannot resurrect it.
    void bind_token(uint64_t token, const std::string& name) {
        if (token == 0 || name.empty()) return;
        std::lock_guard<std::mutex> lk(mu_);
        tokens_[token] = name;
    }
    void forget_token(uint64_t token) {
        std::lock_guard<std::mutex> lk(mu_);
        tokens_.erase(token);
    }
    // The bound instance name, or "" for a stale/unknown token (introspection).
    std::string bound_name(uint64_t token) const {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = tokens_.find(token);
        return it == tokens_.end() ? std::string() : it->second;
    }
    // The xi.health@1 verbs. 0 = applied or coalesced, -1 = stale/unknown token,
    // -2 = bad argument.
    int32_t token_report(uint64_t token, int32_t service, const char* reason,
                         const char* detail) {
        if (service < 0 || service > 3) return -2;
        std::unique_lock<std::mutex> lk(mu_);
        auto it = tokens_.find(token);
        if (token == 0 || it == tokens_.end()) return -1;
        const std::string name = it->second;
        plugin_report_locked_(lk, name, token, static_cast<Service>(service),
                              reason ? reason : "", detail ? detail : "");
        return 0;
    }
    int32_t token_set_custom(uint64_t token, const char* custom) {
        std::unique_lock<std::mutex> lk(mu_);
        auto it = tokens_.find(token);
        if (token == 0 || it == tokens_.end()) return -1;
        const std::string name = it->second;
        plugin_set_custom_locked_(lk, name, token, custom ? custom : "");
        return 0;
    }

    // --- sources (xi.source@1) ----------------------------------------------
    // A source declares what is expected of it; that is only stored here. check_sources()
    // (the main loop, a few times per second) compares it with the age of the last frame.
    static constexpr int kSourceStartMs = 3000;   // time to come up after the line did
    int32_t token_source(uint64_t token, bool on, bool expected, int32_t max_gap_ms) {
        if (max_gap_ms < 0) return -2;
        std::lock_guard<std::mutex> lk(mu_);
        auto it = tokens_.find(token);
        if (token == 0 || it == tokens_.end()) return -1;
        Source& s = sources_[it->second];
        if (s.token != token || s.on != on || s.expected != expected) s.unpublished = true;
        s.told = true;
        s.token = token; s.on = on; s.expected = expected; s.max_gap_ms = max_gap_ms;
        return 0;
    }
    // `ages`: ms since the last frame, by instance; a missing one has made none. Returns what
    // is wrong since this call, {instance, reason}. Recovers by itself: nothing is latched.
    // Time in which the line was not up does not count. Commands do count, however busy they
    // keep the main loop: a held lane lets a source go on after 250 ms at most. But a source
    // that declares again (its def was set: a camera connects again) gets ONE new interval
    // per silence, so that commands that come all the time cannot hide it.
    // `unheard`: instances whose frames no workflow takes; also such that declare nothing.
    std::vector<std::pair<std::string, std::string>> check_sources(int64_t mono, const std::map<std::string, int64_t>& ages,
                                                                   const std::set<std::string>& unheard = {}) {
        std::vector<std::pair<std::string, std::string>> news;
        std::vector<std::string> evs;
        std::unique_lock<std::mutex> lk(mu_);
        const bool up = state_ == SysState::Running || state_ == SysState::Degraded;
        if (!up) src_quiet_from_ = mono;
        for (auto& n : unheard)
            if (auto& s = sources_[n]; s.token == 0) s.on = s.expected = true;   // not declared: it is here as long as it is unheard
        for (auto it = sources_.begin(); it != sources_.end();) {
            const auto t = tokens_.find(it->second.token);
            if (t != tokens_.end() ? t->second == it->first : it->second.token == 0 && unheard.count(it->first)) { ++it; continue; }
            Source gone = it->second;   // its object is gone, and the one after it declared nothing
            const std::string name = it->first;
            it = sources_.erase(it);
            recompute_locked_();
            gone.reason.clear();
            gone.on = gone.expected = true;   // a client drops what it showed of it
            const Comp c = source_comp_(name, gone);
            evs.push_back(event_locked_(&c));
        }
        for (auto& [name, s] : sources_) {
            if (const auto a = ages.find(name); a != ages.end() && mono - a->second > s.frame_mono) {
                s.frame_mono = mono - a->second;
                s.renewed = s.renewed && s.frame_mono <= s.changed_mono;
            }
            if (s.unpublished || (std::exchange(s.told, false) && s.reason.empty() && !s.renewed)) {
                s.renewed = !s.unpublished;
                s.changed_mono = mono;
            }
            s.told = false;
            const int64_t from = (std::max)(src_quiet_from_, s.changed_mono);
            std::string reason;
            if (!s.on) {
                if (s.expected && mono - from >= kSourceStartMs) reason = kReasonSourceOff;
            }
            else if (s.max_gap_ms > 0 && mono - (std::max)(from, s.frame_mono) > s.max_gap_ms) reason = kReasonSourceSilent;
            else if (unheard.count(name)) reason = kReasonNotInspected;
            if (reason == s.reason && !s.unpublished) continue;
            if (reason != s.reason) {
                s.reason = reason;
                s.since_ms = xi::wall_ms();
                if (!reason.empty()) news.emplace_back(name, reason);
            }
            s.unpublished = false;
            recompute_locked_();
            const Comp c = source_comp_(name, s);
            evs.push_back(event_locked_(&c));
        }
        Notifier n = notifier_;
        lk.unlock();
        if (n) for (auto& e : evs) n(e);
        return news;
    }
    struct SourceView { CompHealth health; std::string reason; int64_t since_ms; std::string extra; };
    std::map<std::string, SourceView> source_snapshot() const {
        std::lock_guard<std::mutex> lk(mu_);
        std::map<std::string, SourceView> out;
        for (auto& [n, s] : sources_) {
            const Comp c = source_comp_(n, s);
            out[n] = SourceView{ c.health, c.reason, c.since_ms, c.extra };
        }
        return out;
    }

    // --- snapshot helpers ----------------------------------------------------

    // The top-level state + its since-ms, atomically. Used by get_health.
    void state_snapshot(SysState& s, int64_t& since_ms) const {
        std::lock_guard<std::mutex> lk(mu_);
        s = state_; since_ms = state_since_ms_;
    }

    // --- FE mirror --------------------------------------------------------------
    //
    // The FE supervisor cannot read `get_health` (it holds no WS client — that
    // single slot belongs to the HMI/extension; see docs/internals/fe-be.md). So
    // the BE mirrors just the *top-level* health into a tiny file the FE already
    // polls (like the heartbeat file), and the FE re-exposes it in fe_status. This
    // is the whole projection the FE needs: the state, when it was entered, and the
    // last runtime/fault reason that drove a degraded/fault. It is written ONLY on
    // health_changed (lifecycle/fault events — never per frame), so it stays a
    // lifecycle-rate write. `last_reason_` carries the reason of the component that
    // last drove a non-ok state (plugin_fault / compile_error / watchdog_trip);
    // it clears when the machine returns to a clean running/loaded/boot state.
    //
    // Rendered here (pure, unit-testable) so the service layer only does the I/O.
    std::string mirror_json() const {
        std::lock_guard<std::mutex> lk(mu_);
        std::string o = "{\"state\":";
        health_json_str(o, sys_state_name(state_));
        o += ",\"since_ms\":" + std::to_string(state_since_ms_);
        o += ",\"last_reason\":"; health_json_str(o, last_reason_);
        o += ",\"component\":"; health_json_str(o, last_component_);
        o += ",\"sources_off\":[";
        bool first = true;
        for (auto& [n, s] : sources_) if (!s.on) { if (!first) o += ","; first = false; health_json_str(o, n); }
        o += "]";
        o += ",\"ts_ms\":" + std::to_string(xi::wall_ms());
        o += "}";
        return o;
    }

    // The three mirror fields, atomically (for a consumer that wants them typed
    // rather than as JSON — and for the unit test).
    void mirror_snapshot(std::string& state, int64_t& since_ms,
                         std::string& last_reason) const {
        std::lock_guard<std::mutex> lk(mu_);
        state = sys_state_name(state_);
        since_ms = state_since_ms_;
        last_reason = last_reason_;
    }

    // Build one component JSON object (shared by get_health and the event). The
    // caller supplies whatever extra derived fields it wants appended (already
    // formatted as `,"k":v` fragments) via `extra`.
    static void append_component(std::string& out, const char* kind,
                                 const std::string& name, CompHealth health,
                                 const std::string& reason, int64_t since_ms,
                                 const std::string& extra = std::string()) {
        out += "{\"kind\":";        health_json_str(out, kind);
        out += ",\"name\":";        health_json_str(out, name);
        out += ",\"health\":";      health_json_str(out, comp_health_name(health));
        out += ",\"reason_code\":"; health_json_str(out, reason);
        out += ",\"since_ms\":" + std::to_string(since_ms);
        out += extra;
        out += "}";
    }

    // Test/introspection: reset to a clean Boot with no components. NOT used in
    // production (the process starts clean); exists so a test can drive the
    // machine from a known state.
    void reset_for_test() {
        std::lock_guard<std::mutex> lk(mu_);
        state_ = SysState::Boot;
        state_since_ms_ = xi::wall_ms();
        script_present_ = false;
        script_health_ = CompHealth::Ok;
        script_reason_.clear();
        script_name_.clear();
        rows_.clear();
        tokens_.clear();
        pending_.clear();
        sources_.clear();
        src_quiet_from_ = 0;
        last_reason_.clear();
        last_component_.clear();
        pub_state_ = SysState::Boot;
    }

    // --- publication coalescing ------------------------------------------------
    // A plugin-originated row change (xi.health@1 report / set_custom) is
    // published — one `instance_state` journal record + health_changed if the
    // legacy view moved — at most once per row per `window` ms. The row itself
    // (what get_health reads) always holds the latest state at once; changes
    // inside the window only mark the row pending and count `coalesced`; a
    // flusher thread publishes the row's FINAL state when the window ends.
    // Core changes (lifecycle, faults, quarantine) publish immediately and carry
    // any pending plugin change with them. 0 = publish every change (tests).
    void set_publish_window_ms(int ms) {
        std::lock_guard<std::mutex> lk(mu_);
        window_ms_ = ms < 0 ? 0 : ms;
    }
    int publish_window_ms() const {
        std::lock_guard<std::mutex> lk(mu_);
        return window_ms_;
    }

private:
    HealthRegistry() : state_since_ms_(xi::wall_ms()) {}

    struct Comp {
        const char* kind; std::string name; CompHealth health;
        std::string reason; int64_t since_ms;
        std::string extra;   // `,"k":v` members of the event's component
    };
    struct Row {
        bool        present = false;          // false = created by a coalesced no-op lookup
        Lifecycle   lc = Lifecycle::Starting;
        Service     p_svc = Service::Ok;      // plugin slot
        std::string p_reason, p_detail;
        uint64_t    p_token = 0;              // token that last wrote the plugin fields (0 = direct)
        Service     c_svc = Service::Ok;      // core slot
        std::string c_reason;
        bool        c_out = false;            // it does not run at all (set_core_service)
        int64_t     c_since = 0;
        bool        undelivered = false;      // set_undelivered
        std::string custom;
        Service     eff = Service::Ok;        // effective (worst wins, tie -> core)
        bool        eff_core = true;
        std::string eff_reason;
        int64_t     eff_since = 0;
        // publication state (coalescing)
        int64_t     pub_ms = 0;               // mono ms of the last published record (0 = never)
        uint32_t    coalesced = 0;            // changes folded since the last record
        CompHealth  pub_h = CompHealth::Ok;   // legacy view last projected onto health_changed (never a quiet_ one after ok)
        std::string pub_reason;
    };
    struct Source {
        uint64_t    token = 0;
        bool        on = false, expected = false;
        int         max_gap_ms = 0;
        int64_t     changed_mono = 0;         // when check_sources saw the last on / expected change
        int64_t     frame_mono = 0;           // the last frame it saw
        bool        told = false, renewed = false;   // declared since the last check; that gave it a new interval already
        std::string reason;                   // "" = ok
        int64_t     since_ms = 0;             // wall ms of the last reason change
        bool        unpublished = true;
    };

public:
    // Clip to at most `n` bytes without splitting a UTF-8 sequence (review #24):
    // back off over continuation bytes so the cut lands on a lead byte.
    static std::string clip_utf8(const std::string& s, size_t n) {
        if (s.size() <= n) return s;
        size_t k = n;
        while (k > 0 && (static_cast<unsigned char>(s[k]) & 0xC0) == 0x80) --k;
        return s.substr(0, k);
    }
private:
    static std::string clip_(const std::string& s, size_t n) { return clip_utf8(s, n); }

    // Unlock-safe: both may end in changed_ -> emit_, which releases `lk`.
    bool plugin_report_locked_(std::unique_lock<std::mutex>& lk, const std::string& name,
                               uint64_t token, Service s, const std::string& reason,
                               const std::string& detail) {
        Row& r = rows_[name];
        const std::string rs = (s == Service::Ok) ? std::string() : clip_(reason, 64);
        const std::string ds = (s == Service::Ok) ? std::string() : clip_(detail, 512);
        if (r.p_svc == s && r.p_reason == rs && r.p_detail == ds) {
            if (r.present) r.p_token = token;
            prune_if_default_(name); return false;
        }
        r.p_svc = s; r.p_reason = rs; r.p_detail = ds; r.p_token = token;
        changed_(lk, name, /*plugin=*/true);
        return true;
    }
    bool plugin_set_custom_locked_(std::unique_lock<std::mutex>& lk, const std::string& name,
                                   uint64_t token, const std::string& custom) {
        Row& r = rows_[name];
        const std::string t = clip_(custom, 64);
        if (r.custom == t) {
            if (r.present) r.p_token = token;
            prune_if_default_(name); return false;
        }
        r.custom = t; r.p_token = token;
        changed_(lk, name, /*plugin=*/true);
        return true;
    }

    void prune_if_default_(const std::string& name) {
        auto it = rows_.find(name);
        if (it != rows_.end() && !it->second.present) rows_.erase(it);
    }

    // A refused def whose plugin still runs with another one: it is in get_health and in the
    // journal, but it does not make the line `degraded` and is not pushed. Trying a def that
    // the plugin does not take must not alarm a line that goes on inspecting.
    static bool quiet_(const Row& r) {
        return r.eff_core && !r.c_out && refused_def_(r.eff_reason);
    }
    static bool refused_def_(const std::string& reason) {
        return reason == kReasonPrepareFailed || reason == kReasonLoadFailed || reason == kReasonAssetMissing;
    }
    // Does this row hold the top state in `degraded`?
    static bool runtime_unhealthy_(const Row& r) { return r.eff != Service::Ok && !quiet_(r); }

    static Comp source_comp_(const std::string& name, const Source& s) {
        return Comp{ kKindSource, name, s.reason.empty() ? CompHealth::Ok : CompHealth::Degraded, s.reason, s.since_ms, source_extra_(s) };
    }
    static std::string source_extra_(const Source& s) {
        return std::string(",\"on\":") + (s.on ? "true" : "false") + ",\"expected\":" + (s.expected ? "true" : "false")
             + ",\"max_gap_ms\":" + std::to_string(s.max_gap_ms);
    }

    std::string row_json_(const std::string& name, const Row& r, bool removed) const {
        std::string o = "{\"name\":";
        health_json_str(o, name);
        o += ",\"lifecycle\":"; health_json_str(o, lifecycle_name(r.lc));
        o += ",\"service\":";   health_json_str(o, service_name(r.eff));
        o += ",\"origin\":";    health_json_str(o, r.eff_core ? "core" : "plugin");
        o += ",\"reason_code\":"; health_json_str(o, r.eff_reason);
        o += ",\"detail\":";    health_json_str(o, r.eff_core ? std::string() : r.p_detail);
        o += ",\"custom\":";    health_json_str(o, r.custom);
        o += ",\"since_ms\":" + std::to_string(r.eff_since);
        o += ",\"health\":";    health_json_str(o, comp_health_name(legacy_health(r.eff)));
        o += ",\"coalesced\":" + std::to_string(r.coalesced);
        if (removed) o += ",\"removed\":true";
        o += "}";
        return o;
    }

    // A row field changed (caller already mutated it under mu_). Re-derive the
    // effective service, then publish (journal the row, project onto
    // health_changed when the legacy view or the top state moved) — or, for a
    // plugin change inside the row's publication window, only mark it pending
    // (a compare + store; the flusher publishes the final state).
    void changed_(std::unique_lock<std::mutex>& lk, const std::string& name, bool plugin = false) {
        Row& r = rows_[name];
        const bool was_present = r.present;
        r.present = true;
        const int64_t now = xi::wall_ms();
        Service eff; bool core; std::string reason;
        if (r.c_svc != Service::Ok && service_rank(r.c_svc) >= service_rank(r.p_svc)) {
            eff = r.c_svc; core = true; reason = r.c_reason;
        } else if (r.p_svc != Service::Ok) {
            eff = r.p_svc; core = false; reason = r.p_reason;
        } else {
            eff = Service::Ok; core = true;
        }
        // It runs and its packs are lost: that is said when nothing worse is, and before a
        // refused def that does not stop it (quiet_).
        if (r.undelivered && (eff == Service::Ok || (core && !r.c_out && refused_def_(reason)))) {
            eff = Service::Degraded; core = true; reason = kReasonUndelivered;
        }
        if (!was_present || eff != r.eff || core != r.eff_core || reason != r.eff_reason)
            r.eff_since = now;
        if (r.c_svc != Service::Ok && r.c_since == 0) r.c_since = now;
        if (r.c_svc == Service::Ok) r.c_since = 0;
        r.eff = eff; r.eff_core = core; r.eff_reason = reason;
        recompute_locked_();
        const int64_t mono = xi::mono_ms();
        if (plugin && window_ms_ > 0 && r.pub_ms != 0 && mono - r.pub_ms < window_ms_) {
            ++r.coalesced;
            if (pending_.insert(name).second) {
                if (!flusher_started_) {
                    flusher_started_ = true;
                    std::thread([this] { flush_loop_(); }).detach();   // leaked like the registry
                }
                flush_cv_.notify_one();
            }
            return;   // lk still held; caller releases
        }
        std::string ev = publish_locked_(name, r, mono);
        if (ev.empty()) return;
        Notifier n = notifier_;
        lk.unlock();
        if (n) n(ev);
    }

    // Journal the row and build the health_changed event (empty when the legacy
    // view and the top state are unchanged since the last projection). Under mu_.
    std::string publish_locked_(const std::string& name, Row& r, int64_t mono) {
        pending_.erase(name);
        if (row_notifier_) row_notifier_(row_json_(name, r, false));
        r.pub_ms = mono ? mono : 1;
        r.coalesced = 0;
        const CompHealth h = legacy_health(r.eff);
        // A quiet one is pushed only where it replaces something that was.
        const bool legacy_changed = (h != r.pub_h || r.eff_reason != r.pub_reason)
                                    && !(quiet_(r) && r.pub_h == CompHealth::Ok);
        if (!legacy_changed && pub_state_ == state_) return {};
        r.pub_h = h; r.pub_reason = r.eff_reason;
        Comp c{ kKindInstance, name, h, r.eff_reason, r.eff_since };
        return event_locked_(&c);
    }

    // The flusher: publishes each pending row when its window has passed. Holds
    // mu_ only to collect + journal; sends the events after unlocking.
    void flush_loop_() {
        std::unique_lock<std::mutex> lk(mu_);
        for (;;) {
            flush_cv_.wait(lk, [&] { return !pending_.empty(); });
            const int64_t mono = xi::mono_ms();
            int64_t next = INT64_MAX;
            std::vector<std::string> evs;
            for (auto it = pending_.begin(); it != pending_.end();) {
                auto rit = rows_.find(*it);
                if (rit == rows_.end()) { it = pending_.erase(it); continue; }
                Row& r = rit->second;
                const int64_t due = r.pub_ms + window_ms_;
                if (mono < due) { next = (std::min)(next, due); ++it; continue; }
                const std::string name = *it;
                ++it;   // publish_locked_ erases `name` from pending_
                std::string ev = publish_locked_(name, r, mono);
                if (!ev.empty()) evs.push_back(std::move(ev));
            }
            if (!evs.empty()) {
                Notifier n = notifier_;
                lk.unlock();
                if (n) for (auto& e : evs) n(e);
                lk.lock();
                continue;
            }
            if (next != INT64_MAX)
                flush_cv_.wait_for(lk, std::chrono::milliseconds(std::max<int64_t>(1, next - mono)));
        }
    }

    // While running/degraded, the top-level state tracks whether anything that the line
    // needs is unhealthy: the script failed, an instance has a fault or does not run, a
    // source is silent or off although it should be on. Called under mu_.
    // What holds the state in `degraded`: {reason, component name}; reason "" = nothing.
    std::pair<std::string, std::string> culprit_() const {
        auto named = [](const std::string& reason, const std::string& n) { return std::pair(reason.empty() ? std::string("fault") : reason, n); };
        if (script_present_ && script_health_ != CompHealth::Ok) return named(script_reason_, script_name_);
        for (auto& [n, r] : rows_) if (runtime_unhealthy_(r)) return named(r.eff_reason, n);
        for (auto& [n, s] : sources_) if (!s.reason.empty()) return named(s.reason, n);
        return {};
    }
    void recompute_locked_() {
        if (state_ != SysState::Running && state_ != SysState::Degraded) return;
        SysState want = culprit_().first.empty() ? SysState::Running : SysState::Degraded;
        if (want != state_) {
            state_ = want;
            state_since_ms_ = xi::wall_ms();
        }
    }

    // Build the health_changed event and fire the notifier OUTSIDE the lock (the
    // send must not hold mu_). Takes the held unique_lock, unlocks it, notifies.
    void emit_(std::unique_lock<std::mutex>& lk, const Comp* comp) {
        std::string ev = event_locked_(comp);
        Notifier n = notifier_;
        lk.unlock();
        if (n) n(ev);
    }

    // Render one health_changed event (under mu_) and record the projected top
    // state.
    std::string event_locked_(const Comp* comp) {
        pub_state_ = state_;
        // Maintain the FE-mirror's `last_reason_` off the same events. A component
        // change with a reason (the runtime-fault / compile-fail paths) is what the
        // FE wants to see; the fatal `fault` state carries watchdog_trip even with
        // no component; a clean return to running/loaded/boot clears it.
        // Without a component, or when the one that changed is fine again: one that is still
        // bad (a script that did not load, in project_loaded), else nothing.
        if (comp && !comp->reason.empty())              { last_reason_ = comp->reason; last_component_ = comp->name; }
        else if (state_ == SysState::Fault)             { last_reason_ = kReasonWatchdogTrip; last_component_.clear(); }
        else if (state_ != SysState::Draining)          std::tie(last_reason_, last_component_) = culprit_();
        std::string ev = "{\"type\":\"event\",\"name\":\"health_changed\",\"data\":{";
        ev += "\"schema\":";     health_json_str(ev, kHealthSchema);
        ev += ",\"state\":";     health_json_str(ev, sys_state_name(state_));
        ev += ",\"since_ms\":" + std::to_string(state_since_ms_);
        if (comp) {
            ev += ",\"component\":{\"kind\":"; health_json_str(ev, comp->kind);
            ev += ",\"name\":";                health_json_str(ev, comp->name);
            ev += ",\"health\":";              health_json_str(ev, comp_health_name(comp->health));
            ev += ",\"reason_code\":";         health_json_str(ev, comp->reason);
            ev += comp->extra;
            ev += "}";
        }
        ev += ",\"ts_ms\":" + std::to_string(xi::wall_ms());
        ev += "}}";
        return ev;
    }

    mutable std::mutex mu_;
    SysState state_ = SysState::Boot;
    int64_t  state_since_ms_ = 0;

    bool        script_present_ = false;
    CompHealth  script_health_  = CompHealth::Ok;
    std::string script_reason_;
    std::string script_name_;
    int64_t     script_since_ = 0;

    std::map<std::string, Row> rows_;              // instance name -> state row (P2a)
    std::map<uint64_t, std::string> tokens_;       // xi.health@1 token -> bound name
    RowNotifier   row_notifier_;
    std::string last_reason_;   // FE-mirror: reason that drove the last non-ok state
    std::string last_component_;   // ... and whose it was
    std::map<std::string, Source> sources_;        // declared through xi.source@1, by instance
    int64_t  src_quiet_from_ = 0;
    Notifier notifier_;
    SysState pub_state_ = SysState::Boot;       // top state last projected onto health_changed
    int      window_ms_ = 50;                   // per-row publication window (plugin changes)
    std::set<std::string> pending_;             // rows with an unpublished change (<= #rows)
    std::condition_variable flush_cv_;
    bool     flusher_started_ = false;
};

// Convenience accessor mirroring xi::health() call sites.
inline HealthRegistry& health() { return HealthRegistry::instance(); }

}  // namespace xi

#endif  // XI_HEALTH_HPP
