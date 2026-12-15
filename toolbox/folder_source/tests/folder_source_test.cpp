//
// folder_source_test.cpp — folder_source end to end against the REAL
// xi-folder_source + xi-imgcodec DLLs through the REAL capability plane.
//
// Fixtures are generated here (stb_image_write to memory, written through
// std::filesystem so a non-ASCII folder name works): PNG + BMP images, a
// non-image file, a corrupt .png, a testset.json with labels, a missing file,
// an escaping path, a default label and an explicit null label.
//
// Asserts: folder list order + extension filter; emitted pack shape (frame
// pixels, $origin, $file, $label, index); pattern; end of list / loop / seek /
// out of range / bad args; door tick + door index; testset list semantics
// (explicit list wins, missing -> missing_file fault, invalid entry ->
// invalid_item fault, cursor advances); bad testset.json; empty / missing
// folder; project-relative path resolution; timed mode; exchange + door +
// worker + rescan hammering one cursor; no decoder -> no_decoder fault;
// pack-registry and image-pool balance.
//
#include <xi/xi_dynlib.hpp>          // LoadLibraryA/GetProcAddress (dlopen shim on POSIX)

#include <xi/xi_abi.hpp>             // xi::PackIn
#include <xi/xi_cap_abi.hpp>         // install_cap_plane
#include <xi/xi_cabi_adapter.hpp>    // CAbiInstanceAdapter
#include <xi/xi_frame.hpp>           // read_acq
#include <xi/xi_image_pool.hpp>      // make_host_api, ImagePoolOwnerScope
#include <xi/xi_instance.hpp>        // InstanceRegistry
#include <xi/xi_instance_folders.hpp>
#include <xi/xi_pack_abi.hpp>        // install_pack_abi, PackRegistry
#include <xi/xi_seh.hpp>
#include <xi/xi_trigger_bus.hpp>

#include "stb_image_write.h"
#include "yyjson.h"

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <memory>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#ifndef FOLDER_SOURCE_DLL_PATH
#define FOLDER_SOURCE_DLL_PATH "folder_source/xi-folder_source.dll"
#endif
#ifndef IMGCODEC_DLL_PATH
#define IMGCODEC_DLL_PATH "imgcodec/xi-imgcodec.dll"
#endif

namespace fs = std::filesystem;

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::printf("[test] %s\n", name)

// ---- fixtures ---------------------------------------------------------------
static std::string u8s(const fs::path& p) {
    auto u = p.generic_u8string();
    return std::string(reinterpret_cast<const char*>(u.data()), u.size());
}
static void put_file(const fs::path& p, const void* data, size_t n) {
    fs::create_directories(p.parent_path());
    std::ofstream o(p, std::ios::binary);
    o.write(static_cast<const char*>(data), (std::streamsize)n);
}
static void put_text(const fs::path& p, const std::string& s) { put_file(p, s.data(), s.size()); }
static void mem_writer(void* ctx, void* data, int size) {
    auto* v = static_cast<std::vector<uint8_t>*>(ctx);
    v->insert(v->end(), (uint8_t*)data, (uint8_t*)data + size);
}
static std::vector<uint8_t> pixels(int w, int h, int c, int seed) {
    std::vector<uint8_t> px((size_t)w * h * c);
    for (size_t i = 0; i < px.size(); ++i) px[i] = (uint8_t)((i * 37 + seed * 11) & 0xFF);
    return px;
}
static void put_png(const fs::path& p, int w, int h, int c, const std::vector<uint8_t>& px) {
    std::vector<uint8_t> out;
    stbi_write_png_to_func(mem_writer, &out, w, h, c, px.data(), w * c);
    put_file(p, out.data(), out.size());
}
static void put_bmp(const fs::path& p, int w, int h, const std::vector<uint8_t>& px) {
    std::vector<uint8_t> out;
    stbi_write_bmp_to_func(mem_writer, &out, w, h, 3, px.data());
    put_file(p, out.data(), out.size());
}
static std::string sv(yyjson_val* v) { return yyjson_is_str(v) ? yyjson_get_str(v) : "<none>"; }
static std::string jesc(const std::string& s) { std::string o; xi::json_escape_into(o, s); return o; }

