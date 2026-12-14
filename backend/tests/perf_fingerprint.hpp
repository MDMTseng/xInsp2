//
// perf_fingerprint.hpp — shared perf-gate environment fingerprint emitter.
//
// Each perf bench, in --gate mode, prints a set of `FP <key> <value>` lines
// describing the environment class it was built/run in. perf_gate.cmake reads
// these, MERGES host facts it knows (cpu / logical_cores / os), and either
//   - writes them as the `# xi.perf-baseline/1` header (UPDATE_BASELINE=ON), or
//   - compares them against the committed baseline's header and, on an
//     environment-class mismatch, SKIPS the gate with an explicit reason
//     instead of reporting a false regression.
//
// The bench owns the facts only it can see at compile time: which JPEG encoder
// was actually wired in, the OpenCV version, the build type, and the xInsp
// commit. Everything here is a compile-time constant or a trivial print — no
// runtime cost that could perturb the measurement (fingerprint is emitted
// AFTER all timing).
//
#pragma once

#include <cstdio>
#include <cstdlib>
#include <vector>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#endif

#ifndef XINSP2_COMMIT
#define XINSP2_COMMIT "unknown"
#endif

// OpenCV version is only knowable when the bench actually links OpenCV.
#if defined(XINSP2_HAS_OPENCV) && __has_include(<opencv2/core/version.hpp>)
#include <opencv2/core/version.hpp>
#define XI_PERF_OPENCV_VER CVAUX_STR(CV_VERSION_MAJOR) "." CVAUX_STR(CV_VERSION_MINOR) "." CVAUX_STR(CV_VERSION_REVISION)
#else
#define XI_PERF_OPENCV_VER "none"
#endif

namespace xi_perf {

// The active JPEG-encoder backend class. Baselines are only comparable WITHIN
// the same backend (turbojpeg vs opencv vs ipp vs stb differ by 2-5x), so this
// also feeds the backend-aware JPEG metric key.
inline const char* jpeg_backend() {
#if defined(XINSP2_HAS_TURBOJPEG)
    return "turbojpeg";
#elif defined(XINSP2_HAS_IPP)
    return "ipp";
#elif defined(XINSP2_HAS_OPENCV)
    return "opencv";
#else
    return "stb";
#endif
}

inline const char* build_type() {
#if defined(NDEBUG)
    return "release";
#else
    return "debug";
#endif
}

// Emit the fingerprint facts the bench owns. Host facts (cpu/cores/os) are
// added by perf_gate.cmake. Call this LAST, after all timing, in --gate mode.
inline void print_fingerprint() {
    std::printf("FP schema xi.perf-baseline/1\n");
    std::printf("FP jpeg_backend %s\n", jpeg_backend());
    std::printf("FP opencv %s\n", XI_PERF_OPENCV_VER);
    std::printf("FP build_type %s\n", build_type());
    std::printf("FP xinsp_commit %s\n", XINSP2_COMMIT);
    std::fflush(stdout);
}

// Pin the process to ONE physical core of the highest-performance class before
// timing (gate mode only). On this hybrid (P+E core) gating box the medians were
// bimodal (perf_hotpath p50 = 2 us vs 5-6 us) purely from thread placement: the
// slow mode appears whenever the producer/worker threads are spread over several
// physical cores (cross-core wake-ups), even when every core is a P-core (an
// all-P-core mask still gave 5-6 us; any single physical P-core, both SMT
// siblings, gave 1-2 us every run). So: top EfficiencyClass -> among those the
// highest SchedulingClass (the OS-preferred core) -> the first such physical
// core -> hard affinity mask over its logical processors. Thresholds unchanged.
// `max_cores` widens the mask for benches that measure multi-thread throughput.
// XINSP_PERF_NO_PIN=1 disables it. Prints one `# perf-pin ...` comment line
// (ignored by perf_gate.cmake) naming the chosen logical processors.
inline void pin_to_performance_cores(int max_cores = 1) {
#ifdef _MSC_VER
#pragma warning(suppress : 4996)   // getenv: read-only, single-threaded at startup
#endif
    const char* e = std::getenv("XINSP_PERF_NO_PIN");
    if (e && *e && *e != '0') {
        std::printf("# perf-pin: disabled by XINSP_PERF_NO_PIN\n");
        return;
    }
#ifdef _WIN32
    // TODO(linux): the non-Windows branch below is a stub.
    ULONG len = 0;
    GetSystemCpuSetInformation(nullptr, 0, &len, GetCurrentProcess(), 0);
    if (len == 0) { std::printf("# perf-pin: no cpu-set info, unpinned\n"); return; }
    std::vector<unsigned char> buf(len);
    if (!GetSystemCpuSetInformation(reinterpret_cast<SYSTEM_CPU_SET_INFORMATION*>(buf.data()),
                                    len, &len, GetCurrentProcess(), 0)) {
        std::printf("# perf-pin: GetSystemCpuSetInformation failed, unpinned\n");
        return;
    }
    struct Lp { WORD group; BYTE lp, core, eff, sched; };
    std::vector<Lp> lps;
    for (ULONG off = 0; off < len;) {
        auto* it = reinterpret_cast<SYSTEM_CPU_SET_INFORMATION*>(buf.data() + off);
        if (it->Size == 0) break;
        if (it->Type == CpuSetInformation) {
            const auto& c = it->CpuSet;
            lps.push_back({c.Group, c.LogicalProcessorIndex, c.CoreIndex, c.EfficiencyClass,
                           c.SchedulingClass});
        }
        off += it->Size;
    }
    BYTE eff = 0, sched = 0;
    for (const auto& l : lps) if (l.group == 0 && l.eff > eff) eff = l.eff;
    for (const auto& l : lps) if (l.group == 0 && l.eff == eff && l.sched > sched) sched = l.sched;
    std::vector<BYTE> cores;   // physical cores picked, in enumeration order
    for (const auto& l : lps) {
        if (l.group != 0 || l.eff != eff || l.sched != sched) continue;
        bool have = false;
        for (BYTE c : cores) have |= (c == l.core);
        if (!have && (int)cores.size() < max_cores) cores.push_back(l.core);
    }
    DWORD_PTR mask = 0;
    for (const auto& l : lps)
        for (BYTE c : cores)
            if (l.group == 0 && l.core == c && l.lp < sizeof(DWORD_PTR) * 8)
                mask |= (DWORD_PTR)1 << l.lp;
    if (!mask) { std::printf("# perf-pin: no eligible core, unpinned\n"); return; }
    if (!SetProcessAffinityMask(GetCurrentProcess(), mask)) {
        std::printf("# perf-pin: SetProcessAffinityMask failed (%lu), unpinned\n", GetLastError());
        return;
    }
    std::printf("# perf-pin: efficiency class %u, scheduling class %u, %d physical core(s), "
                "logical processors:", (unsigned)eff, (unsigned)sched, (int)cores.size());
    for (unsigned i = 0; i < sizeof(DWORD_PTR) * 8; ++i)
        if (mask & ((DWORD_PTR)1 << i)) std::printf(" %u", i);
    std::printf("\n");
#else
    // TODO(linux): pick the top-capacity core (/sys/devices/system/cpu/cpu*/cpu_capacity)
    // and sched_setaffinity to its SMT siblings.
    (void)max_cores;
    std::printf("# perf-pin: not implemented on this platform, unpinned\n");
#endif
    std::fflush(stdout);
}

}  // namespace xi_perf
