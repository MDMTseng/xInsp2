//
// test_cache_pack.cpp — the cache (BufferReplay) plugin's xi.pack@1 side, end to
// end against the REAL built DLL (polaris2 wave-2, docs/new_gen/10 gate P1).
//
// cache is the most retention-heavy of the bilingual batch: it BUFFERS what
// flows past and REPLAYS it later. On the pack path that means RETAINING a
// sealed host Pack beyond the frame that produced it, so this test exercises the
// pack retain/release ABI for real, with two independent leak oracles:
//   * xi::PackRegistry::live_frames() — sealed packs the host still holds.
//   * ImagePool::cumulative().live_now — pooled image buffers (each pack here
//     carries one image ⇒ one pool handle).
//
// Coverage:
//   (A) capture N packs through the door → ring stats + both oracles climb by N.
//   (B) eviction (capacity shrink of the ring) RELEASES the evicted pack's ref —
//       both oracles fall; nothing dangles.
//   (C) replay replaces origin and shares the original image payload.
//   (D) ring order — multiple packs replay in capture order (v12: pack-only ring).
//   (E) teardown (destroy) releases every retained pack → both oracles return to
//       baseline.
//
#ifdef _WIN32
  #define WIN32_LEAN_AND_MEAN
  #include <windows.h>
#endif

#include <xi/xi_abi.hpp>
#include <xi/xi_image_blob_io.hpp>

#include <xi/xi_cabi_adapter.hpp>   // CAbiInstanceAdapter (has_pack_door / run_pack_door / process)
#include <xi/xi_image_pool.hpp>     // make_host_api + cumulative().live_now
#include <xi/xi_pack_abi.hpp>      // install_pack_abi + pack_v1_iface + PackRegistry
#include <xi/xi_trigger_bus.hpp>    // the dispatch sink (TriggerBus)

#include "cache_io.h"               // the typed control/status view (Status/Command/Config)

#include <chrono>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#ifndef CACHE_DLL_PATH
#define CACHE_DLL_PATH "xi-cache.dll"
#endif

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::printf("[test] %s\n", name)

namespace ck = xi::cache::keys;

static const xi_pack_v1* g_fi = nullptr;
static xi_host_api        g_host;

static int    pool_live()   { return xi::ImagePool::instance().cumulative().live_now; }
static size_t live_frames() { return xi::PackRegistry::instance().live_frames(); }

// A captured dispatch event (a sealed pack), recorded by the bus sink.
struct Captured {
    xi_pack_handle pack = XI_PACK_NULL;
    xi_trigger_id  id   = XI_TRIGGER_NULL;
    std::string source;
};
static std::mutex           g_mu;
static std::vector<Captured> g_events;

// Build a sealed pack carrying one WxH grayscale image (a pool buffer — every
// pack image is pooled, so it shows up in the pool oracle) filled with `fill`,
// plus a "seq" marker so a replayed pack is identifiable in capture order.
static xi_pack_handle make_pack(int seq, uint8_t fill, int W = 64, int H = 64) {
    std::vector<uint8_t> px((size_t)W * H, fill);
    xi_pack_builder b = g_fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", W, H, 1, px.data());
    g_fi->builder_add_i64(b, "seq", seq);
    if (seq == 1) g_fi->builder_add_str(b, "$origin", "inject", 6);
    g_fi->builder_add_bool(b, "flag", 0);
    g_fi->builder_add_f64(b, "scale", 1.5);
    g_fi->builder_add_str(b, "label", "ok", 2);
    g_fi->builder_add_bin(b, "data", "abc", 3);
    xi::mp::Writer array;
    array.array(1);
    array.int_(1);
    g_fi->builder_add_mp(b, "nested", array.bytes().data(), (int32_t)array.bytes().size());
    return g_fi->builder_seal(b);
}

// Capture `in` through the door; assert the ack pack carries {buffered: expect};
// the caller's ref on `in` is released here (the door took its own ring ref).
static void capture_pack(xi::CAbiInstanceAdapter& a, xi_pack_handle in, int expect) {
    xi_pack_handle ack = a.run_pack_door(in);
    CHECK(ack != XI_PACK_NULL);
    if (ack) {
        int64_t buffered = -1;
        CHECK(g_fi->get_i64(ack, ck::kBuffered, &buffered) == 1 && (int)buffered == expect);
        g_fi->release(ack);
    }
    g_fi->release(in);   // drop the producer's ref; the ring keeps its own
}

static xi::cache::Status status(xi::CAbiInstanceAdapter& a) {
    return xi::cache::Status{ a.get_def() };
}

