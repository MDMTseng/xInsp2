class FrameProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut& out) override {
        if (!in.image_blob("frame")) out.fault("missing_input", "frame");
    }
};

XI_PLUGIN_IMPL(FrameProbe)
XI_PLUGIN_PACK_DOOR(FrameProbe)
