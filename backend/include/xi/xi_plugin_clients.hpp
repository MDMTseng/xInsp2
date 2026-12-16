#pragma once
// xi_plugin_clients.hpp — the host side of xi.control@1 and xi.events@1
// (production-ready-core.md §5). Core only; the service wires it in
// service_plugin_clients.cpp.
//
// One Client per live plugin object, keyed by a token that is never reused. The
// adapter binds it when it adopts its owner id and closes it BEFORE it destroys (or
// rebuilds) the object. After close() returned true no host callback (done, on_event,
// on_reply) runs, or will ever run, in that object. close() is bounded: a callback
// still stuck in plugin code after the bound, or the one close() was called from, makes
// it return false and the caller leaks object + DLL.
//
//   submit/call  one FIFO of commands for all plugins, run by the control thread
//                (run_pending). Replies of submit() and all events of one client are
//                delivered by that client's OWN thread (started on first use), so a
//                slow plugin delays only itself and never the control thread or a
//                dispatch worker. Replies and events take turns (kReplyBurst).
//                A command carries the project generation it was submitted in and is
//                refused in any other one. Bounds: commands per client, bytes over all.
//   subscribe    a pull cursor over the event journal (no queue of its own). "Bounded
//                queue" = the cursor may fall at most sub_max_events further behind than
//                it already was at its best (0 for a live-only start); past that it gets
//                `events_lost {resume_from}` and the subscription ends.
//
// Lock order: Registry::mu_ -> Client::mu. Neither is held while plugin code, the
// command shell or the journal runs.

#include <xi/xi_abi.h>
#include <xi/xi_event_journal.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_json_escape.hpp>
#include <xi/xi_wait.hpp>

#include <yyjson.h>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <map>
#include <memory>
#include <mutex>
#include <new>
#include <set>
#include <string>
#include <string_view>
#include <thread>
#include <utility>
#include <vector>

namespace xi::clients {

using Ms = std::chrono::milliseconds;

// What the service plugs in; every member is optional (tests).
struct Hooks {
    std::function<void()> wake;             // the control thread has work
    // Run `fn` (plugin code) inside a fault boundary; false = it crashed / threw
    // (`why` says how). Default: a C++ try/catch.
    bool (*guard)(const char* instance, const std::function<void()>& fn, std::string& why) = nullptr;
    // A callback faulted. Runs on the control thread (run_pending) and only while that
    // plugin object is still the live one: the delivery thread must take no lock a
    // destroy may hold while it waits for it.
    void (*on_fault)(const char* instance, const char* why) = nullptr;
    // Is the object that submitted (its owner id) still the live instance of that name?
    // Asked on the control thread just before a command runs. A pinned object outlives
    // its project (or its removal), and the next project may have the same names.
    bool (*live)(const char* instance, ImagePoolOwnerId owner) = nullptr;
    bool (*must_not_wait)() = nullptr;      // extra threads call() is refused on
    void (*thread_init)() = nullptr;
};

struct Request {
    enum class State { Queued, Running, Done };
    std::string cmd;                        // {"name":..,"args":..}, validated
    xi_control_done_fn done = nullptr;
    void* ctx = nullptr;
    bool sync = false;
    uint64_t gen = 0;                       // project generation at submission
    // Its share of the registry's byte bound, returned when the request is freed.
    std::atomic<size_t>* meter = nullptr;
    size_t charged = 0;
    Request() = default;
    Request(const Request&) = delete;
    ~Request() { if (meter) meter->fetch_sub(charged); }
    // under Client::mu
    State state = State::Queued;
    bool dead = false;                      // withdrawn: never run, never answered
    int32_t ok = 0;
    std::string rsp;
};

struct Sub {
    uint64_t id = 0;
    xi_event_fn fn = nullptr;
    void* ctx = nullptr;
    std::string from_boot;
    uint64_t from_seq = 0;
    std::set<std::string> kinds;
    std::atomic<bool> stop{false};
    std::atomic<uint64_t> lag{0}, delivered{0};   // diagnostics
    // delivery thread only
    std::unique_ptr<journal::Cursor> cursor;
    uint64_t best = UINT64_MAX;                   // the smallest lag so far
    bool gap_told = false;
};

struct Client {
    uint64_t token = 0;
    ImagePoolOwnerId owner = 0;
    std::string name;
    uint64_t gen = 0;                       // project generation the object was made in

    std::mutex mu;
    PreciseCv cv;                           // precise: th
    bool closing = false;
    bool drain = false;                     // closing, and what is journaled is still delivered
    bool in_cb = false;
    uint64_t cb_sub = 0;                    // the subscription whose callback runs
    int sync_cb = 0;                        // on_reply callbacks running in call()
    int outstanding = 0;
    std::deque<std::shared_ptr<Request>> replies;
    std::map<uint64_t, std::shared_ptr<Sub>> subs;
    std::thread th;
    std::thread::id tid;
    bool exited = false;

