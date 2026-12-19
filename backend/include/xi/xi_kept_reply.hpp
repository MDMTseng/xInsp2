#pragma once
// xi_kept_reply.hpp — the ONE implementation of the ABI v13 kept-reply protocol, shared
// by the SDK (XI_PLUGIN_IMPL, script support) and the host (sinks, runner, adapter).
//
// Protocol (an exchange whose reply does not fit the caller's buffer):
//   * the producer keeps the reply and returns -(content size); the command ran once;
//   * the caller calls again ON THE SAME THREAD with cmd == NULL and a buffer of at
//     least size + 1 to take it;
//   * cmd == NULL with rsp == NULL (or len <= 0) drops it; a new command drops it too;
//   * one pending reply per thread.
// A fetch with nothing kept for this key returns 0 (an empty reply) on every surface.
#include "xi_abi.h"   // XI_USE_MIN_CODE
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <string>
#include <utility>

namespace xi::detail {

// The first buffer of every script/plugin text call (exchange replies, lists, defs).
inline constexpr size_t kExchangeInitialCap = 64 * 1024;
// Growing after a negative answer: a kept reply has an exact size, so +1 (the NUL);
// a call that runs again (a list, a def) may answer longer the second time, so more.
inline constexpr size_t kKeptReplyHeadroom = 1;
inline constexpr size_t kRerunHeadroom     = 1024;
// A kept reply returns -(size). It can only be that small when it did not fit, so with
// this cap -1..XI_USE_MIN_CODE are never sizes, always XI_USE_* codes.
static_assert(kExchangeInitialCap > (size_t)(-(XI_USE_MIN_CODE)) + 1,
              "a kept reply's -size must not overlap the XI_USE_* codes");
static_assert(XI_USE_MIN_CODE <= XI_USE_ENOENT && XI_USE_MIN_CODE <= XI_USE_ECRASHED &&
              XI_USE_MIN_CODE <= XI_USE_EQUARANTINED && XI_USE_MIN_CODE <= XI_USE_ENODOOR &&
              XI_USE_MIN_CODE <= XI_USE_ESINK && XI_USE_MIN_CODE <= XI_USE_EOFFTHREAD &&
              XI_USE_MIN_CODE <= XI_USE_EHELD && XI_USE_MIN_CODE <= XI_USE_ENOTTAKEN,
              "XI_USE_MIN_CODE must be the lowest XI_USE_* code");

// Producer side. Key = what the reply belongs to (an instance name or pointer).
template <class Key>
struct KeptReply {
    std::string reply;
    Key key{};
    bool has = false;

    // cmd == NULL: take the kept reply (or drop it when rsp is NULL / len <= 0).
    template <class K>   // anything comparable with Key (a name as const char*: no copy)
    int take(const K& k, char* rsp, int len) {
        if (!rsp || len <= 0) { drop(); return 0; }
        if (!has || !(key == k)) return 0;
        const int need = (int)reply.size();
        if (len < need + 1) return -need;
        std::memcpy(rsp, reply.data(), reply.size());
        rsp[reply.size()] = 0;
        drop();
        return need;
    }
    // A new command: an unfetched reply is dropped (capacity kept for the next one).
    void forget() { reply.clear(); has = false; key = Key{}; }
    void drop() { forget(); reply.shrink_to_fit(); }
    // Hand a fresh reply out, or keep it and return -size when it does not fit.
    template <class K>
    int deliver(std::string&& r, const K& k, char* rsp, int len) {
        const int need = (int)r.size();
        if (len < need + 1) { reply = std::move(r); key = k; has = true; return -need; }
        std::memcpy(rsp, r.data(), r.size());
        rsp[r.size()] = 0;
        return need;
    }
};

// Consumer side: `n` < 0 came back from the first call (a kept reply of -n bytes).
// Grows `buf` to -n + slack and fetches it with fetch(buf, len) (a cmd == NULL call).
// If the buffer cannot grow, drop() tells the producer to forget the reply.
// The resize widens through int64 first: -INT_MIN is UB.
template <class Buf, class Fetch, class Drop>
inline int fetch_kept_reply(Buf& buf, int n, size_t slack, Fetch&& fetch, Drop&& drop) {
    try { buf.resize((size_t)(-(int64_t)n) + slack); }
    catch (...) { drop(); throw; }
    return fetch(buf.data(), (int)buf.size());
}

} // namespace xi::detail
