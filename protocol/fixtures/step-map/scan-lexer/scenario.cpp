#include <xi/xi_step.hpp>

XI_INSPECT_ENTRY(t, frame) {
  XI_TRACE_RUN();
  XI_STEP("a");
  auto j = R"json({"k": "}"})json";      // raw string holding a brace
  int n = 1'000'000; char q = '{';       // digit separators, char literal
  // a comment with a continuation \
  XI_STEP("hidden by continuation");
  /* XI_STEP("in block comment") { */
  auto s = "XI_STEP(\"in string\") {";
#if 0
  XI_STEP("disabled");
  if (x) {
#endif
  XI_STEP("\xE5\x88\xA4\xE5\xAE\x9A");    // escaped UTF-8 = 判定
  XI_STEP("ab" "cd");                     // concatenation = abcd
  XI_STEP(u8"寬字元");                    // does not compile under C++20
  XI_STEP(name);                          // not a literal
  XI_STEP(
      "multi");
}
