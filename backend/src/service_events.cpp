//
// service_events.cpp — host event journal wiring (production-ready-core.md §4):
// the process journal, lifecycle records, cmd:subscribe_events / unsubscribe_events
// (one delivery thread per subscribed connection: catch-up from disk, then ring,
// then live, with a bounded backlog) and cmd:audit_tail over the audit family.
// The journal itself is xi/xi_event_journal.hpp.
//
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <map>
#include <memory>
#include <mutex>
#include <set>
#include <string>
#include <thread>
#include <vector>

#include <yyjson.h>
#include <xi/xi_event_journal.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_wait.hpp>
#include <xi/xi_ws_server.hpp>

#include "service_cmds.hpp"

namespace {
std::unique_ptr<xi::journal::Journal> g_journal;

struct Subscriber {
    xi::ws::ConnId conn = 0;
    std::unique_ptr<xi::journal::Cursor> cursor;
    std::mutex mu;
    xi::PreciseCv cv;   // precise: the delivery thread
    std::atomic<bool> stop{false};
    bool done = false;   // under mu: the delivery thread has returned
    std::thread th;
};
std::mutex g_subs_mu;
std::map<xi::ws::ConnId, std::shared_ptr<Subscriber>> g_subs;
// Delivery threads detached after their bounded join timed out. They no longer touch
// the WS server (they check `stop` before every use of it) but may still read the
// journal, which is then leaked at shutdown instead of destroyed.
std::atomic<int> g_detached{0};

// Bounded: unsubscribe / disconnect run on the WS poll thread and shutdown must end.
// A delivery thread stuck in a stalled read is detached after `timeout`.
void stop_sub_(const std::shared_ptr<Subscriber>& s,
               std::chrono::milliseconds timeout = std::chrono::milliseconds(500)) {
    {
        std::lock_guard lk(s->mu);
        s->stop.store(true);
    }
    s->cv.notify_all();
    if (!s->th.joinable()) return;
    if (s->th.get_id() == std::this_thread::get_id()) { s->th.detach(); return; }
    bool done;
    {
        std::unique_lock lk(s->mu);
        done = s->cv.wait_for(lk, timeout, [&] { return s->done; });
    }
    if (done) { s->th.join(); return; }
    s->th.detach();
    g_detached.fetch_add(1);
    std::fprintf(stderr, "[xinsp2] WARNING: event subscriber conn %llu did not stop within %lld ms; detached\n",
                 (unsigned long long)s->conn, (long long)timeout.count());
}

// Delivery thread. Never on dispatch: it only reads the ring (per-slot flag) and the
// segment files. Backlog over the subscriber bound for longer than stall_ms ->
// the connection is dropped (it resumes with from = last seq + 1). `stop` is checked
// between records (the cursor) and before every use of the server.
void deliver_loop_(xi::ws::Server* srv, Subscriber* s) {
    const auto& cfg = g_journal->config();
    std::vector<std::string> batch;
    auto stopped = [&] { return s->stop.load(); };
    auto wait = [&](int ms) {
        std::unique_lock lk(s->mu);
        return !s->cv.precise_wait_for(lk, std::chrono::milliseconds(ms), [&] { return s->stop.load(); });
    };
    for (;;) {
        if (stopped()) return;
        // Bounded backlog (count + bytes) on this connection's outbound queue.
        size_t frames = 0, bytes = 0;
        if (!srv->backlog(s->conn, frames, bytes)) return;   // gone
        if (frames > cfg.sub_max_events || bytes > cfg.sub_max_bytes) {
            const auto until = std::chrono::steady_clock::now() + std::chrono::milliseconds(cfg.sub_stall_ms);
            bool drained = false;
            while (std::chrono::steady_clock::now() < until) {
                if (!wait(5)) return;
                if (!srv->backlog(s->conn, frames, bytes)) return;
                if (frames <= cfg.sub_max_events / 2 && bytes <= cfg.sub_max_bytes / 2) { drained = true; break; }
            }
            if (!drained) {
                g_journal->note_subscriber_drop();
                std::fprintf(stderr, "[xinsp2] event subscriber conn %llu over its backlog bound "
                             "(%zu events / %zu bytes) for %d ms: dropped\n",
                             (unsigned long long)s->conn, frames, bytes, cfg.sub_stall_ms);
                srv->drop(s->conn);
                return;
            }
        }
        batch.clear();
        const size_t room = cfg.sub_max_events > frames ? cfg.sub_max_events - frames : 1;
        const size_t n = s->cursor->next_batch(batch, std::min<size_t>(room, 256), 1u << 20, 4096, &s->stop);
        if (stopped()) return;
        if (!n) {
            if (s->cursor->more()) continue;   // scan budget used up on filtered records
            if (!wait(5)) return;
            continue;
        }
        for (auto& line : batch) {
            std::string msg = "{\"type\":\"event\",\"name\":\"journal\",\"data\":";
            msg += line;
            msg += '}';
            if (stopped() || !srv->send_text_to(s->conn, msg)) return;   // gone or byte-capped
        }
    }
}

void deliver_(xi::ws::Server* srv, std::shared_ptr<Subscriber> s) {
    deliver_loop_(srv, s.get());
    {
        std::lock_guard lk(s->mu);
        s->done = true;
    }
    s->cv.notify_all();
}
} // namespace

