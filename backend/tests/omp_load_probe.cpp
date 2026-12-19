// omp_load_probe.cpp — fixture for test_omp_script_load.
//
// Built as a SHARED library exactly like a JIT'd script with
// "openmp_max_threads": 4 — /openmp, /D XI_OMP_MAX_THREADS=4 and the
// force-included xi_script_support.hpp — so its DllMain runs the support
// header's real static init. Before the loader-lock fix that init ran a
// `#pragma omp parallel` warmup and LoadLibraryExA never returned.
#include <omp.h>

XI_SCRIPT_EXPORT void xi_inspect_entry(int64_t) {}

// Probes read by the test after load: the ICV the load-time cap set, and the
// size of a real parallel team (both on the loading thread).
XI_SCRIPT_EXPORT int omp_probe_max_threads() { return omp_get_max_threads(); }
XI_SCRIPT_EXPORT int omp_probe_team_size() {
    int n = 0;
    #pragma omp parallel
    {
        #pragma omp single
        n = omp_get_num_threads();
    }
    return n;
}
