//
// {{NAME}} — "expert" template: stateful synthetic image source (Layer 2).
//
// The SAME xi::Plugin skeleton as easy/medium, with one more layer: a
// background worker thread that PUSHES frames into the pipeline. While
// running it paints a frame every `interval_ms` and emits it as a sealed
// xi.pack@1 pack; a script reads it back from the trigger:
//     auto t = xi::current_trigger();
//     if (auto f = t.pack()) { auto img = f.image_blob("frame"); ... }
//
// Shows the blessed source patterns — nothing hand-rolled:
//   - xi::SourceSwitch for the worker thread and its on/off switch: off at
//     open, `stop` replies at once and never joins the thread (it may wait
//     inside emit() for a run that waits for this plugin), and a stray fault
//     in the frame code does not bring down the backend
//   - blob_mint() for a zero-copy frame + new_pack()/emit() to hand it to
//     the host. emit() seals the pack, dispatches it, and drops our ref —
//     one call that owns the whole builder_seal / emit_pack / release
//     refcount dance, NOT the manual C-API juggling that leaks on the
//     first early return.
//   - xi::Json for config + the exchange control channel
//   - status() for the operator line
//
// Open with care: this is the most-touchy template. Read top-to-bottom.
//

#include <xi/xi_json.hpp>     // xi::Json config + command parsing
#include <xi/xi_mp.hpp>       // canonical msgpack Writer — the xi/image blob descriptor
#include <xi/xi_switch.hpp>   // xi::SourceSwitch

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstring>
#include <mutex>
#include <string>

class {{CLASS}} : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    ~{{CLASS}}() override { source_.close(); }

    std::string get_def() const override {
        std::lock_guard<std::mutex> lk(mu_);
        auto d = xi::Json::object();
        source_.write_def(d);   // auto_start, max_gap_ms, switched_off
        return d
            .set("interval_ms", interval_ms_)
            .set("width",       width_)
            .set("height",      height_)
            .set("streaming",   source_.on())
            .dump();
    }

    bool set_def(const std::string& json) override {
        auto p = xi::Json::parse(json);
        if (!p.valid()) return false;
        std::lock_guard<std::mutex> lk(mu_);
        interval_ms_ = clamp_(p["interval_ms"].as_int(interval_ms_), 1, 10000);
        width_       = clamp_(p["width"].as_int(width_),             1, 8192);
        height_      = clamp_(p["height"].as_int(height_),           1, 8192);
        // Last, with the same frame function as "start": with auto_start on this machine it
        // starts once a script is loaded.
        source_.read_def(p, host_, name() + "-source", [this](bool) { return frame_(); });
        return true;
    }

    // A source PUSHES via emit() from its worker, so it has no per-call data
    // plane: this tier neither overrides process(xi::PackIn&, xi::PackOut&)
    // nor publishes XI_PLUGIN_PACK_DOOR (the door macro is only for plugins
    // that override the pack door). A source that ALSO wants an in-band
    // control door — closed-loop actuation from a script, effective on the
    // next emitted frame — overrides the door on top and adds the macro; see
    // toolbox/mock_camera for that pattern.

    // Control channel. The UI posts { command: "start" | "stop" |
    // "set_interval"(value) | "set_size"(width,height) | "get_status" }.
    std::string exchange(const std::string& cmd) override {
        auto p = xi::Json::parse(cmd);
        auto command = p["command"].as_string();
        if (command == "start") {
            source_.start(name() + "-source", [this](bool) { return frame_(); });
            status("running");
        } else if (command == "stop") {
            source_.stop();
            status("stopped");
        }
        else if (command == "set_interval") {
            std::lock_guard<std::mutex> lk(mu_);
            interval_ms_ = clamp_(p["value"].as_int(interval_ms_), 1, 10000);
        } else if (command == "set_size") {
            std::lock_guard<std::mutex> lk(mu_);
            width_  = clamp_(p["width"].as_int(width_),   1, 8192);
            height_ = clamp_(p["height"].as_int(height_), 1, 8192);
        } else if (command != "get_status" && !command.empty()) {
            return exchange_unknown_command(command);
        }
        // Report current status — the UI uses these to render counters.
        std::lock_guard<std::mutex> lk(mu_);
        return xi::Json::object()
            .set("streaming",   source_.on())
            .set("count",       (int)emit_count_.load())
            .set("interval_ms", interval_ms_)
            .set("width",       width_)
            .set("height",      height_)
            .dump();
    }

private:
    static int clamp_(int v, int lo, int hi) { return v < lo ? lo : (v > hi ? hi : v); }

    // One frame, on the source thread. Returns the time until the next one.
    std::chrono::microseconds frame_() {
        int w, h, iv;
        { std::lock_guard<std::mutex> lk(mu_); w = width_; h = height_; iv = interval_ms_; }

        // Zero-copy (spec 30): emit the frame as a self-describing xi/image
        // BLOB. Mint a headed pool buffer, write the pixels straight into its
        // 64B-aligned payload (a real camera DMAs the grabbed frame here),
        // then adopt it — the pack co-owns the buffer (addref) and we drop
        // our mint ref. No image memcpy. (The frozen @1 out.adopt_image door
        // adapter now COPIES raw pixels into a headed blob, so an in-tree
        // producer mints the headed buffer directly, as here.)
        xi::PackOut f = new_pack();
        f.i64("seq", (int64_t)seq_);
        xi::mp::Writer dw;                    // {"t":"xi/image","w","h","c","dt"}
        dw.map(5);
        dw.key("t");  dw.str("xi/image");
        dw.key("w");  dw.int_(w);
        dw.key("h");  dw.int_(h);
        dw.key("c");  dw.int_(1);
        dw.key("dt"); dw.str("u8");
        void* pp = nullptr;
        xi_image_handle bh = f.blob_mint(dw.bytes().data(), (int32_t)dw.bytes().size(),
                                         (int64_t)w * h, &pp);
        if (bh && pp) {
            std::memset(pp, (uint8_t)(seq_ & 0xFF), (size_t)w * h);
            f.adopt_blob("frame", bh);
            host_->image_release(bh);         // pack holds its own addref now
        }
        emit(std::move(f));
        ++seq_;
        emit_count_.fetch_add(1);
        return std::chrono::milliseconds(iv);
    }

    mutable std::mutex    mu_;
    int                   interval_ms_ = 100;
    int                   width_       = 640;
    int                   height_      = 480;
    std::atomic<uint64_t> emit_count_{0};
    uint64_t              seq_ = 0;  // source thread only
    xi::SourceSwitch      source_;   // last: its thread uses the members above
};

// No XI_PLUGIN_PACK_DOOR here on purpose: a pure source pushes via emit()
// and never overrides the pack door (see the note above process()'s slot).
XI_PLUGIN_IMPL({{CLASS}})
