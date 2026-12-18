#pragma once
//
// overlay.hpp — the NATIVE half of the `overlay` pluginlet (doc 37), contract
// xi.overlay/1 (docs/contracts/overlay.md).
//
// xi::pluginlet::Overlay builds the three UI-pack entries
//
//     plet/xi.overlay/$v    i64 1
//     plet/xi.overlay/meta  nested canonical msgpack {src,settings,units,status,reason?,layers,roles,trunc?}
//     plet/xi.overlay/draw  nested canonical msgpack [{target,w,h,space?,prims:[...]}]
//
// that describe result geometry for a sibling image in the SAME UI pack. It is
// PARASITIC like live-view: no owner identity, no capability, bills the host.
// It never touches the product pack and never paints pixels.
//
// DEMAND GATE. An Overlay constructed inactive (Overlay{false}) or from the
// subscription probe (Overlay{host, channel} with nobody watching) turns every
// call into an early return: no buffer is allocated, no string copied. The
// cheapest wiring is to build it inside live-view's lazy source, which is only
// invoked when a viewer is subscribed — then the unsubscribed cost is zero.
//
//     std::optional<xi::pluginlet::Overlay> ov;                 // no allocation
//     view_.publish_lazy([&] {                                  // runs only when watched
//         auto& o = ov.emplace();
//         o.layer("blobs", "Blobs").target(LiveView::kImage, w, h);
//         o.rect("7", "bbox", "blobs", x - 0.5, y - 0.5, bw, bh).st(xi::pluginlet::St::ok);
//         extras = o.live_view_extras<LiveView::Extra>();
//         return LiveView::Input{..., extras.data(), extras.size()};
//     });
//
// Coordinates are pixels of the group's target at its full resolution w x h.
// Integer values are pixel CENTRES (pixel (i,j) covers [i-0.5, i+0.5]). They are
// rounded to 0.01 px. Limits (contract "proposed limits") are enforced here and
// counted in meta.trunc: 4096 prims, 100000 points (Douglas-Peucker at 0.5 px
// before dropping a path), id <= 32 bytes, label/text <= 64 bytes at UTF-8
// boundaries.
//
// Keep the key strings identical to toolbox/pluginlets/overlay/contract.ts.
//
#include <xi/xi_abi.h>
#include <xi/xi_mp.hpp>
#include <xi/xi_pack_contract.hpp>  // xi::pack_contract::kChannel

#include <cmath>
#include <cstdint>
#include <cstring>
#include <string>
#include <string_view>
#include <vector>

