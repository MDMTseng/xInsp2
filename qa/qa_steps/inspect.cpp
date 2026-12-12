// qa_steps — the Step Map P1 end-to-end test (transport): xi.trace/1 traces on
// "xi.steps" through expose, the product path to record_save, the crash path
// through expose publish_diag, levels + the OK-run rate limit, and step images
// on "xi.show:<path>" through ui-egress, tagged with the run.
//
// The step markers come from xi_step_stub.hpp — a minimal stand-in for package
// P0's <xi/xi_step.hpp> (same API names). The transport is the real one
// (<xi/xi_step_transport.hpp>). Swap the include when P0 lands.
//
// Driven by params (set_param from driver.py, no recompile):
//   mode    0 OK · 1 NG (寬度 of slot[1] out of range, code 2) · 2 THROW in
//           slot[0]/量測 · 3 script writes xi::ok although a check failed ·
//           4 NG on odd run ids, OK on even ones (rate-limit test)
//   level   0 off · 1 summary · 2 full (for OK runs)
//   ok_hz   OK-run rate limit (0 = unlimited)
//   product 1 = also push every sent trace to the record_save instance "rec"
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include "xi_step_stub.hpp"
#include "report_step.hpp"   // a marker in a project header (回報)

#include <array>
#include <stdexcept>

static xi::Param<int>    mode{"mode", 0, {0, 9}};
static xi::Param<int>    level{"level", 1, {0, 2}};
static xi::Param<double> ok_hz{"ok_hz", 0.0, {0.0, 1000.0}};
static xi::Param<int>    product{"product", 0, {0, 1}};

static xi::Image gray(int seed) {
    xi::Image im(32, 24, 1);
    uint8_t* p = im.data();
    for (int i = 0; i < 32 * 24; ++i) p[i] = (uint8_t)(i * 3 + seed * 37);
    return im;
}

XI_INSPECT_ENTRY(t, frame) {
    XI_TRACE_RUN({.level = (xi::step_tx::Level)(int)level, .ok_max_hz = (double)ok_hz,
                  .product_sink = (int)product ? "rec" : nullptr});
    (void)t; (void)frame;
    const int m = mode;
    const long long run = xi::run_id();

    XI_STEP("取像");
    xi::show("exposure_us", 1200);
    xi::show("img", gray(0));

    std::array<double, 3> widths{6.01, (m == 1 || m == 3) ? 6.31 : 6.05, 5.97};
    if (m == 4 && (run % 2) == 1) widths[1] = 6.31;
    int slot_i = 0;
    for (auto& w : xi::each("slot", widths)) {
        XI_STEP("定位");
        xi::show("roi", gray(slot_i + 1));
        XI_STEP("量測");
        if (m == 2 && slot_i == 0) throw std::runtime_error("deliberate step fault");
        xi::show("score", 0.9 + 0.01 * slot_i);
        xi::check("寬度", w, xi::in_range(5.8, 6.2), {.code = 2});
        ++slot_i;
    }

    qa_report_step();
    if (m == 3) xi::ok(1, "script says OK");
}
