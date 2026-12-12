#include <xi/xi_step.hpp>
#include "inc/steps.hpp"

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("量測");
  for (auto& s : xi::each("slot", rois)) {
    measure_slot(s);
    XI_STEP("判定");
  }
}
