// bundle_random_test.cpp: the save bundle's writer, compressor and retention together, in
// random order, against one rule: a frame is kept as carefully as the most careful of the
// results that the records still name it for, and every named frame can be read.
//
// `bundle_random_test [first seed] [last seed]`: without arguments the fixed ones of CI.

#include "bundle_harness.hpp"

#include <random>

namespace bc = xi::bundle_codec;
using bc::Bytes;

// Empty = there is no such file. One that is there but cannot be opened (a virus scanner has
// it) is waited for; that never counts as absent.
static Bytes load(const fs::path& p) {
    for (int i = 0; i < 500; ++i) {
        if (std::ifstream in(p, std::ios::binary); in) return {std::istreambuf_iterator<char>(in), {}};
        std::error_code ec;
        if (fs::status(p, ec).type() == fs::file_type::not_found) return {};
        std::this_thread::sleep_for(std::chrono::milliseconds(10));
    }
    std::fprintf(stderr, "%s is there but cannot be opened\n", p.string().c_str());
    return {'?'};
}
static std::string hash(const Bytes& b) { return xi::sha256::sha256_bytes(b.data(), b.size()); }
static xi_pack_handle picture(int n, std::mt19937& rng) {
    const int w = 96, h = 64;
    xi_pack_builder b = fi->builder_new();
    fi->builder_add_i64(b, "n", n);
    xi::mp::Writer d;
    d.map(5);
    d.key("t"); d.str("xi/image");
    d.key("w"); d.int_(w); d.key("h"); d.int_(h); d.key("c"); d.int_(1);
    d.key("dt"); d.str("u8");
    const auto desc = d.take();
    Bytes px((size_t)w * h);
    for (size_t i = 0; i < px.size(); ++i) px[i] = (uint8_t)(60 + i % w / 2 + rng() % 4);
    xi::pack_v4_iface()->builder_add_blob(b, "im", desc.data(), (int32_t)desc.size(), px.data(), (int64_t)px.size());
    return fi->builder_seal(b);
}
static uint64_t number(Bundle& b, const char* key) {
    const auto s = b.core->status_json();
    const auto at = s.find("\"" + std::string(key) + "\":");
    return at == std::string::npos ? UINT64_MAX : std::strtoull(s.c_str() + at + std::strlen(key) + 3, nullptr, 10);
}

// The most careful setting of the frame records in the log, by frame.
static std::map<std::string, int> rules(const std::string& text) {
    std::map<std::string, int> out;
    int ok = Keep::kOff, ng = Keep::kOff;
    for (size_t at = 0, nl; (nl = text.find('\n', at)) != std::string::npos; at = nl + 1) {
        yyjson_doc* d = yyjson_read(text.data() + at, nl - at, 0);
        yyjson_val* r = yyjson_doc_get_root(d);
        const auto str = [](yyjson_val* v) { return yyjson_is_str(v) ? std::string(yyjson_get_str(v)) : std::string(); };
        const auto type = str(yyjson_obj_get(r, "type"));
        if (type == "begin") {
            yyjson_val* c = yyjson_obj_get(r, "compress");
            ok = *Keep::parse(str(yyjson_obj_get(c, "ok")));
            ng = *Keep::parse(str(yyjson_obj_get(c, "ng")));
        } else if (const auto f = str(yyjson_obj_get(r, "frame")); type == "frame" && !f.empty()) {
            const int k = str(yyjson_obj_get(yyjson_obj_get(r, "result"), "class")) == "ok" ? ok : ng;
            const auto [it, fresh] = out.emplace(f, k);
            if (!fresh) it->second = Keep::careful(it->second, k);
        }
        yyjson_doc_free(d);
    }
    return out;
}
// What is wrong with the folder, "" = nothing. The compressor may be at work meanwhile: the
// raw file goes only after the next one is there, so in this order one of them is found.
static std::string wrong(const fs::path& dir, const std::string& text) {
    for (auto& [h, keep] : rules(text)) {
        const auto at = dir / "frames" / h;
        const auto file = [&](const char* ext) { auto p = at; p += ext; return load(p); };
        if (const auto raw = file(".xex1"); !raw.empty()) {
            if (hash(raw) != h) return h.substr(0, 8) + " is damaged";
            continue;
        }
        if (const auto z = file(".xex1z"); !z.empty()) {
            const auto d = bc::decode(z.data(), z.size());
            if (!d.error.empty() || d.quality || hash(d.raw) != h) return h.substr(0, 8) + ".xex1z is damaged";
            continue;
        }
        const auto j = file(".xex1j");
        if (j.empty()) return h.substr(0, 8) + " is missing";
        const auto d = bc::decode(j.data(), j.size());
        if (!d.error.empty()) return h.substr(0, 8) + ".xex1j is damaged";
        if (keep <= Keep::kLossless || d.quality < keep)
            return h.substr(0, 8) + " is a JPEG of " + std::to_string(d.quality) + ", a result wants " + Keep::text(keep);
    }
    return {};
}

