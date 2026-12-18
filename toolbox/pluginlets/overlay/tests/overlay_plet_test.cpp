//
// overlay_plet_test.cpp — the overlay pluginlet's native half (xi.overlay/1).
//
//   * builder: the three entries ($v i64, meta mp, draw mp), their msgpack shape,
//     pixel-centre rounding, UTF-8 clipping, limits + meta.trunc, Douglas-Peucker,
//     non-finite drop, write() into a real pack.
//   * demand gate: an inactive builder allocates nothing; Overlay::demanded()
//     follows expose's subscription.
//   * blob_analysis end to end (REAL imgcodec + expose + blob_analysis DLLs):
//     unsubscribed runs emit no frame; a subscribed run emits ONE XEX1-v3 frame
//     carrying img + plet/xi.overlay/* with one bbox + one centroid per blob; the
//     product pack is unchanged. Prints the per-run cost both ways.
//
// Set OVERLAY_DUMP=<path> to write the captured blob frame (used to refresh the
// UI fixture toolbox/pluginlets/overlay/tests/fixtures/blob-frame.xex1).
//
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_abi.h>
#include <xi/xi_cap_abi.hpp>
#include <xi/xi_cabi_adapter.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_instance.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_seh.hpp>
#include <xi/xi_binary_sink.hpp>
#include <xi/xi_mp.hpp>
#include "../overlay.hpp"
#include <xi/xi_dynlib.hpp>
#ifdef _MSC_VER
#pragma warning(disable : 4996)  // getenv/fopen in a test
#endif

#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <map>
#include <memory>
#include <string>
#include <vector>

#ifndef BLOB_DLL_PATH
#define BLOB_DLL_PATH "blob_analysis/xi-blob_analysis.dll"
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

using xi::pluginlet::Overlay;
using xi::pluginlet::St;

// ---- tiny generic msgpack tree for assertions -----------------------------
struct Node {
    xi::mp::Kind kind = xi::mp::Kind::Nil;
    bool b = false;
    int64_t i = 0;
    double d = 0;
    std::string s;
    std::vector<Node> arr;
    std::vector<std::pair<std::string, Node>> map;
    const Node* get(const std::string& k) const {
        for (auto& [key, v] : map) if (key == k) return &v;
        return nullptr;
    }
    double num() const { return kind == xi::mp::Kind::Float ? d : (double)i; }
};
static bool read_node(xi::mp::Reader& r, Node& n) {
    xi::mp::Element e;
    if (r.next(e) != xi::mp::Status::Ok) return false;
    n.kind = e.kind;
    switch (e.kind) {
        case xi::mp::Kind::Bool: n.b = e.b; break;
        case xi::mp::Kind::Int: n.i = e.i; break;
        case xi::mp::Kind::UInt: n.i = (int64_t)e.u; n.kind = xi::mp::Kind::Int; break;
        case xi::mp::Kind::Float: n.d = e.d; break;
        case xi::mp::Kind::Str: case xi::mp::Kind::Bin:
            n.s.assign(reinterpret_cast<const char*>(e.data), e.len); break;
        case xi::mp::Kind::Array:
            n.arr.resize(e.len);
            for (auto& c : n.arr) if (!read_node(r, c)) return false;
            break;
        case xi::mp::Kind::Map:
            for (uint32_t k = 0; k < e.len; ++k) {
                Node key, val;
                if (!read_node(r, key) || !read_node(r, val)) return false;
                n.map.push_back({key.s, std::move(val)});
            }
            break;
        default: break;
    }
    return true;
}
static Node decode(const std::vector<uint8_t>& b) {
    Node n;
    xi::mp::Reader r(b.data(), b.size());
    CHECK(read_node(r, n));
    return n;
}

