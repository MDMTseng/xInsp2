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
    fs::remove_all(dir);

    audit::Record r;
    r.capture("shutdown", R"({"reason":"test"})");
    r.boot_id = "boot";
    r.principal = "alice";
    r.conn = 5;
    r.error = "role denied";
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
}
