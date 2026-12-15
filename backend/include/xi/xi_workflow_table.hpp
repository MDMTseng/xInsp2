#pragma once
//
// xi_workflow_table.hpp — HOST side of script workflows (production-ready-core.md
// §1.2 / §1.3, P2b-1): the parsed workflow table, the once-per-run I/O check,
// the per-workflow runtime record (wf_seq, wf_gen, use-trace, error flag) and the
// dense instance trace index.
//
// Header-only and Engine-free so it is unit-testable (test_workflows.cpp). The
// service wiring (list_workflows, journal events, health propagation) lives in
// backend/src/service_workflows.cpp.
//
// Hot-path budget (production-ready-core.md "Hot-path budget"):
//   * wf_seq   — one relaxed fetch_add per emitted run_result (WorkflowRt::next_seq).
//   * wf_gen   — one relaxed load at run start.
//   * use-trace — one relaxed load + branch per use(); the first use of an instance
//                 by a workflow goes through CommitGate (xi_wf_gate.hpp).
//   * I/O check — one pack resolve + key lookups on the borrowed view, only for
//                 table workflows.
//   * state     — one CAS per published run (WorkflowRt::publish_outcome).
//
#include <atomic>
#include <cstdint>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <string_view>
#include <vector>

#include <cstring>

#include <yyjson.h>

#include "xi_abi.h"
#include "xi_pack.hpp"
#include "xi_workflow_abi.h"

