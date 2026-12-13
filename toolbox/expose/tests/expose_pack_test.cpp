//
// expose_frame_test.cpp — the polaris2 wave-2 GENERIC PROOF (docs/new_gen/08
// Wave 2 step 3): the REAL expose DLL walks a sealed pack with ZERO producer
// knowledge and emits it as an XEX1 wire frame.
//
// Loads the shipped expose plugin through the genuine C-ABI load path and drives
// the xi.pack@1 pack-in door:
//
//   * DOOR PROBE — expose (a SINK) now publishes xi_plugin_get_interface and
//     answers ("xi.pack", 1): it consumes packs.
//   * v3 opt-in — with frame_wire_v3 set, a subscribed channel's frame is dumped
//     as the canonical XEX1-v3 frame (scalars/str/mp pass through, image inlined
//     as raw bin). The emitted bytes are captured off the host binary sink and
//     decoded back — channel/seq lifted from $channel/$seq, every entry present.
//   * v1 default — without the opt-in, the same walk produces the legacy XEX1-v1
//     display frame (v:1), so existing clients keep working by default.
//   * SUBSCRIPTION GATING — an unsubscribed channel emits nothing.
//   * OWNERS — subscriptions ref-counted per owner; a new session drops the old one's.
//
// LoadLibraryA/GetProcAddress/HMODULE/GetLastError for the loader below:
// real <windows.h> on Windows, dlopen/dlsym shim on POSIX (same names).
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_dynlib.hpp>

#include <xi/xi_cabi_adapter.hpp>   // CAbiInstanceAdapter (has_pack_door / run_pack_door)
#include <xi/xi_image_pool.hpp>     // make_host_api + cumulative().live_now
#include <xi/xi_pack_abi.hpp>      // install_pack_abi + pack_v1_iface + PackRegistry
#include <xi/xi_binary_sink.hpp>    // capture emit_binary (the plugin -> WS byte pipe)
#include <xi/xi_mp.hpp>             // decode the emitted XEX1 body
#include <xi/xi_expose_gate.hpp>    // the gate word (Step Map D5)

#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <memory>
#include <string>
#include <vector>

#ifndef EXPOSE_DLL_PATH
#define EXPOSE_DLL_PATH "xi-expose.dll"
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

// --- capture the plugin's emit_binary off the host sink ---------------------
static std::vector<std::vector<uint8_t>> g_emitted;
static void capture_binary(const void* data, int len) {
    const uint8_t* p = static_cast<const uint8_t*>(data);
    g_emitted.emplace_back(p, p + (len > 0 ? len : 0));
}

// --- a tiny XEX1 body walker (canonical msgpack) ----------------------------
static bool skip_wire_value(xi::mp::Reader& r) {
    xi::mp::Element e;
    if (r.next(e) != xi::mp::Status::Ok) return false;
    if (e.kind == xi::mp::Kind::Array) {
        for (uint32_t i = 0; i < e.len; ++i) if (!skip_wire_value(r)) return false;
    } else if (e.kind == xi::mp::Kind::Map) {
        for (uint32_t i = 0; i < e.len; ++i) { if (!skip_wire_value(r)) return false; if (!skip_wire_value(r)) return false; }
    }
    return true;
}
static std::string wire_str(const xi::mp::Element& e) {
    return std::string(reinterpret_cast<const char*>(e.data), e.len);
}

// Decoded view of an XEX1-v3 frame (only the fields this test asserts).
struct V3View {
    bool ok = false;
    bool tags_ok = true;   // every asserted entry carried its expected XI_PACK_TAG_*
    int64_t v = 0, seq = 0;
    std::string channel;
    bool has_count = false; int64_t count = 0;
    bool has_score = false; double score = 0;
    std::string origin;
    bool has_label = false; std::string label = "";
    bool has_image = false; int64_t iw = 0, ih = 0, ic = 0;
    std::vector<uint8_t> px;
};

