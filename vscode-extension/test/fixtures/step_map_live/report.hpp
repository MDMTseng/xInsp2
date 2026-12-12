// report.hpp — a project header with a step marker: the map joins it by site
// (file + line), so a helper's step is never shown as "not run" by mistake.
#pragma once

inline void report_step(int good) {
    XI_STEP("回報");
    xi::show("good_parts", good);
    (void)xi::use("rec");
}
