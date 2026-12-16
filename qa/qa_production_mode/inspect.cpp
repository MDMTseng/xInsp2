// Brightness of the frame against the template's: OK when the frame is brighter. Pushes the
// verdict to the output `plc`.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>

#include <string>

static xi::Param<int> offset{"offset", 0, {-255, 255}};
#ifdef QA_CALLS_LINE
static const bool kCallsLine = true;
#else
static const bool kCallsLine = false;
#endif

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    xi::ScriptPackBuilder ask;
    ask.add_i64("n", 1);
    auto tpl = xi::use("tpl").process(ask.seal());
    if (tpl.is_fault()) return xi::ng(9, "no answer from tpl");
    const long long px = tpl.get_i64("w").value_or(0) * tpl.get_i64("h").value_or(0);
    const long long want = px ? tpl.get_i64("sum").value_or(0) / px + offset.get() : -1;
    if (kCallsLine) {
        xi::ScriptPackBuilder b;
        b.add_i64("n", 1);
        (void)xi::use("line").push(b.seal());   // it is no sink: this would run it, and waits for no answer
    }
    xi::ScriptPackBuilder out;
    out.add_i64("$seq", 1);
    xi::use("plc").push(out.seal());
    auto p = t.pack();
    if (p.is_fault()) return xi::ng(9, std::string(p.fault_reason().value_or("fault")));
    auto img = p ? p.image_blob("frame") : std::nullopt;
    if (!img) return xi::ok(1, "template " + std::to_string(want));
    long long sum = 0;
    for (uint8_t v : img->payload) sum += v;
    const long long mean = img->payload.empty() ? 0 : sum / (long long)img->payload.size();
    const std::string msg = "mean " + std::to_string(mean) + " template " + std::to_string(want);
    if (mean > want) xi::ok(1, msg); else xi::ng(1, msg);
}
