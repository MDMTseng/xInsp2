#pragma once

// SDK helpers for contiguous u8 xi/image entries on the xi.pack@4 blob plane.
// Keep the descriptor independent of the host container (also used in DLLs).
#include "xi_abi.h"
#include "xi_image_blob.hpp"

namespace xi {

inline mp::Bytes u8_image_desc(int32_t w, int32_t h, int32_t c) {
    mp::Writer d;
    d.map(5);
    d.key("t");  d.str("xi/image");
    d.key("w");  d.int_(w);
    d.key("h");  d.int_(h);
    d.key("c");  d.int_(c);
    d.key("dt"); d.str("u8");
    return d.take();
}

inline bool add_u8_image(const xi_pack_v4* blobs, xi_pack_builder b, const char* key,
                         int32_t w, int32_t h, int32_t c, const void* pixels) {
    if (!blobs || !blobs->builder_add_blob || !pixels || !key ||
        w <= 0 || h <= 0 || c <= 0 || int64_t(w) * h > INT32_MAX / c) return false;
    auto d = u8_image_desc(w, h, c);
    return blobs->builder_add_blob(b, key, d.data(), int32_t(d.size()), pixels, int64_t(w) * h * c) == 1;
}

// Borrow the pixels for the lifetime of the pack. Preserve the u8 contract,
// including rejection of padded or truncated payloads.
inline bool read_u8_image(const xi_pack_v4* blobs, xi_pack_handle pack, const char* key,
                          ImageBlobView& out) {
    const void *desc = nullptr, *px = nullptr;
    int32_t dl = 0;
    int64_t pl = 0;
    if (!blobs || !blobs->get_blob || !blobs->get_blob(pack, key, &desc, &dl, &px, &pl)
        || !desc || !px || dl <= 0 || pl <= 0 || pl > INT32_MAX) return false;
    auto view = read_image_blob({static_cast<const uint8_t*>(desc), size_t(dl)},
                                {static_cast<const uint8_t*>(px), size_t(pl)});
    if (!view || view->dt != "u8" || view->payload.size() != size_t(pl)) return false;
    out = *view;
    return true;
}

}  // namespace xi
