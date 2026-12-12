#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("取像");
#ifdef USE_GPU
  XI_STEP("分割");
  gpu_seg();
#else
  XI_STEP("分割");
  cpu_seg();
#endif
#if 1
  XI_STEP("新版");
#else
  XI_STEP("舊版");
#endif
#if defined(FAST)
  if (fast) {
#else
  if (slow) { if (x) {
#endif
    XI_STEP("快");
  }
  XI_STEP("結束");
}
