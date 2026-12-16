// qa_pack_walk — the three script-side pack READ surfaces beyond plain string
// gets, exercised PACK-ONLY in the live service (Gate P2 rows "generic
// producer-agnostic walk", "typed-schema reads", "cross-thread pack capture").
//
// mock_camera runs in PACK MODE (entries: seq:i64, gain:f64, acq:mp,
// frame:image 64x48x3 — gain is the ex-feedback closed-loop echo, see the decl). This
// script never names xi::Record; observability is the run_result verdict plane
// alone (pack-only end to end). Per pack it proves:
//
//   1. GENERIC WALK — for_each visits exactly the four entries with the right
//      ABI tags (XI_PACK_TAG_I64 / _F64 / _MP / _BLOB), the
//      same producer-agnostic enumeration expose/record_save do host-side, in
//      script hands.
//   2. TYPED-SCHEMA READS — ScriptTypedPack over a declared keyset returns the
//      same values as the string-keyed reads (the _keys.h consumption pattern,
//      previously shown only in the manual examples/pack_pilot).
//   3. CROSS-THREAD CAPTURE — a ScriptPack copied BY VALUE into a worker thread
//      stays valid (its keepalive holds the pack + pool buffers), per the
//      lifetime contract in xi_use.hpp; worker and inspect-thread checksums of
//      the pixel buffer must agree.
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <array>
#include <cstdio>
#include <future>
#include <string>
#include <string_view>

// The declared keyset of mock_camera's pack contract (contract/plugins/
// mock_camera.decl.json): slot order fixes key spelling at compile time.
struct CamPack {
    static constexpr std::array<std::string_view, 3> keys = { "seq", "gain", "frame" };
    enum : int { kSeq, kGain, kFrame };
};

static long long checksum(const xi::ImageBlobView& img) {
    long long sum = 0;
    for (size_t i = 0; i < img.payload.size(); i += 97) sum += img.payload[i];
    return sum;
}

XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    if (!t.is_active()) return;

    auto f = t.pack();
    if (!f.valid()) return;                                  // no pack on this tick → NA

    // 1. generic producer-agnostic walk.
    int n = 0;
    std::string keys;
    bool tags_ok = true;
    f.for_each([&](std::string_view k, int32_t tag) {
        ++n;
        if (!keys.empty()) keys += ',';
        keys.append(k);
        if (k == "seq"   && tag != XI_PACK_TAG_I64)  tags_ok = false;
        if (k == "gain"  && tag != XI_PACK_TAG_F64)  tags_ok = false;
        if (k == "acq"   && tag != XI_PACK_TAG_MP)   tags_ok = false;
        // "frame" is an "xi/image" self-describing blob (spec 30); the raw walk
        // tag is XI_PACK_TAG_BLOB, read via image_blob (the @4 blob path).
        if (k == "frame" && tag != XI_PACK_TAG_BLOB) tags_ok = false;
    });

    // 2. typed-schema reads agree with the string-keyed reads.
    auto typed = f.typed<CamPack>();
    int64_t seq_str   = f.get_i64("seq").value_or(-1);
    int64_t seq_typed = typed.get_i64<CamPack::kSeq>().value_or(-2);
    double  gain_str   = f.get_f64("gain").value_or(-1.0);
    double  gain_typed = typed.get_f64<CamPack::kGain>().value_or(-2.0);
    auto    img_typed = typed.image_blob<CamPack::kFrame>();

    // 3. cross-thread capture: ScriptPack by value into a worker thread.
    auto fut = std::async(std::launch::async, [f]() -> long long {
        auto img = f.image_blob("frame");             // read on the WORKER thread
        return img ? checksum(*img) : -1;
    });
    long long worker_sum = fut.get();
    long long local_sum  = -1;
    if (auto img = f.image_blob("frame")) local_sum = checksum(*img);

    bool xthread_ok = worker_sum >= 0 && worker_sum == local_sum;
    bool pass = n == 4 && tags_ok && seq_str >= 0 && seq_str == seq_typed &&
                gain_str > 0.0 && gain_str == gain_typed &&
                img_typed && img_typed->channels == 3 && xthread_ok;

    char msg[192];
    std::snprintf(msg, sizeof msg,
                  "walk n=%d keys=%s tags=%d seq=%lld typed=%lld gain=%.3f "
                  "gtyped=%.3f xthread=%d",
                  n, keys.c_str(), tags_ok ? 1 : 0,
                  (long long)seq_str, (long long)seq_typed,
                  gain_str, gain_typed, xthread_ok ? 1 : 0);
    if (pass) xi::ok(1, msg);
    else      xi::ng(1, msg);
}
