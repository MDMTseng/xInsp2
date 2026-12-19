// stale_script_probe.cpp — a script DLL stamped with an older ABI (12). The
// loader must refuse it with "built for ABI 12" (test_golden_plugin, ABI v13).
#include <cstdint>
#if defined(_WIN32)
#  define XI_EXPORT extern "C" __declspec(dllexport)
#else
#  define XI_EXPORT extern "C" __attribute__((visibility("default")))
#endif

XI_EXPORT int xi_script_abi_version(void) { return 12; }
XI_EXPORT void xi_inspect_entry(int64_t) {}
