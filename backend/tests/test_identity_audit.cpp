#include "../src/service_identity.hpp"
#include "../src/service_audit.hpp"
#include <future>
#include <random>

#define CHECK(expr) do { if (!(expr)) { std::fprintf(stderr, "FAIL line %d: %s\n", \
    __LINE__, #expr); return 1; } } while (0)

int main() {
    namespace fs = std::filesystem;
    using namespace xi;
    auto dir = fs::current_path() / ("auth-test-" + std::to_string(std::random_device{}()));
    CHECK(fs::create_directory(dir));
    {
        identity::Policy policy;
        ws::Server srv;
        CHECK(!policy.configure(srv, dir, ""));
        CHECK(!srv.resolve_bearer);
        CHECK(srv.current_identity().principal == "host");
        CHECK(policy.allows("control", "claim_control", true, true));
        CHECK(policy.allows("observer", "exchange_instance", true, false));
        CHECK(!policy.allows("observer", "exchange_instance", false, false));
        CHECK(!policy.allows("observer", "claim_control", true, true));
    }
    {
        identity::Policy policy;
        ws::Server srv;
        CHECK(policy.configure(srv, dir, "secret"));
        CHECK(srv.resolve_bearer("secret").principal == "default");
        CHECK(srv.resolve_bearer("secret").role == "control");
        CHECK(srv.resolve_bearer("other").principal.empty());
    }
    std::string config = R"({"roles":{"line":["claim_control"],"lead":["claim_control","claim_control.force"],"all":"*"},"principals":[{"name":"alice","role":"line","token_sha256":")"
        + sha256::sha256_bytes("alice-key", 9) + R"("}]})";
    {
        std::ofstream(dir / "auth.json") << config;
        identity::Policy policy;
        ws::Server srv;
        CHECK(policy.configure(srv, dir, ""));
        auto user = srv.resolve_bearer("alice-key");
        CHECK(user.principal == "alice" && user.role == "line");
        CHECK(srv.resolve_bearer("unknown").principal.empty());
        CHECK(policy.allows("line", "claim_control", true, false));
        CHECK(!policy.allows("line", "claim_control", true, true));
        CHECK(!policy.allows("line", "ping", true, false));
        CHECK(policy.allows("lead", "claim_control", true, true));
        CHECK(policy.allows("all", "shutdown", false, false));
    }
    for (auto bad : {std::string("{"), std::string("{}"),
                     config.substr(0, config.size()-2) + ",{}]}",
                     std::string(config).replace(config.find("alice"), 5, "plugin:fake")}) {
        std::ofstream(dir / "auth.json") << bad;
        identity::Policy policy;
        ws::Server srv;
        CHECK(policy.configure(srv, dir, ""));
        CHECK(srv.resolve_bearer("alice-key").principal.empty());
    }
    {   // #10: over-long principal names are rejected at load (deny-all), 128 is fine
        auto cfg = [&](size_t n) {
            return R"({"principals":[{"name":")" + std::string(n, 'p') + R"(","role":"observer","token_sha256":")"
                + sha256::sha256_bytes("k", 1) + R"("}]})";
        };
        std::ofstream(dir / "auth.json") << cfg(identity::Policy::max_name);
        identity::Policy ok_policy;
        ws::Server srv1;
        CHECK(ok_policy.configure(srv1, dir, ""));
        CHECK(srv1.resolve_bearer("k").principal.size() == identity::Policy::max_name);
        CHECK(ok_policy.source().starts_with("auth.json ("));
        std::ofstream(dir / "auth.json") << cfg(identity::Policy::max_name + 1);
        identity::Policy policy;
        ws::Server srv;
        CHECK(policy.configure(srv, dir, ""));
        CHECK(srv.resolve_bearer("k").principal.empty());
        CHECK(policy.source().find("INVALID") != std::string::npos);
    }
    {   // #15: precedence is reported; a secret overrides a valid file
        std::ofstream(dir / "auth.json") << config;
        identity::Policy p1, p2;
        ws::Server s1, s2;
        CHECK(p1.configure(s1, dir, "secret") && p1.source().find("IGNORED") != std::string::npos);
        CHECK(s1.resolve_bearer("alice-key").principal.empty());
        CHECK(p2.configure(s2, dir, "hmac:k") && p2.source().starts_with("HMAC"));
        CHECK(!s2.resolve_bearer);
        // #16: only roles that can mutate may be auto-seated
        auto ro = [](std::string_view c) { return c == "claim_control" || c == "ping"; };
        identity::Policy p3;
        ws::Server s3;
        std::ofstream(dir / "auth.json") << R"({"roles":{"look":["ping","claim_control","claim_control.force"],"line":["ping","stop"],"all":"*"},"principals":[]})";
        CHECK(p3.configure(s3, dir, ""));
        CHECK(p3.can_mutate("control", ro) && !p3.can_mutate("observer", ro));
        CHECK(!p3.can_mutate("look", ro) && p3.can_mutate("line", ro) && p3.can_mutate("all", ro));
        CHECK(!p3.can_mutate("nope", ro));
    }
    {   // #1: explicit missing machine dir is refused; default may be missing
        identity::MachineDir d{dir / "missing", true, "--machine-dir"};
        CHECK(!identity::check_machine_dir(d).empty());
        d.explicit_ = false;
        CHECK(identity::check_machine_dir(d).empty());
        d = {dir, true, "XINSP2_MACHINE_DIR"};
        CHECK(identity::check_machine_dir(d).empty());
        identity::Policy none;
        ws::Server s;
        fs::remove(dir / "auth.json");
        CHECK(!none.configure(s, dir, "") && none.source().starts_with("none"));
    }
    // #2: Windows argv quoting round-trips (CommandLineToArgvW rules)
    CHECK(cli::quote_win_arg("--port=1") == "--port=1");
    CHECK(cli::quote_win_arg("--machine-dir=C:\\My Dir") == "\"--machine-dir=C:\\My Dir\"");
    CHECK(cli::quote_win_arg("C:\\a b\\") == "\"C:\\a b\\\\\"");
    CHECK(cli::quote_win_arg("a\"b") == "\"a\\\"b\"");
    CHECK(cli::quote_win_arg("") == "\"\"");
    CHECK(!cli::get_exe_dir_path().empty());
    fs::remove_all(dir);

    audit::Record r;
    r.capture("shutdown", R"({"reason":"test"})");
    r.boot_id = "boot";
    r.principal = "alice";
    r.conn = 5;
    r.error = "role denied";
    r.ok = false;
    r.duration_ms = 2.5;
    auto row = Json::parse(r.line());
    CHECK(row["type"].as_string() == "control" && row["ts"].as_double() > 0);
    CHECK(row["boot_id"].as_string() == "boot" && row["principal"].as_string() == "alice");
    CHECK(row["conn"].as_int() == 5 && row["cmd"].as_string() == "shutdown");
    CHECK(row["args"]["reason"].as_string() == "test" && !row["truncated"].as_bool());
    CHECK(!row["ok"].as_bool() && row["error"].as_string() == "role denied");
    CHECK(row["duration_ms"].as_double() == 2.5);
    r.capture("run", std::string(2047, 'x') + "\xe2\x82\xac");
    row = Json::parse(r.line());
    CHECK(row["truncated"].as_bool() && row["args"].is_string());

    // Stall the sink until the producer has filled and overflowed the queue.
    std::promise<void> entered, release;
    auto unblock = release.get_future();
    size_t written = 0;
    {
        audit::Writer writer([&](const audit::Entry&) {
            if (++written == 1) {
                entered.set_value();
                unblock.wait();
            }
        });
        writer.append(r);
        entered.get_future().wait();
        for (size_t i = 0; i <= audit::Writer::capacity; ++i) writer.append(r);
        release.set_value();
        auto tail = Json::parse(writer.tail(2));
        CHECK(tail["dropped"].as_int() == 1 && tail["records"].size() == 2);
    }
    CHECK(written == audit::Writer::capacity + 1);

    {   // #6/#8: a throwing sink never escapes; every loss is counted
        audit::Writer writer([](const audit::Entry&) { throw std::runtime_error("disk full"); });
        for (int i = 0; i < 3; ++i) writer.append(r);
        for (int i = 0; i < 200 && writer.dropped() < 3; ++i)
            std::this_thread::sleep_for(std::chrono::milliseconds(5));
        CHECK(writer.dropped() == 3);
        CHECK(Json::parse(writer.tail(5))["dropped"].as_int() == 3);
        audit::Writer bad_alloc_sink([](const audit::Entry&) { throw std::bad_alloc(); });
        bad_alloc_sink.append(r);
    }
    {   // #7: a permanently blocked sink cannot hang shutdown
        auto hold = std::make_shared<std::promise<void>>();
        auto entered2 = std::make_shared<std::promise<void>>();
        auto t0 = std::chrono::steady_clock::now();
        {
            audit::Writer writer([hold, entered2, gate = hold->get_future().share()](const audit::Entry&) {
                try { entered2->set_value(); } catch (...) {}
                gate.wait();
            }, std::chrono::milliseconds(200));
            for (int i = 0; i < 5; ++i) writer.append(r);
            entered2->get_future().wait();
        }
        auto waited = std::chrono::steady_clock::now() - t0;
        CHECK(waited < std::chrono::seconds(2));
        hold->set_value();   // let the abandoned worker finish
    }
    return 0;
}
