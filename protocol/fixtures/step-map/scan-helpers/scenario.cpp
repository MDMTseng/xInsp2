#include <xi/xi_step.hpp>

static double measure(const Img& img) {
  XI_STEP("量測");
  return caliper(img);
}

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  xi::show("raw", t.pack().image_blob("CAM"));
  XI_STEP("取像");
  auto img = grab(t);
  auto w = xi::step("計算", [&] {
    return measure(img);
  });
  XI_STEP("判定");
  xi::check("寬度", w, xi::le(6.2), {.code = 2});
  xi::step_end();
  cleanup();

  auto later = [&](int k) {
    XI_STEP("延後");
  };
  later(1);
}
