//
// service_wf_call.cpp — xi::workflow("name").call / call_async (P2b-3,
// production-ready-core.md §1.2 "Two ways in" (b)): run a declared workflow from
// inside another one and hand its reply to the caller.
//
// A call is NOT a triggered run: it emits no run_result / run_started, takes no
// wf_seq (a gap in wf_seq must keep meaning "lost delivery") and does not move
// the callee's `state`; list_workflows counts it in `calls`. It shares the
// caller's run_id, trigger identity and ordered-sink queue (sync calls only), gets
// the same once-per-run I/O check as a triggered run, and its use() trace is
// attributed to the whole call chain.
//
// A call that fails takes back the ordered-sink commands it (or what it called)
// pushed: they are staged, so nothing has left yet. A push or exchange to an instance
// that is not a sink has already happened and stays.
//
// Lifetime: the script generation cannot change under a run (every swap quiesces
// dispatch) and a call never outlives the run that made it (CallDrain), so the
// callable table and the trampolines stay valid for the whole call.
//
#include <algorithm>
#include <atomic>
#include <cstdio>
#include <map>
#include <memory>
#include <string>
#include <thread>

#include "service_cmds.hpp"
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_pack_contract.hpp>   // is_fault / propagate_fault
#include <xi/xi_script_loader.hpp>
#include <xi/xi_seh.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_wf_call.hpp>
#include <xi/xi_wf_gate.hpp>
#include <xi/xi_workflow_table.hpp>

static_assert(XI_WF_CALL_CRASHED == XI_SYS_CRASHED && XI_WF_CALL_BAD_IO == XI_SYS_BAD_IO);

