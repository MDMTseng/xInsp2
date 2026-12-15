// test_machine_override.cpp — P4a machine base override (xi_machine_override.hpp):
// RFC 7386 merge-patch semantics (null deletes, nested objects merge, arrays and
// scalars replace, non-object patch replaces), the machine-layer diff, the
// project-layer unmerge (what instance.json gets), collision detection, key
// removal, and the on-disk store (atomic write + read-back, rename, orphans).
#include <xi/xi_machine_override.hpp>
#include "../src/service_config.hpp"   // canonical() for order-independent compares
#include <cstdio>
#include <random>

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

namespace ov = xi::override_;
static std::string C(const std::string& j) { auto c = xi::config::canonical(j); return c ? *c : "<bad:" + j + ">"; }
static std::string C(const std::optional<std::string>& j) { return j ? C(*j) : "<nullopt>"; }
static std::string C(const char* j) { return C(std::string(j)); }

int main() {
    // ---- RFC 7386 (incl. the RFC's appendix A examples) ----
    CHECK(C(ov::merge_patch(R"({"a":"b"})", R"({"a":"c"})")) == C(R"({"a":"c"})"));
    CHECK(C(ov::merge_patch(R"({"a":"b"})", R"({"b":"c"})")) == C(R"({"a":"b","b":"c"})"));
    CHECK(C(ov::merge_patch(R"({"a":"b"})", R"({"a":null})")) == C(R"({})"));            // null deletes
    CHECK(C(ov::merge_patch(R"({"a":"b","b":"c"})", R"({"a":null})")) == C(R"({"b":"c"})"));
    CHECK(C(ov::merge_patch(R"({"a":["b"]})", R"({"a":"c"})")) == C(R"({"a":"c"})"));
    CHECK(C(ov::merge_patch(R"({"a":"c"})", R"({"a":["b"]})")) == C(R"({"a":["b"]})"));
    CHECK(C(ov::merge_patch(R"({"a":{"b":"c"}})", R"({"a":{"b":"d","c":null}})")) == C(R"({"a":{"b":"d"}})"));
    CHECK(C(ov::merge_patch(R"({"a":[{"b":"c"}]})", R"({"a":[1]})")) == C(R"({"a":[1]})"));  // arrays replaced
    CHECK(C(ov::merge_patch(R"(["a","b"])", R"(["c","d"])")) == C(R"(["c","d"])"));
    CHECK(C(ov::merge_patch(R"({"a":"b"})", R"(["c"])")) == C(R"(["c"])"));
    CHECK(C(ov::merge_patch(R"({"e":null})", R"({"a":1})")) == C(R"({"e":null,"a":1})"));
    CHECK(C(ov::merge_patch(R"([1,2])", R"({"a":"b","c":null})")) == C(R"({"a":"b"})"));
    CHECK(C(ov::merge_patch(R"({})", R"({"a":{"bb":{"ccc":null}}})")) == C(R"({"a":{"bb":{}}})"));
    // nested objects merge, siblings kept
    CHECK(C(ov::merge_patch(R"({"cam":{"exp":10,"gain":2},"thr":5})", R"({"cam":{"exp":20}})")) ==
          C(R"({"cam":{"exp":20,"gain":2},"thr":5})"));
    CHECK(!ov::merge_patch("{bad", "{}"));

    // ---- machine-layer diff: only keys present in the request; equal -> dropped ----
    const std::string P = R"({"thr":5,"cam":{"exp":10,"gain":2},"roi":[0,0,10,10],"name":"x"})";
    auto d = ov::diff_patch(P, R"({"thr":7,"cam":{"exp":10,"gain":3},"name":"x"})", "{}");
    CHECK(C(d) == C(R"({"thr":7,"cam":{"gain":3}})"));
    CHECK(C(ov::merge_patch(P, *d)) == C(R"({"thr":7,"cam":{"exp":10,"gain":3},"roi":[0,0,10,10],"name":"x"})"));
    // update keeps other overridden keys; setting back to the project value drops it
    auto d2 = ov::diff_patch(P, R"({"thr":5,"roi":[1,1,9,9]})", *d);
    CHECK(C(d2) == C(R"({"cam":{"gain":3},"roi":[1,1,9,9]})"));
    // explicit null deletes the key from the effective def
    auto d3 = ov::diff_patch(P, R"({"name":null})", "{}");
    CHECK(C(d3) == C(R"({"name":null})"));
    CHECK(C(ov::merge_patch(P, *d3)).find("name") == std::string::npos);
    CHECK(!ov::diff_patch(P, "[1]", "{}"));   // request must be an object

    // ---- unmerge: instance.json gets the project layer, never machine values ----
    // The plugin reports the effective def with an extra (non-overridden) change on "roi".
    const std::string eff = R"({"thr":7,"cam":{"exp":10,"gain":3},"roi":[2,2,8,8],"name":"x","extra":1})";
    CHECK(C(ov::unmerge(eff, R"({"thr":7,"cam":{"gain":3},"extra":1})", P)) ==
          C(R"({"thr":5,"cam":{"exp":10,"gain":2},"roi":[2,2,8,8],"name":"x"})"));
    // a key the machine deleted comes back from the project layer
    CHECK(C(ov::unmerge(R"({"thr":5})", R"({"name":null})", R"({"thr":5,"name":"x"})")) == C(R"({"thr":5,"name":"x"})"));

    // ---- split_layers: an effective def back into project + machine (rollback) ----
    {
        struct { const char *want, *patch, *project, *new_project, *new_patch; } cases[] = {
            // overridden keys -> patch (project value kept), the rest -> project
            {R"({"thr":1,"cam":{"exp":8,"gain":9},"roi":[1]})", R"({"thr":7,"cam":{"gain":3}})",
             R"({"thr":5,"cam":{"exp":10,"gain":2},"roi":[0]})",
             R"({"thr":5,"cam":{"exp":8,"gain":2},"roi":[1]})", R"({"thr":1,"cam":{"gain":9}})"},
            // same value as the project: still this machine's own
            {R"({"thr":5})", R"({"thr":7})", R"({"thr":5})", R"({"thr":5})", R"({"thr":5})"},
            // absent in the generation: null over a project value, nothing otherwise
            {R"({"a":1})", R"({"thr":7,"x":1})", R"({"a":2,"thr":5})", R"({"a":1,"thr":5})", R"({"thr":null})"},
            // a key the machine had deleted comes back
            {R"({"name":"y"})", R"({"name":null})", R"({"name":"x"})", R"({"name":"x"})", R"({"name":"y"})"},
            // shapes that differ between the layers
            {R"({"o":{"a":1,"b":2}})", R"({"o":{"a":3}})", R"({})", R"({})", R"({"o":{"a":1,"b":2}})"},
            {R"({"o":{"a":1}})", R"({"o":4})", R"({"o":{"a":1,"b":2}})", R"({"o":{"a":1,"b":2}})", R"({"o":{"b":null}})"},
            {R"({"o":7})", R"({"o":{"a":3}})", R"({"o":{"a":1}})", R"({"o":{"a":1}})", R"({"o":7})"},
            // a null value cannot live in a merge patch: that key moves to the project
            {R"({"n":null,"t":1})", R"({"n":3,"t":2})", R"({"n":5,"t":0})", R"({"n":null,"t":0})", R"({"t":1})"},
        };
        for (auto& c : cases) {
            auto l = ov::split_layers(c.want, c.patch, c.project);
            CHECK(l && C(l->project) == C(c.new_project) && C(l->patch) == C(c.new_patch));
            CHECK(C(ov::merge_patch(l->project, l->patch)) == C(c.want));
            // the next save writes exactly that project layer
            CHECK(C(ov::unmerge(c.want, l->patch, l->project)) == C(c.new_project));
        }
        CHECK(!ov::split_layers("[1]", "{}", "{}") && !ov::split_layers("{bad", "{}", "{}"));
    }

    // ---- collisions: a program update changed an overridden key ----
    auto col = ov::collisions(R"({"thr":5,"cam":{"exp":10,"gain":2},"x":1})",
                              R"({"thr":6,"cam":{"exp":11,"gain":2},"x":2})",
                              R"({"thr":7,"cam":{"gain":3}})");
    CHECK(col.size() == 1 && col[0] == "thr");
    col = ov::collisions(R"({"cam":{"gain":2}})", R"({"cam":{"gain":4}})", R"({"cam":{"gain":3}})");
    CHECK(col.size() == 1 && col[0] == "cam.gain");
    CHECK(ov::collisions(P, P, R"({"thr":1})").empty());

    // ---- remove_keys (top-level + dotted, prunes emptied objects) ----
    CHECK(C(ov::remove_keys(R"({"thr":7,"cam":{"gain":3}})", {"cam.gain"})) == C(R"({"thr":7})"));
    CHECK(C(ov::remove_keys(R"({"thr":7,"cam":{"gain":3,"exp":1}})", {"thr", "cam.exp"})) == C(R"({"cam":{"gain":3}})"));

    // ---- machine_only keys are names: a dot in one is no path ----
    {
        const std::vector<std::string> mo = {"dev.auto", "arm"};
        const std::string def = R"({"dev.auto":true,"dev":{"auto":1},"arm":2,"x":3})";
        CHECK(C(ov::pick_keys(def, mo)) == C(R"({"dev.auto":true,"arm":2})"));
        CHECK(C(ov::without_keys(def, mo)) == C(R"({"dev":{"auto":1},"x":3})"));
        CHECK(C(ov::with_keys_of(def, R"({"dev.auto":false,"dev":{"auto":9}})", mo)) == C(R"({"dev.auto":false,"dev":{"auto":1},"x":3})"));
        CHECK(C(ov::with_keys_of(def, "{}", mo)) == C(R"({"dev":{"auto":1},"x":3})"));
    }

    // ---- the store ----
    namespace fs = std::filesystem;
    auto root = fs::current_path() / ("override-test-" + std::to_string(std::random_device{}()));
    {
        ov::Store s;
        CHECK(!s.enabled());
        std::string err;
        CHECK(!s.put("a", {"p", "{}", "{}"}, err));   // no dir: refused
        s.set_dir(root / "overrides");
        CHECK(s.enabled() && s.names().empty());
        CHECK(s.put("cam1", {"camplug", R"({"exp":20})", R"({"exp":10})"}, err));
        auto o = s.get("cam1");
        CHECK(o && o->plugin == "camplug" && C(o->patch) == C(R"({"exp":20})") && C(o->base) == C(R"({"exp":10})"));
        CHECK(!s.put("../evil", {"p", "{}", "{}"}, err));   // path traversal refused
        CHECK(!s.put("x", {"p", "[1]", "{}"}, err));         // patch must be an object
        // project_layer: no project memory -> base; mismatched plugin -> unchanged
        CHECK(C(s.project_layer("cam1", "camplug", R"({"exp":20,"g":1})")) == C(R"({"exp":10,"g":1})"));
        CHECK(C(s.project_layer("cam1", "other", R"({"exp":20})")) == C(R"({"exp":20})"));
        s.set_project("cam1", R"({"exp":12})");
        CHECK(C(s.project_layer("cam1", "camplug", R"({"exp":20})")) == C(R"({"exp":12})"));
        // An instance that was renamed keeps its file: the name is only looked up.
        CHECK(s.put("cam3", {"camplug", R"({"a":1})", "{}"}, err));
        s.set_keys({{"cam3", "cam1"}});
        CHECK(C(s.get("cam3")->patch) == C(R"({"exp":20})") && s.project("cam3") == s.project("cam1"));
        CHECK(s.remove("cam3", err) && !s.get("cam1"));
        s.set_keys({});
        CHECK(C(s.get("cam3")->patch) == C(R"({"a":1})") && s.names().size() == 1);
        // What cannot be read back was not written, and what was there is back.
        fs::create_directories(root / "overrides" / "cam3.json.tmp");
        CHECK(!s.put("cam3", {"camplug", R"({"a":2})", "{}"}, err) && C(s.get("cam3")->patch) == C(R"({"a":1})"));
        fs::remove(root / "overrides" / "cam3.json.tmp");
        // a corrupt file is reported, not applied
        { std::ofstream f(root / "overrides" / "bad.json"); f << "{not json"; }
        CHECK(!s.get("bad", &err) && !err.empty());
    }
    {   // machine_only keys apply only in the project they were set in; the others everywhere
        ov::Store s;
        s.set_dir(root / "scoped");
        s.set_machine_only("plc", {"dev.auto"});
        const auto a = (root / "A").string(), b = (root / "B").string();
        std::string err;
        s.set_project_folder(a);
        CHECK(s.put("o", {"plc", R"({"dev.auto":true,"ms":5})", "{}"}, err));
        CHECK(C(s.get("o")->patch) == C(R"({"dev.auto":true,"ms":5})") && s.get("o")->ignored.empty());
        s.set_project_folder(b);
        auto o = s.get("o");
        CHECK(C(o->patch) == C(R"({"ms":5})") && o->ignored == std::vector<std::string>{"dev.auto"});
        o->patch = R"({"dev.auto":false,"ms":6})";   // confirmed here, with another value
        CHECK(s.put("o", *o, err) && s.get("o")->ignored.empty());
        CHECK(C(s.get("o")->patch) == C(R"({"dev.auto":false,"ms":6})"));
        s.set_project_folder(a + "/");               // the same folder
        CHECK(C(s.get("o")->patch) == C(R"({"dev.auto":true,"ms":6})"));
        o = s.get("o");
        o->patch = "{}";                             // cleared here: the other project keeps its own
        CHECK(s.put("o", *o, err) && s.get("o") && C(s.get("o")->patch) == "{}");
        s.set_project_folder(b);
        o = s.get("o");
        CHECK(C(o->patch) == C(R"({"dev.auto":false})"));
        o->patch = "{}";
        CHECK(s.put("o", *o, err) && !s.get("o"));   // nothing left for anybody
        // Written by hand or by an older backend, without a project: ignored, and kept as it is.
        { std::ofstream f(root / "scoped" / "h.json"); f << R"({"plugin":"plc","patch":{"dev.auto":true,"ms":1},"base":{}})"; }
        o = s.get("h");
        CHECK(o && C(o->patch) == C(R"({"ms":1})") && o->ignored.size() == 1);
        o->patch = R"({"ms":2})";
        CHECK(s.put("h", *o, err) && s.get("h")->ignored.size() == 1);
    }
    {   // A key the plugin no longer declares machine_only stays with the project it was set in.
        ov::Store s;
        s.set_dir(root / "undeclared");
        s.set_machine_only("plc", {"auto"});
        std::string err;
        s.set_project_folder((root / "A").string());
        CHECK(s.put("o", {"plc", R"({"auto":true,"ms":5})", "{}"}, err));
        s.set_machine_only("plc", {});
        auto o = s.get("o");
        CHECK(C(o->patch) == C(R"({"auto":true,"ms":5})") && s.put("o", *o, err));
        s.set_project_folder((root / "B").string());
        CHECK(C(s.get("o")->patch) == C(R"({"ms":5})"));
    }
    {   // The state of a switch is no configuration: no file holds it, and none that does counts.
        ov::Store s;
        s.set_dir(root / "switch");
        s.set_machine_only("plc", {"auto", "switched_off"}, {"switched_off"});
        s.set_project_folder((root / "A").string());
        std::string err;
        CHECK(s.put("o", {"plc", R"({"auto":true,"switched_off":"1"})", "{}"}, err) && C(s.get("o")->patch) == C(R"({"auto":true})"));
        { std::ofstream f(root / "switch" / "h.json"); f << R"({"plugin":"plc","patch":{"switched_off":"1","ms":1},"base":{}})"; }
        CHECK(C(s.get("h")->patch) == C(R"({"ms":1})") && s.get("h")->ignored.empty());
        const std::vector<std::string> two = {"switched_off", "held"};
        CHECK(ov::is_marked(ov::all_marked(two), {"held"}) && !ov::is_marked("{}", two) && ov::all_marked({}) == "{}");
        CHECK(ov::sticky_value(R"({"held":""})", "held") == "" && !ov::sticky_value("{}", "held"));
    }
    {   // A key that is taken out goes to the plugin as its default, or as null when it has none.
        const std::vector<std::string> none, sw = {"switched_off"};
        CHECK(C(ov::complete(R"({"n":1})", R"({"n":2,"t":"x","u":3})", R"({"n":0,"t":""})", none)) == C(R"({"n":1,"t":"","u":null})"));
        CHECK(C(ov::complete(R"({"n":1})", R"({"n":1,"switched_off":"1"})", "{}", sw)) == C(R"({"n":1})"));
        CHECK(C(ov::complete(R"({"o":{"a":1}})", R"({"o":{"a":1,"b":2}})", "{}", none)) == C(R"({"o":{"a":1}})"));
    }
    {   // What was switched off, for the next start: by project and instance; a file that cannot be read is a mark.
        std::string err;
        const auto store = [&](auto&& fn) { ov::Store s; s.set_dir(root / "kept"); return fn(s); };
        CHECK(store([&](ov::Store& s) { return !s.marks("P", "o") && s.put_marks("P", "o", {"plc", {"switched_off"}, true}, err); }));
        CHECK(store([&](ov::Store& s) {
            const auto m = s.marks("P", "o");
            return m && m->known && m->plugin == "plc" && m->keys == std::vector<std::string>{"switched_off"} && !s.marks("Q", "o") && !s.marks("P", "p");
        }));
        fs::path file;
        for (auto& f : fs::recursive_directory_iterator(root))
            if (f.path().parent_path().filename() == "switched_off") file = f.path();
        CHECK(!file.empty());
        { std::ofstream f(file, std::ios::trunc); f << "{\"sch"; }
        CHECK(store([&](ov::Store& s) { const auto m = s.marks("P", "o"); return m && !m->known; }));
        CHECK(store([&](ov::Store& s) { return s.put_marks("P", "o", {"plc", {}, true}, err) && !s.marks("P", "o"); }) && !fs::exists(file));
    }
    {   // Whose override is whose.
        std::vector<std::string> lost;
        using M = std::map<std::string, std::string>;
        CHECK((ov::assign_keys({{"a", ""}, {"b", "c"}}, "P", lost) == M{{"a", "a"}, {"b", "c"}}) && lost.empty());
        // "a" was renamed to "b", then there is a new "a"; and "B2" is a copy of "b" made by hand.
        const auto k = ov::assign_keys({{"a", ""}, {"b", "a"}, {"b2", "A"}}, "P", lost);
        CHECK(k.at("b") == "a" && lost.size() == 2 && k.at("a").rfind("a~", 0) == 0 && k.at("b2").rfind("b2~", 0) == 0);
        CHECK(ov::new_key("a", "P", {}) == "a" && ov::new_key("a", "P", {{"a", "b"}}) == k.at("a"));
        CHECK(ov::new_key("A", "Q", {{"a", "b"}}) != ov::new_key("A", "P", {{"a", "b"}}));   // not shared between projects
        CHECK(ov::new_key("a", "P", {{"a", "b"}, {k.at("a"), "x"}}) == k.at("a") + ".2");
    }
    std::error_code ec;
    fs::remove_all(root, ec);
    std::printf("test_machine_override: all checks passed\n");
    return 0;
}
