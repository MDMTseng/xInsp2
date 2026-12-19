// readonly_commands_test.cpp — every command a plugin.json lists in readonly_commands
// leaves get_def() as it was. The host trusts that list: a readonly command never makes a
// staged def obsolete (DefChannel), is not bracketed for history, and an observer seat
// may send it. argv: <plugin.dll> <plugin.json>.
#include <xi_plugin_harness.hpp>
#include <xi/xi_json.hpp>
#include <cstdio>
#include <fstream>
#include <sstream>
#include <string>

int main(int argc, char** argv) {
    if (argc < 3) { std::fprintf(stderr, "usage: readonly_commands_test <plugin.dll> <plugin.json>\n"); return 2; }
    std::ifstream f(argv[2]);
    std::stringstream ss; ss << f.rdbuf();
    const auto manifest = xi::Json::parse(ss.str());
    xi::testing::Harness h(argv[1]);
    void* inst = h.create("ro0");
    int fails = 0;
    const auto list = manifest["readonly_commands"];
    for (int i = 0; i < list.size(); ++i) {
        const std::string c = list[i].as_string();
        const std::string before = h.get_def(inst);
        (void)h.exchange(inst, "{\"command\":\"" + c + "\"}");
        const std::string after = h.get_def(inst);
        if (before != after) { std::fprintf(stderr, "FAIL: readonly '%s' changed the def:\n  %s\n  %s\n", c.c_str(), before.c_str(), after.c_str()); ++fails; }
    }
    h.destroy(inst);
    std::printf(fails ? "FAILED\n" : "PASSED (%d commands)\n", list.size());
    return fails ? 1 : 0;
}
