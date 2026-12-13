// xex1_pack_dump.hpp — the ONE generic pack -> XEX1-v3 dump walk, shared by every
// pack SINK (expose's wire push, record_save's disk persist).
//
// xex1_encode.hpp owns the byte-level v3 encoder (encode_frame_v3, guarded by the
// protocol/fixtures goldens). This header sits one layer up: it walks a borrowed,
// sealed pack GENERICALLY (count()+key_at()+tag_at()+typed reads — zero producer
// knowledge, the doc 07 §2 self-description made real) and feeds the entries to
// that single encoder. Both expose.cpp and record_save.cpp call encode_pack_v3 so
// there is exactly ONE dump implementation: the wire frame expose pushes and the
// disk file record_save writes are the SAME bytes for the same pack (doc 07
// memory ≈ wire ≈ disk; doc 10 gate P3).
//
// Why here and not in xex1_encode.hpp: this walk needs the plugin-side SDK
// (xi::PackIn, the pack_contract reserved-key vocabulary), whereas xex1_encode.hpp is
// deliberately kept to xi_abi.h + xi_mp.hpp so the golden-fixture generator and
// the host-side identity test can include it without the plugin SDK. Keeping the
// PackIn walk in its own header preserves that separation.
#ifndef XI_XEX1_PACK_DUMP_HPP
#define XI_XEX1_PACK_DUMP_HPP

#include <cstdint>
#include <string>
#include <string_view>
#include <vector>

#include <xi/xi_abi.hpp>            // xi::PackIn
#include <xi/xi_pack_contract.hpp>  // reserved keys: xi::pack_contract::kChannel/kSeq
#include <xi/xi_mp.hpp>    // the canonical max-width msgpack Writer (re-encode path)

#include "xex1_encode.hpp"  // xi::xex1::V3Entry / encode_frame_v3 (the shared encoder)

namespace xi {
namespace xex1 {

// Collect entries for serialization or preview substitution. Keep the input
// alive through encode_frame_v3: blobs, binary and nested MP borrow its storage.
// A preview producer can take a blob out of the walk and append its
// replacement last, without looking up the same blob twice.
template<class TakeBlob>
inline std::vector<V3Entry> pack_entries_v3(const xi::PackIn& in, TakeBlob take_blob) {
    std::vector<xi::xex1::V3Entry> entries;
    const int n = in.count();
    entries.reserve((size_t)(n > 0 ? n : 0));
    for (int i = 0; i < n; ++i) {
        auto keyv = in.key_at(i);
        if (!keyv) continue;
        std::string key(*keyv);
        if (xi::pack_contract::is_lifted(key)) continue;  // $channel/$seq ride the frame header
        const int tag = in.tag_at(i);
        xi::xex1::V3Entry e;
        e.key = key;
        e.tag = (uint8_t)tag;
        switch (tag) {
            case XI_PACK_TAG_I64: {
                xi::mp::Writer w; w.int_(in.i64_or(key.c_str(), 0)); e.value = w.take();
                break;
            }
            case XI_PACK_TAG_F64: {
                xi::mp::Writer w; w.float_(in.f64(key.c_str()).value_or(0.0)); e.value = w.take();
                break;
            }
            case XI_PACK_TAG_BOOL: {
                xi::mp::Writer w; w.boolean(in.boolean(key.c_str()).value_or(false)); e.value = w.take();
                break;
            }
            case XI_PACK_TAG_STR: {
                xi::mp::Writer w; w.str(in.str(key.c_str()).value_or("")); e.value = w.take();
                break;
            }
            case XI_PACK_TAG_BIN: {
                auto b = in.bin(key.c_str());
                if (b && b->second) {
                    e.blob = b->first;
                    e.blob_len = (size_t)b->second;
                } else {
                    xi::mp::Writer w; w.bin(nullptr, 0); e.value = w.take();
                }
                break;
            }
            case XI_PACK_TAG_MP: {
                auto m = in.mp(key.c_str());
                if (m) { e.blob = m->first; e.blob_len = (size_t)m->second; }
                break;
            }
            case XI_PACK_TAG_BLOB: {
                // Self-describing blob (spec 30): emit the ENTIRE buffer verbatim
                // (magic + desc + pad + payload) as one `bin` — memory == wire.
                // The descriptor + payload spans are contiguous in the pool
                // buffer: desc sits at buffer+8, payload at buffer+payload_off, so
                // the whole buffer runs [desc-8 .. payload+payload_len).
                auto bl = in.blob_bytes(key.c_str());
                if (!bl || !bl->desc || !bl->payload) continue;
                if (take_blob(key, *bl)) continue;
                const uint8_t* buf = bl->desc - 8;
                e.blob     = buf;
                e.blob_len = (size_t)((bl->payload + bl->payload_len) - buf);
                break;
            }
            default: continue;   // unknown tag (incl. the retired IMAGE): skip (opaque forward-compat)
        }
        entries.push_back(std::move(e));
    }
    return entries;
}

// Walk a sealed input pack and dump it to the canonical XEX1-v3 frame bytes.
// Scalars/str/bin are re-encoded through xi::mp::Writer (byte-identical to the
// pack arena — same canonical profile), nested msgpack rides verbatim, BLOBS
// (spec 30 — xi/image included) inline their ENTIRE self-describing buffer as
// one `bin` (memory == wire). The reserved
// $channel/$seq keys are LIFTED to the frame's top-level fields, not dumped as
// entries — the caller passes them in (already read from the pack).
// `has_channel`/`has_seq` (default true) forward to encode_frame_v3: they let a
// caller (record_save) reflect whether the pack ACTUALLY carried $channel/$seq
// so the never-present case does not gain a spurious ""/0 header on round-trip
// (F5). Default true keeps every existing caller (expose) byte-identical.
inline std::vector<uint8_t> encode_pack_v3(const xi::PackIn& in,
                                           std::string_view channel,
                                           uint64_t seq,
                                           bool has_channel = true,
                                           bool has_seq = true) {
    auto entries = pack_entries_v3(in, [](const auto&, const auto&) { return false; });
    return xi::xex1::encode_frame_v3(channel, seq, entries, has_channel, has_seq);
}

}  // namespace xex1
}  // namespace xi

#endif  // XI_XEX1_PACK_DUMP_HPP
