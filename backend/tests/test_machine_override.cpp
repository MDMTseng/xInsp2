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
        // rename moves the file (and rewrites "instance"), refuses to clobber
        CHECK(s.rename("cam1", "cam2", "camplug", err) && !s.get("cam1") && s.get("cam2"));
        CHECK(s.put("cam3", {"camplug", R"({"a":1})", "{}"}, err));
        CHECK(!s.rename("cam2", "cam3", "camplug", err) && s.get("cam2") && s.get("cam3"));
        CHECK(s.rename("nope", "nope2", "camplug", err));   // nothing to move
        CHECK(!s.rename("nope", "cam3", "camplug", err));   // cam3's override would apply from now on
        CHECK(s.rename("cam2", "cam4", "other", err) && s.get("cam2"));   // not this instance's: stays
        CHECK(s.names().size() == 2);
        CHECK(s.remove("cam2", err) && !s.get("cam2"));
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
        CHECK(s.rename("o", "p", "plc", err) && !s.get("p") && s.get("o"));   // nothing here is of this project
        s.set_project_folder(b);
        CHECK(C(s.get("o")->patch) == C(R"({"dev.auto":false})"));
        CHECK(s.rename("o", "p", "plc", err) && !s.get("o"));   // nobody else's: the file moves whole
        o = s.get("p");
        CHECK(o && C(o->patch) == C(R"({"dev.auto":false})"));
        o->patch = "{}";
        CHECK(s.put("p", *o, err) && !s.get("p"));   // nothing left for anybody
        // Written by hand or by an older backend, without a project: ignored, and kept as it is.
        { std::ofstream f(root / "scoped" / "h.json"); f << R"({"plugin":"plc","patch":{"dev.auto":true,"ms":1},"base":{}})"; }
        o = s.get("h");
        CHECK(o && C(o->patch) == C(R"({"ms":1})") && o->ignored.size() == 1);
        o->patch = R"({"ms":2})";
        CHECK(s.put("h", *o, err) && s.get("h")->ignored.size() == 1);
    }
    {   // A rename takes this project's machine_only entry along and no other's.
        ov::Store s;
        s.set_dir(root / "renamed");
        s.set_machine_only("plc", {"auto"});
        const auto a = (root / "A").string(), b = (root / "B").string();
        std::string err;
        const auto patch = [&](const std::string& project, const char* name) {
            s.set_project_folder(project);
            auto o = s.get(name);
            return o ? C(o->patch) : std::string("none");
        };
        const auto set = [&](const std::string& project, const char* name, const char* p) {
            s.set_project_folder(project);
            auto o = s.get(name).value_or(ov::Override{"plc"});
            o.patch = p;
            return s.put(name, o, err);
        };
        CHECK(set(b, "o", R"({"auto":true,"ms":5})"));
        s.set_project_folder(a);   // only B decided anything, both calibrate
        CHECK(s.rename("o", "p", "plc", err));
        CHECK(patch(b, "o") == C(R"({"auto":true,"ms":5})") && patch(b, "p") == C(R"({"ms":5})") && patch(a, "p") == C(R"({"ms":5})"));
        s.set_project_folder(a);
        CHECK(s.rename("p", "o", "plc", err) && !s.get("p"));   // and back: the copy is gone
        CHECK(set(a, "o", R"({"auto":false,"ms":5})"));
        CHECK(s.rename("o", "p", "plc", err));
        CHECK(patch(a, "p") == C(R"({"auto":false,"ms":5})") && patch(a, "o") == C(R"({"ms":5})"));
        CHECK(patch(b, "o") == C(R"({"auto":true,"ms":5})") && patch(b, "p") == C(R"({"ms":5})"));
        // In the way: other shared keys, or an entry of this project. Nothing changes then.
        CHECK(set(a, "p", R"({"auto":false,"ms":6})") && !s.rename("p", "o", "plc", err) && !err.empty());
        CHECK(patch(a, "p") == C(R"({"auto":false,"ms":6})") && patch(b, "o") == C(R"({"auto":true,"ms":5})"));
        CHECK(set(a, "q", R"({"auto":true,"ms":6})") && !s.rename("p", "q", "plc", err));
        CHECK(!s.rename("nothing", "q", "plc", err));
        CHECK(patch(a, "q") == C(R"({"auto":true,"ms":6})"));
    }
    std::error_code ec;
    fs::remove_all(root, ec);
    std::printf("test_machine_override: all checks passed\n");
    return 0;
}