    bool busy() const { return in_cb || sync_cb; }   // under mu
};

class Registry {
public:
    static constexpr int    kMaxOutstanding = 256;
    static constexpr size_t kMaxSubs = 32;
    static constexpr size_t kMaxCmd = 16u << 20;   // the WS message cap
    static constexpr size_t kMaxBytes = 64u << 20;   // commands + undelivered replies of all clients
    static constexpr int    kReplyBurst = 4;         // replies in a row before events get a turn
    static constexpr Ms     kDrain{1000};            // of close_timeout_: the rest is for a running callback
    static constexpr size_t kMaxFaults = 256;        // faults waiting for the control thread
    static constexpr uint64_t kConnBase = 1ull << 52;   // pseudo-connection ids (exact in JSON numbers)

    // Leaked: adapters can still be destroyed during static destruction.
    static Registry& instance() { static Registry* r = new Registry(); return *r; }

    void set_hooks(Hooks h) {
        auto p = std::make_shared<const Hooks>(std::move(h));
        std::lock_guard lk(mu_);
        hooks_ = std::move(p);
    }
    void set_journal(journal::Journal* j) { journal_.store(j, std::memory_order_release); }
    void set_close_timeout(Ms t) { close_timeout_ = t; }

    // ---- adapter side ------------------------------------------------------
    void bind(ImagePoolOwnerId owner, const char* name) {
        auto c = std::make_shared<Client>();
        c->owner = owner;
        c->name = name ? name : "";
        std::lock_guard lk(mu_);
        if (stopped_) return;
        c->token = ++next_token_;
        c->gen = project_gen_.load();
        by_owner_[owner] = c;
        by_token_[c->token] = std::move(c);
    }

    bool close(ImagePoolOwnerId owner) {
        std::shared_ptr<Client> c;
        std::vector<std::shared_ptr<Client>> wedged;
        {
            std::lock_guard lk(mu_);
            if (auto it = by_owner_.find(owner); it != by_owner_.end()) {
                c = std::move(it->second);
                by_owner_.erase(it);
                by_token_.erase(c->token);
                std::erase_if(queue_, [&](auto& q) { return q.first == c; });
                queued_.store(queue_.size(), std::memory_order_release);
            }
            for (auto& z : wedged_) if (z->owner == owner) wedged.push_back(z);
        }
        const auto until = std::chrono::steady_clock::now() + close_timeout_;
        bool ok = !c || close_(c, until);
        // A rebuild (reinit) gave up on an earlier client of this object: its
        // callback may still be inside it.
        for (auto& z : wedged) {
            std::unique_lock lk(z->mu);
            if (std::this_thread::get_id() == z->tid || tl_sync_() == z.get() ||
                !z->cv.wait_until(lk, until, [&] { return !z->busy(); })) ok = false;
        }
        return ok;
    }

    // The calling instance's token (0 outside a plugin entry point / not bound).
    uint64_t self() {
        const auto owner = ImagePool::current_owner();
        if (!owner) return 0;
        std::lock_guard lk(mu_);
        auto it = by_owner_.find(owner);
        return it == by_owner_.end() ? 0 : it->second->token;
    }

    // ---- xi.control@1 ------------------------------------------------------
    int32_t submit(uint64_t token, const char* cmd, xi_control_done_fn done, void* ctx) {
        std::shared_ptr<Client> c;
        std::shared_ptr<Request> r;
        const int32_t rc = admit_(token, cmd, c, r, done, ctx, /*sync=*/false);
        return rc ? rc : enqueue_(c, r);
    }

    // The same for host code acting for an instance (xi.asset@1 put).
    int32_t submit_as(ImagePoolOwnerId owner, const char* cmd, xi_control_done_fn done, void* ctx) {
        uint64_t token = 0;
        {
            std::lock_guard lk(mu_);
            if (auto it = by_owner_.find(owner); it != by_owner_.end()) token = it->second->token;
        }
        return submit(token, cmd, done, ctx);
    }

