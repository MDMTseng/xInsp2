// omp_probe — a tiny plugin whose OpenMP work (omp_spin.cpp) runs in process()
// and on {"command":"spin"}, so OpenMP worker threads are alive when the host
// unloads the DLL. Used by harness_omp_test and qa/qa_omp_unload. This file is
// compiled WITHOUT OpenMP in the static-lib and third-party-DLL variants: the
// SDK's runtime pin (xi_abi.hpp) must not depend on how the plugin was built.
#include <xi/xi_abi.hpp>
#include <string>

#ifndef OMP_SPIN_API
#define OMP_SPIN_API
#endif
extern "C" OMP_SPIN_API int omp_probe_spin();

class OmpProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("threads", omp_probe_spin()); }
    std::string exchange(const std::string& cmd) override {
        if (cmd.find("\"spin\"") != std::string::npos)
            return "{\"threads\":" + std::to_string(omp_probe_spin()) + "}";
        return "{}";
    }
};

XI_PLUGIN_IMPL(OmpProbe)
XI_PLUGIN_PACK_DOOR(OmpProbe)
