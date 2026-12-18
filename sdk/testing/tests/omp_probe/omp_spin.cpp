// omp_spin.cpp — the OpenMP work of the omp_probe test plugins. Built three
// ways (toolbox/CMakeLists.txt): into the plugin itself, into a static library
// the plugin links, and into a third-party DLL the plugin links. The plugin
// source (omp_probe.cpp) is the same in all three and has no OpenMP itself.
#include <omp.h>
#include <atomic>

#ifndef OMP_SPIN_API
#define OMP_SPIN_API
#endif

extern "C" OMP_SPIN_API int omp_probe_spin() {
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