namespace xi::pluginlet {

namespace overlay_keys {
    inline constexpr const char* kPrefix  = "plet/xi.overlay/";
    inline constexpr const char* kVersion = "plet/xi.overlay/$v";
    inline constexpr const char* kMeta    = "plet/xi.overlay/meta";
    inline constexpr const char* kDraw    = "plet/xi.overlay/draw";
    inline constexpr int64_t     kV       = 1;
    // Longest meta.reason in UTF-8 bytes. Mirrored as OverlayLimits.reasonBytes
    // in contract.ts and REASON_BYTES in ui/lib/overlay.mjs (a test checks).
    inline constexpr size_t kMaxReason = 160;
    // xi.ui.sink probe reply key (same probe live-view uses).
    inline constexpr const char* kSubscribed = "subscribed";
}

// Verdict styling. none = informational (the `st` field is omitted).
enum class St : uint8_t { none = 0, ok, ng, na };
inline St verdict(bool pass) { return pass ? St::ok : St::ng; }
inline const char* st_name(St s) {
    switch (s) { case St::ok: return "ok"; case St::ng: return "ng"; case St::na: return "na"; default: return ""; }
}

// Point marker shapes (`mk`).
namespace mk {
    inline constexpr const char* dot   = "dot";
    inline constexpr const char* cross = "cross";
    inline constexpr const char* x     = "x";
    inline constexpr const char* ring  = "ring";
}

class Overlay {
public:
    struct Limits {
        size_t max_prims  = 4096;
        size_t max_points = 100000;
        size_t max_id     = 32;
        size_t max_label  = 64;
        size_t max_reason = overlay_keys::kMaxReason;   // meta.reason, UTF-8 bytes
        double simplify   = 0.5;   // Douglas-Peucker tolerance (px) before dropping
    };
    // One finished pack entry (tag = XI_PACK_TAG_*; value = canonical msgpack).
    struct Entry {
        std::string          key;
        uint8_t              tag;
        std::vector<uint8_t> value;
    };
    struct Trunc { uint64_t prims = 0, points = 0; };

private:
    enum class K : uint8_t { point, points, line, polyline, rect, rrect, circle, arc, text, mask };
    struct Val { std::string key; uint8_t t; double d; int64_t i; std::string s; };  // t: 0 i64, 1 f64, 2 str, 3 bool
    struct P {
        K kind;
        St st = St::none;
        bool flag = false;            // line: arrow; polyline: closed
        std::string id, role, layer, label, text, mkr, anchor, ref;
        double g[7] = {0, 0, 0, 0, 0, 0, 0};
        std::vector<double> pts;
        std::vector<Val> v;
        std::string stroke, fill, dash;
        double width = 0, alpha = -1;
    };
    struct Group {
        std::string target;
        int64_t w = 0, h = 0;
        bool has_space = false;
        std::string space_id, space_parent;
        double to_parent[6] = {1, 0, 0, 0, 1, 0};
        std::vector<P> prims;
    };
    struct Layer { std::string id, label; bool debug; };
    struct Role  { std::string id, label, stroke; };

public:
    // Fluent handle on the prim just added. A dropped prim (inactive overlay,
    // budget exhausted, non-finite geometry) yields a null handle whose calls
    // are no-ops.
    class Prim {
    public:
        Prim& st(St s)                         { if (p_) p_->st = s; return *this; }
        Prim& st(bool pass)                    { return st(verdict(pass)); }
        Prim& label(std::string_view s)        { if (p_) p_->label = clip(s, o_->lim_.max_label); return *this; }
        Prim& v(std::string_view k, double d)  { if (p_) p_->v.push_back({std::string(k), 1, d, 0, {}}); return *this; }
        Prim& v(std::string_view k, int64_t i) { if (p_) p_->v.push_back({std::string(k), 0, 0, i, {}}); return *this; }
        Prim& v(std::string_view k, int i)     { return v(k, (int64_t)i); }
        Prim& v(std::string_view k, std::string_view s) { if (p_) p_->v.push_back({std::string(k), 2, 0, 0, std::string(s)}); return *this; }
        Prim& v(std::string_view k, const char* s)      { return v(k, std::string_view(s)); }
        Prim& stroke(std::string_view c)       { if (p_) p_->stroke = c; return *this; }
        Prim& fill(std::string_view c)         { if (p_) p_->fill = c; return *this; }
        Prim& width(double px)                 { if (p_) p_->width = px; return *this; }
        Prim& dash(std::string_view d)         { if (p_) p_->dash = d; return *this; }
        Prim& alpha(double a)                  { if (p_) p_->alpha = a; return *this; }
        explicit operator bool() const         { return p_ != nullptr; }
    private:
        friend class Overlay;
        Prim(Overlay* o, P* p) : o_(o), p_(p) {}
        Overlay* o_;
        P* p_;
    };

    explicit Overlay(bool active = true, Limits lim = {}) : active_(active), lim_(lim) {}
    // Gate on the xi.ui.sink subscription probe for `channel` (the host plugin's
    // "ui/<instance>"). Nobody watching => inactive => every call is a no-op.
    Overlay(const xi_host_api* host, std::string_view channel, Limits lim = {})
        : active_(demanded(host, channel)), lim_(lim) {}

