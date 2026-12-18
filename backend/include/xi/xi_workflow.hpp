#pragma once
#define XI_WORKFLOW_HPP_ 1
//
// xi_workflow.hpp — declare script WORKFLOWS: named entry points with typed
// pack I/O (production-ready-core.md §1.2, P2b-1).
//
//   #include <xi/xi.hpp>
//   #include <xi/xi_workflow.hpp>
//
//   XI_WORKFLOW(top_insp,
//               XI_IN(image, img),            // required input
//               XI_IN(json,  cfg, "{}"),      // optional, with a default (JSON text)
//               XI_OUT(json, report)) {
//       auto img = wf.in.tag_of("img");       // the I/O-checked input pack (read the blob via xi_image_blob_io.hpp)
//       wf.out.add_str("report", "{\"ok\":true}");   // the reply builder opens on first write
//       xi::result(1, "ok");
//   }
//
// Types are the generic pack entry types: image, json, str, i64, f64, bool,
// bytes, blob (xi_workflow_abi.h). An unknown type token is a compile error.
//
// The body sees `wf` (xi::WorkflowCtx&):
//   wf.in      ScriptPack  — the input pack (the trigger's pack on a triggered run)
//   wf.out     WorkflowOut — write the declared outputs here (the ScriptPackBuilder
//              API: add_i64/add_f64/add_str/add_bool/add_bin/add_mp/add_image/
//              mint_image_blob/...; wf.out.builder() for the builder itself). It
//              opens the host builder LAZILY on first use: a workflow that writes
//              nothing costs no builder, no seal, no reply pack.
//   wf.t       xi::Trigger — the same view XI_INSPECT_ENTRY gets
//   wf.frame   int
//   wf.default_of("cfg") — the declared default (JSON text) of an optional input,
//                          nullptr for a required one; use it when wf.in.tag_of(key) < 0
//
// The HOST checks the declared inputs before the body runs and the declared
// outputs after it returns, once per run. A missing required input, a wrong
// entry type or an unset declared output is the run outcome XI_SYS_BAD_IO
// (-999006, class "bad_io") with reason_code naming the key; nothing is
// defaulted or truncated silently.
//
// Calling a workflow from another one (P2b-3):
//
//   auto r = xi::workflow("measure").call(in);         // sync, this thread
//   if (!r) { xi::ng(1, r.reason.c_str()); return; }   // e.g. "missing_input:img"
//   auto w = r.pack.get_f64("width");
//   auto f = xi::workflow("measure").call_async(in);   // bounded host pool
//   auto r2 = f.get();                                 // f.cancel(): this call only
//
// A call returns the callee's outputs to the caller and emits no run_result.
//
// Routing: without a project `workflows` block every triggered frame runs
// `main`; with one, frames go to the subscribing workflows. A script whose
// table has a workflow named `main` runs it (with the I/O check) instead of an XI_INSPECT_ENTRY; a script with no `main` in the table keeps
// its XI_INSPECT_ENTRY / xi_inspect_entry as `main`. Declaring both is a load
// error.
//
// The table export (xi_script_workflows) is defined at the end of this header,
// so only a script that includes it exports a table. A script is one
// translation unit (multi-file via #included headers), so the definition here
// is emitted once.
//

#include <cstring>
#include <optional>
#include <string>
#include <utility>
#include <vector>

#include "xi_workflow_abi.h"
#include "xi_async.hpp"        // CancelToken (call_async cancellation)
#include "xi_script_pack.hpp"   // ScriptPack / ScriptPackBuilder / Trigger
#include "xi_result.hpp"        // xi::result() in workflow bodies
#include "xi_script.hpp"        // XI_SCRIPT_EXPORT

