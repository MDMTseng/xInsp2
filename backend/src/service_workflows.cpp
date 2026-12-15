//
// service_workflows.cpp — script workflows, P2b-1 (production-ready-core.md §1.2,
// §1.3): the declared table of the active script, list_workflows, the `workflow`
// and `workflow_state` journal kinds, use-trace health propagation (used_by) and
// the kind:"workflow" rows of get_health.
//
// Everything here is control plane except the two hot-path hooks, which live in
// xi_workflow_table.hpp (WorkflowRt::note_use / next_seq) and wf_after_run_
// below (one relaxed load per flag; acts only on an edge).
//
// P2b-2: a project `workflows` block routes triggered frames to each
// subscribing workflow's own lane (service_dispatch.cpp); without one, every
// triggered frame runs `main` (legacy). P2b-3: calls between workflows live in
// service_wf_call.cpp; the workflow-scoped commit barrier in service_dispatch.cpp.
//
#include <algorithm>
#include <atomic>
#include <condition_variable>
#include <functional>
#include <map>
#include <set>
#include <memory>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#include <yyjson.h>

#include "service_cmds.hpp"
#include <xi/xi_event_journal.hpp>
#include <xi/xi_health.hpp>
#include <xi/xi_instance.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_plugin_manager.hpp>
#include <xi/xi_script_loader.hpp>
#include <xi/xi_workflow_table.hpp>
#include <xi/xi_ws_server.hpp>

namespace {

using xi::wf::Decl;
using xi::wf::WorkflowRt;

// The declared table of the ACTIVE script (control-plane copy) and the run-side
// decl of `main`. g_main_decl is guarded by g_eng.script_mu (swapped and
// snapshotted under it); the rest by g_mu.
std::shared_ptr<const Decl> g_main_decl;
// P2b-2: run-side decls of every TABLE workflow by name (guarded by
// g_eng.script_mu, like g_main_decl) — a non-main lane snapshots its own.
std::map<std::string, std::shared_ptr<const Decl>> g_run_decls;

struct Published { std::string state, health, reason, used; uint64_t gen = 0; bool switching = false; };

std::mutex                       g_mu;
std::vector<Decl>                g_decls;       // the active script's workflows (incl. legacy main)
std::vector<Decl>                g_pending;     // set under script_mu at swap, applied after
std::map<std::string, Published> g_pub;         // last journaled workflow_state per workflow
std::set<std::string>            g_lanes;       // P2b-2: workflows with a spawned lane

Decl legacy_main_() {
    Decl d;
    d.name = "main";
    d.legacy = true;
    return d;
}

std::string io_json_(const std::vector<xi::wf::Io>& v, bool inputs) {
    std::string o = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) o += ',';
        o += "{\"key\":";  xi::json_escape_into(o, v[i].key);
        o += ",\"type\":"; xi::json_escape_into(o, xi::wf::type_name(v[i].type));
        if (inputs) {
            o += ",\"required\":"; o += v[i].required ? "true" : "false";
            if (!v[i].required) { o += ",\"default\":"; xi::json_escape_into(o, v[i].default_json); }
        }
        o += '}';
    }
    return o + "]";
}

std::string sig_(const Decl& d) { return io_json_(d.inputs, true) + io_json_(d.outputs, false); }

// One workflow's control-plane snapshot: everything derive_ reads, taken once
// (under g_mu) so a reply built from it cannot contradict itself.
struct Used { std::string name; bool retired = false; };
struct Snap {
    std::string       name;
    bool              error = false, overflow = false;
    bool              switching = false;   // P2b-3: held by a workflow-scoped commit
    bool              laned = false;   // P2b-2: a lane runs it (captured under g_mu)
    uint64_t          gen = 0, seq = 0, calls = 0;
    std::vector<Used> used;
};