// ---- reply parsing ----------------------------------------------------------
struct Reply {
    yyjson_doc* d = nullptr;
    explicit Reply(const std::string& s) { d = yyjson_read(s.c_str(), s.size(), 0); }
    ~Reply() { yyjson_doc_free(d); }
    yyjson_val* get(const char* k) const { return d ? yyjson_obj_get(yyjson_doc_get_root(d), k) : nullptr; }
    int64_t i(const char* k, int64_t def = -999) const { auto v = get(k); return yyjson_is_int(v) ? yyjson_get_sint(v) : def; }
    bool b(const char* k) const { return yyjson_get_bool(get(k)); }
    std::string s(const char* k) const { auto v = get(k); return yyjson_is_str(v) ? yyjson_get_str(v) : "<none>"; }
};

// ---- DLL + emission capture ----------------------------------------------------
struct Inst {
    std::shared_ptr<xi::CAbiInstanceAdapter> ad;
    bool create(HMODULE dll, const xi_host_api* host, const char* name, const char* plugin, bool reentrant) {
        auto f = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
        if (!f) return false;
        xi::ImagePoolOwnerScope scope;
        void* raw = scope.run_factory([&] { return f(host, name); });
        if (!raw) return false;
        ad = std::make_shared<xi::CAbiInstanceAdapter>(name, plugin, dll, raw, reentrant, 0);
        ad->adopt_owner_id(scope.release());
        xi::InstanceRegistry::instance().add(ad);
        return true;
    }
    void destroy(const char* name) { xi::InstanceRegistry::instance().remove(name); ad.reset(); }
};

struct Got {
    std::string origin, file, fault, fault_key;
    bool has_label = false;
    std::string label;
    int64_t index = -1;
    std::vector<uint8_t> acq;   // the `acq` entry's msgpack
    int w = 0, h = 0, c = 0;
    std::vector<uint8_t> px;
};

static std::mutex g_m;
static std::vector<xi_pack_handle> g_packs;
static const xi_pack_v1* g_fi = nullptr;
static const xi_pack_v4* g_fi4 = nullptr;

static std::vector<Got> take() {
    std::vector<xi_pack_handle> hs;
    { std::lock_guard<std::mutex> lk(g_m); hs.swap(g_packs); }
    std::vector<Got> out;
    for (xi_pack_handle h : hs) {
        xi::PackIn in(g_fi, h, g_fi4);
        Got g;
        g.origin = std::string(in.str("$origin").value_or("<none>"));
        g.file   = std::string(in.str("$file").value_or("<none>"));
        if (auto l = in.str("$label")) { g.has_label = true; g.label = std::string(*l); }
        g.fault     = std::string(in.str("$fault").value_or(""));
        g.fault_key = std::string(in.str("$fault_key").value_or(""));
        g.index = in.i64_or("index", -1);
        if (auto a = xi::frame::read_acq(in)) g.acq.assign(a->data(), a->data() + a->bytes_size());
        if (auto img = in.image_blob("frame")) {
            g.w = img->width; g.h = img->height; g.c = img->channels;
            g.px.assign(img->payload.begin(), img->payload.end());
        }
        out.push_back(std::move(g));
        xi::TriggerBus::instance().release_pack_(h);
    }
    return out;
}

static xi_pack_handle tick_pack(int64_t index = -1) {
    xi_pack_builder b = g_fi->builder_new();
    if (index >= 0) g_fi->builder_add_i64(b, "index", index);
    else            g_fi->builder_add_i64(b, "tick", 1);
    return g_fi->builder_seal(b);
}
static void door(xi::CAbiInstanceAdapter& ad, int64_t index = -1) {
    xi_pack_handle in = tick_pack(index);
    xi_pack_handle ack = ad.run_pack_door(in);
    if (ack != XI_PACK_NULL) g_fi->release(ack);
    g_fi->release(in);
}

