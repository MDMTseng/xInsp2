#pragma once
// xi.pose/1 named pack entries and affine ROI geometry. Integer pixel centres, +y down.
#include "xi_abi.hpp"
#include "xi_contract.hpp"
#include "xi_json.hpp"
#include "xi_mp.hpp"
#include <algorithm>
#include <cmath>
#include <limits>
#include <optional>
#include <string>
#include <string_view>
#include <vector>

namespace xi::pose {
struct Point { double x, y; };
struct Affine { double a=1, b=0, c=0, d=0, e=1, f=0; };

inline Point apply(Affine m, Point p) {
    return {m.a*p.x + m.b*p.y + m.c, m.d*p.x + m.e*p.y + m.f};
}

// compose(l,r) maps p to l(r(p)).
inline Affine compose(Affine l, Affine r) {
    auto t = apply(l,{r.c,r.f});
    return {l.a*r.a+l.b*r.d, l.a*r.b+l.b*r.e, t.x,
            l.d*r.a+l.e*r.d, l.d*r.b+l.e*r.e, t.y};
}

inline bool finite(Affine m) {
    for (double v : {m.a,m.b,m.c,m.d,m.e,m.f})
        if (!std::isfinite(v)) return false;
    return true;
}

inline std::optional<Affine> invert(Affine m) {
    double det = m.a*m.e - m.b*m.d;
    if (!std::isfinite(det) || det == 0) return {};
    Affine i{m.e/det,-m.b/det,0,-m.d/det,m.a/det,0};
    auto t = apply(i,{-m.c,-m.f});
    i.c = t.x;
    i.f = t.y;
    if (!finite(i)) return {};
    return i;
}

struct Pose {
    Affine to_cur;
    std::string target, ref;
    double score = 0;
    // Mirrored match. to_cur is the source of truth (docs/contracts/pose.md):
    // flipped = det(to_cur) < 0. write() emits `flipped:true` from it.
    bool flipped() const { return to_cur.a*to_cur.e - to_cur.b*to_cur.d < 0; }
    bool valid() const {
        return !target.empty() && target.find('\0') == target.npos && !ref.empty()
            && std::isfinite(score) && invert(to_cur).has_value();
    }
};

inline bool valid_name(std::string_view name) {
    return !name.empty() && name.find('/') == name.npos && name.find('\0') == name.npos;
}

// Fault codes of this contract (write() and bind() emit them).
inline constexpr const char* kInvalidPose    = "invalid_pose";     // malformed / not ok / bad name
inline constexpr const char* kTargetMismatch = "target_mismatch";  // pose is for another image key

namespace detail {
inline std::string match_prefix(const std::string& name, int i) {
    return "pose/" + name + "/match/" + std::to_string(i) + "/";
}

inline bool write_at(PackOut& out, const std::string& k, const Pose& p) {
    auto m = p.to_cur;
    mp::Writer w;
    w.array(6);
    for (double v : {m.a,m.b,m.c,m.d,m.e,m.f}) w.float_(v);
    out.mp((k+"to_cur").c_str(), w.bytes().data(), w.bytes().size())
       .str((k+"target").c_str(),p.target).str((k+"ref").c_str(),p.ref)
       .f64((k+"score").c_str(),p.score).boolean((k+"ok").c_str(),true);
    if (p.flipped()) out.boolean((k+"flipped").c_str(),true);
    return true;
}

inline std::optional<Pose> read_at(const PackIn& in, const std::string& k) {
    if (!in.boolean((k+"ok").c_str()).value_or(false)) return {};
    auto target = in.str((k+"target").c_str());
    auto ref = in.str((k+"ref").c_str());
    auto score = in.f64((k+"score").c_str());
    auto bytes = in.mp((k+"to_cur").c_str());
    if (!target || !ref || !score || !bytes) return {};
    mp::Reader r(bytes->first,bytes->second);
    mp::Element e;
    if (r.next(e) != mp::Status::Ok || e.kind != mp::Kind::Array || e.len != 6) return {};
    Affine m;
    for (auto v : {&m.a,&m.b,&m.c,&m.d,&m.e,&m.f}) {
        if (r.next(e) != mp::Status::Ok || e.kind != mp::Kind::Float) return {};
        *v = e.d;
    }
    Pose p{m,std::string(*target),std::string(*ref),*score};
    if (!r.at_end() || !p.valid()) return {};
    // Optional `flipped`: absent is fine (to_cur decides); present must be a
    // bool that agrees with det(to_cur).
    auto fk = k + "flipped";
    if (in.has(fk.c_str())) {
        auto f = in.boolean(fk.c_str());
        if (!f || *f != p.flipped()) return {};
    }
    return p;
}
} // namespace detail

// A Pose always represents success. Failures go through PackOut::fault.
inline bool write(PackOut& out, const std::string& name, const Pose& p) {
    if (!out.valid() || !valid_name(name) || !p.valid()) {
        out.fault(kInvalidPose,"pose");
        return false;
    }
    return detail::write_at(out, "pose/" + name + "/", p);
}

inline std::optional<Pose> read(const PackIn& in, const std::string& name) {
    if (in.is_fault() || !valid_name(name)) return {};
    return detail::read_at(in, "pose/" + name + "/");
}

// Several matches (docs/contracts/pose.md): match i lives under
// pose/<name>/match/<i>/, i = 0..n-1. The matcher also writes the best one
// under pose/<name>/ with write(). `name` is a plain name (valid_name).
inline bool write_match(PackOut& out, const std::string& name, int i, const Pose& p) {
    if (!out.valid() || !valid_name(name) || i < 0 || !p.valid()) {
        out.fault(kInvalidPose,"pose");
        return false;
    }
    return detail::write_at(out, detail::match_prefix(name, i), p);
}

inline std::optional<Pose> read_match(const PackIn& in, const std::string& name, int i) {
    if (in.is_fault() || !valid_name(name) || i < 0) return {};
    return detail::read_at(in, detail::match_prefix(name, i));
}

// Number of matches: indices 0,1,... whose `ok` entry is present, stopping at
// the first gap. 0 on a fault, an invalid name or no matches. Read each with
// read_match(), which still rejects a malformed or not-ok match.
inline int match_count(const PackIn& in, const std::string& name) {
    if (in.is_fault() || !valid_name(name)) return 0;
    int n = 0;
    while (in.has((detail::match_prefix(name, n) + "ok").c_str())) ++n;
    return n;
}

// The block every pose consumer needs: bind the `follow` pose for an input
// image `target`. Empty follow = fixed geometry: returns the identity pose
// (target = target, ref empty, score 0) and writes nothing. Otherwise reads
// pose/<follow>/ and returns it when its target equals `target`. On failure
// it faults `out` and returns empty. `*why` (optional) gets the fault code and
// `*detail` (optional) one readable line for the overlay reason, e.g.
// "pose 'part' is for 'frame', not 'cam2'":
//   missing pose      -> contract::kMissingInput, key "pose/<follow>/"
//   malformed, ok!=1  -> kInvalidPose,            key "pose/<follow>/"
//   other target      -> kTargetMismatch,         key = target
// An invalid follow name (slash, NUL) counts as kInvalidPose.
inline std::optional<Pose> bind(const PackIn& in, PackOut& out, std::string_view follow,
                                std::string_view target, const char** why = nullptr,
                                std::string* detail = nullptr) {
    if (why) *why = nullptr;
    if (detail) detail->clear();
    if (follow.empty()) return Pose{Affine{}, std::string(target), {}, 0};
    const std::string name(follow), prefix = "pose/" + name + "/";
    auto fail = [&](const char* code, const std::string& key, std::string text) -> std::optional<Pose> {
        if (why) *why = code;
        if (detail) *detail = text;
        out.fault(code, key.c_str(), text);
        return {};
    };
    auto p = read(in, name);
    if (!p) {
        if (valid_name(name) && !in.has((prefix + "ok").c_str()))
            return fail(contract::kMissingInput, prefix, "no pose '" + name + "'");
        return fail(kInvalidPose, prefix, "pose '" + name + "' is malformed or not ok");
    }
    if (p->target != target)
        return fail(kTargetMismatch, std::string(target),
                    "pose '" + name + "' is for '" + p->target + "', not '" + std::string(target) + "'");
    return p;
}

struct Bounds { double left, top, right, bottom; };

// Rectangles normalize to polygons. An ellipse is the affine image of
// the unit disk. Cache its inverse for exact pixel membership tests.
struct Roi {
    std::string target, follow;
    std::vector<Point> points;
    Affine disk, to_disk;
    Bounds bounds{};

