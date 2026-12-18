#pragma once
//
// live_view.hpp — the NATIVE half of the `live-view` pluginlet (doc 37).
//
// xi::pluginlet::LiveView: a plugin's self-owned live-preview egress, built on
// the xi::Derived gate/dedup cell (xi_reactive.hpp). PARASITIC (doc 37): it holds
// no owner identity and registers no capability — its allocations bill the host
// plugin, its faults are the host's, its lifecycle is the host's. It only ever
// reaches the host through the already-published pack/cap planes.
//
// Author surface, in the host plugin:
//
//     #include <live-view/live_view.hpp>
//     xi::pluginlet::LiveView view_{host, "ui/" + name};   // in the ctor
//     ...
//     view_.publish(painted_image);                        // per processed frame
//     view_.publish_values(extras.data(), extras.size());  // failed run: no image
//
// It owns the whole fiddly protocol its UI half (live_view.ui.ts) speaks — the
// author never touches a channel string, a subscription probe, or a viewport
// message:
//
//     demand   = probe xi.ui.sink for {subscribed, viewport}   (expose relays the
//                browser's latest viewport into the probe reply; absent => full)
//     project  = crop -> downsample -> encode via xi.jpeg.encode (imgcodec)
//     sink     = push the encoded frame to xi.ui.sink (expose transport)
//
// The viewport comes back from the UI widget over the SAME channel and rides the
// probe reply, so Demand::window is REAL here (not the aspirational passenger it
// is in the bare core). Demand::window folds into the cell's dedup key, so a
// pan/zoom re-projects the same frame to the new crop. When expose does not relay
// a viewport, window==0 and this degrades cleanly to subscription-only gating —
// exactly the bare-core behaviour.
//
// This OVERLAPS ui_egress on purpose: it is the pluginlet demonstration of the
// policy ui_egress hard-codes as shared middleware, for a plugin that wants the
// policy (per-channel quality, a crop, a downsample) in its OWN hands.
//
#include <xi/xi_reactive.hpp>
#include <xi/xi_abi.h>
#include <xi/xi_abi.hpp>            // PackIn (publish_overlay)
#include <xi/xi_image.hpp>
#include <xi/xi_image_blob_io.hpp>
#include "../../expose/src/xex1_encode.hpp"
#include <algorithm>
#include <xi/xi_pack_contract.hpp>  // xi::pack_contract::kChannel

#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <mutex>
#include <optional>
#include <string>
#include <vector>

namespace xi::pluginlet {

// The keys the viewport round-trip uses — ONE definition, mirrored in
// toolbox/pluginlets/live-view/contract.ts. The UI widget sends upstream
//   {type:"viewport", channel, x, y, w, h}
// and expose returns the latest as "x,y,w,h" (i32 CSV) under kViewport in the
// xi.ui.sink probe reply.
namespace live_view_keys {
    inline constexpr const char* kSubscribed = "subscribed";
    inline constexpr const char* kViewport   = "viewport";   // "x,y,w,h" (i32 CSV)
    inline constexpr const char* kImage      = "img";        // the projected image entry
}

struct Viewport {
    int x = 0, y = 0, w = 0, h = 0;
    bool valid() const { return w > 0 && h > 0; }
    uint64_t key() const {
        return valid() ? (((uint64_t)(uint16_t)x << 48) ^ ((uint64_t)(uint16_t)y << 32) ^
                          ((uint64_t)(uint16_t)w << 16) ^ (uint64_t)(uint16_t)h)
                       : 0;
    }
};

class LiveView {
public:
    using Frame = std::vector<uint8_t>;

    LiveView(const LiveView&) = delete;  // callbacks capture this
    LiveView& operator=(const LiveView&) = delete;

