#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  for (auto& s : xi::each("slot", std::vector<int>{1, 2})) {
    XI_STEP("a");
  }
  for (auto& r : xi::each("roi", filter(rois, [](auto& r) { return r.ok; }))) {
    XI_STEP("b");
  }
  for (auto& s : xi::each("bare", rois)) XI_STEP("c");
  auto parts = xi::each("part", list);
  if (ready) {
    XI_STEP("d");
  }
  xi::each_parallel("lane", lanes, [&](auto& lane) {
    XI_STEP("e");
  });
  xi::each_parallel("fn", lanes, doLane);
  XI_STEP("f");
}