// Drain every event the sink collected, releasing each pack event's ref (the
// dispatcher's job — a real host releases the event pack after the sink runs).
static void drain_events() {
    std::lock_guard<std::mutex> lk(g_mu);
    for (auto& e : g_events)
        if (e.pack != XI_PACK_NULL) xi::TriggerBus::instance().release_pack_(e.pack);
    g_events.clear();
}

int main() {
    std::printf("[test] cache (BufferReplay) xi.pack@1 retention/replay/teardown\n");

    xi::install_pack_abi();
    g_host = xi::ImagePool::make_host_api();
    // [v12 THE CUT: the Record trigger hook is gone — install_pack_abi() wires the emit_pack forwarder]
    g_fi = xi::pack_v1_iface();

    // Sink: record every dispatched event (record + pack) in fire order.
    xi::TriggerBus::instance().set_sink([](xi::TriggerEvent ev) {
        std::lock_guard<std::mutex> lk(g_mu);
        g_events.push_back(Captured{ ev.pack, ev.id, ev.leader_source });
    });

    const int    base_pool   = pool_live();
    const size_t base_frames = live_frames();

    HMODULE dll = LoadLibraryA(CACHE_DLL_PATH);
    if (!dll) { std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", CACHE_DLL_PATH, GetLastError()); return 1; }
    auto factory = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
    CHECK(factory != nullptr);
    void* inst = factory ? factory(&g_host, "buffer") : nullptr;
    CHECK(inst != nullptr);
    if (!inst) return 1;
    auto adapter = std::make_unique<xi::CAbiInstanceAdapter>("buffer", "buffer", dll, inst);

    // The plugin publishes the pack door (bilingual).
    CHECK(adapter->has_pack_door());

    // ---------------------------------------------------------------------
    // (A) Capture N packs → ring stats + both oracles climb by N.
    // ---------------------------------------------------------------------
    SECTION("capture 3 packs -> count/packs == 3, live_frames + pool climb by 3");
    CHECK(adapter->set_def(xi::cache::Config().capacity(8)));
    xi::ImageBlobView originals[3]{};
    for (int i = 0; i < 3; ++i) {
        auto input = make_pack(i, uint8_t(10 * (i + 1)));
        CHECK(xi::read_u8_image(xi::pack_v4_iface(), input, "img", originals[i]));
        xi::PackIn view(g_fi, input, xi::pack_v4_iface(), xi::pack_v5_iface());
        auto blob = view.blob("img");
        CHECK(blob && blob->handle != XI_IMAGE_NULL && blob->payload == originals[i].payload.data());
        capture_pack(*adapter, input, i + 1);
    }
    {
        auto st = status(*adapter);
        CHECK(st.count() == 3);
        CHECK(st.packs() == 3);      // all three ring entries are retained packs
    }
    CHECK(live_frames() == base_frames + 3);
    CHECK(pool_live()   == base_pool + 3);

    // ---------------------------------------------------------------------
    // (C) Replay emits a stamped pack, fresh id, zero pixel copy.
    //     (run before eviction so we replay a known ring.)
    // ---------------------------------------------------------------------
    SECTION("replay_all: shared images, fresh ids, pool live-count stable");
    {
        drain_events();
        const int pool_before = pool_live();
        const size_t frames_before = live_frames();
        adapter->exchange(xi::cache::Command::replay_all());   // synchronous emit

        std::lock_guard<std::mutex> lk(g_mu);
        CHECK(g_events.size() == 3);
        CHECK(live_frames() == frames_before + 3);
        CHECK(pool_live()   == pool_before);
        for (size_t i = 0; i < g_events.size(); ++i) {
            CHECK(g_events[i].pack != XI_PACK_NULL);
            xi::PackIn replay(g_fi, g_events[i].pack);
            CHECK(replay.count() == 8);
            CHECK(replay.str("$origin") == "replay");
            CHECK(replay.boolean("flag") == false);
            CHECK(replay.f64("scale") == 1.5);
            CHECK(replay.str("label") == "ok");
            auto data = replay.bin("data");
            CHECK(data && data->second == 3 && !std::memcmp(data->first, "abc", 3));
            auto nested = replay.mp("nested");
            xi::mp::Writer expected;
            expected.array(1);
            expected.int_(1);
            CHECK(nested && nested->second == (int32_t)expected.bytes().size() &&
                  !std::memcmp(nested->first, expected.bytes().data(), expected.bytes().size()));
            CHECK(g_events[i].source == "buffer");
            // Fresh trigger id on every re-emission.
            CHECK(!xi_trigger_id_is_null(g_events[i].id));
            // Identical sealed content: the seq marker + image bytes survive.
            int64_t seq = -1;
            CHECK(g_fi->get_i64(g_events[i].pack, "seq", &seq) == 1 && seq == (int64_t)i);
            xi::ImageBlobView img{};
            CHECK(xi::read_u8_image(xi::pack_v4_iface(), g_events[i].pack, "img", img) == 1);
            // Zero copy: the replayed pack's payload IS the ring pack's payload.
            CHECK(i < 3 && img.payload.data() == originals[i].payload.data());
            CHECK(img.width == 64 && img.height == 64 && img.channels == 1);
            const uint8_t* px = static_cast<const uint8_t*>(img.payload.data());
            const uint8_t expect = (uint8_t)(10 * (i + 1));   // 10,20,30
            CHECK(px && px[0] == expect && px[(64 * 64) - 1] == expect);
        }
    }
    drain_events();
    // After draining the event refs, the ring's own refs are all that remain.
    CHECK(live_frames() == base_frames + 3);
    CHECK(pool_live()   == base_pool + 3);

    // ---------------------------------------------------------------------
    // Informational cost (no assertion): the OLD replay re-sent the retained
    // handle (one emit_pack); the NEW one re-packs (8 entries, blob adopted by
    // handle) and emits. Measured on a 64x64 pack straight through the C ABI,
    // plus the real end-to-end exchange(replay_last) path.
    // ---------------------------------------------------------------------
    SECTION("cost: replay re-pack vs raw resend (informational)");
    {
        constexpr int N = 5000;
        const xi_pack_v4* fi4 = xi::pack_v4_iface();
        const xi_pack_v5* fi5 = xi::pack_v5_iface();
        xi_pack_handle src = make_pack(7, 99);
        using clk = std::chrono::steady_clock;
        auto us_per = [&](clk::time_point a, clk::time_point b) {
            return std::chrono::duration<double, std::micro>(b - a).count() / N;
        };
        drain_events();
        auto t0 = clk::now();
        for (int i = 0; i < N; ++i) {
            g_fi->emit_pack("buffer", XI_TRIGGER_NULL, src, 0);
            drain_events();
        }
        auto t1 = clk::now();
        for (int i = 0; i < N; ++i) {
            xi::PackIn in(g_fi, src, fi4, fi5);
            xi::PackOut out(g_fi, fi4);
            for (int k = 0; k < in.count(); ++k) {
                auto key = in.key_at(k);
                std::string ks(*key);
                if (ks == "$origin") continue;
                switch (in.tag_at(k)) {
                case XI_PACK_TAG_BLOB: out.adopt_blob(ks.c_str(), fi5->get_blob_handle(src, ks.c_str())); break;
                case XI_PACK_TAG_I64:  out.i64(ks.c_str(), *in.i64(ks.c_str())); break;
                case XI_PACK_TAG_F64:  out.f64(ks.c_str(), *in.f64(ks.c_str())); break;
                case XI_PACK_TAG_BOOL: out.boolean(ks.c_str(), *in.boolean(ks.c_str())); break;
                case XI_PACK_TAG_STR:  out.str(ks.c_str(), *in.str(ks.c_str())); break;
                case XI_PACK_TAG_BIN:  { auto v = in.bin(ks.c_str()); out.bin(ks.c_str(), v->first, v->second); } break;
                case XI_PACK_TAG_MP:   { auto v = in.mp(ks.c_str());  out.mp(ks.c_str(), v->first, v->second); } break;
                }
            }
            out.str("$origin", "replay");
            xi_pack_handle h = out.seal();
            g_fi->emit_pack("buffer", XI_TRIGGER_NULL, h, 0);
            g_fi->release(h);
            drain_events();
        }
        auto t2 = clk::now();
        for (int i = 0; i < N; ++i) {
            adapter->exchange(xi::cache::Command::replay_last());
            drain_events();
        }
        auto t3 = clk::now();
        std::printf("[perf] raw resend %.2f us | re-pack+emit %.2f us | exchange(replay_last) %.2f us (per replay)\n",
                    us_per(t0, t1), us_per(t1, t2), us_per(t2, t3));
        g_fi->release(src);
    }
    CHECK(live_frames() == base_frames + 3);
    CHECK(pool_live()   == base_pool + 3);

    // ---------------------------------------------------------------------
    // (B) Eviction releases: shrink capacity to 2 → the oldest pack is dropped.
    // ---------------------------------------------------------------------
    SECTION("set_capacity(2): eviction releases the evicted pack (both oracles fall)");
    adapter->exchange(xi::cache::Command::set_capacity(2));
    {
        auto st = status(*adapter);
        CHECK(st.capacity() == 2);
        CHECK(st.count() == 2);
        CHECK(st.packs() == 2);
    }
    CHECK(live_frames() == base_frames + 2);   // one sealed pack fully released
    CHECK(pool_live()   == base_pool + 2);     // its pool image freed with it

    // clear releases the rest.
    SECTION("clear: releases every retained pack back to baseline");
    adapter->exchange(xi::cache::Command::clear());
    CHECK(status(*adapter).count() == 0);
    CHECK(live_frames() == base_frames);
    CHECK(pool_live()   == base_pool);

    // ---------------------------------------------------------------------
    // (D) Multi-entry ring: packs replayed in capture order. (v12: the ring is
    // pack-only — the Record entry variant was deleted with the Record plane.)
    // ---------------------------------------------------------------------
    SECTION("ring order: three packs replay in capture order");
    adapter->exchange(xi::cache::Command::set_capacity(8));
    capture_pack(*adapter, make_pack(100, 40), 1);   // slot 0
    capture_pack(*adapter, make_pack(102, 60), 2);   // slot 1
    capture_pack(*adapter, make_pack(101, 50), 3);   // slot 2
    {
        auto st = status(*adapter);
        CHECK(st.count() == 3);
        CHECK(st.packs() == 3);        // three retained packs
    }
    {
        drain_events();
        adapter->exchange(xi::cache::Command::replay_all());
        std::lock_guard<std::mutex> lk(g_mu);
        CHECK(g_events.size() == 3);
        if (g_events.size() == 3) {
            // Order preserved across the ring.
            int64_t s0 = -1, s1 = -1, s2 = -1;
            CHECK(g_events[0].pack != XI_PACK_NULL);
            CHECK(g_fi->get_i64(g_events[0].pack, "seq", &s0) == 1 && s0 == 100);
            CHECK(g_events[1].pack != XI_PACK_NULL);
            CHECK(g_fi->get_i64(g_events[1].pack, "seq", &s1) == 1 && s1 == 102);
            CHECK(g_events[2].pack != XI_PACK_NULL);
            CHECK(g_fi->get_i64(g_events[2].pack, "seq", &s2) == 1 && s2 == 101);
        }
    }
    drain_events();

    // ---------------------------------------------------------------------
    // (E) Teardown releases everything (the ring still holds 3 packs).
    // ---------------------------------------------------------------------
    SECTION("destroy: ring teardown releases all retained packs");
    adapter.reset();     // ~CAbiInstanceAdapter -> xi_plugin_destroy -> ~BufferReplay
    CHECK(live_frames() == base_frames);
    CHECK(pool_live()   == base_pool);

    // ---------------------------------------------------------------------
    // (F) @4-only host (get_interface("xi.pack",5) -> NULL): replay falls back
    //     to copying the blob bytes — a second pool buffer — and still stamps.
    // ---------------------------------------------------------------------
    SECTION("@4-only host copies the image and still stamps replay");
    auto legacy = g_host;
    legacy.get_interface = [](const char* id, uint32_t version) -> const void* {
        if (version == 5 && !std::strcmp(id, "xi.pack")) return nullptr;
        return g_host.get_interface(id, version);
    };
    {
        xi::CAbiInstanceAdapter old("buffer", "buffer", dll, factory(&legacy, "buffer"));
        capture_pack(old, make_pack(1, 42), 1);
        old.exchange(xi::cache::Command::replay_all());
        std::lock_guard<std::mutex> lk(g_mu);
        CHECK(g_events.size() == 1);
        CHECK(pool_live() == base_pool + 2);   // ring image + the replay's copy
        if (!g_events.empty()) {
            xi::PackIn replay(g_fi, g_events.front().pack, xi::pack_v4_iface());
            auto blob = replay.blob("img");
            CHECK(blob && blob->handle == XI_IMAGE_NULL && blob->payload[0] == 42);
            CHECK(replay.str("$origin") == "replay");
        }
    }
    drain_events();
    FreeLibrary(dll);
    xi::TriggerBus::instance().clear_sink();

    CHECK(live_frames() == base_frames);
    CHECK(pool_live()   == base_pool);

    if (g_failures == 0) { std::printf("\nALL TESTS PASSED\n"); return 0; }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