    int32_t call(uint64_t token, const char* cmd, xi_control_done_fn on_reply, void* ctx, int32_t timeout_ms) {
        if (ImagePool::current_owner() || tl_host_() || std::this_thread::get_id() == control_tid_.load())
            return XI_CTRL_EDEADLK;
        auto h = hooks();
        if (h->must_not_wait && h->must_not_wait()) return XI_CTRL_EDEADLK;
        std::shared_ptr<Client> c;
        std::shared_ptr<Request> r;
        if (int32_t rc = admit_(token, cmd, c, r, nullptr, nullptr, /*sync=*/true)) return rc;
        if (int32_t rc = enqueue_(c, r)) return rc;
        {
            std::unique_lock lk(c->mu);
            c->cv.wait_for(lk, Ms(timeout_ms > 0 ? timeout_ms : 10000),
                           [&] { return c->closing || r->state == Request::State::Done; });
            const auto state = r->state;
            if (c->closing || state != Request::State::Done) {
                r->dead = true;   // counted down by whoever takes it off the queue / ends it
                if (c->closing) return XI_CTRL_ECANCELLED;
                return state == Request::State::Running ? XI_CTRL_EINPROGRESS : XI_CTRL_ETIMEDOUT;
            }
            if (r->ok == XI_CTRL_ECANCELLED || !on_reply) return r->ok;
            ++c->sync_cb;         // from here on a close() waits for this callback
        }
        struct Scope {            // also when on_reply throws into its caller
            Registry& reg; Client& c; Client* prev;
            ~Scope() {
                tl_sync_() = prev;
                bool closing;
                {
                    std::lock_guard lk(c.mu);
                    --c.sync_cb;
                    closing = c.closing;
                }
                c.cv.notify_all();
                if (closing) reg.unwedge_(c);
            }
        } scope{*this, *c, std::exchange(tl_sync_(), c.get())};
        on_reply(ctx, r->ok, r->rsp.c_str(), (int32_t)r->rsp.size());
        return r->ok;
    }

    // Control thread, between WS messages: run up to `max` queued commands through
    // `exec(instance, pseudo_conn, cmd_json, rsp) -> ok`. True = more are queued.
    template <class Exec>
    bool run_pending(size_t max, Exec&& exec) {
        control_tid_.store(std::this_thread::get_id());
        report_faults_();
        for (size_t i = 0; i < max && queued_.load(std::memory_order_acquire); ++i) {
            std::shared_ptr<Client> c;
            std::shared_ptr<Request> r;
            {
                std::lock_guard lk(mu_);
                if (halted_ || queue_.empty()) break;
                c = std::move(queue_.front().first);
                r = std::move(queue_.front().second);
                queue_.pop_front();
                queued_.store(queue_.size(), std::memory_order_release);
            }
            auto h = hooks();
            if (!current_(*c, *r) || (h->live && !h->live(c->name.c_str(), c->owner))) { answer_(*c, r, XI_CTRL_ECANCELLED, kCancelled); continue; }
            {
                std::lock_guard lk(c->mu);
                if (c->closing) continue;
                if (r->dead) { --c->outstanding; continue; }
                r->state = Request::State::Running;
            }
            std::string rsp;
            const bool ok = exec(c->name, kConnBase + c->token, r->cmd, rsp);
            answer_(*c, r, ok ? 1 : 0, std::move(rsp));
        }
        return queued_.load(std::memory_order_acquire) != 0;
    }

    // A project switch, control thread. begin() before the old project goes: a command
    // submitted before it never runs. end() when the new project is in place (or the
    // switch failed). A command submitted in between runs only if it comes from an
    // instance made in between, i.e. one of the new project; a survivor (a machine
    // provider) still meant the old one. Independent of that, only a live instance is a
    // client (Hooks::live): an object of the old project that a capability call keeps
    // alive never runs a command in the new one. The others get done(XI_CTRL_ECANCELLED) /
    // call() returns it. Odd generation = a switch is running.
    void project_switch_begin() {
        std::deque<std::pair<std::shared_ptr<Client>, std::shared_ptr<Request>>> q;
        {
            std::lock_guard lk(mu_);
            if (!(project_gen_.load() & 1)) project_gen_.fetch_add(1);
            take_queue_(q);
        }
        for (auto& [c, r] : q) answer_(*c, r, XI_CTRL_ECANCELLED, kCancelled);
    }
    void project_switch_end() {
        std::lock_guard lk(mu_);
        if (project_gen_.load() & 1) project_gen_.fetch_add(1);
    }

    // Shutdown teardown begins: no plugin command runs from here on (the rest of a
    // running batch included), what is queued is cancelled, later ones get ESTALE.
    // Events and replies still flow until stop_all().
    void halt() {
        std::deque<std::pair<std::shared_ptr<Client>, std::shared_ptr<Request>>> q;
        {
            std::lock_guard lk(mu_);
            halted_ = true;
            take_queue_(q);
        }
        for (auto& [c, r] : q) answer_(*c, r, XI_CTRL_ECANCELLED, kCancelled);
    }