    // max_edge caps the LONGER encoded edge (downsample target) so a 20 MP source
    // never ships full-res to a thumbnail viewport; 0 disables downsampling.
    LiveView(const xi_host_api* host, std::string channel, int quality = 80, int max_edge = 1024)
        : channel_(std::move(channel)), quality_(quality), max_edge_(max_edge),
          cell_(channel_,
                [this] { return snapshot_; },
                [this](Frame& out) { return project_(out); },
                [this](const Frame& f) { sink_(f); }) {
        if (host && host->get_interface) {
            cap_ = static_cast<const xi_cap_v1*>(host->get_interface("xi.cap", 1));
            blobs_ = static_cast<const xi_pack_v4*>(host->get_interface("xi.pack", 4));
            pk_  = static_cast<const xi_pack_v1*>(host->get_interface("xi.pack", 1));
        }
    }

    // One more entry for the UI frame, written beside the image under the same
    // seq (e.g. the overlay plet's plet/xi.overlay/* entries, handed over by the
    // HOST — the plets never see each other). value = canonical msgpack bytes.
    struct Extra {
        std::string_view            key;
        uint8_t                     tag = XI_PACK_TAG_MP;
        const std::vector<uint8_t>* value = nullptr;
    };

    // All fields are borrowed synchronously through refresh. A minted
    // xi/image handle must back exactly img. Extra is one named MP value;
    // extras/n_extras are any number of further entries (folded into dedup).
    struct Input {
        Image img;
        xi_image_handle blob = XI_IMAGE_NULL;
        std::string_view key{};
        const mp::Bytes* extra = nullptr;
        std::string_view origin{};
        const Extra* extras = nullptr;
        size_t n_extras = 0;
    };
    static constexpr const char* kImage = live_view_keys::kImage;

    bool publish(const Image& img) {
        return publish_lazy([&] { return Input{img}; });
    }

    // Construct views and look up optional UI metadata only on demand.
    template<class Source>
    bool publish_lazy(Source source) {
        snapshot_ = demand_();
        if (!snapshot_.viewers) {
            cell_.invalidate();  // resend unchanged pixels after suspension
            return cell_.refresh(0).served();
        }
        const Input input = source();
        const Image& img = input.img;
        if (img.empty() || !img.read()) return false;
        ++hashes_;
        const int shape[] = {img.width, img.height, img.channels};
        auto h = fnv1a(img.read(), img.size(), fnv1a(shape, sizeof shape));
        if (input.extra) {
            h = fnv1a(input.key.data(), input.key.size(), h);
            h = fnv1a(input.extra->data(), input.extra->size(), h);
        }
        if (!input.origin.empty()) h = fnv1a(input.origin.data(), input.origin.size(), h);
        for (size_t i = 0; i < input.n_extras; ++i) {
            const Extra& e = input.extras[i];
            if (!e.value) continue;
            h = fnv1a(e.key.data(), e.key.size(), h);
            h = fnv1a(e.value->data(), e.value->size(), h);
        }
        pending_ = &input;
        struct Reset { const Input*& p; ~Reset() { p = nullptr; } } reset{pending_};
        return cell_.refresh(h).served();
    }

