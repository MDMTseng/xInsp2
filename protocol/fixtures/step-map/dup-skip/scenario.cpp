#include <xi/xi_step.hpp>

// Nested xi::each with a duplicate step name whose FIRST site is skipped.
XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN({.level = xi::trace::full});
  (void)frame;
  XI_STEP("取像");

  for (auto& slot : xi::each("slot", t.slots())) {
    if (slot.score < 0) {
      XI_STEP("量測");                         // first site: never runs here
    }
    XI_STEP("量測");                           // second site, same name: the scan calls it 量測#2
    xi::show("score", slot.score);

    for (auto& w : xi::each("part", slot.parts)) {
      XI_STEP("判定");
      xi::check("寬度", w, xi::le(6.2), {.code = 2, .unit = "mm"});
    }
  }

  XI_STEP("回報");
}