    // ---- xi.events@1 -------------------------------------------------------
    int32_t subscribe(uint64_t token, const char* from_boot, uint64_t from_seq, const char* kinds_csv,
                      xi_event_fn fn, void* ctx, uint64_t* sub_id) {
        if (!fn || !sub_id) return XI_EVENTS_EINVAL;
        auto s = std::make_shared<Sub>();
        for (std::string_view k = kinds_csv ? kinds_csv : ""; !k.empty();) {
            const auto at = k.find(',');
            auto one = k.substr(0, at);
            while (!one.empty() && one.front() == ' ') one.remove_prefix(1);
            while (!one.empty() && one.back() == ' ') one.remove_suffix(1);
            if (!one.empty()) {
                if (!journal::known_kind(one)) return XI_EVENTS_EINVAL;
                s->kinds.emplace(one);
            }
            k = at == std::string_view::npos ? std::string_view() : k.substr(at + 1);
        }
        auto c = find_(token);
        if (!c) return XI_EVENTS_ESTALE;
        auto* j = journal_.load(std::memory_order_acquire);
        if (!j) return XI_EVENTS_EHOST;
        s->fn = fn;
        s->ctx = ctx;
        // The start is fixed here; the cursor (it may list the disk) is built on the
        // delivery thread. Live = from the current head on.
        s->from_boot = from_boot && *from_boot ? from_boot : j->boot_id();
        const uint64_t head = j->next_seq();
        s->from_seq = (from_boot && *from_boot) || from_seq ? from_seq : head;
        if (s->from_boot == j->boot_id()) {   // an older boot: known once the cursor reaches this one
            const uint64_t first = std::max<uint64_t>(s->from_seq, 1);
            s->best = head > first ? head - first : 0;
        }
        std::lock_guard lk(c->mu);
        if (c->closing) return XI_EVENTS_ESTALE;
        if (c->subs.size() >= kMaxSubs) return XI_EVENTS_EBUSY;
        if (!start_thread_(c)) return XI_EVENTS_EHOST;
        s->id = next_sub_.fetch_add(1) + 1;
        *sub_id = s->id;   // before the first callback can run (it needs c->mu)
        c->subs[s->id] = std::move(s);
        c->cv.notify_all();
        return 0;
    }

    int32_t unsubscribe(uint64_t token, uint64_t id) {
        auto c = find_(token);
        if (!c) return XI_EVENTS_ESTALE;
        std::unique_lock lk(c->mu);
        auto it = c->subs.find(id);
        if (it != c->subs.end()) {
            it->second->stop.store(true);
            c->subs.erase(it);
        } else if (!(c->in_cb && c->cb_sub == id)) {
            return XI_EVENTS_ENOENT;
        }
        if (std::this_thread::get_id() == c->tid) return 0;   // inside a callback of this client
        return c->cv.wait_for(lk, close_timeout_, [&] { return !(c->in_cb && c->cb_sub == id); }) ? 0 : XI_EVENTS_EBUSY;
    }

    // 1 = events still come (or its callback is running right now), 0 = it ended:
    // events_lost, a fault in its callback, unsubscribed, or never existed.
    int32_t active(uint64_t token, uint64_t id) {
        auto c = find_(token);
        if (!c) return XI_EVENTS_ESTALE;
        std::lock_guard lk(c->mu);
        return c->subs.count(id) || (c->in_cb && c->cb_sub == id) ? 1 : 0;
    }

    // ---- shutdown ----------------------------------------------------------
    // End every client: no callback starts after it returns, new requests get
    // ESTALE. Bounded by one shared timeout. False = a delivery thread is still
    // running (wedged callback or stalled disk read): leak the journal.
    bool stop_all(Ms timeout = Ms(2000)) {
        std::vector<std::shared_ptr<Client>> all;
        {
            std::lock_guard lk(mu_);
            stopped_ = halted_ = true;
            for (auto& [t, c] : by_token_) all.push_back(c);
            queue_.clear();
            queued_.store(0);
        }
        set_hooks({});   // `wake` points at the WS server
        for (auto& c : all) signal_(*c, tl_sync_() != c.get() && std::this_thread::get_id() != c->tid);
        const auto until = std::chrono::steady_clock::now() + timeout;
        for (auto& c : all) (void)close_(c, until);
        return live_threads_.load() == 0;
    }

