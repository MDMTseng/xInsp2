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
//   * use-trace — one relaxed load + branch per use(); fetch_or only on the first
//                 use of an instance by a workflow (TraceSet::note).
//   * I/O check — key lookups for the declared keys, only for table workflows.
//
#include <atomic>
#include <cstdint>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <string_view>
#include <vector>

#include "xi_abi.h"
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

// Does a pack entry tag satisfy a declared type?
inline bool tag_matches(int32_t type, int32_t tag) {
    switch (type) {
        case XI_WF_T_IMAGE:
        case XI_WF_T_BLOB:  return tag == XI_PACK_TAG_BLOB;
        case XI_WF_T_JSON:  return tag == XI_PACK_TAG_MP || tag == XI_PACK_TAG_STR;
        case XI_WF_T_STR:   return tag == XI_PACK_TAG_STR;
        case XI_WF_T_I64:   return tag == XI_PACK_TAG_I64;
        case XI_WF_T_F64:   return tag == XI_PACK_TAG_F64 || tag == XI_PACK_TAG_I64;
        case XI_WF_T_BOOL:  return tag == XI_PACK_TAG_BOOL;
        case XI_WF_T_BYTES: return tag == XI_PACK_TAG_BIN;
    }
    return false;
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
// (bad version, bad/duplicate name, unknown type, duplicate key, null entry).
inline bool parse_table(const xi_wf_table* t, std::vector<Decl>& out, std::string& err) {
    out.clear();
    if (!t) return true;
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
// "bad_type:<key>", "missing_output:<key>"). A null pack has no keys.
inline std::string check_inputs(const xi_pack_v1* fi, xi_pack_handle h, const Decl& d) {
    for (auto& io : d.inputs) {
        const int32_t tag = (fi && fi->tag_of && h != XI_PACK_NULL) ? fi->tag_of(h, io.key.c_str()) : -1;
        if (tag < 0) {
            if (io.required) return "missing_input:" + io.key;
            continue;
        }
        if (!tag_matches(io.type, tag)) return "bad_type:" + io.key;
    }
    return {};
}
inline std::string check_outputs(const xi_pack_v1* fi, xi_pack_handle h, const Decl& d) {
    for (auto& io : d.outputs) {
        const int32_t tag = (fi && fi->tag_of && h != XI_PACK_NULL) ? fi->tag_of(h, io.key.c_str()) : -1;
        if (tag < 0) return "missing_output:" + io.key;
        if (!tag_matches(io.type, tag)) return "bad_type:" + io.key;
    }
    return {};
}

// ---- use-trace ------------------------------------------------------------
// Dense instance index: one small integer per instance NAME, assigned at adapter
// construction (never per frame) and stable for the process (a recreated
// instance of the same name reuses its index).
class TraceIndex {
public:
    static constexpr uint32_t kNone = 0xFFFFFFFFu;
    static TraceIndex& instance() { static TraceIndex* t = new TraceIndex(); return *t; }
    uint32_t index_of(const std::string& name) {
        std::lock_guard<std::mutex> lk(mu_);
        auto it = idx_.find(name);
        if (it != idx_.end()) return it->second;
        const uint32_t i = (uint32_t)names_.size();
        idx_.emplace(name, i);
        names_.push_back(name);
        return i;
    }
    std::string name_of(uint32_t i) const {
        std::lock_guard<std::mutex> lk(mu_);
        return i < names_.size() ? names_[i] : std::string();
    }
private:
    mutable std::mutex mu_;
    std::map<std::string, uint32_t> idx_;
    std::vector<std::string> names_;
};

// Per-workflow set of instance indices it used. Fixed capacity; an index past it
// marks the trace incomplete (treated like "unknown", conservatively).
class TraceSet {
public:
    static constexpr uint32_t kBits = 1024;
    // Hot path: returns true only the first time `idx` is noted.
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

// The per-workflow runtime record. Immortal per NAME for the process: wf_seq is
// gapless per boot across script swaps, and a run may hold a raw pointer without
// a refcount. `present` says whether the current script declares it.
struct WorkflowRt {
    explicit WorkflowRt(std::string n) : name(std::move(n)) {}
    const std::string     name;
    std::atomic<uint64_t> seq{0};          // last assigned wf_seq
    std::atomic<uint64_t> gen{0};          // wf_gen (from the config history; 0 = none)
    std::atomic<bool>     present{false};
    std::atomic<bool>     error{false};    // last run failed with a system code
    std::atomic<bool>     trace_grew{false};
    TraceSet              trace;
    uint64_t next_seq() { return seq.fetch_add(1, std::memory_order_relaxed) + 1; }
    // Hot path (use()): one relaxed load + branch in steady state.
    void note_use(uint32_t idx) {
        if (idx != TraceIndex::kNone && trace.note(idx)) trace_grew.store(true, std::memory_order_relaxed);
    }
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