Snap snap_(WorkflowRt& rt) {
    Snap s;
    s.name = rt.name;
    s.error = rt.error();
    s.overflow = rt.trace.overflow();
    s.switching = rt.switching.load(std::memory_order_relaxed);
    s.gen = rt.gen.load(std::memory_order_relaxed);
    s.seq = rt.seq.load(std::memory_order_relaxed);
    s.calls = rt.calls.load(std::memory_order_relaxed);
    s.laned = g_lanes.count(rt.name) != 0;
    for (uint32_t i : rt.trace.members()) {
        Used u;
        u.name = xi::wf::TraceIndex::instance().name_of(i, &u.retired);
        if (u.name.empty()) continue;
        // Dedupe by name: a removed-then-recreated instance leaves a retired
        // index AND the new one in the trace. Report the name once; the live
        // entry wins (the workflow now uses the recreated instance), a
        // retired-only name stays dependency_missing.
        bool merged = false;
        for (auto& o : s.used)
            if (o.name == u.name) { o.retired = o.retired && u.retired; merged = true; break; }
        if (!merged) s.used.push_back(std::move(u));
    }
    return s;
}

std::string names_json_(const std::vector<std::string>& v) {
    std::string o = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) o += ','; xi::json_escape_into(o, v[i]); }
    return o + "]";
}
std::string used_json_(const Snap& s) {
    std::vector<std::string> v;
    for (auto& u : s.used) v.push_back(u.name);
    return names_json_(v);
}

// Row source for derive_: the live registry, or (get_health) the instance rows
// that SAME reply lists, so the two projections agree.
using RowLookup = std::function<bool(const std::string&, xi::HealthRegistry::RowView&)>;
bool registry_row_(const std::string& n, xi::HealthRegistry::RowView& v) { return xi::health().row(n, v); }

// Derived state + propagated health (§1.2 "State, health propagation").
//   state:  error (the latest PUBLISHED result, in wf_seq order, was a system
//           failure) / running (its OWN lane is spawned and dispatching —
//           P2b-2: every workflow listed in the `workflows` block, or `main`
//           in a legacy project, while the engine is started) / ready.
//   health: unknown (empty or overflowed trace: not yet run) / degraded (an
//           instance it used is not service ok + lifecycle ready, or was
//           removed/renamed since it was used: dependency_missing, until the
//           trace is rebuilt by the next script swap / project open) / ok.
Published derive_(const Snap& s, const RowLookup& row) {
    Published p;
    p.state = s.error ? "error"
            : (s.laned && g_eng.continuous.load(std::memory_order_relaxed)) ? "running" : "ready";
    p.used = used_json_(s);
    p.gen = s.gen;
    p.switching = s.switching;
    if (s.used.empty() || s.overflow) { p.health = "unknown"; return p; }
    p.health = "ok";
    int worst = -1;
    for (auto& u : s.used) {
        int rank;
        std::string why;
        if (u.retired) {
            rank = 1000;   // conservatively the worst: the dependency is gone
            why = "dependency_missing";
        } else {
            xi::HealthRegistry::RowView v;
            if (!row(u.name, v)) continue;
            rank = xi::service_rank(v.service);
            if (rank == 0 && v.lc != xi::Lifecycle::Ready) rank = 1;
            why = v.reason.empty() ? std::string(xi::lifecycle_name(v.lc)) : v.reason;
        }
        if (rank > 0 && rank > worst) {
            worst = rank;
            p.health = "degraded";
            p.reason = u.name + ":" + why;
        }
    }
    return p;
}

std::string state_body_(const std::string& name, const Published& p) {
    std::string o = "{\"workflow\":"; xi::json_escape_into(o, name);
    o += ",\"state\":";       xi::json_escape_into(o, p.state);
    o += ",\"health\":";      xi::json_escape_into(o, p.health);
    o += ",\"reason_code\":"; xi::json_escape_into(o, p.reason);
    o += ",\"switching\":"; o += p.switching ? "true" : "false";
    o += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
    o += ",\"script_generation\":" + std::to_string((long long)g_eng.script_generation.load(std::memory_order_relaxed));
    o += ",\"used\":" + p.used;
    return o + "}";
}

// workflow -> the instances it reached for that do not exist; true = only pushed to. Since
// the last script swap. Bounded: names can be computed by the script.
std::mutex g_missing_mu;
std::map<std::string, std::map<std::string, bool>> g_missing;

std::atomic<bool> g_down{false};   // wf_shutdown_ ran: no more reconciles / journal writes

