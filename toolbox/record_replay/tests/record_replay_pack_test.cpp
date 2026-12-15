//
// record_replay_pack_test.cpp — polaris2 gate P3, THE CLOSED LOOP: record ->
// save -> replay, payload-identical (docs/new_gen/10 "persistence parity").
//
// Drives BOTH real DLLs end to end:
//
//   original pack --record_save pack door--> cap_000001.xex1
//                 --record_replay process()--> emitted pack (off the TriggerBus)
//
// The replayed pack matches the original plus $origin. The default sink
// skips it, and an opted-in sink writes the tagged encoder bytes.
//
// Also proves the fail-loud edge: a corrupt/truncated .xex1 in the replay dir
// emits a sealed $fault pack (never a partial frame), the ack carries the
// parser's reason, and the cursor advances past it (one bad file cannot wedge
// the loop). Pool + PackRegistry balance at the end.
//
// LoadLibraryA/GetProcAddress/HMODULE/GetLastError for the loader below:
// real <windows.h> on Windows, dlopen/dlsym shim on POSIX (same names).
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_dynlib.hpp>

#include <xi/xi_cabi_adapter.hpp>   // CAbiInstanceAdapter (run_pack_door)
#include <xi/xi_image_pool.hpp>     // make_host_api + cumulative().live_now
#include <xi/xi_pack_abi.hpp>       // install_pack_abi + pack_v1_iface + PackRegistry
#include <xi/xi_pack_contract.hpp>  // reserved keys: xi::pack_contract::kChannel/kSeq
#include <xi/xi_trigger_bus.hpp>    // the pack dispatch sink (TriggerBus)
#include <xi/xi_frame.hpp>           // write_acq / read_acq
#include <xi/xi_sha256.hpp>
#include <xi/xi_mp.hpp>             // xi::mp::Writer (build the nested-mp fixture entry)

#include "bundle_codec.hpp"         // a bundle's compressed frames
#include "xex1_pack_dump.hpp"       // encode_pack_v3 — the shared encoder (the oracle)

#include <cstdint>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <memory>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#ifndef RECORD_SAVE_DLL_PATH
#define RECORD_SAVE_DLL_PATH "xi-record_save.dll"
#endif
#ifndef RECORD_REPLAY_DLL_PATH
#define RECORD_REPLAY_DLL_PATH "xi-record_replay.dll"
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

static std::vector<uint8_t> read_file(const std::string& path) {
    std::ifstream in(path, std::ios::binary);
    return std::vector<uint8_t>((std::istreambuf_iterator<char>(in)),
                                std::istreambuf_iterator<char>());
}

// Full identity: same size, same key ORDER, same tags, same values — no key is
// skipped (the replay source restores $channel/$seq, so the replayed pack must
// carry the reserved entries too, in the same leading positions).
static void expect_packs_identical(const xi::Pack& a, const xi::Pack& b) {
    CHECK(a.size() == b.size());
    if (a.size() != b.size()) return;
    for (size_t i = 0; i < a.size(); ++i) {
        std::string_view ak = a.key_at(i), bk = b.key_at(i);
        CHECK(ak == bk);
        xi::PackTag at = a.tag_at(i), bt = b.tag_at(i);
        CHECK(at == bt);
        if (ak != bk || at != bt) continue;
        std::string key(ak);
        switch (at) {
            case xi::PackTag::I64: CHECK(*a.get_i64(key) == *b.get_i64(key)); break;
            case xi::PackTag::F64: CHECK(*a.get_f64(key) == *b.get_f64(key)); break;
            case xi::PackTag::Str: CHECK(*a.get_str(key) == *b.get_str(key)); break;
            case xi::PackTag::Bin: {
                auto x = *a.get_bin(key); auto y = *b.get_bin(key);
                CHECK(std::vector<uint8_t>(x.begin(), x.end()) ==
                      std::vector<uint8_t>(y.begin(), y.end()));
                break;
            }
            case xi::PackTag::Mp: {
                auto x = *a.get_mp(key); auto y = *b.get_mp(key);
                CHECK(std::vector<uint8_t>(x.begin(), x.end()) ==
                      std::vector<uint8_t>(y.begin(), y.end()));
                break;
            }
            case xi::PackTag::Blob: {
                // Self-describing blob (spec 30): descriptor + payload byte-identical.
                auto x = *a.get_blob(key); auto y = *b.get_blob(key);
                CHECK(std::vector<uint8_t>(x.desc.begin(), x.desc.end()) ==
                      std::vector<uint8_t>(y.desc.begin(), y.desc.end()));
                CHECK(std::vector<uint8_t>(x.payload.begin(), x.payload.end()) ==
                      std::vector<uint8_t>(y.payload.begin(), y.payload.end()));
                break;
            }
            default: break;
        }
    }
}

