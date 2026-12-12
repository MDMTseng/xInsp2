#include <xi/xi_step.hpp>

namespace {
extern "C" {
XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("a");
  {
    XI_STEP("b");
  }
}
}
}
