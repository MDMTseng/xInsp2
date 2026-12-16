// qa_save_bundle_hard: what can go wrong between a recording and its replay (driver.py).
// `main` depends on a param that is tuned while frames flow and on det; `aux` on a plugin
// that is rebuilt. The codes are fine-grained: a run with another value gives another code.
#include <xi/xi.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_wait.hpp>
#include <xi/xi_workflow.hpp>

#include <algorithm>
#include <chrono>
#include <thread>
#include <vector>

xi::Param<int> limit{"limit", 100, xi::Range<int>{0, 255}};
// The driver makes sure that a run overlaps a change: a run of `main` waits here until limit is
// what this says (-1: no wait).
xi::Param<int> wait_for{"wait_for", -1, xi::Range<int>{-1, 255}};

XI_WORKFLOW(main) {
    auto& in = wf.in;
    xi::result_attach(in);
    auto img = in.image_blob("frame");
    if (!img) return xi::ng(900, "no image");
    // Read late: a change can land between the start of the run and here.
    xi::precise_sleep(std::chrono::milliseconds(4));
    for (int i = 0; i < 1000 && wait_for >= 0 && limit != wait_for; ++i) xi::precise_sleep(std::chrono::milliseconds(5));
    const int lim = limit;
    const auto& p = img->payload;
    const int above = (int)std::count_if(p.data(), p.data() + p.size(), [&](uint8_t v) { return v > lim; });
    std::vector<uint8_t> gray((size_t)img->width * img->height);
    for (size_t i = 0; i < gray.size(); ++i) gray[i] = p[i * 3 + 1];
    xi::ScriptPackBuilder b;
    b.inherit_origin(in);
    b.add_image_blob("frame", img->width, img->height, 1, "u8", gray.data(), (int64_t)gray.size());
    auto out = xi::use("det").process(b.seal());
    if (!out.get_i64("threshold_used")) return xi::ng(901, "det gave no result");
    xi::ok(1 + lim * 10000 + above % 10000, "ok");
}

XI_WORKFLOW(aux) {
    auto& in = wf.in;
    xi::result_attach(in);
    xi::ScriptPackBuilder b;
    b.inherit_origin(in);
    b.add_i64("v", in.get_i64("seq").value_or(0) % 1000);
    auto out = xi::use("scale").process(b.seal());
    const auto v = out.get_i64("v");
    if (!v) return xi::ng(901, "scale gave no result");
    xi::ok(1 + (int)*v, "ok");
}
