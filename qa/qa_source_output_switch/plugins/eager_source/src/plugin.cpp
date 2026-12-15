// Emits from the first set_def on and cannot be told to stop.
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_thread.hpp>
#include <atomic>
#include <chrono>
#include <thread>

class EagerSource : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~EagerSource() override { run_ = false; if (th_.joinable()) th_.join(); }
    std::string get_def() const override { return xi::Json::object().set("fps", fps_.load()).dump(); }
    bool set_def(const std::string& j) override {
        fps_ = xi::Json::parse(j)["fps"].as_int(fps_.load());
        if (!th_.joinable()) th_ = xi::spawn_worker("eager", [this] {
            while (run_) {
                const int f = fps_;
                if (f == 0) { std::this_thread::sleep_for(std::chrono::milliseconds(20)); continue; }
                auto p = new_pack(); p.i64("seq", n_++); emit(std::move(p));
                if (f > 0) std::this_thread::sleep_for(std::chrono::microseconds(1000000 / f));   // < 0 = flat out
            }
        });
        return true;
    }
    std::string exchange(const std::string&) override { return xi::Json::object().set("emitted", (int)n_.load()).dump(); }
private:
    std::atomic<bool> run_{true};
    std::atomic<int> fps_{0};
    std::atomic<int64_t> n_{0};
    std::thread th_;
};
XI_PLUGIN_IMPL(EagerSource)
