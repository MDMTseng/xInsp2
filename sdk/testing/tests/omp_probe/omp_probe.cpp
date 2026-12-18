// omp_probe — a tiny plugin built with OpenMP, for the SDK's OpenMP-unload
// tests (harness_omp_test, qa/qa_omp_unload). process() and the "spin"
// command run a parallel region, so OpenMP worker threads are alive when the
// host unloads the DLL. xi_abi.hpp pins the OpenMP runtime on first create.
#include <xi/xi_abi.hpp>
#include <omp.h>
#include <atomic>
#include <string>

class OmpProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("threads", spin()); }
    std::string exchange(const std::string& cmd) override {
        if (cmd.find("\"spin\"") != std::string::npos)
            return "{\"threads\":" + std::to_string(spin()) + "}";
        return "{}";
    }
private:
    static int spin() {
        std::atomic<int> most{1};
        double sink = 0;
#pragma omp parallel for reduction(+ : sink)
        for (int i = 0; i < 4000000; ++i) {
            sink += i * 1e-9;
            int n = omp_get_num_threads();
            int cur = most.load(std::memory_order_relaxed);
            while (n > cur && !most.compare_exchange_weak(cur, n)) {}
        }
        return sink > -1 ? most.load() : 0;
    }
};

XI_PLUGIN_IMPL(OmpProbe)
XI_PLUGIN_PACK_DOOR(OmpProbe)
