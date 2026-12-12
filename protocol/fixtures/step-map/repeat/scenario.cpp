#include <xi/xi_step.hpp>

// Occurrence ~k: a retry loop, and a helper called twice from one scope and
// once per iteration of another (one site, two scopes).
static void helper(double v) {
  XI_STEP("共用");
  xi::show("v", v);
}

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN({.level = xi::trace::full});
  (void)frame;
  const auto scores = t.nums("scores");
  for (size_t attempt = 0; attempt < scores.size(); ++attempt) {
    XI_STEP("對位");                           // ~1, ~2, ~3 (marker-in-loop)
    xi::show("score", scores[attempt]);
    if (scores[attempt] > 0.9) break;
  }
  helper(1);
  helper(2);                                   // 共用~2
  for (auto& v : xi::each("slot", t.nums("slots"))) {
    helper(v);                                 // slot[i]/共用 (same site, scope slot)
  }
  XI_STEP("結束");
  xi::check("對位成功", scores.back() > 0.9, {.code = 7});
}
