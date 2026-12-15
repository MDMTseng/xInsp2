#pragma once
// xi_control.hpp — plugin-side helpers over xi.control@1 (issue backend commands) and
// xi.events@1 (subscribe to the host event journal). The contract is in xi_abi.h;
// docs/guides/write-a-plugin.md has the walkthrough.
//
//   class Gateway : public xi::Plugin {
//       xi::ControlClient     ctl_;      // members: they must live as long as the
//       xi::EventSubscription results_;  // plugin object
//       bool set_def(const std::string&) override {
//           ctl_.bind(host());           // inside any entry point, not the constructor
//           if (!results_.active())
//               results_.subscribe(host(), "run_result", [this](const xi::HostEvent& e) { ... });
//           return true;
//       }
//   };
//
// Callbacks (submit's done, events) run on the instance's delivery thread, a host
// thread: one at a time per instance, concurrently with process(): guard shared members.
// They must not wait for the plugin's process(), and process() must not wait for them.

#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <functional>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <string_view>
#include <stdexcept>
#include <vector>

namespace xi {

struct ControlReply {
    int32_t     rc = XI_CTRL_ESTALE;   // 1 ok, 0 the command failed, < 0 XI_CTRL_E*
    std::string rsp;                   // {"type":"rsp","ok":..,"data":..,"error":..}; "" when rc < 0
    bool ok() const { return rc == 1; }
};

class ControlClient {
public:
    using Done = std::function<void(const ControlReply&)>;
    ControlClient() = default;
    ControlClient(const ControlClient&) = delete;
    ControlClient& operator=(const ControlClient&) = delete;

    // Call inside a plugin entry point. False: an older host, or called from the
    // constructor. Cheap; call it again in every set_def/exchange.
    bool bind(const xi_host_api* host) {
        if (!iface_.load() && host && host->get_interface)
            iface_.store(static_cast<const xi_control_v1*>(host->get_interface("xi.control", 1)));
        if (auto* i = iface_.load())
            if (uint64_t t = i->self()) token_.store(t);
        return bound();
    }
    bool bound() const { return iface_.load() && token_.load() != 0; }

    // {"name":name,"args":args}. `args_json` must be a JSON object ("" = {}).
    static std::string command(std::string_view name, std::string_view args_json = {}) {
        std::string c = "{\"name\":" + json_escape(name) + ",\"args\":";
        c += args_json.empty() ? std::string_view("{}") : args_json;
        return c + "}";
    }

    // Queue a command; any thread, also inside process(). `done` runs on the instance's
    // delivery thread (possibly before submit returned), or never if this instance is
    // destroyed first. Returns 0 or XI_CTRL_E*; `done` is dropped unless it is 0.
    int32_t submit(const std::string& cmd, Done done = {}) {
        if (!bound()) return XI_CTRL_ESTALE;
        if (!done) return iface_.load()->submit(token_.load(), cmd.c_str(), nullptr, nullptr);
        auto node = std::make_unique<Node>(Node{this, std::move(done)});
        Node* key = node.get();
        { std::lock_guard<std::mutex> g(mu_); pending_[key] = std::move(node); }
        const int32_t rc = iface_.load()->submit(token_.load(), cmd.c_str(), &done_, key);
        if (rc != 0) { std::lock_guard<std::mutex> g(mu_); pending_.erase(key); }
        return rc;
    }

    // Blocking; only on a thread this plugin started itself (rc = XI_CTRL_EDEADLK
    // anywhere else). Never hold a lock process() needs: the command may drain it.
    ControlReply call(const std::string& cmd, int32_t timeout_ms = 10000) {
        ControlReply r;
        if (!bound()) return r;
        r.rc = iface_.load()->call(token_.load(), cmd.c_str(),
            [](void* ctx, int32_t, const char* s, int32_t n) { static_cast<ControlReply*>(ctx)->rsp.assign(s, (size_t)n); },
            &r, timeout_ms);
        return r;
    }

private:
    struct Node { ControlClient* self; Done done; };
    static void done_(void* ctx, int32_t ok, const char* rsp, int32_t len) {
        auto* key = static_cast<Node*>(ctx);
        std::unique_ptr<Node> n;
        {
            std::lock_guard<std::mutex> g(key->self->mu_);
            auto it = key->self->pending_.find(key);
            if (it == key->self->pending_.end()) return;
            n = std::move(it->second);
            key->self->pending_.erase(it);
        }
        n->done(ControlReply{ok, std::string(rsp, (size_t)len)});
    }
    std::atomic<const xi_control_v1*> iface_{nullptr};
    std::atomic<uint64_t> token_{0};
    std::mutex mu_;
    std::map<Node*, std::unique_ptr<Node>> pending_;   // freed with the plugin when never answered
};

struct HostEvent {
    std::string_view json;                // the xi.event/1 envelope (NUL-terminated)
    xi_pack_handle   pack = XI_PACK_NULL; // borrowed for the callback; retain it to keep it
};

// One subscription. When it falls behind (events_lost) it subscribes again from
// resume_from by itself, after your callback has seen the notice, so the consumer
// misses nothing. A fault in your callback ends it: active() is false from then on and
// the usual `if (!active()) subscribe(...)` starts it again.
// All members may be called from any thread, also from inside the callback.
class EventSubscription {
public:
    using Fn = std::function<void(const HostEvent&)>;
    EventSubscription() = default;
    EventSubscription(const EventSubscription&) = delete;
    EventSubscription& operator=(const EventSubscription&) = delete;

