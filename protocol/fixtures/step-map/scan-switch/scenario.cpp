#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("分類");
  switch (kind(t)) {
    case 1:
      XI_STEP("一");
      one();
      break;
    case 2:
      XI_STEP("二");
      two();
      break;
    default: {
      XI_STEP("其他");
      other();
    }
  }
  XI_STEP("結束");
}
