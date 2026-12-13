//
// blob_analysis.cpp — threshold + contour analysis plugin.
//
// Pack keys come from contract/plugins/blob_analysis.decl.json.

#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>       // parses exchange/def commands (canonical over cmd.find)
#include <xi/xi_contract.hpp>   // fail-loud required inputs + schema-skew errors
#include <xi/xi_mp.hpp>         // wave-2: canonical msgpack for the pack-door contour (doc 07 D3)

#include "blob_analysis_keys.gen.h"
#include "../pluginlets/live-view/live_view.hpp"
#include "../pluginlets/overlay/overlay.hpp"

#include <algorithm>
#include <cmath>
#include <cstring>
#include <mutex>
#include <optional>
#include <string>
#include <vector>

struct BlobInfo {
    int area = 0;
    double cx = 0, cy = 0;
    int min_x = 0, min_y = 0, max_x = 0, max_y = 0;
    std::vector<std::pair<int,int>> contour;
};

// Flood-fill labeling + contour tracing
static std::vector<BlobInfo> find_blobs(const uint8_t* bin, int w, int h,
                                         int min_area, int max_area) {
    std::vector<int> labels(w * h, 0);
    std::vector<BlobInfo> blobs;
    int next_label = 0;

    std::vector<std::pair<int,int>> stack;
    stack.reserve(1024);

    for (int y = 0; y < h; ++y) {
        for (int x = 0; x < w; ++x) {
            if (bin[y * w + x] == 0 || labels[y * w + x] != 0) continue;
            ++next_label;

            BlobInfo blob;
            blob.min_x = x; blob.max_x = x;
            blob.min_y = y; blob.max_y = y;
            int64_t sum_x = 0, sum_y = 0;

            stack.clear();
            stack.push_back({x, y});

            while (!stack.empty()) {
                auto [cx, cy] = stack.back();
                stack.pop_back();
                if (cx < 0 || cx >= w || cy < 0 || cy >= h) continue;
                if (bin[cy * w + cx] == 0 || labels[cy * w + cx] != 0) continue;
                labels[cy * w + cx] = next_label;
                blob.area++;
                sum_x += cx;
                sum_y += cy;
                blob.min_x = std::min(blob.min_x, cx);
                blob.max_x = std::max(blob.max_x, cx);
                blob.min_y = std::min(blob.min_y, cy);
                blob.max_y = std::max(blob.max_y, cy);

                stack.push_back({cx - 1, cy});
                stack.push_back({cx + 1, cy});
                stack.push_back({cx, cy - 1});
                stack.push_back({cx, cy + 1});
            }

            if (blob.area >= min_area && blob.area <= max_area) {
                blob.cx = (double)sum_x / blob.area;
                blob.cy = (double)sum_y / blob.area;

                // Extract contour: boundary pixels (have at least one
                // non-blob 4-neighbor)
                for (int by = blob.min_y; by <= blob.max_y; ++by) {
                    for (int bx = blob.min_x; bx <= blob.max_x; ++bx) {
                        if (labels[by * w + bx] != next_label) continue;
                        bool is_border = false;
                        if (bx == 0 || bx == w-1 || by == 0 || by == h-1) is_border = true;
                        else {
                            if (labels[(by-1)*w+bx] != next_label ||
                                labels[(by+1)*w+bx] != next_label ||
                                labels[by*w+(bx-1)] != next_label ||
                                labels[by*w+(bx+1)] != next_label)
                                is_border = true;
                        }
                        if (is_border) blob.contour.push_back({bx, by});
                    }
                }
                blobs.push_back(std::move(blob));
            }
        }
    }
    return blobs;
}

namespace keys = xi::blob::keys;

class BlobAnalysis : public xi::Plugin {
public:
    BlobAnalysis(const xi_host_api* host, const std::string& name)
        : Plugin(host, name), view_(host, "ui/" + name) {}

