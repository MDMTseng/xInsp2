// step_map_nomarker — a script with no XI_STEP markers: the step map panel
// falls back to the instance overview (decision D9), one node per xi::use.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>

XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    (void)xi::use("codec");
    (void)xi::use("egress");
    (void)xi::use("rec");
    (void)xi::use("rec");
    xi::ok(1, "OK");
}