namespace xi {

// Type tokens for XI_IN / XI_OUT (XI_WF_TYPE_<token>).
#define XI_WF_TYPE_image XI_WF_T_IMAGE
#define XI_WF_TYPE_json  XI_WF_T_JSON
#define XI_WF_TYPE_str   XI_WF_T_STR
#define XI_WF_TYPE_i64   XI_WF_T_I64
#define XI_WF_TYPE_f64   XI_WF_T_F64
#define XI_WF_TYPE_bool  XI_WF_T_BOOL
#define XI_WF_TYPE_bytes XI_WF_T_BYTES
#define XI_WF_TYPE_blob  XI_WF_T_BLOB

#define XI_WF_IN_2_(type, key)       ::xi_wf_io{XI_WF_DIR_IN, XI_WF_TYPE_##type, #key, nullptr}
#define XI_WF_IN_3_(type, key, def)  ::xi_wf_io{XI_WF_DIR_IN, XI_WF_TYPE_##type, #key, def}
#define XI_WF_PICK_(a, b, c, NAME, ...) NAME
#define XI_WF_EXPAND_(x) x
#define XI_IN(...)  XI_WF_EXPAND_(XI_WF_PICK_(__VA_ARGS__, XI_WF_IN_3_, XI_WF_IN_2_, _unused)(__VA_ARGS__))
#define XI_OUT(type, key)            ::xi_wf_io{XI_WF_DIR_OUT, XI_WF_TYPE_##type, #key, nullptr}

// The reply builder, opened on first use (see wf.out above).
class WorkflowOut {
public:
    ScriptPackBuilder& builder() {
        if (!b_) b_.emplace();
        return *b_;
    }
    bool opened() const { return b_.has_value(); }
#define XI_WF_OUT_FWD_(fn)                                                              \
    template <class... A>                                                               \
    auto fn(A&&... a) -> decltype(std::declval<ScriptPackBuilder&>().fn(std::forward<A>(a)...)) { \
        return builder().fn(std::forward<A>(a)...);                                     \
    }
    XI_WF_OUT_FWD_(add_i64)
    XI_WF_OUT_FWD_(add_f64)
    XI_WF_OUT_FWD_(add_str)
    XI_WF_OUT_FWD_(add_bin)
    XI_WF_OUT_FWD_(add_bool)
    XI_WF_OUT_FWD_(add_image)
    XI_WF_OUT_FWD_(mint_image_blob)
    XI_WF_OUT_FWD_(add_mp)
    XI_WF_OUT_FWD_(fault)
    XI_WF_OUT_FWD_(inherit_origin)
    XI_WF_OUT_FWD_(src)
#undef XI_WF_OUT_FWD_
    // Trampoline: the sealed reply (caller owns one ref), or XI_PACK_NULL when
    // nothing was written.
    xi_pack_handle take_reply() { return b_ ? b_->seal_handle() : XI_PACK_NULL; }
private:
    std::optional<ScriptPackBuilder> b_;
};

struct WorkflowCtx {
    const Trigger&    t;
    int64_t           frame;   // v13: 64-bit
    ScriptPack        in;
    WorkflowOut       out;
    const xi_wf_desc* desc;

    // Declared default (JSON text) of an optional input; nullptr if required/unknown.
    const char* default_of(const char* key) const {
        for (int32_t i = 0; desc && i < desc->n_io; ++i)
            if (desc->io[i].dir == XI_WF_DIR_IN && std::strcmp(desc->io[i].key, key) == 0)
                return desc->io[i].default_json;
        return nullptr;
    }
};

using WorkflowBody = void (*)(WorkflowCtx&);

namespace wf_detail {
struct Entry {
    xi_wf_desc   desc;
    WorkflowBody body;
};
// Static registry (one script DLL): each XI_WORKFLOW owns its Entry (static
// storage); registration records its address. Filled by static initializers.
inline std::vector<const Entry*>& entries() { static std::vector<const Entry*> v; return v; }
inline std::vector<xi_wf_desc>& descs() { static std::vector<xi_wf_desc> v; return v; }

// The trampoline every table row points at — bound DIRECTLY to its Entry (no
// name search): builds the ctx, runs the body, and hands the reply (if the
// body wrote any) to the host as one raw ref. No builder, seal or extra ref
// when the workflow writes nothing.
inline int32_t run_entry(const Entry& e, const ::xi_trigger_view* tv, int64_t frame,
                         xi_pack_handle* out) {
    if (out) *out = XI_PACK_NULL;
    ::xi::Trigger t(tv);
    // t.pack() is the input pack also when no trigger is active (a call from a
    // plain cmd:run / timer run).
    WorkflowCtx ctx{t, frame, t.pack(), WorkflowOut{}, &e.desc};
    e.body(ctx);
    xi_pack_handle h = ctx.out.take_reply();
    if (out) *out = h;
    else if (h != XI_PACK_NULL && ctx.in.iface() && ctx.in.iface()->release) ctx.in.iface()->release(h);
    return 0;
}

struct Reg {
    explicit Reg(const Entry* e) { entries().push_back(e); }
};
// A leading placeholder row keeps zero-I/O workflows legal C++; skip it.
constexpr xi_wf_desc make_desc(const char* name, const xi_wf_io* io, int32_t n, xi_wf_entry_fn fn) {
    return xi_wf_desc{name, io + 1, n - 1, 0, fn};
}
} // namespace wf_detail

// Discovery inside the script: the workflows this DLL declares (its own table).
struct WorkflowInfo {
    std::string name;
    std::vector<xi_wf_io> inputs, outputs;
};
inline std::vector<WorkflowInfo> workflows() {
    std::vector<WorkflowInfo> v;
    for (const auto* e : wf_detail::entries()) {
        WorkflowInfo w{e->desc.name, {}, {}};
        for (int32_t i = 0; i < e->desc.n_io; ++i)
            (e->desc.io[i].dir == XI_WF_DIR_IN ? w.inputs : w.outputs).push_back(e->desc.io[i]);
        v.push_back(std::move(w));
    }
    return v;
}

// ---- calling another workflow (P2b-3) --------------------------------------

// The result of one call. `pack` holds the callee's outputs; on failure it is a
// FAULT pack ("$fault" = "workflow_call", "$fault_key" = the workflow,
// "$fault_detail" = `reason`), so passing it on keeps failing loud: an instance and
// a workflow that get a fault pack do not run and return that same fault
// (XI_WF_CALL_FAULT_INPUT from a workflow).
// The callee's own xi::result() does NOT set the caller's verdict: it is handed
// back here and the caller decides.
struct CallResult {
    int         code = XI_WF_CALL_NO_RUN;   // XI_WF_CALL_* (0 = ok)
    std::string reason;                     // "" when ok
    ScriptPack  pack;
    bool        has_verdict = false;
    int         verdict = 0;
    std::string verdict_msg;

