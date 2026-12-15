#pragma once
// bundle_codec.hpp: a compressed frame of a save bundle (docs/contracts/bundle.md
// "Compressed frames"). record_save writes it, record_replay reads it.
//
// Sensor noise leaves nothing for a match finder: LZ4 and plain Zstd get 1.0..1.4x on a
// mono8 image. What works is a prediction from the left and the upper pixel and an entropy
// coder on the rest, which is Zstd level 1 here: 1.9..2.9x at 200..300 MB/s. Higher
// levels are slower and not smaller.
//
//   0  "XBZ1"
//   4  u8 codec (1 = lossless, 2 = jpeg), u8 quality, u16 number of regions
//   8  u64 size of the .xex1 file
//  16  32 bytes SHA-256: lossless = of the .xex1 file; jpeg = of this file without these 32
//  48  regions, ascending: u64 offset, u64 size, u32 samples per row, u16 channels,
//      u16 bytes per sample, u64 jpeg size (0 = predicted, in the Zstd frame)
//   .  u64 size of the Zstd frame, the Zstd frame, the JPEGs
//
// The Zstd frame has the file without the jpeg regions; a predicted region is stored as
// its residuals. Little-endian. A reader gets the .xex1 file back, byte by byte (lossless).

#include "vendor/zstd/zstd.h"
#include "xex1_pack_parse.hpp"

#include <xi/xi_image_blob.hpp>
#include <xi/xi_sha256.hpp>

#include <stb_image.h>
#include <stb_image_write.h>

#include <algorithm>
#include <cstdint>
#include <cstring>
#include <functional>
#include <memory>
#include <stdexcept>
#include <string>
#include <string_view>
#include <vector>

