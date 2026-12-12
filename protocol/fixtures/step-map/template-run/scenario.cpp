#line 2 "inspect.cpp"
// Compilable twin of ../template-sample/scenario.cpp: every marker and check on the same line.
const double wMin = 5.80, wMax = 6.20;
// Data comes from case.json "input" through `t` (the ctest fixture runner's Input).

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  (void)frame;

  XI_STEP("取像");
  auto img = t.image(); xi::show("exposure_us", 1200);
  xi::show("img", img);

  if (img.width == 0) {
    XI_STEP("補光重拍");                       // not run in the sample trace
    img = t.image();
  }

  for (auto& slot : xi::each("slot", t.slots())) {   // scope: slot[0..2]; rvalue range, owned
    XI_STEP("定位口袋");
    xi::iter_label(slot.label);
    xi::show("score", slot.score);

    XI_STEP("找零件");
    const auto& parts = slot.parts;                // 0..n parts per slot
    xi::show("n", (int)parts.size());

    for (auto& w : xi::each("part", parts)) {      // nested scope: part[0..n-1]
      XI_STEP("量測");
      t.maybe_throw();
      xi::show("w", w);

      XI_STEP("判定零件");
      xi::check("寬度", w, xi::in_range(wMin, wMax), {.code = 2});
    }

    XI_STEP("數量檢查");
    xi::check("零件數", (int)parts.size(), xi::eq(2), {.code = 3});
  }

  XI_STEP("回報");
}