void journal_open_(const std::filesystem::path& machine_dir, const std::string& boot_id) {
    xi::journal::Config cfg;
    cfg.dir = machine_dir / "events";
    cfg.boot_id = boot_id;
    std::string err;
    if (!xi::journal::load_config(machine_dir / "events.json", cfg, err))
        std::fprintf(stderr, "[xinsp2] WARNING: %s; event journal uses its defaults\n", err.c_str());
    cfg.packs = {[](uint64_t h) { return xi::PackRegistry::instance().retain_n(h, 1); },
                 [](uint64_t h) { xi::PackRegistry::instance().release_as(h, 0); }};
    g_journal = std::make_unique<xi::journal::Journal>(std::move(cfg));
}

void journal_drop_packs_() { if (g_journal) g_journal->pack_refs().clear(); }

xi::journal::Journal* journal_() { return g_journal.get(); }

void journal_lifecycle_(const char* event, const std::string& fields_json) {
    if (!g_journal) return;
    std::string data = "{\"event\":";
    xp::json_escape_into(data, event);
    if (fields_json.size() > 2) { data += ','; data.append(fields_json, 1, fields_json.size() - 2); }
    data += '}';
    g_journal->append(xi::journal::kLifecycle, std::move(data));
}

void journal_close_() {
    static bool closed = false;   // main thread only
    if (std::exchange(closed, true)) return;
    events_unsubscribe_all_();
    const bool plugins_done = plugin_clients_stop_();
    if (g_journal) {
        journal_lifecycle_("shutdown");
        // A wedged writer or a detached delivery thread still uses it: leak until exit.
        if (!g_journal->close() || g_detached.load() || !plugins_done) (void)g_journal.release();
    }
}

void events_on_conn_closed_(xi::ws::ConnId conn) {
    std::shared_ptr<Subscriber> s;
    {
        std::lock_guard lk(g_subs_mu);
        auto it = g_subs.find(conn);
        if (it == g_subs.end()) return;
        s = it->second;
        g_subs.erase(it);
    }
    stop_sub_(s);
}

void events_unsubscribe_all_() {
    std::map<xi::ws::ConnId, std::shared_ptr<Subscriber>> subs;
    {
        std::lock_guard lk(g_subs_mu);
        subs.swap(g_subs);
    }
    // Shutdown: signal every thread first, then one shared ~2 s bound for all joins.
    for (auto& [c, s] : subs) {
        s->stop.store(true);
        s->cv.notify_all();
    }
    const auto until = std::chrono::steady_clock::now() + std::chrono::milliseconds(2000);
    for (auto& [c, s] : subs) {
        const auto left = std::chrono::duration_cast<std::chrono::milliseconds>(until - std::chrono::steady_clock::now());
        stop_sub_(s, std::max(left, std::chrono::milliseconds(1)));
    }
}

std::string journal_stats_json_() {
    if (!g_journal) return "null";
    const auto s = g_journal->stats();
    size_t subs;
    {
        std::lock_guard lk(g_subs_mu);
        subs = g_subs.size();
    }
    return "{\"boot_id\":\"" + g_journal->boot_id() + "\",\"head_seq\":" + std::to_string(s.head_seq) +
           ",\"persisted_seq\":" + std::to_string(s.persisted_seq) +
           ",\"gap_events\":" + std::to_string(s.gap_events) +
           ",\"lost_events\":" + std::to_string(s.lost_events) +
           ",\"write_errors\":" + std::to_string(s.write_errors) +
           ",\"append_failures\":" + std::to_string(s.append_failures) +
           ",\"subscribers\":" + std::to_string(subs) +
           ",\"subscriber_drops\":" + std::to_string(s.subscriber_drops) +
           ",\"pack_refs\":" + std::to_string(s.pack_refs) +
           ",\"pack_ref_bytes\":" + std::to_string(s.pack_ref_bytes) +
           ",\"pack_refs_evicted\":" + std::to_string(s.pack_refs_evicted) + plugin_clients_stats_json_() + "}";
}