    struct SubInfo { std::string instance; uint64_t id, lag, delivered; };
    struct Stats {
        std::vector<SubInfo> subs;
        uint64_t events_lost = 0, queued = 0, live_threads = 0, wedged = 0, bytes = 0;
    };
    Stats stats() {
        Stats s;
        s.events_lost = lost_.load();
        s.queued = queued_.load();
        s.live_threads = live_threads_.load();
        s.bytes = bytes_.load();
        std::vector<std::shared_ptr<Client>> all;
        {
            std::lock_guard lk(mu_);
            s.wedged = wedged_.size();
            for (auto& [t, c] : by_token_) all.push_back(c);
        }
        for (auto& c : all) {
            std::lock_guard lk(c->mu);
            for (auto& [id, sub] : c->subs) s.subs.push_back({c->name, id, sub->lag.load(), sub->delivered.load()});
        }
        return s;
    }
    static bool is_plugin_conn(uint64_t conn) { return conn > kConnBase; }
    // True on a thread that runs plugin callbacks. Host code reached from one must not
    // take the PluginManager lock: a destroy holds it while it waits for the callback.
    static bool on_delivery_thread() { return tl_host_(); }

private:
    std::shared_ptr<const Hooks> hooks() {
        std::lock_guard lk(mu_);
        return hooks_;
    }
    static constexpr const char* kCancelled =
        "{\"type\":\"rsp\",\"ok\":false,\"error\":\"cancelled: the project was switched, the instance is gone, or the backend is shutting down\"}";
    static Client*& tl_sync_() { static thread_local Client* v = nullptr; return v; }   // in its on_reply
    static bool& tl_host_() { static thread_local bool v = false; return v; }   // a delivery thread

    std::shared_ptr<Client> find_(uint64_t token) {
        std::lock_guard lk(mu_);
        auto it = by_token_.find(token);
        return it == by_token_.end() ? nullptr : it->second;
    }

    // Everything that can refuse a command, the cheap checks before the parse: the
    // caller may be a dispatch worker and the text megabytes.
    int32_t admit_(uint64_t token, const char* cmd, std::shared_ptr<Client>& c, std::shared_ptr<Request>& r,
                   xi_control_done_fn done, void* ctx, bool sync) {
        const uint64_t gen = project_gen_.load();   // first: what the caller saw
        if (!cmd) return XI_CTRL_EINVAL;
        c = find_(token);
        if (!c) return XI_CTRL_ESTALE;
        {
            std::lock_guard lk(c->mu);
            if (c->closing) return XI_CTRL_ESTALE;
            if (c->outstanding >= kMaxOutstanding) return XI_CTRL_EBUSY;
            if (done && !start_thread_(c)) return XI_CTRL_EBUSY;
            ++c->outstanding;
        }
        int32_t rc = 0;
        try {
            const size_t n = strnlen(cmd, kMaxCmd + 1);
            if (n > kMaxCmd) rc = XI_CTRL_EINVAL;
            else if (bytes_.fetch_add(n) + n > kMaxBytes) { bytes_.fetch_sub(n); rc = XI_CTRL_EBUSY; }
            else {
                try { r = std::make_shared<Request>(); } catch (...) { bytes_.fetch_sub(n); throw; }
                r->meter = &bytes_;
                r->charged = n;
                r->gen = gen;
                r->done = done;
                r->ctx = ctx;
                r->sync = sync;
                if (!parse_({cmd, n}, r->cmd)) rc = XI_CTRL_EINVAL;
            }
        } catch (...) { rc = XI_CTRL_EBUSY; }   // no memory
        if (rc) unadmit_(*c);
        return rc;
    }
    static void unadmit_(Client& c) {
        std::lock_guard lk(c.mu);
        --c.outstanding;
    }
    bool current_(const Client& c, const Request& r) const {
        const uint64_t cur = project_gen_.load();
        return r.gen == cur || ((r.gen & 1) && r.gen + 1 == cur && c.gen == r.gen);
    }
    void take_queue_(std::deque<std::pair<std::shared_ptr<Client>, std::shared_ptr<Request>>>& q) {   // under mu_
        q.swap(queue_);
        queued_.store(0, std::memory_order_release);
    }

    // {"name":string,"args":object?} -> normalized command text.
    static bool parse_(std::string_view in, std::string& out) {
        yyjson_doc* doc = yyjson_read(in.data(), in.size(), 0);
        if (!doc) return false;
        yyjson_val* root = yyjson_doc_get_root(doc);
        yyjson_val* name = yyjson_obj_get(root, "name");
        yyjson_val* args = yyjson_obj_get(root, "args");
        bool ok = yyjson_is_str(name) && (!args || yyjson_is_obj(args));
        if (ok) {
            out = "\"name\":";
            xi::json_escape_into(out, std::string(yyjson_get_str(name), yyjson_get_len(name)));
            out += ",\"args\":";
            size_t n = 0;
            char* a = args ? yyjson_val_write(args, 0, &n) : nullptr;
            if (a) { out.append(a, n); free(a); }
            else if (args) ok = false;
            else out += "{}";
        }
        yyjson_doc_free(doc);
        return ok;
    }