    bool ok() const { return code == XI_WF_CALL_OK; }
    explicit operator bool() const { return ok(); }
    operator const ScriptPack&() const { return pack; }
};

namespace wf_detail {
// The host's call table (null on an older host / the headless runner).
inline const xi_wf_calls*& calls() { static const xi_wf_calls* c = nullptr; return c; }

inline ScriptPack fault_pack(const std::string& wf, const std::string& reason) {
    ScriptPackBuilder b;
    b.fault("workflow_call", wf.c_str(), reason);
    return b.seal();
}
inline CallResult failed(const std::string& wf, int code, std::string reason) {
    CallResult r;
    r.code = code;
    r.pack = fault_pack(wf, reason);
    r.reason = std::move(reason);
    return r;
}
inline ScriptPack adopt(xi_pack_handle h) {
    auto* host = reinterpret_cast<const xi_host_api*>(g_use_host_api_);
    const xi_pack_v1* fi = h != XI_PACK_NULL && host && host->get_interface
        ? static_cast<const xi_pack_v1*>(host->get_interface("xi.pack", 1)) : nullptr;
    if (!fi) return {};
    return ScriptPack(h, fi, std::shared_ptr<const void>(
        static_cast<const void*>(fi), [fi, h](const void*) { fi->release(h); }));
}
struct SinkArg { const std::string* wf; CallResult* out; };
inline void sink(void* user, const xi_wf_call_result* r) {
    auto& a = *static_cast<SinkArg*>(user);
    CallResult& c = *a.out;
    c.code = r->code;
    c.pack = adopt(r->out);   // owns the ref before anything below can throw
    c.reason = r->reason ? r->reason : "";
    c.has_verdict = r->has_verdict != 0;
    c.verdict = r->verdict;
    c.verdict_msg = r->verdict_msg ? r->verdict_msg : "";
    if (c.code != XI_WF_CALL_OK && !c.pack.valid()) c.pack = fault_pack(*a.wf, c.reason);
}
// Runs on a host pool thread (or the waiting thread): make the call's token the
// one xi::cancellation_requested() polls.
inline void enter(void* token, void (*body)(void*), void* arg) {
    struct Scope {
        CancelToken* prev = current_cancel_token_ref();
        explicit Scope(CancelToken* t) { current_cancel_token_ref() = t; }
        ~Scope() { current_cancel_token_ref() = prev; }
    } scope(static_cast<CancelToken*>(token));
    body(arg);
}
} // namespace wf_detail

// Handle of one call_async(). Move-only. get() waits (a call no worker has
// started yet runs on the waiting thread, so nested calls cannot deadlock) and
// may be repeated; on a temporary future it returns the result by value. ready()
// never waits for a running call. cancel() affects only THIS call: one that has not
// started never runs; a running one sees xi::cancellation_requested(), and what it
// starts afterwards is cancelled too. Dropping the handle cancels the call without
// waiting. Every call is finished or cancelled before the run (or call) that
// started it ends: do not keep one across runs.
class [[nodiscard]] CallFuture {
public:
    CallFuture() = default;
    CallFuture(std::string wf, void* task) : wf_(std::move(wf)), task_(task) {}
    CallFuture(CallFuture&& o) noexcept { *this = std::move(o); }
    CallFuture& operator=(CallFuture&& o) noexcept {
        if (this != &o) {
            drop_();
            wf_ = std::move(o.wf_); task_ = o.task_; res_ = std::move(o.res_);
            o.task_ = nullptr; o.res_.reset();
        }
        return *this;
    }
    CallFuture(const CallFuture&) = delete;
    CallFuture& operator=(const CallFuture&) = delete;
    ~CallFuture() { drop_(); }

