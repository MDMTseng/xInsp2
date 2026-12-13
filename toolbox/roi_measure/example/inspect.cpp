// Replay the testset in order. Teach once on the first frame.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_mp_build.hpp>
#include <xi/xi_result.hpp>
#include <cstdio>

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    if (!t.is_active()) {
        xi::ScriptPackBuilder tick;
        tick.add_i64("tick",1);
        xi::use("src").process(tick.seal());
        xi::result(0,"pumped src");
        return;
    }
    auto src = t.pack();
    auto im = src.image_blob("frame");
    if (src.is_fault() || !im || im->channels != 1 || im->dt != "u8") {
        xi::ng(1,"invalid source frame");
        return;
    }
    int index = int(src.get_i64("index").value_or(-1));
    auto add_camera = [&](xi::ScriptPackBuilder& b) {
        b.inherit_origin(src);
        // A second image makes accidental reads of the default key visible.
        const uint8_t dark = 0;
        b.add_image_blob("frame",1,1,1,"u8",&dark,1);
        b.add_image_blob("cam2",im->width,im->height,1,"u8",im->payload.data(),im->payload.size());
    };
    xi::ScriptPackBuilder image;
    add_camera(image);
    auto input = image.seal();
    auto pose = xi::use("locator").process(input);
    if (index == 0) {
        if (pose.is_fault() && pose.fault_reason() != "not_taught") {
            xi::ng(2,"bad teach frame");
            return;
        }
        auto reply = xi::use("locator").exchange(R"({"command":"teach","ref":"image0"})");
        if (reply != R"({"ok":true})") { xi::ng(2,"teach failed"); return; }
        pose = xi::use("locator").process(input);
    }
    if (index == 3 && pose.fault_reason() == "no_blob" && !pose.get_mp("pose/part/to_cur")) {
        xi::ok(1,"blank no_blob");
        return;
    }
    if (!pose.valid() || pose.is_fault() || !pose.get_bool("pose/part/ok").value_or(false)) {
        xi::ng(3,"locate failed");
        return;
    }

    // Bind this named pose beside the image from the same trigger.
    xi::ScriptPackBuilder joined;
    add_camera(joined);
    joined.add_mp("pose/part/to_cur",pose.get_mp("pose/part/to_cur").value());
    joined.add_str("pose/part/ref",pose.get_str("pose/part/ref").value());
    joined.add_str("pose/part/target",pose.get_str("pose/part/target").value());
    joined.add_f64("pose/part/score",pose.get_f64("pose/part/score").value());
    joined.add_bool("pose/part/ok",true);
    auto tracked = xi::use("tracked").process(joined.seal());
    auto fixed = xi::use("fixed").process(input);
    auto bytes = tracked.get_mp("report");
    if (tracked.is_fault() || fixed.is_fault() || !bytes) {
        xi::ng(4,"measurement failed");
        return;
    }
    xi::mp::MapReader report(bytes->data(),bytes->size());
    auto data = report.map("data");
    if (report.map("status").str("state") != "ok" ||
        data.f64("mean") != tracked.get_f64("mean") ||
        data.f64("min") != tracked.get_f64("min") ||
        data.f64("max") != tracked.get_f64("max") ||
        tracked.get_mp("plet/xi.overlay/draw")) {
        xi::ng(5,"unexpected measurement report");
        return;
    }
    char msg[128];
    std::snprintf(msg,sizeof msg,"item %d tracked=%.2f fixed=%.2f min=%.2f max=%.2f",
        index,tracked.get_f64("mean").value(),fixed.get_f64("mean").value(),
        tracked.get_f64("min").value(),tracked.get_f64("max").value());
    xi::ok(1,msg);
}