    int32_t enqueue_(const std::shared_ptr<Client>& c, const std::shared_ptr<Request>& r) {
        int32_t rc = 0;
        {
            std::lock_guard lk(mu_);
            if (halted_ || !by_token_.count(c->token)) rc = XI_CTRL_ESTALE;
            else try { queue_.emplace_back(c, r); } catch (...) { rc = XI_CTRL_EBUSY; }
            if (!rc) {
                queued_.store(queue_.size(), std::memory_order_release);
                // Under mu_ so stop_all()'s set_hooks({}) cannot return while a wake runs.
                if (hooks_->wake) hooks_->wake();
            }
        }
        if (rc) unadmit_(*c);
        return rc;
    }

    void answer_(Client& c, const std::shared_ptr<Request>& r, int32_t ok, std::string rsp) {
        std::lock_guard lk(c.mu);
        if (c.closing) return;
        if (r->dead) { --c.outstanding; return; }
        r->ok = ok;
        r->rsp = std::move(rsp);
        // From now on it holds the reply instead of the command. Never refused (the
        // command has run): a large reply only makes later submissions wait.
        r->cmd = {};
        const size_t was = std::exchange(r->charged, r->rsp.size());
        if (r->charged > was) bytes_.fetch_add(r->charged - was); else bytes_.fetch_sub(was - r->charged);
        r->state = Request::State::Done;
        if (r->sync || !r->done) --c.outstanding;
        else c.replies.push_back(r);
        c.cv.notify_all();
    }

    static void signal_(Client& c, bool drain = false) {
        std::lock_guard lk(c.mu);
        c.closing = true;
        c.drain = drain;
        if (!drain) for (auto& [id, s] : c.subs) s->stop.store(true);
        c.replies.clear();
        c.cv.notify_all();
    }

    // True = no callback runs or will run. The thread is joined when it ended in
    // time, else detached (it holds the client alive and touches no plugin code
    // unless the result is false). Called from one of the client's own callbacks it
    // cannot wait: false at once. False = the client stays in wedged_ until that
    // callback has returned, so a later close() of the same object waits for it.
    // Events journaled before the close are still delivered, for at most kDrain; what is
    // left then is announced by a last events_lost notice.
    bool close_(const std::shared_ptr<Client>& c, std::chrono::steady_clock::time_point until) {
        const bool own = std::this_thread::get_id() == c->tid || tl_sync_() == c.get();   // cannot wait for itself
        signal_(*c, !own);
        std::thread th;
        bool ended, clean;
        {
            std::unique_lock lk(c->mu);
            th.swap(c->th);
            if (std::this_thread::get_id() != c->tid && tl_sync_() != c.get())
                c->cv.wait_until(lk, until, [&] { return (c->exited || c->tid == std::thread::id{}) && !c->sync_cb; });
            ended = c->exited;
            clean = !c->busy();
            c->drain = false;   // from here on no callback starts
            for (auto& [id, s] : c->subs) s->stop.store(true);
        }
        if (th.joinable()) { if (ended) th.join(); else th.detach(); }
        if (!clean) {
            std::lock_guard lk(mu_);
            std::lock_guard lc(c->mu);
            clean = !c->busy();   // returned just now: unwedge_() may have looked already
            if (!clean) wedged_.push_back(c);
        }
        if (!clean)
            std::fprintf(stderr, "[xinsp2] ERROR: a host callback of instance '%s' did not return in time\n",
                         c->name.c_str());
        return clean;
    }
    // A closed client's callback returned: forget it (and free what it holds).
    void unwedge_(Client& c) {
        std::shared_ptr<Client> gone;   // freed after the locks
        std::lock_guard lk(mu_);
        std::lock_guard lc(c.mu);
        if (c.busy()) return;
        for (auto it = wedged_.begin(); it != wedged_.end(); ++it)
            if (it->get() == &c) { gone = std::move(*it); wedged_.erase(it); break; }
    }

    void report_faults_() {
        if (!n_faults_.load(std::memory_order_acquire)) return;
        std::vector<Fault> f;
        std::shared_ptr<const Hooks> h;
        {
            std::lock_guard lk(mu_);
            f.swap(faults_);
            n_faults_.store(0);
            h = hooks_;
            std::erase_if(f, [&](auto& x) { return !by_token_.count(x.token); });   // that object is gone
        }
        if (h->on_fault) for (auto& x : f) h->on_fault(x.name.c_str(), x.why.c_str());
    }

    bool start_thread_(const std::shared_ptr<Client>& c) {   // under c->mu
        if (c->tid != std::thread::id{}) return true;
        try {
            live_threads_.fetch_add(1);
            c->th = std::thread([this, c] {
                run_(*c);
                {
                    std::lock_guard lk(c->mu);
                    c->exited = true;
                }
                c->cv.notify_all();
                live_threads_.fetch_sub(1);
            });
            c->tid = c->th.get_id();
            return true;
        } catch (...) {
            live_threads_.fetch_sub(1);
            return false;
        }
    }

