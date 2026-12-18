//
// cap_ui_egress_test.cpp — the LIVE-UI egress pipeline (spec 31 / docs/internals/
// ui-egress.md) end to end against the THREE REAL built DLLs through the REAL
// capability plane:
//
//     push -> xi.ui.egress (ui_egress: latest-wins slot + timer flusher)
//          -> xi.jpeg.encode (imgcodec: the encoder)
//          -> xi.ui.sink     (expose: byte-blind store + subscription gate)
//
// It pins the runtime the e2e python driver (qa/qa_ui_egress) cannot make
// deterministic — the LRU/slot semantics — WITHOUT reaching into egress internals
// (they are private in the .cpp): everything is observed through egress's "stats"
// exchange and expose's "get"/"subscribe" exchange, exactly as a real host would.
//
// The flusher is a TIMER thread, so the one non-determinism is WHEN a flush fires.
// egress's flusher flushes strictly every 1000/fps ms (a push does NOT force an
// early flush — the wake CV predicate only fires on shutdown), so a LOW fps gives
// a wide, race-free window to stage a burst between flushes; every wait polls the
// "flushes" counter to a boundary rather than sleeping a fixed time.
//
// Proven, all deterministic:
//   * full path: a subscribed channel's push is encoded ONCE and lands as a stored
//     frame in expose (found via "get").
//   * NO SUBSCRIBER -> ZERO ENCODE: a push to an unsubscribed channel drops at the
//     probe (dropped_no_sub++), encodes does NOT move, expose stores nothing.
//   * DEDUP: the same content flushed again is an LRU hit (dedup_hits++), encodes
//     PINNED — the "encodes vs dedup_hits" proof.
//   * LATEST-WINS: a burst of distinct frames between two flushes collapses to the
//     LAST one only — the two superseded frames do ZERO encode work, and the last
//     (pre-warmed into the LRU) resolves as a dedup hit.
//   * LRU EVICTION: 40 distinct contents, lru_max 32 -> lru_entries caps at 32.
//   * teardown: both providers unregister; pack-registry balance.
//
// Host role exactly like cap_imgcodec_test: ImagePool host_api + install_pack_abi
// + install_cap_plane; each factory runs under a pre-allocated owner scope the
// adapter adopts (the PM create path).
//
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_abi.h>
#include <xi/xi_cap_abi.hpp>
#include <xi/xi_cabi_adapter.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_instance.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_seh.hpp>
#include <xi/xi_binary_sink.hpp>   // capture expose's broadcast (run-tag section)
#include <xi/xi_mp.hpp>
#include "../../pluginlets/live-view/live_view.hpp"
#include "../../pluginlets/overlay/overlay.hpp"

// LoadLibraryA/GetProcAddress/HMODULE/GetLastError for make_instance below:
// real <windows.h> on Windows, dlopen/dlsym shim on POSIX (same names).
#include <xi/xi_dynlib.hpp>

#include <algorithm>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <functional>
#include <mutex>
#include <memory>
#include <string>
#include <thread>
#include <vector>

#ifndef UI_EGRESS_DLL_PATH
#define UI_EGRESS_DLL_PATH "ui_egress/xi-ui_egress.dll"
#endif
#ifndef IMGCODEC_DLL_PATH
#define IMGCODEC_DLL_PATH "imgcodec/xi-imgcodec.dll"
#endif
#ifndef EXPOSE_DLL_PATH
#define EXPOSE_DLL_PATH "expose/xi-expose.dll"
#endif

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::fprintf(stderr, "\n[section] %s\n", name)

// Minimal "key":int scan over a flat stats/ack JSON (the cap_imgcodec_test idiom).
static int jint(const std::string& s, const char* key) {
    std::string pat = std::string("\"") + key + "\"";
    auto p = s.find(pat);
    if (p == std::string::npos) return -12345;
    p = s.find(':', p);
    if (p == std::string::npos) return -12345;
    return std::atoi(s.c_str() + p + 1);
}
static bool jfound_true(const std::string& s) {
    return s.find("\"found\":true") != std::string::npos;
}

// Load a plugin DLL, run its factory under an owner scope, wrap it in the host
// adapter, and register it (the exact PM create path cap_imgcodec_test uses).
static std::shared_ptr<xi::CAbiInstanceAdapter>
make_instance(const char* dll_path, const char* iname, const char* pname,
              const xi_host_api* host) {
    HMODULE dll = LoadLibraryA(dll_path);
    if (!dll) {
        std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", dll_path, GetLastError());
        return nullptr;
    }
    auto create = reinterpret_cast<xi::PluginInfo::CFactoryFn>(
        GetProcAddress(dll, "xi_plugin_create"));
    if (!create) { std::fprintf(stderr, "FAIL: no xi_plugin_create in %s\n", dll_path); return nullptr; }
    xi::ImagePoolOwnerScope scope;
    void* raw = scope.run_factory([&] { return create(host, iname); });
    if (!raw) { std::fprintf(stderr, "FAIL: factory(%s) returned null\n", pname); return nullptr; }
    auto inst = std::make_shared<xi::CAbiInstanceAdapter>(
        iname, pname, dll, raw, /*reentrant=*/true, /*max_conc=*/0);
    inst->adopt_owner_id(scope.release());
    xi::InstanceRegistry::instance().add(inst);
    return inst;
}