namespace xi::bundle_codec {

using Bytes = std::vector<uint8_t>;
// Called about every half megabyte of work; false = stop (Stopped is thrown).
using Tick = std::function<bool()>;
struct Stopped : std::runtime_error { Stopped() : std::runtime_error("stopped") {} };

struct Region {
    uint64_t off = 0, size = 0;
    uint32_t row = 0;          // samples
    uint16_t channels = 1, bps = 1;
    uint64_t jpeg = 0;
};
constexpr size_t kHead = 48, kRegion = 32, kStep = 512 << 10;

inline bool is_compressed(const uint8_t* p, size_t n) { return n >= kHead && std::memcmp(p, "XBZ1", 4) == 0; }

namespace detail {
template <class T> void put(Bytes& b, T v) {
    const auto* p = reinterpret_cast<const uint8_t*>(&v);
    b.insert(b.end(), p, p + sizeof v);
}
template <class T> T get(const uint8_t* p) {
    T v;
    std::memcpy(&v, p, sizeof v);
    return v;
}
inline void sha256(const uint8_t* p, size_t n, uint8_t out[32], const Tick& tick, std::string_view before = {}) {
    xi::sha256::detail::State s;
    s.update(reinterpret_cast<const uint8_t*>(before.data()), before.size());
    for (size_t i = 0; i < n; i += kStep) {
        if (tick && !tick()) throw Stopped();
        s.update(p + i, std::min(kStep, n - i));
    }
    s.finalize(out);
}

// Left and upper neighbour averaged; the first row uses the left, the first pixel the upper
// one. Modulo 2^8 or 2^16: lossless for any content.
template <class T> T residual(T v, T q) { return T(v - q); }
inline uint16_t zig(uint16_t d) { return uint16_t((d << 1) ^ (uint16_t)(-(d >> 15))); }
inline uint16_t zag(uint16_t d) { return uint16_t((d >> 1) ^ (uint16_t)(-(d & 1))); }

// 16 bit: sign folded in, then all low bytes and all high bytes, which are nearly constant.
template <class T> void predict(const uint8_t* in, uint8_t* out, const Region& r, const Tick& tick) {
    const size_t n = r.size / sizeof(T), row = r.row, ch = r.channels;
    const T* p = reinterpret_cast<const T*>(in);
    Bytes copy;
    if (reinterpret_cast<uintptr_t>(in) % alignof(T)) {
        copy.assign(in, in + r.size);
        p = reinterpret_cast<const T*>(copy.data());
    }
    const auto store = [&](size_t i, T d) {
        if constexpr (sizeof(T) == 1) out[i] = d;
        else { d = zig(d); out[i] = uint8_t(d); out[n + i] = uint8_t(d >> 8); }
    };
    size_t since = 0;
    for (size_t at = 0; at < n; at += row) {
        const T* up = at ? p + at - row : nullptr;
        for (size_t x = 0; x < ch; ++x) store(at + x, residual<T>(p[at + x], up ? up[x] : T(0)));
        if (up) for (size_t x = ch; x < row; ++x) store(at + x, residual<T>(p[at + x], T((unsigned(p[at + x - ch]) + up[x]) >> 1)));
        else    for (size_t x = ch; x < row; ++x) store(at + x, residual<T>(p[at + x], p[at + x - ch]));
        if ((since += row * sizeof(T)) >= kStep) { since = 0; if (tick && !tick()) throw Stopped(); }
    }
}
template <class T> void restore(const uint8_t* in, uint8_t* out, const Region& r, const Tick& tick) {
    const size_t n = r.size / sizeof(T), row = r.row, ch = r.channels;
    std::vector<T> a(row), b(row);   // the row above, this one
    const auto load = [&](size_t i) -> T {
        if constexpr (sizeof(T) == 1) return in[i];
        else return zag(uint16_t(in[i] | in[n + i] << 8));
    };
    size_t since = 0;
    for (size_t at = 0; at < n; at += row) {
        for (size_t x = 0; x < ch; ++x) b[x] = T(load(at + x) + (at ? a[x] : T(0)));
        if (at) for (size_t x = ch; x < row; ++x) b[x] = T(load(at + x) + T((unsigned(b[x - ch]) + a[x]) >> 1));
        else    for (size_t x = ch; x < row; ++x) b[x] = T(load(at + x) + b[x - ch]);
        std::memcpy(out + at * sizeof(T), b.data(), row * sizeof(T));
        a.swap(b);
        if ((since += row * sizeof(T)) >= kStep) { since = 0; if (tick && !tick()) throw Stopped(); }
    }
}

// The pixels of every 8 and 16 bit image in the dump.
inline std::vector<Region> images(const Bytes& raw) {
    std::vector<Region> out;
    const auto f = xex1::parse_frame_v3(raw.data(), raw.size());
    if (!f.ok || f.body.size() + 4 != raw.size()) return out;   // not canonical: no prediction, still lossless
    for (const auto& e : f.entries) {
        if (e.tag != XI_PACK_TAG_BLOB || out.size() == 0xffff) continue;
        const uint8_t* blob = f.at(e.blob_off);
        const uint32_t desc = pack_mp_detail::get_u32_le(blob + 4);
        const uint64_t at = blob_payload_off(desc);
        const auto v = read_image_blob({blob + 8, desc}, {blob + at, (size_t)(e.blob_len - at)});
        if (!v || (v->dt != "u8" && v->dt != "u16") || v->channels > 16) continue;
        Region r;
        r.off = 4 + e.blob_off + at;
        r.bps = (uint16_t)v->elem_size();
        r.channels = (uint16_t)v->channels;
        r.row = (uint32_t)v->width * r.channels;
        r.size = (uint64_t)r.row * r.bps * (uint64_t)v->height;
        if (std::memcmp(raw.data() + r.off, v->payload.data(), (size_t)std::min<uint64_t>(r.size, 4096)) == 0) out.push_back(r);
    }
    return out;
}
inline bool fits_jpeg(const Region& r) {
    const uint64_t w = r.row / r.channels, h = r.size / r.row;
    return r.bps == 1 && (r.channels == 1 || r.channels == 3) && w <= 65000 && h <= 65000;
}
}  // namespace detail

// `quality` 0 = lossless, 1..100 = JPEG for the 8 bit mono and colour images; anything else
// in the frame stays exact. A frame without such an image comes out as codec 1. `raw` must
// be an .xex1 file. `name` = its SHA-256 in hex when it is known already: it goes into the
// file as it is, and decode() finds out when it is wrong. Throws.
inline Bytes encode(const Bytes& raw, int quality, const Tick& tick = {}, const std::string& name = {}) {
    auto regions = detail::images(raw);
    std::vector<Bytes> jpegs;
    if (quality)
        for (auto& r : regions) {
            if (!detail::fits_jpeg(r)) continue;
            if (tick && !tick()) throw Stopped();
            Bytes j;
            const auto add = [](void* c, void* d, int n) {
                auto* p = static_cast<uint8_t*>(d);
                static_cast<Bytes*>(c)->insert(static_cast<Bytes*>(c)->end(), p, p + n);
            };
            if (!stbi_write_jpg_to_func(add, &j, (int)(r.row / r.channels), (int)(r.size / r.row), r.channels,
                                        raw.data() + r.off, quality) || j.empty())
                throw std::runtime_error("JPEG encoding failed");
            r.jpeg = j.size();
            jpegs.push_back(std::move(j));
        }
    Bytes plain;   // what goes into the Zstd frame
    plain.reserve(raw.size());
    size_t at = 0;
    for (auto& r : regions) {
        plain.insert(plain.end(), raw.begin() + at, raw.begin() + r.off);
        at = r.off + r.size;
        if (r.jpeg) continue;
        const size_t to = plain.size();
        plain.resize(to + r.size);
        if (r.bps == 1) detail::predict<uint8_t>(raw.data() + r.off, plain.data() + to, r, tick);
        else detail::predict<uint16_t>(raw.data() + r.off, plain.data() + to, r, tick);
    }
    plain.insert(plain.end(), raw.begin() + at, raw.end());

    Bytes out;
    out.reserve(raw.size() / 2 + 4096);
    for (char c : std::string_view("XBZ1")) out.push_back((uint8_t)c);
    out.push_back(jpegs.empty() ? 1 : 2);
    out.push_back(jpegs.empty() ? 0 : (uint8_t)quality);
    detail::put(out, (uint16_t)regions.size());
    detail::put(out, (uint64_t)raw.size());
    out.resize(kHead);
    for (auto& r : regions) {
        detail::put(out, r.off); detail::put(out, r.size); detail::put(out, r.row);
        detail::put(out, r.channels); detail::put(out, r.bps); detail::put(out, r.jpeg);
    }
    const size_t body = out.size();
    detail::put(out, uint64_t(0));
    const std::unique_ptr<ZSTD_CCtx, size_t (*)(ZSTD_CCtx*)> z(ZSTD_createCCtx(), &ZSTD_freeCCtx);
    if (!z) throw std::bad_alloc();
    ZSTD_CCtx_setParameter(z.get(), ZSTD_c_compressionLevel, 1);
    ZSTD_CCtx_setParameter(z.get(), ZSTD_c_checksumFlag, 1);
    ZSTD_CCtx_setPledgedSrcSize(z.get(), plain.size());
    Bytes buf(ZSTD_CStreamOutSize());
    for (size_t i = 0;;) {
        if (tick && !tick()) throw Stopped();
        ZSTD_inBuffer in{plain.data() + i, std::min(kStep, plain.size() - i), 0};
        const bool last = i + in.size == plain.size();
        for (size_t left = 1; last ? left != 0 : in.pos < in.size;) {
            ZSTD_outBuffer o{buf.data(), buf.size(), 0};
            left = ZSTD_compressStream2(z.get(), &o, &in, last ? ZSTD_e_end : ZSTD_e_continue);
            if (ZSTD_isError(left)) throw std::runtime_error(std::string("zstd: ") + ZSTD_getErrorName(left));
            out.insert(out.end(), buf.begin(), buf.begin() + o.pos);
        }
        i += in.size;
        if (last) break;
    }
    const uint64_t zs = out.size() - body - 8;
    std::memcpy(out.data() + body, &zs, 8);
    for (auto& j : jpegs) out.insert(out.end(), j.begin(), j.end());
    if (jpegs.empty() && name.size() == 64)
        for (int i = 0; i < 32; ++i) out[16 + i] = (uint8_t)std::stoi(name.substr(2 * i, 2), nullptr, 16);
    else if (jpegs.empty()) detail::sha256(raw.data(), raw.size(), out.data() + 16, tick);
    else detail::sha256(out.data() + kHead, out.size() - kHead, out.data() + 16, tick, {reinterpret_cast<const char*>(out.data()), 16});
    return out;
}

struct Decoded {
    Bytes       raw;          // an .xex1 file
    int         quality = 0;  // != 0: lossy, the pixels are not the recorded ones
    std::string error;        // "" = good
};

// From an untrusted disk: never throws except Stopped and bad_alloc. Good means the bytes
// match the hash inside, so a torn or changed file never passes as a frame.
inline Decoded decode(const uint8_t* p, size_t n, const Tick& tick = {}) {
    using namespace detail;
    Decoded d;
    const auto bad = [&](const char* why) { d.raw.clear(); d.error = std::string("damaged compressed frame: ") + why; return std::move(d); };
    if (!is_compressed(p, n)) return bad("no header");
    const int codec = p[4], count = get<uint16_t>(p + 6);
    const uint64_t size = get<uint64_t>(p + 8);
    const size_t body = kHead + (size_t)count * kRegion;
    if (codec != 1 && codec != 2) { d.error = "compressed by a newer version (codec " + std::to_string(codec) + ")"; return d; }
    if (n < body + 8 || size > xex1::parse_detail::kPoolMaxBytes * 4) return bad("header");
    std::vector<Region> regions(count);
    uint64_t end = 0, cut = 0, jpeg = 0;
    for (int i = 0; i < count; ++i) {
        const uint8_t* q = p + kHead + i * kRegion;
        Region& r = regions[i];
        r = {get<uint64_t>(q), get<uint64_t>(q + 8), get<uint32_t>(q + 16), get<uint16_t>(q + 20), get<uint16_t>(q + 22), get<uint64_t>(q + 24)};
        const uint64_t row = (uint64_t)r.row * r.bps;
        if (r.off < end || r.off > size || r.size > size - r.off || (r.bps != 1 && r.bps != 2) || !r.channels || r.row < r.channels ||
            r.row % r.channels || r.size % row || (r.jpeg && (codec != 2 || !fits_jpeg(r) || r.jpeg > n - jpeg))) return bad("region table");
        end = r.off + r.size;
        if (r.jpeg) { cut += r.size; jpeg += r.jpeg; }
    }
    const uint64_t zs = get<uint64_t>(p + body);
    if (jpeg > n - body - 8 || zs != n - body - 8 - jpeg) return bad("length");
    uint8_t hash[32];
    if (codec == 2) {
        sha256(p + kHead, n - kHead, hash, tick, {reinterpret_cast<const char*>(p), 16});
        if (std::memcmp(hash, p + 16, 32)) return bad("checksum");
        d.quality = p[5] ? p[5] : 1;
    }
    if (ZSTD_getFrameContentSize(p + body + 8, zs) != size - cut) return bad("size");
    Bytes plain((size_t)(size - cut));
    const std::unique_ptr<ZSTD_DCtx, size_t (*)(ZSTD_DCtx*)> z(ZSTD_createDCtx(), &ZSTD_freeDCtx);
    if (!z) throw std::bad_alloc();
    ZSTD_inBuffer in{p + body + 8, (size_t)zs, 0};
    ZSTD_outBuffer o{plain.data(), 0, 0};
    for (size_t left = 1; left;) {
        if (tick && !tick()) throw Stopped();
        o.size = std::min(plain.size(), o.pos + kStep);
        const size_t was_in = in.pos, was_out = o.pos;
        left = ZSTD_decompressStream(z.get(), &o, &in);
        if (ZSTD_isError(left)) return bad(ZSTD_getErrorName(left));
        if (left && in.pos == was_in && o.pos == was_out) return bad("ends early");
    }
    if (o.pos != plain.size() || in.pos != in.size) return bad("length");

    d.raw.resize((size_t)size);
    const uint8_t* from = plain.data();
    const uint8_t* pic = p + body + 8 + zs;
    size_t at = 0;
    const auto copy = [&](size_t to) { if (to > at) std::memcpy(d.raw.data() + at, from, to - at); from += to - at; at = to; };
    for (auto& r : regions) {
        copy((size_t)r.off);
        uint8_t* out = d.raw.data() + r.off;
        at += (size_t)r.size;
        if (r.jpeg) {
            if (tick && !tick()) throw Stopped();
            int w = 0, h = 0, c = 0;
            const std::unique_ptr<uint8_t, void (*)(void*)> px(
                r.jpeg <= INT32_MAX ? stbi_load_from_memory(pic, (int)r.jpeg, &w, &h, &c, r.channels) : nullptr, &stbi_image_free);
            if (!px || (uint64_t)w * r.channels != r.row || (uint64_t)w * h * r.channels != r.size) return bad("jpeg");
            std::memcpy(out, px.get(), (size_t)r.size);
            pic += r.jpeg;
            continue;
        }
        if (r.bps == 1) restore<uint8_t>(from, out, r, tick); else restore<uint16_t>(from, out, r, tick);
        from += r.size;
    }
    copy((size_t)size);
    if (codec == 1) {
        sha256(d.raw.data(), d.raw.size(), hash, tick);
        if (std::memcmp(hash, p + 16, 32)) return bad("checksum");
    }
    return d;
}

}  // namespace xi::bundle_codec
