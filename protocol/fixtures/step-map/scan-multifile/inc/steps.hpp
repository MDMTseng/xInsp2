#pragma once
#include <xi/xi_step.hpp>

inline void measure_slot(int s) {
  XI_STEP("量測");
  xi::use("caliper").process(s);
}
