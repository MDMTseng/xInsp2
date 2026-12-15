#pragma once
// xi_frame.hpp — the optional `acq` entry of xi.frame/1 (docs/contracts/frame.md): the
// settings an image source REALLY used for this frame. The source defines the keys; the
// core neither reads nor checks them.
//
//   xi::frame::write_acq(out, [&](xi::mp::MapBuilder& a) {     // PackOut or ScriptPackBuilder
//       a.add("exposure_us", cam.exposure()).add("gain", cam.gain());
//   });
//   if (auto a = xi::frame::read_acq(in))                      // PackIn or ScriptPack
//       double us = a->f64("exposure_us").value_or(0);
//   xi::frame::write_acq(out, *a);                             // pass it on, byte for byte

#include <xi/xi_mp_build.hpp>
#include <yyjson.h>

#include <optional>
#include <string_view>
#include <type_traits>

namespace xi {
namespace frame {

inline constexpr const char* kAcq = "acq";

namespace detail {
template <class Out>
void put(Out& out, const uint8_t* p, size_t n) {
    if constexpr (requires { out.add_mp(kAcq, p, n); }) out.add_mp(kAcq, p, n);   // ScriptPackBuilder
    else out.mp(kAcq, p, n);                                                      // PackOut
}

inline void json(mp::Writer& w, yyjson_val* v) {
    size_t i, n;
    yyjson_val *k, *e;
    if (yyjson_is_obj(v)) {
        w.map((uint32_t)yyjson_obj_size(v));
        yyjson_obj_foreach(v, i, n, k, e) {
            w.key(std::string_view(yyjson_get_str(k), yyjson_get_len(k)));
            json(w, e);
        }
    } else if (yyjson_is_arr(v)) {
        w.array((uint32_t)yyjson_arr_size(v));
        yyjson_arr_foreach(v, i, n, e) json(w, e);
    } else if (yyjson_is_uint(v)) w.uint_(yyjson_get_uint(v));
    else if (yyjson_is_sint(v)) w.int_(yyjson_get_sint(v));
    else if (yyjson_is_real(v)) w.float_(yyjson_get_real(v));
    else if (yyjson_is_bool(v)) w.boolean(yyjson_get_bool(v));
    else if (yyjson_is_str(v)) w.str(std::string_view(yyjson_get_str(v), yyjson_get_len(v)));
    else w.nil();
}
}  // namespace detail

// `fill` gets an xi::mp::MapBuilder.
template <class Out, class Fill, std::enable_if_t<std::is_invocable_v<Fill&, mp::MapBuilder&>, int> = 0>
void write_acq(Out& out, Fill&& fill) {
    mp::Writer w;
    {
        mp::MapBuilder m(w);
        fill(m);
    }
    detail::put(out, w.bytes().data(), w.bytes().size());
}

// Pass an `acq` on as it is.
template <class Out>
void write_acq(Out& out, const mp::MapReader& acq) {
    if (acq.valid()) detail::put(out, acq.data(), acq.bytes_size());
}

// From a JSON object (a sidecar file, a testset item). false: not an object.
template <class Out>
bool write_acq_json(Out& out, std::string_view json) {
    yyjson_doc* d = yyjson_read(json.data(), json.size(), 0);
    yyjson_val* root = yyjson_doc_get_root(d);
    const bool ok = yyjson_is_obj(root);
    if (ok) {
        mp::Writer w;
        detail::json(w, root);
        detail::put(out, w.bytes().data(), w.bytes().size());
    }
    yyjson_doc_free(d);
    return ok;
}

// A view into the pack (valid while the pack is); empty when the source wrote no `acq`.
template <class In>
std::optional<mp::MapReader> read_acq(const In& in) {
    const uint8_t* p = nullptr;
    size_t n = 0;
    if constexpr (requires { in.get_mp(kAcq); }) {   // ScriptPack
        if (auto b = in.get_mp(kAcq)) { p = b->data(); n = b->size(); }
    } else if (auto b = in.mp(kAcq)) { p = b->first; n = (size_t)b->second; }
    if (!p || !mp::Node(p, n).is_map()) return std::nullopt;
    return mp::MapReader(p, n);
}

}  // namespace frame
}  // namespace xi
