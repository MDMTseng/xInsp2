// bundle_compress_test.cpp: compressed frames of a save bundle (bundle_codec.hpp,
// bundle_compress.hpp, and the swap in bundle_writer.hpp). Whatever happens, every frame a
// record names can be read, and it is the recorded one unless it was kept as JPEG.
//
// `bundle_compress_test measure [folder of .xex1 files]`: speed and ratio (no ctest).

#include "bundle_harness.hpp"

#include <xi/xi_image_blob_io.hpp>

#include <array>
#include <random>

namespace bc = xi::bundle_codec;
using bc::Bytes;

static std::mt19937 rng(7);

// A lit surface with a step and sensor noise; `dt` "u8" or "u16".
static Bytes picture(int w, int h, int c, int bps) {
    std::normal_distribution<float> noise(0.f, bps == 1 ? 1.3f : 20.f);
    Bytes b((size_t)w * h * c * bps);
    for (int y = 0, i = 0; y < h; ++y)
        for (int x = 0; x < w; ++x)
            for (int k = 0; k < c; ++k, ++i) {
                const float v = 0.3f + 0.2f * x / w + 0.1f * y / h + (x > w / 2 && y > h / 3 ? 0.25f : 0.f) - 0.04f * k;
                const int q = std::clamp((int)(v * (bps == 1 ? 255 : 4095) + noise(rng)), 0, bps == 1 ? 255 : 4095);
                if (bps == 1) b[i] = (uint8_t)q;
                else { b[2 * i] = (uint8_t)q; b[2 * i + 1] = (uint8_t)(q >> 8); }
            }
    return b;
}
static xi_pack_handle pack(std::initializer_list<std::tuple<int, int, int, int>> images, int n = 0) {
    xi_pack_builder b = fi->builder_new();
    fi->builder_add_i64(b, "n", n);
    int i = 0;
    for (auto [w, h, c, bps] : images) {
        xi::mp::Writer d;
        d.map(5);
        d.key("t"); d.str("xi/image");
        d.key("w"); d.int_(w); d.key("h"); d.int_(h); d.key("c"); d.int_(c);
        d.key("dt"); d.str(bps == 1 ? "u8" : "u16");
        const auto desc = d.take();
        const auto px = picture(w, h, c, bps);
        CHECK(xi::pack_v4_iface()->builder_add_blob(b, ("im" + std::to_string(i++)).c_str(), desc.data(), (int32_t)desc.size(),
                                                    px.data(), (int64_t)px.size()) == 1);
    }
    fi->builder_add_str(b, "tail", "end", 3);
    return fi->builder_seal(b);
}
static Bytes dump(xi_pack_handle h) {
    const xi::PackIn in(fi, h, xi::pack_v4_iface());
    auto v = xi::xex1::encode_pack_v3(in, "", 0, false, false);
    fi->release(h);
    return Bytes(v.begin(), v.end());
}
static Bytes load(const fs::path& p) {
    std::ifstream in(p, std::ios::binary);
    return {std::istreambuf_iterator<char>(in), {}};
}
static std::string hash(const Bytes& b) { return xi::sha256::sha256_bytes(b.data(), b.size()); }