// The async reconcile worker (health row notifier / hot path edge): a dirty flag
// + one worker thread. Coalesces bursts. Leaked object (never destroyed during
// static destruction); the thread is stopped and JOINED by wf_shutdown_ before
// the journal closes.
struct Reconciler {
    std::mutex mu;
    std::condition_variable cv;
    bool dirty = false, stop = false;
    int holds = 0;   // P2b-2 reply-before-events: >0 defers every reconcile
    // Publish lock (review #7): a reconcile holds it from its hold check to its
    // last journal append, and hold(true) takes it before counting the hold — so
    // a hold waits out a reconcile that was already admitted (it can no longer
    // publish after the holder's state change but before its reply). Order:
    // pub_mu -> mu, pub_mu -> g_mu -> health registry. post() takes mu only.
    std::mutex pub_mu;
    std::thread th;
    void start_locked_() { if (!th.joinable() && !stop) th = std::thread([this] { run(); }); }
    void post() {
        {
            std::lock_guard<std::mutex> lk(mu);
            if (stop) return;
            dirty = true;
            start_locked_();
        }
        cv.notify_one();
    }
    // A reconcile requested while held: mark dirty, the last release runs it.
    bool defer_if_held() {
        std::lock_guard<std::mutex> lk(mu);
        if (holds == 0) return false;
        dirty = true;
        return true;
    }
    void hold(bool on) {
        bool kick = false;
        {
            if (on) {
                std::lock_guard<std::mutex> pk(pub_mu);   // waits out an admitted reconcile
                std::lock_guard<std::mutex> lk(mu);
                ++holds;
                return;
            }
            std::lock_guard<std::mutex> lk(mu);
            if (holds > 0 && --holds == 0 && dirty && !stop) { kick = true; start_locked_(); }
        }
        if (kick) cv.notify_one();
    }
    void run() {
        for (;;) {
            {
                std::unique_lock<std::mutex> lk(mu);
                cv.wait(lk, [&] { return (dirty && holds == 0) || stop; });
                if (stop) return;
                dirty = false;
            }
            wf_reconcile_();
        }
    }
    void shutdown() {
        std::thread t;
        {
            std::lock_guard<std::mutex> lk(mu);
            stop = true;
            t = std::move(th);
        }
        cv.notify_all();
        if (t.joinable()) t.join();
    }
};
Reconciler& reconciler_() { static Reconciler* r = new Reconciler(); return *r; }

} // namespace

WorkflowRt* wf_main_rt_() {
    static WorkflowRt* const m = [] {
        WorkflowRt* r = xi::wf::Registry::instance().get("main");
        return r;
    }();
    return m;
}

std::shared_ptr<const Decl> wf_main_decl_locked_() { return g_main_decl; }

std::shared_ptr<const Decl> wf_decl_locked_(const std::string& name) {
    auto it = g_run_decls.find(name);
    return it == g_run_decls.end() ? nullptr : it->second;
}

std::map<std::string, std::shared_ptr<const Decl>> wf_bind_decls_(bool* main_declared) {
    std::lock_guard<std::mutex> lk(g_eng.script_mu);
    const auto& sc = g_eng.script();
    if (main_declared)
        *main_declared = sc.module_lifetime &&
                         (sc.inspect || sc.inspect_tv || (g_main_decl && g_main_decl->fn));
    std::map<std::string, std::shared_ptr<const Decl>> m;
    if (sc.module_lifetime) m = g_run_decls;
    return m;
}

void wf_set_lanes_(const std::vector<std::string>& names) {
    std::lock_guard<std::mutex> lk(g_mu);
    g_lanes = std::set<std::string>(names.begin(), names.end());
}

void wf_hold_events_(bool on) { reconciler_().hold(on); }