    // Run one callback. A fault ends the subscription it belongs to, whatever the kind
    // of event; `last` ends it beforehand (its slot is free while the callback runs).
    void enter_(Client& c, uint64_t sub, bool last, const std::function<void()>& fn) {
        {
            std::lock_guard lk(c.mu);
            if (c.closing && !(sub && c.drain)) return;
            if (sub && !c.subs.count(sub)) return;   // unsubscribed meanwhile
            if (last) end_(c, sub);
            c.in_cb = true;
            c.cb_sub = sub;
        }
        auto h = hooks();
        bool ok = true;
        std::string why;
        {
            // Attribution only (images, sealed packs); no per-instance gate is held.
            ImagePool::OwnerGuard g(c.owner);
            if (h->guard) ok = h->guard(c.name.c_str(), fn, why);
            else try { fn(); } catch (const std::exception& e) { ok = false; why = e.what(); } catch (...) { ok = false; why = "non-std exception"; }
        }
        bool closing;
        {
            std::lock_guard lk(c.mu);
            if (!ok && sub) end_(c, sub);
            c.in_cb = false;   // out of plugin code: a waiting close() may proceed
            c.cb_sub = 0;
            closing = c.closing;
        }
        c.cv.notify_all();
        if (closing) unwedge_(c);
        else if (!ok) {
            std::lock_guard lk(mu_);
            if (faults_.size() < kMaxFaults) faults_.push_back({c.token, c.name, std::move(why)});
            n_faults_.store(faults_.size(), std::memory_order_release);
            if (hooks_->wake) hooks_->wake();
        }
    }

    void run_(Client& c) {
        tl_host_() = true;
        if (auto h = hooks(); h->thread_init) h->thread_init();
        std::vector<std::shared_ptr<Sub>> subs;
        bool idle = false;
        int burst = 0;
        for (;;) {
            std::shared_ptr<Request> r;
            subs.clear();
            {
                std::unique_lock lk(c.mu);
                auto work = [&] { return c.closing || !c.replies.empty(); };
                if (c.subs.empty()) c.cv.wait(lk, [&] { return work() || !c.subs.empty(); });
                else if (idle) c.cv.precise_wait_for(lk, Ms(5), work);   // polls the ring, like the WS delivery
                if (c.closing) {
                    for (auto& [id, s] : c.subs) if (c.drain) subs.push_back(s);
                    lk.unlock();
                    for (auto& s : subs) drain_(c, *s);
                    return;
                }
                if (!c.replies.empty() && (burst < kReplyBurst || c.subs.empty())) {
                    ++burst;
                    r = std::move(c.replies.front());
                    c.replies.pop_front();
                    --c.outstanding;
                } else {
                    burst = 0;
                    for (auto& [id, s] : c.subs) subs.push_back(s);
                }
            }
            if (r) {
                enter_(c, 0, false, [&] { r->done(r->ctx, r->ok, r->rsp.c_str(), (int32_t)r->rsp.size()); });
                idle = false;
                continue;
            }
            idle = true;
            for (auto& s : subs) if (pump_(c, *s)) idle = false;
        }
    }

    // The client closes: deliver what was journaled before, within the bound. A
    // subscription still replaying an older boot just ends (it can resume from its seq).
    void drain_(Client& c, Sub& s) {
        auto* j = journal_.load(std::memory_order_acquire);
        if (!j) return;
        if (!s.cursor && s.from_boot == j->boot_id())
            s.cursor = std::make_unique<journal::Cursor>(*j, s.from_boot, s.from_seq, s.kinds);
        if (!s.cursor || s.cursor->lag() == UINT64_MAX) return;
        const uint64_t head = j->next_seq();
        const auto until = std::chrono::steady_clock::now() + kDrain;
        while (!s.stop.load() && s.cursor->next() < head) {
            if (std::chrono::steady_clock::now() >= until) {
                lost_.fetch_add(1);
                const uint64_t from = s.cursor->next();
                notice_(c, s, true, "events_lost", "{\"resume_from\":" + std::to_string(from) + ",\"lag\":" +
                                             std::to_string(head - from) + ",\"closing\":true}", *j);
                return;
            }
            if (!pump_(c, s)) precise_sleep(Ms(1));   // a producer is still writing one
        }
    }

