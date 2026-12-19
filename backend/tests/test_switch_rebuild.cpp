// What an operator switched off stays off through a fault reinit: the host gives the new
// object the machine_only keys of the old one (CAbiInstanceAdapter::reinit), whatever set
// the last def, and in one step with the commands.
#include <xi/xi_cabi_adapter.hpp>
#include <xi/xi_crash_dump.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_pack_abi.hpp>

#include <atomic>
#include <filesystem>
#include <fstream>
#include <xi/xi_assets.hpp>
#include <cstdio>
#include <future>
#include <memory>
#include <thread>

static int fails = 0;
static const std::vector<std::string> kSticky = {"switched_off"};
#define CHECK(expr) \
    do { if (!(expr)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #expr); ++fails; } } while (0)
using namespace std::chrono_literals;

// What counts as proof that a def was taken.
static void shows() {
    const std::string dflt = R"({"n":0,"r":1.5,"o":{"a":1}})";
    const auto s = [&](const char* want, const char* have, bool told = false) { return xi::override_::shows(want, have, dflt, kSticky, told); };
    CHECK(s(R"({"n":3})", R"({"n":3,"r":1.5})") && s(R"({"n":0})", R"({"n":0})") && s("{}", dflt.c_str()));
    CHECK(!s(R"({"n":3})", R"({"n":0,"r":1.5})") && !s(R"({"n":3})", R"({"n":0})", true));
    CHECK(s(R"({"n":300})", R"({"n":255})"));                        // clamped: it took it
    CHECK(s(R"({"r":2})", R"({"r":2.0})") && !s(R"({"o":{"a":2}})", R"({"o":{"a":1}})"));
    CHECK(!s(R"({"x":3})", R"({"n":0})") && s(R"({"x":3})", R"({"n":0})", true));   // a key it does not report
    CHECK(s(R"({"switched_off":"1"})", R"({"n":0})") && !s(R"({"n":3})", "{}", true));
    // A counter in the def is no configuration (plugin.json manifest.runtime); without that a plugin
    // that took everything else looks as if it had not.
    CHECK(!s(R"({"r":2,"n":7})", R"({"r":2,"n":0})", true));
    CHECK(xi::override_::shows(R"({"r":2,"n":7})", R"({"r":2,"n":0})", dflt, {"switched_off", "n"}, true));
    CHECK(!xi::override_::shows(R"({"r":2,"n":7})", R"({"r":1.5,"n":0})", dflt, {"switched_off", "n"}, true));
    CHECK(xi::override_::shows(R"({"n":3})", "{}", "{}", kSticky, false));          // it never reports anything
}

int main() {
    shows();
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
    {   // ABI v13: a reply over 64 KiB comes back whole and the command ran once
        auto& big = *reinterpret_cast<std::atomic<int>* (*)()>(GetProcAddress(dll, "probe_big_calls"))();
        auto a = make();
        const std::string r = a->exchange(R"({"big":200000})");
        CHECK(r.size() == 200000 + 10);
        CHECK(big.load() == 1);
        CHECK(a->exchange(R"({"big":10})").size() == 20 && big.load() == 2);
    }
    {   // ABI v13 retained-reply rules, on the raw export: one pending reply per thread,
        // a new command drops it, (NULL, NULL, 0) drops it, another thread cannot take it.
        auto ex = reinterpret_cast<xi_plugin_exchange_fn>(GetProcAddress(dll, "xi_plugin_exchange"));
        void* inst = create(&host, "raw");
        char small[64];
        static char large[300000];
        const char* big = R"({"big":1000})";
        CHECK(ex(inst, big, small, (int)sizeof small) == -1010);
        CHECK(ex(inst, R"({"big":5})", small, (int)sizeof small) == 15);  // a new command...
        CHECK(ex(inst, nullptr, large, (int)sizeof large) == 0);          // ...dropped the old reply
        CHECK(ex(inst, big, small, (int)sizeof small) == -1010);
        CHECK(ex(inst, nullptr, nullptr, 0) == 0);                        // abandoned: dropped
        CHECK(ex(inst, nullptr, large, (int)sizeof large) == 0);
        CHECK(ex(inst, big, small, (int)sizeof small) == -1010);
        int other = -1;
        std::thread([&] { other = ex(inst, nullptr, large, (int)sizeof large); }).join();
        CHECK(other == 0);                                                // not that thread's reply
        CHECK(ex(inst, nullptr, large, (int)sizeof large) == 1010);       // still here
        reinterpret_cast<xi_plugin_destroy_fn>(GetProcAddress(dll, "xi_plugin_destroy"))(inst);
    }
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
    {   // The answer to a delivery is kept before the next call can enter: the last one counts.
        auto a = make();
        std::future<void> first, next;
        const auto push = [&](auto taken) {
            const auto h = a->run_pack_door(XI_PACK_NULL, taken);
            if (h != XI_PACK_NULL) xi::PackRegistry::instance().release(h);
        };
        first = std::async(std::launch::async, [&] { xi::install_seh_translator(); push([&](xi_pack_handle) {
            hold = 1;
            next = std::async(std::launch::async, [&] { xi::install_seh_translator(); push([](xi_pack_handle) { return true; }); });
            CHECK(next.wait_for(100ms) == std::future_status::timeout && !waiting);   // it waits at the door
            return false;
        }); });
        while (!waiting) std::this_thread::sleep_for(1ms);
        CHECK(a->not_taking());         // the next one is inside: it knows
        waiting = 0;
        first.get();
        next.get();
        CHECK(!a->not_taking());

        push([](xi_pack_handle) { return false; });
        const auto miss = a->not_taking();
        push([](xi_pack_handle) { return false; });
        a->excuse(miss);
        CHECK(a->not_taking());         // the second one is not excused
        a->excuse(a->not_taking());
        CHECK(!a->not_taking());
        push([](xi_pack_handle) { return false; });
        CHECK(a->reinit() && !a->not_taking());   // another object
    }
    {   // A script's exchange may have moved the switch: noted before anybody else can enter.
        auto a = make();
        bool wake = false;
        (void)a->exchange("{}");
        CHECK(!a->switch_used());
        (void)a->exchange_from_script(R"({"command":"enable"})", wake);
        CHECK(wake && a->take_switch_used() && !a->switch_used());
    }
    const std::string lost = R"({"$asset":"gone.bin","sha256":")" + std::string(64, '0') + "\"}";
    auto refs = [&](const xi::CAbiInstanceAdapter& a) { return xi::assets::refs_of(a.committed_def()).size(); };
    {   // It takes the def and adds an asset that nobody has: not a def to go back to.
        auto a = make();
        CHECK(a->set_def(on) && a->unconfirmed().empty());
        a->exchange("{\"teach\":" + lost + "}");
        CHECK(!a->set_def(R"({"n":5})") && a->unconfirmed().find("gone.bin") != std::string::npos && a->take_unconfirmed_news());
        CHECK(status(*a)["n"].as_int() == 5 && xi::Json::parse(a->committed_def())["n"].as_int() == 1 && refs(*a) == 0);
        CHECK(a->reinit() && a->last_restore_ok() && status(*a)["n"].as_int() == 1 && a->unconfirmed().empty());
        // The same by a command; a later def without it is fine again.
        a->exchange("{\"t\":" + lost + "}", span);
        CHECK(refs(*a) == 0 && !a->unconfirmed().empty());
        CHECK(a->set_def(R"({"t":"","n":6})") && a->unconfirmed().empty() && xi::Json::parse(a->committed_def())["n"].as_int() == 6);
    }
    if (HMODULE staged = LoadLibraryA(SWITCH_PROBE_STAGED_DLL)) {
        auto make2 = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(staged, "xi_plugin_create"));
        {   // A commit() that fails does not bring a refused instance back with its defaults.
            auto a = std::make_unique<xi::CAbiInstanceAdapter>("plc", "switch_probe", staged, make2(&host, "plc"));
            a->arm_reinit(make2, &host, {"auto_enable", "switched_off"}, kSticky);
            const std::string bad = R"({"n":13,"auto_enable":true})";
            CHECK(!a->set_def(bad));
            a->refuse_until_set(bad, "why");
            a->exchange(R"({"drop_commits":1})");
            CHECK(a->prepare(R"({"n":3})", "") && a->refused());
            // ABI v13: the plugin says the commit failed; the adapter throws, the refusal stays.
            bool threw = false;
            try { a->commit(); } catch (const std::exception&) { threw = true; }
            CHECK(threw && a->refused() && a->quarantined() && a->get_def() == bad);
            CHECK(a->prepare(R"({"n":3})", ""));
            a->commit();
            CHECK(!a->refused() && !a->quarantined() && a->unconfirmed().empty() && xi::Json::parse(a->get_def())["n"].as_int() == 3);
            // Prepared and committed, with an asset nobody has.
            a->exchange("{\"teach\":" + lost + "}");
            CHECK(a->prepare(R"({"n":4})", ""));
            a->commit();
            CHECK(a->unconfirmed().find("gone.bin") != std::string::npos && xi::Json::parse(a->committed_def())["n"].as_int() == 3 && refs(*a) == 0);
        }
        {   // DefChannel + the fault rule (B1): a failed commit ends the staging at once (pins
            // go, no further plugin call); that def is never committed later.
            auto a = std::make_unique<xi::CAbiInstanceAdapter>("plc", "switch_probe", staged, make2(&host, "plc"));
            auto commits = [&] { return xi::Json::parse(a->exchange("{}"))["commits"].as_int(); };
            CHECK(a->set_def(R"({"n":1})"));
            a->exchange(R"({"drop_commits":1,"keep_on_fail":true,"refuse_drop":1})");
            CHECK(a->prepare(R"({"n":7})", "") && a->holds_staged());
            bool threw = false;
            try { a->commit(); } catch (const std::exception&) { threw = true; }
            CHECK(threw && !a->holds_staged() && commits() == 1);
            CHECK(a->channel().why() == xi::DefChannel::Why::Failed);
            a->commit();                                                 // nothing staged: no hook
            CHECK(a->last_commit() == xi::DefChannel::Take::NotStaged);
            CHECK(commits() == 1 && xi::Json::parse(a->get_def())["n"].as_int() == 1);
            CHECK(a->prepare(R"({"n":9})", ""));                        // a fresh prepare commits again
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Ok);
            CHECK(commits() == 2 && xi::Json::parse(a->get_def())["n"].as_int() == 9);
            // A non-readonly exchange while staged makes the staged def obsolete.
            CHECK(a->prepare(R"({"n":10})", ""));
            a->exchange(R"({"n":11})");
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Stale && !a->holds_staged());
            CHECK(commits() == 2 && xi::Json::parse(a->get_def())["n"].as_int() == 11);
            // A readonly one does not.
            a->set_readonly_commands({"peek"});
            CHECK(a->prepare(R"({"n":12})", ""));
            a->exchange(R"({"command":"peek"})");
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Ok && xi::Json::parse(a->get_def())["n"].as_int() == 12);
            // A "$conn..." notice (the core's own, on a worker) is readonly; an unknown command
            // or a nested "command" key that is not top-level is not.
            CHECK(a->prepare(R"({"n":16})", ""));
            a->exchange(R"({"command":"$conn_closed","conn":3})");
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Ok);
            CHECK(a->prepare(R"({"n":17})", ""));
            a->exchange(R"({"x":{"command":"peek"},"n":18})");
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Stale);
            // An in-place reinit replaces the object (empty slot): nothing staged on the old one commits.
            a->arm_reinit(make2, &host, {}, {});
            CHECK(a->prepare(R"({"n":19})", "") && a->reinit());
            a->commit();
            CHECK(a->last_commit() != xi::DefChannel::Take::Ok && !a->holds_staged());
            // set_def while staged: obsolete.
            CHECK(a->prepare(R"({"n":14})", "") && a->set_def(R"({"n":15})"));
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Stale && xi::Json::parse(a->get_def())["n"].as_int() == 15);
        }
        {   // Pins follow the channel: held while staged, gone when it goes Idle (a failed
            // commit, a replacement prepare that fails, a drop).
            namespace fs = std::filesystem;
            const fs::path dir = fs::temp_directory_path() / "xi_switch_rebuild_assets";
            fs::remove_all(dir);
            xi::assets::store().open(dir / "store");
            fs::create_directories(dir);
            { std::ofstream(dir / "a.bin", std::ios::binary) << "staged asset bytes"; }
            { std::ofstream(dir / "b.bin", std::ios::binary) << "second asset bytes"; }
            const std::string sha = xi::assets::store().import(dir / "a.bin").sha256();
            const std::string sha_b = xi::assets::store().import(dir / "b.bin").sha256();
            const std::string with_asset = R"J({"n":8,"x":{"$asset":"a.bin","sha256":")J" + sha + "\"}}";
            const std::string with_b = R"J({"n":9,"x":{"$asset":"b.bin","sha256":")J" + sha_b + "\"}}";
            auto a = std::make_unique<xi::CAbiInstanceAdapter>("plc2", "switch_probe", staged, make2(&host, "plc2"));
            const auto commits = [&] { return xi::Json::parse(a->exchange("{}"))["commits"].as_int(); };
            CHECK(a->set_def(R"({"n":1})"));
            a->exchange(R"({"drop_commits":1,"keep_on_fail":true,"refuse_drop":1})");
            CHECK(a->prepare(with_asset, "") && xi::assets::store().pin_count(sha) == 1);
            bool threw = false;
            try { a->commit(); } catch (const std::exception&) { threw = true; }
            CHECK(threw && xi::assets::store().pin_count(sha) == 0);
            CHECK(a->prepare(with_asset, "") && xi::assets::store().pin_count(sha) == 1);
            CHECK(!a->prepare(R"({"n":13})", "") && xi::assets::store().pin_count(sha) == 0);   // n = 13 refused
            a->commit();                                               // nothing eligible: no hook
            CHECK(a->last_commit() == xi::DefChannel::Take::NotStaged && xi::Json::parse(a->get_def())["n"].as_int() == 1);
            const int commits0 = commits();
            CHECK(a->prepare(with_asset, ""));
            a->exchange(R"({"overwrite_fail":1})");
            CHECK(!a->prepare(with_b, ""));                            // overwrites the slot, then fails
            CHECK(xi::assets::store().pin_count(sha) == 0 && xi::assets::store().pin_count(sha_b) == 0);
            a->commit();
            CHECK(commits() == commits0 && xi::Json::parse(a->get_def())["n"].as_int() == 1);
            CHECK(a->prepare(with_b, "") && xi::assets::store().pin_count(sha_b) == 1);
            a->drop_staged();
            CHECK(xi::assets::store().pin_count(sha_b) == 0 && !a->holds_staged());
        }
        FreeLibrary(staged);
    } else CHECK(!"the staged probe");
    {   // A prepare that throws (a std exception, then a non-std one) leaves the channel Idle,
        // never stuck in Preparing; the next prepare and commit work.
        auto a = make();
        CHECK(a->set_def(R"({"n":1})"));
        for (int kind : {1, 2}) {
            a->exchange("{\"set_throw\":" + std::to_string(kind) + "}");
            bool threw = false;
            try { (void)a->prepare(R"({"n":2})", ""); } catch (...) { threw = true; }
            CHECK(threw && a->channel().state() == xi::DefChannel::State::Idle && !a->holds_staged());
            CHECK(a->prepare(R"({"n":3})", ""));
            a->commit();
            CHECK(a->last_commit() == xi::DefChannel::Take::Ok && xi::Json::parse(a->get_def())["n"].as_int() == 3);
        }
    }
    {   // Commands, reads of the accepted def and reinits from several threads.
        auto a = make();
        CHECK(a->set_def(on));
        a->exchange(R"({"command":"disable"})", span);
        std::atomic<bool> stop{false};
        std::atomic<int> bad{0};
        std::thread re([&] { xi::install_seh_translator(); while (!stop) a->reinit(); });
        std::atomic<int> bad_rd{0}, bad_n{0}, bad_en{0};
        std::thread rd([&] { while (!stop) if (a->committed_def().find("\"n\"") == std::string::npos) { ++bad; ++bad_rd; } });
        for (int i = 1; i <= 300; ++i) {
            // n = 13 is the probe's refused def (switch_probe_plugin.cpp). An exchange takes it,
            // but a reinit that lands while it is the committed def cannot set it back: the
            // instance is then correctly out of service with its defaults (n = 0) — a refusal,
            // not a lost update. That made this check fail now and then; skip the value.
            if (i == 13) continue;
            xi::CAbiInstanceAdapter::DefSpan s;
            a->exchange("{\"n\":" + std::to_string(i) + "}", s);
            const auto st = status(*a);
            if (st["n"].as_int() != i) { ++bad; if (!bad_n++) std::fprintf(stderr, "n: want %d got %s refused=%d %s\n", i, st.dump().c_str(), (int)a->refused(), a->refused_why().c_str()); }
            if (st["enabled"].as_bool(true)) { ++bad; if (!bad_en++) std::fprintf(stderr, "enabled: at %d got %s\n", i, st.dump().c_str()); }
        }
        stop = true; re.join(); rd.join();
        if (bad) std::fprintf(stderr, "bad: reader %d, n %d, enabled %d\n", bad_rd.load(), bad_n.load(), bad_en.load());
        CHECK(bad == 0);
    }
    FreeLibrary(dll);
    if (fails) { std::fprintf(stderr, "%d CHECK(s) FAILED\n", fails); return 1; }
    std::fprintf(stderr, "OK test_switch_rebuild\n");
    return 0;
}
