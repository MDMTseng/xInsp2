// inspect_steps.hpp — a project header #included by inspect.cpp, so the step
// trace (and the extension's static scan) covers markers outside the main file.
// Lines matter: the driver and vscode-extension/test/step_map.test.mjs assert
// the "helper" marker sits on line 9 of this file.
#pragma once
#include <xi/xi_step.hpp>

inline void qa_helper_step() {
    XI_STEP("helper");
    // XI_STEP("commented out") — the scanner must ignore this one
}