void workflows_swap_locked_(const xi::script::LoadedScript& s) {
    // Activate EXACTLY the declarations validated at load (#17): the export is
    // not called again.
    std::vector<Decl> decls;
    if (s.wf_decls) decls = *s.wf_decls;
    std::shared_ptr<const Decl> main;
    bool has_main = false;
    std::map<std::string, std::shared_ptr<const Decl>> run;
    for (auto& d : decls) {
        auto p = std::make_shared<const Decl>(d);
        if (d.name == "main") { has_main = true; main = p; }
        run.emplace(d.name, std::move(p));
    }
    if (!has_main) decls.insert(decls.begin(), legacy_main_());
    g_main_decl = std::move(main);
    wf_calls_set_table_(run);   // P2b-3: what xi::workflow(..) can call
    g_run_decls = std::move(run);
    std::lock_guard<std::mutex> lk(g_mu);
    g_pending = std::move(decls);
}

std::vector<std::string> workflows_names_() {
    std::lock_guard<std::mutex> lk(g_mu);
    std::vector<std::string> v;
    for (auto& d : g_pending.empty() ? g_decls : g_pending) v.push_back(d.name);
    if (v.empty()) v.push_back("main");
    return v;
}

void workflows_after_swap_(const std::map<std::string, uint64_t>& gens, int64_t script_generation) {
    std::vector<std::string> events;
    { std::lock_guard<std::mutex> lk(g_missing_mu); g_missing.clear(); }
    {
        std::lock_guard<std::mutex> lk(g_mu);
        std::vector<Decl> next = std::move(g_pending);
        g_pending.clear();
        if (next.empty()) next.push_back(legacy_main_());
        auto& reg = xi::wf::Registry::instance();
        auto body = [&](const Decl& d, const char* change, uint64_t gen) {
            std::string o = "{\"workflow\":"; xi::json_escape_into(o, d.name);
            o += ",\"change\":"; xi::json_escape_into(o, change);
            o += ",\"legacy\":"; o += d.legacy ? "true" : "false";
            o += ",\"inputs\":" + io_json_(d.inputs, true);
            o += ",\"outputs\":" + io_json_(d.outputs, false);
            o += ",\"wf_gen\":" + std::to_string((unsigned long long)gen);
            o += ",\"script_generation\":" + std::to_string((long long)script_generation);
            return o + "}";
        };
        for (auto& old : g_decls) {
            bool kept = false;
            for (auto& d : next) if (d.name == old.name) kept = true;
            if (!kept) {
                WorkflowRt* rt = reg.get(old.name);
                rt->present.store(false, std::memory_order_relaxed);
                rt->reset_trace();
                rt->clear_error();
                g_pub.erase(old.name);
                events.push_back(body(old, "removed", rt->gen.load(std::memory_order_relaxed)));
                // #11: a removed workflow keeps no stale provenance — results /
                // drops that still name it carry wf_gen 0 (no generation).
                rt->gen.store(0, std::memory_order_relaxed);
            }
        }
        for (auto& d : next) {
            WorkflowRt* rt = reg.get(d.name);
            const Decl* prev = nullptr;
            for (auto& old : g_decls) if (old.name == d.name) prev = &old;
            auto g = gens.find(d.name);
            rt->gen.store(g != gens.end() ? g->second : 0, std::memory_order_relaxed);   // 0 = no history
            rt->reset_trace();   // a script reload resets the trace (§1.2)
            rt->clear_error();
            rt->present.store(true, std::memory_order_relaxed);
            const char* change = !prev ? "added"
                               : (sig_(*prev) != sig_(d) || prev->legacy != d.legacy) ? "changed" : nullptr;
            if (change) events.push_back(body(d, change, rt->gen.load(std::memory_order_relaxed)));
        }
        g_decls = std::move(next);
        if (auto* j = journal_(); j && !g_down.load())
            for (auto& e : events) j->append(xi::journal::kWorkflow, std::move(e));
    }
    wf_reconcile_();
}

void wf_after_run_(WorkflowRt* wf, uint64_t wf_seq, bool sys_fail) {
    if (!wf || wf_seq == 0) return;   // no published result: the state does not move
    bool edge = wf->publish_outcome(wf_seq, sys_fail);
    // Any workflow's trace: a run also grows the traces of the workflows it calls.
    auto& grew = xi::wf::trace_growth();
    if (grew.load(std::memory_order_relaxed) && grew.exchange(false, std::memory_order_relaxed)) edge = true;
    if (edge) reconciler_().post();
}

