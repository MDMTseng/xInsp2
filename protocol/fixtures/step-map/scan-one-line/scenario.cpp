#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  if (a) { XI_STEP("m"); }
  XI_STEP("p"); XI_STEP("q");
  if (b) XI_STEP("r"); else XI_STEP("s");
  XI_STEP("t");
}
