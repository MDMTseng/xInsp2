#include <xi/xi_step.hpp>

// The script writes the verdict itself: auto verdict never writes. Here the
// script says OK although a check failed (D13: check_failed_but_ok, loud).
XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  (void)frame;
  XI_STEP("量測");
  const double gap = t.num("gap");
  xi::show("gap", gap);
  XI_STEP("判定");
  xi::check("間隙", gap, xi::le(0.2), {.code = 4, .unit = "mm"});
  XI_STEP("回報");
  xi::ok(1, "script: OK");                      // the script's verdict stands
}