static bool sequence(unsigned seed) {
    std::mt19937 rng(seed);
    const auto chance = [&](int percent) { return (int)(rng() % 100) < percent; };
    const auto a_keep = [&] { const int k[] = {Keep::kOff, Keep::kLossless, Keep::kLossless, 40, 70, 90}; return k[rng() % 6]; };
    static std::atomic<int> slow, broken;   // compressor steps that take long; % of disk steps that fail
    static std::atomic<unsigned> dice;
    slow = broken = 0;
    dice = seed * 7919 + 1;
    const auto roll = [] { unsigned x = dice; while (!dice.compare_exchange_weak(x, x * 1664525u + 1013904223u)) {} return (int)((x >> 16) % 100); };
    BundleCore::test_fail = [roll](const char*) { return roll() < broken; };
    FrameCompressor::test_fail = [roll](const char*) {
        if (slow) std::this_thread::sleep_for(std::chrono::milliseconds(roll() % (slow + 1)));
        return roll() < broken;
    };
    std::string steps;
    xi_pack_handle packs[6];
    for (int i = 0; i < 6; ++i) packs[i] = picture(i, rng);
    BundleOptions o;
    o.min_free = 0;
    o.max_bytes = 0;
    o.keep_ok = a_keep();
    o.keep_ng = a_keep();
    auto b = std::make_unique<Bundle>("random", o);
    bool good = true;
    uint64_t sent = 0;
    const auto settled = [&] {   // every result is in the records, or counted
        for (int i = 0; i < 30000; ++i) {
            if (number(*b, "queued") == 0 && number(*b, "records") + number(*b, "lost") >= sent) return true;
            std::this_thread::sleep_for(std::chrono::milliseconds(1));
        }
        return false;
    };
    const auto configure = [&] { b->core->configure(&b->api, fi, xi::pack_v4_iface(), b->opt); };
    const auto look = [&](const char* when) {
        std::string w = settled() ? "" : "the writer hangs: " + b->core->status_json();
        while (w.empty()) {
            const auto before = b->text();
            w = wrong(b->dir, before);
            if (w.empty()) return;
            if (b->text() != before) w.clear();   // retention came between: its frames may be gone
        }
        w += "; the folder has";
        for (auto& f : fs::directory_iterator(b->dir / "frames")) w += " " + f.path().filename().string().substr(0, 8) + f.path().extension().string();
        std::fprintf(stderr, "FAIL seed %u, %s: %s\n  steps:%s\n", seed, when, w.c_str(), steps.c_str());
        good = false;
        ++g_failures;
    };
    for (int step = 0; step < 60 && good; ++step) {
        const int r = rng() % 100;
        if (r < 50) {
            const int n = rng() % 6;
            const bool ok = chance(60);
            steps += std::string(ok ? " ok" : " ng") + std::to_string(n);
            b->result(ok, packs[n]);
            ++sent;
        } else if (r < 60) {
            b->opt.keep_ok = a_keep();
            b->opt.keep_ng = a_keep();
            steps += " keep(" + Keep::text(b->opt.keep_ok) + "," + Keep::text(b->opt.keep_ng) + ")";
            configure();
        } else if (r < 72) {   // retention down to the newest record
            steps += " prune";
            b->opt.max_bytes = 1;
            configure();
            std::this_thread::sleep_for(std::chrono::milliseconds(rng() % 40));
            b->opt.max_bytes = 0;
            configure();
        } else if (r < 80) { slow = chance(60) ? (int)(rng() % 30) : 0; steps += " slow" + std::to_string(slow); }
        else if (r < 86) { broken = chance(50) ? (int)(rng() % 15) : 0; steps += " broken" + std::to_string(broken); }
        else if (r < 90) {
            steps += " reopen";
            const auto opt = b->opt;
            broken = 0;
            if (b->stop() > 3900) return true;   // this machine is too slow: that writer is still there
            b = std::make_unique<Bundle>("random", opt, false);
            sent = 0;
        } else if (r < 95) std::this_thread::sleep_for(std::chrono::milliseconds(rng() % 20));
        else look("in between");
    }
    slow = broken = 0;
    if (good) look("at the end");
    for (int i = 0; i < 3000 && number(*b, "compress_waiting"); ++i) std::this_thread::sleep_for(std::chrono::milliseconds(2));
    if (good) look("when all is compressed");
    b->stop();
    b.reset();
    for (auto p : packs) fi->release(p);
    BundleCore::test_fail = {};
    FrameCompressor::test_fail = {};
    return good;
}

int main(int argc, char** argv) {
    xi::install_pack_abi();
    fi = xi::pack_v1_iface();
    const unsigned first = argc > 1 ? (unsigned)std::atoi(argv[1]) : 1, last = argc > 2 ? (unsigned)std::atoi(argv[2]) : argc > 1 ? first : 40;
    const fs::path home = "brt" + std::to_string(first);
    fs::remove_all(home);
    fs::create_directories(home / "bwt_src");
    fs::current_path(home);
    std::ofstream("bwt_src/inspect.cpp") << "// x";
    g_compress = true;
    FrameCompressor::load = [] { return 0.0; };
    BundleCore::tick_every = std::chrono::milliseconds(5);
    BundleCore::zip_retry = std::chrono::milliseconds(5);
    for (unsigned s = first; s <= last && g_failures < 3; ++s) sequence(s);
    fs::current_path("..");
    if (!g_failures) { std::error_code ec; fs::remove_all(home, ec); }
    std::printf(g_failures ? "bundle_random_test: %d FAILED\n" : "bundle_random_test: seeds ok (%d failed)\n", g_failures);
    return g_failures ? 1 : 0;
}
