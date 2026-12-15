// Measure pixel centres inside an optional pose-corrected ROI.
#include <controls/controls.hpp>
#include <xi/xi_contract.hpp>
#include <xi/xi_pack_report.hpp>
#include "../pluginlets/live-view/live_view.hpp"
#include "../pluginlets/overlay/overlay.hpp"
#include <memory>
#include <mutex>
#include <numbers>

namespace {
using xi::pose::Roi;
using xi::pluginlet::LiveView;
using xi::pluginlet::Overlay;

struct Settings {
    Roi roi;
    std::string json;
};

void outline(Overlay& o, const Roi& r, const char* layer) {
    std::vector<double> xy;
    if (r.points.empty()) {
        auto m = r.disk;
        if (m.a == m.e && m.b == -m.d) {
            o.circle(layer,"roi",layer,m.c,m.f,std::hypot(m.a,m.b));
            return;
        }
        // Overlay v1 has no ellipse. Only the display path is tessellated.
        for (int i = 0; i < 128; ++i) {
            double a = 2*std::numbers::pi*i/128;
            auto p = xi::pose::apply(m,{std::cos(a),std::sin(a)});
            xy.push_back(p.x);
            xy.push_back(p.y);
        }
    } else {
        for (auto p : r.points) {
            xy.push_back(p.x);
            xy.push_back(p.y);
        }
    }
    o.polyline(layer,"roi",layer,xy.data(),xy.size()/2,true);
}
} // namespace

class RoiMeasure : public xi::Plugin {
    mutable std::mutex config_mu_;
    std::shared_ptr<const Settings> settings_;
    std::mutex view_mu_;
    LiveView view_;

    void preview(const xi::PackIn& in, const xi::ImageBlobView& im, const Settings& s,
                 const Roi& used, xi::pose::Affine m) {
        std::unique_lock lock(view_mu_,std::try_to_lock);
        if (!lock) return;
        std::optional<Overlay> overlay;
        std::vector<LiveView::Extra> extras;
        view_.publish_lazy([&] {
            auto& o = overlay.emplace();
            double map[] = {m.a,m.b,m.c,m.d,m.e,m.f};
            o.src("roi_measure",name()).status(xi::pluginlet::St::ok)
             .setting("target",s.roi.target).setting("follow",s.roi.follow)
             .setting("roi",s.json).role("roi","Measurement ROI")
             .layer("results","Measured").layer("settings","Template",true)
             .target(LiveView::kImage,im.width,im.height);
            outline(o,used,"results");
            o.target(LiveView::kImage,im.width,im.height).space("template",LiveView::kImage,map);
            outline(o,s.roi,"settings");
            extras = o.live_view_extras<LiveView::Extra>();
            auto blob = in.blob(s.roi.target.c_str());
            return LiveView::Input{
                xi::Image::view(im.width,im.height,1,im.payload.data()),
                blob ? blob->handle : XI_IMAGE_NULL,{},nullptr,in.str("$origin").value_or(""),
                extras.data(),extras.size()};
        });
    }
public:
    RoiMeasure(const xi_host_api* host, const std::string& name)
        : Plugin(host,name), view_(host,"ui/"+name) {}

    bool set_def(const std::string& text) override {
        auto j = xi::Json::parse(text);
        if (!j["roi"].valid()) return true;      // nothing new about it
        if (j["roi"].is_null()) {                // taken out: process() says missing_roi
            std::lock_guard lock(config_mu_);
            settings_ = nullptr;
            return true;
        }
        auto roi = xi::pose::parse_roi(j["roi"]);
        if (!roi) return false;
        auto s = std::make_shared<Settings>(Settings{std::move(*roi),j["roi"].dump()});
        std::lock_guard lock(config_mu_);
        settings_ = std::move(s);
        return true;
    }

    std::string get_def() const override {
        std::shared_ptr<const Settings> current;
        {
            std::lock_guard lock(config_mu_);
            current = settings_;
        }
        if (!current) return "{}";
        // Shape and binding belong to the persisted ROI. Build the panel only
        // on request, keeping the compiled Settings on the measurement path.
        xi::pluginlet::Controls panel;
        panel.geom("roi", xi::Json::parse(current->json)).caption("Measurement ROI");
        return panel.get_def();
    }

    void process(xi::PackIn& in, xi::PackOut& out) override {
        std::shared_ptr<const Settings> s;
        {
            std::lock_guard lock(config_mu_);
            s = settings_;
        }
        if (!s) { out.fault("missing_roi","roi"); return; }
        const auto& roi = s->roi;
        auto key = roi.target.c_str();
        auto im = in.image_blob(key);
        if (!im || im->channels != 1 || im->dt != "u8") {
            out.fault(in.has(key) ? xi::contract::kWrongType : xi::contract::kMissingInput,
                      key,"expected monochrome u8");
            return;
        }
        xi::pose::Affine map;
        std::optional<Roi> corrected;
        if (!roi.follow.empty()) {
            auto p = xi::pose::read(in,roi.follow);
            if (!p) {
                auto prefix = "pose/"+roi.follow+"/";
                out.fault(in.has((prefix+"ok").c_str()) ? "invalid_pose" : xi::contract::kMissingInput,
                          prefix.c_str());
                return;
            }
            map = p->to_cur;
            corrected = xi::pose::transform(roi,*p);
            if (!corrected) {
                out.fault(p->target != roi.target ? "target_mismatch" : "invalid_roi",key);
                return;
            }
        }
        const auto& used = corrected ? *corrected : roi;
        if (!used.fits(im->width,im->height)) { out.fault("roi_out_of_bounds",key); return; }
        const auto b = used.bounds;
        int low = 255, high = 0;
        uint64_t sum = 0, count = 0;
        for (int y = int(std::ceil(b.top)); y <= b.bottom; ++y) {
            auto row = im->payload.data() + size_t(y)*im->width;
            for (int x = int(std::ceil(b.left)); x <= b.right; ++x) {
                if (!used.contains({double(x),double(y)})) continue;
                int v = row[x];
                low = std::min(low,v);
                high = std::max(high,v);
                sum += v;
                ++count;
            }
        }
        if (!count) { out.fault("empty_roi",key); return; }
        double mean = double(sum)/double(count);
        out.f64("mean",mean).f64("min",low).f64("max",high);
        xi::ReportOut report(out);
        auto data = report.data();
        data.add("mean",mean).add("min",double(low)).add("max",double(high));
        data.close();
        report.ok().finish();
        try { preview(in,*im,*s,used,map); }
        catch (...) {} // Preview failure must not affect the measurement.
    }
};

XI_PLUGIN_IMPL(RoiMeasure)
XI_PLUGIN_PACK_DOOR(RoiMeasure)
