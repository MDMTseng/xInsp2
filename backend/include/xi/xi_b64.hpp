#pragma once
//
// xi_b64.hpp — the ONE base64 codec (RFC 4648, standard alphabet, '=' pad).
//
// Three headers/TUs used to carry byte-identical copies of this loop
// (xi_ws_server's handshake `base64`, expose's frame_b64 `b64`, the XEX1
// fixture tool's manifest `b64`), each private to its file. This header IS
// the minimal shared leaf: std-lib only, no platform/protocol coupling — so
// every layer can route through it and stay a leaf.
//
#include <cstdint>
#include <string>
#include <string_view>

namespace xi {

inline std::string b64_encode(const void* data, size_t n) {
    static const char tbl[] =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const uint8_t* in = static_cast<const uint8_t*>(data);
    std::string out;
    out.reserve(((n + 2) / 3) * 4);
    for (size_t i = 0; i < n; i += 3) {
        uint32_t v = (uint32_t)in[i] << 16;
        if (i + 1 < n) v |= (uint32_t)in[i + 1] << 8;
        if (i + 2 < n) v |= (uint32_t)in[i + 2];
        out.push_back(tbl[(v >> 18) & 63]);
        out.push_back(tbl[(v >> 12) & 63]);
        out.push_back(i + 1 < n ? tbl[(v >> 6) & 63] : '=');
        out.push_back(i + 2 < n ? tbl[v & 63]        : '=');
    }
    return out;
}

// False: not padded base64 (no white space, nothing after the padding).
inline bool b64_decode(std::string_view in, std::string& out) {
    out.clear();
    if (in.size() % 4) return false;
    out.reserve(in.size() / 4 * 3);
    const auto val = [](char c) {
        return c >= 'A' && c <= 'Z' ? c - 'A' : c >= 'a' && c <= 'z' ? c - 'a' + 26 : c >= '0' && c <= '9' ? c - '0' + 52
             : c == '+' ? 62 : c == '/' ? 63 : -1;
    };
    for (size_t i = 0; i < in.size(); i += 4) {
        const bool end = i + 4 == in.size();
        const int pad = !end || in[i + 3] != '=' ? 0 : in[i + 2] == '=' ? 2 : 1;
        uint32_t v = 0;
        for (int k = 0; k < 4; ++k) {
            const int d = k >= 4 - pad ? 0 : val(in[i + (size_t)k]);
            if (d < 0) return false;
            v = v << 6 | (uint32_t)d;
        }
        out.push_back((char)(v >> 16));
        if (pad < 2) out.push_back((char)(v >> 8));
        if (pad < 1) out.push_back((char)v);
    }
    return true;
}

} // namespace xi
