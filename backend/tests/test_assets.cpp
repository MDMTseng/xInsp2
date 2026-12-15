// test_assets.cpp — project assets below the service: names, `$asset` references, the
// content-addressed store (streaming import, damage, healing from the project folder, a
// crash at every step, pins against a concurrent sweep), the xi.asset@1 plane's tokens and
// handles, references in the machine override layers, and the retention of blobs by the
// config history (what a kept def names, the newest of a name, pins, the size cap).
#include "../src/service_config.hpp"
#include <xi/xi_asset.hpp>
#include <xi/xi_b64.hpp>

#include <cstdio>
#include <random>
#include <set>
#include <thread>

#ifdef _WIN32
#define NOMINMAX
#include <windows.h>
#endif

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

namespace fs = std::filesystem;
namespace as = xi::assets;
using xi::config::History;

static void write(const fs::path& p, const std::string& s) {
    fs::create_directories(p.parent_path());
    std::ofstream(p, std::ios::binary | std::ios::trunc) << s;
}
static std::string read(const fs::path& p) { return xi::config::detail::read_file(p).value_or("<none>"); }
static std::string sha(const std::string& s) { return xi::sha256::sha256_bytes(s.data(), s.size()); }
static std::string ref(const std::string& name, const std::string& bytes) {
    return "{\"$asset\":\"" + name + "\",\"sha256\":\"" + sha(bytes) + "\"}";
}
static as::Pin put(as::Store& s, const std::string& bytes) {
    as::Store::Writer w(s);
    w.add(bytes.data(), bytes.size());
    return w.finish();
}
static bool has(as::Store& s, const std::string& bytes) { return s.list().count(sha(bytes)) != 0; }
static void force_damage(const fs::path& p, const std::string& with) {
    as::detail::set_read_only(p, false);
    write(p, with);
}

static int names_and_refs() {
    std::string why;
    for (auto* n : {"a", "models/det.onnx", "a b/c-d_e.1", "\xe6\xa8\xa1\xe5\x9e\x8b/\xe6\xaa\xa2.png", "com10.txt", "console"}) CHECK(as::valid_name(n, why));
    for (auto* n : {"", "/a", "a/", "a//b", ".", "..", "../a", "a/../b", "a/..", "a\\b", "c:a", "a?", "a*b", "a|b", "a<b", "a\"b", "a\nb",
                    ".pinned/x", "a/.hidden", "a.", "a ", " a", "a./b", "CON", "con.txt", "x/nul", "Com1.png", "LPT9", "aux .txt",
                    "COM\xc2\xb9", "\xff", "\xe6\xa8", "\xc0\xaf"}) CHECK(!as::valid_name(n, why));
    CHECK(!as::valid_name(std::string("a\0b", 3), why));
    CHECK(!as::valid_name(std::string(201, 'a'), why));

    std::vector<as::Ref> r;
    const std::string deep = "{\"x\":[1,{\"y\":{\"t\":" + ref("a", "1") + "}}],\"z\":" + ref("b", "2") + ",\"again\":" + ref("a", "1") + "}";
    CHECK(as::refs_of(deep, r, why) && r.size() == 2 && r[0].name == "a" && r[0].sha256 == sha("1") && r[1].name == "b");
    r.clear();
    CHECK(as::refs_of("{\"\\u0024asset\":\"a\",\"sha256\":\"" + sha("1") + "\"}", r, why) && r.size() == 1);   // an escaped key
    r.clear();
    CHECK(as::refs_of("{\"n\":1}", r, why) && as::refs_of("not json $asset", r, why) && r.empty());
    CHECK(!as::refs_of("{\"t\":{\"$asset\":\"a\"}}", r, why) && why.find("sha256") != std::string::npos);
    CHECK(!as::refs_of("{\"t\":{\"$asset\":\"../a\",\"sha256\":\"" + sha("1") + "\"}}", r, why));
    CHECK(!as::refs_of("{\"t\":{\"$asset\":5,\"sha256\":\"" + sha("1") + "\"}}", r, why));

    std::string out;
    for (size_t n = 0; n < 70; ++n) {
        std::string s;
        for (size_t i = 0; i < n; ++i) s += (char)(i * 37 + n);
        CHECK(xi::b64_decode(xi::b64_encode(s.data(), s.size()), out) && out == s);
    }
    for (auto* bad : {"a", "ab", "abc", "a===", "ab=c", "abcd====", "ab c", "====", "QQ==QQ=="}) CHECK(!xi::b64_decode(bad, out));
    return 0;
}