    static void end_(Client& c, uint64_t sub) {   // under c.mu
        if (auto it = c.subs.find(sub); it != c.subs.end()) {
            it->second->stop.store(true);
            c.subs.erase(it);
        }
    }
    // Deliver at most one event of `s`. False = nothing to do now.
    bool pump_(Client& c, Sub& s) {
        auto* j = journal_.load(std::memory_order_acquire);
        if (!j || s.stop.load()) return false;
        if (!s.cursor) s.cursor = std::make_unique<journal::Cursor>(*j, s.from_boot, s.from_seq, s.kinds);
        if (s.cursor->resumed_gap() && !s.gap_told) {
            s.gap_told = true;
            notice_(c, s, false, "events_gap", "{\"from_boot_id\":" + xi::json_escape(s.from_boot) + "}", *j);
            return true;
        }
        const uint64_t lag = s.cursor->lag();
        s.lag.store(lag, std::memory_order_relaxed);
        if (lag != UINT64_MAX) s.best = std::min(s.best, lag);
        if (lag != UINT64_MAX && lag - s.best > j->config().sub_max_events) {
            lost_.fetch_add(1);
            const uint64_t from = s.cursor->next();
            std::fprintf(stderr, "[xinsp2] event subscription %llu of '%s' is %llu events behind: ended, resume from %llu\n",
                         (unsigned long long)s.id, c.name.c_str(), (unsigned long long)lag, (unsigned long long)from);
            notice_(c, s, true, "events_lost", "{\"resume_from\":" + std::to_string(from) +
                                         ",\"lag\":" + std::to_string(lag) + "}", *j);
            return true;
        }
        std::string line;
        uint64_t seq = 0;
        journal::PackHold pack;
        if (!s.cursor->next_event(line, seq, pack, &s.stop)) return s.cursor->more();
        s.delivered.fetch_add(1, std::memory_order_relaxed);
        enter_(c, s.id, false, [&] { s.fn(s.ctx, line.c_str(), (int32_t)line.size(), pack.get()); });
        return true;
    }
    void notice_(Client& c, Sub& s, bool last, const char* kind, const std::string& data, journal::Journal& j) {
        const std::string e = "{\"boot_id\":\"" + j.boot_id() + "\",\"kind\":\"" + kind + "\",\"data\":" + data + "}";
        enter_(c, s.id, last, [&] { s.fn(s.ctx, e.c_str(), (int32_t)e.size(), XI_PACK_NULL); });
    }

    std::mutex mu_;
    std::shared_ptr<const Hooks> hooks_ = std::make_shared<const Hooks>();
    std::map<ImagePoolOwnerId, std::shared_ptr<Client>> by_owner_;
    std::map<uint64_t, std::shared_ptr<Client>> by_token_;
    std::vector<std::shared_ptr<Client>> wedged_;
    std::deque<std::pair<std::shared_ptr<Client>, std::shared_ptr<Request>>> queue_;
    std::atomic<size_t> queued_{0};
    uint64_t next_token_ = 0;
    bool stopped_ = false, halted_ = false;
    std::atomic<uint64_t> project_gen_{0};
    std::atomic<size_t> bytes_{0};
    struct Fault { uint64_t token; std::string name, why; };
    std::vector<Fault> faults_;
    std::atomic<size_t> n_faults_{0};
    std::atomic<uint64_t> next_sub_{0}, lost_{0};
    std::atomic<int> live_threads_{0};
    std::atomic<std::thread::id> control_tid_{};
    std::atomic<journal::Journal*> journal_{nullptr};
    Ms close_timeout_{2000};
};

// The interfaces + adapter slots, over Registry::instance().
inline void install() {
    auto self = []() -> uint64_t { return Registry::instance().self(); };
    static const xi_control_v1 control = {
        self,
        [](uint64_t t, const char* c, xi_control_done_fn d, void* x) -> int32_t {
            return Registry::instance().submit(t, c, d, x);
        },
        [](uint64_t t, const char* c, xi_control_done_fn d, void* x, int32_t ms) -> int32_t {
            return Registry::instance().call(t, c, d, x, ms);   // only on_reply can throw: to its caller
        }};
    static const xi_events_v1 events = {
        self,
        [](uint64_t t, const char* b, uint64_t s, const char* k, xi_event_fn f, void* x, uint64_t* id) -> int32_t {
            try { return Registry::instance().subscribe(t, b, s, k, f, x, id); } catch (...) { return XI_EVENTS_EHOST; }
        },
        [](uint64_t t, uint64_t id) -> int32_t { return Registry::instance().unsubscribe(t, id); },
        [](uint64_t t, uint64_t id) -> int32_t { return Registry::instance().active(t, id); }};
    ImagePool::publish_client_plane(
        &control, &events,
        [](ImagePoolOwnerId o, const char* n) { Registry::instance().bind(o, n); },
        [](ImagePoolOwnerId o) { return Registry::instance().close(o); });
}

} // namespace xi::clients
