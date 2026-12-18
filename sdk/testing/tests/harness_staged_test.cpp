//
// harness_staged_test.cpp — xi::testing::Harness on a staged plugin
// (toolbox/config_swap_probe, XI_PLUGIN_STAGED): prepare / commit / drop
// wrappers, exchange and get_def through the growing buffer.
//
#include <xi_plugin_harness.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_test.hpp>

#ifndef STAGED_DLL_PATH
#define STAGED_DLL_PATH "config_swap_probe/xi-config_swap_probe.dll"
#endif

namespace {
xi::testing::Harness& h() { static xi::testing::Harness hh(STAGED_DLL_PATH); return hh; }
xi::Json status(void* inst) { return xi::Json::parse(h().exchange(inst, R"({"command":"get_status"})")); }
}

XI_TEST(prepare_commit_drop) {
    XI_EXPECT(h().staged());
    void* inst = h().create("swap0");
    XI_EXPECT_EQ(h().set_def(inst, R"({"value":1})"), 0);
    XI_EXPECT_EQ(status(inst)["active"].as_int(), 1);

    XI_EXPECT_EQ(h().prepare(inst, R"({"value":7})"), 0);      // staged, not live
    XI_EXPECT_EQ(status(inst)["active"].as_int(), 1);
    XI_EXPECT_EQ(status(inst)["staged_value"].as_int(), 7);
    XI_EXPECT_EQ(h().commit(inst), 0);                         // now live
    XI_EXPECT_EQ(status(inst)["active"].as_int(), 7);
    XI_EXPECT(h().get_def(inst).find("7") != std::string::npos);

    XI_EXPECT_EQ(h().prepare(inst, R"({"value":9})"), 0);
    XI_EXPECT_EQ(h().drop(inst), 0);                           // discarded
    XI_EXPECT(!status(inst)["staged"].as_bool());
    XI_EXPECT_EQ(h().commit(inst), 0);                         // nothing staged: live unchanged
    XI_EXPECT_EQ(status(inst)["active"].as_int(), 7);

    XI_EXPECT(h().prepare(inst, R"({"value":3,"_schema":999})") != 0);   // refused
    h().destroy(inst);
}

int main() {
    for (const auto& r : xi::test::run_all()) if (!r.passed) return 1;
    return 0;
}