    // A frame with NO image, only `extras` — e.g. a failed run's overlay entries
    // (meta.status + meta.reason, no shapes). Same channel and $seq counter as
    // publish(); it invalidates the image dedup so the next publish() resends
    // even unchanged pixels (the viewer is not left on this frame). Sent only
    // while a viewer is subscribed; not deduped (one small frame per call).
    // Returns true when the frame went to the sink.
    bool publish_values(const Extra* extras, size_t n_extras) {
        std::lock_guard lock(mu_);
        if (!values_demanded_()) return false;
        return send_values_(extras, n_extras);
    }

private:
    bool send_values_(const Extra* extras, size_t n_extras) {
        std::vector<xex1::V3Entry> entries;
        for (size_t i = 0; i < n_extras; ++i) {
            const Extra& x = extras[i];
            if (!x.value) continue;
            auto& e = entries.emplace_back();
            e.key = x.key;
            e.tag = x.tag;
            e.value = *x.value;
        }
        if (entries.empty()) return false;
        sink_(xex1::encode_frame_v3(channel_, ++seq_, entries));
        return true;
    }
    bool values_demanded_() {
        cell_.invalidate();
        snapshot_ = demand_();
        return snapshot_.viewers && pk_;
    }

public:
    // The usual preview in one call: input image `key` of `in` (zero copy via its
    // xi/image blob handle; `im` = in.image_blob(key)), the pack's $origin, and
    // an overlay built only while a viewer is subscribed. Ov is the overlay
    // type the HOST picks (xi::pluginlet::Overlay — the plets never include each
    // other); it needs a default ctor and live_view_extras<Extra>().
    //
    //   view_.publish_overlay<Overlay>(in, *im, key, [&](Overlay& o) {
    //       o.src("my_plugin", name()).layer("results", "Results")
    //        .target(LiveView::kImage, im->width, im->height);
    //       o.rect(...);
    //   });
    //
    // Thread-safe: a call that finds another publish in progress drops this
    // frame (returns false) instead of waiting, as the preview is best-effort.
    template <class Ov, class Build>
    bool publish_overlay(const PackIn& in, const ImageBlobView& im, std::string_view key, Build build) {
        std::unique_lock lock(mu_, std::try_to_lock);
        if (!lock) return false;
        std::optional<Ov> ov;
        std::vector<Extra> extras;
        return publish_lazy([&] {
            auto& o = ov.emplace();
            build(o);
            extras = o.template live_view_extras<Extra>();
            const std::string k(key);
            auto blob = in.blob(k.c_str());
            return Input{Image::view(im.width, im.height, im.channels, im.payload.data()),
                         blob ? blob->handle : XI_IMAGE_NULL, {}, nullptr,
                         in.str("$origin").value_or(""), extras.data(), extras.size()};
        });
    }

    // A failed run with no image: build the overlay (e.g. status(St::ng, "why"),
    // no shapes) and send it alone through publish_values(). Builds nothing and
    // returns false when nobody is subscribed.
    template <class Ov, class Build>
    bool publish_overlay_values(Build build) {
        std::lock_guard lock(mu_);
        if (!values_demanded_()) return false;
        Ov o;
        build(o);
        auto extras = o.template live_view_extras<Extra>();
        return send_values_(extras.data(), extras.size());
    }

    uint64_t hashes() const { return hashes_; }
    const Derived<Frame>::Stats& stats() const { return cell_.stats(); }
    const Viewport&              viewport() const { return vp_; }

private:
    // demand: expose answers {subscribed, viewport?} for this channel. Absent
    // plane / absent expose / unsubscribed => 0 viewers => gate shut, no encode.
    Demand demand_() {
        vp_ = Viewport{};
        if (!cap_ || !pk_ || !cap_->call || !cap_->available || !cap_->available("xi.ui.sink"))
            return Demand{};
        xi_pack_builder b = pk_->builder_new();
        pk_->builder_add_str(b, pack_contract::kChannel, channel_.c_str(), (int32_t)channel_.size());
        xi_pack_handle req = pk_->builder_seal(b);
        xi_pack_handle rsp = XI_PACK_NULL;
        const int32_t rc = cap_->call("xi.ui.sink", req, &rsp);
        pk_->release(req);
        if (rc < 0 || rsp == XI_PACK_NULL) { if (rsp != XI_PACK_NULL) pk_->release(rsp); return Demand{}; }
        int64_t sub = 0;
        pk_->get_i64(rsp, live_view_keys::kSubscribed, &sub);
        const char* vp = nullptr; int32_t vlen = 0;
        if (sub && pk_->get_str(rsp, live_view_keys::kViewport, &vp, &vlen) && vp && vlen > 0)
            vp_ = parse_viewport_(std::string(vp, (size_t)vlen));
        pk_->release(rsp);
        if (sub == 0) return Demand{};
        return Demand{ 1, vp_.key() };   // window folds into the cell's dedup key
    }