static int store(const fs::path& root) {
    as::Store s;
    std::string err;
    fs::path path;
    CHECK(!s.acquire({"a", sha("1")}, err) && err.find("no asset store") != std::string::npos);
    s.open(root / "store");
    s.set_project(root / "proj");
    s.set_machine(root / "mach");

    // Longer than one piece, streamed in and out.
    std::string big(3 * as::Store::kPiece + 17, 'x');
    for (size_t i = 0; i < big.size(); i += 101) big[i] = (char)i;
    write(root / "big.bin", big);
    {
        auto p = s.import(root / "big.bin");
        CHECK(p.sha256() == sha(big) && has(s, big));
        s.copy_to(p.sha256(), root / "proj" / "models" / "big.bin");
        CHECK(read(root / "proj" / "models" / "big.bin") == big);
        CHECK(s.file_sha(root / "proj" / "models" / "big.bin") == sha(big));
        write(root / "proj" / "models" / "big.bin", "other");   // the human file is an ordinary one
        CHECK(s.file_sha(root / "proj" / "models" / "big.bin") == sha("other"));
    }
    CHECK(put(s, "").sha256() == sha("") && read(s.dir() / sha("")).empty());

    // The content is checked against what was announced.
    write(root / "f", "abc");
    try { s.import(root / "f", sha("abd")); CHECK(false); } catch (const std::runtime_error&) {}
    CHECK(!has(s, "abc"));

    // Missing, and the folders it may come back from. Only the same bytes count.
    CHECK(!s.acquire({"t", sha("T1")}, err) && err.find("'t'") != std::string::npos);
    write(root / "proj" / "t", "T2");
    CHECK(!s.acquire({"t", sha("T1")}, err) && err.find("other content") != std::string::npos);
    write(root / "proj" / ".pinned" / sha("T1"), "T1");
    CHECK(s.acquire({"t", sha("T1")}, err, &path) && read(path) == "T1");
    CHECK(s.acquire({"t", sha("T2")}, err) && has(s, "T2"));
    write(root / "mach" / "m", "M");
    CHECK(s.acquire({"m", sha("M")}, err));

    // A damaged blob is never handed out, also when it was fine before; it heals from the project.
    { auto p = put(s, "good"); CHECK(s.find(sha("good"), err)); }
    force_damage(s.dir() / sha("good"), "evil!");
    CHECK(!s.find(sha("good"), err) && err.find("damaged") != std::string::npos);
    CHECK(!s.acquire({"g", sha("good")}, err));
    write(root / "proj" / "g", "good");
    CHECK(s.acquire({"g", sha("good")}, err, &path) && read(path) == "good");
    force_damage(s.dir() / sha("good"), "evil?");
    CHECK(put(s, "good") && s.find(sha("good"), err) && read(s.dir() / sha("good")) == "good");   // a put repairs it, too

    // Nor one that was replaced by a tool that puts the old time back: whoever acquires it gets
    // bytes that were checked for him. The same for a file of the project.
    const auto same_time = [](const fs::path& p, const std::string& with) {
        const auto t = fs::last_write_time(p);
        force_damage(p, with);
        fs::last_write_time(p, t);
    };
    const auto blob = s.dir() / sha("kept");
    put(s, "kept");
    CHECK(s.acquire({"k", sha("kept")}, err));
    same_time(blob, "evil");
    CHECK(!s.acquire({"k", sha("kept")}, err) && err.find("damaged") != std::string::npos);
    write(root / "proj" / "file", "one!");
    CHECK(s.file_sha(root / "proj" / "file") == sha("one!"));
    same_time(root / "proj" / "file", "two!");
    CHECK(s.file_sha(root / "proj" / "file") == sha("two!"));

#ifdef _WIN32   // TODO(linux): no such lock there
    // While it is in use nobody can change a blob at all.
    {
        auto p = put(s, "used");
        as::detail::set_read_only(s.dir() / sha("used"), false);
        CHECK(CreateFileW((s.dir() / sha("used")).c_str(), GENERIC_WRITE, 7, nullptr, OPEN_EXISTING, 0, nullptr) == INVALID_HANDLE_VALUE);
        CHECK(!DeleteFileW((s.dir() / sha("used")).c_str()) && read(s.dir() / sha("used")) == "used");
    }
    CHECK(DeleteFileW((s.dir() / sha("used")).c_str()));
    // In use is not gone: waited for, and else said.
    write(root / "proj" / "busy", "BUSY");
    const auto lock = [&] { return CreateFileW((root / "proj" / "busy").c_str(), GENERIC_READ, 0, nullptr, OPEN_EXISTING, 0, nullptr); };
    HANDLE held = lock();
    bool busy = false;
    CHECK(s.file_sha(root / "proj" / "busy", &busy).empty() && busy);
    CHECK(!s.acquire({"busy", sha("BUSY")}, err) && err.find("cannot be read") != std::string::npos);
    std::thread later([&] { std::this_thread::sleep_for(std::chrono::milliseconds(150)); CloseHandle(held); });
    CHECK(s.acquire({"busy", sha("BUSY")}, err));
    later.join();
    busy = false;
    CHECK(s.file_sha(root / "proj" / "gone", &busy).empty() && !busy);
#endif

    // hold: all or nothing.
    as::Hold h;
    CHECK(s.hold("{\"a\":" + ref("t", "T1") + ",\"b\":" + ref("t", "T2") + "}", h, err) && h.size() == 2);
    CHECK(!s.hold("{\"a\":" + ref("t", "T1") + ",\"b\":" + ref("t", "T9") + "}", h, err) && h.size() == 2);

    // Crash points of a put: the blob is there whole or not at all, and the next open cleans up.
    for (auto* at : {"part", "stored", "copied"}) {
        const fs::path dir = root / (std::string("crash-") + at);
        std::set<std::string> seen;
        {
            as::Store c;
            c.open(dir / "store");
            { auto p = put(c, "old"); c.copy_to(p.sha256(), dir / "proj" / "t"); }
            c.on_step = [&](const char* step) { seen.insert(step); if (std::string(step) == at) throw std::runtime_error("crash"); };
            try { auto p = put(c, "new"); c.copy_to(p.sha256(), dir / "proj" / "t"); } catch (const std::runtime_error&) {}
            CHECK(seen.count(at));
            const auto now = read(dir / "proj" / "t");
            CHECK(now == "old" || now == "new");
        }
        write(dir / "store" / "in-9.tmp", "half");
        write(dir / "store" / (sha("x") + ".trash"), "x");
        as::Store c;
        c.open(dir / "store");
        for (auto& e : fs::directory_iterator(dir / "store")) {
            const auto n = e.path().filename().string();
            CHECK(as::is_sha(n) && sha(read(e.path())) == n);
        }
        CHECK(has(c, "old"));
    }

    // A sweep: what is needed, pinned, or was pinned a moment ago stays.
    h.clear();
    s.grace = std::chrono::nanoseconds(0);
    auto keep = s.pin(sha("T1"));
    s.begin_pass();
    { auto p = put(s, "during"); }
    s.sweep([&](const std::string& x) { return x == sha("T2"); });
    CHECK(has(s, "T1") && has(s, "T2") && has(s, "during") && !has(s, "good") && !has(s, big));
    s.begin_pass();
    s.sweep([](const std::string&) { return false; });
    CHECK(has(s, "T1") && !has(s, "T2") && !has(s, "during"));
    s.grace = as::Store::kGrace;
    keep.drop();
    s.begin_pass();
    s.sweep([](const std::string&) { return false; });
    CHECK(has(s, "T1"));   // within the grace time

    // Readers and writers against a running sweep: whoever has a pin has the file.
    s.grace = std::chrono::nanoseconds(0);
    std::atomic<bool> stop{false};
    std::atomic<int> bad{0}, rounds{0};
    std::vector<std::thread> ts;
    for (int t = 0; t < 4; ++t) ts.emplace_back([&, t] {
        for (int i = 0; i < 150; ++i) {
            const std::string b = "blob " + std::to_string((i + t) % 5);
            try {
                auto p = put(s, b);
                std::this_thread::yield();
                std::string e;
                auto f = s.find(p.sha256(), e);
                if (!f || read(*f) != b) ++bad;
            } catch (const std::exception& e) { std::fprintf(stderr, "put: %s\n", e.what()); ++bad; }
        }
        ++rounds;
    });
    std::thread sweeper([&] { while (!stop) { s.begin_pass(); s.sweep([](const std::string&) { return false; }); } });
    for (auto& t : ts) t.join();
    stop = true;
    sweeper.join();
    CHECK(bad == 0 && rounds == 4);
    return 0;
}

