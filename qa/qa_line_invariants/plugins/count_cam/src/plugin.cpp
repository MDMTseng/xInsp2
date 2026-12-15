// Source of numbered frames. get_status.emitted = frames handed to the host.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_thread.hpp>

#include <atomic>
#include <chrono>
#include <string>
#include <thread>

class CountCam : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~CountCam() override { stop_(); }

    bool set_def(const std::string& j) override {
        interval_ms_ = xi::Json::parse(j)["interval_ms"].as_int(interval_ms_);
        return true;
    }
    std::string get_def() const override { return xi::Json::object().set("interval_ms", interval_ms_.load()).dump(); }

    std::string exchange(const std::string& c) override {
        const auto cmd = xi::Json::parse(c)["command"].as_string();
        if (cmd == "start") start_();
        else if (cmd == "stop") stop_();
        else if (cmd != "get_status") return exchange_unknown_command(cmd);
        return xi::Json::object().set("emitted", emitted_.load()).dump();
    }

private:
    void start_() {
        if (running_.exchange(true)) return;
        worker_ = xi::spawn_worker(name() + "-cam", [this] {
            while (running_) {
                xi::PackOut f = new_pack();
                f.i64("id", emitted_.fetch_add(1) + 1);
                emit(std::move(f));
                std::this_thread::sleep_for(std::chrono::milliseconds(interval_ms_));
            }
        });
    }
    void stop_() {
        running_ = false;
        if (worker_.joinable()) worker_.join();
    }
    std::atomic<int>  interval_ms_{10}, emitted_{0};
    std::atomic<bool> running_{false};
    std::thread       worker_;
};

XI_PLUGIN_IMPL(CountCam)
