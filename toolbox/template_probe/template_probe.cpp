//
// template_probe — verification plugin for xi.asset@1 and the xi.template/1 contract
// (docs/contracts/template.md). Its def names one template:
//
//   {"template":{"schema":"xi.template/1","image":{"$asset":"templates/a.pgm","sha256":".."},
//                "media_type":"image/x-portable-graymap", ...}, "label":".."}
//
// prepare() loads the image into the staging slot (slow, next to the running process()),
// commit() swaps a pointer; set_def() does both at once. process() puts out what the live
// template is: i64 "sum", "w", "h", string "sha256" ("" and 0 without a template). get_def()
// gives the template object back as it came, so whatever the teacher wrote into it stays.
//
// Exchange: {"command":"teach","name":"templates/a.pgm","w":8,"h":8,"value":3} makes a flat
// image, writes it as a new version of the asset and uses it at once.
// {"command":"get_status"}.
//
// Binary PGM (P5, 8 bit) only: this is a test, not a matcher.
//
#include <xi/xi_abi.hpp>
#include <xi/xi_asset.hpp>
#include <xi/xi_json.hpp>

#include <atomic>
#include <chrono>
#include <cstdio>
#include <fstream>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

struct Template {
    std::string          def = "null";   // the "template" object as it came
    std::string          label;
    std::string          sha256;
    xi::Asset            file;           // keeps the bytes from being deleted while we use them
    int64_t              w = 0, h = 0, sum = 0;
    std::vector<uint8_t> pixels;
    double               load_ms = 0;
};

class TemplateProbe : public xi::Plugin {
public:
    using xi::Plugin::Plugin;

    bool set_def(const std::string& def) override {
        auto t = load_(def);
        if (t) live_.store(t);
        return t != nullptr;
    }
    bool prepare(const std::string& def, const std::string&) override {
        auto t = load_(def);
        if (t) staged_.store(t);
        return t != nullptr;
    }
    bool commit() override {
        // The old one is freed by the next load, not here: the lane is held.
        if (auto t = staged_.exchange(nullptr)) retired_ = live_.exchange(std::move(t));
        return true;
    }
    bool drop_staged() override { staged_.store(nullptr); return true; }
    std::string get_def() const override {
        auto t = live_.load();
        return "{\"label\":" + xi::json_escape(t->label) + ",\"template\":" + t->def + "}";
    }

    void process(xi::PackIn&, xi::PackOut& out) override {
        auto t = live_.load();
        out.i64("sum", t->sum);
        out.i64("w", t->w);
        out.i64("h", t->h);
        out.str("sha256", t->sha256);
    }

    std::string exchange(const std::string& text) override {
        assets_.bind(host());
        auto j = xi::Json::parse(text);
        const std::string command = j["command"].as_string();
        if (command == "teach") return teach_(j);
        if (command == "get_status") {
            auto t = live_.load(), s = staged_.load();
            std::lock_guard<std::mutex> g(mu_);
            return xi::Json::object().set("sum", (long long)t->sum).set("sha256", t->sha256).set("load_ms", t->load_ms)
                .set("path", t->file.path().generic_string()).set("staged", s ? s->sha256 : std::string())
                .set("staged_load_ms", s ? s->load_ms : 0.0).set("put_rc", put_rc_).set("put_rsp", xi::Json::parse(put_rsp_))
                .set("error", error_).dump();
        }
        return exchange_unknown_command(command);
    }

private:
    std::shared_ptr<const Template> fail_(const std::string& why) {
        log_error(("template_probe: " + why).c_str());
        std::lock_guard<std::mutex> g(mu_);
        error_ = why;
        return nullptr;
    }
    // A part of a def keeps the rest of the live one.
    std::shared_ptr<const Template> load_(const std::string& def) {
        assets_.bind(host());
        retired_.store(nullptr);
        const auto began = std::chrono::steady_clock::now();
        auto j = xi::Json::parse(def);
        auto old = live_.load();
        auto t = std::make_shared<Template>();
        t->label = xi::def_value(j["label"], old->label, "");
        auto tpl = j["template"];
        t->def = tpl.valid() ? tpl.dump() : old->def;
        auto obj = xi::Json::parse(t->def);
        if (!obj.is_object()) return t;   // none
        if (obj["schema"].as_string() != "xi.template/1") return fail_("template.schema is not xi.template/1");
        const auto ref = xi::AssetRef::from(obj["image"]);
        if (!ref) return fail_("template.image is not an asset reference");
        std::string err;
        t->file = assets_.open(*ref, &err);
        if (!t->file) return fail_(err);
        t->sha256 = ref->sha256;
        std::ifstream in(t->file.path(), std::ios::binary);
        std::string magic;
        int64_t max = 0;
        if (!(in >> magic >> t->w >> t->h >> max) || magic != "P5" || max != 255 || t->w <= 0 || t->h <= 0 ||
            t->w > 1 << 16 || t->h > 1 << 16)
            return fail_("'" + ref->name + "' is not an 8 bit PGM");
        in.get();
        t->pixels.resize((size_t)(t->w * t->h));
        if (!in.read(reinterpret_cast<char*>(t->pixels.data()), (std::streamsize)t->pixels.size()))
            return fail_("'" + ref->name + "' is cut off");
        for (auto p : t->pixels) t->sum += p;
        t->load_ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - began).count();
        return t;
    }
    std::string teach_(const xi::Json& j) {
        const int w = j["w"].as_int(8), h = j["h"].as_int(8);
        const std::string pgm = "P5\n" + std::to_string(w) + " " + std::to_string(h) + "\n255\n" +
                                std::string((size_t)w * (size_t)h, (char)j["value"].as_int(0));
        xi::AssetRef ref;
        std::string err;
        auto pin = assets_.put(j["name"].as_string(), "image/x-portable-graymap", pgm, &ref,
                               [this](const xi::ControlReply& r) {
                                   std::lock_guard<std::mutex> g(mu_);
                                   put_rc_ = r.rc;
                                   put_rsp_ = r.rsp;
                               }, &err);
        if (!pin) return xi::Json::object().set("error", err).dump();
        auto tpl = xi::Json::object().set("schema", "xi.template/1").set("image", ref.json())
                       .set("media_type", "image/x-portable-graymap")
                       .set("teacher", xi::Json::object().set("plugin", "template_probe").set("value", j["value"].as_int(0)));
        auto t = load_("{\"template\":" + tpl.dump() + "}");
        if (t) live_.store(t);
        return xi::Json::object().set("sha256", ref.sha256).set("ok", t != nullptr).dump();
    }

    xi::AssetClient assets_;
    std::atomic<std::shared_ptr<const Template>> live_{std::make_shared<const Template>()}, staged_{nullptr}, retired_{nullptr};
    std::mutex  mu_;
    int         put_rc_ = -99;
    std::string put_rsp_ = "{}", error_;
};

XI_PLUGIN_IMPL(TemplateProbe)
XI_PLUGIN_STAGED(TemplateProbe)
XI_PLUGIN_PACK_DOOR(TemplateProbe)
