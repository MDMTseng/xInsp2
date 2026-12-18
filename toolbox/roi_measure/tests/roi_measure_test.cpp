//
// roi_measure_test.cpp — roi_measure through the SDK test harness
// (sdk/testing/xi_plugin_harness.hpp): fixed and pose-following ROI, the pose
// faults from xi::pose::bind, and the preview frame from
// LiveView::publish_overlay (sent only while a viewer is subscribed).
//
#include <xi_plugin_harness.hpp>
#include <xi/xi_pose.hpp>
#include <xi/xi_test.hpp>

#include <cmath>
#include <vector>

#ifndef ROI_MEASURE_DLL_PATH
#define ROI_MEASURE_DLL_PATH "roi_measure/xi-roi_measure.dll"
#endif

namespace {
using xi::testing::Harness;
constexpr int W = 64, H = 48;

Harness& h() { static Harness hh(ROI_MEASURE_DLL_PATH); return hh; }

// 220 inside [x0,x0+6) x [y0,y0+6), 0 elsewhere.
std::vector<uint8_t> patch(int x0, int y0) {
    std::vector<uint8_t> px(size_t(W) * H, 0);
    for (int y = y0; y < y0 + 6; ++y)
        for (int x = x0; x < x0 + 6; ++x) px[size_t(y) * W + x] = 220;
    return px;
}

void* make(const char* follow) {
    void* inst = h().create("m0");
    std::string roi = R"({"roi":{"target":"cam2","shape":"rect","x":9.5,"y":9.5,"w":6,"h":6,"follow":)";
    roi += follow ? "\"" + std::string(follow) + "\"}}" : std::string("null}}");
    XI_EXPECT_EQ(h().set_def(inst, roi), 0);
    return inst;
}
} // namespace

XI_TEST(fixed_roi_measures_the_patch) {
    void* inst = make(nullptr);
    auto px = patch(10, 10);
    auto in = h().input();
    XI_EXPECT(xi::testing::add_image(in, "cam2", W, H, 1, px.data()));
    auto out = h().run(inst, in);
    XI_EXPECT_EQ(out.fault(), "");
    XI_EXPECT(out.in().f64("mean").value_or(0) == 220);
    XI_EXPECT(out.json().find("\"max\":220") != std::string::npos);
    h().destroy(inst);
}

XI_TEST(followed_roi_tracks_a_shifted_part) {
    void* inst = make("part");
    auto px = patch(30, 20);                               // part moved by (+20,+10)
    auto in = h().input();
    xi::testing::add_image(in, "cam2", W, H, 1, px.data());
    xi::pose::write(in, "part", {{1, 0, 20, 0, 1, 10}, "cam2", "t0", 1});
    auto out = h().run(inst, in);
    XI_EXPECT_EQ(out.fault(), "");
    XI_EXPECT(out.in().f64("mean").value_or(0) == 220);
    h().destroy(inst);
}

XI_TEST(pose_faults_come_from_bind) {
    void* inst = make("part");
    auto px = patch(10, 10);
    {
        auto in = h().input();
        xi::testing::add_image(in, "cam2", W, H, 1, px.data());
        XI_EXPECT_EQ(h().run(inst, in).fault(), "missing_input");
    }
    {
        auto in = h().input();
        xi::testing::add_image(in, "cam2", W, H, 1, px.data());
        xi::pose::write(in, "part", {{1, 0, 0, 0, 1, 0}, "frame", "t0", 1});
        XI_EXPECT_EQ(h().run(inst, in).fault(), xi::pose::kTargetMismatch);
    }
    {
        auto in = h().input();
        xi::testing::add_image(in, "cam2", W, H, 1, px.data());
        in.boolean("pose/part/ok", false);
        XI_EXPECT_EQ(h().run(inst, in).fault(), xi::pose::kInvalidPose);
    }
    h().destroy(inst);
}

XI_TEST(preview_only_while_watched) {
    void* inst = make(nullptr);
    auto px = patch(10, 10);
    auto run = [&] {
        auto in = h().input();
        xi::testing::add_image(in, "cam2", W, H, 1, px.data());
        in.str("$origin", "cam-A");
        return h().run(inst, in).fault();
    };
    h().ui.frames.clear();
    h().ui.subscribed = false;
    XI_EXPECT_EQ(run(), "");
    XI_EXPECT(h().ui.frames.empty());
    h().ui.subscribed = true;
    XI_EXPECT_EQ(run(), "");
    XI_EXPECT_EQ(h().ui.frames.size(), size_t(1));
    XI_EXPECT(h().ui.any_contains("plet/xi.overlay/draw"));
    XI_EXPECT(h().ui.any_contains("Measurement ROI"));
    XI_EXPECT(h().ui.any_contains("cam-A"));                 // $origin forwarded
    XI_EXPECT_EQ(run(), "");                                 // same pixels: deduped
    XI_EXPECT_EQ(h().ui.frames.size(), size_t(1));
    h().ui.subscribed = false;
    h().destroy(inst);
}

XI_TEST(fault_shows_na_reason_no_image) {
    void* inst = make("part");
    auto px = patch(10, 10);
    h().ui.frames.clear();
    h().ui.subscribed = true;
    {
        auto in = h().input();
        xi::testing::add_image(in, "cam2", W, H, 1, px.data());
        xi::pose::write(in, "part", {{1, 0, 0, 0, 1, 0}, "frame", "t0", 1});
        XI_EXPECT_EQ(h().run(inst, in).fault(), xi::pose::kTargetMismatch);
    }
    XI_EXPECT_EQ(h().ui.frames.size(), size_t(1));
    XI_EXPECT(h().ui.any_contains("pose 'part' is for 'frame', not 'cam2'"));
    XI_EXPECT(!h().ui.any_contains("crop") && !h().ui.any_contains("Measurement ROI"));   // no image, no shapes
    {
        auto in = h().input();                               // no image at all
        XI_EXPECT_EQ(h().run(inst, in).fault(), "missing_input");
    }
    XI_EXPECT(h().ui.any_contains("no image 'cam2'"));
    h().ui.subscribed = false;
    h().ui.frames.clear();
    h().destroy(inst);
}

int main() {
    for (const auto& r : xi::test::run_all()) if (!r.passed) return 1;
    return 0;
}
