//
// control_probe — verification plugin for xi.control@1 and xi.events@1
// (production-ready-core §5). Driven by exchange commands from the ws tests:
//
//   {"command":"submit","name":"..","args":{..}}   queue a backend command; {rc}
//   {"command":"call","name":..,"args":..,"thread":true,"timeout_ms":N}
//        blocking form: on a plugin thread (the result shows up in get_status.calls),
//        or right here with "thread":false (must come back as XI_CTRL_EDEADLK)
//   {"command":"in_process","name":..,"args":..}   the next process() submits it and
//        also tries call() (get_status.process_call_rc)
//   {"command":"subscribe","kinds":"..","from_seq":N,"from_boot":"..","delay_ms":N,
//    "keep":N,"crash":bool}   delay / crash act inside the event callback; keep = how
//        many attached packs to retain
//   {"command":"set_delay","delay_ms":N}   {"command":"unsubscribe"}
//   {"command":"read_packs"}   i64 "n" of every retained pack   {"command":"release_packs"}
//   {"command":"storm","on":true}   plugin threads submit and call() non-stop
//   {"command":"submit_many","cmds":[{"name":..,"args":..},..]}   queue them back to back
//   {"command":"crash"}   access violation in exchange (drives on_fault=reinit)
//   {"command":"get_status"}
// A def {"subscribe":"kinds","submit":{..},"storm":true} does the same from set_def, the
// only entry point a machine provider gets before a project is open (--lib-config).
//
#include <xi/xi_abi.hpp>
#include <xi/xi_control.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <chrono>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

class ControlProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~ControlProbe() override {
        // The host has already cut this instance off: no callback runs any more and a
        // blocked call() has returned. Join our threads, drop our pack refs.
        storm_on_ = false;
        for (auto& t : threads_) t.join();
        release_packs_();
    }

    bool set_def(const std::string& def) override {
        ctl_.bind(host());
        { std::lock_guard<std::mutex> g(mu_); def_ = def; }
        auto j = xi::Json::parse(def);
        if (j["subscribe"].is_string() && !sub_.active())
            sub_.subscribe(host(), j["subscribe"].as_string(), [this](const xi::HostEvent& e) { on_event_(e); });
        if (j["submit"].is_object()) submit_(command_(j["submit"]));
        if (j["storm"].as_bool(false) && !storm_on_) storm_();
        return true;
    }
    std::string get_def() const override { std::lock_guard<std::mutex> g(mu_); return def_; }

    void process(xi::PackIn&, xi::PackOut& out) override {
        std::string cmd;
        { std::lock_guard<std::mutex> g(mu_); cmd.swap(process_cmd_); }
        if (!cmd.empty()) {
            process_call_rc_ = ctl_.call(cmd).rc;   // refused: the command could wait for us
            submit_(cmd);
        }
        out.i64("ok", 1);
    }

    std::string exchange(const std::string& text) override {
        ctl_.bind(host());
        auto j = xi::Json::parse(text);
        const std::string command = j["command"].as_string();
        const auto cmd = [&] { return command_(j); };
        const auto rc = [](int v) { return xi::Json::object().set("rc", v).dump(); };
        if (command == "submit") return rc(submit_(cmd()));
        if (command == "submit_many") {
            for (int i = 0; i < j["cmds"].size(); ++i) submit_(command_(j["cmds"][i]));
            return rc(0);
        }
        if (command == "call") {
            const int ms = j["timeout_ms"].as_int(10000);
            if (!j["thread"].as_bool(true)) return rc(ctl_.call(cmd(), ms).rc);
            threads_.emplace_back([this, c = cmd(), ms] {
                auto r = ctl_.call(c, ms);
                std::lock_guard<std::mutex> g(mu_);
                calls_.push_back(std::move(r));
            });
            return rc(0);
        }
        if (command == "in_process") {
            std::lock_guard<std::mutex> g(mu_);
            process_cmd_ = cmd();
            return rc(0);
        }
        if (command == "subscribe") {
            delay_ms_ = j["delay_ms"].as_int(0);
            crash_ = j["crash"].as_bool(false);
            keep_ = j["keep"].as_int(0);
            return rc(sub_.subscribe(host(), j["kinds"].as_string(), [this](const xi::HostEvent& e) { on_event_(e); },
                                     (uint64_t)j["from_seq"].as_double(0), j["from_boot"].as_string()));
        }
        if (command == "set_delay") { delay_ms_ = j["delay_ms"].as_int(0); return rc(0); }
        if (command == "unsubscribe") return rc(sub_.unsubscribe());
        if (command == "release_packs") { release_packs_(); return rc(0); }
        if (command == "read_packs") {
            auto a = xi::Json::array();
            std::lock_guard<std::mutex> g(mu_);
            for (auto p : packs_) {
                int64_t n = -1;
                (void)pack_iface()->get_i64(p, "n", &n);
                a.push(n);
            }
            return xi::Json::object().set("n", a).dump();
        }
        if (command == "storm") {
            if (j["on"].as_bool(true)) storm_(); else storm_on_ = false;
            return rc(0);
        }
        if (command == "crash") { volatile int* p = nullptr; *p = 1; }
        if (command == "get_status") {
            std::lock_guard<std::mutex> g(mu_);
            auto replies = xi::Json::array(), calls = xi::Json::array(), seqs = xi::Json::array();
            const auto add = [](xi::Json& a, const xi::ControlReply& r) {
                a.push(xi::Json::object().set("rc", r.rc).set("rsp", xi::Json::parse(r.rsp)));
            };
            for (auto& r : replies_) add(replies, r);
            for (auto& r : calls_) add(calls, r);
            for (auto s : seqs_) seqs.push((long long)s);
            return xi::Json::object().set("bound", ctl_.bound()).set("replies", replies).set("calls", calls)
                .set("process_call_rc", process_call_rc_.load()).set("seqs", seqs).set("lost", lost_).set("gaps", gaps_)
                .set("packs", (int)packs_.size()).set("expired", expired_).set("overlap", overlap_.load())
                .set("storm_done", storm_done_.load()).set("last_event", xi::Json::parse(last_event_)).dump();
        }
        return exchange_unknown_command(command);
    }