    bool active() const { return active_; }
    size_t prim_count() const { return n_prims_; }
    size_t point_count() const { return n_points_; }
    const Trunc& trunc() const { return trunc_; }

    // The subscription probe on its own (one xi.cap call). False when the cap
    // plane, expose, or a subscriber is missing.
    static bool demanded(const xi_host_api* host, std::string_view channel) {
        if (!host || !host->get_interface) return false;
        auto cap = static_cast<const xi_cap_v1*>(host->get_interface("xi.cap", 1));
        auto pk  = static_cast<const xi_pack_v1*>(host->get_interface("xi.pack", 1));
        if (!cap || !pk || !cap->call || !cap->available || !cap->available("xi.ui.sink")) return false;
        xi_pack_builder b = pk->builder_new();
        pk->builder_add_str(b, pack_contract::kChannel, channel.data(), (int32_t)channel.size());
        xi_pack_handle req = pk->builder_seal(b);
        xi_pack_handle rsp = XI_PACK_NULL;
        const int32_t rc = cap->call("xi.ui.sink", req, &rsp);
        pk->release(req);
        int64_t sub = 0;
        if (rsp != XI_PACK_NULL) { pk->get_i64(rsp, overlay_keys::kSubscribed, &sub); pk->release(rsp); }
        return rc >= 0 && sub != 0;
    }

    // ---- meta ---------------------------------------------------------------
    Overlay& src(std::string_view plugin, std::string_view instance) {
        if (active_) { src_plugin_ = plugin; src_instance_ = instance; }
        return *this;
    }
    // Overall status; clears any earlier reason.
    Overlay& status(St s) { if (active_) { status_ = s; reason_.clear(); } return *this; }
    // Status plus ONE line saying why (meta.reason), shown by the viewer. Any
    // status may carry one. A run that could not compute (a fault) uses St::na
    // and sends no shapes; St::ng is only for a reject the plugin computed.
    // Control characters and U+2028/2029 become spaces, the line is trimmed and
    // clipped to Limits::max_reason bytes. A blank reason sets none.
    Overlay& status(St s, std::string_view reason) {
        if (!active_) return *this;
        status(s);
        std::string r(reason);
        for (size_t i = 0; i < r.size(); ++i) {
            const auto c = static_cast<unsigned char>(r[i]);
            if (c < 0x20 || c == 0x7F) r[i] = ' ';
            else if (c == 0xE2 && i + 2 < r.size() && static_cast<unsigned char>(r[i + 1]) == 0x80 &&
                     (static_cast<unsigned char>(r[i + 2]) == 0xA8 || static_cast<unsigned char>(r[i + 2]) == 0xA9))
                r.replace(i, 3, " ");
        }
        const size_t b = r.find_first_not_of(' ');
        if (b == std::string::npos) return *this;
        const size_t e = r.find_last_not_of(' ');
        reason_ = clip(std::string_view(r).substr(b, e - b + 1), lim_.max_reason);
        while (!reason_.empty() && reason_.back() == ' ') reason_.pop_back();
        return *this;
    }
    Overlay& setting(std::string_view k, double d)  { if (active_) settings_.push_back({std::string(k), 1, d, 0, {}}); return *this; }
    Overlay& setting(std::string_view k, int64_t i) { if (active_) settings_.push_back({std::string(k), 0, 0, i, {}}); return *this; }
    Overlay& setting(std::string_view k, int i)     { return setting(k, (int64_t)i); }
    Overlay& setting(std::string_view k, bool b)    { if (active_) settings_.push_back({std::string(k), 3, 0, b ? 1 : 0, {}}); return *this; }
    Overlay& setting(std::string_view k, std::string_view s) { if (active_) settings_.push_back({std::string(k), 2, 0, 0, std::string(s)}); return *this; }
    Overlay& setting(std::string_view k, const char* s)      { return setting(k, std::string_view(s)); }
    Overlay& unit(std::string_view k, std::string_view u) {
        if (active_) units_.push_back({std::string(k), std::string(u)});
        return *this;
    }
    // Layers draw in declaration order. debug layers are hidden unless shown.
    Overlay& layer(std::string_view id, std::string_view label, bool debug = false) {
        if (active_) layers_.push_back({std::string(id), std::string(label), debug});
        return *this;
    }
    Overlay& role(std::string_view id, std::string_view label, std::string_view stroke = {}) {
        if (active_) roles_.push_back({std::string(id), std::string(label), std::string(stroke)});
        return *this;
    }