int main() {
    std::printf("[test] folder_source — folder / testset source over the real decode capability\n");
    xi::install_seh_translator();
    static xi_host_api host = xi::ImagePool::make_host_api();
    xi::install_pack_abi();
    xi::install_cap_plane();
    g_fi  = static_cast<const xi_pack_v1*>(host.get_interface("xi.pack", 1));
    g_fi4 = static_cast<const xi_pack_v4*>(host.get_interface("xi.pack", 4));
    if (!g_fi || !g_fi4) { std::fprintf(stderr, "FAIL: no pack plane\n"); return 1; }
    const size_t frames_baseline = xi::PackRegistry::instance().live_frames();
    const int live_baseline = xi::ImagePool::instance().cumulative().live_now;

    xi::TriggerBus::instance().set_sink([](xi::TriggerEvent ev) {
        if (ev.pack == XI_PACK_NULL) return;
        std::lock_guard<std::mutex> lk(g_m);
        g_packs.push_back(ev.pack);
    });

    // ---- fixtures ------------------------------------------------------------
    const fs::path tmp = fs::temp_directory_path() / "xinsp2_folder_source_test";
    std::error_code ec;
    fs::remove_all(tmp, ec);
    const fs::path img_dir = tmp / fs::path(u8"畫像_ü");     // non-ASCII folder
    const auto px1 = pixels(4, 3, 1, 1);
    const auto px2 = pixels(3, 2, 3, 2);
    const auto px3 = pixels(2, 2, 3, 3);
    put_png(img_dir / "a" / "img001.png", 4, 3, 1, px1);
    put_png(img_dir / "a" / "img002.png", 3, 2, 3, px2);
    put_bmp(img_dir / "b" / "IMG003.BMP", 2, 2, px3);
    put_text(img_dir / "b" / "notes.txt", "not an image");
    put_text(img_dir / "c" / "corrupt.png", "definitely not a png");
    const std::string img_abs = u8s(img_dir);

    const fs::path proj = tmp / "proj";
    const fs::path ts = proj / "assets" / "testsets" / "demo";
    put_png(ts / "ok" / "1.png", 4, 3, 1, px1);
    put_png(ts / "ng" / "2.png", 3, 2, 3, px2);
    put_png(ts / "ok" / "3.png", 3, 2, 3, px2);
    put_png(ts / "ok" / "unlisted.png", 4, 3, 1, px1);
    put_text(ts / "testset.json", R"({
      "schema": "xi.testset/1", "name": "demo", "description": "fixture",
      "defaults": {"label": "UNSET"},
      "items": [
        {"file": "ok/1.png", "label": "OK", "tags": ["a"], "expect": {"area": {"min": 1, "max": 2}},
         "acq": {"exposure_us": 1200.5, "gain": 3, "light": {"channel": "top"}, "roi": [1, -2]}},
        {"file": "ng\\2.png", "label": "NG"},
        {"file": "ok/missing.png", "label": "OK"},
        {"file": "../escape.png"},
        {"file": "ok/3.png"},
        {"file": "ok/1.png", "label": null},
        7
      ]})");
    const fs::path empty_dir = tmp / "empty";
    fs::create_directories(empty_dir);
    fs::create_directories(proj / "instances" / "fs1");

    // ---- load ----------------------------------------------------------------
    HMODULE codec_dll = LoadLibraryA(IMGCODEC_DLL_PATH);
    HMODULE fs_dll = LoadLibraryA(FOLDER_SOURCE_DLL_PATH);
    if (!codec_dll || !fs_dll) { std::fprintf(stderr, "FAIL: LoadLibrary\n"); return 1; }
    Inst codec, src, src2;
    CHECK(codec.create(codec_dll, &host, "codec", "imgcodec", true));
    CHECK(src.create(fs_dll, &host, "fs0", "folder_source", false));
    xi::InstanceFolderRegistry::instance().set("fs1", (proj / "instances" / "fs1").string());
    CHECK(src2.create(fs_dll, &host, "fs1", "folder_source", false));
    if (!codec.ad || !src.ad || !src2.ad) return 1;
    auto& S = *src.ad;
    auto ex = [&](xi::CAbiInstanceAdapter& a, const std::string& cmd) { return a.exchange(cmd); };

    SECTION("unconfigured: status says no path, next emits nothing");
    {
        Reply r(ex(S, R"({"command":"status"})"));
        CHECK(r.s("mode") == "none");
        CHECK(r.s("list_error") == "no path configured");
        CHECK(r.b("decoder"));
        Reply n(ex(S, R"({"command":"next"})"));
        CHECK(!n.b("ok"));
        CHECK(n.s("reason") == "no_list");
        CHECK(take().empty());
    }

    SECTION("folder mode: recursive, image extensions only, sorted, non-ASCII path");
    {
        CHECK(S.set_def("{\"path\":" + jesc(img_abs) + "}"));
        Reply r(ex(S, R"({"command":"list"})"));
        CHECK(r.s("mode") == "folder");
        CHECK(r.i("total") == 4);
        yyjson_val* items = r.get("items");
        const char* want[] = {"a/img001.png", "a/img002.png", "b/IMG003.BMP", "c/corrupt.png"};
        CHECK(yyjson_arr_size(items) == 4);
        for (size_t i = 0; i < 4 && i < yyjson_arr_size(items); ++i) {
            yyjson_val* it = yyjson_arr_get(items, i);
            CHECK(sv(yyjson_obj_get(it, "file")) == want[i]);
            CHECK(yyjson_is_null(yyjson_obj_get(it, "label")));
        }
        Reply page(ex(S, R"({"command":"list","offset":3,"limit":10})"));
        CHECK(yyjson_arr_size(page.get("items")) == 1);
        Reply bad(ex(S, R"({"command":"list","offset":"x"})"));
        CHECK(bad.s("error") == "wrong_type");
        const std::string def = S.get_def();
        CHECK(def.find("\"loop\":false") != std::string::npos);
        CHECK(Reply(def).s("path") == img_abs);
    }

    SECTION("next: frame pixels, $origin inject, $file, index; corrupt -> decode_failed");
    {
        for (int k = 0; k < 4; ++k) {
            Reply n(ex(S, R"({"command":"next"})"));
            CHECK(n.b("ok"));
        }
        auto g = take();
        CHECK(g.size() == 4);
        if (g.size() == 4) {
            CHECK(g[0].origin == "inject" && g[0].file == "a/img001.png" && g[0].index == 0);
            CHECK(!g[0].has_label && g[0].fault.empty());
            CHECK(g[0].w == 4 && g[0].h == 3 && g[0].c == 1 && g[0].px == px1);
            CHECK(g[1].w == 3 && g[1].h == 2 && g[1].c == 3 && g[1].px == px2);
            CHECK(g[2].file == "b/IMG003.BMP" && g[2].w == 2 && g[2].c == 3 && g[2].px == px3);
            CHECK(g[3].file == "c/corrupt.png" && g[3].fault == "decode_failed");
            CHECK(g[3].fault_key == "frame" && g[3].w == 0 && g[3].origin == "inject");
        }
        Reply st(ex(S, R"({"command":"status"})"));
        CHECK(st.i("frames") == 3 && st.i("faults") == 1);
        CHECK(st.i("position") == 4 && st.i("current") == 3);
    }

    SECTION("end of list: next refuses, door tick emits nothing; loop wraps");
    {
        Reply n(ex(S, R"({"command":"next"})"));
        CHECK(!n.b("ok") && n.s("reason") == "end");
        door(S);
        CHECK(take().empty());
        Reply c(ex(S, R"({"command":"configure","loop":true})"));
        CHECK(c.b("ok") && c.b("loop"));
        CHECK(c.i("position") == 4);                      // loop alone does not rescan
        door(S);
        auto g = take();
        CHECK(g.size() == 1 && g[0].index == 0);
        Reply bad(ex(S, R"({"command":"configure","loop":"yes"})"));
        CHECK(bad.s("error") == "wrong_type" && bad.s("key") == "loop");
        CHECK(!S.set_def(R"({"fps":"fast"})"));
        CHECK(!S.set_def("not json"));
        CHECK(S.set_def(R"({"loop":false})"));
    }

    SECTION("seek: emit / cursor-only / out of range / bad args; door index");
    {
        Reply s2(ex(S, R"({"command":"seek","index":2})"));
        CHECK(s2.b("ok"));
        yyjson_val* em = s2.get("emitted");
        CHECK(yyjson_get_sint(yyjson_obj_get(em, "index")) == 2);
        CHECK(s2.i("position") == 3);
        auto g = take();
        CHECK(g.size() == 1 && g[0].file == "b/IMG003.BMP");
        for (const char* cmd : {R"({"command":"seek","index":-1})", R"({"command":"seek","index":4})",
                                R"({"command":"seek","index":99999999999})"}) {
            Reply r(ex(S, cmd));
            CHECK(!r.b("ok") && r.s("reason") == "out_of_range");
            CHECK(r.i("position") == 3);
        }
        CHECK(Reply(ex(S, R"({"command":"seek","index":"1"})")).s("error") == "wrong_type");
        CHECK(Reply(ex(S, R"({"command":"seek","index":1.5})")).s("error") == "wrong_type");
        CHECK(Reply(ex(S, R"({"command":"seek"})")).s("error") == "missing_input");
        Reply mv(ex(S, R"({"command":"seek","index":1,"emit":false})"));
        CHECK(mv.b("ok") && mv.i("position") == 1 && !mv.get("emitted"));
        CHECK(take().empty());
        ex(S, R"({"command":"next"})");
        g = take();
        CHECK(g.size() == 1 && g[0].index == 1);
        door(S, 0);                                       // door tick with index
        door(S, 9);                                       // out of range: nothing
        g = take();
        CHECK(g.size() == 1 && g[0].index == 0);
        Reply rw(ex(S, R"({"command":"rewind"})"));
        CHECK(rw.i("position") == 0 && rw.i("current") == -1);
        CHECK(Reply(ex(S, R"({"command":"bogus"})")).s("error") == "unknown_command");
    }

    SECTION("pattern: file-name glob (case-insensitive, '?'), path glob with '/'");
    {
        CHECK(S.set_def(R"({"pattern":"IMG00?.*"})"));
        CHECK(Reply(ex(S, R"({"command":"status"})")).i("total") == 3);
        CHECK(S.set_def(R"({"pattern":"b/*"})"));
        CHECK(Reply(ex(S, R"({"command":"status"})")).i("total") == 1);
        CHECK(S.set_def(R"({"pattern":"*.jpg"})"));
        CHECK(Reply(ex(S, R"({"command":"status"})")).i("total") == 0);
        Reply n(ex(S, R"({"command":"next"})"));
        CHECK(n.s("reason") == "empty");
        CHECK(S.set_def(R"({"pattern":""})"));
        CHECK(Reply(ex(S, R"({"command":"status"})")).i("total") == 4);
    }

    SECTION("testset: project-relative path, explicit list wins, labels, faults advance");
    auto& T = *src2.ad;
    {
        CHECK(T.set_def(R"({"path":"assets/testsets/demo"})"));
        Reply r(ex(T, R"({"command":"list"})"));
        CHECK(r.s("mode") == "testset");
        CHECK(r.s("name") == "demo" && r.s("description") == "fixture");
        CHECK(r.s("root") == u8s(ts));
        CHECK(r.i("total") == 7);                     // unlisted.png ignored
        CHECK(r.i("missing") == 1 && r.i("invalid") == 2);
        yyjson_val* items = r.get("items");
        auto state = [&](size_t i) { return sv(yyjson_obj_get(yyjson_arr_get(items, i), "state")); };
        CHECK(state(0) == "ok" && state(2) == "missing" && state(3) == "invalid" && state(6) == "invalid");
        CHECK(sv(yyjson_obj_get(yyjson_arr_get(items, 1), "file")) == "ng/2.png");

        for (int k = 0; k < 7; ++k) door(T);
        auto g = take();
        CHECK(g.size() == 7);
        if (g.size() == 7) {
            CHECK(g[0].label == "OK" && g[0].file == "ok/1.png" && g[0].px == px1 && g[0].fault.empty());
            CHECK(g[1].label == "NG" && g[1].file == "ng/2.png" && g[1].px == px2);
            CHECK(g[2].fault == "missing_file" && g[2].label == "OK" && g[2].fault_key == "$file");
            CHECK(g[3].fault == "invalid_item" && g[3].label == "UNSET" && g[3].file == "../escape.png");
            CHECK(g[4].label == "UNSET" && g[4].fault.empty() && g[4].file == "ok/3.png");
            CHECK(!g[5].has_label && g[5].fault.empty());
            CHECK(g[6].fault == "invalid_item" && g[6].index == 6);
            for (auto& x : g) CHECK(x.origin == "inject");
            // xi.frame/1 `acq`: the item's object, every value with its type.
            const xi::mp::MapReader acq(g[0].acq.data(), g[0].acq.size());
            CHECK(acq.f64("exposure_us") == 1200.5 && acq.i64("gain") == 3);
            CHECK(acq.map("light").str("channel") == "top" && acq.array("roi").i64(1) == -2);
            for (size_t k = 1; k < g.size(); ++k) CHECK(g[k].acq.empty());
        }
        door(T);
        CHECK(take().empty());                          // end, loop off

        CHECK(T.set_def(R"({"path":"assets/testsets/demo/testset.json","pattern":"ok/*"})"));
        Reply p(ex(T, R"({"command":"status"})"));
        CHECK(p.s("mode") == "testset");
        CHECK(p.i("total") == 6);                       // pattern drops ng/2.png only
    }

    SECTION("bad testset.json, empty folder, missing folder");
    {
        put_text(ts / "testset.json", R"({"schema":"xi.testset/2","items":[]})");
        CHECK(T.set_def(R"({"pattern":""})"));
        Reply a(ex(T, R"({"command":"status"})"));
        CHECK(a.i("total") == 0 && a.s("list_error").find("unsupported schema") != std::string::npos);
        put_text(ts / "testset.json", "{ \"items\": [ ");
        ex(T, R"({"command":"rescan"})");
        Reply b(ex(T, R"({"command":"status"})"));
        CHECK(b.s("list_error").find("parse error") != std::string::npos);
        Reply n(ex(T, R"({"command":"next"})"));
        CHECK(n.s("reason") == "no_list");
        put_text(ts / "testset.json", "\xEF\xBB\xBF{\"items\":[{\"file\":\"ok/3.png\"}]}");   // BOM, no schema
        ex(T, R"({"command":"rescan"})");
        Reply c(ex(T, R"({"command":"status"})"));
        CHECK(c.i("total") == 1 && yyjson_arr_size(c.get("warnings")) >= 1);

        CHECK(T.set_def("{\"path\":" + jesc(u8s(empty_dir)) + "}"));
        Reply e(ex(T, R"({"command":"next"})"));
        CHECK(e.i("total") == 0 && e.s("reason") == "empty");
        CHECK(T.set_def(R"({"path":"no/such/dir"})"));
        Reply m(ex(T, R"({"command":"status"})"));
        CHECK(m.s("list_error") == "path not found");
        CHECK(take().empty());
    }

    SECTION("timed mode: start needs fps; runs to the end then stops itself");
    {
        CHECK(S.set_def(R"({"fps":0,"loop":false})"));
        Reply r(ex(S, R"({"command":"start"})"));
        CHECK(!r.b("ok") && r.s("reason") == "fps_not_set");
        ex(S, R"({"command":"rewind"})");
        CHECK(S.set_def(R"({"fps":200})"));
        Reply s(ex(S, R"({"command":"start"})"));
        CHECK(s.b("ok") && s.b("streaming"));
        bool done = false;
        for (int k = 0; k < 300 && !done; ++k) {
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
            done = !Reply(ex(S, R"({"command":"status"})")).b("streaming");
        }
        CHECK(done);
        auto g = take();
        CHECK(g.size() == 4);
        for (size_t i = 0; i < g.size(); ++i) CHECK(g[i].index == (int64_t)i);
        ex(S, R"({"command":"stop"})");                // idempotent after self-stop
    }

    SECTION("concurrency: worker + exchange + door + rescan on one cursor");
    {
        CHECK(S.set_def(R"({"fps":1000,"loop":true})"));
        CHECK(Reply(ex(S, R"({"command":"start"})")).b("ok"));
        std::atomic<bool> go{true};
        std::thread a([&] {
            for (int k = 0; k < 200; ++k) {
                ex(S, k % 3 ? R"({"command":"next"})" : R"({"command":"seek","index":1})");
                ex(S, R"({"command":"list","limit":2})");
            }
        });
        std::thread b([&] { for (int k = 0; k < 200; ++k) door(S, k % 5 == 0 ? 2 : -1); });
        std::thread c([&] {
            for (int k = 0; k < 20; ++k) {
                ex(S, k % 2 ? R"({"command":"configure","pattern":"*.png"})"
                            : R"({"command":"configure","pattern":""})");
                ex(S, R"({"command":"rescan"})");
            }
        });
        std::thread d([&] {   // drain while it runs so the pool never fills up
            while (go) {
                for (auto& x : take()) {
                    if (x.origin != "inject") { CHECK(x.origin == "inject"); break; }
                    if (x.fault.empty() && x.w == 0) { CHECK(!"clean frame without pixels"); break; }
                }
                std::this_thread::sleep_for(std::chrono::milliseconds(2));
            }
        });
        a.join(); b.join(); c.join();
        Reply st(ex(S, R"({"command":"stop"})"));
        CHECK(!st.b("streaming"));
        go = false;
        d.join();
        take();
        CHECK(st.i("frames") + st.i("faults") >= 400);
        CHECK(S.set_def(R"({"fps":0,"loop":false,"pattern":""})"));
    }

    SECTION("no decoder: the codec instance goes away -> no_decoder fault pack");
    {
        codec.destroy("codec");
        ex(S, R"({"command":"rewind"})");
        Reply r(ex(S, R"({"command":"next"})"));
        CHECK(r.b("ok") && !r.b("decoder"));
        CHECK(sv(yyjson_obj_get(r.get("emitted"), "fault")) == "no_decoder");
        auto g = take();
        CHECK(g.size() == 1 && g[0].fault == "no_decoder" && g[0].file == "a/img001.png");
    }

    SECTION("teardown: pack registry + image pool balance");
    src.destroy("fs0");
    src2.destroy("fs1");
    xi::InstanceFolderRegistry::instance().clear("fs1");
    take();
    CHECK(xi::PackRegistry::instance().live_frames() == frames_baseline);
    CHECK(xi::ImagePool::instance().cumulative().live_now == live_baseline);
    xi::TriggerBus::instance().set_sink(nullptr);
    fs::remove_all(tmp, ec);

    if (g_failures == 0) { std::printf("[test] folder_source: ALL OK\n"); return 0; }
    std::fprintf(stderr, "[test] folder_source: %d FAILURE(S)\n", g_failures);
    return 1;
}
