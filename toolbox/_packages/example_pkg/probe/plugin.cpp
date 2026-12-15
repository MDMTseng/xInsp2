#include <xi/xi_json.hpp>
#include <atomic>

class FrameProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut& out) override {
        auto frame = in.image_blob("frame");
        if (!frame) out.fault("missing_input", "frame");
        else if (frame->width < min_width_ || frame->height < min_height_) out.fault("frame_too_small", "frame");
    }
    // The settings that the package's own plet (plets/min_size) shows.
    std::string get_def() const override {
        return xi::Json::object().set("min_width", min_width_.load()).set("min_height", min_height_.load()).dump();
    }
    bool set_def(const std::string& json) override {
        auto d = xi::Json::parse(json);
        const int w = d["min_width"].as_int(min_width_), h = d["min_height"].as_int(min_height_);
        if (w < 0 || h < 0) return false;
        min_width_ = w;
        min_height_ = h;
        return true;
    }

private:
    std::atomic<int> min_width_{0}, min_height_{0};
};

XI_PLUGIN_IMPL(FrameProbe)
XI_PLUGIN_PACK_DOOR(FrameProbe)
