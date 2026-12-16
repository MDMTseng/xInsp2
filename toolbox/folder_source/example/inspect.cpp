// folder_source example — run a labelled testset through an inspection.
//
// `src` reads assets/testsets/demo (an xi.testset/1 asset: plain images plus
// testset.json) and emits one injected frame per item. Each pack carries the
// image under `frame` and three correlation entries:
//
//   $origin  "inject"   — not a production frame; sinks and counters skip it
//   $file    "ng/part_02.png" — which item this is
//   $label   "NG"       — what the testset says the answer should be
//
// The "inspection" here is deliberately tiny: count pixels brighter than 200
// and call the part NG when there are more than 20. The script then compares
// its own verdict with $label, which is the whole point of a testset.
//
// folder_source is a PULL source, like record_replay: a timer run pumps its
// pack door, and the emitted item arrives as the next (active) trigger run.
// With `loop: false` the pump becomes a no-op after the last item.
//
// Try it: open the `src` instance UI, click an item to re-run just that one,
// or edit testset.json (change a label) and press Rescan.
//
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>

#include <cstdio>
#include <string>

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;

    if (!t.is_active()) {
        xi::ScriptPackBuilder pump;
        pump.add_i64("tick", 1);              // an EMPTY pack never reaches the door
        if (xi::use("src").process(pump.seal()).is_fault()) { xi::ng(2, "src did not take the tick"); return; }
        xi::result(0, "pumped src — the next item arrives as the next trigger");
        return;
    }

    auto p = t.pack();
    if (!p.valid()) { xi::ng(2, "active trigger with no pack"); return; }

    const std::string file   = std::string(p.get_str("$file").value_or("?"));
    const std::string label  = std::string(p.get_str("$label").value_or("-"));
    const std::string origin = std::string(p.get_str("$origin").value_or("live"));
    const long long   index  = (long long)p.get_i64("index").value_or(-1);

    // A missing or undecodable item still arrives, as a $fault pack carrying
    // the same $file / $label — report it against the item instead of guessing.
    if (p.is_fault()) {
        char msg[256];
        std::snprintf(msg, sizeof msg, "item index=%lld file=%s fault=%s", index,
                      file.c_str(), std::string(p.fault_reason().value_or("?")).c_str());
        xi::ng(3, msg);
        return;
    }

    auto img = p.image_blob("frame");
    if (!img || img->channels != 1) { xi::ng(2, "expected a 1-channel frame"); return; }

    long long bright = 0;
    for (uint8_t v : img->payload) bright += v > 200;
    const std::string verdict = bright > 20 ? "NG" : "OK";
    const bool match = verdict == label;

    char msg[256];
    std::snprintf(msg, sizeof msg,
                  "item index=%lld file=%s label=%s verdict=%s bright=%lld origin=%s match=%d",
                  index, file.c_str(), label.c_str(), verdict.c_str(), bright,
                  origin.c_str(), match ? 1 : 0);
    if (match) xi::ok(1, msg);
    else       xi::ng(1, msg);
}