    // project: the expensive step, reached only past the gate + dedup. Crop to
    // the viewport (clamped), downsample to max_edge, encode via xi.jpeg.encode.
    bool project_(Frame& out) {
        const Image& src = pending_->img;
        Viewport crop{0, 0, src.width, src.height};
        if (vp_.valid()) {
            crop.x = std::max(0, vp_.x);
            crop.y = std::max(0, vp_.y);
            crop.w = int(std::min<int64_t>(src.width, int64_t(vp_.x) + vp_.w) - crop.x);
            crop.h = int(std::min<int64_t>(src.height, int64_t(vp_.y) + vp_.h) - crop.y);
            if (!crop.valid()) return false;
        }
        const bool full = crop.w == src.width && crop.h == src.height;
        Image roi = full ? src : crop_(src, crop);
        Image scaled = downsample_(roi, max_edge_);
        const Image& img = scaled.empty() ? roi : scaled;
        const double scale = double(std::max(img.width, img.height)) / std::max(crop.w, crop.h);

        // DLLs must use the host planes, not backend-local ImagePool slots.
        if (!cap_->available("xi.jpeg.encode")) return false;
        auto b = pk_->builder_new();
        if (!(full && scaled.empty() && pending_->blob && blobs_ &&
              blobs_->builder_adopt_blob(b, "image", pending_->blob)))
            xi::add_u8_image(blobs_, b, "image", img.width, img.height, img.channels, img.read());
        pk_->builder_add_i64(b, "quality", quality_);
        auto req = pk_->builder_seal(b);
        if (!req) return false;
        xi_pack_handle reply = XI_PACK_NULL;
        const auto rc = cap_->call("xi.jpeg.encode", req, &reply);
        pk_->release(req);
        if (!reply) return false;
        const void* data = nullptr;
        int32_t len = 0;
        struct Release {
            const xi_pack_v1* pk;
            xi_pack_handle pack;
            ~Release() { pk->release(pack); }
        } release{pk_, reply};
        if (rc == XI_CAP_OK && pk_->get_bin(reply, "jpeg", &data, &len) && len > 0) {
            std::vector<xex1::V3Entry> entries(1);
            auto& v = entries.front();
            v.key = live_view_keys::kImage;
            v.tag = XI_PACK_TAG_BLOB;
            v.preview = true;
            v.pv_w = img.width; v.pv_h = img.height; v.pv_c = img.channels; v.pv_q = quality_;
            v.pv_jpeg = static_cast<const uint8_t*>(data);
            v.pv_len = len;
            auto add = [&](const char* key, uint8_t tag, auto write) {
                mp::Writer wr;
                write(wr);
                auto& e = entries.emplace_back();
                e.key = key;
                e.tag = tag;
                e.value = wr.take();
            };
            add("w", XI_PACK_TAG_I64, [&](auto& w) { w.int_(src.width); });
            add("h", XI_PACK_TAG_I64, [&](auto& w) { w.int_(src.height); });
            add("scale", XI_PACK_TAG_F64, [&](auto& w) { w.float_(scale); });
            add("crop", XI_PACK_TAG_MP, [&](auto& w) {
                w.map(4);
                w.key("x"); w.int_(crop.x);
                w.key("y"); w.int_(crop.y);
                w.key("w"); w.int_(crop.w);
                w.key("h"); w.int_(crop.h);
            });
            if (!pending_->origin.empty())
                add("$origin", XI_PACK_TAG_STR, [&](auto& w) { w.str(pending_->origin); });
            if (pending_->extra) {
                auto& extra = entries.emplace_back();
                extra.key = pending_->key;
                extra.tag = XI_PACK_TAG_MP;
                extra.value = *pending_->extra;
            }
            for (size_t i = 0; i < pending_->n_extras; ++i) {
                const Extra& x = pending_->extras[i];
                if (!x.value) continue;
                auto& e = entries.emplace_back();
                e.key = x.key;
                e.tag = x.tag;
                e.value = *x.value;
            }
            out = xex1::encode_frame_v3(channel_, ++seq_, entries);
        }
        return !out.empty();
    }

