//
// test_fault_policy.cpp — the post-fault quarantine policy (adoption-map item 14).
//
// Drives the REAL CAbiInstanceAdapter + a REAL crashing plugin (fault_plugin.dll)
// through the mechanics the fault boundary (service_sinks.cpp use_process_inline_)
// relies on, plus the health-contract overlay it drives. A hardware fault inside
// the plugin's process() propagates to the host's SEH boundary here exactly as it
// does in the backend, so the caught-fault path is genuine, not simulated.
//
// The three service-side policy branches are tiny (a switch that calls the adapter
// primitives + the health registry — see apply_on_fault_policy_ /
// apply_pending_reinit_ / quarantine_instance_); those handlers are file-static in
// the service, so this test replays that SAME logic against the real primitives to
// assert the composed behavior end to end:
//
//   * reuse  — default: nothing changes, the instance stays in service.
//   * reinit — a caught fault rebuilds the instance (new serial, dropped in-flight
//              state, restored committed config, no re-crash) and clears the health
//              overlay; N consecutive rebuild failures escalate to refuse.
//   * refuse — a caught fault quarantines the instance (fail-fast gate + health
//              failed/quarantined); re-committing config re-enables it.
//
#include <xi/xi_cabi_adapter.hpp>
#include <xi/xi_crash_dump.hpp>
#include <xi/xi_fault_policy.hpp>
#include <xi/xi_health.hpp>
#include <xi/xi_image_pool.hpp>
#include <xi/xi_pack_abi.hpp>   // install_pack_abi / pack_v1_iface (the xi.pack@1 door)
#include <xi/xi_seh.hpp>
#include <xi/xi_abi.h>

#ifdef _WIN32
  #include <windows.h>
#endif

#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>

#ifndef FAULT_PLUGIN_DLL
#define FAULT_PLUGIN_DLL "fault_plugin.dll"
#endif

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::fprintf(stderr, "\n[section] %s\n", name)

// Pull an int field out of the plugin's exchange JSON ({"serial":..,"scratch":..}).
static int jint(const std::string& s, const char* key) {
    std::string pat = std::string("\"") + key + "\"";
    auto p = s.find(pat);
    if (p == std::string::npos) return -12345;
    p = s.find(':', p);
    if (p == std::string::npos) return -12345;
    return std::atoi(s.c_str() + p + 1);
}

// One call of an SDK-trampoline plugin: "ok", "seh:<code>" or "threw:<what>".
template <class Fn>
static std::string outcome(Fn&& fn) {
    unsigned code = 0;
    try { fn(); return "ok"; }
    catch (const xi::seh_exception& e) { code = e.code; }
    catch (const std::exception& e) { return std::string("threw:") + e.what(); }
    xi::recover_seh_stack_or_die(code, "test");
    char b[32]; std::snprintf(b, sizeof(b), "seh:%08X", code);
    return b;
}

// The same failures must reach the host from a plugin built /EHa (the trampoline's
// catch sees the hardware fault) and /EHsc (it does not).
static void trampoline_faults(const char* dll_path) {
    HMODULE dll = LoadLibraryA(dll_path);
    CHECK(dll != nullptr);
    if (!dll) return;
    auto create = reinterpret_cast<void* (*)(const xi_host_api*, const char*)>(GetProcAddress(dll, "xi_plugin_create"));
    static xi_host_api host = xi::ImagePool::make_host_api();
    {
        xi::CAbiInstanceAdapter ad("t", "trampoline", dll, create(&host, "t"));
        auto arm = [&](const std::string& a) { CHECK(ad.exchange("{\"arm\":\"" + a + "\"}") == "{}"); };
        auto call = [&](const std::string& where) {
            return outcome([&] {
                if (where == "process") {
                    const xi_pack_handle h = ad.run_pack_door(XI_PACK_NULL);
                    if (h != XI_PACK_NULL) xi::pack_v1_iface()->release(h);
                } else if (where == "exchange") (void)ad.exchange("{}");
                else if (where == "set_def") CHECK(ad.set_def("{\"v\":5}"));
                else if (where == "get_def") CHECK(ad.get_def().find("\"v\"") != std::string::npos);
                else if (where == "prepare") CHECK(ad.prepare("{\"v\":6}", ""));
                else { CHECK(ad.prepare("{\"v\":7}", "")); ad.commit(); }   // v13: no commit hook without a prepare
            });
        };
        for (const char* w : {"process", "exchange", "set_def", "get_def", "prepare", "commit"}) {
            const std::string where = w;
            arm(where + ":crash");
            CHECK(call(where) == "seh:C0000005");
            CHECK(call(where) == "ok");               // one shot; nothing stale is reported
            arm(where + ":throw");
            CHECK(call(where) == "threw:deliberate " + where);
            arm(where + ":odd");
            CHECK(call(where) == "threw:non-std exception");
            CHECK(call(where) == "ok");
        }
        // The stack guard page is usable again after each overflow.
        for (int i = 0; i < 2; ++i) { arm("process:overflow"); CHECK(call("process") == "seh:C00000FD"); }
        // A plain failure value is no fault.
        CHECK(!ad.set_def("{\"v\":-1}"));
        CHECK(ad.exchange("{\"empty\":true}") == "{}");
        // The load / reload paths go on: false + the last accepted def.
        CHECK(ad.set_def("{\"v\":9}"));
        arm("set_def:crash");
        CHECK(!xi::set_def_quiet(ad, "{\"v\":10}"));
        arm("get_def:throw");
        CHECK(xi::def_to_carry(ad) == "{\"v\":9}");
    }
    FreeLibrary(dll);
}

