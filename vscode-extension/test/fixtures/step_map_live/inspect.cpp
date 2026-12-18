// step_map_live — the step map's live screenshot project (E2E step_map_live).
// The template sample as a real script: two nested xi::each scopes, a branch
// that does not run, a marker in a project header, images on 取像 / 定位口袋.
//   mode 0 OK · 1 NG (寬度 of slot[1]/part[1]) · 2 amber (the script writes
//   xi::ok although a check failed) · 3 crash (exception in slot[1]/part[0])
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_step.hpp>
#include "report.hpp"

#include <cmath>
#include <stdexcept>
#include <vector>

static xi::Param<int> mode{"mode", 0, {0, 3}};

struct Slot { const char* label; double score; std::vector<double> parts; };

static xi::Image synth(int w, int h, int seed) {
    xi::Image im(w, h, 1);
    uint8_t* p = im.write();
    for (int y = 0; y < h; ++y)
        for (int x = 0; x < w; ++x) {
            const double cx = x - w * (0.35 + 0.1 * seed), cy = y - h * 0.5;
            const double r = std::sqrt(cx * cx + cy * cy);
            p[y * w + x] = (uint8_t)(r < h * 0.22 ? 220 : 40 + (x * 90) / w + ((x / 16 + y / 16) % 2) * 12);
        }
    return im;
}

XI_INSPECT_ENTRY(t, frame) {
    XI_TRACE_RUN();
    (void)t; (void)frame;
    const int m = mode;

    XI_STEP("取像");
    auto img = synth(320, 240, 0);
    xi::show("exposure_us", 1200);
    xi::show("img", img);

    if (img.width == 0) {
        XI_STEP("補光重拍");               // never runs: "not run"
        img = synth(320, 240, 1);
    }

    std::vector<Slot> slots = {
        {"A1", 0.94, {6.01, 5.98}},
        {"A2", 0.93, {6.02, (m == 1 || m == 2) ? 6.31 : 6.05}},
        {"A3", 0.95, {5.97}},
    };
    int good = 0;
    for (auto& slot : xi::each("slot", slots)) {
        XI_STEP("定位口袋");
        xi::iter_label(slot.label);
        xi::show("score", slot.score);
        xi::show("roi", synth(160, 120, (int)(slot.score * 10) % 3));

        XI_STEP("找零件");
        xi::show("n", (int)slot.parts.size());

        for (auto& w : xi::each("part", slot.parts)) {
            XI_STEP("量測");
            if (m == 3 && slot.label[1] == '2') throw std::runtime_error("相機逾時");
            xi::show("w", w);

            XI_STEP("判定零件");
            if (xi::check("寬度", w, xi::in_range(5.80, 6.20), {.code = 2})) ++good;
        }

        XI_STEP("數量檢查");
        xi::check("零件數", (int)slot.parts.size(), xi::ge(1), {.code = 3});
    }

    report_step(good);
    if (m == 2) xi::ok(1, "人工放行");
}
