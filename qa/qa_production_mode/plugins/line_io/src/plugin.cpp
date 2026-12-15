// "Equipment": leaves a mark in the folder XI_QA_LINE_IO names as soon as it exists. A run
// that must not touch the line must not create it.
#include <xi/xi_abi.hpp>

#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <string>

class LineIo : public xi::Plugin {
public:
    LineIo(const xi_host_api* host, const std::string& name) : xi::Plugin(host, name) {
        if (const char* dir = std::getenv("XI_QA_LINE_IO")) std::ofstream(std::filesystem::path(dir) / "touched") << name;
    }
};
XI_PLUGIN_IMPL(LineIo)