static V3View decode_v3(const std::vector<uint8_t>& frame) {
    V3View out;
    if (frame.size() < 5 || frame[0] != 'X' || frame[1] != 'E' || frame[2] != 'X' || frame[3] != '1')
        return out;
    xi::mp::Reader r(frame.data() + 4, frame.size() - 4);
    xi::mp::Element top;
    if (r.next(top) != xi::mp::Status::Ok || top.kind != xi::mp::Kind::Map) return out;
    for (uint32_t i = 0; i < top.len; ++i) {
        xi::mp::Element k;
        if (r.next(k) != xi::mp::Status::Ok || k.kind != xi::mp::Kind::Str) return out;
        std::string key = wire_str(k);
        if (key == "v" || key == "seq") {
            xi::mp::Element v; if (r.next(v) != xi::mp::Status::Ok) return out;
            (key == "v" ? out.v : out.seq) = v.i;
        } else if (key == "channel") {
            xi::mp::Element v; if (r.next(v) != xi::mp::Status::Ok || v.kind != xi::mp::Kind::Str) return out;
            out.channel = wire_str(v);
        } else if (key == "frame") {
            xi::mp::Element fm; if (r.next(fm) != xi::mp::Status::Ok || fm.kind != xi::mp::Kind::Map) return out;
            for (uint32_t j = 0; j < fm.len; ++j) {
                xi::mp::Element fk;
                if (r.next(fk) != xi::mp::Status::Ok || fk.kind != xi::mp::Kind::Str) return out;
                std::string fkey = wire_str(fk);
                // v3: every entry is a [tag, value] pair.
                xi::mp::Element arr;
                if (r.next(arr) != xi::mp::Status::Ok || arr.kind != xi::mp::Kind::Array || arr.len != 2) return out;
                xi::mp::Element tg;
                if (r.next(tg) != xi::mp::Status::Ok || tg.kind != xi::mp::Kind::Int) return out;
                const int64_t tag = tg.i;
                if (fkey == "count")      { xi::mp::Element v; r.next(v); out.has_count = true; out.count = v.i;
                                            out.tags_ok = out.tags_ok && tag == XI_PACK_TAG_I64; }
                else if (fkey == "score") { xi::mp::Element v; r.next(v); out.has_score = true; out.score = v.d;
                                            out.tags_ok = out.tags_ok && tag == XI_PACK_TAG_F64; }
                else if (fkey == "$origin") {
                    xi::mp::Element v; r.next(v); out.origin = wire_str(v);
                    out.tags_ok = out.tags_ok && tag == XI_PACK_TAG_STR;
                }
                else if (fkey == "label") { xi::mp::Element v; r.next(v); out.has_label = true; out.label = wire_str(v);
                                            out.tags_ok = out.tags_ok && tag == XI_PACK_TAG_STR; }
                else if (fkey == "frame") {  // xi/image self-describing BLOB (spec 30)
                    out.tags_ok = out.tags_ok && tag == XI_PACK_TAG_BLOB;
                    // The blob value is the ENTIRE self-describing buffer as one
                    // bin (magic + desc_len + descriptor + pad + payload). Validate
                    // the head, then read w/h/c from the descriptor + px = payload.
                    xi::mp::Element bin;
                    if (r.next(bin) != xi::mp::Status::Ok || bin.kind != xi::mp::Kind::Bin) return out;
                    if (!xi::blob_head_validate(bin.data, bin.len)) return out;
                    const uint32_t desc_len = xi::pack_mp_detail::get_u32_le(bin.data + 4);
                    const uint64_t payload_off = xi::blob_payload_off(desc_len);
                    out.has_image = true;
                    xi::mp::Reader dr(bin.data + 8, desc_len);
                    xi::mp::Element dm; dr.next(dm);   // the descriptor map
                    for (uint32_t m = 0; m < dm.len; ++m) {
                        xi::mp::Element ik; dr.next(ik); std::string ikey = wire_str(ik);
                        xi::mp::Element iv; dr.next(iv);
                        if (ikey == "w") out.iw = iv.i;
                        else if (ikey == "h") out.ih = iv.i;
                        else if (ikey == "c") out.ic = iv.i;
                    }
                    out.px.assign(bin.data + payload_off, bin.data + bin.len);
                } else if (!skip_wire_value(r)) return out;   // opaque entry value (e.g. mp)
            }
        } else if (!skip_wire_value(r)) return out;
    }
    out.ok = true;
    return out;
}