namespace {

using xi::wf::Decl;
using xi::wf::WorkflowRt;

struct Target { WorkflowRt* rt; std::shared_ptr<const Decl> decl; };
using Table = std::map<std::string, Target>;
std::atomic<std::shared_ptr<const Table>> g_table;

struct Outcome {
    int            code = XI_WF_CALL_OK;
    std::string    reason;
    RunResult      verdict;            // the callee's xi::result(), never the caller's slot
    xi_pack_handle out = XI_PACK_NULL; // one ref
    Outcome() = default;
    Outcome(const Outcome&) = delete;
    Outcome& operator=(const Outcome&) = delete;
    ~Outcome() { if (out != XI_PACK_NULL) xi::PackRegistry::instance().release(out); }
    void fail(int c, std::string why) { code = c; reason = std::move(why); }
    void deliver(xi_wf_result_sink sink, void* user) {
        xi_wf_call_result r{};
        r.code = code;
        r.has_verdict = verdict.set ? 1 : 0;
        r.verdict = verdict.code;
        r.reason = reason.c_str();
        r.verdict_msg = verdict.msg.c_str();
        r.out = out;
        out = XI_PACK_NULL;   // ownership passes to the sink
        sink(user, &r);
    }
};

// May `name` be called from the current run? Fills `t`, or fails `o`.
bool resolve_(const char* name, const RunContext* c, Target& t, Outcome& o) {
    // A detached spawn_worker snapshot (null result_slot) may outlive the run and
    // the script generation, so it cannot call either.
    if (!c || !c->result_slot) { o.fail(XI_WF_CALL_NO_RUN, "no_live_run"); return false; }
    const std::string n = name ? name : "";
    auto tab = g_table.load();
    auto it = tab ? tab->find(n) : Table::const_iterator{};
    if (!tab || it == tab->end()) {
        o.fail(XI_WF_CALL_NOT_DECLARED, "workflow_not_declared:" + n);
        return false;
    }
    t = it->second;
    if (auto path = xi::wf::call_cycle(c->wf_node, t.rt); !path.empty()) {
        o.fail(XI_WF_CALL_CYCLE, "call_cycle:" + path);
        return false;
    }
    // The first call of `t` by this workflow waits out a commit that holds `t`.
    if (!xi::wf::CommitGate::instance().call(c->wf_node, t.rt)) {
        o.fail(XI_WF_CALL_CANCELLED, "commit_failed");
        return false;
    }
    return true;
}

void crashed_(Outcome& o, const std::string& wf, const std::string& what, long long run_id) {
    o.fail(XI_WF_CALL_CRASHED, what);
    const std::string msg = "workflow '" + wf + "' (called) " + what;
    std::fprintf(stderr, "[xinsp2] %s\n", msg.c_str());
    if (auto* srv = g_eng.srv_for_bp.load(std::memory_order_acquire)) emit_error_log(*srv, msg, run_id);
}

// Run `t` on this thread. `node` is the call's chain frame ({callee, caller's
// frame}); it outlives this function.
// `async`: the call may be on any thread, so it never owns the ordered-sink queue.
// Never throws: a callee crash is the caller's `code`, not the caller's crash.
void invoke_(const Target& t, xi_pack_handle in, const RunContext& caller, const xi::wf::CallNode& node,
             bool async, Outcome& o) {
    auto& packs = xi::PackRegistry::instance();
    if (xi::pack_contract::is_fault(xi::pack_v1_iface(), in)) {
        // Like an instance's pack door: a fault never enters the callee, the same
        // fault goes on (with this hop in its provenance).
        const auto why = xi::pack_contract::str_entry(xi::pack_v1_iface(), in, xi::pack_contract::kFault);
        o.fail(XI_WF_CALL_FAULT_INPUT, "fault_input:" + std::string(why ? *why : "fault"));
        o.out = xi::pack_contract::propagate_fault(xi::pack_v1_iface(), in, t.rt->name.c_str());
        return;
    }
    t.rt->calls.fetch_add(1, std::memory_order_relaxed);
    RunContext ctx;
    ctx.run_id      = caller.run_id;
    ctx.frame_path  = caller.frame_path;
    ctx.result_slot = &o.verdict;
    ctx.owner_tid   = async ? std::thread::id{} : caller.owner_tid;   // {} = push() rejected everywhere
    ctx.had_trigger = caller.had_trigger;
    ctx.wf_node.parent = &node;   // a link: CallPool::cancel matches on &node
    ctx.trig        = caller.trig;

    xi_trigger_view view{};
    view.is_active  = ctx.trig ? 1 : 0;         // the run's trigger, not the fact of being called
    view.run_id     = (int64_t)ctx.run_id;
    view.frame_path = ctx.frame_path.c_str();
    view.pack       = in;                       // borrowed: the caller holds it
    view.host       = script_host_api_();
    if (ctx.trig) {
        view.id             = ctx.trig->id;
        view.timestamp_us   = ctx.trig->timestamp_us;
        view.dequeued_at_us = ctx.trig->dequeued_at_us;
        view.leader_source  = ctx.trig->leader_source.c_str();
    }
    struct Install {
        const RunContext* prev = g_run_ctx;
        explicit Install(const RunContext* c) { g_run_ctx = c; }
        ~Install() { g_run_ctx = prev; }
    } install(&ctx);

    const size_t staged = g_staged.size();      // what this call pushes goes behind it
    try {
        // Async calls the callee starts end with it.
        xi::wf::CallDrain calls(wf_call_pool_(), &ctx.wf_node);
        std::string bad = xi::wf::check_inputs(in != XI_PACK_NULL ? packs.pack(in) : nullptr, *t.decl);
        if (bad.empty()) {
            t.decl->fn(&view, (int32_t)ctx.run_id, &o.out);
            bad = xi::wf::check_outputs(o.out != XI_PACK_NULL ? packs.pack(o.out) : nullptr, *t.decl);
            // A callee that saw the cancel and returned early left outputs unset: that
            // is the cancellation. So is the end of one that declares no outputs, since
            // nothing tells that it completed. A complete reply is delivered, and a
            // wrong type stays the error it is.
            if ((t.decl->outputs.empty() || bad.rfind("missing_output:", 0) == 0) && xi::wf::chain_cancelled(node)) {
                o.fail(XI_WF_CALL_CANCELLED, "cancelled");
                bad.clear();
            }
        }
        if (!bad.empty()) o.fail(XI_WF_CALL_BAD_IO, std::move(bad));
    } catch (const xi::seh_exception& e) {
        char what[64];
        std::snprintf(what, sizeof(what), "crashed: 0x%08X", e.code);
        crashed_(o, t.rt->name, what, ctx.run_id);
        xi::recover_seh_stack_or_die(e.code, "workflow call");
    } catch (const std::exception& e) {
        crashed_(o, t.rt->name, std::string("threw: ") + e.what(), ctx.run_id);
    } catch (...) {
        crashed_(o, t.rt->name, "threw a non-std exception", ctx.run_id);
    }
    if (o.code != XI_WF_CALL_OK && o.out != XI_PACK_NULL) {
        packs.release(o.out);   // outputs of a failed call are never handed out
        o.out = XI_PACK_NULL;
    }
    // ... and neither are its sink commands. On another thread than the run's there
    // are none (push() is refused there), so this is the dispatch thread's queue.
    if (o.code != XI_WF_CALL_OK) truncate_staged_emits_(staged);
}

struct AsyncCall final : xi::wf::CallTask {
    Target            target;
    xi_pack_handle    in = XI_PACK_NULL;      // our ref until the call ends
    const RunContext* caller = nullptr;       // outlives the call (drain)
    uint32_t          pool_owner = 0;
    xi_wf_task_enter  enter = nullptr;
    Outcome           o;