    // sink: hand the encoded bytes to expose's byte-blind transport.
    void sink_(const Frame& f) {
        if (!cap_ || !pk_ || f.empty()) return;
        xi_pack_builder b = pk_->builder_new();
        pk_->builder_add_str(b, pack_contract::kChannel, channel_.c_str(), (int32_t)channel_.size());
        pk_->builder_add_bin(b, "frame", f.data(), (int32_t)f.size());
        xi_pack_handle req = pk_->builder_seal(b);
        xi_pack_handle rsp = XI_PACK_NULL;
        cap_->call("xi.ui.sink", req, &rsp);
        pk_->release(req);
        if (rsp != XI_PACK_NULL) pk_->release(rsp);
    }

    // "x,y,w,h" i32 CSV -> Viewport. Malformed => invalid (full frame).
    static Viewport parse_viewport_(const std::string& s) {
        Viewport v; int* f[4] = {&v.x, &v.y, &v.w, &v.h}; int i = 0;
        size_t p = 0;
        while (i < 4 && p <= s.size()) {
            size_t c = s.find(',', p);
            std::string tok = s.substr(p, c == std::string::npos ? std::string::npos : c - p);
            *f[i++] = std::atoi(tok.c_str());
            if (c == std::string::npos) break;
            p = c + 1;
        }
        if (i != 4) return Viewport{};
        return v;
    }

    // Copy the clamped ROI into a fresh PACKED image (xi::Image has no ROI stride,
    // so a crop is a compaction, not a view — cheap: the ROI is small by design).
    static Image crop_(const Image& src, Viewport v) {
        const int x = v.x, y = v.y, w = v.w, h = v.h;
        const int c = src.channels;
        Image dst(w, h, c);                       // fresh owned packed buffer
        const uint8_t* sp = src.read();
        uint8_t* dp = dst.write();
        const size_t srow = (size_t)src.width * c, drow = (size_t)w * c;
        for (int r = 0; r < h; ++r)
            std::memcpy(dp + (size_t)r * drow, sp + (size_t)(y + r) * srow + (size_t)x * c, drow);
        return dst;
    }

    // Nearest-neighbour downscale so the LONGER edge <= max_edge. Returns empty
    // (caller uses the source) when no downscale is needed or max_edge==0.
    static Image downsample_(const Image& src, int max_edge) {
        if (max_edge <= 0) return Image{};
        const int longer = src.width > src.height ? src.width : src.height;
        if (longer <= max_edge) return Image{};
        const int dw = std::max(1, int(int64_t(src.width) * max_edge / longer));
        const int dh = std::max(1, int(int64_t(src.height) * max_edge / longer));
        const int c = src.channels;
        Image dst(dw, dh, c);
        const uint8_t* sp = src.read();
        uint8_t* dp = dst.write();
        const size_t srow = (size_t)src.width * c;
        for (int y = 0; y < dh; ++y) {
            const int sy = std::min(src.height - 1, int((2LL * y + 1) * longer / (2LL * max_edge)));
            const uint8_t* srowp = sp + (size_t)sy * srow;
            uint8_t* drowp = dp + (size_t)y * dw * c;
            for (int x = 0; x < dw; ++x) {
                const int sx = std::min(src.width - 1, int((2LL * x + 1) * longer / (2LL * max_edge)));
                const uint8_t* s = srowp + (size_t)sx * c;
                uint8_t* d = drowp + (size_t)x * c;
                for (int k = 0; k < c; ++k) d[k] = s[k];
            }
        }
        return dst;
    }

    std::string       channel_;
    int               quality_;
    int               max_edge_;
    const xi_cap_v1*  cap_ = nullptr;
    const xi_pack_v1* pk_  = nullptr;
    const xi_pack_v4* blobs_ = nullptr;
    const Input*          pending_ = nullptr;
    Demand            snapshot_;
    uint64_t          hashes_ = 0, seq_ = 0;
    Viewport          vp_;
    Derived<Frame>    cell_;
    std::mutex        mu_;   // publish_overlay / publish_values
};

} // namespace xi::pluginlet