int main() {
    std::printf("[test] expose pack door (generic walk -> XEX1-v3)\n");

    xi::install_pack_abi();
    xi_host_api host = xi::ImagePool::make_host_api();
    const xi_pack_v1* fi = xi::pack_v1_iface();
    xi::binary_sink() = &capture_binary;

    const int base_live = xi::ImagePool::instance().cumulative().live_now;

    HMODULE dll = LoadLibraryA(EXPOSE_DLL_PATH);
    if (!dll) { std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", EXPOSE_DLL_PATH, GetLastError()); return 1; }
    auto factory = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
    auto get_iface = reinterpret_cast<xi_plugin_get_interface_fn>(GetProcAddress(dll, "xi_plugin_get_interface"));
    CHECK(factory != nullptr);
    CHECK(get_iface != nullptr);
    if (!factory) return 1;
    void* inst = factory(&host, "sink0");
    CHECK(inst != nullptr);
    if (!inst) return 1;
    auto expose = std::make_unique<xi::CAbiInstanceAdapter>("sink0", "sink0", dll, inst);

    // ---------------------------------------------------------------------
    // (A) Door probe: expose (a sink) publishes xi.pack@1.
    // ---------------------------------------------------------------------
    SECTION("door probe: expose answers xi.pack@1 (it consumes packs)");
    CHECK(get_iface && get_iface("xi.pack", 1) != nullptr);
    CHECK(expose->has_pack_door());

    // Build one input pack: reserved $channel/$seq + a generic entry mix.
    std::vector<uint8_t> pixels = {10, 20, 30, 40};   // 2x2x1 gray
    auto build_input = [&]() -> xi_pack_handle {
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_str(b, "$channel", "cam0", 4);
        fi->builder_add_i64(b, "$seq", 7);
        fi->builder_add_i64(b, "count", 42);
        fi->builder_add_f64(b, "score", 1.5);
        fi->builder_add_str(b, "$origin", "trial", 5);
        fi->builder_add_str(b, "label", "ok", 2);
        xi::add_u8_image(xi::pack_v4_iface(), b, "frame", 2, 2, 1, pixels.data());
        return fi->builder_seal(b);
    };

    // ---------------------------------------------------------------------
    // (B) v3 opt-in: subscribed channel -> a decodable XEX1-v3 canonical dump.
    // ---------------------------------------------------------------------
    SECTION("v3 opt-in: generic walk emits the canonical frame dump");
    CHECK(expose->set_def("{\"frame_wire_v3\":true}"));
    expose->exchange("{\"command\":\"subscribe\",\"channels\":[\"cam0\"]}");
    g_emitted.clear();
    {
        xi_pack_handle in = build_input();
        xi_pack_handle ack = expose->run_pack_door(in);
        CHECK(ack != XI_PACK_NULL);
        if (ack) {
            const char* c = nullptr; int32_t cl = 0;
            CHECK(fi->get_str(ack, "channel", &c, &cl) == 1 && std::string(c, cl) == "cam0");
            int64_t seen = -1;
            CHECK(fi->get_i64(ack, "seen", &seen) == 1 && seen == 1);
            fi->release(ack);
        }
        fi->release(in);

        CHECK(g_emitted.size() == 1);
        if (g_emitted.size() == 1) {
            V3View d = decode_v3(g_emitted[0]);
            CHECK(d.ok);
            CHECK(d.v == 3);
            CHECK(d.tags_ok);                // every entry carried its XI_PACK_TAG_* on the wire
            CHECK(d.channel == "cam0");      // lifted from the $channel entry
            CHECK(d.seq == 7);               // lifted from the $seq entry
            CHECK(d.has_count && d.count == 42);
            CHECK(d.has_score && d.score == 1.5);
            CHECK(d.origin == "trial");
            CHECK(d.has_label && d.label == "ok");
            CHECK(d.has_image && d.iw == 2 && d.ih == 2 && d.ic == 1);
            CHECK(d.px == pixels);           // pixels inlined as bin, byte-for-byte
        }
    }

    // ---------------------------------------------------------------------
    // (C) v1 default: without the opt-in, the same walk emits a v1 frame.
    // ---------------------------------------------------------------------
    SECTION("v1 default: opt-out emits the legacy display frame (v:1)");
    static int encode_calls = 0;
    xi::compress_sink() = [](const void* px, int w, int h, int c, int q, void* dst, int cap) {
        ++encode_calls;
        CHECK(w == 2 && h == 2 && c == 1 && q == 85);
        CHECK(static_cast<const uint8_t*>(px)[3] == 40);
        if (cap < 1) return -1;
        *static_cast<uint8_t*>(dst) = 42;
        return 1;
    };
    CHECK(expose->set_def("{\"frame_wire_v3\":false}"));
    g_emitted.clear();
    {
        xi_pack_handle in = build_input();
        xi_pack_handle ack = expose->run_pack_door(in);
        if (ack) fi->release(ack);
        fi->release(in);
        CHECK(g_emitted.size() == 1);
        if (g_emitted.size() == 1) {
            const auto& w = g_emitted[0];
            CHECK(w.size() > 5 && w[0] == 'X' && w[3] == '1');
            // v1 body is a fixmap; its first key is "v" -> 1. Just confirm the
            // magic + that the canonical decoder does NOT see a v3 marker.
            V3View d = decode_v3(w);
            CHECK(d.v == 1);
        }
    }

    CHECK(encode_calls == 1);
    SECTION("missing xi.preview@1 skips JPEG even with a host encoder installed");
    {
        auto no_preview = host;
        no_preview.get_interface = [](const char* id, uint32_t version) -> const void* {
            if (id && std::strcmp(id, "xi.preview") == 0) return nullptr;
            return xi::ImagePool::get_interface_impl(id, version);
        };
        auto sink = std::make_unique<xi::CAbiInstanceAdapter>(
            "no_preview", "no_preview", dll, factory(&no_preview, "no_preview"));
        CHECK(sink->set_def(R"({"frame_wire_v3":false})"));
        sink->exchange(R"({"command":"subscribe","channels":["cam0"]})");
        g_emitted.clear();
        auto in = build_input();
        auto ack = sink->run_pack_door(in);
        if (ack) fi->release(ack);
        fi->release(in);
        CHECK(encode_calls == 1);
        CHECK(g_emitted.size() == 1 && decode_v3(g_emitted.front()).v == 1);
    }
    xi::compress_sink() = nullptr;

    // ---------------------------------------------------------------------
    // (D) Subscription gating: an unsubscribed channel emits nothing.
    // ---------------------------------------------------------------------
    SECTION("gating: unsubscribed channel pushes no binary frame");
    expose->exchange("{\"command\":\"unsubscribe\",\"channels\":[\"cam0\"]}");
    g_emitted.clear();
    {
        xi_pack_handle in = build_input();
        xi_pack_handle ack = expose->run_pack_door(in);
        if (ack) fi->release(ack);
        fi->release(in);
        CHECK(g_emitted.empty());
    }

    // ---------------------------------------------------------------------
    // (E) Owner ref-count + per-connection cleanup: one viewer leaving never cuts
    //     another; a closing connection ($conn_closed) drops everything it owned.
    // ---------------------------------------------------------------------
    SECTION("owners: ref-counted per (conn, owner); $conn_closed drops that connection's");
    auto subq = [&](const char* ch) {
        return expose->exchange(std::string("{\"command\":\"subscribed\",\"channel\":\"") + ch + "\"}");
    };
    auto is_on = [&](const char* ch) { return subq(ch).find("\"subscribed\":true") != std::string::npos; };
    auto ex = [&](const std::string& j) { return expose->exchange(j); };
    // two viewers on connection s1
    ex("{\"command\":\"subscribe\",\"channels\":[\"steps\"],\"owner\":\"panel\",\"$conn\":1}");
    std::string r = ex("{\"command\":\"subscribe\",\"channels\":[\"steps\"],\"owner\":\"hmi\",\"$conn\":1}");
    CHECK(r.find("\"owners\":{\"steps\":2}") != std::string::npos);
    ex("{\"command\":\"subscribe\",\"channels\":[\"steps\"],\"owner\":\"hmi\",\"$conn\":1}");  // idempotent
    CHECK(subq("steps").find("\"owners\":2") != std::string::npos);
    ex("{\"command\":\"unsubscribe\",\"channels\":[\"steps\"],\"owner\":\"panel\",\"$conn\":1}");
    CHECK(is_on("steps"));                                   // hmi still holds it
    ex("{\"command\":\"unsubscribe\",\"channels\":[\"steps\"]}"); // anonymous leave: not hmi's ref
    CHECK(is_on("steps"));
    ex("{\"command\":\"unsubscribe\",\"channels\":[\"steps\"],\"owner\":\"hmi\",\"$conn\":1}");
    CHECK(!is_on("steps"));                                  // last owner gone
    // owner-wide unsubscribe (no channels): drops every channel it holds
    ex("{\"command\":\"subscribe\",\"channels\":[\"a\",\"b\"],\"owner\":\"w\",\"$conn\":1}");
    ex("{\"command\":\"unsubscribe\",\"owner\":\"w\",\"$conn\":1}");
    CHECK(!is_on("a") && !is_on("b"));
    // a viewer dies without unsubscribing; the host's $conn_closed notice drops its refs
    ex("{\"command\":\"subscribe\",\"channels\":[\"steps\",\"cam0\"],\"owner\":\"panel\",\"$conn\":1}");
    ex("{\"command\":\"subscribe\",\"channels\":[\"legacy\"]}");          // anonymous: survives
    ex("{\"command\":\"subscribe\",\"channels\":[\"cam0\"],\"owner\":\"hmi\",\"$conn\":2}");
    ex("{\"command\":\"$conn_closed\",\"conn\":1}");     // connection 1 went away
    CHECK(!is_on("steps"));                                  // conn 1's panel dropped with it
    CHECK(subq("cam0").find("\"owners\":1") != std::string::npos);
    CHECK(is_on("legacy"));
    // gating follows the ref-count on the hot path too
    g_emitted.clear();
    {
        xi_pack_handle in = build_input();                   // channel cam0 (held by hmi)
        xi_pack_handle ack = expose->run_pack_door(in);
        if (ack) fi->release(ack);
        fi->release(in);
        CHECK(g_emitted.size() == 1);
    }
    ex("{\"command\":\"unsubscribe\",\"owner\":\"hmi\",\"$conn\":2}");
    ex("{\"command\":\"unsubscribe\",\"channels\":[\"legacy\"]}");
    g_emitted.clear();
    {
        xi_pack_handle in = build_input();
        xi_pack_handle ack = expose->run_pack_door(in);
        if (ack) fi->release(ack);
        fi->release(in);
        CHECK(g_emitted.empty());
    }
    CHECK(ex("{\"command\":\"subscribed\"}").find("\"subscribed\":[]") != std::string::npos);

    // ---------------------------------------------------------------------
    // (F) Gate word (Step Map D5): the address of a never-freed generation
    //     word; gen moves on every subscribed-set change and only then.
    // ---------------------------------------------------------------------
    SECTION("gate word: gen bumps exactly on subscribed-set changes; dead on destroy");
    const xi::ExposeGateWord* word = nullptr;
    {
        std::string g = ex("{\"command\":\"gate\"}");
        auto p = g.find("\"word\":\"");
        CHECK(p != std::string::npos);
        if (p != std::string::npos)
            word = reinterpret_cast<const xi::ExposeGateWord*>(
                (uintptr_t)std::strtoull(g.c_str() + p + 8, nullptr, 16));
        CHECK(word && word->magic == xi::kExposeGateMagic && word->dead.load() == 0);
        CHECK(g.find("\"magic\":" + std::to_string(xi::kExposeGateMagic)) != std::string::npos);
    }
    if (word) {
        const uint64_t g0 = word->gen.load();
        ex("{\"command\":\"subscribe\",\"channels\":[\"xi.steps\"],\"owner\":\"a\",\"session\":\"s3\"}");
        CHECK(word->gen.load() == g0 + 1);
        ex("{\"command\":\"subscribe\",\"channels\":[\"xi.steps\"],\"owner\":\"b\",\"session\":\"s3\"}");
        CHECK(word->gen.load() == g0 + 1);                 // 2nd owner: set unchanged
        ex("{\"command\":\"unsubscribe\",\"channels\":[\"xi.steps\"],\"owner\":\"a\",\"session\":\"s3\"}");
        CHECK(word->gen.load() == g0 + 1);                 // b still holds it
        // the subscribed answer carries the same gen; prefix filters
        ex("{\"command\":\"subscribe\",\"channels\":[\"xi.show:slot[1]/量測\",\"cam9\"],\"owner\":\"b\",\"session\":\"s3\"}");
        CHECK(word->gen.load() == g0 + 3);
        std::string q = ex("{\"command\":\"subscribed\",\"prefix\":\"xi.\"}");
        CHECK(q.find("\"gen\":" + std::to_string(g0 + 3)) != std::string::npos);
        CHECK(q.find("xi.show:slot[1]/量測") != std::string::npos && q.find("cam9") == std::string::npos);
        CHECK(q.find("xi.steps") != std::string::npos);
        std::string st = ex("{\"command\":\"gate_stats\"}");
        CHECK(st.find("\"gate_handouts\":1") != std::string::npos);

        // ---------------------------------------------------------------
        // (G) Show channels (D6): retained only while subscribed, EVICTED on
        //     unsubscribe; an unsubscribed show frame is never stored.
        // ---------------------------------------------------------------
        SECTION("show channels: retained while watched, evicted on unsubscribe");
        auto push_show = [&](const char* chan) {
            xi_pack_builder b = fi->builder_new();
            fi->builder_add_str(b, "$channel", chan, (int32_t)std::strlen(chan));
            fi->builder_add_i64(b, "$seq", 9);
            xi::add_u8_image(xi::pack_v4_iface(), b, "roi", 2, 2, 1, pixels.data());
            xi_pack_handle in = fi->builder_seal(b);
            xi_pack_handle ack = expose->run_pack_door(in);
            if (ack) fi->release(ack);
            fi->release(in);
        };
        auto found = [&](const char* chan) {
            return ex(std::string("{\"command\":\"get\",\"channel\":\"") + chan + "\"}")
                       .find("\"found\":true") != std::string::npos;
        };
        g_emitted.clear();
        push_show("xi.show:slot[1]/量測");
        CHECK(g_emitted.size() == 1 && found("xi.show:slot[1]/量測"));
        push_show("xi.show:slot[2]/量測");                 // nobody watches: not stored
        CHECK(g_emitted.size() == 1 && !found("xi.show:slot[2]/量測"));
        push_show("plain_unwatched");                      // ordinary channels keep "latest"
        CHECK(found("plain_unwatched"));
        CHECK(ex("{\"command\":\"gate_stats\"}").find("\"retained_show\":1") != std::string::npos);
        ex("{\"command\":\"unsubscribe\",\"owner\":\"b\",\"session\":\"s3\"}");
        CHECK(!found("xi.show:slot[1]/量測"));             // evicted with its last owner
        CHECK(found("plain_unwatched") && found("cam0"));  // others untouched
        CHECK(ex("{\"command\":\"gate_stats\"}").find("\"retained_show\":0") != std::string::npos);
        CHECK(word->gen.load() == g0 + 6);
    }

    // ---- teardown + pool balance ----
    xi::binary_sink() = nullptr;
    const uint64_t gen_before = word ? word->gen.load() : 0;
    expose.reset();          // ~CAbiInstanceAdapter -> xi_plugin_destroy + leak sweep
    FreeLibrary(dll);
    // The gate word outlives the instance AND the DLL (process heap, never
    // freed): a script that cached it reads dead=1 and a moved gen.
    if (word) {
        CHECK(word->magic == xi::kExposeGateMagic);
        CHECK(word->dead.load() == 1);
        CHECK(word->gen.load() == gen_before + 1);
    }

    CHECK(xi::ImagePool::instance().cumulative().live_now == base_live);
    CHECK(xi::PackRegistry::instance().live_frames() == 0);

    if (g_failures == 0) { std::printf("\nALL TESTS PASSED\n"); return 0; }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