static int plane(const fs::path& root) {
    auto& s = as::store();
    s.open(root / "store");
    as::install();
    const auto* i = static_cast<const xi_asset_v1*>(xi::ImagePool::get_interface_impl("xi.asset", 1));
    CHECK(i && !xi::ImagePool::get_interface_impl("xi.asset", 2));
    auto& p = as::Plane::instance();
    s.grace = std::chrono::nanoseconds(0);
    auto sweep = [&] { s.begin_pass(); s.sweep([](const std::string&) { return false; }); };
    { auto x = put(s, "M1"); auto y = put(s, "M2"); }

    CHECK(i->self() == 0);
    uint64_t tok = 0, h1 = 0, h2 = 0;
    {
        xi::ImagePool::OwnerGuard g(901);
        CHECK(i->self() == 0);   // not a live object yet (its constructor)
        p.bind(901);
        tok = i->self();
        CHECK(tok);
    }
    CHECK(i->open(tok, "m", sha("M1").c_str(), &h1) == 0 && h1);
    CHECK(i->open(tok, "m", sha("nope").c_str(), &h2) == XI_ASSET_ENOENT && h2 == 0);
    CHECK(i->open(tok, "../m", sha("M1").c_str(), &h2) == XI_ASSET_EINVAL);
    CHECK(i->open(tok, "m", "abc", &h2) == XI_ASSET_EINVAL);
    CHECK(i->open(tok + 99, "m", sha("M1").c_str(), &h2) == XI_ASSET_ESTALE);
    char buf[1024];
    const int32_t need = -i->path(h1, buf, 3);
    CHECK(need > 64 && i->path(h1, buf, need) == need - 1 && read(as::path_of(buf)) == "M1");
    CHECK(i->path(h1, buf, need - 1) == -need && i->path(12345, buf, 1024) == 0);

    // A rebuild: the old object's token opens nothing, what it opened stays until the end.
    p.bind(901);
    CHECK(i->open(tok, "m", sha("M1").c_str(), &h2) == XI_ASSET_ESTALE);
    sweep();
    CHECK(has(s, "M1") && !has(s, "M2"));
    p.forget(901);
    CHECK(i->path(h1, buf, 1024) == 0 && i->close(h1) == XI_ASSET_ENOENT);
    sweep();
    CHECK(!has(s, "M1"));

    // put: stored and pinned at once, the command goes through the host.
    static std::string sent;
    static int32_t answer = 0;
    char hex[65];
    p.bind(902);
    { xi::ImagePool::OwnerGuard g(902); tok = i->self(); }
    CHECK(i->put(tok, "t", "image/png", "abc", 3, nullptr, hex, &h1, nullptr, nullptr) == XI_ASSET_EHOST);
    p.submit = [](xi::ImagePoolOwnerId, const char* c, xi_control_done_fn, void*) { sent = c; return answer; };
    CHECK(i->put(tok, "t", "image/png", "abc", 3, nullptr, hex, &h1, nullptr, nullptr) == 0);
    CHECK(hex == sha("abc") && sent == "{\"name\":\"put_asset\",\"args\":{\"name\":\"t\",\"sha256\":\"" + sha("abc") + "\",\"media_type\":\"image/png\"}}");
    write(root / "file.bin", "from a file");
    CHECK(i->put(tok, "t", nullptr, nullptr, 0, as::u8(root / "file.bin").c_str(), hex, &h2, nullptr, nullptr) == 0 && hex == sha("from a file"));
    CHECK(i->put(tok, "t", nullptr, nullptr, 0, "Z:/no/such", hex, &h2, nullptr, nullptr) == XI_ASSET_EIO && h2 == 0);
    sweep();
    CHECK(has(s, "abc") && has(s, "from a file"));
    answer = XI_CTRL_EBUSY;
    CHECK(i->put(tok, "t", nullptr, "x", 1, nullptr, hex, &h2, nullptr, nullptr) == XI_ASSET_EBUSY && h2 == 0);
    p.forget(902);
    CHECK(i->put(tok, "t", nullptr, "x", 1, nullptr, hex, &h2, nullptr, nullptr) == XI_ASSET_ESTALE);
    sweep();
    CHECK(s.list().empty());

    // The SDK helper.
    answer = 0;
    auto host = xi::ImagePool::make_host_api();
    { auto x = put(s, "TPL"); }
    p.bind(903);
    {
        xi::AssetClient c;
        CHECK(!c.bound());
        { xi::ImagePool::OwnerGuard g(903); CHECK(c.bind(&host)); }
        auto r = xi::AssetRef::from(xi::Json::parse("{\"t\":" + ref("tpl/a", "TPL") + "}")["t"]);
        CHECK(r && r->name == "tpl/a" && as::refs_of(r->json().dump()).size() == 1 && !xi::AssetRef::from(xi::Json::parse("{\"x\":1}")));
        xi::Asset a = c.open(*r);
        CHECK(a && read(a.path()) == "TPL");
        xi::Asset b = std::move(a);
        CHECK(!a && b);
        sweep();
        CHECK(read(b.path()) == "TPL");
        std::string e;
        xi::AssetRef made;
        xi::Asset w = c.put("tpl/new", "image/png", std::string("NEW"), &made, {}, &e);
        CHECK(w && made.sha256 == sha("NEW") && read(w.path()) == "NEW");
        CHECK(!c.open({"tpl/a", sha("gone")}, &e) && !e.empty());
    }
    sweep();
    CHECK(s.list().empty());
    p.forget(903);
    s.grace = as::Store::kGrace;
    return 0;
}

