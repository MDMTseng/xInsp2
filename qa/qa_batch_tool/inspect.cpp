// qa_batch_tool: the inspection tools/xi_batch.py drives in qa_batch_tool/driver.py.
//
// Per injected frame (cmd:run frame_path + meta):
//   1. gray-convert the "frame" image and count blobs with blob_analysis;
//   2. hand a capture pack (origin inherited from the trigger) to record_save,
//      which must refuse it as non_live; with meta live_control=1 the capture
//      is built WITHOUT the inherited origin (absent = live), so record_save
//      must save it: the positive control that proves the refusal is the
//      origin rule and not a broken writer;
//   3. push one expose pack on channel "batch" ($seq = run id) carrying an
//      xi.report/1 `report` entry (blob_count with min/max tolerances, fg_px)
//      plus the record_save ack and the $file/$label the trigger carried;
//   4. verdict: OK for 1..3 blobs, NG otherwise.
// A $file under "slow/" sleeps 1.5 s first (the per-item timeout leg).
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_mp_build.hpp>

#include <chrono>
#include <cstdio>
#include <string>
#include <thread>
#include <vector>

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    auto tp = t.pack();
    if (!tp) { xi::ng(9, std::string(tp.fault_reason().value_or("no pack")).c_str()); return; }
    if (tp.get_str("$file").value_or("").starts_with("slow/"))
        std::this_thread::sleep_for(std::chrono::milliseconds(1500));
    auto img = tp.image_blob("frame");
    if (!img || img->dt != "u8") { xi::ng(9, "no u8 frame image"); return; }

    const int W = img->width, H = img->height, C = img->channels;
    std::vector<uint8_t> gray((size_t)W * H);
    long long fg = 0;
    for (size_t i = 0; i < gray.size(); ++i) {
        gray[i] = img->payload[i * (size_t)C];
        if (gray[i] > 128) ++fg;
    }

    xi::ScriptPackBuilder b;
    b.add_image_blob("frame", W, H, 1, "u8", gray.data(), (int64_t)W * H);
    auto det = xi::use("det").process(b.seal());
    if (!det.valid() || det.is_fault()) { xi::ng(9, "blob_analysis fault"); return; }
    const long long count = det.get_i64("blob_count").value_or(-1);

    // ---- record_save: injected input must never be archived ---------------
    const bool live_control = tp.get_i64("live_control").value_or(0) == 1;
    xi::ScriptPackBuilder cb;
    if (!live_control) cb.inherit_origin(tp);
    cb.add_str("$channel", "rec");
    cb.add_i64("$seq", (int64_t)xi::run_id());
    cb.add_i64("blob_count", count);
    auto ack = xi::use("rec").process(cb.seal());
    const bool saved = ack.get_bool("saved").value_or(false);
    const std::string reason(ack.get_str("reason").value_or(""));

    // ---- report + expose --------------------------------------------------
    const bool ok = count >= 1 && count <= 3;
    xi::mp::Doc doc;
    {
        auto rep = doc.root_map();
        {
            auto st = rep.open_map("status");
            st.add("state", ok ? "ok" : "ng").add("value", (int64_t)1).add("msg", "");
            st.close();
        }
        {
            auto d = rep.open_map("data");
            {
                auto bc = d.open_map("blob_count");
                bc.add("value", (int64_t)count).add("min", (int64_t)1).add("max", (int64_t)3);
                bc.close();
            }
            d.add("fg_px", (int64_t)fg);
            d.close();
        }
        rep.close();
    }
    xi::ScriptPackBuilder e;
    e.inherit_origin(tp);
    e.add_str("$channel", "batch");
    e.add_i64("$seq", (int64_t)xi::run_id());
    e.add_mp("report", doc.bytes().data(), doc.bytes().size());
    e.add_str("file", tp.get_str("$file").value_or(""));
    e.add_str("label", tp.get_str("$label").value_or(""));
    e.add_bool("rec_saved", saved);
    e.add_str("rec_reason", reason);
    xi::use("expose").push(e.seal());

    char msg[160];
    std::snprintf(msg, sizeof msg, "blobs=%lld fg=%lld saved=%d", count, fg, saved ? 1 : 0);
    if (ok) xi::ok(1, msg);
    else    xi::ng(1, msg);
}
