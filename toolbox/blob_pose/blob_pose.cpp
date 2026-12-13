// Teach the principal axis of the largest 4-connected bright component.
#include <xi/xi_pose.hpp>
#include <xi/xi_contract.hpp>
#include <mutex>
#include <numbers>

namespace {
struct Location {
    double x, y, angle;

    xi::pose::Affine axes() const {
        double c = std::cos(angle), s = std::sin(angle);
        return {c,-s,x,s,c,y};
    }
};

std::optional<Location> locate(const xi::ImageBlobView& im, int threshold) {
    const size_t w = im.width, n = w * im.height;
    std::vector<uint8_t> mask(n);
    for (size_t i = 0; i < n; ++i) mask[i] = im.payload[i] > threshold;

    size_t largest = 0;
    std::optional<Location> result;
    std::vector<size_t> queue;
    auto visit = [&](size_t i) {
        if (mask[i]) {
            mask[i] = 0;
            queue.push_back(i);
        }
    };
    for (size_t i = 0; i < n; ++i) {
        if (!mask[i]) continue;
        queue.clear();
        visit(i);
        double sx = 0, sy = 0, xx = 0, xy = 0, yy = 0;
        for (size_t k = 0; k < queue.size(); ++k) {
            size_t j = queue[k], col = j % w;
            double x = double(col), y = double(j / w);
            sx += x; sy += y;
            xx += x*x; xy += x*y; yy += y*y;
            if (col) visit(j-1);
            if (col+1 < w) visit(j+1);
            if (j >= w) visit(j-w);
            if (j+w < n) visit(j+w);
        }
        if (queue.size() <= largest) continue;
        largest = queue.size();
        double cx = sx / double(largest), cy = sy / double(largest);
        double a = xx - sx*cx - (yy - sy*cy), b = 2*(xy - sx*cy);
        // Isotropic components have no preferred direction.
        result = Location{cx,cy,(a == 0 && b == 0) ? 0 : 0.5*std::atan2(b,a)};
    }
    return result;
}

struct Config {
    std::string target = "frame", pose = "part", ref;
    int threshold = 128;
    std::optional<Location> reference;
};
} // namespace

class BlobPose : public xi::Plugin {
    mutable std::mutex mutex_;
    Config cfg_;
    std::optional<Location> latest_;
    uint64_t revision_ = 0;
public:
    using Plugin::Plugin;

    bool set_def(const std::string& text) override {
        auto j = xi::Json::parse(text);
        if (!j.is_object()) return false;
        Config c;
        if (!j["target"].is_null()) c.target = j["target"].as_string();
        if (!j["pose"].is_null()) c.pose = j["pose"].as_string();
        if (c.target.empty() || !xi::pose::valid_name(c.pose)) return false;
        if (!j["threshold"].is_null()) {
            double t = j["threshold"].as_double(-1);
            if (!(t >= 0 && t <= 255 && std::floor(t) == t)) return false;
            c.threshold = int(t);
        }
        auto r = j["reference"];
        if (!r.is_null()) {
            c.ref = r["ref"].as_string();
            if (c.ref.empty() || !r["x"].is_number() || !r["y"].is_number() ||
                !r["angle"].is_number()) return false;
            c.reference = Location{r["x"].as_double(),r["y"].as_double(),r["angle"].as_double()};
        }
        std::lock_guard lock(mutex_);
        cfg_ = std::move(c);
        latest_.reset();
        ++revision_;
        return true;
    }

    std::string get_def() const override {
        std::lock_guard lock(mutex_);
        auto j = xi::Json::object();
        j.set("target",cfg_.target).set("pose",cfg_.pose).set("threshold",cfg_.threshold);
        if (auto r = cfg_.reference)
            j.set("reference",xi::Json::object().set("ref",cfg_.ref).set("x",r->x)
                                               .set("y",r->y).set("angle",r->angle));
        return j.dump();
    }

    std::string exchange(const std::string& text) override {
        auto j = xi::Json::parse(text);
        auto cmd = j["command"].as_string();
        if (cmd != "teach") return exchange_unknown_command(cmd);
        std::lock_guard lock(mutex_);
        if (!latest_) return R"({"ok":false,"error":"no_blob"})";
        auto id = j["ref"].as_string(name());
        if (id.empty()) return R"({"ok":false,"error":"empty_ref"})";
        cfg_.reference = latest_;
        cfg_.ref = id;
        return R"({"ok":true})";
    }

    void process(xi::PackIn& in, xi::PackOut& out) override {
        Config c;
        uint64_t revision;
        {
            std::lock_guard lock(mutex_);
            c = cfg_;
            revision = revision_;
        }
        const char* key = c.target.c_str();
        auto im = in.image_blob(key);
        bool usable = im && im->channels == 1 && im->dt == "u8";
        auto cur = usable ? locate(*im,c.threshold) : std::nullopt;
        {
            std::lock_guard lock(mutex_);
            if (revision == revision_) latest_ = cur;
        }
        if (!usable) {
            out.fault(in.has(key) ? xi::contract::kWrongType : xi::contract::kMissingInput,
                      key,"expected monochrome u8");
            return;
        }
        if (!cur) { out.fault("no_blob",key); return; }
        if (!c.reference) { out.fault("not_taught",key); return; }

        // Moments identify an axis modulo pi. Select the nearest orientation.
        cur->angle = c.reference->angle +
            std::remainder(cur->angle - c.reference->angle,std::numbers::pi);
        auto inv = xi::pose::invert(c.reference->axes());
        if (!inv) { out.fault("invalid_reference",key); return; }
        xi::pose::write(out,c.pose,{xi::pose::compose(cur->axes(),*inv),c.target,c.ref,1.0});
    }
};

XI_PLUGIN_IMPL(BlobPose)
XI_PLUGIN_PACK_DOOR(BlobPose)