    // polaris2 wave-2 (docs/new_gen/08 Wave 2): the xi.pack@1 pack-in/pack-out
    // door — THE data plane (v12: the Record process path is deleted). Consumes
    // the contract keyset (the blob_analysis_keys.gen.h constants ARE the pack schema
    // — read via PackIn's typed accessors, no string literals at the call sites)
    // and produces its outputs as a pack: the scalar
    // counts, and the blobs array (incl. each blob's contour polygon) as ONE
    // nested canonical-msgpack entry (doc 07 D3 — nesting is msgpack's job).
    // Fail-loud: a missing/mis-typed 'frame' is a normal sealed pack stamped with
    // the xi::contract reason code (PackOut::fault), which the caller routes to a
    // verdict — never a silent default.
    void process(xi::PackIn& in, xi::PackOut& out) override {
        // Read the input as an xi/image self-describing blob (spec 30): one
        // fail-loud call carrying the real dtype + the zero-copy payload, no
        // bounce through the @1 xi_pack_image adapter (which assumes u8).
        auto gray = in.image_blob(keys::kFrame);
        if (!gray) {
            out.fault(xi::contract::kMissingInput, keys::kFrame,
                      "blob_analysis(pack): required xi/image 'frame' is missing");
            return;
        }
        if (gray->channels != 1 || gray->dt != "u8") {
            out.fault(xi::contract::kWrongType, keys::kFrame,
                      "blob_analysis(pack): 'frame' must be single-channel u8");
            return;
        }
        const int w = gray->width, h = gray->height;
        const uint8_t* sp = gray->payload.data();

        int def_thresh, def_min, def_max; bool def_inv;
        {
            std::lock_guard<std::mutex> lk(mu_);
            def_thresh = thresh_; def_min = min_area_; def_max = max_area_; def_inv = invert_;
        }
        const int  thresh   = (int)in.i64_or(keys::kThreshold, def_thresh);
        const int  min_area = (int)in.i64_or(keys::kMinArea,   def_min);
        const int  max_area = (int)in.i64_or(keys::kMaxArea,   def_max);
        const bool inv      = in.bool_or(keys::kInvert, def_inv);

        // Threshold once into the same pooled mask used for labeling and preview.
        xi::mp::Writer dw;                        // {"t":"xi/image","w","h","c","dt"}
        dw.map(5);
        dw.key("t");  dw.str("xi/image");
        dw.key("w");  dw.int_(w);
        dw.key("h");  dw.int_(h);
        dw.key("c");  dw.int_(1);
        dw.key("dt"); dw.str("u8");
        void* pp = nullptr;
        xi_image_handle bh = out.blob_mint(dw.bytes().data(), (int32_t)dw.bytes().size(),
                                           (int64_t)w * h, &pp);
        if (!bh || !pp) {
            out.fault("no_blob_plane", "binary",
                      "blob_analysis(pack): host has no xi.pack@4 blob plane");
            return;
        }
        struct Mask {
            const xi_host_api* host;
            xi_image_handle handle;
            ~Mask() { host->image_release(handle); }
        } mask{host_, bh};
        uint8_t* bin = static_cast<uint8_t*>(pp);
        for (int i = 0; i < w * h; ++i)
            bin[i] = inv ? (sp[i] < thresh ? 255 : 0) : (sp[i] > thresh ? 255 : 0);

        auto blobs = find_blobs(bin, w, h, min_area, max_area);

        out.i64(keys::kBlobCount, (int64_t)blobs.size());
        out.i64(keys::kThresholdUsed, thresh);

        // The blobs array (incl. each contour) as one nested canonical-msgpack
        // entry — the leaky-veneer contour the _io.h struggled with (synthesis §4)
        // rides naturally here: msgpack maps/arrays nest without a flattened key
        // convention.
        xi::mp::Writer mw;
        mw.array((uint32_t)blobs.size());
        for (auto& b : blobs) {
            mw.map(9);
            mw.key(keys::kArea);          mw.int_(b.area);
            mw.key(keys::kCx);            mw.float_(b.cx);
            mw.key(keys::kCy);            mw.float_(b.cy);
            mw.key(keys::kMinX);          mw.int_(b.min_x);
            mw.key(keys::kMinY);          mw.int_(b.min_y);
            mw.key(keys::kMaxX);          mw.int_(b.max_x);
            mw.key(keys::kMaxY);          mw.int_(b.max_y);
            mw.key(keys::kContourPoints); mw.int_((int64_t)b.contour.size());
            mw.key(keys::kContour);       mw.array((uint32_t)b.contour.size());
            for (auto& [px, py] : b.contour) {
                mw.map(2);
                mw.key(keys::kX); mw.int_(px);
                mw.key(keys::kY); mw.int_(py);
            }
        }
        out.mp(keys::kBlobs, mw.bytes().data(), mw.bytes().size());

        // Drop a contended preview instead of blocking concurrent inspections.
        // The UI frame (mask image + blobs + xi.overlay/1 geometry) is built only
        // inside live-view's lazy source, i.e. only while a viewer is subscribed:
        // the overlay costs nothing when nobody watches. Product output above is
        // unchanged; the overlay never reaches it.
        if (std::unique_lock lock(view_mu_, std::try_to_lock); lock) {
            try {
                std::optional<xi::pluginlet::Overlay> ov;
                std::vector<xi::pluginlet::LiveView::Extra> extras;
                view_.publish_lazy([&] {
                    auto& o = ov.emplace();
                    build_overlay_(o, blobs, w, h, thresh, min_area, max_area, inv);
                    extras = o.live_view_extras<xi::pluginlet::LiveView::Extra>();
                    return xi::pluginlet::LiveView::Input{
                        xi::Image::view(w, h, 1, bin), bh, keys::kBlobs, &mw.bytes(),
                        in.str("$origin").value_or(""), extras.data(), extras.size()};
                });
            } catch (...) {}  // best-effort UI must never fault the product
        }
    }

