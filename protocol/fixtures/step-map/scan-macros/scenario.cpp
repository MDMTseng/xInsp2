#include <xi/xi_step.hpp>
#define MYSTEP(n) XI_STEP(n)
using namespace xi;

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("a");
  MYSTEP("m");
  for (auto& s : each("slot", rois)) {
    XI_STEP("b");
  }
}