    // ---- draw groups --------------------------------------------------------
    // Start a group drawing on sibling image entry `name` whose full-resolution
    // size is w x h. Prims added before any target() land in a "frame" group.
    Overlay& target(std::string_view name, int64_t w, int64_t h) {
        if (!active_) return *this;
        groups_.push_back(Group{});
        groups_.back().target = name;
        groups_.back().w = w;
        groups_.back().h = h;
        return *this;
    }
    // Derived-target coordinate space: parent = a*x+b*y+c, d*x+e*y+f.
    Overlay& space(std::string_view id, std::string_view parent, const double (&to_parent)[6]) {
        if (!active_) return *this;
        Group& g = group_();
        g.has_space = true;
        g.space_id = id;
        g.space_parent = parent;
        std::memcpy(g.to_parent, to_parent, sizeof g.to_parent);
        return *this;
    }

    // ---- primitives (id = object id, role = semantic class, layer = layer id)
    Prim point(std::string_view id, std::string_view role, std::string_view layer,
               double x, double y, const char* marker = nullptr, double r = 0) {
        P* p = add_(K::point, id, role, layer, {x, y, r}, 0);
        if (p) { p->g[0] = rnd(x); p->g[1] = rnd(y); p->g[2] = r; if (marker) p->mkr = marker; }
        return {this, p};
    }
    // xy = flat [x0,y0,x1,y1,...], n = number of POINTS. r = marker radius in
    // SCREEN px (0 = viewer default: 3 for points, 5 for point), the same for
    // every point of the prim.
    template <class T>
    Prim points(std::string_view id, std::string_view role, std::string_view layer,
                const T* xy, size_t n, const char* marker = nullptr, double r = 0) {
        P* p = add_path_(K::points, id, role, layer, xy, n, false);
        if (p) { if (marker) p->mkr = marker; if (std::isfinite(r) && r > 0) p->g[2] = r; }
        return {this, p};
    }
    Prim line(std::string_view id, std::string_view role, std::string_view layer,
              double x0, double y0, double x1, double y1, bool arrow = false) {
        P* p = add_(K::line, id, role, layer, {x0, y0, x1, y1}, 0);
        if (p) { p->g[0] = rnd(x0); p->g[1] = rnd(y0); p->g[2] = rnd(x1); p->g[3] = rnd(y1); p->flag = arrow; }
        return {this, p};
    }
    template <class T>
    Prim polyline(std::string_view id, std::string_view role, std::string_view layer,
                  const T* xy, size_t n, bool closed = false) {
        return {this, add_path_(K::polyline, id, role, layer, xy, n, closed)};
    }
    // Axis-aligned, top-left x,y. For a box around pixels [x0..x1] pass
    // x0-0.5, y0-0.5, x1-x0+1, y1-y0+1 (pixel-centre convention).
    Prim rect(std::string_view id, std::string_view role, std::string_view layer,
              double x, double y, double w, double h) {
        P* p = add_(K::rect, id, role, layer, {x, y, w, h}, 0);
        if (p) { p->g[0] = rnd(x); p->g[1] = rnd(y); p->g[2] = rnd(w); p->g[3] = rnd(h); }
        return {this, p};
    }
    // Rotated rect: centre cx,cy, size w,h, angle a (radians, +x toward +y).
    Prim rrect(std::string_view id, std::string_view role, std::string_view layer,
               double cx, double cy, double w, double h, double a) {
        P* p = add_(K::rrect, id, role, layer, {cx, cy, w, h, a}, 0);
        if (p) { p->g[0] = rnd(cx); p->g[1] = rnd(cy); p->g[2] = rnd(w); p->g[3] = rnd(h); p->g[4] = a; }
        return {this, p};
    }
    Prim circle(std::string_view id, std::string_view role, std::string_view layer,
                double cx, double cy, double r) {
        P* p = add_(K::circle, id, role, layer, {cx, cy, r}, 0);
        if (p) { p->g[0] = rnd(cx); p->g[1] = rnd(cy); p->g[2] = rnd(r); }
        return {this, p};
    }
    Prim arc(std::string_view id, std::string_view role, std::string_view layer,
             double cx, double cy, double r, double a0, double a1) {
        P* p = add_(K::arc, id, role, layer, {cx, cy, r, a0, a1}, 0);
        if (p) { p->g[0] = rnd(cx); p->g[1] = rnd(cy); p->g[2] = rnd(r); p->g[3] = a0; p->g[4] = a1; }
        return {this, p};
    }
    Prim text(std::string_view id, std::string_view role, std::string_view layer,
              double x, double y, std::string_view txt, std::string_view anchor = {}) {
        P* p = add_(K::text, id, role, layer, {x, y}, 0);
        if (p) { p->g[0] = rnd(x); p->g[1] = rnd(y); p->text = clip(txt, lim_.max_label); p->anchor = anchor; }
        return {this, p};
    }
    // Raster escape hatch: `ref` names a sibling blob entry in the same UI pack.
    Prim mask(std::string_view id, std::string_view role, std::string_view layer,
              std::string_view ref, double x = 0, double y = 0) {
        P* p = add_(K::mask, id, role, layer, {x, y}, 0);
        if (p) { p->ref = ref; p->g[0] = rnd(x); p->g[1] = rnd(y); }
        return {this, p};
    }