    // Call inside a plugin entry point. from_seq 0 + no boot = live only; see
    // xi_events_v1::subscribe. Returns 0 or XI_EVENTS_E* (EINVAL: already active).
    int32_t subscribe(const xi_host_api* host, std::string kinds_csv, Fn fn,
                      uint64_t from_seq = 0, const std::string& from_boot = {}) {
        auto n = std::make_shared<State>();
        if (host && host->get_interface)
            n->iface = static_cast<const xi_events_v1*>(host->get_interface("xi.events", 1));
        if (!n->iface) return XI_EVENTS_EHOST;
        n->token = n->iface->self();
        n->kinds = std::move(kinds_csv);
        n->fn = std::move(fn);
        std::lock_guard<std::mutex> g(mu_);
        if (st_ && st_->active()) return XI_EVENTS_EINVAL;
        // A callback of the old one must not resume it, and while the host may still
        // enter one it is kept: the host holds a raw pointer. (Another thread may be
        // in unsubscribe() with it; its reference ends with that call.)
        std::erase_if(old_, [](auto& o) { return o->over(); });
        if (st_ && !st_->over()) old_.push_back(st_);
        st_ = n;
        std::lock_guard<std::mutex> s(n->mu);
        return n->open(from_boot.c_str(), from_seq);
    }
    // No callback of this subscription runs or starts after it returned 0 (called from
    // inside a callback: none starts). XI_EVENTS_EBUSY = one is still running.
    int32_t unsubscribe() {
        auto s = state_();
        if (!s) return 0;
        uint64_t last;
        { std::lock_guard<std::mutex> g(s->mu); s->id = 0; last = s->last; }
        if (!last) return 0;
        const int32_t rc = s->iface->unsubscribe(s->token, last);
        return rc == XI_EVENTS_ENOENT ? 0 : rc;   // ended before, and its callback is over
    }
    bool active() const { auto s = state_(); return s && s->active(); }

private:
    // One per subscribe(). The host holds a raw pointer to it, so a callback keeps it
    // alive itself, and one that may still get a callback is never freed.
    struct State : std::enable_shared_from_this<State> {
        const xi_events_v1* iface = nullptr;
        uint64_t            token = 0;
        std::string         kinds;
        Fn                  fn;
        std::mutex          mu;
        uint64_t            id = 0, last = 0;   // id 0 = not wanted any more; last = newest id

        int32_t open(const char* boot, uint64_t from) {   // under mu
            uint64_t n = 0;
            const int32_t rc = iface->subscribe(token, boot, from, kinds.c_str(), &event, this, &n);
            id = rc == 0 ? n : 0;
            if (id) last = id;
            return rc;
        }
        // End it. True = the host runs no callback of it and will start none.
        bool over() {
            std::lock_guard<std::mutex> g(mu);
            id = 0;
            return !last || iface->active(token, last) == 0;
        }
        bool active() {
            std::lock_guard<std::mutex> g(mu);
            return id && iface->active(token, id) == 1;
        }
        // The id changes only here, after fn returned. So while fn runs, `last` is the
        // subscription the host is calling, and unsubscribe() waits for the right one.
        static void event(void* ctx, const char* json, int32_t len, xi_pack_handle pack) {
            auto self = static_cast<State*>(ctx)->shared_from_this();
            const std::string_view e(json, (size_t)len);
            self->fn(HostEvent{e, pack});
            if (e.rfind("{\"seq\":", 0) == 0) return;   // a record; notices have no seq
            auto j = Json::parse(std::string(e));
            if (j["kind"].as_string() != "events_lost") return;
            int32_t rc = 0;
            {
                std::lock_guard<std::mutex> g(self->mu);
                if (self->id) rc = self->open("", (uint64_t)j["data"]["resume_from"].as_double());
            }
            // Not silent: the host reports it as a fault of this instance.
            if (rc && rc != XI_EVENTS_ESTALE)
                throw std::runtime_error("events_lost: cannot subscribe again (" + std::to_string(rc) + ")");
        }
    };
    std::shared_ptr<State> state_() const { std::lock_guard<std::mutex> g(mu_); return st_; }

    mutable std::mutex mu_;
    std::shared_ptr<State> st_;
    std::vector<std::shared_ptr<State>> old_;   // stuck ones
};

} // namespace xi