static int overrides() {
    namespace ov = xi::override_;
    auto C = [](const std::optional<std::string>& j) { return xi::config::canonical(j.value_or("bad")).value_or("bad"); };
    const std::string A = ref("a", "1"), A2 = ref("a", "2"), B = ref("b", "3");
    const std::string proj = "{\"n\":1,\"tpl\":" + A + "}";
    // Another hash of the same name is stored whole, so a later project change cannot mix in.
    const auto d = ov::diff_patch(proj, "{\"tpl\":" + A2 + "}", "{}");
    CHECK(C(d) == C("{\"tpl\":" + A2 + "}"));
    CHECK(C(ov::merge_patch("{\"n\":2,\"tpl\":" + B + "}", *d)) == C("{\"n\":2,\"tpl\":" + A2 + "}"));
    CHECK(C(ov::unmerge("{\"n\":5,\"tpl\":" + A2 + "}", *d, proj)) == C("{\"n\":5,\"tpl\":" + A + "}"));
    // Back to the project's: the patch goes.
    CHECK(C(ov::diff_patch(proj, "{\"tpl\":" + A + "}", *d)) == "{}");
    const auto l = ov::split_layers("{\"n\":7,\"tpl\":" + B + "}", *d, proj);
    CHECK(l && C(l->project) == C("{\"n\":7,\"tpl\":" + A + "}") && C(l->patch) == C("{\"tpl\":" + B + "}"));
    CHECK(ov::collisions(proj, "{\"n\":1,\"tpl\":" + B + "}", *d) == std::vector<std::string>{"tpl"});
    // A reference over a plain object and the other way round.
    CHECK(C(ov::merge_patch("{\"tpl\":{\"w\":1}}", "{\"tpl\":" + A + "}")) == C("{\"tpl\":" + A + "}"));
    CHECK(C(ov::unmerge("{\"tpl\":" + A + "}", "{\"tpl\":" + A + "}", "{\"tpl\":{\"w\":1}}")) == C("{\"tpl\":{\"w\":1}}"));
    return 0;
}

