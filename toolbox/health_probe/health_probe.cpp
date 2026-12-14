//
// health_probe — verification plugin for xi.health@1 (production-ready-core
// §1.1, P2a). Platform-repo plugins exist to verify platform mechanisms; this
// one lets the ws tests drive a plugin's service self-report:
//
//   exchange {"command":"report","service":0..3,"reason":"link_down","detail":"..",
//             "thread":true}      report via xi.health@1 (from a worker thread
//                                  when "thread" is true: the token is usable
//                                  from any thread after self())
//   exchange {"command":"set_custom","token":"homing"}
//   exchange {"command":"crash"}   access violation inside exchange (the host's
//                                  fault boundary catches it: a core plugin_fault)
//   exchange {"command":"fail_packs","on":true}   process() answers xi.fault/1
//                                  packs (drives the opt-in fault_streak)
//   exchange {"command":"get_status"}   {bound, last_rc, proc}
//
// The token is bound in set_def/exchange (any entry point works). A report
// returns the host's rc: 0 applied/coalesced, -1 stale/unbound, -2 bad arg.
//
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <cstring>
#include <string>
#include <thread>

class HealthProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    bool set_def(const std::string&) override { hs_.bind(host()); return true; }
    std::string get_def() const override { return "{}"; }

    void process(xi::PackIn&, xi::PackOut& out) override {
        proc_.fetch_add(1, std::memory_order_relaxed);
        if (fail_.load(std::memory_order_relaxed)) { out.fault("probe_fail", "input", "health_probe fail_packs"); return; }
        out.i64("ok", 1);
    }

    std::string exchange(const std::string& cmd) override {
        hs_.bind(host());
        auto j = xi::Json::parse(cmd);
        const std::string command = j["command"].as_string();
        if (command == "report") {
            const int svc = j["service"].as_int(0);
            const std::string reason = j["reason"].as_string();
            const std::string detail = j["detail"].as_string();
            int rc = -1;
            if (j["thread"].as_bool(false)) {
                std::thread t([&] { rc = hs_.report(svc, reason.c_str(), detail.c_str()); });
                t.join();
            } else {
                rc = hs_.report(svc, reason.c_str(), detail.c_str());
            }
            last_rc_ = rc;
            return xi::Json::object().set("rc", rc).dump();
        }
        if (command == "set_custom") {
            last_rc_ = hs_.set_custom(j["token"].as_string().c_str());
            return xi::Json::object().set("rc", last_rc_.load()).dump();
        }
        if (command == "crash") {
            volatile int* p = nullptr;
            *p = 1;   // deliberate: exercises the host's SEH fault boundary
        }
        if (command == "fail_packs") {
            fail_.store(j["on"].as_bool(true));
            return "{\"ok\":true}";
        }
        if (command == "get_status")
            return xi::Json::object().set("bound", hs_.bound()).set("last_rc", last_rc_.load())
                .set("proc", (long long)proc_.load()).dump();
        return exchange_unknown_command(command);
    }

private:
    xi::HealthSelf    hs_;
    std::atomic<int>  last_rc_{0};
    std::atomic<bool> fail_{false};
    std::atomic<long long> proc_{0};
};

XI_PLUGIN_IMPL(HealthProbe)
XI_PLUGIN_PACK_DOOR(HealthProbe)
