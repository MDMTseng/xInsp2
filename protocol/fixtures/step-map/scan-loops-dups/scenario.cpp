#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  xi::check("早到", true);
  if (x) {
    XI_STEP("cap");
  } else {
    XI_STEP("cap");
  }
  for (int k = 0; k < 3 && !ok; ++k) {
    XI_STEP("重拍");
    ok = grab();
  }
  do { XI_STEP("等待"); } while (!ready());
  for (auto& p : xi::each("part", a)) {
    XI_STEP("量");
  }
  for (auto& p : xi::each("part", b)) {
    XI_STEP("量");
  }
  XI_STEP("a/b");
  xi::check("寬:度", w, xi::le(1));
}
