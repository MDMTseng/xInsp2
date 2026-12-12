// report_step.hpp — a project header #included by inspect.cpp, so the trace
// (site file "report_step.hpp") and the extension's static scan cover a marker
// outside the main file (contract §1: the site, not the path, is the identity).
// Lines matter: driver.py and vscode-extension/test/step_map_sources.test.mjs
// assert the "回報" marker sits on line 9 of this file.
#pragma once

inline void qa_report_step() {
    XI_STEP("回報");
    // XI_STEP("commented out") — the scanner must ignore this one
}
