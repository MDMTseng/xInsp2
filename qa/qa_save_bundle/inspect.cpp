// qa_save_bundle — two workflows on one camera, whose codes depend on everything a save
// bundle must hold: the pixels, an instance def (with a machine override on top), and a
// script param. The codes are fine-grained, so a frame that ran with a slightly different
// image or config gives another code (driver.py: the tampering legs).
#include <xi/xi.hpp>
#include <xi/xi_frame.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_workflow.hpp>

#include "level.hpp"

#include <algorithm>
#include <vector>

xi::Param<int> limit{"limit", 100, xi::Range<int>{0, 255}};

// det's threshold (def) decides the area, its min_area the count.
XI_WORKFLOW(area) {
    auto& in = wf.in;
    xi::result_attach(in);   // what record_save stores: the whole input, `acq` included
    auto img = in.image_blob("frame");
    if (!img) return xi::ng(900, "no image");
    const int w = img->width, h = img->height;
    std::vector<uint8_t> green((size_t)w * h);
    for (size_t i = 0; i < green.size(); ++i) green[i] = img->payload[i * 3 + 1];
    xi::ScriptPackBuilder b;
    b.inherit_origin(in);
    b.add_image_blob("frame", w, h, 1, "u8", green.data(), (int64_t)green.size());
    auto out = xi::use("det").process(b.seal());
    const int thr = (int)out.get_i64("threshold_used").value_or(-1);
    const int count = (int)out.get_i64("blob_count").value_or(-1);
    if (thr < 0 || count < 0) return xi::ng(901, "det gave no result");
    const int bright = (int)std::count_if(green.begin(), green.end(), [&](uint8_t v) { return v > thr; });
    const int sub = 1 + std::min(bright, 9999) + 10000 * std::min(count, 9);
    if (bright * 2 > w * h) xi::ng(sub, "too bright");
    else xi::ok(sub, "ok");
}

XI_WORKFLOW(main) {
    auto& in = wf.in;
    xi::result_attach(in);   // what record_save stores: the whole input, `acq` included
    auto img = in.image_blob("frame");
    if (!img) return xi::ng(900, "no image");
    if (!xi::frame::read_acq(in)) return xi::ng(902, "no acq");
    const int m = mean_milli(img->payload.data(), img->payload.size());
    if (m > (int)limit * 1000) xi::ng(m, "above the limit");
    else xi::ok(m + 1, "ok");
}