    bool update_bounds() {
        if (points.empty()) {
            auto i = invert(disk);
            if (!i) return false;
            to_disk = *i;
            double dx = std::hypot(disk.a,disk.b), dy = std::hypot(disk.d,disk.e);
            bounds = {disk.c-dx,disk.f-dy,disk.c+dx,disk.f+dy};
        } else {
            auto v = points.back();
            bounds = {v.x,v.y,v.x,v.y};
            double area = 0;
            for (auto u : points) {
                area += v.x*u.y-v.y*u.x;
                bounds.left = std::min(bounds.left,u.x);
                bounds.top = std::min(bounds.top,u.y);
                bounds.right = std::max(bounds.right,u.x);
                bounds.bottom = std::max(bounds.bottom,u.y);
                v = u;
            }
            if (!std::isfinite(area) || area == 0) return false;
        }
        return std::isfinite(bounds.left) && std::isfinite(bounds.top)
            && std::isfinite(bounds.right) && std::isfinite(bounds.bottom);
    }

    bool fits(int w, int h) const {
        return w > 0 && h > 0 && bounds.left >= -0.5 && bounds.top >= -0.5 &&
               bounds.right <= w-0.5 && bounds.bottom <= h-0.5;
    }

    bool contains(Point p) const {
        if (points.empty()) {
            auto q = apply(to_disk,p);
            return q.x*q.x + q.y*q.y <= 1;
        }
        bool inside = false;
        auto v = points.back();
        for (auto u : points) {
            double cross = (u.x-v.x)*(p.y-v.y) - (p.x-v.x)*(u.y-v.y);
            if (cross == 0 && (p.x-v.x)*(p.x-u.x) <= 0 && (p.y-v.y)*(p.y-u.y) <= 0)
                return true;
            if ((v.y > p.y) != (u.y > p.y) && (cross > 0) == (u.y > v.y))
                inside = !inside;
            v = u;
        }
        return inside;
    }
};

inline std::optional<Roi> transform(const Roi& src, const Pose& p) {
    if (src.target != p.target || !p.valid()) return {};
    Roi r = src;
    if (r.points.empty()) r.disk = compose(p.to_cur,r.disk);
    else for (auto& v : r.points) v = apply(p.to_cur,v);
    if (!r.update_bounds()) return {};
    return r;
}

// Parse the ROI object itself (docs/contracts/pose.md). An empty follow
// in the parsed result denotes fixed geometry. Angles are radians.
inline std::optional<Roi> parse_roi(const Json& j) {
    Roi r;
    r.target = j["target"].as_string();
    r.follow = j["follow"].as_string();
    if (r.target.empty() || (!j["follow"].is_null() && !valid_name(r.follow))) return {};
    auto shape = j["shape"].as_string();
    auto num = [&](const char* key) { return j[key].as_double(std::numeric_limits<double>::quiet_NaN()); };
    if (shape == "circle") {
        double radius = num("r");
        if (!(radius > 0)) return {};
        r.disk = {radius,0,num("cx"),0,radius,num("cy")};
    } else if (shape == "poly") {
        auto pts = j["pts"];
        if (!pts.is_array() || pts.size() < 6 || pts.size()%2) return {};
        for (int i=0; i<pts.size(); i+=2) {
            if (!pts[i].is_number() || !pts[i+1].is_number()) return {};
            r.points.push_back({pts[i].as_double(),pts[i+1].as_double()});
        }
    } else if (shape == "rect" || shape == "rrect") {
        double x = num("w")/2, y = num("h")/2;
        if (!(x > 0 && y > 0)) return {};
        bool rot = shape == "rrect";
        double a = rot ? num("a") : 0;
        Affine m{std::cos(a),-std::sin(a),rot ? num("cx") : num("x")+x,
                 std::sin(a),std::cos(a),rot ? num("cy") : num("y")+y};
        r.points = {apply(m,{-x,-y}),apply(m,{x,-y}),apply(m,{x,y}),apply(m,{-x,y})};
    } else return {};
    if (!r.update_bounds()) return {};
    return r;
}
} // namespace xi::pose