// ---- plugin loading (the cap_ui_egress_test idiom) --------------------------
static std::shared_ptr<xi::CAbiInstanceAdapter>
make_instance(const char* dll_path, const char* iname, const char* pname, const xi_host_api* host) {
    HMODULE dll = LoadLibraryA(dll_path);
    if (!dll) { std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", dll_path, GetLastError()); return nullptr; }
    auto create = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
    if (!create) return nullptr;
    xi::ImagePoolOwnerScope scope;
    void* raw = scope.run_factory([&] { return create(host, iname); });
    if (!raw) return nullptr;
    auto inst = std::make_shared<xi::CAbiInstanceAdapter>(iname, pname, dll, raw, true, 0);
    inst->adopt_owner_id(scope.release());
    xi::InstanceRegistry::instance().add(inst);
    return inst;
}

// A 640x480 gray scene with a few distinct bright shapes; `shift` moves them so
// consecutive runs are content-distinct (defeats live-view's dedup).
static std::vector<uint8_t> scene(int shift) {
    const int W = 640, H = 480;
    std::vector<uint8_t> px((size_t)W * H, 20);
    auto box = [&](int x0, int y0, int w, int h) {
        for (int y = y0; y < y0 + h; ++y)
            for (int x = x0 + shift; x < x0 + shift + w; ++x)
                if (x >= 0 && x < W && y >= 0 && y < H) px[(size_t)y * W + x] = 230;
    };
    auto disc = [&](int cx, int cy, int r) {
        for (int y = cy - r; y <= cy + r; ++y)
            for (int x = cx - r; x <= cx + r; ++x)
                if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r && x + shift >= 0 && x + shift < W)
                    px[(size_t)y * W + x + shift] = 230;
    };
    box(40, 40, 120, 70);
    box(220, 60, 40, 160);
    box(330, 300, 200, 60);
    disc(480, 120, 55);
    disc(120, 330, 70);
    disc(300, 400, 18);
    box(560, 250, 30, 30);
    return px;
}

