//
// harness_omp_test.cpp — a plugin built with OpenMP is unloaded while its
// OpenMP worker threads are alive (the harness frees the DLL), then the
// process exits. Without the SDK's runtime pin (xi_abi.hpp) the last
// vcomp/libomp reference goes with the DLL and the workers crash the process.
// Pass = exit code 0, and the OpenMP runtime is still loaded after the unload.
//
#include <xi_plugin_harness.hpp>
#include <cstdio>
#include <memory>
#include <string>
#include <thread>

// argv[1] = the plugin DLL: omp_probe (OpenMP in the plugin), omp_probe_static
// (OpenMP only in a linked static library) or omp_probe_dll (only in a
// third-party DLL). The pin must hold in all three. argv[2] == "late": process()
// runs no OpenMP; the first region runs in an exchange after it, then the unload
// (the teardown pin in xi_plugin_destroy has to catch it).
int main(int argc, char** argv) {
    if (argc < 2) { std::fprintf(stderr, "usage: harness_omp_test <plugin.dll>\n"); return 2; }
    int fails = 0;
    const bool late = argc > 2 && std::string(argv[2]) == "late";
    auto h = std::make_unique<xi::testing::Harness>(argv[1]);
    void* inst = h->create("omp0");
    for (int i = 0; i < 3; ++i) {
        auto in = h->input();
        in.i64("tick", i);
        if (late) in.i64("skip", 1);
        auto out = h->run(inst, in);
        const long long n = out.in().i64("threads").value_or(0);
        if (!late && n < 1) { std::fprintf(stderr, "FAIL: process ran no region\n"); ++fails; }
        if (i == 0) std::printf("omp threads: %lld\n", n);
    }
    if (h->exchange(inst, R"({"command":"spin"})").find("threads") == std::string::npos) ++fails;
    h->destroy(inst);
    h.reset();                                       // FreeLibrary with workers alive
#ifdef _WIN32
    const bool runtime_kept = GetModuleHandleW(L"vcomp140.dll") || GetModuleHandleW(L"vcomp140d.dll") ||
                              GetModuleHandleW(L"libomp.dll") || GetModuleHandleW(L"libiomp5md.dll");
    if (!runtime_kept) { std::fprintf(stderr, "FAIL: OpenMP runtime was unloaded with the plugin\n"); ++fails; }
#endif
    std::this_thread::sleep_for(std::chrono::milliseconds(500));   // workers wake / time out
    std::printf(fails ? "FAILED\n" : "PASSED\n");
    return fails ? 1 : 0;
}