// subscribe_events {from?:{boot_id, seq}, kinds?:[...]}: replaces this connection's
// subscription. The reply precedes every delivered event (same outbound queue).
void cmd_subscribe_events_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    const auto conn = srv.current_conn();
    if (!g_journal || conn == 0) return send_rsp_err(srv, id, "subscribe_events: needs a WS connection");
    std::string from_boot;
    uint64_t from_seq = 0;
    bool has_from = false;
    std::set<std::string> kinds;
    if (yyjson_doc* doc = yyjson_read(cmd->args_json.data(), cmd->args_json.size(), 0)) {
        std::string err;
        yyjson_val* root = yyjson_doc_get_root(doc);
        yyjson_val* from = yyjson_obj_get(root, "from");
        if (from && !yyjson_is_null(from)) {
            yyjson_val* b = yyjson_obj_get(from, "boot_id");
            yyjson_val* q = yyjson_obj_get(from, "seq");
            if (!yyjson_is_obj(from) || !yyjson_is_str(b) || !yyjson_is_uint(q))
                err = "subscribe_events: from must be {boot_id:string, seq:uint}";
            else { from_boot = yyjson_get_str(b); from_seq = yyjson_get_uint(q); has_from = true; }
        }
        yyjson_val* k = yyjson_obj_get(root, "kinds");
        if (k && !yyjson_is_null(k)) {
            if (!yyjson_is_arr(k)) err = "subscribe_events: kinds must be an array";
            size_t i, n;
            yyjson_val* v;
            yyjson_arr_foreach(k, i, n, v) {
                if (!yyjson_is_str(v) || !xi::journal::known_kind(yyjson_get_str(v))) {
                    err = "subscribe_events: unknown kind";
                    break;
                }
                kinds.insert(yyjson_get_str(v));
            }
        }
        yyjson_doc_free(doc);
        if (!err.empty()) return send_rsp_err(srv, id, err);
    }
    // The audit kinds follow audit_tail's permission: an observer seat does not get them.
    const bool audit_ok = conn == srv.control_conn();
    if (!audit_ok) {
        if (kinds.empty())
            for (const char* k : {xi::journal::kRunResult, xi::journal::kLifecycle, xi::journal::kInstanceState,
                                  xi::journal::kWorkflowState, xi::journal::kWorkflow})
                kinds.insert(k);
        kinds.erase(xi::journal::kControl);
        kinds.erase(xi::journal::kConfig);
        if (kinds.empty()) return send_rsp_err(srv, id, "subscribe_events: audit kinds need the control seat");
    }
    events_on_conn_closed_(conn);   // replace any previous subscription
    auto s = std::make_shared<Subscriber>();
    s->conn = conn;
    s->cursor = std::make_unique<xi::journal::Cursor>(*g_journal, has_from ? from_boot : std::string(),
                                                      from_seq, kinds);
    auto out = xi::Json::object();
    out.set("boot_id", g_journal->boot_id());
    out.set("head_seq", (int64_t)(g_journal->next_seq() - 1));
    out.set("from_boot_id", s->cursor->boot());
    out.set("from_seq", (int64_t)s->cursor->next());
    out.set("resumed_gap", s->cursor->resumed_gap());
    out.set("audit", audit_ok);
    send_rsp_ok(srv, id, out.dump());
    {
        std::lock_guard lk(g_subs_mu);
        g_subs[conn] = s;
    }
    s->th = std::thread(deliver_, &srv, s);
}

void cmd_unsubscribe_events_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd*) {
    events_on_conn_closed_(srv.current_conn());
    send_rsp_ok(srv, id, "{}");
}

// audit_tail {n}: the last n records of the audit family (control/config records and
// audit_truncated notices), read from disk after a bounded flush.
void cmd_audit_tail_(xi::ws::Server& srv, int64_t id, const xp::ParsedCmd* cmd) {
    double n = xp::get_number_field(cmd->args_json, "n").value_or(50);
    if (!(n >= 0)) return send_rsp_err(srv, id, "expected nonnegative n");
    if (!g_journal) return send_rsp_err(srv, id, "event journal unavailable");
    g_journal->flush();
    auto recs = xi::journal::tail(g_journal->config().dir, xi::journal::Family::Audit,
                                  size_t(std::min(n, 10000.0)));
    std::string out = "{\"records\":[";
    for (size_t i = 0; i < recs.size(); ++i) {
        if (i) out += ',';
        out += xi::journal::data_of(recs[i].line);
    }
    const auto st = g_journal->stats();
    // lost_events is one count per lost record, whatever the cause (write_errors counts
    // failed writes, append_failures one of the causes).
    out += "],\"dropped\":" + std::to_string(st.lost_events) + "}";
    send_rsp_ok(srv, id, out);
}