// Run one pack-door call; returns true if it faulted (caught at the SEH boundary,
// exactly as use_process_inline_ does). THE CUT (v12): the data plane is the
// xi.pack@1 door — an armed fault fires inside run_pack_door under the host's SEH
// boundary exactly as the old Record process() did. The output pack is ignored.
static bool process_caught_fault(xi::CAbiInstanceAdapter& ad) {
    bool faulted = false;
    try {
        xi_pack_handle out = ad.run_pack_door(XI_PACK_NULL);
        if (out != XI_PACK_NULL) xi::pack_v1_iface()->release(out);
    } catch (const xi::seh_exception&) {
        faulted = true;
    }
    return faulted;
}

// Like process_caught_fault but reports the SEH code (0 = no fault) so a test can
// assert the fault CLASS, not just that something faulted.
static unsigned process_seh_code(xi::CAbiInstanceAdapter& ad) {
    unsigned code = 0;
    try {
        xi_pack_handle out = ad.run_pack_door(XI_PACK_NULL);
        if (out != XI_PACK_NULL) xi::pack_v1_iface()->release(out);
    } catch (const xi::seh_exception& e) {
        code = e.code;
    }
    return code;
}

int main() {
    std::printf("[test] item 14 — post-fault quarantine policy\n");
    xi::install_seh_translator();   // this thread's SEH → catchable seh_exception

    HMODULE dll = LoadLibraryA(FAULT_PLUGIN_DLL);
    if (!dll) {
        std::fprintf(stderr, "FAIL: LoadLibrary(%s) err %lu\n", FAULT_PLUGIN_DLL, GetLastError());
        return 1;
    }
    auto create = reinterpret_cast<xi::PluginInfo::CFactoryFn>(
        GetProcAddress(dll, "xi_plugin_create"));
    auto create_null = reinterpret_cast<xi::PluginInfo::CFactoryFn>(
        GetProcAddress(dll, "xi_plugin_create_null"));
    CHECK(create && create_null);
    if (!create) { FreeLibrary(dll); return 1; }
    static xi_host_api host = xi::ImagePool::make_host_api();
    xi::install_pack_abi();   // publish the xi.pack@1 builder the door plane needs

    // Build a live adapter over a fresh plugin instance, wired like the PM does.
    auto make_adapter = [&](const char* name, xi::OnFault policy) {
        void* raw = create(&host, name);
        auto* ad = new xi::CAbiInstanceAdapter(name, "fault_plugin", dll, raw,
                                               /*reentrant=*/false, /*max_conc=*/0);
        ad->set_on_fault(policy);
        ad->arm_reinit(create, &host);
        return ad;
    };

    xi::crash::reserve_fault_stack();   // as every backend thread that enters plugins does
    SECTION("SDK trampolines: faults reach the host from /EHa and /EHsc plugins");
    trampoline_faults(TRAMPOLINE_EHA_DLL);
    trampoline_faults(TRAMPOLINE_EHSC_DLL);

    // -----------------------------------------------------------------------
    SECTION("policy vocabulary parses + names round-trip");
    CHECK(xi::parse_on_fault("reuse")  == xi::OnFault::Reuse);
    CHECK(xi::parse_on_fault("reinit") == xi::OnFault::Reinit);
    CHECK(xi::parse_on_fault("refuse") == xi::OnFault::Refuse);
    CHECK(xi::parse_on_fault("")       == xi::OnFault::Reuse);   // absent → default
    CHECK(xi::parse_on_fault("bogus", xi::OnFault::Refuse) == xi::OnFault::Refuse); // typo → caller default
    CHECK(std::string(xi::on_fault_name(xi::OnFault::Reinit)) == "reinit");
    CHECK(xi::kReinitEscalateAfter >= 1);

    // -----------------------------------------------------------------------
    SECTION("reuse (default): a caught fault leaves the instance in service");
    {
        xi::CAbiInstanceAdapter* ad = make_adapter("reuse0", xi::OnFault::Reuse);
        ad->exchange("{\"command\":\"arm_crash\"}");
        CHECK(process_caught_fault(*ad));       // it faulted, and we caught it
        // reuse policy: no rebuild requested, not quarantined — same instance stays.
        CHECK(!ad->reinit_pending());
        CHECK(!ad->quarantined());
        delete ad;
    }

    // -----------------------------------------------------------------------
    SECTION("reinit: a caught fault rebuilds the instance (drops in-flight state, "
            "restores committed config, no re-crash)");
    {
        xi::CAbiInstanceAdapter* ad = make_adapter("reinit0", xi::OnFault::Reinit);
        ad->set_def("{\"value\":5}");           // committed config = value 5
        ad->exchange("{\"command\":\"bump\"}"); // in-flight scratch = 1
        std::string before = ad->exchange("{\"command\":\"stats\"}");
        int serial0 = jint(before, "serial");
        CHECK(jint(before, "value") == 5);
        CHECK(jint(before, "scratch") == 1);

        ad->exchange("{\"command\":\"arm_crash\"}");
        CHECK(process_caught_fault(*ad));
        // Policy (reinit): request a rebuild before next use.
        CHECK(ad->on_fault() == xi::OnFault::Reinit);
        ad->request_reinit();
        CHECK(ad->reinit_pending());

        // apply_pending_reinit_: rebuild succeeds → overlay clears, counter resets.
        bool ok = ad->reinit();
        CHECK(ok);
        CHECK(!ad->reinit_pending());           // reinit() consumes the request
        ad->reset_reinit_fails();

        std::string after = ad->exchange("{\"command\":\"stats\"}");
        CHECK(jint(after, "serial") != serial0);   // a genuinely NEW instance
        CHECK(jint(after, "value") == 5);          // committed config restored
        CHECK(jint(after, "scratch") == 0);        // in-flight state dropped
        CHECK(jint(after, "armed") == 0);          // crash arming dropped
        CHECK(!process_caught_fault(*ad));         // rebuilt instance no longer crashes
        delete ad;
    }

    // -----------------------------------------------------------------------
    SECTION("reinit escalates to refuse after kReinitEscalateAfter failures");
    {
        xi::CAbiInstanceAdapter* ad = make_adapter("reinit_fail0", xi::OnFault::Reinit);
        ad->arm_reinit(create_null, &host);     // every rebuild now FAILS (factory → null)
        for (int attempt = 1; attempt <= xi::kReinitEscalateAfter; ++attempt) {
            CHECK(!ad->quarantined());           // not yet pulled from service
            ad->request_reinit();
            // apply_pending_reinit_: a failed rebuild bumps the counter; the Nth
            // failure escalates to refuse (quarantine).
            bool ok = ad->reinit();
            CHECK(!ok);
            if (ad->note_reinit_fail() >= xi::kReinitEscalateAfter)
                ad->set_quarantined(true);
        }
        CHECK(ad->quarantined());                // escalated to refuse
        delete ad;
    }

    // -----------------------------------------------------------------------
    SECTION("refuse: a caught fault quarantines (fail-fast gate + health "
            "failed/quarantined); re-committing config re-enables");
    {
        auto& H = xi::health();
        H.reset_for_test();
        H.set_state(xi::SysState::Running);

        xi::CAbiInstanceAdapter* ad = make_adapter("refuse0", xi::OnFault::Refuse);
        ad->exchange("{\"command\":\"arm_crash\"}");
        CHECK(process_caught_fault(*ad));
        // Policy (refuse): quarantine now — set the fail-fast gate + mark the health
        // contract failed/quarantined (quarantine_instance_).
        CHECK(ad->on_fault() == xi::OnFault::Refuse);
        ad->set_quarantined(true);
        H.mark_instance_fault("refuse0", xi::CompHealth::Failed, xi::kReasonQuarantined);

        // The fail-fast gate use_process_inline_ reads: quarantined() is true, so a
        // subsequent call returns the structured refuse (rc -3) WITHOUT entering
        // plugin code — which is why a quarantined instance can't re-crash.
        CHECK(ad->quarantined());
        { xi::CompHealth h; std::string r; int64_t s = 0;
          CHECK(H.instance_fault("refuse0", h, r, s));
          CHECK(h == xi::CompHealth::Failed);
          CHECK(r == "quarantined"); }
        CHECK(H.state() == xi::SysState::Degraded);   // a quarantined component ⇒ degraded top

        // Re-enable surface: re-committing config (set_inst_state Active) lifts the
        // gate + clears the overlay.
        ad->set_quarantined(false);
        ad->reset_reinit_fails();
        H.clear_instance_degraded("refuse0");
        CHECK(!ad->quarantined());
        CHECK(H.state() == xi::SysState::Running);
        { xi::CompHealth h; std::string r; int64_t s = 0;
          CHECK(!H.instance_fault("refuse0", h, r, s)); }
        delete ad;
    }

    // -----------------------------------------------------------------------
    SECTION("stack overflow: caught + classified, guard page restored (_resetstkoflw), "
            "worker survives a subsequent deep call, second overflow still faults cleanly");
    {
        // Mirror a lane worker: reserve stack headroom so the SE translator can run
        // after the overflow, exactly as reserve_fault_stack() does at dispatch-thread
        // entry (service_dispatch.cpp). Without it the translator has no stack.
        xi::crash::reserve_fault_stack();

        xi::CAbiInstanceAdapter* ad = make_adapter("stk0", xi::OnFault::Reuse);

        // (a) an armed process() overflows the stack; the hardware fault reaches the
        //     host SEH boundary and is classified as STACK_OVERFLOW (0xC00000FD).
        ad->exchange("{\"command\":\"arm_stkoflw\"}");
        unsigned code1 = process_seh_code(*ad);
        CHECK(code1 == xi::kStackOverflowCode);

        // The worker thread survived the throw, but the overflow consumed its stack
        // guard page. Restore it — this is exactly what the host's surviving catch
        // sites now call (xi::recover_seh_stack). Returns true when the page is re-armed.
        CHECK(xi::recover_seh_stack(code1));

        // (b) a subsequent deep-but-SAFE recursion on the SAME thread completes and
        //     returns the right checksum — proof the stack is healthy again (kDeepDepth
        //     is 512 in fault_plugin.cpp; 512*513/2 == 131328).
        ad->exchange("{\"command\":\"deep\"}");
        CHECK(process_seh_code(*ad) == 0);                 // no fault
        std::string st = ad->exchange("{\"command\":\"stats\"}");
        CHECK(jint(st, "deep_result") == 512 * 513 / 2);

        // (c) a SECOND overflow still faults CLEANLY as STACK_OVERFLOW — proof the guard
        //     page was genuinely re-armed by (a)'s reset. Without the reset a second
        //     overflow would not fault cleanly (it would AV / kill the process). Recover
        //     again so the thread is left healthy for the rest of the test process.
        ad->exchange("{\"command\":\"arm_stkoflw\"}");
        CHECK(process_seh_code(*ad) == xi::kStackOverflowCode);
        CHECK(xi::recover_seh_stack(xi::kStackOverflowCode));

        delete ad;
    }

    FreeLibrary(dll);
    if (g_failures) { std::fprintf(stderr, "\n%d CHECK(s) FAILED\n", g_failures); return 1; }
    std::printf("\nALL TESTS PASSED\n");
    return 0;
}
