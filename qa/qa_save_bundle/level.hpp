#pragma once
// A second source file: the bundle has to carry the whole script tree.
#include <cstddef>
#include <cstdint>

inline int mean_milli(const uint8_t* p, size_t n) {
    uint64_t sum = 0;
    for (size_t i = 0; i < n; ++i) sum += p[i];
    return n ? (int)(sum * 1000 / n) : 0;
}