    // ---- output -------------------------------------------------------------
    // Serialize the three entries ($v, meta, draw). Empty when inactive.
    // Idempotent; later prim additions invalidate the cached entries.
    const std::vector<Entry>& finish() {
        if (!active_) { entries_.clear(); return entries_; }
        if (finished_) return entries_;
        entries_.clear();
        {
            mp::Writer w; w.int_(overlay_keys::kV);
            entries_.push_back({overlay_keys::kVersion, (uint8_t)XI_PACK_TAG_I64, w.take()});
        }
        entries_.push_back({overlay_keys::kMeta, (uint8_t)XI_PACK_TAG_MP, encode_meta_()});
        entries_.push_back({overlay_keys::kDraw, (uint8_t)XI_PACK_TAG_MP, encode_draw_()});
        finished_ = true;
        return entries_;
    }

    // Write the three entries into a pack builder (the UI pack). Returns false
    // (and writes nothing) when inactive.
    bool write(const xi_pack_v1* pk, xi_pack_builder b) {
        if (!active_ || !pk || !b) return false;
        const auto& e = finish();
        pk->builder_add_i64(b, overlay_keys::kVersion, overlay_keys::kV);
        pk->builder_add_mp(b, overlay_keys::kMeta, e[1].value.data(), (int32_t)e[1].value.size());
        pk->builder_add_mp(b, overlay_keys::kDraw, e[2].value.data(), (int32_t)e[2].value.size());
        return true;
    }

    // Adapt the finished entries to any {key, tag, value*}-shaped extra struct
    // (live-view's LiveView::Extra) without the plets knowing each other: the
    // HOST picks the type. Views point into this Overlay; keep it alive.
    template <class Extra>
    std::vector<Extra> live_view_extras() {
        std::vector<Extra> out;
        for (const auto& e : finish()) out.push_back(Extra{e.key, e.tag, &e.value});
        return out;
    }