struct Dll {
    HMODULE h = nullptr;
    xi::PluginInfo::CFactoryFn factory = nullptr;
    void* inst = nullptr;
    std::unique_ptr<xi::CAbiInstanceAdapter> ad;

    bool load(const char* path, const xi_host_api* host, const char* name) {
        h = LoadLibraryA(path);
        if (!h) { std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", path, GetLastError()); return false; }
        factory = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(h, "xi_plugin_create"));
        if (!factory) return false;
        inst = factory(host, name);
        if (!inst) return false;
        ad = std::make_unique<xi::CAbiInstanceAdapter>(name, name, h, inst);
        return true;
    }
    void unload() { ad.reset(); if (h) { FreeLibrary(h); h = nullptr; } }
};

// Tick the replay source's pack door once (the "advance one file" verb). v12:
// the door IS the data plane — it ignores its input pack and emits the next
// file off the bus; the sealed (empty) ack pack is released here.
static void drive_process(const xi_pack_v1* fi, xi::CAbiInstanceAdapter& ad) {
    xi_pack_builder b = fi->builder_new();
    xi_pack_handle in = fi->builder_seal(b);
    xi_pack_handle ack = ad.run_pack_door(in);
    if (ack != XI_PACK_NULL) fi->release(ack);
    fi->release(in);
}

// The host as the replayer sees it, with a blob door that can refuse (no image memory).
static bool g_no_blobs = false;
static const void* (*g_real_get)(const char*, uint32_t) = nullptr;
static const void* get_interface_(const char* name, uint32_t version) {
    const void* p = g_real_get(name, version);
    if (!p || std::string(name) != "xi.pack" || version != 4) return p;
    static xi_pack_v4 v4 = *static_cast<const xi_pack_v4*>(p);
    static const auto real = v4.builder_add_blob;
    v4.builder_add_blob = [](auto... a) { return g_no_blobs ? decltype(real(a...)){} : real(a...); };
    return &v4;
}