private:
    static std::string command_(const xi::Json& c) {
        return xi::ControlClient::command(c["name"].as_string(), c["args"].is_object() ? c["args"].dump() : "{}");
    }
    void storm_() {
        storm_on_ = true;
        threads_.emplace_back([this] {
            while (storm_on_ && ctl_.submit(xi::ControlClient::command("ping"),
                                            [this](const xi::ControlReply&) { ++storm_done_; }) != XI_CTRL_ESTALE)
                std::this_thread::yield();
        });
        threads_.emplace_back([this] {
            while (storm_on_) {
                const int r = ctl_.call(xi::ControlClient::command("ping")).rc;
                if (r == XI_CTRL_ESTALE || r == XI_CTRL_ECANCELLED) break;
            }
        });
    }
    int submit_(const std::string& cmd) {
        return ctl_.submit(cmd, [this](const xi::ControlReply& r) {
            std::lock_guard<std::mutex> g(mu_);
            replies_.push_back(r);
        });
    }
    void on_event_(const xi::HostEvent& e) {
        if (in_cb_.exchange(true)) overlap_ = true;
        if (crash_) { volatile int* p = nullptr; *p = 1; }   // the host's fault boundary
        if (int ms = delay_ms_) std::this_thread::sleep_for(std::chrono::milliseconds(ms));
        auto j = xi::Json::parse(std::string(e.json));
        {
            std::lock_guard<std::mutex> g(mu_);
            last_event_ = e.json;
            if (j["seq"].is_number()) seqs_.push_back((uint64_t)j["seq"].as_double());
            else if (j["kind"].as_string() == "events_lost") ++lost_;
            else ++gaps_;
            if (j["pack"]["expired"].as_bool(false)) ++expired_;
            if (e.pack != XI_PACK_NULL && (int)packs_.size() < keep_) {
                pack_iface()->retain(e.pack);   // keeps it past the journal's window
                packs_.push_back(e.pack);
            }
        }
        in_cb_ = false;
    }
    void release_packs_() {
        std::lock_guard<std::mutex> g(mu_);
        for (auto p : packs_) pack_iface()->release(p);
        packs_.clear();
    }

    xi::ControlClient     ctl_;
    xi::EventSubscription sub_;
    mutable std::mutex    mu_;
    std::string           def_ = "{}", process_cmd_, last_event_ = "{}";
    std::vector<xi::ControlReply> replies_, calls_;
    std::vector<uint64_t> seqs_;
    std::vector<xi_pack_handle> packs_;
    int                   lost_ = 0, gaps_ = 0, expired_ = 0;
    std::atomic<int>      process_call_rc_{0}, delay_ms_{0}, keep_{0}, storm_done_{0};
    std::atomic<bool>     crash_{false}, storm_on_{false}, in_cb_{false}, overlap_{false};
    std::vector<std::thread> threads_;
};

XI_PLUGIN_IMPL(ControlProbe)
XI_PLUGIN_PACK_DOOR(ControlProbe)