int main() {
    std::printf("[test] overlay pluginlet (xi.overlay/1) — builder, demand gate, blob_analysis frame\n");
    xi::install_seh_translator();

    SECTION("inactive builder: every call is a no-op, nothing allocated");
    {
        Overlay ov{false};
        ov.src("p", "i").setting("t", 1).layer("a", "A").target("img", 10, 10);
        auto p = ov.rect("0", "bbox", "a", 1, 2, 3, 4).st(St::ng).v("area", 12).label("x");
        CHECK(!p);
        const float xy[] = {0, 0, 1, 1};
        CHECK(!ov.polyline("0", "c", "a", xy, 2, true));
        CHECK(!ov.active() && ov.prim_count() == 0);
        CHECK(ov.finish().empty());
        CHECK(!ov.write(nullptr, xi_pack_builder{}));

        constexpr int runs = 200000;
        const auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < runs; ++i) {
            Overlay o{false};
            o.layer("blobs", "Blobs").target("img", 640, 480);
            o.rect("0", "bbox", "blobs", i, 2, 3, 4).st(St::ok).v("area", i);
            o.point("0", "centroid", "blobs", 1, 2).st(St::ok);
        }
        const double ns = std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - t0).count() / runs;
        std::printf("overlay inactive (ctor + layer + target + rect + point) %.1f ns/run\n", ns);
    }

    SECTION("entries + msgpack shape");
    {
        Overlay ov;
        ov.src("blob_analysis", "blob0").setting("threshold", 128).setting("invert", false)
          .setting("mode", "dark").unit("area", "px2").status(St::ng)
          .layer("results", "Results").layer("dbg", "Debug", true)
          .role("bbox", "Bounds", "accent-2")
          .target("img", 640, 480);
        ov.rect("7", "bbox", "results", 10, 20, 8, 6).st(St::ok).v("area", 48).label("#7");
        ov.point("7", "centroid", "results", 13.123456, 22.987654, xi::pluginlet::mk::cross);
        ov.line("e", "edge", "results", 0, 0, 5, 5, true).st(false).stroke("#ff0000").width(2);
        const double pl[] = {0, 0, 10, 0, 10, 10};
        ov.polyline("c", "contour", "dbg", pl, 3, true);
        ov.text("t", "label", "results", 5, 5, "hello", "start");
        const double tp[6] = {1, 0, 80, 0, 1, 20};
        ov.target("roi", 100, 50).space("roi", "img", tp);
        ov.circle("k", "fit", "results", 50, 25, 10).st(St::na);

        const auto& e = ov.finish();
        CHECK(e.size() == 3);
        CHECK(e[0].key == "plet/xi.overlay/$v" && e[0].tag == XI_PACK_TAG_I64);
        CHECK(e[1].key == "plet/xi.overlay/meta" && e[1].tag == XI_PACK_TAG_MP);
        CHECK(e[2].key == "plet/xi.overlay/draw" && e[2].tag == XI_PACK_TAG_MP);
        CHECK(decode(e[0].value).i == 1);

        Node meta = decode(e[1].value);
        CHECK(meta.kind == xi::mp::Kind::Map);
        CHECK(meta.get("src") && meta.get("src")->get("instance")->s == "blob0");
        CHECK(meta.get("settings") && meta.get("settings")->get("threshold")->i == 128);
        CHECK(meta.get("settings")->get("invert")->kind == xi::mp::Kind::Bool);
        CHECK(meta.get("settings")->get("mode")->s == "dark");
        CHECK(meta.get("units")->get("area")->s == "px2");
        CHECK(meta.get("status")->s == "ng");
        CHECK(meta.get("layers")->arr.size() == 2);
        CHECK(meta.get("layers")->arr[1].get("debug")->b);
        CHECK(meta.get("layers")->arr[0].get("debug") == nullptr);
        CHECK(meta.get("roles")->get("bbox")->get("style")->get("stroke")->s == "accent-2");
        CHECK(meta.get("trunc") == nullptr);

        Node draw = decode(e[2].value);
        CHECK(draw.kind == xi::mp::Kind::Array && draw.arr.size() == 2);
        const Node& g0 = draw.arr[0];
        CHECK(g0.get("target")->s == "img" && g0.get("w")->i == 640 && g0.get("h")->i == 480);
        CHECK(g0.get("space") == nullptr);
        const auto& prims = g0.get("prims")->arr;
        CHECK(prims.size() == 5);
        const Node& r = prims[0];
        CHECK(r.get("k")->s == "rect" && r.get("id")->s == "7" && r.get("role")->s == "bbox");
        CHECK(r.get("layer")->s == "results" && r.get("st")->s == "ok" && r.get("label")->s == "#7");
        CHECK(r.get("v")->get("area")->i == 48);
        CHECK(r.get("x")->num() == 10 && r.get("w")->num() == 8);
        const Node& pt = prims[1];
        CHECK(pt.get("st") == nullptr);                       // informational
        CHECK(pt.get("x")->num() == 13.12 && pt.get("y")->num() == 22.99);   // 0.01 px
        CHECK(pt.get("mk")->s == "cross");
        const Node& ln = prims[2];
        CHECK(ln.get("st")->s == "ng" && ln.get("arrow")->b);
        CHECK(ln.get("style")->get("stroke")->s == "#ff0000" && ln.get("style")->get("width")->num() == 2);
        const Node& poly = prims[3];
        CHECK(poly.get("k")->s == "polyline" && poly.get("pts")->arr.size() == 6 && poly.get("closed")->b);
        CHECK(prims[4].get("text")->s == "hello" && prims[4].get("anchor")->s == "start");
        const Node& g1 = draw.arr[1];
        CHECK(g1.get("space") && g1.get("space")->get("parent")->s == "img");
        CHECK(g1.get("space")->get("to_parent")->arr[2].num() == 80);
        CHECK(g1.get("prims")->arr[0].get("st")->s == "na");

        // finish() is cached and invalidated by a later add.
        const size_t n = ov.finish()[2].value.size();
        ov.point("z", "p", "results", 1, 1);
        CHECK(ov.finish()[2].value.size() > n);
    }

    SECTION("points marker size r (screen px); default omits r");
    {
        Overlay ov;
        ov.layer("c", "Corners").target("img", 100, 100);
        const double xy[] = {10, 10, 20, 10, 10, 20};
        ov.points("a", "corner", "c", xy, 3, xi::pluginlet::mk::ring, 6);
        ov.points("b", "corner", "c", xy, 3, xi::pluginlet::mk::cross);
        ov.points("c", "corner", "c", xy, 3, nullptr, std::nan(""));
        Node draw = decode(ov.finish()[2].value);
        const auto& prims = draw.arr[0].get("prims")->arr;
        CHECK(prims.size() == 3);
        CHECK(prims[0].get("r") && prims[0].get("r")->num() == 6 && prims[0].get("mk")->s == "ring");
        CHECK(prims[0].get("pts")->arr.size() == 6);
        CHECK(prims[1].get("r") == nullptr && prims[1].get("mk")->s == "cross");
        CHECK(prims[2].get("r") == nullptr && prims[2].get("mk") == nullptr);
    }

    SECTION("failed run: status + one-line reason, no shapes");
    {
        Overlay ov;
        ov.layer("results", "Results").status(St::na, "no match\r\nabove\t0.60");
        const auto& e = ov.finish();
        Node meta = decode(e[1].value);
        CHECK(meta.get("status")->s == "na");
        CHECK(meta.get("reason") && meta.get("reason")->s == "no match  above 0.60");
        CHECK(decode(e[2].value).arr.empty());
        // plain status() keeps no reason key; an empty reason writes none
        Overlay a; a.status(St::ng);
        CHECK(decode(a.finish()[1].value).get("reason") == nullptr);
        Overlay b; b.status(St::ng, "");
        CHECK(decode(b.finish()[1].value).get("reason") == nullptr);
        Overlay blank; blank.status(St::na, " \t\x1b\x7f ");          // all control/space
        CHECK(decode(blank.finish()[1].value).get("reason") == nullptr);
        Overlay sep; sep.status(St::na, "  a\xE2\x80\xA8" "b\x0b" " c  ");   // U+2028, VT, trim
        CHECK(decode(sep.finish()[1].value).get("reason")->s == "a b  c");
        // status(St) clears an earlier reason
        Overlay again; again.status(St::ng, "x").status(St::ok);
        Node am = decode(again.finish()[1].value);
        CHECK(am.get("reason") == nullptr && am.get("status")->s == "ok");
        CHECK(Overlay::Limits{}.max_reason == xi::pluginlet::overlay_keys::kMaxReason);
        // clipped at a code-point boundary
        Overlay::Limits lim; lim.max_reason = 4;
        Overlay c{true, lim}; c.status(St::ng, "ab\xC3\xA9\xC3\xA9");   // "abéé"
        CHECK(decode(c.finish()[1].value).get("reason")->s == "ab\xC3\xA9");
        // inactive: nothing recorded
        Overlay off{false}; off.status(St::ng, "x");
        CHECK(off.finish().empty());
    }

    SECTION("limits: prim/point budget, trunc counts, UTF-8 clip, simplify, non-finite");
    {
        Overlay::Limits lim;
        lim.max_prims = 3;
        lim.max_points = 50;
        Overlay ov{true, lim};
        ov.layer("l", "L").target("img", 100, 100);
        // id 40 bytes -> clipped to 32; a 3-byte code point straddling 64 is dropped whole.
        std::string longid(40, 'a');
        std::string lbl(62, 'x'); lbl += "\xE4\xB8\xAD";   // 62 + 3 bytes ("中")
        ov.rect(longid, "bbox", "l", 0, 0, 1, 1).label(lbl);
        // a straight 100-point line simplifies to 2 points and fits the budget.
        std::vector<double> straight;
        for (int i = 0; i < 100; ++i) { straight.push_back(i); straight.push_back(5); }
        CHECK(ov.polyline("s", "c", "l", straight.data(), 100));
        ov.point("nan", "p", "l", std::nan(""), 1);                // non-finite: dropped
        ov.point("p", "p", "l", 1, 1);
        ov.point("over", "p", "l", 2, 2);                          // 4th prim: over budget
        CHECK(ov.prim_count() == 3);
        CHECK(ov.trunc().prims == 2);
        const auto& e = ov.finish();
        Node meta = decode(e[1].value);
        CHECK(meta.get("trunc") && meta.get("trunc")->get("prims")->i == 2);
        Node draw = decode(e[2].value);
        const auto& prims = draw.arr[0].get("prims")->arr;
        CHECK(prims[0].get("id")->s.size() == 32);
        CHECK(prims[0].get("label")->s.size() == 62);
        CHECK(prims[1].get("pts")->arr.size() == 4);              // simplified to 2 points
        CHECK(Overlay::clip("\xE4\xB8\xAD\xE6\x96\x87", 4) == "\xE4\xB8\xAD");
    }

    // ---- host for the remaining sections ---------------------------------
    static xi_host_api host = xi::ImagePool::make_host_api();
    xi::install_pack_abi();
    xi::install_cap_plane();
    const auto* pk  = static_cast<const xi_pack_v1*>(host.get_interface("xi.pack", 1));
    CHECK(pk != nullptr);
    if (!pk) return 1;

    SECTION("write(): the three entries land in a real pack");
    {
        Overlay ov;
        ov.layer("l", "L").target("img", 4, 4);
        ov.rect("0", "bbox", "l", 0, 0, 2, 2);
        xi_pack_builder b = pk->builder_new();
        CHECK(ov.write(pk, b));
        xi_pack_handle p = pk->builder_seal(b);
        int64_t v = 0;
        CHECK(pk->get_i64(p, "plet/xi.overlay/$v", &v) == 1 && v == 1);
        const void* mp = nullptr; int32_t ml = 0;
        CHECK(pk->get_mp(p, "plet/xi.overlay/draw", &mp, &ml) == 1 && ml > 0);
        CHECK(pk->get_mp(p, "plet/xi.overlay/meta", &mp, &ml) == 1 && ml > 0);
        pk->release(p);
    }

    SECTION("load imgcodec + expose + blob_analysis");
    auto codec  = make_instance(IMGCODEC_DLL_PATH, "codec", "imgcodec", &host);
    auto expose = make_instance(EXPOSE_DLL_PATH, "expose", "expose", &host);
    auto blob   = make_instance(BLOB_DLL_PATH, "blob0", "blob_analysis", &host);
    CHECK(codec && expose && blob);
    if (!codec || !expose || !blob) return 1;

    SECTION("demand gate follows the subscription");
    CHECK(!Overlay::demanded(&host, "ui/blob0"));
    CHECK(!Overlay(&host, "ui/blob0").active());
    {
        constexpr int runs = 20000;
        const auto t0 = std::chrono::steady_clock::now();
        int on = 0;
        for (int i = 0; i < runs; ++i) on += Overlay::demanded(&host, "ui/blob0");
        CHECK(on == 0);
        std::printf("Overlay::demanded probe (unsubscribed) %.1f ns/call\n",
                    std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - t0).count() / runs);
    }

    static std::vector<std::vector<uint8_t>> frames;
    xi::binary_sink() = [](const void* data, int len) {
        auto bytes = static_cast<const uint8_t*>(data);
        frames.emplace_back(bytes, bytes + len);
    };

    const int W = 640, H = 480;
    auto run = [&](int shift, int64_t& count) {
        auto px = scene(shift);
        xi_pack_builder b = pk->builder_new();
        xi::add_u8_image(xi::pack_v4_iface(), b, "frame", W, H, 1, px.data());
        xi_pack_handle in = pk->builder_seal(b);
        xi_pack_handle out = blob->run_pack_door(in);
        pk->release(in);
        count = -1;
        if (out) {
            pk->get_i64(out, "blob_count", &count);
            // product unchanged: no overlay keys in the product pack
            int64_t v = 0;
            CHECK(pk->get_i64(out, "plet/xi.overlay/$v", &v) == 0);
            pk->release(out);
        }
    };

    SECTION("unsubscribed: no frame, cost per run");
    double unsub_us = 0, sub_us = 0;
    {
        int64_t n = 0;
        run(0, n);                     // warm
        CHECK(n == 7);
        constexpr int runs = 200;
        const auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < runs; ++i) run(i % 8, n);
        unsub_us = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count() / runs;
        CHECK(frames.empty());
    }

    SECTION("subscribed: one frame with img + plet/xi.overlay/*");
    expose->exchange("{\"command\":\"subscribe\",\"channels\":[\"ui/blob0\"]}");
    CHECK(Overlay::demanded(&host, "ui/blob0"));
    {
        int64_t n = 0;
        frames.clear();
        run(0, n);
        CHECK(n == 7);
        CHECK(frames.size() == 1);
        if (!frames.empty()) {
            const auto& f = frames.back();
            CHECK(f.size() > 4 && std::memcmp(f.data(), "XEX1", 4) == 0);
            std::vector<uint8_t> body(f.begin() + 4, f.end());
            Node fr = decode(body);
            CHECK(fr.get("channel") && fr.get("channel")->s == "ui/blob0");
            const Node* entries = fr.get("frame");
            CHECK(entries != nullptr);
            if (entries) {
                CHECK(entries->get("img") != nullptr);
                CHECK(entries->get("blobs") != nullptr);
                const Node* v = entries->get("plet/xi.overlay/$v");
                CHECK(v && v->arr.size() == 2 && v->arr[0].i == XI_PACK_TAG_I64 && v->arr[1].i == 1);
                const Node* meta = entries->get("plet/xi.overlay/meta");
                CHECK(meta && meta->arr.size() == 2 && meta->arr[0].i == XI_PACK_TAG_MP);
                if (meta && meta->arr.size() == 2) {
                    const Node& m = meta->arr[1];
                    CHECK(m.get("src")->get("plugin")->s == "blob_analysis");
                    CHECK(m.get("settings")->get("threshold")->i == 128);
                    CHECK(m.get("layers")->arr[0].get("id")->s == "blobs");
                }
                const Node* draw = entries->get("plet/xi.overlay/draw");
                CHECK(draw && draw->arr.size() == 2);
                if (draw && draw->arr.size() == 2) {
                    const Node& g = draw->arr[1].arr[0];
                    CHECK(g.get("target")->s == "img");
                    CHECK(g.get("w")->i == W && g.get("h")->i == H);
                    const auto& prims = g.get("prims")->arr;
                    CHECK(prims.size() == 14);              // bbox + centroid per blob
                    // blob 0 = the 120x70 box at (40,40): pixel-centre bbox edges.
                    const Node& r = prims[0];
                    CHECK(r.get("k")->s == "rect" && r.get("id")->s == "0");
                    CHECK(r.get("x")->num() == 39.5 && r.get("y")->num() == 39.5);
                    CHECK(r.get("w")->num() == 120 && r.get("h")->num() == 70);
                    CHECK(r.get("v")->get("area")->i == 120 * 70);
                    CHECK(prims[1].get("k")->s == "point" && prims[1].get("id")->s == "0");
                    CHECK(prims[1].get("x")->num() == 99.5);  // centroid of 40..159
                }
            }
            if (const char* dump = std::getenv("OVERLAY_DUMP")) {
                if (FILE* fp = std::fopen(dump, "wb")) {
                    std::fwrite(f.data(), 1, f.size(), fp);
                    std::fclose(fp);
                    std::printf("dumped blob frame (%zu bytes) to %s\n", f.size(), dump);
                }
            }
        }
        constexpr int runs = 200;
        const auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < runs; ++i) run(i % 8 + 1, n);
        sub_us = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count() / runs;
    }
    std::printf("blob_analysis 640x480 7 blobs: unsubscribed %.1f us/run, subscribed (encode+overlay) %.1f us/run\n",
                unsub_us, sub_us);

    SECTION("overlay build cost alone (subscribed path)");
    {
        constexpr int runs = 2000, blobs = 500;
        size_t bytes = 0;
        const auto t0 = std::chrono::steady_clock::now();
        for (int i = 0; i < runs; ++i) {
            Overlay o;
            o.src("blob_analysis", "blob0").setting("threshold", 128).layer("blobs", "Blobs")
             .role("bbox", "Bounds").target("img", 640, 480);
            for (int k = 0; k < blobs; ++k) {
                const std::string id = std::to_string(k);
                o.rect(id, "bbox", "blobs", k, k, 10, 10).st(St::ok).v("area", 100).label("#" + id);
                o.point(id, "centroid", "blobs", k + 5, k + 5, xi::pluginlet::mk::cross).st(St::ok);
            }
            bytes = o.finish()[2].value.size();
        }
        const double us = std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - t0).count() / runs;
        std::printf("overlay build 500 blobs (1000 prims) + finish: %.1f us, draw entry %zu bytes\n", us, bytes);
    }

    xi::binary_sink() = nullptr;
    expose->exchange("{\"command\":\"unsubscribe\",\"channels\":[\"ui/blob0\"]}");

    if (g_failures) { std::fprintf(stderr, "\n%d FAILURE(S)\n", g_failures); return 1; }
    std::printf("\nALL PASS\n");
    return 0;
}