int main() {
    std::printf("[test] record -> save -> replay: the P3 closed loop\n");

    xi::install_pack_abi();
    xi_host_api host = xi::ImagePool::make_host_api();
    // [v12 THE CUT: the Record trigger hook is gone — install_pack_abi() wires the emit_pack forwarder]
    const xi_pack_v1* fi = xi::pack_v1_iface();

    const int base_live = xi::ImagePool::instance().cumulative().live_now;

    // Capture every pack the replay source emits (sink fires synchronously on
    // the emitting thread — process() returns after the emit).
    std::mutex m;
    std::vector<xi::TriggerEvent> got;
    xi::TriggerBus::instance().set_sink([&](xi::TriggerEvent ev) {
        std::lock_guard<std::mutex> lk(m); got.push_back(std::move(ev));
    });
    auto drain = [&]() {
        std::lock_guard<std::mutex> lk(m);
        for (auto& ev : got)
            if (ev.pack != XI_PACK_NULL) xi::TriggerBus::instance().release_pack_(ev.pack);
        got.clear();
    };

    // Isolated replay dir under the OS temp root.
    std::filesystem::path outdir =
        std::filesystem::temp_directory_path() / "xinsp2_record_replay_pack_test";
    std::error_code ec;
    std::filesystem::remove_all(outdir, ec);

    // ---- the original pack: reserved keys + the full doc-07 D1/D2/D3 mix ----
    std::vector<uint8_t> pixels = {10, 20, 30, 40};   // 2x2x1 gray
    std::vector<uint8_t> raw    = {0xDE, 0xAD, 0xBE, 0xEF};
    xi::mp::Writer blobs;
    blobs.array(2);
    blobs.map(2); blobs.key("area"); blobs.int_(100); blobs.key("cx"); blobs.float_(2.5);
    blobs.map(2); blobs.key("area"); blobs.int_(250); blobs.key("cx"); blobs.float_(8.0);
    std::vector<uint8_t> blobs_mp = blobs.bytes();

    auto build_input = [&](bool tagged = false) -> xi_pack_handle {
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_str(b, "$channel", "cam0", 4);
        fi->builder_add_i64(b, "$seq", 7);
        fi->builder_add_i64(b, "count", 42);
        fi->builder_add_f64(b, "score", 1.5);
        fi->builder_add_str(b, "label", "ok", 2);
        fi->builder_add_bin(b, "raw", raw.data(), (int32_t)raw.size());
        fi->builder_add_mp(b, "blobs", blobs_mp.data(), (int32_t)blobs_mp.size());
        xi::add_u8_image(xi::pack_v4_iface(), b, "frame", 2, 2, 1, pixels.data());
        if (tagged) fi->builder_add_str(b, "$origin", "replay", 6);
        else fi->builder_add_str(b, "$origin", "live", 4);
        return fi->builder_seal(b);
    };

    Dll saver, replayer;
    if (!saver.load(RECORD_SAVE_DLL_PATH, &host, "rec0")) return 1;
    xi_host_api replay_host = host;
    g_real_get = host.get_interface;
    replay_host.get_interface = &get_interface_;
    if (!replayer.load(RECORD_REPLAY_DLL_PATH, &replay_host, "rep0")) return 1;

    // -----------------------------------------------------------------------
    // (A) RECORD + SAVE: persist one pack through the real record_save door.
    // -----------------------------------------------------------------------
    SECTION("save: record_save persists the pack as cap_000001.xex1");
    std::vector<uint8_t> on_disk, expected;
    {
        std::string def = std::string("{\"enabled\":true,\"naming_rule\":\"cap_{count}\",\"output_dir\":\"")
                          + outdir.generic_string() + "\"}";
        CHECK(saver.ad->set_def(def));

        xi_pack_handle in = build_input();
        xi::PackIn view(fi, in, xi::pack_v4_iface());   // @4 door: PackIn::blob() needs it
        expected = xi::xex1::encode_pack_v3(view, "cam0", 7);   // the shared-encoder oracle

        xi_pack_handle ack = saver.ad->run_pack_door(in);
        CHECK(ack != XI_PACK_NULL);
        if (ack) fi->release(ack);
        fi->release(in);

        on_disk = read_file((outdir / "cap_000001.xex1").generic_string());
        CHECK(!on_disk.empty());
        CHECK(on_disk == expected);
    }

    // -----------------------------------------------------------------------
    // (B) REPLAY: record_replay emits the file as ONE sealed pack.
    // -----------------------------------------------------------------------
    SECTION("replay: one process() emits ONE sealed pack off the file");
    xi_pack_handle replayed = XI_PACK_NULL;
    {
        std::string def = std::string("{\"dir\":\"") + outdir.generic_string() + "\"}";
        CHECK(replayer.ad->set_def(def));

        drive_process(fi, *replayer.ad);
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 1);
            if (got.size() == 1) { CHECK(got[0].pack != XI_PACK_NULL); replayed = got[0].pack; }
        }
    }

    // -----------------------------------------------------------------------
    // (C) PARITY, pack level: replayed pack == original with the replacement marker.
    // -----------------------------------------------------------------------
    SECTION("parity: replayed pack is identical after replacing $origin (incl. $channel/$seq)");
    if (replayed != XI_PACK_NULL) {
        xi_pack_handle orig = build_input(true);
        const xi::Pack* po = xi::PackRegistry::instance().pack(orig);
        const xi::Pack* pr = xi::PackRegistry::instance().pack(replayed);
        CHECK(po != nullptr && pr != nullptr);
        if (po && pr) expect_packs_identical(*po, *pr);
        fi->release(orig);
    }

    // -----------------------------------------------------------------------
    // (D) The real sink skips replay unless explicitly enabled.
    // -----------------------------------------------------------------------
    SECTION("replay -> record_save skips by default and preserves the tag on opt-in");
    if (replayed != XI_PACK_NULL) {
        xi::PackIn view(fi, replayed, xi::pack_v4_iface());   // @4 door: PackIn::blob() needs it
        // Lift channel/seq exactly the way the record_save sink does.
        const std::string channel(view.str(xi::pack_contract::kChannel).value_or("default"));
        const uint64_t    seq = (uint64_t)view.i64_or(xi::pack_contract::kSeq, 0);
        CHECK(channel == "cam0");
        CHECK(seq == 7);
        std::vector<uint8_t> redump = xi::xex1::encode_pack_v3(view, channel, seq);
        CHECK(view.str("$origin") == "replay");
        const auto second = outdir / "cap_000002.xex1";
        auto ack = saver.ad->run_pack_door(replayed);
        CHECK(ack && xi::PackIn(fi, ack).str("reason") == "non_live");
        if (ack) fi->release(ack);
        CHECK(!std::filesystem::exists(second));
        CHECK(saver.ad->set_def(R"({"record_non_live":true})"));
        ack = saver.ad->run_pack_door(replayed);
        CHECK(ack && xi::PackIn(fi, ack).bool_or("saved", false));
        if (ack) fi->release(ack);
        CHECK(read_file(second.generic_string()) == redump);
        std::filesystem::remove(second);
        CHECK(saver.ad->set_def(R"({"record_non_live":false})"));
    }
    drain();   // release the captured replayed pack (the dispatcher's job)

    // -----------------------------------------------------------------------
    // (E) End of files: no more emits, honest ack; then loop wraps.
    // -----------------------------------------------------------------------
    SECTION("end of files: nothing emitted past the last file; loop wraps");
    {
        drive_process(fi, *replayer.ad);                       // past the end
        { std::lock_guard<std::mutex> lk(m); CHECK(got.empty()); }

        CHECK(replayer.ad->set_def("{\"loop\":true}"));    // opt into wrap-around
        drive_process(fi, *replayer.ad);                       // wraps to file 1
        { std::lock_guard<std::mutex> lk(m); CHECK(got.size() == 1); }
        drain();
        CHECK(replayer.ad->set_def("{\"loop\":false}"));
    }

    // -----------------------------------------------------------------------
    // (E2) emit_file: one named dump, whatever the cursor says. Uses the settings
    // entry of xi.frame/1 (`acq`): a replayed frame still says what it was taken with.
    // -----------------------------------------------------------------------
    SECTION("emit_file: emits the named dump; `acq` survives save + replay");
    {
        xi::PackOut o(fi, xi::pack_v4_iface());
        xi::frame::write_acq(o, [](xi::mp::MapBuilder& a) { a.add("exposure_us", 800.0).add("gain", (int64_t)2); });
        o.i64("count", 1);
        xi_pack_handle in = o.seal();
        auto ack = saver.ad->run_pack_door(in);
        const std::string name(xi::PackIn(fi, ack).str("base_name").value_or(""));
        fi->release(ack);
        fi->release(in);
        auto cmd = [&](const std::string& path) {
            return replayer.ad->exchange("{\"command\":\"emit_file\",\"value\":\"" + path + "\"}");
        };
        const auto position = replayer.ad->get_def();
        const auto file = outdir / u8"\u5f71\u50cf" / name;   // a UTF-8 path, like every path in a command
        std::filesystem::create_directories(file.parent_path());
        std::filesystem::rename(outdir / name, file);
        const auto u8 = file.generic_u8string();
        const auto rsp = cmd(std::string(u8.begin(), u8.end()));
        CHECK(rsp.find("{\"emitted\":true,\"trigger_id\":\"") == 0);
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 1);
            if (got.size() == 1) {
                char hex[33];   // the result of this frame will say this id
                std::snprintf(hex, sizeof hex, "%016llx%016llx", (unsigned long long)got[0].id.hi, (unsigned long long)got[0].id.lo);
                CHECK(rsp.find(hex) != std::string::npos);
                auto acq = xi::frame::read_acq(xi::PackIn(fi, got[0].pack));
                CHECK(acq && acq->f64("exposure_us") == 800.0 && acq->i64("gain") == 2);
            }
        }
        drain();
        CHECK(cmd((outdir / "nothing.xex1").generic_string()).find("\"emitted\":false") != std::string::npos);
        CHECK(cmd((outdir / "nothing.xex1").generic_string()).find("the file is missing") != std::string::npos);
