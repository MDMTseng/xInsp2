#include <xi/xi_step.hpp>

// Workers: an unscoped xi::async task lands in <async>; a captured scope
// (xi::step_context + xi::StepScope) attributes a task to slot[1].
XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN({.level = xi::trace::full});
  (void)frame;
  XI_STEP("取像");
  auto bg = xi::async([] {
    XI_STEP("背景統計");                        // <async>/背景統計
    xi::show("n", 3);
    return 1;
  });
  bg.get();

  for (auto& v : xi::each("slot", t.nums("slots"))) {
    XI_STEP("量測");
    xi::show("v", v);
    if (xi::each_index() == 1) {
      auto ctx = xi::step_context();
      auto job = xi::async([ctx, v] {
        xi::StepScope scope(ctx);
        XI_STEP("子工作");                      // slot[1]/子工作 on the worker
        xi::check("子值", v, xi::le(10), {.code = 5});
      });
      job.get();
    }
  }
  XI_STEP("合併");
}