void wf_reconcile_() {
    if (g_down.load()) return;
    std::lock_guard<std::mutex> pk(reconciler_().pub_mu);   // #7: synchronizes with hold(true)
    if (reconciler_().defer_if_held()) return;   // P2b-2: published after the held reply
    std::lock_guard<std::mutex> lk(g_mu);
    auto* j = journal_();
    auto& reg = xi::wf::Registry::instance();
    for (auto& d : g_decls) {
        Published p = derive_(snap_(*reg.get(d.name)), registry_row_);
        auto it = g_pub.find(d.name);
        if (it != g_pub.end() && it->second.state == p.state && it->second.health == p.health &&
            it->second.reason == p.reason && it->second.used == p.used && it->second.gen == p.gen &&
            it->second.switching == p.switching)
            continue;
        if (j) j->append(xi::journal::kWorkflowState, state_body_(d.name, p));
        g_pub[d.name] = std::move(p);
    }
}

void wf_reconcile_async_() { reconciler_().post(); }

void wf_project_closed_() {
    {
        // Quiescent project boundary: every trace is reset and the instance
        // index is compacted (capacity is per project, not per process).
        std::lock_guard<std::mutex> lk(g_mu);
        for (auto* rt : xi::wf::Registry::instance().all()) {
            rt->reset_trace();
        }
        xi::wf::TraceIndex::instance().compact();
    }
    wf_reconcile_();
}

void wf_note_missing_(const char* name, bool push) {
    const std::string wf = g_run_ctx && g_run_ctx->wf_node.wf ? g_run_ctx->wf_node.wf->name : std::string();
    std::lock_guard<std::mutex> lk(g_missing_mu);
    auto& m = g_missing[wf];
    if (auto it = m.find(name); it != m.end()) it->second = it->second && push;
    else if (m.size() < 64) m.emplace(name, push);
}

void wf_instance_gone_(const std::string& name) {
    // Removed / renamed away: its index is retired, so a workflow that used it is
    // degraded (dependency_missing) until its trace is rebuilt, and a new
    // instance of the same name starts with no relations.
    xi::wf::TraceIndex::instance().retire(name);
    wf_reconcile_();
}

xi::config::History::WfBump wf_defs_changed_(const std::vector<xi::config::History::Cause>& causes,
                                             const std::string& from) {
    std::lock_guard<std::mutex> lk(g_mu);   // serializes concurrent bumps: gen only moves forward
    auto& reg = xi::wf::Registry::instance();
    std::map<std::string, std::vector<xi::config::History::Dep>> hit;
    for (auto& d : g_decls) {
        const Snap s = snap_(*reg.get(d.name));
        std::vector<xi::config::History::Dep> used;
        bool uses = s.overflow;   // incomplete trace: conservatively a user
        for (auto& u : s.used) {
            used.push_back({u.name, u.retired});
            if (u.retired) continue;   // that instance is gone; one that has its name now is another one
            if (!from.empty() && u.name == from) uses = true;
            for (auto& c : causes) if (u.name == c.instance) uses = true;
        }
        for (auto& c : causes) if (c.script_wide) uses = true;
        if (uses) hit.emplace(d.name, std::move(used));
    }
    auto bump = config_reserve_workflows_(hit, causes);
    for (auto& [w, g] : bump.gens) reg.get(w)->gen.store(g, std::memory_order_relaxed);
    return bump;
}

bool wf_declared_(const std::string& name) {
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& d : g_decls) if (d.name == name) return true;
    return false;
}

std::set<std::string> wf_touching_(const std::vector<std::string>& targets, const std::string& also) {
    std::set<std::string> out;
    std::lock_guard<std::mutex> lk(g_mu);
    auto& reg = xi::wf::Registry::instance();
    for (auto& d : g_decls) {
        const Snap s = snap_(*reg.get(d.name));
        bool hit = s.overflow || d.name == also || (s.used.empty() && s.laned);
        for (auto& u : s.used)
            if (!u.retired && std::find(targets.begin(), targets.end(), u.name) != targets.end()) hit = true;
        if (hit) out.insert(d.name);
    }
    for (bool more = true; more;) {
        more = false;
        for (auto& d : g_decls) {
            if (out.count(d.name)) continue;
            const auto& callees = reg.get(d.name)->callees;
            bool hit = callees.overflow();
            for (auto& h : out) hit = hit || callees.has(reg.get(h)->index);
            if (hit) { out.insert(d.name); more = true; }
        }
    }
    return out;
}

