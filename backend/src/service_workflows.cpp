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
// P2b-1 scope: every triggered frame still runs `main`; other workflows are
// declared, listed and tracked but not routed (P2b-2) or callable (P2b-3).
//
#include <condition_variable>
#include <map>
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

struct Published { std::string state, health, reason, used; uint64_t gen = 0; };

std::mutex                       g_mu;
std::vector<Decl>                g_decls;       // the active script's workflows (incl. legacy main)
std::vector<Decl>                g_pending;     // set under script_mu at swap, applied after
std::map<std::string, Published> g_pub;         // last journaled workflow_state per workflow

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

// The instances in a workflow's trace (names).
std::vector<std::string> used_names_(const WorkflowRt& rt) {
    std::vector<std::string> out;
    for (uint32_t i : rt.trace.members()) {
        auto n = xi::wf::TraceIndex::instance().name_of(i);
        if (!n.empty()) out.push_back(std::move(n));
    }
    return out;
}

std::string names_json_(const std::vector<std::string>& v) {
    std::string o = "[";
    for (size_t i = 0; i < v.size(); ++i) { if (i) o += ','; xi::json_escape_into(o, v[i]); }
    return o + "]";
}

// Derived state + propagated health (§1.2 "State, health propagation").
//   state:  error (last run failed with a system code) / running (lane dispatching:
//           the engine is started; P2b-1 has only main's lanes) / ready.
//   health: unknown (empty or overflowed trace: not yet run) / degraded (an
//           instance it used is not service ok + lifecycle ready) / ok.
Published derive_(WorkflowRt& rt) {
    Published p;
    p.state = rt.error.load(std::memory_order_relaxed) ? "error"
            : g_eng.continuous.load(std::memory_order_relaxed) ? "running" : "ready";
    const auto used = used_names_(rt);
    p.used = names_json_(used);
    p.gen = rt.gen.load(std::memory_order_relaxed);
    if (used.empty() || rt.trace.overflow()) { p.health = "unknown"; return p; }
    p.health = "ok";
    int worst = -1;
    for (auto& n : used) {
        xi::HealthRegistry::RowView v;
        if (!xi::health().row(n, v)) continue;
        int rank = xi::service_rank(v.service);
        if (rank == 0 && v.lc != xi::Lifecycle::Ready) rank = 1;
        if (rank > 0 && rank > worst) {
            worst = rank;
            p.health = "degraded";
            p.reason = n + ":" + (v.reason.empty() ? std::string(xi::lifecycle_name(v.lc)) : v.reason);
        }
    }
    return p;
}

std::string state_body_(const std::string& name, const Published& p) {
    std::string o = "{\"workflow\":"; xi::json_escape_into(o, name);
    o += ",\"state\":";       xi::json_escape_into(o, p.state);
    o += ",\"health\":";      xi::json_escape_into(o, p.health);
    o += ",\"reason_code\":"; xi::json_escape_into(o, p.reason);
    o += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
    o += ",\"used\":" + p.used;
    return o + "}";
}

// The async reconcile worker (health row notifier / hot path edge): a dirty flag
// + one leaked thread, like the health fan-out. Coalesces bursts.
struct Reconciler {
    std::mutex mu;
    std::condition_variable cv;
    bool dirty = false, started = false;
    void post() {
        {
            std::lock_guard<std::mutex> lk(mu);
            dirty = true;
            if (!started) { started = true; std::thread([this] { run(); }).detach(); }
        }
        cv.notify_one();
    }
    void run() {
        for (;;) {
            {
                std::unique_lock<std::mutex> lk(mu);
                cv.wait(lk, [&] { return dirty; });
                dirty = false;
            }
            wf_reconcile_();
        }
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

void workflows_swap_locked_(const xi::script::LoadedScript& s) {
    std::vector<Decl> decls;
    std::string err;
    if (s.workflows) xi::wf::parse_table(s.workflows(), decls, err);   // validated at load
    std::shared_ptr<const Decl> main;
    bool has_main = false;
    for (auto& d : decls) if (d.name == "main") { has_main = true; main = std::make_shared<const Decl>(d); }
    if (!has_main) decls.insert(decls.begin(), legacy_main_());
    g_main_decl = std::move(main);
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
                rt->trace.reset();
                rt->error.store(false, std::memory_order_relaxed);
                g_pub.erase(old.name);
                events.push_back(body(old, "removed", rt->gen.load(std::memory_order_relaxed)));
            }
        }
        for (auto& d : next) {
            WorkflowRt* rt = reg.get(d.name);
            const Decl* prev = nullptr;
            for (auto& old : g_decls) if (old.name == d.name) prev = &old;
            auto g = gens.find(d.name);
            rt->gen.store(g != gens.end() ? g->second : 0, std::memory_order_relaxed);   // 0 = no history
            rt->trace.reset();   // a script reload resets the trace (§1.2)
            rt->trace_grew.store(false, std::memory_order_relaxed);
            rt->error.store(false, std::memory_order_relaxed);
            rt->present.store(true, std::memory_order_relaxed);
            const char* change = !prev ? "added"
                               : (sig_(*prev) != sig_(d) || prev->legacy != d.legacy) ? "changed" : nullptr;
            if (change) events.push_back(body(d, change, rt->gen.load(std::memory_order_relaxed)));
        }
        g_decls = std::move(next);
        if (auto* j = journal_())
            for (auto& e : events) j->append(xi::journal::kWorkflow, std::move(e));
    }
    wf_reconcile_();
}