namespace xi::wf {

inline const char* type_name(int32_t t) {
    switch (t) {
        case XI_WF_T_IMAGE: return "image";
        case XI_WF_T_JSON:  return "json";
        case XI_WF_T_STR:   return "str";
        case XI_WF_T_I64:   return "i64";
        case XI_WF_T_F64:   return "f64";
        case XI_WF_T_BOOL:  return "bool";
        case XI_WF_T_BYTES: return "bytes";
        case XI_WF_T_BLOB:  return "blob";
    }
    return nullptr;
}

// Does a pack entry satisfy a declared type? The rule is EXACTLY the SDK
// reader's (one rule, validator == reader): a declared type accepts only the
// tag its typed reader returns a value for —
//   i64 -> I64 (get_i64)      f64 -> F64 (get_f64; an I64 entry is NOT a f64)
//   str -> STR (get_str)      bool -> BOOL (get_bool)      bytes -> BIN (get_bin)
//   json -> MP or STR (get_mp for a nested value, get_str for JSON text)
//   blob -> BLOB (get_blob)   image -> BLOB whose descriptor "t" is "xi/image"
// The image check reads the descriptor's "t" only (no pixel decode).
inline bool entry_matches(const xi::Pack& p, std::string_view key, int32_t type, int32_t tag) {
    switch (type) {
        case XI_WF_T_IMAGE: {
            if (tag != XI_PACK_TAG_BLOB) return false;
            auto t = p.type_of(key);
            return t && *t == std::string_view("xi/image");
        }
        case XI_WF_T_BLOB:  return tag == XI_PACK_TAG_BLOB;
        case XI_WF_T_JSON:  return tag == XI_PACK_TAG_MP || tag == XI_PACK_TAG_STR;
        case XI_WF_T_STR:   return tag == XI_PACK_TAG_STR;
        case XI_WF_T_I64:   return tag == XI_PACK_TAG_I64;
        case XI_WF_T_F64:   return tag == XI_PACK_TAG_F64;
        case XI_WF_T_BOOL:  return tag == XI_PACK_TAG_BOOL;
        case XI_WF_T_BYTES: return tag == XI_PACK_TAG_BIN;
    }
    return false;
}

// Is `json` (an input default) valid JSON whose kind fits the declared type?
// image / blob / bytes take no default (there is no JSON spelling of them).
inline bool default_ok(int32_t type, const char* json, std::string& why) {
    if (type == XI_WF_T_IMAGE || type == XI_WF_T_BLOB || type == XI_WF_T_BYTES) {
        why = "a default is not allowed for this type";
        return false;
    }
    yyjson_doc* doc = yyjson_read(json, std::strlen(json), 0);
    if (!doc) { why = "default is not valid JSON"; return false; }
    yyjson_val* v = yyjson_doc_get_root(doc);
    bool ok = true;
    switch (type) {
        case XI_WF_T_STR:  ok = yyjson_is_str(v); break;
        case XI_WF_T_I64:  ok = yyjson_is_int(v); break;
        case XI_WF_T_F64:  ok = yyjson_is_num(v); break;
        case XI_WF_T_BOOL: ok = yyjson_is_bool(v); break;
        default: break;   // json: any value
    }
    yyjson_doc_free(doc);
    if (!ok) why = "default does not match the declared type";
    return ok;
}

struct Io {
    std::string key;
    int32_t     type = 0;
    bool        required = true;
    std::string default_json;   // inputs with a default only
};

struct Decl {
    std::string     name;
    std::vector<Io> inputs, outputs;
    xi_wf_entry_fn  fn = nullptr;   // null for the legacy `main`
    bool            legacy = false; // `main` driven by xi_inspect_entry[_tv]
};

inline bool valid_name(std::string_view n) {
    if (n.empty() || n.size() > 64) return false;
    for (char c : n)
        if (!((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '_'))
            return false;
    return true;
}

// Parse a script's exported table. Returns false + err on a malformed table
// (null table, bad version, bad/duplicate name, unknown type or direction,
// duplicate key, null entry, an output with a default, a default that is not
// valid JSON of the declared kind). STRICT: nothing is guessed or ignored.
// The caller decides what a missing EXPORT means (absent = legacy `main`);
// an export that returns null is malformed.
inline bool parse_table(const xi_wf_table* t, std::vector<Decl>& out, std::string& err) {
    out.clear();
    if (!t) { err = "xi_script_workflows returned null"; return false; }
    if (t->version != XI_WF_TABLE_VERSION) {
        err = "workflow table version " + std::to_string(t->version) + " unsupported";
        return false;
    }
    if (t->count < 0 || (t->count > 0 && !t->items)) { err = "workflow table malformed"; return false; }
    for (int32_t i = 0; i < t->count; ++i) {
        const xi_wf_desc& d = t->items[i];
        Decl w;
        w.name = d.name ? d.name : "";
        if (!valid_name(w.name)) { err = "invalid workflow name '" + w.name + "'"; return false; }
        for (auto& o : out)
            if (o.name == w.name) { err = "duplicate workflow '" + w.name + "'"; return false; }
        if (!d.fn) { err = "workflow '" + w.name + "' has no entry"; return false; }
        if (d.n_io < 0 || (d.n_io > 0 && !d.io)) { err = "workflow '" + w.name + "' I/O malformed"; return false; }
        w.fn = d.fn;
        for (int32_t k = 0; k < d.n_io; ++k) {
            const xi_wf_io& io = d.io[k];
            Io x;
            x.key = io.key ? io.key : "";
            x.type = io.type;
            if (x.key.empty()) { err = "workflow '" + w.name + "': empty I/O key"; return false; }
            if (!type_name(io.type)) {
                err = "workflow '" + w.name + "': unknown type " + std::to_string(io.type) + " for '" + x.key + "'";
                return false;
            }
            if (io.dir != XI_WF_DIR_IN && io.dir != XI_WF_DIR_OUT) {
                err = "workflow '" + w.name + "': bad direction " + std::to_string(io.dir) + " for '" + x.key + "'";
                return false;
            }
            if (io.dir == XI_WF_DIR_OUT && io.default_json) {
                err = "workflow '" + w.name + "': output '" + x.key + "' cannot have a default";
                return false;
            }
            if (io.default_json) {
                std::string why;
                if (!default_ok(io.type, io.default_json, why)) {
                    err = "workflow '" + w.name + "': input '" + x.key + "': " + why;
                    return false;
                }
            }
            auto& list = io.dir == XI_WF_DIR_OUT ? w.outputs : w.inputs;
            for (auto& y : list)
                if (y.key == x.key) { err = "workflow '" + w.name + "': duplicate key '" + x.key + "'"; return false; }
            if (io.dir == XI_WF_DIR_IN && io.default_json) { x.required = false; x.default_json = io.default_json; }
            list.push_back(std::move(x));
        }
        out.push_back(std::move(w));
    }
    return true;
}

// The I/O check (once per run, at the boundary). Returns "" when the pack
// satisfies the declaration, else the reason_code ("missing_input:<key>",
// "bad_type:<key>", "missing_output:<key>"). `p` is the pack resolved ONCE by
// the caller (who holds a ref for the duration); every key is checked on that
// borrowed view — no registry lock per key. Null = no pack = no keys.
inline std::string check_inputs(const xi::Pack* p, const Decl& d) {
    for (auto& io : d.inputs) {
        auto t = p ? p->tag_of(io.key) : std::nullopt;
        if (!t) {
            if (io.required) return "missing_input:" + io.key;
            continue;
        }
        if (!entry_matches(*p, io.key, io.type, (int32_t)*t)) return "bad_type:" + io.key;
    }
    return {};
}
inline std::string check_outputs(const xi::Pack* p, const Decl& d) {
    for (auto& io : d.outputs) {
        auto t = p ? p->tag_of(io.key) : std::nullopt;
        if (!t) return "missing_output:" + io.key;
        if (!entry_matches(*p, io.key, io.type, (int32_t)*t)) return "bad_type:" + io.key;
    }
    return {};
}

// ---- use-trace ------------------------------------------------------------
// Dense instance index: one small integer per live instance NAME, taken at
// adapter construction (never per frame) and dropped at adapter destruction.
//   * retire(name)  — the instance was removed / renamed away: the name is
//                     unmapped, so a later instance of the same name gets a NEW
//                     index (it does not inherit the old one's relations), and
//                     the old index reads as retired (dependency_missing) in any
//                     trace that still holds it.
//   * compact()     — at a QUIESCENT project boundary (traces reset at the same
//                     time): every index no adapter holds becomes reusable, so
//                     the capacity is lifecycle-scoped, not cumulative.
class TraceIndex {
public:
    static constexpr uint32_t kNone = 0xFFFFFFFFu;
    static TraceIndex& instance() { static TraceIndex* t = new TraceIndex(); return *t; }
    // Adapter ctor: the name's index (+1 holder).
    uint32_t index_of(const std::string& name) {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = idx_.find(name);
        uint32_t i;
        if (it != idx_.end()) {
            i = it->second;
        } else if (!free_.empty()) {
            i = free_.back();
            free_.pop_back();
            slots_[i] = Slot{name, 0, false};
            idx_.emplace(name, i);
        } else {
            i = (uint32_t)slots_.size();
            slots_.push_back(Slot{name, 0, false});
            idx_.emplace(name, i);
        }
        ++slots_[i].holders;
        return i;
    }
    // Adapter dtor.
    void release(uint32_t i) {
        std::lock_guard<std::mutex> lk(mu_);
        if (i < slots_.size() && slots_[i].holders > 0) --slots_[i].holders;
    }
    void retire(const std::string& name) {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = idx_.find(name);
        if (it == idx_.end()) return;
        slots_[it->second].retired = true;
        idx_.erase(it);
    }
    void compact() {
        std::lock_guard<std::mutex> lk(mu_);
        free_.clear();
        for (uint32_t i = 0; i < slots_.size(); ++i) {
            auto& s = slots_[i];
            if (s.holders > 0 && !s.retired) continue;
            if (!s.retired) idx_.erase(s.name);
            s = Slot{};
            free_.push_back(i);
        }
    }
    // name + whether it was retired; "" for an unknown/free index.
    std::string name_of(uint32_t i, bool* retired = nullptr) const {
        std::lock_guard<std::mutex> lk(mu_);
        if (i >= slots_.size()) return {};
        if (retired) *retired = slots_[i].retired;
        return slots_[i].name;
    }
    size_t capacity_used() const {
        std::lock_guard<std::mutex> lk(mu_);
        return slots_.size() - free_.size();
    }
private:
    struct Slot { std::string name; uint32_t holders = 0; bool retired = false; };
    mutable std::mutex mu_;
    std::map<std::string, uint32_t> idx_;
    std::vector<Slot> slots_;
    std::vector<uint32_t> free_;
};

// Uses of one instance by threads that no run stands behind (CommitGate::Untraced).
// Owned by the instance's adapter.
struct UntracedUse {
    std::atomic<int>  in{0};        // threads inside the instance now
    std::atomic<bool> ever{false};  // sticky: its users are not all in the traces
};

// Per-workflow set of instance indices it used. Fixed capacity; an index past it
// marks the trace incomplete (treated like "unknown", conservatively).
class TraceSet {
public:
    static constexpr uint32_t kBits = 1024;
    // Hot path: is `idx` noted (or, past the capacity, the set already incomplete)?
    bool has(uint32_t idx) const {
        if (idx >= kBits) return overflow_.load(std::memory_order_relaxed);
        return (w_[idx >> 6].load(std::memory_order_relaxed) & (1ull << (idx & 63))) != 0;
    }
    // Returns true only the first time `idx` is noted.
    bool note(uint32_t idx) {
        if (idx >= kBits) {
            if (!overflow_.load(std::memory_order_relaxed)) { overflow_.store(true, std::memory_order_relaxed); return true; }
            return false;
        }
        auto& w = w_[idx >> 6];
        const uint64_t m = 1ull << (idx & 63);
        if (w.load(std::memory_order_relaxed) & m) return false;
        return (w.fetch_or(m, std::memory_order_relaxed) & m) == 0;
    }
    void reset() {
        for (auto& w : w_) w.store(0, std::memory_order_relaxed);
        overflow_.store(false, std::memory_order_relaxed);
    }
    std::vector<uint32_t> members() const {
        std::vector<uint32_t> v;
        for (uint32_t i = 0; i < kBits / 64; ++i) {
            uint64_t b = w_[i].load(std::memory_order_relaxed);
            while (b) {
                unsigned long bit = 0;
                for (; !((b >> bit) & 1ull); ++bit) {}
                v.push_back(i * 64 + (uint32_t)bit);
                b &= b - 1;
            }
        }
        return v;
    }
    bool overflow() const { return overflow_.load(std::memory_order_relaxed); }
private:
    std::atomic<uint64_t> w_[kBits / 64]{};
    std::atomic<bool> overflow_{false};
};

// Some workflow's trace grew since this was last cleared: one flag for all of them,
// so a run that only made a CALLEE's trace grow still publishes it (wf_after_run_).
inline std::atomic<bool>& trace_growth() { static std::atomic<bool> f{false}; return f; }

// The per-workflow runtime record. Immortal per NAME for the process: wf_seq is
// gapless per boot across script swaps, and a run may hold a raw pointer without
// a refcount. `present` says whether the current script declares it.
struct WorkflowRt {
    explicit WorkflowRt(std::string n) : name(std::move(n)) {}
    const std::string     name;
    const uint32_t        index = next_index_();   // dense, for `callees`
    std::atomic<uint64_t> seq{0};          // last assigned wf_seq
    std::atomic<uint64_t> gen{0};          // wf_gen (from the config history; 0 = none)
    std::atomic<bool>     present{false};
    // The PUBLISHED outcome state: (wf_seq << 1) | failed, of the result with the
    // highest wf_seq that set it. One lock-free CAS per published run; a result
    // that loses the race to a later wf_seq never overwrites it, so the state
    // always follows the latest result in wf_seq order (#9/#10).
    std::atomic<uint64_t> st{0};
    // P2b-3: calls executed through xi::workflow(..).call/call_async (they take
    // no wf_seq), and "a workflow-scoped commit barrier holds it".
    std::atomic<uint64_t> calls{0};
    std::atomic<bool>     switching{false};
    TraceSet              trace;
    // The workflows (WorkflowRt::index) its runs have called, directly or not.
    TraceSet              callees;
    uint64_t next_seq() { return seq.fetch_add(1, std::memory_order_relaxed) + 1; }
    bool error() const { return st.load(std::memory_order_acquire) & 1u; }
    // A run's result with wf_seq `s` was PUBLISHED; it failed iff `failed`.
    // Returns true on an error-flag edge.
    bool publish_outcome(uint64_t s, bool failed) {
        const uint64_t nv = (s << 1) | (failed ? 1u : 0u);
        uint64_t cur = st.load(std::memory_order_relaxed);
        for (;;) {
            if ((cur >> 1) >= s) return false;   // a later result already published
            if (st.compare_exchange_weak(cur, nv, std::memory_order_acq_rel, std::memory_order_relaxed))
                return (cur & 1u) != (failed ? 1u : 0u);
        }
    }
    void clear_error() { st.fetch_and(~uint64_t(1), std::memory_order_acq_rel); }
    // While runs are live only CommitGate calls this (bits are set under its mutex).
    void note_use(uint32_t idx) {
        if (idx != TraceIndex::kNone && trace.note(idx)) trace_growth().store(true, std::memory_order_relaxed);
    }
    void reset_trace() { trace.reset(); callees.reset(); }
private:
    static uint32_t next_index_() { static std::atomic<uint32_t> n{0}; return n.fetch_add(1, std::memory_order_relaxed); }
};

class Registry {
public:
    static Registry& instance() { static Registry* r = new Registry(); return *r; }
    WorkflowRt* get(const std::string& name) {
        std::lock_guard<std::mutex> lk(mu_);
        auto& p = rts_[name];
        if (!p) p = std::make_unique<WorkflowRt>(name);
        return p.get();
    }
    std::vector<WorkflowRt*> all() {
        std::lock_guard<std::mutex> lk(mu_);
        std::vector<WorkflowRt*> v;
        for (auto& [n, p] : rts_) v.push_back(p.get());
        return v;
    }
private:
    std::mutex mu_;
    std::map<std::string, std::unique_ptr<WorkflowRt>> rts_;
};

} // namespace xi::wf