bool wf_trace_instances_(const std::string& name, std::vector<std::string>& out, std::string& err) {
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& d : g_decls) {
        if (d.name != name) continue;
        const Snap s = snap_(*xi::wf::Registry::instance().get(name));
        if (s.overflow) { err = "workflow '" + name + "' has an incomplete use-trace; name the instances"; return false; }
        for (auto& u : s.used) if (!u.retired) out.push_back(u.name);
        if (out.empty()) {
            err = "workflow '" + name + "' has used no instance yet (its use-trace fills when it runs); name the instances";
            return false;
        }
        return true;
    }
    err = "unknown workflow '" + name + "'";
    return false;
}

void wf_set_switching_(const std::set<std::string>& names) {
    for (auto* rt : xi::wf::Registry::instance().all())
        rt->switching.store(names.count(rt->name) != 0, std::memory_order_relaxed);
    wf_reconcile_();
}

void wf_shutdown_() {
    g_down.store(true);
    reconciler_().shutdown();
    std::lock_guard<std::mutex> lk(g_mu);   // a reconcile in flight on another thread has finished
}

std::vector<WfHealthSnap> wf_health_snapshot_() {
    std::vector<WfHealthSnap> out;
    std::lock_guard<std::mutex> lk(g_mu);
    auto& reg = xi::wf::Registry::instance();
    for (auto& d : g_decls) {
        Snap s = snap_(*reg.get(d.name));
        WfHealthSnap w;
        w.name = d.name;
        for (auto& u : s.used) w.used.push_back(u.name);
        w.opaque = std::make_shared<Snap>(std::move(s));
        out.push_back(std::move(w));
    }
    return out;
}

std::string wf_used_by_json_(const std::vector<WfHealthSnap>& snap, const std::string& instance) {
    std::vector<std::string> by;
    for (auto& w : snap)
        for (auto& n : w.used) if (n == instance) { by.push_back(w.name); break; }
    return names_json_(by);
}

void wf_append_health_components_(std::string& out, bool& first, const std::vector<WfHealthSnap>& snap,
                                  const std::map<std::string, xi::HealthRegistry::RowView>& rows) {
    RowLookup row = [&](const std::string& n, xi::HealthRegistry::RowView& v) {
        auto it = rows.find(n);
        if (it == rows.end()) return false;
        v = it->second;
        return true;
    };
    for (auto& w : snap) {
        Published p = derive_(*std::static_pointer_cast<const Snap>(w.opaque), row);
        const xi::CompHealth h = p.state == "error" ? xi::CompHealth::Failed
                               : p.health == "degraded" ? xi::CompHealth::Degraded : xi::CompHealth::Ok;
        std::string extra = ",\"state\":";
        xi::json_escape_into(extra, p.state);
        extra += ",\"service_health\":"; xi::json_escape_into(extra, p.health);
        extra += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
        extra += ",\"used\":" + p.used;
        if (!first) out += ',';
        first = false;
        xi::HealthRegistry::append_component(out, "workflow", w.name, h, p.reason, 0, extra);
    }
}

// list_workflows {}: the active script's workflows — name, I/O signature, state,
// propagated health, wf_gen, the last wf_seq, the use-trace. Read-only.
// P2b-2: per-workflow subscriptions (from project.json) and lane stats (from
// the live lane set), built BEFORE g_mu is taken (no g_mu -> lanes_mu order).
static std::map<std::string, std::string> wf_subs_json_() {
    std::map<std::string, std::string> m;
    const auto& pj = g_eng.plugin_mgr().project();
    if (!pj.has_workflows) { m["main"] = "[{\"source\":\"*\",\"tags\":[]}]"; return m; }
    for (auto& w : pj.workflows) {
        std::string o = "[";
        for (size_t i = 0; i < w.subscribe.size(); ++i) {
            if (i) o += ',';
            o += "{\"source\":"; xi::json_escape_into(o, w.subscribe[i].source);
            std::vector<std::string> t = w.subscribe[i].tags;
            o += ",\"tags\":" + names_json_(t) + "}";
        }
        m[w.name] = o + "]";
    }
    return m;
}