void wf_after_run_(WorkflowRt* wf, bool sys_fail) {
    if (!wf) return;
    bool edge = false;
    if (wf->error.load(std::memory_order_relaxed) != sys_fail) {
        wf->error.store(sys_fail, std::memory_order_relaxed);
        edge = true;
    }
    if (wf->trace_grew.load(std::memory_order_relaxed)) {
        wf->trace_grew.store(false, std::memory_order_relaxed);
        edge = true;
    }
    if (edge) reconciler_().post();
}

void wf_reconcile_() {
    std::lock_guard<std::mutex> lk(g_mu);
    auto* j = journal_();
    auto& reg = xi::wf::Registry::instance();
    for (auto& d : g_decls) {
        WorkflowRt* rt = reg.get(d.name);
        Published p = derive_(*rt);
        auto it = g_pub.find(d.name);
        if (it != g_pub.end() && it->second.state == p.state && it->second.health == p.health &&
            it->second.reason == p.reason && it->second.used == p.used && it->second.gen == p.gen)
            continue;
        if (j) j->append(xi::journal::kWorkflowState, state_body_(d.name, p));
        g_pub[d.name] = std::move(p);
    }
}

void wf_reconcile_async_() { reconciler_().post(); }

void wf_project_closed_() {
    {
        std::lock_guard<std::mutex> lk(g_mu);
        for (auto& d : g_decls) xi::wf::Registry::instance().get(d.name)->trace.reset();
    }
    wf_reconcile_();
}

std::string wf_used_by_json_(const std::string& instance) {
    std::vector<std::string> by;
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& d : g_decls) {
        WorkflowRt* rt = xi::wf::Registry::instance().get(d.name);
        for (auto& n : used_names_(*rt)) if (n == instance) { by.push_back(d.name); break; }
    }
    return names_json_(by);
}

void wf_append_health_components_(std::string& out, bool& first) {
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& d : g_decls) {
        WorkflowRt* rt = xi::wf::Registry::instance().get(d.name);
        Published p = derive_(*rt);
        const xi::CompHealth h = p.state == "error" ? xi::CompHealth::Failed
                               : p.health == "degraded" ? xi::CompHealth::Degraded : xi::CompHealth::Ok;
        std::string extra = ",\"state\":";
        xi::json_escape_into(extra, p.state);
        extra += ",\"service_health\":"; xi::json_escape_into(extra, p.health);
        extra += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
        extra += ",\"used\":" + p.used;
        if (!first) out += ',';
        first = false;
        xi::HealthRegistry::append_component(out, "workflow", d.name, h, p.reason, 0, extra);
    }
}

// list_workflows {}: the active script's workflows — name, I/O signature, state,
// propagated health, wf_gen, the last wf_seq, the use-trace. Read-only.
void cmd_list_workflows_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
    std::string out = "{\"script_generation\":" +
                      std::to_string((long long)g_eng.script_generation.load(std::memory_order_relaxed)) +
                      ",\"workflows\":[";
    {
        std::lock_guard<std::mutex> lk(g_mu);
        bool first = true;
        for (auto& d : g_decls) {
            WorkflowRt* rt = xi::wf::Registry::instance().get(d.name);
            Published p = derive_(*rt);
            if (!first) out += ',';
            first = false;
            out += "{\"name\":"; xi::json_escape_into(out, d.name);
            out += ",\"legacy\":"; out += d.legacy ? "true" : "false";
            out += ",\"inputs\":" + io_json_(d.inputs, true);
            out += ",\"outputs\":" + io_json_(d.outputs, false);
            out += ",\"subscriptions\":[]";   // P2b-2
            out += ",\"state\":";       xi::json_escape_into(out, p.state);
            out += ",\"health\":";      xi::json_escape_into(out, p.health);
            out += ",\"reason_code\":"; xi::json_escape_into(out, p.reason);
            out += ",\"wf_gen\":" + std::to_string((unsigned long long)p.gen);
            out += ",\"wf_seq\":" + std::to_string((unsigned long long)rt->seq.load(std::memory_order_relaxed));
            out += ",\"used\":" + p.used + "}";
        }
    }
    out += "]}";
    send_rsp_ok(srv, id, out);
}
