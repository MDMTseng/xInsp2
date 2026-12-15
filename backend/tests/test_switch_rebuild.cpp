// What an operator switched off stays off through a fault reinit: the host gives the new
// object the machine_only keys of the old one (CAbiInstanceAdapter::reinit), whatever set
// the last def, and in one step with the commands.
#include <xi/xi_cabi_adapter.hpp>
#include <xi/xi_crash_dump.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_pack_abi.hpp>

#include <atomic>
#include <cstdio>
#include <future>
#include <memory>
#include <thread>

static int fails = 0;
static const std::vector<std::string> kSticky = {"switched_off"};
#define CHECK(expr) \
    do { if (!(expr)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #expr); ++fails; } } while (0)
using namespace std::chrono_literals;

int main() {
    xi::install_seh_translator();
    xi::crash::reserve_fault_stack();
    xi::install_pack_abi();
    HMODULE dll = LoadLibraryA(SWITCH_PROBE_DLL);
    if (!dll) { std::fprintf(stderr, "cannot load %s\n", SWITCH_PROBE_DLL); return 1; }
    auto create = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(dll, "xi_plugin_create"));
    auto& hold = *reinterpret_cast<std::atomic<int>* (*)()>(GetProcAddress(dll, "probe_hold"))();
    auto& waiting = *reinterpret_cast<std::atomic<int>* (*)()>(GetProcAddress(dll, "probe_waiting"))();
    static xi_host_api host = xi::ImagePool::make_host_api();
    auto make = [&] {
        auto a = std::make_unique<xi::CAbiInstanceAdapter>("plc", "switch_probe", dll, create(&host, "plc"));
        a->arm_reinit(create, &host, {"auto_enable", "switched_off"}, kSticky);
        return a;
    };
    auto status = [](xi::CAbiInstanceAdapter& a) { return xi::Json::parse(a.exchange("{}")); };
    const std::string on = R"({"n":1,"auto_enable":true})";
    xi::CAbiInstanceAdapter::DefSpan span;
    {
        auto a = make();
        CHECK(a->set_def(on) && status(*a)["enabled"].as_bool());
        CHECK(a->reinit() && status(*a)["enabled"].as_bool());          // nobody switched it off
        a->exchange(R"({"command":"disable"})", span);
        CHECK(span.before && span.after && *span.before != *span.after);
        CHECK(a->set_def(R"({"n":2,"auto_enable":true})"));             // a def edit knows nothing of it
        CHECK(a->reinit() && a->last_restore_ok());
        CHECK(!status(*a)["enabled"].as_bool(true) && status(*a)["n"].as_int() == 2);
        CHECK(a->reinit() && !status(*a)["enabled"].as_bool(true));     // and through the next one
        a->exchange(R"({"command":"enable"})", span);
        CHECK(a->reinit() && status(*a)["enabled"].as_bool());
        a->exchange(R"({"command":"disable"})");                        // not tracked: the script's exchange
        CHECK(a->reinit() && !status(*a)["enabled"].as_bool(true));
    }
    {   // the object cannot be asked any more: off, the rest of the config is kept
        auto a = make();
        CHECK(a->set_def(on));
        a->exchange(R"({"command":"disable","n":7})", span);
        a->exchange(R"({"crash_get_def":true})");
        const auto carry = xi::Json::parse(xi::def_to_carry(*a));
        CHECK(carry["n"].as_int() == 7 && !carry["auto_enable"].is_bool());
        CHECK(a->reinit() && !status(*a)["enabled"].as_bool(true) && status(*a)["n"].as_int() == 7);
        CHECK(xi::override_::is_marked(a->get_def(), kSticky));   // in doubt: until somebody enables it
    }
    {   // The successor does not take the def: it is out of service with it, also through a reinit,
        // and knows that it is off when it takes one.
        auto old = make();
        CHECK(old->set_def(on));
        old->exchange(R"({"command":"disable"})");
        const auto carry = xi::def_to_carry(*old);
        auto a = make();
        a->exchange(R"({"reject":1})");
        CHECK(!xi::set_def_quiet(*a, carry));
        a->refuse_until_set(carry, "why");
        CHECK(a->quarantined() && a->get_def() == carry && a->refused_why() == "why");
        CHECK(a->reinit() && a->last_restore_ok() && !a->quarantined());   // a fresh object took it
        CHECK(a->set_def(on) && !status(*a)["enabled"].as_bool(true) && xi::override_::is_marked(a->get_def(), kSticky));
    }
    {   // What a recovery restores: what the plugin said it runs, not the part of a def it was sent.
        auto a = make();
        CHECK(a->set_def(R"({"n":4,"auto_enable":true})") && a->set_def(R"({"auto_enable":false})"));
        CHECK(xi::Json::parse(a->committed_def())["n"].as_int() == 4);
        CHECK(a->reinit() && status(*a)["n"].as_int() == 4 && !status(*a)["enabled"].as_bool(true));
        // A key somebody removed goes back to the plugin's default.
        CHECK(xi::override_::complete(R"({"auto_enable":true})", a->get_def(), a->default_def(), kSticky).find("\"n\":0") != std::string::npos);
    }
    {   // disabled before any def: the first def does not switch it on
        auto a = make();
        a->exchange(R"({"command":"disable"})", span);
        CHECK(a->reinit() && a->set_def(on) && !status(*a)["enabled"].as_bool(true));
    }
    {   // A reinit that comes while the disable command is between the plugin and its
        // snapshot waits for both: the reply and the new object agree.
        auto a = make();
        CHECK(a->set_def(on));
        hold = 2;   // the snapshot after the command
        auto off = std::async(std::launch::async, [&] {
            xi::install_seh_translator();
            xi::CAbiInstanceAdapter::DefSpan s;
            return a->exchange(R"({"command":"disable","n":3})", s);
        });
        while (!waiting) std::this_thread::sleep_for(1ms);
        auto re = std::async(std::launch::async, [&] { xi::install_seh_translator(); return a->reinit(); });
        CHECK(re.wait_for(200ms) == std::future_status::timeout);
        waiting = 0;
        CHECK(!xi::Json::parse(off.get())["enabled"].as_bool(true) && re.get());
        CHECK(!status(*a)["enabled"].as_bool(true) && status(*a)["n"].as_int() == 3);
    }
    {   // Commands, reads of the accepted def and reinits from several threads.
        auto a = make();
        CHECK(a->set_def(on));
        a->exchange(R"({"command":"disable"})", span);
        std::atomic<bool> stop{false};
        std::atomic<int> bad{0};
        std::thread re([&] { xi::install_seh_translator(); while (!stop) a->reinit(); });
        std::thread rd([&] { while (!stop) if (a->committed_def().find("\"n\"") == std::string::npos) ++bad; });
        for (int i = 1; i <= 300; ++i) {
            xi::CAbiInstanceAdapter::DefSpan s;
            a->exchange("{\"n\":" + std::to_string(i) + "}", s);
            const auto st = status(*a);
            if (st["n"].as_int() != i || st["enabled"].as_bool(true)) ++bad;
        }
        stop = true; re.join(); rd.join();
        CHECK(bad == 0);
    }
    FreeLibrary(dll);
    if (fails) { std::fprintf(stderr, "%d CHECK(s) FAILED\n", fails); return 1; }
    std::fprintf(stderr, "OK test_switch_rebuild\n");
    return 0;
}