// A deterministic, content-distinct 16x16 gray image keyed by `seed`.
static std::vector<uint8_t> gen(int seed) {
    constexpr int W = 16, H = 16;
    std::vector<uint8_t> px((size_t)W * H);
    for (int y = 0; y < H; ++y)
        for (int x = 0; x < W; ++x)
            px[(size_t)y * W + x] = (uint8_t)((x * 7 + y * 13 + seed * 101) & 0xFF);
    return px;
}

static xi_pack_handle build_push(const xi_pack_v1* pk, const char* chan,
                                 const std::vector<uint8_t>& px) {
    xi_pack_builder b = pk->builder_new();
    pk->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
    xi::add_u8_image(xi::pack_v4_iface(), b, "image", 16, 16, 1, px.data());
    return pk->builder_seal(b);
}
static void push(const xi_cap_v1* cap, const xi_pack_v1* pk, xi_pack_handle req) {
    xi_pack_handle out = XI_PACK_NULL;
    cap->call("xi.ui.egress", req, &out);
    if (out != XI_PACK_NULL) pk->release(out);
}

static std::string stats(xi::CAbiInstanceAdapter* egr) {
    return egr->exchange("{\"command\":\"stats\"}");
}
// Poll a stats counter until it reaches >= target (or time out); returns the last
// value read. Used to wait for a flush boundary without a fixed sleep.
static int wait_stat(xi::CAbiInstanceAdapter* egr, const char* key, int target, int timeout_ms) {
    int v = jint(stats(egr), key);
    for (int waited = 0; v < target && waited < timeout_ms; waited += 5) {
        std::this_thread::sleep_for(std::chrono::milliseconds(5));
        v = jint(stats(egr), key);
    }
    return v;
}