    // UTF-8-safe byte clip (never splits a code point).
    static std::string clip(std::string_view s, size_t max) {
        if (s.size() <= max) return std::string(s);
        size_t n = max;
        while (n > 0 && (static_cast<uint8_t>(s[n]) & 0xC0) == 0x80) --n;
        return std::string(s.substr(0, n));
    }
    static double rnd(double v) { return std::round(v * 100.0) / 100.0; }

private:
    Group& group_() {
        if (groups_.empty()) { groups_.push_back(Group{}); groups_.back().target = "frame"; }
        return groups_.back();
    }

    P* add_(K kind, std::string_view id, std::string_view role, std::string_view layer,
            std::initializer_list<double> geom, size_t npts) {
        if (!active_) return nullptr;
        for (double d : geom)
            if (!std::isfinite(d)) { ++trunc_.prims; return nullptr; }
        if (n_prims_ >= lim_.max_prims || n_points_ + npts > lim_.max_points) {
            ++trunc_.prims;
            trunc_.points += npts;
            return nullptr;
        }
        Group& g = group_();
        g.prims.emplace_back();
        P& p = g.prims.back();
        p.kind = kind;
        p.id = clip(id, lim_.max_id);
        p.role = role;
        p.layer = layer;
        ++n_prims_;
        n_points_ += npts;
        finished_ = false;
        return &p;
    }

    template <class T>
    P* add_path_(K kind, std::string_view id, std::string_view role, std::string_view layer,
                 const T* xy, size_t n, bool closed) {
        if (!active_) return nullptr;
        std::vector<double> pts;
        pts.reserve(n * 2);
        for (size_t i = 0; i < n * 2; ++i) {
            const double d = (double)xy[i];
            if (!std::isfinite(d)) { ++trunc_.prims; trunc_.points += n; return nullptr; }
            pts.push_back(rnd(d));
        }
        // Over budget: simplify a path before giving up on it.
        if (kind == K::polyline && n_points_ + n > lim_.max_points && n > 2) {
            pts = simplify_(pts, lim_.simplify);
        }
        const size_t kept = pts.size() / 2;
        P* p = add_(kind, id, role, layer, {}, kept);
        if (!p) { trunc_.points += n - kept; return nullptr; }   // add_ counted `kept`
        p->pts = std::move(pts);
        p->flag = closed;
        return p;
    }

    // Iterative Douglas-Peucker on a flat xy array.
    static std::vector<double> simplify_(const std::vector<double>& xy, double eps) {
        const size_t n = xy.size() / 2;
        if (n < 3) return xy;
        std::vector<char> keep(n, 0);
        keep[0] = keep[n - 1] = 1;
        std::vector<std::pair<size_t, size_t>> stack{{0, n - 1}};
        while (!stack.empty()) {
            auto [a, b] = stack.back();
            stack.pop_back();
            const double ax = xy[2 * a], ay = xy[2 * a + 1], bx = xy[2 * b], by = xy[2 * b + 1];
            const double dx = bx - ax, dy = by - ay, len = std::hypot(dx, dy);
            double best = -1; size_t bi = a;
            for (size_t i = a + 1; i < b; ++i) {
                const double px = xy[2 * i] - ax, py = xy[2 * i + 1] - ay;
                const double d = len > 0 ? std::fabs(dx * py - dy * px) / len : std::hypot(px, py);
                if (d > best) { best = d; bi = i; }
            }
            if (best > eps) {
                keep[bi] = 1;
                if (bi - a > 1) stack.push_back({a, bi});
                if (b - bi > 1) stack.push_back({bi, b});
            }
        }
        std::vector<double> out;
        for (size_t i = 0; i < n; ++i)
            if (keep[i]) { out.push_back(xy[2 * i]); out.push_back(xy[2 * i + 1]); }
        return out;
    }