// How each frame that a record names can be had from the folder: 'r', 'z', 'j', or '!'.
static std::map<std::string, char> frames(const fs::path& dir) {
    std::map<std::string, char> out;
    std::ifstream in(dir / "records.jsonl", std::ios::binary);
    for (std::string l; std::getline(in, l);) {
        const auto at = l.find("\"frame\":\"");
        if (l.rfind("{\"type\":\"frame\"", 0) != 0 || at == std::string::npos) continue;
        const auto h = l.substr(at + 9, 64);
        auto& how = out[h];
        how = '!';
        if (hash(load(dir / "frames" / (h + ".xex1"))) == h) how = 'r';
        else if (const auto z = load(dir / "frames" / (h + ".xex1z")); !z.empty()) {
            const auto d = bc::decode(z.data(), z.size());
            if (d.error.empty() && !d.quality && hash(d.raw) == h) how = 'z';
        } else if (const auto j = load(dir / "frames" / (h + ".xex1j")); !j.empty()) {
            const auto d = bc::decode(j.data(), j.size());
            if (d.error.empty() && d.quality && xi::xex1::parse_frame_v3(d.raw.data(), d.raw.size()).ok) how = 'j';
        }
    }
    return out;
}
static std::string how(const fs::path& dir) {   // in the order of the hashes' kinds: "jjzz"
    std::string s;
    for (auto& [h, c] : frames(dir)) s += c;
    std::sort(s.begin(), s.end());
    return s;
}
static int files(const fs::path& dir, const char* end) {
    int n = 0;
    for (auto& f : fs::directory_iterator(dir / "frames")) n += f.path().filename().string().ends_with(end);
    return n;
}
static uint64_t size_of(const fs::path& dir) {
    uint64_t n = 0;
    for (auto& f : fs::recursive_directory_iterator(dir)) if (f.is_regular_file()) n += f.file_size();
    return n;
}
static uint64_t number(Bundle& b, const char* key) {
    const auto s = b.core->status_json();
    const auto at = s.find("\"" + std::string(key) + "\":");
    return at == std::string::npos ? UINT64_MAX : std::strtoull(s.c_str() + at + std::strlen(key) + 3, nullptr, 10);
}
static bool until(const std::function<bool()>& f, int ms = 15000) {
    for (int i = 0; i < ms / 10; ++i) {
        if (f()) return true;
        std::this_thread::sleep_for(std::chrono::milliseconds(10));
    }
    return false;
}
// Saved, and the compressor has nothing left.
static bool finished(Bundle& b) {
    b.settle();
    return until([&] { return number(b, "queued") == 0 && number(b, "compress_waiting") == 0; });
}
static void expect(Bundle& b, const char* kinds, int line) {
    const auto got = how(b.dir);
    if (got == kinds) return;
    std::fprintf(stderr, "FAIL line %d: frames are kept as '%s', expected '%s': %s\n", line, got.c_str(), kinds, b.core->status_json().c_str());
    ++g_failures;
}
static void counted(Bundle& b, int line) {
    const auto real = size_of(b.dir), said = number(b, "bytes");
    if (real == said) return;
    std::fprintf(stderr, "FAIL line %d: %s holds %llu bytes, bundle_status says %llu\n", line, b.dir.string().c_str(),
                 (unsigned long long)real, (unsigned long long)said);
    ++g_failures;
}
#define COUNTED(b) counted(b, __LINE__)
#define EXPECT(b, kinds) expect(b, kinds, __LINE__)

static double seconds(const std::function<void()>& f) {
    const auto t = std::chrono::steady_clock::now();
    f();
    return std::chrono::duration<double>(std::chrono::steady_clock::now() - t).count();
}
static void measure(const std::string& what, const std::vector<Bytes>& frames) {
    for (int q : {0, 80}) {
        double mb = 0, small = 0, write = 0, read = 0;
        int lossy = 0;
        for (auto& raw : frames) {
            Bytes z;
            bc::Decoded d;
            write += seconds([&] { z = bc::encode(raw, q); });
            read += seconds([&] { d = bc::decode(z.data(), z.size()); });
            CHECK(d.error.empty() && (d.quality || d.raw == raw));
            lossy += d.quality != 0;
            mb += raw.size() / 1e6;
            small += z.size() / 1e6;
        }
        if (q && !lossy) continue;
        std::printf("%-28s %-8s %7.1f MB  %6.2fx  compress %4.0f MB/s  read %4.0f MB/s\n", what.c_str(), q ? "jpeg:80" : "lossless", mb, mb / small,
                    mb / write, mb / read);
    }
}
static int measure(int argc, char** argv) {
    if (argc > 2) {
        std::vector<Bytes> all;
        for (auto& f : fs::directory_iterator(argv[2])) if (f.path().extension() == ".xex1") all.push_back(load(f.path()));
        measure(argv[2], all);
        return g_failures;
    }
    measure("mono8 2448x2048", {dump(pack({{2448, 2048, 1, 1}}))});
    measure("mono16 (12 bit) 2448x2048", {dump(pack({{2448, 2048, 1, 2}}))});
    measure("RGB8 2448x2048", {dump(pack({{2448, 2048, 3, 1}}))});
    // Does the compressor hold the saver up? 60 frames as fast as the disk takes them.
    std::vector<xi_pack_handle> burst;
    for (int i = 0; i < 60; ++i) burst.push_back(pack({{2448, 2048, 1, 1}}, i));
    for (int round = 0; round < 3; ++round)
        for (bool on : {false, true}) {
            g_compress = on;
            Bundle b("measure");
            b.result(true);   // the folder is open and the compressor has begun
            b.settle();
            const double t = seconds([&] {
                for (auto p : burst) b.result(true, p);
                until([&] { return number(b, "records") == 61; }, 60000);
            });
            std::printf("saving 60 frames of 5 MB, compression %-3s: %.2f s", on ? "on" : "off", t);
            if (on) std::printf(", all compressed %.1f s later", seconds([&] { until([&] { return number(b, "compress_waiting") == 0; }, 120000); }));
            std::printf("\n");
            b.stop();
        }
    for (auto p : burst) fi->release(p);
    return g_failures;
}