    CallResult get() && { get_(); return std::move(*res_); }
    const CallResult& get() & { return get_(); }
    bool ready() const { return res_ || !task_ || wf_detail::calls()->ready(task_) != 0; }
    void cancel() { if (task_) wf_detail::calls()->cancel(task_); }

private:
    const CallResult& get_() {
        if (!res_) {
            CallResult r;
            if (task_) {
                wf_detail::SinkArg a{&wf_, &r};
                wf_detail::calls()->get(task_, &wf_detail::sink, &a);
            } else {
                r = wf_detail::failed(wf_, XI_WF_CALL_NO_RUN, "no_workflow_calls");
            }
            res_.emplace(std::move(r));
        }
        return *res_;
    }
    void drop_() { if (task_) { wf_detail::calls()->release(task_); task_ = nullptr; } }
    std::string               wf_;
    void*                     task_ = nullptr;
    std::optional<CallResult> res_;
};

class WorkflowRef {
public:
    explicit WorkflowRef(std::string name) : name_(std::move(name)) {}
    // Run the workflow on THIS thread and return its outputs. Never throws for a
    // callee failure: bad I/O, an unknown name, a call cycle and a callee crash
    // all come back as `code` + `reason`.
    CallResult call(const ScriptPack& in = {}) const {
        const auto* c = wf_detail::calls();
        if (!c) return wf_detail::failed(name_, XI_WF_CALL_NO_RUN, "no_workflow_calls");
        CallResult r;
        wf_detail::SinkArg a{&name_, &r};
        c->call(name_.c_str(), in.handle(), &wf_detail::sink, &a);
        return r;
    }
    // Run it on the host's bounded call pool, never on this thread. With 256
    // unfinished calls in this run the call is refused: get() returns
    // XI_WF_CALL_QUEUE_FULL at once. Collect some results first, or use call().
    CallFuture call_async(const ScriptPack& in = {}) const {
        const auto* c = wf_detail::calls();
        return CallFuture(name_, c ? c->start(name_.c_str(), in.handle(), &wf_detail::enter) : nullptr);
    }
private:
    std::string name_;
};
inline WorkflowRef workflow(std::string name) { return WorkflowRef(std::move(name)); }

} // namespace xi

#define XI_WORKFLOW(wname, ...)                                                       \
    static void xi_wf_body_##wname(::xi::WorkflowCtx& wf);                            \
    static const ::xi_wf_io xi_wf_io_##wname[] = {                                    \
        ::xi_wf_io{XI_WF_DIR_IN, 0, nullptr, nullptr}, ##__VA_ARGS__ };               \
    static int32_t xi_wf_fn_##wname(const ::xi_trigger_view*, int64_t, xi_pack_handle*); \
    static const ::xi::wf_detail::Entry xi_wf_entry_##wname{                          \
        ::xi::wf_detail::make_desc(#wname, xi_wf_io_##wname,                          \
            (int32_t)(sizeof(xi_wf_io_##wname) / sizeof(xi_wf_io_##wname[0])),       \
            &xi_wf_fn_##wname),                                                       \
        &xi_wf_body_##wname};                                                         \
    static int32_t xi_wf_fn_##wname(const ::xi_trigger_view* tv, int64_t f,           \
                                    xi_pack_handle* o) {                              \
        return ::xi::wf_detail::run_entry(xi_wf_entry_##wname, tv, f, o);             \
    }                                                                                 \
    static ::xi::wf_detail::Reg xi_wf_reg_##wname(&xi_wf_entry_##wname);              \
    static void xi_wf_body_##wname(::xi::WorkflowCtx& wf)

// P2b-1 workflow table export (xi_workflow_abi.h); absent = single `main`.
XI_SCRIPT_EXPORT const xi_wf_table* xi_script_workflows(void) {
    static xi_wf_table table{XI_WF_TABLE_VERSION, 0, nullptr};
    auto& d = ::xi::wf_detail::descs();
    if (d.empty())
        for (const auto* e : ::xi::wf_detail::entries()) d.push_back(e->desc);
    table.count = (int32_t)d.size();
    table.items = d.empty() ? nullptr : d.data();
    return &table;
}

// P2b-3: the host hands over its call table once per load (xi_wf_calls).
XI_SCRIPT_EXPORT void xi_script_set_workflow_calls(const xi_wf_calls* calls) {
    ::xi::wf_detail::calls() = calls && calls->version >= 1 ? calls : nullptr;
}