    static void val_(mp::Writer& w, const Val& v) {
        switch (v.t) {
            case 0: w.int_(v.i); break;
            case 1: w.float_(v.d); break;
            case 2: w.str(v.s); break;
            default: w.boolean(v.i != 0); break;
        }
    }

    std::vector<uint8_t> encode_meta_() const {
        mp::Writer w;
        const bool has_src = !src_plugin_.empty() || !src_instance_.empty();
        const bool has_trunc = trunc_.prims || trunc_.points;
        w.map(1u + has_src + !settings_.empty() + !units_.empty() + (status_ != St::none) +
              !reason_.empty() + !roles_.empty() + has_trunc);
        if (has_src) {
            w.key("src"); w.map(2);
            w.key("plugin"); w.str(src_plugin_);
            w.key("instance"); w.str(src_instance_);
        }
        if (!settings_.empty()) {
            w.key("settings"); w.map((uint32_t)settings_.size());
            for (const auto& s : settings_) { w.key(s.key); val_(w, s); }
        }
        if (!units_.empty()) {
            w.key("units"); w.map((uint32_t)units_.size());
            for (const auto& [k, u] : units_) { w.key(k); w.str(u); }
        }
        if (status_ != St::none) { w.key("status"); w.str(st_name(status_)); }
        if (!reason_.empty()) { w.key("reason"); w.str(reason_); }
        w.key("layers"); w.array((uint32_t)layers_.size());
        for (const auto& l : layers_) {
            w.map(2u + l.debug);
            w.key("id"); w.str(l.id);
            w.key("label"); w.str(l.label);
            if (l.debug) { w.key("debug"); w.boolean(true); }
        }
        if (!roles_.empty()) {
            w.key("roles"); w.map((uint32_t)roles_.size());
            for (const auto& r : roles_) {
                w.key(r.id); w.map(1u + !r.stroke.empty());
                w.key("label"); w.str(r.label);
                if (!r.stroke.empty()) { w.key("style"); w.map(1); w.key("stroke"); w.str(r.stroke); }
            }
        }
        if (has_trunc) {
            w.key("trunc"); w.map(2);
            w.key("prims"); w.uint_(trunc_.prims);
            w.key("points"); w.uint_(trunc_.points);
        }
        return w.take();
    }