    ~AsyncCall() override { drop_input_(); }
    void drop_input_() {
        if (in != XI_PACK_NULL) { xi::PackRegistry::instance().release(in); in = XI_PACK_NULL; }
    }
    void never_ran() override {
        o.fail(XI_WF_CALL_CANCELLED, "cancelled");
        drop_input_();
    }
    void execute() override {
        xi::ImagePool::OwnerGuard sg(pool_owner);
        // This thread may not be the dispatch thread: give xi::current_trigger()
        // the run's identity (never its pack: the call's input is wf.in).
        xi::TriggerEvent ident;
        if (caller->trig) {
            ident.id             = caller->trig->id;
            ident.timestamp_us   = caller->trig->timestamp_us;
            ident.dequeued_at_us = caller->trig->dequeued_at_us;
            ident.leader_source  = caller->trig->leader_source;
            ident.group          = caller->trig->group;
        }
        struct Trig {
            const xi::TriggerEvent* prev = g_current_trigger;
            explicit Trig(const xi::TriggerEvent* t) { g_current_trigger = t; }
            ~Trig() { g_current_trigger = prev; }
        } trig(caller->trig ? &ident : nullptr);
        auto body = [](void* self) {
            auto& c = *static_cast<AsyncCall*>(self);
            invoke_(c.target, c.in, *c.caller, c.node, /*async=*/true, c.o);
        };
        enter(&token, body, this);
        drop_input_();
    }
};
using AsyncPtr = std::shared_ptr<AsyncCall>;

void call_(const char* name, xi_pack_handle in, xi_wf_result_sink sink, void* user) {
    Outcome o;
    Target t;
    const RunContext* c = g_run_ctx;
    if (resolve_(name, c, t, o)) {
        xi::wf::CallNode node;
        node.wf = t.rt;
        node.parent = &c->wf_node;
        invoke_(t, in, *c, node, /*async=*/false, o);
    }
    o.deliver(sink, user);
}

void* start_(const char* name, xi_pack_handle in, xi_wf_task_enter enter) {
    auto a = std::make_shared<AsyncCall>();
    auto handle = std::make_unique<AsyncPtr>(a);
    const RunContext* c = g_run_ctx;
    if (!resolve_(name, c, a->target, a->o)) {
        xi::wf::CallPool::finished(*a);
        return handle.release();
    }
    if (in != XI_PACK_NULL) { xi::PackRegistry::instance().retain_untagged(in); a->in = in; }
    a->caller     = c;
    a->owner      = &c->wf_node;
    a->node.wf     = a->target.rt;
    a->node.parent = &c->wf_node;
    a->pool_owner = (uint32_t)xi::ImagePool::current_owner();
    a->enter      = enter;
    if (wf_call_pool_().start(a) == xi::wf::CallPool::Started::Full) {
        a->o.fail(XI_WF_CALL_QUEUE_FULL, "call_queue_full");
        a->drop_input_();
    }
    return handle.release();
}

AsyncPtr& task_(void* h) { return *static_cast<AsyncPtr*>(h); }

void get_(void* h, xi_wf_result_sink sink, void* user) {
    wf_call_pool_().wait(task_(h));
    task_(h)->o.deliver(sink, user);
}
int32_t ready_(void* h) { return wf_call_pool_().ready(task_(h)) ? 1 : 0; }
void cancel_(void* h) { wf_call_pool_().cancel(task_(h)); }
void release_(void* h) {
    wf_call_pool_().cancel(task_(h));
    delete static_cast<AsyncPtr*>(h);
}

} // namespace

const xi_wf_calls* wf_calls_iface_() {
    static const xi_wf_calls t{1, 0, call_, start_, get_, ready_, cancel_, release_};
    return &t;
}

// Bounded: half the cores, 2..8 threads, 256 unfinished calls per run (then
// call_async is refused). Leaked: script statics may release a handle during exit.
xi::wf::CallPool& wf_call_pool_() {
    static auto* const p = new xi::wf::CallPool(
        std::clamp((int)std::thread::hardware_concurrency() / 2, 2, 8), 256,
        [] { reserve_fault_stack(); xi::install_seh_translator(); });
    return *p;
}

void wf_calls_set_table_(const std::map<std::string, std::shared_ptr<const Decl>>& decls) {
    auto t = std::make_shared<Table>();
    for (auto& [n, d] : decls)
        if (d && d->fn) t->emplace(n, Target{xi::wf::Registry::instance().get(n), d});
    g_table.store(std::move(t));
}
