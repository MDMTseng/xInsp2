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
// Callbacks run on a host thread, one at a time per instance, concurrently with
// process(): guard shared members. They must not wait for the plugin's process(), and
// process() must not wait for them.

#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <functional>
#include <map>
#include <memory>
#include <mutex>
#include <string>
#include <string_view>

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

    // Queue a command; any thread, also inside process(). `done` runs later on a host
    // thread, or never if this instance is destroyed first. Returns 0 or XI_CTRL_E*.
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

// One subscription. When it falls behind (events_lost) it resubscribes from
// resume_from by itself, so the consumer misses nothing; the callback still sees the
// notice.
class EventSubscription {
public:
    using Fn = std::function<void(const HostEvent&)>;
    EventSubscription() = default;
    EventSubscription(const EventSubscription&) = delete;
    EventSubscription& operator=(const EventSubscription&) = delete;

    // Call inside a plugin entry point. from_seq 0 + no boot = live only; see
    // xi_events_v1::subscribe. Returns 0 or XI_EVENTS_E*. One subscription per object.
    int32_t subscribe(const xi_host_api* host, std::string kinds_csv, Fn fn,
                      uint64_t from_seq = 0, const std::string& from_boot = {}) {
        if (active()) return XI_EVENTS_EINVAL;
        if (host && host->get_interface)
            iface_ = static_cast<const xi_events_v1*>(host->get_interface("xi.events", 1));
        if (!iface_) return XI_EVENTS_EHOST;
        token_ = iface_->self();
        kinds_ = std::move(kinds_csv);
        fn_ = std::move(fn);
        std::lock_guard<std::mutex> g(mu_);
        return open_(from_boot.c_str(), from_seq);
    }
    // No callback starts after it returns; XI_EVENTS_EBUSY = one is still running.
    int32_t unsubscribe() {
        uint64_t id;
        { std::lock_guard<std::mutex> g(mu_); id = id_; id_ = 0; }
        return id ? iface_->unsubscribe(token_, id) : 0;
    }
    bool active() const { std::lock_guard<std::mutex> g(mu_); return id_ != 0; }

private:
    int32_t open_(const char* boot, uint64_t from) {   // under mu_
        id_ = 0;
        uint64_t id = 0;
        const int32_t rc = iface_->subscribe(token_, boot, from, kinds_.c_str(), &event_, this, &id);
        if (rc == 0) id_ = id;
        return rc;
    }
    static void event_(void* ctx, const char* json, int32_t len, xi_pack_handle pack) {
        auto* self = static_cast<EventSubscription*>(ctx);
        const std::string_view e(json, (size_t)len);
        // Notices have no "seq": records start with {"seq":
        if (e.rfind("{\"seq\":", 0) != 0) {
            auto j = Json::parse(std::string(e));
            if (j["kind"].as_string() == "events_lost") {
                std::lock_guard<std::mutex> g(self->mu_);
                if (self->id_) self->open_("", (uint64_t)j["data"]["resume_from"].as_double());   // not if unsubscribed meanwhile
            }
        }
        self->fn_(HostEvent{e, pack});
    }
    const xi_events_v1* iface_ = nullptr;
    uint64_t token_ = 0;
    std::string kinds_;
    Fn fn_;
    mutable std::mutex mu_;
    uint64_t id_ = 0;
};

} // namespace xi