#ifdef _WIN32   // a folder stands for a file in use. TODO(linux): it can be opened there
        // There but not to be opened is something else than missing, and is waited for.
        std::filesystem::create_directories(outdir / "busy.xex1");
        CHECK(cmd((outdir / "busy.xex1").generic_string()).find("cannot be opened") != std::string::npos);
        std::thread free_it([&] {
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
            std::filesystem::remove(outdir / "busy.xex1");
            std::filesystem::copy_file(file, outdir / "busy.tmp");
            std::filesystem::rename(outdir / "busy.tmp", outdir / "busy.xex1");
        });
        CHECK(cmd((outdir / "busy.xex1").generic_string()).find("\"emitted\":true") != std::string::npos);
        free_it.join();
        std::filesystem::remove(outdir / "busy.xex1");
        drain();
#endif
        CHECK(cmd("").find("\"emitted\":false") != std::string::npos);
        CHECK(replayer.ad->get_def() == position);
        // All or nothing: a wrong hash, or an image that cannot be allocated, emits no pack,
        // neither a partial one nor a $fault whose result could pass for this frame's.
        const auto image = (outdir / "cap_000001.xex1").generic_string();
        const auto with_hash = [&](const std::string& h) {
            return replayer.ad->exchange("{\"command\":\"emit_file\",\"value\":\"" + image + "\",\"sha256\":\"" + h + "\"}");
        };
        CHECK(with_hash(std::string(64, '0')).find("does not match its hash") != std::string::npos);
        g_no_blobs = true;
        CHECK(cmd(image).find("cannot rebuild the entry 'frame'") != std::string::npos);
        g_no_blobs = false;
        { std::lock_guard<std::mutex> lk(m); CHECK(got.empty()); }
        CHECK(with_hash(xi::sha256::sha256_file(image)).find("\"emitted\":true") != std::string::npos);
        drain();
        std::filesystem::remove_all(file.parent_path());
    }

    // -----------------------------------------------------------------------
    // (E3) A save bundle's folder: raw, compressed and JPEG frames side by side.
    // -----------------------------------------------------------------------
    SECTION("compressed frames: same pack, checked by the raw file's hash; JPEG says so");
    {
        const auto dir = outdir / "mixed";
        std::filesystem::create_directories(dir);
        // Big enough for JPEG to be lossy, and for its blocks to be whole.
        std::vector<uint8_t> px(64 * 64);
        for (size_t i = 0; i < px.size(); ++i) px[i] = (uint8_t)(i * 37 % 251);
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_i64(b, "count", 7);
        CHECK(xi::add_u8_image(xi::pack_v4_iface(), b, "frame", 64, 64, 1, px.data()));
        const xi_pack_handle in = fi->builder_seal(b);
        const std::vector<uint8_t> raw = xi::xex1::encode_pack_v3(xi::PackIn(fi, in, xi::pack_v4_iface()), "", 0, false, false);
        fi->release(in);
        const auto hash = xi::sha256::sha256_bytes(raw.data(), raw.size());
        const auto put = [&](const char* name, const std::vector<uint8_t>& bytes) {
            std::ofstream(dir / name, std::ios::binary).write(reinterpret_cast<const char*>(bytes.data()), (std::streamsize)bytes.size());
        };
        const auto z = xi::bundle_codec::encode(raw, 0), j = xi::bundle_codec::encode(raw, 60);
        put("a.xex1", raw); put("a.xex1z", z);
        put("b.xex1j", j);  put("b.xex1z", z);
        put("c.xex1j", j);
        CHECK(replayer.ad->set_def("{\"dir\":\"" + dir.generic_string() + "\"}"));
        for (int i = 0; i < 4; ++i) drive_process(fi, *replayer.ad);
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 3);   // each frame once
            for (size_t i = 0; i < got.size(); ++i) {
                xi::ImageBlobView v;
                CHECK(xi::read_u8_image(xi::pack_v4_iface(), got[i].pack, "frame", v) && v.width == 64);
                const bool same = v.payload.size() == px.size() && std::equal(px.begin(), px.end(), v.payload.begin());
                CHECK(same == (i < 2));
            }
        }
        drain();
        const auto emit = [&](const char* name, const std::string& h) {
            return replayer.ad->exchange("{\"command\":\"emit_file\",\"value\":\"" + (dir / name).generic_string() + "\",\"sha256\":\"" + h + "\"}");
        };
        const auto good = emit("a.xex1z", hash), lossy = emit("c.xex1j", hash);
        CHECK(good.find("\"emitted\":true") != std::string::npos && good.find("lossy") == std::string::npos);
        CHECK(lossy.find("\"emitted\":true") != std::string::npos && lossy.find("\"lossy\":60") != std::string::npos);
        drain();
        auto torn = z;
        torn.resize(torn.size() / 2);
        put("d.xex1z", torn);
        CHECK(emit("a.xex1z", std::string(64, '0')).find("does not match its hash") != std::string::npos);
        CHECK(emit("d.xex1z", hash).find("damaged compressed frame") != std::string::npos);
        { std::lock_guard<std::mutex> lk(m); CHECK(got.empty()); }
        CHECK(replayer.ad->set_def("{\"dir\":\"" + outdir.generic_string() + "\"}"));
        std::filesystem::remove_all(dir);
    }

    // -----------------------------------------------------------------------
    // (F) Fail loud: a corrupt file emits a sealed $fault pack and is skipped.
    // -----------------------------------------------------------------------
    SECTION("untrusted disk: corrupt .xex1 -> $fault pack, cursor advances");
    {
        // "aaa_bad" sorts before "cap_000001": the bad file is hit FIRST.
        std::vector<uint8_t> bad(on_disk.begin(), on_disk.begin() + on_disk.size() / 2);
        { std::ofstream o((outdir / "aaa_bad.xex1").string(), std::ios::binary);
          o.write(reinterpret_cast<const char*>(bad.data()), (std::streamsize)bad.size()); }

        replayer.ad->exchange("{\"command\":\"rewind\"}");  // rescan picks up both files

        drive_process(fi, *replayer.ad);                        // the bad file
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 1);
            if (got.size() == 1 && got[0].pack != XI_PACK_NULL) {
                const char* f = nullptr; int32_t fl = 0;
                CHECK(xi::pack_contract::origin(fi, got[0].pack) == "replay");
                CHECK(fi->get_str(got[0].pack, "$fault", &f, &fl) == 1);   // sealed fault pack
            }
        }
        drain();

        drive_process(fi, *replayer.ad);                        // advanced to the good file
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 1);
            if (got.size() == 1 && got[0].pack != XI_PACK_NULL) {
                int64_t cnt = 0;
                CHECK(fi->get_i64(got[0].pack, "count", &cnt) == 1 && cnt == 42);
            }
        }
        drain();
    }

    // -----------------------------------------------------------------------
    // (G) F5: a pack with NO $channel/$seq replays WITHOUT gaining them. The
    // reserved header fields are OPTIONAL — a pack that never carried them must
    // round-trip entry-for-entry, not pick up a spurious ""/0 pair on replay.
    // -----------------------------------------------------------------------
    SECTION("F5: channel/seq-less pack round-trips WITHOUT gaining $channel/$seq");
    {
        std::filesystem::path outdir2 =
            std::filesystem::temp_directory_path() / "xinsp2_record_replay_f5_test";
        std::filesystem::remove_all(outdir2, ec);

        auto build_plain = [&]() -> xi_pack_handle {
            xi_pack_builder b = fi->builder_new();
            fi->builder_add_i64(b, "count", 99);
            fi->builder_add_str(b, "label", "plain", 5);
            fi->builder_add_f64(b, "score", 3.5);
            return fi->builder_seal(b);   // NO $channel / NO $seq
        };

        CHECK(saver.ad->set_def(
            std::string("{\"enabled\":true,\"naming_rule\":\"plain_{count}\",\"output_dir\":\"")
            + outdir2.generic_string() + "\"}"));
        xi_pack_handle porig = build_plain();
        const xi::Pack* ppo = xi::PackRegistry::instance().pack(porig);
        CHECK(ppo != nullptr);
        const size_t orig_count = ppo ? ppo->size() : 0;
        CHECK(orig_count == 3);
        xi_pack_handle ack = saver.ad->run_pack_door(porig);
        if (ack != XI_PACK_NULL) fi->release(ack);
        fi->release(porig);

        CHECK(replayer.ad->set_def(std::string("{\"dir\":\"") + outdir2.generic_string() + "\"}"));
        drive_process(fi, *replayer.ad);
        xi_pack_handle rp = XI_PACK_NULL;
        {
            std::lock_guard<std::mutex> lk(m);
            CHECK(got.size() == 1);
            if (got.size() == 1) rp = got[0].pack;
        }
        if (rp != XI_PACK_NULL) {
            const char* s = nullptr; int32_t sl = 0; int64_t iv = 0;
            CHECK(fi->get_str(rp, xi::pack_contract::kChannel, &s, &sl) != 1);  // NOT injected
            CHECK(fi->get_i64(rp, xi::pack_contract::kSeq, &iv) != 1);          // NOT injected
            const xi::Pack* prp = xi::PackRegistry::instance().pack(rp);
            CHECK(prp && prp->size() == orig_count + 1);          // entry-for-entry, no ""/0 gain
            CHECK(fi->get_i64(rp, "count", &iv) == 1 && iv == 99);
        }
        drain();
        std::filesystem::remove_all(outdir2, ec);
    }

    // ---- teardown + balance ----
    xi::TriggerBus::instance().clear_sink();
    replayer.unload();
    saver.unload();
    std::filesystem::remove_all(outdir, ec);

    CHECK(xi::ImagePool::instance().cumulative().live_now == base_live);
    CHECK(xi::PackRegistry::instance().live_frames() == 0);

    if (g_failures == 0) { std::printf("\nALL TESTS PASSED\n"); return 0; }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