int main() {
    std::printf("[test] xi.ui.egress — the live-UI pipeline across ui_egress + imgcodec + expose\n");
    xi::install_seh_translator();

    static xi_host_api host = xi::ImagePool::make_host_api();
    xi::install_pack_abi();
    xi::install_cap_plane();
    const auto* pk  = static_cast<const xi_pack_v1*>(host.get_interface("xi.pack", 1));
    const auto* cap = static_cast<const xi_cap_v1*>(host.get_interface("xi.cap", 1));
    CHECK(pk && cap);
    if (!pk || !cap) return 1;
    const size_t frames_baseline = xi::PackRegistry::instance().live_frames();

    SECTION("load the three real DLLs; providers register on create");
    auto codec  = make_instance(IMGCODEC_DLL_PATH,  "codec",  "imgcodec",  &host);
    auto expose = make_instance(EXPOSE_DLL_PATH,    "expose", "expose",    &host);
    auto egress = make_instance(UI_EGRESS_DLL_PATH, "egress", "ui_egress", &host);
    CHECK(codec && expose && egress);
    if (!codec || !expose || !egress) return 1;
    CHECK(cap->available("xi.jpeg.encode") == 1);
    CHECK(cap->available("xi.ui.sink") == 1);
    CHECK(cap->available("xi.ui.egress") == 1);
    // A LOW flush rate → a wide, race-free window to stage a burst between flushes.
    CHECK(egress->set_def("{\"fps\":5}"));
    { std::string s = stats(egress.get());
      CHECK(jint(s, "encodes") == 0);
      CHECK(jint(s, "registered") == 1 || s.find("\"registered\":true") != std::string::npos); }

    // expose subscribes to ui/x only (ui/nosub deliberately left unsubscribed).
    expose->exchange("{\"command\":\"subscribe\",\"channels\":[\"ui/x\"]}");

    const std::vector<uint8_t> A = gen(1), X = gen(2), Y = gen(3);

    SECTION("live-view unsubscribed publish cost");
    {
        xi::pluginlet::LiveView view(&host, "ui/nosub");
        xi::Image img(1920, 1080, 1);
        constexpr int runs = 100;
        const auto start = std::chrono::steady_clock::now();
        for (int i = 0; i < runs; ++i) view.publish(img);
        const auto elapsed = std::chrono::steady_clock::now() - start;
        std::printf("live-view 1080p unsubscribed %.3f us/run\n",
                    std::chrono::duration<double, std::micro>(elapsed).count() / runs);
        CHECK(view.stats().suspended == runs);
        CHECK(view.hashes() == 0 && view.stats().derived == 0);
        int reads = 0;
        CHECK(!view.publish_lazy([&] {
            ++reads;
            return xi::pluginlet::LiveView::Input{img};
        }));
        CHECK(reads == 0);

        static std::vector<uint8_t> frame;
        xi::binary_sink() = [](const void* data, int len) {
            auto bytes = static_cast<const uint8_t*>(data);
            frame.assign(bytes, bytes + len);
        };
        xi::pluginlet::LiveView watched(&host, "ui/x", 80, 64);
        CHECK(watched.publish(img));
        CHECK(frame.size() > 4 && std::memcmp(frame.data(), "XEX1", 4) == 0);
        if (frame.size() > 4) {
            xi::mp::Reader r(frame.data() + 4, frame.size() - 4);
            xi::mp::Element e;
            bool scaled = false;
            while (r.next(e) == xi::mp::Status::Ok) {
                if (e.kind == xi::mp::Kind::Float && e.d == 64.0 / 1920) scaled = true;
            }
            CHECK(scaled);
        }
        frame.clear();
        CHECK(watched.publish(img));
        CHECK(frame.empty());
        CHECK(watched.hashes() == 2 && watched.stats().derived == 1 && watched.stats().deduped == 1);

        // publish_values: a failed run -> a frame with only the extras (no image),
        // next seq, and the next unchanged image is RESENT (dedup invalidated).
        xi::mp::Writer mw;
        mw.map(2); mw.key("status"); mw.str("ng"); mw.key("reason"); mw.str("no blob above 40 px");
        const std::vector<uint8_t> meta = mw.take();
        const xi::pluginlet::LiveView::Extra ex[] = {{"plet/xi.overlay/meta", XI_PACK_TAG_MP, &meta},
                                                     {"skipped", XI_PACK_TAG_MP, nullptr}};
        auto has = [&](std::string_view s) {
            return std::search(frame.begin(), frame.end(), s.begin(), s.end()) != frame.end();
        };
        CHECK(watched.publish_values(ex, 2));
        CHECK(frame.size() > 4 && std::memcmp(frame.data(), "XEX1", 4) == 0);
        CHECK(has("plet/xi.overlay/meta") && has("no blob above 40 px"));
        CHECK(!has("jpeg") && !has("skipped") && !has("crop"));
        frame.clear();
        CHECK(!watched.publish_values(ex + 1, 1));        // nothing to send
        CHECK(frame.empty());
        CHECK(watched.publish(img));                       // same pixels, sent again
        CHECK(!frame.empty() && has("crop"));
        CHECK(watched.stats().derived == 2);
        // publish_overlay_values: builds the overlay only while watched
        frame.clear();
        int built = 0;
        CHECK(watched.publish_overlay_values<xi::pluginlet::Overlay>([&](auto& o) {
            ++built; o.status(xi::pluginlet::St::na, "camera timeout");
        }));
        CHECK(built == 1 && has("camera timeout"));
        // publish_overlay: input image from a pack + overlay, $origin forwarded
        frame.clear();
        {
            xi::PackOut po(pk, xi::pack_v4_iface());
            const std::vector<uint8_t> px(32 * 16, 77);
            auto d = xi::u8_image_desc(32, 16, 1);
            CHECK(po.blob("cam", d.data(), int32_t(d.size()), px.data(), int64_t(px.size())));
            po.str("$origin", "cam-A");
            auto ph = po.seal();
            xi::PackIn pin(pk, ph, xi::pack_v4_iface());
            CHECK(watched.publish_overlay<xi::pluginlet::Overlay>(pin, "cam", [&](auto& o) {
                o.layer("r", "R").target(xi::pluginlet::LiveView::kImage, 32, 16);
                o.rect("1", "bbox", "r", 1, 1, 4, 4);
            }));
            CHECK(has("cam-A") && has("plet/xi.overlay/draw") && has("crop"));
            // not an image / missing key: nothing built, nothing sent
            frame.clear();
            int nb = 0;
            CHECK(!watched.publish_overlay<xi::pluginlet::Overlay>(pin, "$origin", [&](auto&) { ++nb; }));
            CHECK(!watched.publish_overlay<xi::pluginlet::Overlay>(pin, "nope", [&](auto&) { ++nb; }));
            CHECK(nb == 0 && frame.empty());
            pk->release(ph);
        }
        {
            // RGBA (4 channels): previewed as RGB (alpha dropped into a copy);
            // gray+alpha (2 channels) is refused before anything is built
            frame.clear();
            xi::PackOut po(pk, xi::pack_v4_iface());
            std::vector<uint8_t> rgba(16 * 8 * 4);
            for (size_t i = 0; i < rgba.size(); i += 4) { rgba[i] = 200; rgba[i + 1] = 100; rgba[i + 2] = 50; rgba[i + 3] = 0; }
            const std::vector<uint8_t> ga(16 * 8 * 2, 90);
            auto d4 = xi::u8_image_desc(16, 8, 4), d2 = xi::u8_image_desc(16, 8, 2);
            CHECK(po.blob("rgba", d4.data(), int32_t(d4.size()), rgba.data(), int64_t(rgba.size())));
            CHECK(po.blob("ga", d2.data(), int32_t(d2.size()), ga.data(), int64_t(ga.size())));
            auto ph = po.seal();
            xi::PackIn pin(pk, ph, xi::pack_v4_iface());
            CHECK(watched.publish_overlay<xi::pluginlet::Overlay>(pin, "rgba", [&](auto& o) {
                o.layer("r", "R").target(xi::pluginlet::LiveView::kImage, 16, 8);
            }));
            CHECK(has("crop") && has("plet/xi.overlay/meta"));
            frame.clear();
            int nb = 0;
            CHECK(!watched.publish_overlay<xi::pluginlet::Overlay>(pin, "ga", [&](auto&) { ++nb; }));
            CHECK(nb == 0 && frame.empty());
            pk->release(ph);
        }
        {
            // a non-u8 blob is refused (never viewed as u8 or adopted into the encoder)
            frame.clear();
            xi::PackOut po(pk, xi::pack_v4_iface());
            const std::vector<uint16_t> px16(8 * 8, 1000);
            xi::mp::Writer d;
            d.map(5); d.key("t"); d.str("xi/image"); d.key("w"); d.int_(8); d.key("h"); d.int_(8); d.key("c"); d.int_(1);
            d.key("dt"); d.str("u16");
            auto desc = d.take();
            CHECK(po.blob("cam16", desc.data(), int32_t(desc.size()), px16.data(), int64_t(px16.size() * 2)));
            auto ph = po.seal();
            xi::PackIn pin(pk, ph, xi::pack_v4_iface());
            int nb = 0;
            CHECK(!watched.publish_overlay<xi::pluginlet::Overlay>(pin, "cam16", [&](auto&) { ++nb; }));
            CHECK(nb == 0 && frame.empty());
            pk->release(ph);
        }
        // THREADING: another lane publishing meanwhile never waits; it drops + counts
        {
            const uint64_t before = watched.busy_drops();
            bool other_sent = true, other_img = true;
            CHECK(watched.publish_overlay_values<xi::pluginlet::Overlay>([&](auto& o) {
                std::thread lane([&] {
                    other_sent = watched.publish_values(ex, 1);
                    other_img = watched.publish(img);
                });
                lane.join();                               // would deadlock if it blocked
                o.status(xi::pluginlet::St::na, "busy test");
            }));
            CHECK(!other_sent && !other_img && watched.busy_drops() == before + 2);
        }
        xi::binary_sink() = nullptr;
        CHECK(!view.publish_values(ex, 1));                // unsubscribed: dropped
        built = 0;
        CHECK(!view.publish_overlay_values<xi::pluginlet::Overlay>([&](auto&) { ++built; }));
        CHECK(built == 0);
    }

    SECTION("full path: a subscribed push is encoded ONCE and stored in expose");
    {
        xi_pack_handle req = build_push(pk, "ui/x", A);
        push(cap, pk, req);
        pk->release(req);
        CHECK(wait_stat(egress.get(), "flushes", 1, 3000) >= 1);
        std::string s = stats(egress.get());
        CHECK(jint(s, "encodes") == 1);          // one real encode
        CHECK(jint(s, "dedup_hits") == 0);
        CHECK(jint(s, "dropped_no_sub") == 0);
        std::string g = expose->exchange("{\"command\":\"get\",\"channel\":\"ui/x\"}");
        CHECK(jfound_true(g));                    // the frame reached expose
    }

    SECTION("VIEWPORT RELAY (doc 37): the browser viewport rides the ui.sink probe reply");
    {
        // Probe xi.ui.sink for a channel; read back {subscribed, viewport?} — the
        // exact path the live-view pluginlet's LiveView::demand_() drives.
        auto probe = [&](const char* chan, int64_t& sub, std::string& vp) {
            xi_pack_builder b = pk->builder_new();
            pk->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
            xi_pack_handle req = pk->builder_seal(b), rsp = XI_PACK_NULL;
            cap->call("xi.ui.sink", req, &rsp);
            pk->release(req);
            sub = 0; vp.clear();
            if (rsp != XI_PACK_NULL) {
                pk->get_i64(rsp, "subscribed", &sub);
                const char* p = nullptr; int32_t n = 0;
                if (pk->get_str(rsp, "viewport", &p, &n) && p && n > 0) vp.assign(p, (size_t)n);
                pk->release(rsp);
            }
        };
        int64_t sub = 0; std::string vp;
        probe("ui/x", sub, vp);
        CHECK(sub == 1);
        CHECK(vp.empty());                          // subscribed, but no viewport reported yet

        // The UI widget reports the browser's on-screen viewport for the channel.
        expose->exchange("{\"command\":\"viewport\",\"channel\":\"ui/x\",\"x\":10,\"y\":20,\"w\":100,\"h\":50}");
        probe("ui/x", sub, vp);
        CHECK(sub == 1);
        CHECK(vp == "10,20,100,50");                 // relayed back verbatim on the next probe

        // An UNSUBSCRIBED channel REFUSES a viewport (nobody's watching -> meaningless),
        // so nothing is stored and its probe carries no viewport.
        std::string r = expose->exchange("{\"command\":\"viewport\",\"channel\":\"ui/nosub\",\"x\":1,\"y\":2,\"w\":3,\"h\":4}");
        CHECK(r.find("not subscribed") != std::string::npos);
        probe("ui/nosub", sub, vp);
        CHECK(sub == 0);
        CHECK(vp.empty());
    }

    SECTION("GENERIC control relay (doc 37): a NEW key needs no expose change");
    {
        // Read an arbitrary control key off the probe reply — the same path
        // live-view uses for "viewport", but for a key expose has never heard of.
        auto probe_key = [&](const char* chan, const char* key, std::string& out) {
            xi_pack_builder b = pk->builder_new();
            pk->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
            xi_pack_handle req = pk->builder_seal(b), rsp = XI_PACK_NULL;
            cap->call("xi.ui.sink", req, &rsp);
            pk->release(req);
            out.clear();
            if (rsp != XI_PACK_NULL) {
                const char* sp = nullptr; int32_t sn = 0;
                if (pk->get_str(rsp, key, &sp, &sn) && sp && sn > 0) out.assign(sp, (size_t)sn);
                pk->release(rsp);
            }
        };

        // A pluginlet expose knows nothing about sets its own key...
        expose->exchange("{\"command\":\"control\",\"channel\":\"ui/x\",\"key\":\"hist_bins\",\"value\":\"64\"}");
        std::string bins; probe_key("ui/x", "hist_bins", bins);
        CHECK(bins == "64");                       // relayed verbatim, byte-blind

        // ...and it coexists with viewport: BOTH keys ride the same probe reply.
        std::string vp2; probe_key("ui/x", "viewport", vp2);
        CHECK(vp2 == "10,20,100,50");

        // Latest-wins per key.
        expose->exchange("{\"command\":\"control\",\"channel\":\"ui/x\",\"key\":\"hist_bins\",\"value\":\"128\"}");
        probe_key("ui/x", "hist_bins", bins);
        CHECK(bins == "128");

        // A missing key is refused; an unsubscribed channel still stores nothing.
        std::string bad = expose->exchange("{\"command\":\"control\",\"channel\":\"ui/x\",\"value\":\"9\"}");
        CHECK(bad.find("missing key") != std::string::npos);
        expose->exchange("{\"command\":\"control\",\"channel\":\"ui/nosub\",\"key\":\"k\",\"value\":\"v\"}");
        std::string none; probe_key("ui/nosub", "k", none);
        CHECK(none.empty());

        // Unsubscribing drops EVERY control for the channel (no stale state).
        expose->exchange("{\"command\":\"unsubscribe\",\"channels\":[\"ui/x\"]}");
        expose->exchange("{\"command\":\"subscribe\",\"channels\":[\"ui/x\"]}");
        probe_key("ui/x", "hist_bins", bins);
        CHECK(bins.empty());
        probe_key("ui/x", "viewport", vp2);
        CHECK(vp2.empty());
    }

    SECTION("NO SUBSCRIBER -> ZERO ENCODE: an unsubscribed channel drops at the probe");
    {
        const int enc0 = jint(stats(egress.get()), "encodes");
        xi_pack_handle req = build_push(pk, "ui/nosub", A);
        push(cap, pk, req);
        pk->release(req);
        CHECK(wait_stat(egress.get(), "dropped_no_sub", 1, 3000) >= 1);
        std::string s = stats(egress.get());
        CHECK(jint(s, "encodes") == enc0);        // encodes did NOT move — zero work
        std::string g = expose->exchange("{\"command\":\"get\",\"channel\":\"ui/nosub\"}");
        CHECK(!jfound_true(g));                    // expose stored NOTHING for it
    }

    SECTION("DEDUP: the same content flushed again is an LRU hit, encodes PINNED");
    {
        const int enc0 = jint(stats(egress.get()), "encodes");
        const int ded0 = jint(stats(egress.get()), "dedup_hits");
        const int flu0 = jint(stats(egress.get()), "flushes");
        xi_pack_handle req = build_push(pk, "ui/x", A);   // identical content to test 1
        push(cap, pk, req);
        pk->release(req);
        CHECK(wait_stat(egress.get(), "flushes", flu0 + 1, 3000) >= flu0 + 1);
        std::string s = stats(egress.get());
        CHECK(jint(s, "encodes") == enc0);            // NO new encode
        CHECK(jint(s, "dedup_hits") >= ded0 + 1);     // served from the memo
        // The hit passed the IDENTITY WITNESS (second independent hash) — same
        // content is a hit, never misclassified as a collision.
        CHECK(jint(s, "dedup_collisions") == 0);
    }

    SECTION("LATEST-WINS: a burst between flushes collapses to the LAST frame only");
    {
        const int enc0 = jint(stats(egress.get()), "encodes");
        const int ded0 = jint(stats(egress.get()), "dedup_hits");
        const int flu0 = jint(stats(egress.get()), "flushes");
        // Stage X, Y (never-seen) then A (already in the LRU) with no wait — all
        // land in the one slot before the next flush, so only A survives.
        xi_pack_handle rx = build_push(pk, "ui/x", X);
        xi_pack_handle ry = build_push(pk, "ui/x", Y);
        xi_pack_handle ra = build_push(pk, "ui/x", A);
        push(cap, pk, rx);
        push(cap, pk, ry);
        push(cap, pk, ra);
        pk->release(rx); pk->release(ry); pk->release(ra);
        CHECK(wait_stat(egress.get(), "flushes", flu0 + 1, 3000) >= flu0 + 1);
        std::string s = stats(egress.get());
        CHECK(jint(s, "encodes") == enc0);            // X and Y did ZERO encode work
        CHECK(jint(s, "dedup_hits") >= ded0 + 1);     // the survivor (A, the LAST) hit
    }

    SECTION("CROSS-CHANNEL DEDUP: identical content on TWO channels encodes ONCE");
    {
        // A fresh content Z pushed to two SUBSCRIBED channels in the same flush
        // window: whichever the flusher reaches first encodes Z; the twin channel
        // resolves as an LRU hit — content identity is channel-independent, so
        // "identical content encodes once" holds ACROSS channels (spec 31).
        expose->exchange("{\"command\":\"subscribe\",\"channels\":[\"ui/y\"]}");
        const std::vector<uint8_t> Z = gen(7);        // never seen before
        const int enc0 = jint(stats(egress.get()), "encodes");
        const int ded0 = jint(stats(egress.get()), "dedup_hits");
        xi_pack_handle zx = build_push(pk, "ui/x", Z);
        xi_pack_handle zy = build_push(pk, "ui/y", Z);
        push(cap, pk, zx);
        push(cap, pk, zy);
        pk->release(zx); pk->release(zy);
        // Wait for the twin to be served from the memo (robust whether the two
        // channels flush in one cycle or two).
        CHECK(wait_stat(egress.get(), "dedup_hits", ded0 + 1, 3000) >= ded0 + 1);
        CHECK(jint(stats(egress.get()), "encodes") == enc0 + 1);   // encoded EXACTLY once
    }

    SECTION("LRU EVICTION: 40 distinct contents, lru_max 32 -> lru_entries caps at 32");
    {
        CHECK(egress->set_def("{\"fps\":120}"));      // fast flushes: one per distinct frame
        for (int i = 0; i < 40; ++i) {
            const int flu = jint(stats(egress.get()), "flushes");
            std::vector<uint8_t> d = gen(100 + i);     // distinct, never seen before
            xi_pack_handle req = build_push(pk, "ui/x", d);
            push(cap, pk, req);
            pk->release(req);
            wait_stat(egress.get(), "flushes", flu + 1, 3000);
        }
        std::string s = stats(egress.get());
        CHECK(jint(s, "lru_entries") == 32);          // bounded exactly at lru_max
    }

    SECTION("RAW PASSTHROUGH: encode=false ships the blob verbatim — zero encode, no LRU");
    {
        // The "this channel walks raw" knob (doc 31 route 1): with encode=false
        // the flusher bypasses dispatch AND the memo — the pushed self-describing
        // blob rides the wire as-is, so pull and push both see raw.
        CHECK(egress->set_def("{\"encode\":false}"));
        CHECK(egress->get_def().find("\"encode\":false") != std::string::npos);
        const int enc0 = jint(stats(egress.get()), "encodes");
        const int lru0 = jint(stats(egress.get()), "lru_entries");
        const std::vector<uint8_t> R = gen(55);        // never seen before
        xi_pack_handle req = build_push(pk, "ui/x", R);
        push(cap, pk, req);
        pk->release(req);
        CHECK(wait_stat(egress.get(), "raw_passthrough", 1, 3000) >= 1);
        std::string s = stats(egress.get());
        CHECK(jint(s, "encodes") == enc0);             // the codec was never touched
        CHECK(jint(s, "lru_entries") == lru0);         // and the memo not grown
        std::string g = expose->exchange("{\"command\":\"get\",\"channel\":\"ui/x\"}");
        CHECK(jfound_true(g));                          // the raw frame reached expose
        CHECK(egress->set_def("{\"encode\":true}"));    // restore for teardown parity
    }

    SECTION("RUN TAGS (Step Map D6): $seq/$key/run_uid/site ride the frame; one slot per key");
    {
        // Capture what expose broadcasts for a subscribed show channel.
        // The broadcast runs on egress's timer thread: guard the capture.
        static std::mutex sent_mu;
        static std::vector<std::vector<uint8_t>> sent;
        { std::lock_guard<std::mutex> lk(sent_mu); sent.clear(); }
        xi::binary_sink() = [](const void* d, int n) {
            const uint8_t* p = static_cast<const uint8_t*>(d);
            std::lock_guard<std::mutex> lk(sent_mu);
            sent.emplace_back(p, p + (n > 0 ? n : 0));
        };
        auto n_sent = [&] { std::lock_guard<std::mutex> lk(sent_mu); return sent.size(); };
        const char* chan = "xi.show:slot[1]/定位";
        expose->exchange(std::string("{\"command\":\"subscribe\",\"channels\":[\"") + chan + "\"]}");
        CHECK(egress->set_def("{\"fps\":5}"));
        const int flu0 = jint(stats(egress.get()), "flushes");
        const int tag0 = jint(stats(egress.get()), "tagged");
        auto tagged = [&](const char* key, int seed) {
            const std::vector<uint8_t> px = gen(seed);
            xi_pack_builder b = pk->builder_new();
            pk->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
            pk->builder_add_str(b, "$key", key, (int32_t)std::strlen(key));
            pk->builder_add_i64(b, "$seq", 4242);
            pk->builder_add_str(b, "run_uid", "00000000deadbeef-4242", 21);
            pk->builder_add_str(b, "site", "inspect.cpp:20", 14);
            xi::add_u8_image(xi::pack_v4_iface(), b, "image", 16, 16, 1, px.data());
            xi_pack_handle req = pk->builder_seal(b);
            push(cap, pk, req);
            pk->release(req);
        };
        tagged("roi", 300);
        tagged("mask", 301);       // same channel, another key: its own slot
        CHECK(wait_stat(egress.get(), "tagged", tag0 + 2, 3000) >= tag0 + 2);
        CHECK(wait_stat(egress.get(), "flushes", flu0 + 1, 3000) >= flu0 + 1);
        for (int waited = 0; n_sent() < 2 && waited < 3000; waited += 5)
            std::this_thread::sleep_for(std::chrono::milliseconds(5));
        SECTION("whole pack: identical image, fresh overlays and values, then no image");
        const auto before = stats(egress.get());
        std::vector<xi::mp::Bytes> overlays;
        for (int i = 0; i < 3; ++i) {
            xi::mp::Writer draw;
            draw.array(1); draw.map(4);
            draw.key("target"); draw.str("img");
            draw.key("w"); draw.int_(16);
            draw.key("h"); draw.int_(16);
            draw.key("prims"); draw.array(1); draw.map(3);
            draw.key("k"); draw.str("point");
            draw.key("x"); draw.int_(i);
            draw.key("y"); draw.int_(2);
            overlays.push_back(draw.take());
            auto b = pk->builder_new();
            pk->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
            pk->builder_add_i64(b, "$seq", 5000 + i);
            pk->builder_add_str(b, "$origin", "trial", 5);
            if (i < 2) xi::add_u8_image(xi::pack_v4_iface(), b, "image", 16, 16, 1, gen(333).data());
            pk->builder_add_i64(b, "score", 42 + i);
            pk->builder_add_bin(b, "sample", "a\0b", 3);
            if (i < 2) xi::add_u8_image(xi::pack_v4_iface(), b, "aux", 16, 16, 1, A.data());
            pk->builder_add_i64(b, "plet/xi.overlay/$v", 1);
            pk->builder_add_mp(b, "plet/xi.overlay/draw", overlays.back().data(), (int32_t)overlays.back().size());
            auto req = pk->builder_seal(b);
            push(cap, pk, req);
            pk->release(req);
            CHECK(wait_stat(egress.get(), "flushes", jint(before, "flushes") + i + 1, 3000)
                  >= jint(before, "flushes") + i + 1);
            CHECK(n_sent() == 3u + i);
        }
        CHECK(jint(stats(egress.get()), "encodes") == jint(before, "encodes") + 1);
        CHECK(jint(stats(egress.get()), "dedup_hits") == jint(before, "dedup_hits") + 1);
        xi::binary_sink() = nullptr;      // stop capturing before reading
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
        // Decode every frame sent on the show channel: key entry + str tags + seq.
        int roi = 0, mask = 0, good = 0, whole = 0;
        for (const auto& f : sent) {
            if (f.size() < 5 || std::memcmp(f.data(), "XEX1", 4) != 0) continue;
            xi::mp::Reader r(f.data() + 4, f.size() - 4);
            xi::mp::Element m;
            if (r.next(m) != xi::mp::Status::Ok || m.kind != xi::mp::Kind::Map) continue;
            std::string channel, run_uid, site, key, original_key, origin;
            int64_t score = -1, version = -1;
            xi::mp::Bytes overlay;
            bool image = false, aux = false, sample = false;
            int64_t seq = -1;
            bool has_roi = false, has_mask = false;
            std::function<bool()> skip = [&]() -> bool {
                xi::mp::Element e;
                if (r.next(e) != xi::mp::Status::Ok) return false;
                if (e.kind == xi::mp::Kind::Array) { for (uint32_t i = 0; i < e.len; ++i) if (!skip()) return false; }
                else if (e.kind == xi::mp::Kind::Map) { for (uint32_t i = 0; i < 2 * e.len; ++i) if (!skip()) return false; }
                return true;
            };
            for (uint32_t i = 0; i < m.len; ++i) {
                xi::mp::Element k, v;
                r.next(k);
                const std::string ks((const char*)k.data, k.len);
                if (ks == "channel") { r.next(v); channel.assign((const char*)v.data, v.len); }
                else if (ks == "seq") { r.next(v); seq = v.kind == xi::mp::Kind::Int ? v.i : (int64_t)v.u; }
                else if (ks == "frame") {
                    xi::mp::Element fm; r.next(fm);
                    for (uint32_t j = 0; j < fm.len; ++j) {
                        xi::mp::Element ek; r.next(ek);
                        const std::string ekey((const char*)ek.data, ek.len);
                        xi::mp::Element arr; r.next(arr);          // [tag, value]
                        xi::mp::Element tag; r.next(tag);
                        if (tag.u == XI_PACK_TAG_STR || tag.i == XI_PACK_TAG_STR) {
                            xi::mp::Element sv; r.next(sv);
                            std::string val((const char*)sv.data, sv.len);
                            if (ekey == "run_uid") run_uid = val;
                            else if (ekey == "site") site = val;
                            else if (ekey == "key") key = val;
                            else if (ekey == "$key") original_key = val;
                            else if (ekey == "$origin") origin = val;
                        } else if (ekey == "sample" || ekey == "aux") {
                            xi::mp::Element bin; r.next(bin);
                            CHECK(bin.kind == xi::mp::Kind::Bin);
                            if (ekey == "sample")
                                sample = tag.i == XI_PACK_TAG_BIN && bin.len == 3 &&
                                         std::memcmp(bin.data, "a\0b", 3) == 0;
                            else
                                aux = tag.i == XI_PACK_TAG_BLOB && bin.len > A.size() &&
                                      std::memcmp(bin.data + bin.len - A.size(), A.data(), A.size()) == 0;
                        } else if (ekey == "score" || ekey == "plet/xi.overlay/$v") {
                            xi::mp::Element v; r.next(v);
                            CHECK(tag.i == XI_PACK_TAG_I64);
                            if (ekey == "score") score = v.i;
                            else version = v.i;
                        } else if (ekey == "plet/xi.overlay/draw") {
                            CHECK(tag.i == XI_PACK_TAG_MP);
                            const auto start = r.offset();
                            CHECK(skip());
                            overlay.assign(f.begin() + 4 + start, f.begin() + 4 + r.offset());
                        } else {
                            if (ekey == "img") {
                                image = true;
                                CHECK(tag.i == XI_PACK_TAG_BLOB);
                            }
                            if (ekey == "roi") has_roi = true;
                            if (ekey == "mask") has_mask = true;
                            if (!skip()) break;
                        }
                    }
                } else if (!skip()) break;
            }
            if (channel != chan) continue;
            roi += has_roi; mask += has_mask;
            if (seq >= 5000 && seq < 5003) {
                const auto i = seq - 5000;
                CHECK(origin == "trial" && score == 42 + i && version == 1);
                CHECK(overlay == overlays[i]);
                CHECK(sample && image == (i < 2) && aux == (i < 2));
                ++whole;
            }
            if (seq == 4242 && original_key == key && run_uid == "00000000deadbeef-4242" && site == "inspect.cpp:20" &&
                ((has_roi && key == "roi") || (has_mask && key == "mask")))
                ++good;
        }
        CHECK(roi == 1 && mask == 1);     // two keys of one channel did not supersede each other
        CHECK(good == 2 && whole == 3);
        expose->exchange(std::string("{\"command\":\"unsubscribe\",\"channels\":[\"") + chan + "\"]}");
        std::string g = expose->exchange(std::string("{\"command\":\"get\",\"channel\":\"") + chan + "\"}");
        CHECK(!jfound_true(g));           // expose evicted the show frame on unsubscribe
    }

    SECTION("teardown: both providers unregister; pack balance");
    {
        xi::InstanceRegistry::instance().remove("egress");
        egress.reset();
        CHECK(cap->available("xi.ui.egress") == 0);
        xi::InstanceRegistry::instance().remove("expose");
        expose.reset();
        CHECK(cap->available("xi.ui.sink") == 0);
        xi::InstanceRegistry::instance().remove("codec");
        codec.reset();
        CHECK(cap->available("xi.jpeg.encode") == 0);
    }
    CHECK(xi::PackRegistry::instance().live_frames() == frames_baseline);

    if (g_failures == 0) {
        std::printf("\n[test] cap_ui_egress: ALL OK\n");
        return 0;
    }
    std::fprintf(stderr, "\n[test] cap_ui_egress: %d FAILURE(S)\n", g_failures);
    return 1;
}
