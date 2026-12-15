#pragma once
//
// xi_sha256.hpp — minimal SHA-256 (FIPS 180-4) for tamper-detection.
//
// One-shot file hash: `sha256_file(path) -> "<hex>"`. Empty string on
// I/O failure. Pure C++; no OpenSSL / Win32 BCrypt dependency.
//
// Used by xi_ws_server.hpp for HMAC bearer-token auth. The (file_size,
// mtime) approach this replaces was "trivially forgeable" per the
// 2026-04-28 deep architecture review — `touch` + same size passed
// validation. SHA-256 closes that.
//
// Output is the standard lowercase hex string (64 chars).
//

#include <cstdint>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <string>

namespace xi::sha256 {

namespace detail {

inline constexpr uint32_t K[64] = {
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
};

inline uint32_t rotr(uint32_t x, int n) { return (x >> n) | (x << (32 - n)); }

struct State {
    uint32_t h[8];
    uint64_t bit_count = 0;
    uint8_t  buf[64];
    size_t   buf_len = 0;

    State() {
        h[0]=0x6a09e667; h[1]=0xbb67ae85; h[2]=0x3c6ef372; h[3]=0xa54ff53a;
        h[4]=0x510e527f; h[5]=0x9b05688c; h[6]=0x1f83d9ab; h[7]=0x5be0cd19;
    }

    void process_block(const uint8_t* p) {
        uint32_t w[64];
        for (int i = 0; i < 16; ++i) {
            w[i] = (uint32_t)p[i*4]   << 24 | (uint32_t)p[i*4+1] << 16
                 | (uint32_t)p[i*4+2] << 8  | (uint32_t)p[i*4+3];
        }
        for (int i = 16; i < 64; ++i) {
            uint32_t s0 = rotr(w[i-15], 7)  ^ rotr(w[i-15], 18) ^ (w[i-15] >> 3);
            uint32_t s1 = rotr(w[i-2], 17)  ^ rotr(w[i-2], 19)  ^ (w[i-2]  >> 10);
            w[i] = w[i-16] + s0 + w[i-7] + s1;
        }
        uint32_t a=h[0], b=h[1], c=h[2], d=h[3], e=h[4], f=h[5], g=h[6], hh=h[7];
        for (int i = 0; i < 64; ++i) {
            uint32_t S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            uint32_t ch = (e & f) ^ (~e & g);
            uint32_t t1 = hh + S1 + ch + K[i] + w[i];
            uint32_t S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            uint32_t mj = (a & b) ^ (a & c) ^ (b & c);
            uint32_t t2 = S0 + mj;
            hh = g; g = f; f = e; e = d + t1; d = c; c = b; b = a; a = t1 + t2;
        }
        h[0]+=a; h[1]+=b; h[2]+=c; h[3]+=d; h[4]+=e; h[5]+=f; h[6]+=g; h[7]+=hh;
    }

    void update(const uint8_t* data, size_t n) {
        bit_count += (uint64_t)n * 8;
        if (buf_len) {
            size_t take = (std::min)(n, sizeof(buf) - buf_len);
            std::memcpy(buf + buf_len, data, take);
            buf_len += take;
            data += take; n -= take;
            if (buf_len == sizeof(buf)) { process_block(buf); buf_len = 0; }
        }
        while (n >= 64) { process_block(data); data += 64; n -= 64; }
        if (n) { std::memcpy(buf, data, n); buf_len = n; }
    }

    void finalize(uint8_t out[32]) {
        // Pad with 0x80 then zeros, then 64-bit length.
        buf[buf_len++] = 0x80;
        if (buf_len > 56) {
            std::memset(buf + buf_len, 0, 64 - buf_len);
            process_block(buf);
            buf_len = 0;
        }
        std::memset(buf + buf_len, 0, 56 - buf_len);
        for (int i = 0; i < 8; ++i)
            buf[56 + i] = (uint8_t)(bit_count >> (56 - i*8));
        process_block(buf);
        for (int i = 0; i < 8; ++i) {
            out[i*4]   = (uint8_t)(h[i] >> 24);
            out[i*4+1] = (uint8_t)(h[i] >> 16);
            out[i*4+2] = (uint8_t)(h[i] >> 8);
            out[i*4+3] = (uint8_t)h[i];
        }
    }
};

inline std::string to_hex(const uint8_t b[32]) {
    static const char* H = "0123456789abcdef";
    std::string s(64, '0');
    for (int i = 0; i < 32; ++i) {
        s[i*2]     = H[b[i] >> 4];
        s[i*2 + 1] = H[b[i] & 0xF];
    }
    return s;
}

} // namespace detail

// Hash an in-memory byte range. Returns lowercase hex (64 chars).
inline std::string sha256_bytes(const void* data, size_t n) {
    detail::State s;
    s.update((const uint8_t*)data, n);
    uint8_t out[32];
    s.finalize(out);
    return detail::to_hex(out);
}

// HMAC-SHA-256 of message under key. Standard FIPS 198-1 algorithm:
// inner pad XOR key, append message, hash. Outer pad XOR key, append
// inner hash, hash again. Returns lowercase hex (64 chars).
inline std::string hmac_sha256(const void* key, size_t key_len,
                                const void* msg, size_t msg_len) {
    constexpr size_t BLOCK = 64;
    uint8_t k[BLOCK] = {0};
    if (key_len > BLOCK) {
        // Long keys are first hashed.
        detail::State s;
        s.update((const uint8_t*)key, key_len);
        uint8_t digest[32];
        s.finalize(digest);
        std::memcpy(k, digest, 32);
    } else {
        std::memcpy(k, key, key_len);
    }
    uint8_t ipad[BLOCK], opad[BLOCK];
    for (size_t i = 0; i < BLOCK; ++i) {
        ipad[i] = k[i] ^ 0x36;
        opad[i] = k[i] ^ 0x5c;
    }
    uint8_t inner_hash[32];
    {
        detail::State s;
        s.update(ipad, BLOCK);
        s.update((const uint8_t*)msg, msg_len);
        s.finalize(inner_hash);
    }
    detail::State s;
    s.update(opad, BLOCK);
    s.update(inner_hash, 32);
    uint8_t out[32];
    s.finalize(out);
    return detail::to_hex(out);
}

inline std::string hmac_sha256(const std::string& key, const std::string& msg) {
    return hmac_sha256(key.data(), key.size(), msg.data(), msg.size());
}

// Hash a file by path. Returns "" on open / read failure.
inline std::string sha256_file(const std::string& path) {
    std::ifstream f(path, std::ios::binary);
    if (!f) return {};
    detail::State s;
    char buf[64 * 1024];
    while (f) {
        f.read(buf, sizeof(buf));
        std::streamsize got = f.gcount();
        if (got > 0) s.update((const uint8_t*)buf, (size_t)got);
    }
    if (f.bad()) return {};
    uint8_t out[32];
    s.finalize(out);
    return detail::to_hex(out);
}

} // namespace xi::sha256