static std::map<std::string, std::string> wf_lanes_json_() {
    std::vector<std::shared_ptr<GroupLane>> lanes;
    { std::lock_guard<std::mutex> lk(g_eng.lanes_mu); lanes = g_eng.lanes; }
    std::map<std::string, std::string> m;
    for (auto& lp : lanes) {
        auto& l = *lp;
        size_t lq; { std::lock_guard<std::mutex> lk(l.mu); lq = l.q.size(); }
        std::string& o = m[l.wf ? l.wf->name : std::string("main")];
        o += o.empty() ? "[" : ",";
        o += "{\"group\":"; xi::json_escape_into(o, l.cfg.name);
        o += ",\"max_parallel\":" + std::to_string(l.cfg.max_parallel);
        o += ",\"queue_depth\":" + std::to_string(l.cfg.queue_depth);
        o += ",\"overflow\":"; xi::json_escape_into(o, l.cfg.overflow);
        o += ",\"result_order\":"; xi::json_escape_into(o, l.cfg.result_order);
        o += ",\"queue_now\":" + std::to_string(lq);
        o += ",\"running\":" + std::to_string(l.running.load());
        o += ",\"high_watermark\":" + std::to_string(l.high_watermark.load());
        o += ",\"dropped\":" + std::to_string(l.dropped.load()) + "}";
    }
    for (auto& [n, o] : m) o += "]";
    return m;
}

void cmd_list_workflows_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
    const auto subs  = wf_subs_json_();
    const auto lanes = wf_lanes_json_();
    std::map<std::string, std::string> missing;
    {
        std::lock_guard<std::mutex> lk(g_missing_mu);
        for (auto& [w, names] : g_missing)
            for (auto& [n, push] : names) {
                std::string& o = missing[w];
                o += o.empty() ? "{\"name\":" : ",{\"name\":";
                xi::json_escape_into(o, n);
                o += std::string(",\"push_only\":") + (push ? "true}" : "false}");
            }
    }
    std::string out = "{\"script_generation\":" +
                      std::to_string((long long)g_eng.script_generation.load(std::memory_order_relaxed)) +
                      ",\"workflows\":[";
    {
        std::lock_guard<std::mutex> lk(g_mu);
        bool first = true;
        for (auto& d : g_decls) {
            const Snap sn = snap_(*xi::wf::Registry::instance().get(d.name));
            Published p = derive_(sn, registry_row_);
            if (!first) out += ',';
            first = false;
            out += "{\"name\":"; xi::json_escape_into(out, d.name);
            out += ",\"legacy\":"; out += d.legacy ? "true" : "false";
            out += ",\"inputs\":" + io_json_(d.inputs, true);
            out += ",\"outputs\":" + io_json_(d.outputs, false);
            auto si = subs.find(d.name);
            out += ",\"subscriptions\":" + (si != subs.end() ? si->second : std::string("[]"));
            auto li = lanes.find(d.name);
            out += ",\"lanes\":" + (li != lanes.end() ? li->second : std::string("[]"));
            out += ",\"state\":";       xi::json_escape_into(out, p.state);
            out += ",\"health\":";      xi::json_escape_into(out, p.health);
            out += ",\"reason_code\":"; xi::json_escape_into(out, p.reason);
            out += ",\"switching\":"; out += p.switching ? "true" : "false";
            out += ",\"calls\":" + std::to_string((unsigned long long)sn.calls);
            out += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
            out += ",\"wf_seq\":" + std::to_string((unsigned long long)sn.seq);
            out += ",\"used\":" + p.used;
            out += ",\"used_complete\":"; out += sn.overflow ? "false" : "true";
            out += ",\"missing\":[" + missing[d.name] + "]}";
        }
    }
    out += "]}";
    send_rsp_ok(srv, id, out);
}