    std::string exchange(const std::string& cmd) override {
        auto p = xi::Json::parse(cmd);
        const std::string command = p["command"].as_string();

        if (command == "set_threshold" || command == "set_min_area" ||
            command == "set_max_area"  || command == "set_invert") {
            // Guard 2 (mirrors mock_camera): the payload is required — fail
            // loud, never a silent no-op on a set_* that forgot its "value".
            // set_max_area completes the exchange surface: every knob set_def
            // takes (threshold/min_area/max_area/invert) is command-settable.
            const bool  is_bool = (command == "set_invert");
            const char* want    = is_bool ? "bool" : "int";
            auto v = p["value"];
            if (!v.valid())
                return xi::contract::fault_json(xi::contract::kMissingInput, "value", want);
            if (is_bool ? !v.is_bool() : !v.is_number())
                return xi::contract::fault_json(xi::contract::kWrongType, "value", want);

            std::lock_guard<std::mutex> lk(mu_);
            if      (command == "set_threshold") thresh_   = v.as_int();
            else if (command == "set_min_area")  min_area_ = v.as_int();
            else if (command == "set_max_area")  max_area_ = v.as_int();
            else                                 invert_   = v.as_bool();
            return get_def_locked_();
        }

        std::lock_guard<std::mutex> lk(mu_);
        return get_def_locked_();   // unknown/get commands: the status idiom
    }

    std::string get_def() const override {
        std::lock_guard<std::mutex> lk(mu_);
        return get_def_locked_();
    }

    bool set_def(const std::string& json) override {
        auto p = xi::Json::parse(json);
        if (!p.valid()) return false;
        std::lock_guard<std::mutex> lk(mu_);
        thresh_   = p[keys::kThreshold].as_int(thresh_);
        min_area_ = p[keys::kMinArea].as_int(min_area_);
        max_area_ = p[keys::kMaxArea].as_int(max_area_);
        invert_   = p[keys::kInvert].as_bool(invert_);
        return true;
    }

private:
    // xi.overlay/1 for the live-view frame: one object per blob (id = its index
    // in the product `blobs` array) with a bounding box and a centroid marker,
    // drawn on live-view's image entry in full-resolution pixel coordinates.
    void build_overlay_(xi::pluginlet::Overlay& o, const std::vector<BlobInfo>& blobs,
                        int w, int h, int thresh, int min_area, int max_area, bool inv) const {
        using xi::pluginlet::St;
        o.src("blob_analysis", name())
         .setting(keys::kThreshold, thresh).setting(keys::kMinArea, min_area)
         .setting(keys::kMaxArea, max_area).setting(keys::kInvert, inv)
         .unit(keys::kArea, "px2")
         .layer("blobs", "Blobs")
         .role("bbox", "Bounds").role("centroid", "Centroid")
         .target(xi::pluginlet::LiveView::kImage, w, h);
        for (size_t i = 0; i < blobs.size(); ++i) {
            const BlobInfo& b = blobs[i];
            const std::string id = std::to_string(i);
            // Pixel-centre convention: the box spans pixel edges min-0.5 .. max+0.5.
            o.rect(id, "bbox", "blobs", b.min_x - 0.5, b.min_y - 0.5,
                   b.max_x - b.min_x + 1, b.max_y - b.min_y + 1)
             .st(St::ok).v(keys::kArea, b.area).v(keys::kCx, b.cx).v(keys::kCy, b.cy)
             .label("#" + id + " A=" + std::to_string(b.area));
            o.point(id, "centroid", "blobs", b.cx, b.cy, xi::pluginlet::mk::cross);   // informational
        }
    }

    // Serialize config to JSON — caller holds mu_.
    std::string get_def_locked_() const {
        return xi::Json::object()
            .set(keys::kThreshold, thresh_)
            .set(keys::kMinArea, min_area_)
            .set(keys::kMaxArea, max_area_)
            .set(keys::kInvert, invert_)
            .dump();
    }

    xi::pluginlet::LiveView view_;
    std::mutex view_mu_;
    mutable std::mutex mu_;   // guards config members
    int thresh_ = 128;
    int min_area_ = 10;
    int max_area_ = 999999;
    bool invert_ = false;
};

XI_PLUGIN_IMPL(BlobAnalysis)
// polaris2 wave-2: publish the xi.pack@1 pack-in/pack-out door (the plugin-
// side capability door — the synthesis §3 pure-door dry run). The host probes
// xi_plugin_get_interface("xi.pack", 1) to learn blob speaks packs.
XI_PLUGIN_PACK_DOOR(BlobAnalysis)