// Move every index line `days` into the past.
static void age(const fs::path& dir, int days) {
    std::string out;
    xi::config::detail::for_each_line(read(dir / "index.jsonl"), [&](std::string_view l, uint64_t) {
        std::string s(l);
        if (const auto at = s.find("\"ts\":"); at != std::string::npos) {
            const auto end = s.find_first_of(",}", at);
            s = s.substr(0, at + 5) + std::to_string(std::stoll(s.substr(at + 5)) - days * 86400000ll) + s.substr(end);
        }
        out += s + "\n";
    });
    write(dir / "index.jsonl", out);
}

static int retention(const fs::path& root) {
    const std::string P = "c:/proj";
    const auto dir = root / "history";
    const auto mb = [](char c) { return std::string(1 << 20, c); };
    xi::config::Retention r;
    r.max_bytes = 0;
    auto run = [&](auto&& fn) {
        History h;
        as::Store s;
        s.grace = std::chrono::nanoseconds(0);
        h.open(dir, "boot");
        s.open(dir / "assets");
        h.set_assets(&s);
        const int rc = fn(h, s);
        h.close();
        return rc;
    };
    auto version = [&](History& h, as::Store& s, const std::string& name, const std::string& bytes) {
        auto pin = put(s, bytes);
        const auto def = xi::config::canonical(ref(name, bytes));
        return h.commit(P, "$asset:" + name, "", "put_asset", "x", def, true).gen;
    };
    auto use = [&](History& h, const std::string& inst, const std::string& name, const std::string& bytes) {
        return h.commit(P, inst, "tm", "set_instance_def", "x", xi::config::canonical("{\"t\":" + ref(name, bytes) + "}"), true).gen;
    };
    // a: five versions; v1 named by an old generation of cam, v3 by its live def. b: one version.
    uint64_t g1 = 0;
    if (int rc = run([&](History& h, as::Store& s) -> int {
            for (char c : {'1', '2', '3', '4', '5'}) version(h, s, "a", mb(c));
            version(h, s, "b", mb('b'));
            g1 = use(h, "cam", "a", mb('1'));
            use(h, "cam", "a", mb('3'));
            { auto stray = put(s, "nobody names it"); }
            const auto cfg = h.live_targets(P);
            CHECK(cfg.size() == 1 && cfg[0].first == "cam");   // an asset is not a config target
            CHECK(h.asset_heads(P).size() == 2 && h.asset_users(P).size() == 1);
            return 0;
        })) return rc;

    // Nothing is old, no cap: only the stray goes.
    if (int rc = run([&](History& h, as::Store& s) -> int {
            const auto p = h.prune(r);
            CHECK(p.entries == 0 && p.assets == 1 && s.list().size() == 6 && !has(s, "nobody names it"));
            std::string err;
            const auto d = h.def_at(P, "cam", g1, err);
            CHECK(d && as::refs_of(*d)[0].sha256 == sha(mb('1')));
            return 0;
        })) return rc;

    // Over the cap, oldest first, but never a1 (a retained generation), a3 (live), a5 and b
    // (the newest of their names), nor one that is pinned (a staged def).
    age(dir, 1);
    r.max_asset_bytes = 5 << 20;
    if (int rc = run([&](History& h, as::Store& s) -> int {
            const auto p = h.prune(r);
            CHECK(p.entries == 1 && p.assets == 1 && !has(s, mb('2')) && s.list().size() == 5);
            return 0;
        })) return rc;
    r.max_asset_bytes = 1;
    if (int rc = run([&](History& h, as::Store& s) -> int {
            auto staged = s.pin(sha(mb('4')));
            h.prune(r);
            CHECK(has(s, mb('4')) && s.list().size() == 5);
            staged.drop();
            h.prune(r);
            CHECK(!has(s, mb('4')));
            for (char c : {'1', '3', '5', 'b'}) CHECK(has(s, mb(c)));
            return 0;
        })) return rc;

    // What a file outside the history names stays; when such a file cannot be read, nothing goes.
    if (int rc = run([&](History& h, as::Store& s) -> int {
            { auto p = put(s, "an override names it"); }
            { auto p = put(s, "nobody does"); }
            h.set_assets(&s, [](auto&) { throw std::runtime_error("cannot read it"); });
            bool threw = false;
            try { h.prune(r); } catch (const std::exception&) { threw = true; }
            CHECK(threw && has(s, "nobody does"));
            h.set_assets(&s, [](auto& out) { out.insert(sha("an override names it")); });
            h.prune(r);
            CHECK(has(s, "an override names it") && !has(s, "nobody does"));
            h.set_assets(&s);
            h.prune(r);
            CHECK(!has(s, "an override names it"));
            return 0;
        })) return rc;

    // With its generation, what only it named goes. The newest generation stays whatever its
    // age, and with it its asset.
    age(dir, 400);
    if (int rc = run([&](History& h, as::Store& s) -> int {
            h.prune(r);
            std::string err;
            CHECK(!h.def_at(P, "cam", g1, err) && err.find("retention") != std::string::npos);
            CHECK(!has(s, mb('1')) && has(s, mb('3')) && has(s, mb('5')) && has(s, mb('b')));
            return 0;
        })) return rc;

    // A change while the pass runs: the def is written after the pass read the index.
    if (int rc = run([&](History& h, as::Store& s) -> int {
            version(h, s, "c", mb('c'));
            h.on_prune_step = [&](const char* step) {
                if (std::string(step) != "file" && std::string(step) != "swapped") return;
                h.on_prune_step = nullptr;
                version(h, s, "c", mb('d'));
                use(h, "cam", "c", mb('d'));
            };
            version(h, s, "c", mb('e'));
            age(dir, 0);
            h.prune(r);
            CHECK(has(s, mb('e')) && has(s, mb('3')));
            return 0;
        })) return rc;

    // The whole pass against writers.
    if (int rc = run([&](History& h, as::Store& s) -> int {
            std::atomic<bool> stop{false};
            std::thread t([&] { while (!stop) h.prune(r); });
            int rc2 = [&]() -> int {
                for (int i = 0; i < 60; ++i) {
                    const std::string b = "w" + std::to_string(i % 7);
                    auto pin = put(s, b);
                    const auto g = use(h, "cam" + std::to_string(i % 3), "w", b);
                    pin.drop();
                    std::string err;
                    CHECK(g && s.acquire({"w", sha(b)}, err));
                }
                return 0;
            }();
            stop = true;
            t.join();
            CHECK(rc2 == 0);
            h.prune(r);
            for (auto& e : h.asset_users(P)) for (auto& a : e.assets) CHECK(s.list().count(a));
            return 0;
        })) return rc;

    write(root / "events.json", "{\"history\":{\"max_asset_bytes\":7}}");
    std::string err;
    CHECK(xi::config::load_retention(root / "events.json", r, err) && r.max_asset_bytes == 7);
    return 0;
}

int main() {
    const auto root = fs::temp_directory_path() / ("xi_assets_" + std::to_string(std::random_device{}()));
    const int rc = [&]() -> int {
        if (int r = names_and_refs()) return r;
        if (int r = store(root / "s")) return r;
        if (int r = plane(root / "p")) return r;
        if (int r = overrides()) return r;
        return retention(root / "r");
    }();
    std::error_code ec;
    fs::remove_all(root, ec);
    if (!rc) std::puts("assets: OK");
    return rc;
}