    static void prim_(mp::Writer& w, const P& p) {
        static const char* kinds[] = {"point", "points", "line", "polyline", "rect", "rrect",
                                      "circle", "arc", "text", "mask"};
        const bool has_style = !p.stroke.empty() || !p.fill.empty() || !p.dash.empty() ||
                               p.width > 0 || p.alpha >= 0;
        uint32_t geo = 0;
        switch (p.kind) {
            case K::point:    geo = 2 + !p.mkr.empty() + (p.g[2] > 0); break;
            case K::points:   geo = 1 + !p.mkr.empty() + (p.g[2] > 0); break;
            case K::line:     geo = 4 + p.flag; break;
            case K::polyline: geo = 2; break;
            case K::rect:     geo = 4; break;
            case K::rrect:    geo = 5; break;
            case K::circle:   geo = 3; break;
            case K::arc:      geo = 5; break;
            case K::text:     geo = 3 + !p.anchor.empty(); break;
            case K::mask:     geo = 3; break;
        }
        w.map(4u + (p.st != St::none) + !p.label.empty() + !p.v.empty() + has_style + geo);
        w.key("k"); w.str(kinds[(int)p.kind]);
        w.key("id"); w.str(p.id);
        w.key("role"); w.str(p.role);
        w.key("layer"); w.str(p.layer);
        if (p.st != St::none) { w.key("st"); w.str(st_name(p.st)); }
        if (!p.label.empty()) { w.key("label"); w.str(p.label); }
        if (!p.v.empty()) {
            w.key("v"); w.map((uint32_t)p.v.size());
            for (const auto& v : p.v) { w.key(v.key); val_(w, v); }
        }
        if (has_style) {
            w.key("style");
            w.map((uint32_t)(!p.stroke.empty() + !p.fill.empty() + !p.dash.empty() + (p.width > 0) + (p.alpha >= 0)));
            if (!p.stroke.empty()) { w.key("stroke"); w.str(p.stroke); }
            if (!p.fill.empty())   { w.key("fill");   w.str(p.fill); }
            if (p.width > 0)       { w.key("width");  w.float_(p.width); }
            if (!p.dash.empty())   { w.key("dash");   w.str(p.dash); }
            if (p.alpha >= 0)      { w.key("alpha");  w.float_(p.alpha); }
        }
        auto f = [&](const char* k, double d) { w.key(k); w.float_(d); };
        auto pts = [&] {
            w.key("pts"); w.array((uint32_t)p.pts.size());
            for (double d : p.pts) w.float_(d);
        };
        switch (p.kind) {
            case K::point:
                f("x", p.g[0]); f("y", p.g[1]);
                if (!p.mkr.empty()) { w.key("mk"); w.str(p.mkr); }
                if (p.g[2] > 0) f("r", p.g[2]);
                break;
            case K::points:
                pts();
                if (!p.mkr.empty()) { w.key("mk"); w.str(p.mkr); }
                if (p.g[2] > 0) f("r", p.g[2]);
                break;
            case K::line:
                f("x0", p.g[0]); f("y0", p.g[1]); f("x1", p.g[2]); f("y1", p.g[3]);
                if (p.flag) { w.key("arrow"); w.boolean(true); }
                break;
            case K::polyline:
                pts(); w.key("closed"); w.boolean(p.flag);
                break;
            case K::rect:
                f("x", p.g[0]); f("y", p.g[1]); f("w", p.g[2]); f("h", p.g[3]);
                break;
            case K::rrect:
                f("cx", p.g[0]); f("cy", p.g[1]); f("w", p.g[2]); f("h", p.g[3]); f("a", p.g[4]);
                break;
            case K::circle:
                f("cx", p.g[0]); f("cy", p.g[1]); f("r", p.g[2]);
                break;
            case K::arc:
                f("cx", p.g[0]); f("cy", p.g[1]); f("r", p.g[2]); f("a0", p.g[3]); f("a1", p.g[4]);
                break;
            case K::text:
                f("x", p.g[0]); f("y", p.g[1]); w.key("text"); w.str(p.text);
                if (!p.anchor.empty()) { w.key("anchor"); w.str(p.anchor); }
                break;
            case K::mask:
                w.key("ref"); w.str(p.ref); f("x", p.g[0]); f("y", p.g[1]);
                break;
        }
    }

    std::vector<uint8_t> encode_draw_() const {
        mp::Writer w;
        w.array((uint32_t)groups_.size());
        for (const auto& g : groups_) {
            w.map(4u + g.has_space);
            w.key("target"); w.str(g.target);
            w.key("w"); w.int_(g.w);
            w.key("h"); w.int_(g.h);
            if (g.has_space) {
                w.key("space"); w.map(3);
                w.key("id"); w.str(g.space_id);
                w.key("parent"); w.str(g.space_parent);
                w.key("to_parent"); w.array(6);
                for (double d : g.to_parent) w.float_(d);
            }
            w.key("prims"); w.array((uint32_t)g.prims.size());
            for (const auto& p : g.prims) prim_(w, p);
        }
        return w.take();
    }

    bool active_;
    Limits lim_;
    bool finished_ = false;
    size_t n_prims_ = 0, n_points_ = 0;
    Trunc trunc_;
    St status_ = St::none;
    std::string reason_;
    std::string src_plugin_, src_instance_;
    std::vector<Val> settings_;
    std::vector<std::pair<std::string, std::string>> units_;
    std::vector<Layer> layers_;
    std::vector<Role> roles_;
    std::vector<Group> groups_;
    std::vector<Entry> entries_;
};

} // namespace xi::pluginlet
