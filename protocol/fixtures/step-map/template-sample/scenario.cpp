#include <xi/xi_step.hpp>

xi::Param<double> wMin{"part.w_min", 5.80, {5.0, 6.5}};
xi::Param<double> wMax{"part.w_max", 6.20, {5.5, 7.0}};

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  auto f = t.pack();

  XI_STEP("取像");
  auto img = f.image_blob("CAM");
  xi::show("img", img);

  if (!img) {
    XI_STEP("補光重拍");                       // not run in the sample trace
    img = retake(t);
  }

  for (auto& slot : xi::each("slot", slotRois)) {   // scope: slot[0..2]
    XI_STEP("定位口袋");
    auto pocket = locate("pocket", img, slot);
    xi::show("score", pocket.score);

    XI_STEP("找零件");
    auto parts = findParts(img, pocket);           // 0..n parts per slot
    xi::show("n", (int)parts.size());

    for (auto& part : xi::each("part", parts)) {   // nested scope: part[0..n-1]
      XI_STEP("量測");
      double w = caliper(img, part.frame);
      xi::show("w", w);

      XI_STEP("判定零件");
      xi::check("寬度", w, xi::in_range(wMin, wMax), {.code = 2});
    }

    XI_STEP("數量檢查");
    xi::check("零件數", (int)parts.size(), xi::eq(2), {.code = 3});
  }

  XI_STEP("回報");
  xi::use("comm").push(xi::step_summary("slot"));
}