int main(int argc, char** argv) {
    fs::create_directories("bct");
    fs::current_path("bct");
    xi::install_pack_abi();
    fi = xi::pack_v1_iface();
    if (argc > 1) {
        host();
        fs::create_directories("bwt_src");
        return measure(argc, argv);
    }
    g_compress = true;
    static std::atomic<uint64_t> disk_free{100ull << 30};
    BundleCore::space = [](const fs::path&) { return std::optional(fs::space_info{400ull << 30, disk_free, disk_free}); };
    static std::atomic<double> busy{0};   // not this machine's
    FrameCompressor::load = [] { return busy.load(); };
    BundleCore::zip_retry = std::chrono::milliseconds(200);
    host();
    fs::create_directories("bwt_src");
    std::ofstream("bwt_src/inspect.cpp") << "// source\n";
    fs::remove_all("bwt");
    const auto quality = [](int ok, int ng) { BundleOptions o; o.keep_ok = ok; o.keep_ng = ng; return o; };
    constexpr int kOff = Keep::kOff, kLossless = Keep::kLossless;

    {   // Settings.
        CHECK(Keep::parse("off") == kOff && Keep::parse("lossless") == kLossless && Keep::parse("jpeg:80") == 80);
        for (auto* s : {"", "jpeg", "jpeg:", "jpeg:0", "jpeg:101", "jpeg:8x", "JPEG:80", "jpeg:0080"}) CHECK(!Keep::parse(s));
        CHECK(Keep::careful(80, kLossless) == kLossless && Keep::careful(60, 80) == 80 && Keep::careful(kOff, kLossless) == kOff);
    }
    {   // Lossless for every kind of image, also odd ones and several in a frame.
        for (auto& raw : {dump(pack({{640, 480, 1, 1}})), dump(pack({{640, 480, 1, 2}})), dump(pack({{640, 480, 3, 1}})),
                          dump(pack({{1, 1, 1, 1}})), dump(pack({{3, 1, 3, 2}, {1, 7, 1, 2}, {320, 200, 4, 1}})), dump(pack({}))}) {
            const auto z = bc::encode(raw, 0);
            const auto d = bc::decode(z.data(), z.size());
            CHECK(d.error.empty() && d.raw == raw && !d.quality);
            if (raw.size() > 200000) CHECK(z.size() < raw.size() * 2 / 3);
        }
        Bytes any(300000);
        for (auto& x : any) x = (uint8_t)rng();
        const auto z = bc::encode(any, 0);   // not a dump
        CHECK(bc::decode(z.data(), z.size()).raw == any);
    }
    {   // JPEG: the 8 bit images only; everything else is exact. 16 bit alone: lossless.
        const auto raw = dump(pack({{640, 480, 1, 1}, {64, 48, 1, 2}, {320, 240, 3, 1}}, 42));
        const auto j = bc::encode(raw, 80);
        const auto d = bc::decode(j.data(), j.size());
        CHECK(d.error.empty() && d.quality == 80 && d.raw.size() == raw.size() && d.raw != raw && j.size() < raw.size() / 5);
        const auto a = xi::xex1::parse_frame_v3(raw.data(), raw.size()), b = xi::xex1::parse_frame_v3(d.raw.data(), d.raw.size());
        CHECK(a.ok && b.ok && a.entries.size() == b.entries.size());
        int worst = 0;
        for (size_t i = 0; b.ok && i < a.entries.size(); ++i) {
            const auto& e = a.entries[i];
            if (e.key == "im0" || e.key == "im2") {
                long long diff = 0;
                for (size_t k = 64; k < e.blob_len; ++k) diff += std::abs(a.at(e.blob_off)[k] - b.at(e.blob_off)[k]);
                worst = std::max(worst, (int)(diff * 10 / e.blob_len));
            } else CHECK(std::equal(a.at(e.off), a.at(e.off) + e.len, b.at(b.entries[i].off)));
        }
        CHECK(worst > 0 && worst < 40);   // in tenths of a grey level, on average
        const auto deep = dump(pack({{640, 480, 1, 2}}));
        const auto z = bc::encode(deep, 80);
        CHECK(bc::decode(z.data(), z.size()).raw == deep && z[4] == 1);
    }
    {   // A file cut short or changed is refused, wherever it is.
        const auto raw = dump(pack({{200, 100, 1, 1}, {50, 40, 3, 1}}));
        for (int q : {0, 70}) {
            const auto z = bc::encode(raw, q);
            int passed = 0;
            for (size_t n = 0; n < z.size(); n += 1 + n / 50) passed += bc::decode(z.data(), n).error.empty();
            for (size_t at = 0; at < z.size(); at += 1 + at / 50) {
                auto x = z;
                x[at] ^= 1 << (at % 8);
                const auto d = bc::decode(x.data(), x.size());
                // Lossless: a byte that changes nothing about the frame may pass.
                passed += d.error.empty() && (q || d.raw != raw);
            }
            CHECK(!passed);
        }
    }
    {   // Saved raw, then compressed; nothing about the records changes.
        Bundle b("flow");
        uint64_t raw = 0;
        for (int i = 0; i < 12; ++i) {
            const auto p = pack({{400, 300, 1, 1}}, i);
            fi->retain(p);
            raw += dump(p).size();
            b.result(i % 2, p);
            fi->release(p);
        }
        CHECK(finished(b));
        EXPECT(b, "zzzzzzzzzzzz");
        CHECK(number(b, "compressed") == 12 && number(b, "compress_saved_bytes") > raw / 3);
        COUNTED(b);
        b.stop();
        const auto s = read(b.text());
        CHECK(s.frames == 12 && s.skips.empty() && s.complete == 1 && files(b.dir, ".xex1") == 0 && files(b.dir, ".tmp") == 0);
    }
    {   // Each verdict has its own setting. A frame that an OK and an NG result share is kept as
        // the NG one needs it, also when the OK one is long done.
        Bundle b("verdict", quality(80, kLossless));
        const auto shared = pack({{300, 200, 1, 1}}, 1), later = pack({{300, 200, 1, 1}}, 2);
        for (int i = 10; i < 13; ++i) { const auto p = pack({{300, 200, 1, 1}}, i); b.result(i != 12, p); fi->release(p); }
        b.result(true, shared);
        b.result(false, shared);
        b.result(true, later);
        CHECK(finished(b));
        EXPECT(b, "jjjzz");
        CHECK(b.text().find("{\"type\":\"lossy\",\"frame\":\"") != std::string::npos);
        b.result(false, later);
        CHECK(finished(b));
        EXPECT(b, "jjzzz");
        CHECK(files(b.dir, ".xex1j") == 2 && files(b.dir, ".xex1") == 0);
        COUNTED(b);
        // Other settings: what is there stays, what comes follows them.
        b.opt.keep_ng = kOff;
        b.core->configure(&b.api, fi, xi::pack_v4_iface(), b.opt);
        b.result(true, "live", 5000);
        b.result(false, "live", 5000);
        CHECK(finished(b));
        EXPECT(b, "jjrzzzz");
        b.stop();
        fi->release(shared);
        fi->release(later);
        // A start with other settings does not touch the raw frame that was wanted raw.
        Bundle again("verdict", quality(50, 50), false);
        CHECK(finished(again));
        EXPECT(again, "jjrzzzz");
        again.stop();
    }
    {   // Cut off at every step: a copy of the folder as it is then has every frame, and opening
        // it finishes the work.
        for (int keep : {kLossless, 75}) {
            int n = 0;
            std::mutex mu;
            const fs::path dir = "bwt/steps";
            fs::remove_all("bwt/crash");
            std::set<std::string> steps;
            const auto copy = [&](const char* step) {
                std::lock_guard<std::mutex> g(mu);
                steps.insert(step);
                fs::create_directories("bwt/crash");
                fs::copy(dir, "bwt/crash/" + std::to_string(n++), fs::copy_options::recursive);
                return false;
            };
            BundleCore::test_fail = [&](const char* s) { return std::string_view(s) == "put" || std::string_view(s) == "open" ? false : copy(s); };
            FrameCompressor::test_fail = copy;
            Bundle b("steps", quality(keep, keep));
            for (int i = 0; i < 3; ++i) { const auto p = pack({{1200, 900, 1, 1}}, i); b.result(true, p); fi->release(p); }
            CHECK(finished(b));
            EXPECT(b, keep ? "jjj" : "zzz");
            b.stop();
            BundleCore::test_fail = {};
            FrameCompressor::test_fail = {};
            CHECK(steps.count("write") && steps.count("swap") && steps.count("unraw") && n > 12);
            for (int i = 0; i < n; ++i) {
                const std::string name = "crash/" + std::to_string(i);
                const size_t had = frames("bwt/" + name).size();
                CHECK(how("bwt/" + name).find('!') == std::string::npos);
                Bundle after(name.c_str(), quality(keep, keep), false);
                CHECK(finished(after));
                EXPECT(after, std::string(had, keep ? 'j' : 'z').c_str());
                CHECK(files(after.dir, ".tmp") == 0);
                COUNTED(after);
                after.stop();
            }
        }
    }
    {   // A raw file that is damaged stays as it is, and the others go on.
        busy = 1;
        Bundle b("damaged");
        for (int i = 0; i < 4; ++i) b.result(true, "live", 5000);
        b.settle();
        const auto victim = fs::directory_iterator(b.dir / "frames")->path();
        { std::fstream f(victim, std::ios::binary | std::ios::in | std::ios::out); f.seekp(2000); f.put('?'); }
        const auto was = load(victim);
        busy = 0;
        CHECK(finished(b));
        EXPECT(b, "!zzz");
        CHECK(load(victim) == was && b.core->status_json().find("is damaged") != std::string::npos);
        b.stop();
    }
    {   // No room for the second copy: raw stays, the temporary file goes, and it is tried
        // again. With too little free it does not even start.
        static std::atomic<bool> full{true};
        FrameCompressor::test_fail = [](const char* s) { return std::string_view(s) == "write" && full; };
        Bundle b("full");
        for (int i = 0; i < 3; ++i) b.result(true, "live", 5000);
        CHECK(until([&] { return b.core->status_json().find("(disk full?)") != std::string::npos; }));
        b.settle();
        EXPECT(b, "rrr");
        CHECK(number(b, "compress_waiting") == 3 && number(b, "frames") == 3 && g_health == XI_HEALTH_OK);
        full = false;
        CHECK(finished(b));
        EXPECT(b, "zzz");
        CHECK(files(b.dir, ".tmp") == 0 && b.core->status_json().find("\"compress_error\":\"\"") != std::string::npos);
        b.stop();
        FrameCompressor::test_fail = {};
        // The swap itself fails once at each step: tried again.
        for (const char* step : {"swap", "unraw"}) {
            static std::atomic<int> times;
            times = 0;
            BundleCore::test_fail = [step](const char* s) { return std::string_view(s) == step && ++times == 1; };
            Bundle d("again", quality(80, kLossless));
            const auto p = pack({{300, 200, 1, 1}});
            d.result(false, p);
            fi->release(p);
            CHECK(finished(d) && times == 2);
            EXPECT(d, "z");
            CHECK(files(d.dir, ".xex1") == 0);
            COUNTED(d);
            d.stop();
            BundleCore::test_fail = {};
        }
        {   // Switched off with a frame in the compressor: it lands nowhere, the next start has it.
            std::promise<void> go;
            auto wait = go.get_future().share();
            std::atomic<bool> held{false};
            FrameCompressor::test_fail = [&](const char* s) { if (std::string_view(s) == "write" && !held.exchange(true)) wait.wait(); return false; };
            Bundle d("off", quality(80, 80));
            const auto p = pack({{300, 200, 1, 1}});
            d.result(true, p);
            fi->release(p);
            CHECK(until([&] { return held.load(); }));
            auto off = d.opt;
            off.dir.clear();
            d.core->configure(&d.api, fi, xi::pack_v4_iface(), off);
            CHECK(until([&] { return d.core->status_json().find("\"active\":false") != std::string::npos; }));
            const auto log = d.text();
            go.set_value();
            CHECK(until([&] { return number(d, "compress_waiting") == 0 && files(d.dir, ".tmp") == 0; }));
            EXPECT(d, "r");
            if (const auto now = d.text(); now != log) std::fprintf(stderr, "records.jsonl changed after it was off.\n--- before\n%s--- after\n%s", log.c_str(), now.c_str());
            CHECK(d.text() == log);
            d.core->configure(&d.api, fi, xi::pack_v4_iface(), d.opt);
            CHECK(until([&] { return files(d.dir, ".xex1j") == 1 && files(d.dir, ".xex1") == 0; }));
            EXPECT(d, "j");
            d.stop();
            FrameCompressor::test_fail = {};
        }
        disk_free = 10 << 20;
        BundleOptions o;
        o.min_free = 0;
        Bundle c("nearly", o);
        for (int i = 0; i < 3; ++i) c.result(true, "live", 5000);
        c.settle();
        EXPECT(c, "rrr");
        CHECK(number(c, "compress_waiting") == 3);
        c.stop();
        disk_free = 100ull << 30;
    }
    {   // A busy machine: frames are saved as fast as ever, the backlog shows, closing does not
        // wait for it. The next start works it off, also what memory had no room for.
        busy = 1;
        BundleCore::max_waiting = 8;
        Bundle b("backlog");
        for (int i = 0; i < 30; ++i) { const auto p = pack({{300, 200, 1, 1}}, i); b.result(true, p); fi->release(p); }
        b.settle();
        CHECK(number(b, "frames") == 30 && number(b, "compress_waiting") >= 30 && number(b, "compressed") == 0);
        CHECK(b.core->status_json().find("\"compress_paused\":true") != std::string::npos);
        CHECK(b.stop() < 1000);
        EXPECT(b, std::string(30, 'r').c_str());
        CHECK(files(b.dir, ".tmp") == 0);
        Bundle again("backlog", {}, false);
        CHECK(until([&] { return number(again, "compress_waiting") > 0 || number(again, "bytes") > 0; }));
        again.result(true, "live", 5000);   // saving goes on meanwhile
        busy = 0;
        CHECK(finished(again));
        EXPECT(again, std::string(31, 'z').c_str());
        again.stop();
        BundleCore::max_waiting = 4096;
    }
    {   // The unfinished copy counts: in `bytes`, and against the limit.
        std::promise<void> go;
        auto wait = go.get_future().share();
        std::atomic<bool> held{false};
        FrameCompressor::test_fail = [&](const char* s) { if (std::string_view(s) == "write" && !held.exchange(true)) wait.wait(); return false; };
        BundleOptions o;
        Bundle b("count", o);
        for (int i = 0; i < 2; ++i) { const auto p = pack({{1000, 800, 1, 1}}, i); b.result(true, p); fi->release(p); }
        CHECK(until([&] { return held.load(); }));
        b.settle();
        const auto with = size_of(b.dir);
        CHECK(files(b.dir, ".xex1z.tmp") == 1 && number(b, "bytes") + (512 << 10) >= with && number(b, "bytes") > 1600000 + 1000);
        go.set_value();
        CHECK(finished(b));
        FrameCompressor::test_fail = {};
        EXPECT(b, "zz");
        COUNTED(b);
        b.stop();
    }
    {   // Retention in a folder with every kind of file: below the limit, and what stays is whole.
        BundleOptions o = quality(80, kLossless);
        o.max_bytes = 1500000;
        Bundle b("retention", o);
        for (int i = 0; i < 120; ++i) {
            const auto p = pack({{400, 300, 1, 1}}, i);
            b.result(i % 3 != 0, p);
            fi->release(p);
            if (i % 30 == 29) { b.settle(); std::this_thread::sleep_for(std::chrono::milliseconds(1100)); }
        }
        CHECK(finished(b));
        std::this_thread::sleep_for(std::chrono::milliseconds(1500));
        CHECK(finished(b));
        b.stop();
        const auto s = read(b.text());
        const auto kinds = how(b.dir);
        CHECK(s.pruned > 5 && s.frames == 120 - s.pruned && kinds.size() == (size_t)s.frames && kinds.find('!') == std::string::npos);
        CHECK(kinds.find('j') != std::string::npos && kinds.find('z') != std::string::npos && size_of(b.dir) < o.max_bytes);
        int named = 0;
        for (auto& f : fs::directory_iterator(b.dir / "frames")) named += frames(b.dir).count(f.path().filename().string().substr(0, 64)) != 0;
        CHECK(named == s.frames);
    }
    const auto quality_of = [](const fs::path& dir) {   // of the one JPEG file
        for (auto& f : fs::directory_iterator(dir / "frames"))
            if (const auto b = load(f.path()); f.path().extension() == ".xex1j" && b.size() > 5) return (int)b[5];
        return 0;
    };
    const auto set_quality = [](Bundle& b, int ok, int ng) {
        b.opt.keep_ok = ok;
        b.opt.keep_ng = ng;
        b.core->configure(&b.api, fi, xi::pack_v4_iface(), b.opt);
    };
    {   // The settings change while the writer is behind: each frame is kept, and each
        // session described, as it was when the frame came.
        std::promise<void> go;
        auto wait = go.get_future().share();
        BundleCore::test_fail = [&](const char* s) { if (std::string_view(s) == "open") wait.wait(); return false; };
        Bundle b("behind", quality(kLossless, kLossless));
        const auto p = pack({{300, 200, 1, 1}}, 1), q = pack({{300, 200, 1, 1}}, 2);
        b.result(true, p);
        set_quality(b, 80, 80);
        b.result(true, q);
        go.set_value();
        CHECK(finished(b));
        BundleCore::test_fail = {};
        EXPECT(b, "jz");
        const auto t = b.text();
        const auto first = t.find("\"compress\":{\"ok\":\"lossless\""), then = t.find("\"compress\":{\"ok\":\"jpeg:80\"");
        CHECK(first != std::string::npos && then != std::string::npos && first < then && read(t).lost == 0);
        b.stop();
        fi->release(p);
        fi->release(q);
    }
    {   // The `begin` of new settings cannot be written: nothing is saved until it is, and
        // nothing as the old settings said.
        std::atomic<bool> broken{false};
        std::atomic<int> appends{0}, refused{0};
        BundleCore::test_fail = [&](const char* s) {   // `end` still fits
            return std::string_view(s) == "append" && broken && ++appends > 1 && ++refused;
        };
        Bundle b("no_begin", quality(80, 80));
        xi_pack_handle p[3];
        for (int i = 0; i < 3; ++i) p[i] = pack({{300, 200, 1, 1}}, i);
        b.result(true, p[0]);
        CHECK(finished(b));
        EXPECT(b, "j");
        broken = true;
        set_quality(b, kLossless, kLossless);
        CHECK(until([&] { return refused > 0; }));
        b.result(true, p[1]);
        CHECK(until([&] { return number(b, "lost") == 1; }));
        CHECK(files(b.dir, ".xex1") == 0 && b.core->status_json().find("\"active\":false") != std::string::npos);
        broken = false;
        CHECK(until([&] { return b.core->status_json().find("\"active\":true") != std::string::npos; }));
        b.result(true, p[2]);
        CHECK(finished(b));
        EXPECT(b, "jz");
        b.stop();
        BundleCore::test_fail = {};
        const auto s = read(b.text());
        CHECK(s.begins == 2 && s.ends == 2 && s.complete == 1 && !s.torn && s.frames == 2 && s.why.at("write_failed") == 1);
        for (auto h : p) fi->release(h);
    }
    {   // Retention removes a frame the compressor is at, and the same image comes back as an
        // NG: the JPEG of the old one does not replace it.
        std::promise<void> go;
        auto wait = go.get_future().share();
        std::atomic<bool> held{false};
        Bundle b("again_exact", quality(80, kLossless));
        FrameCompressor::test_fail = [&](const char* s) { if (std::string_view(s) == "write" && !held.exchange(true)) wait.wait(); return false; };
        const auto p = pack({{300, 200, 1, 1}}, 1), newest = pack({{300, 200, 1, 1}}, 2);
        b.result(true, p);
        CHECK(until([&] { return held.load(); }));
        b.result(false, newest);
        b.settle();
        CHECK(files(b.dir, ".xex1") == 2);
        b.opt.max_bytes = 1;
        b.core->configure(&b.api, fi, xi::pack_v4_iface(), b.opt);
        CHECK(until([&] { return files(b.dir, ".xex1") == 1; }));
        b.opt.max_bytes = 0;
        b.core->configure(&b.api, fi, xi::pack_v4_iface(), b.opt);
        b.result(false, p);
        b.settle();
        CHECK(files(b.dir, ".xex1") == 2);
        go.set_value();
        CHECK(finished(b));
        FrameCompressor::test_fail = {};
        EXPECT(b, "zz");
        CHECK(files(b.dir, ".xex1j") == 0 && files(b.dir, ".tmp") == 0);
        COUNTED(b);
        b.stop();
        fi->release(p);
        fi->release(newest);
    }
    {   // A JPEG is used again only for a result that asks for no better one.
        Bundle b("better", quality(30, kLossless));
        const auto p = pack({{300, 200, 1, 1}});
        b.result(true, p);
        CHECK(finished(b) && quality_of(b.dir) == 30);
        for (int q : {95, 50}) {
            set_quality(b, q, kLossless);
            b.result(true, p);
            CHECK(finished(b));
            EXPECT(b, "j");
            CHECK(quality_of(b.dir) == 95 && files(b.dir, ".xex1") == 0);
        }
        COUNTED(b);
        b.stop();
        fi->release(p);
    }
    {   // A bundle from before: no `compress` in its `begin`, so its frames stay raw.
        g_compress = false;
        Bundle old("old");
        for (int i = 0; i < 3; ++i) old.result(true, "live", 5000);
        old.stop();
        g_compress = true;
        auto text = old.text();
        const auto at = text.find(",\"compress\":");
        CHECK(at != std::string::npos);
        text.erase(at, text.find('\n', at) - at - 1);
        std::ofstream(old.dir / "records.jsonl", std::ios::binary) << text;
        Bundle b("old", {}, false);
        b.wf_seq = 3;
        b.result(true, "live", 5000);
        CHECK(finished(b));
        EXPECT(b, "rrrz");
        b.stop();
    }
    CHECK(xi::PackRegistry::instance().live_frames() == 0);
    fs::current_path("..");
    if (!g_failures) { std::error_code ec; fs::remove_all("bct", ec); }
    std::printf(g_failures ? "bundle_compress_test: %d FAILED\n" : "bundle_compress_test: ok\n", g_failures);
    return g_failures ? 1 : 0;
}
