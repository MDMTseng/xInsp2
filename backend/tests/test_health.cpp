//
// test_health.cpp — the core-owned health/state contract (adoption-map item 10 /
// triage Bucket E). Design: docs/new_gen/04-health-contract.md.
//
// Drives xi::HealthRegistry through its state machine the way the real lifecycle
// paths do (open→loaded, start→running, caught fault→degraded, recover→running,
// stop→draining→loaded, fatal→fault) and asserts:
//
//   1. Every documented transition lands in the right state and emits exactly one
//      health_changed event; no-op transitions coalesce (no event).
//   2. running ⇄ degraded is DERIVED: a runtime fault (instance overlay or a
//      failed script) auto-flips running→degraded; clearing it flips back. Off the
//      running/degraded states the derivation does NOT fire (a fault outside a run
//      records the component but leaves the top state where it was).
//   3. The wire shapes: health_changed events and append_component() output PARSE
//      as JSON and carry the documented keys/values against schema xi.health/1.
//
// Like test_metrics this asserts the machine MOVES + the shape is right; it needs
// no backend/toolchain — the registry is header-only.
//
#include <xi/xi_health.hpp>
#include <xi/xi_health_mirror.hpp>
#include "yyjson.h"

#include <atomic>
#include <chrono>
#include <vector>
#include <filesystem>
#include <fstream>
#include <mutex>
#include <sstream>
#include <string>
#include <random>
#include <thread>
#include <vector>
#include <cstdio>

static int fails = 0;
#define CHECK(expr)                                                     \
    do {                                                                \
        if (!(expr)) {                                                  \
            std::fprintf(stderr, "FAIL %s:%d: %s\n",                    \
                __FILE__, __LINE__, #expr);                             \
            ++fails;                                                    \
        }                                                               \
    } while (0)
#define SECTION(name) std::fprintf(stderr, "\n[section] %s\n", name)

// --- captured events --------------------------------------------------------
static std::mutex g_mu;
static std::vector<std::string> g_events;

static void reset_events() { std::lock_guard<std::mutex> lk(g_mu); g_events.clear(); }
static size_t event_count() { std::lock_guard<std::mutex> lk(g_mu); return g_events.size(); }
static std::string last_event() {
    std::lock_guard<std::mutex> lk(g_mu);
    return g_events.empty() ? std::string() : g_events.back();
}

// Pull a string field out of a parsed event's `data` object.
static std::string data_str(const std::string& ev, const char* key) {
    yyjson_doc* d = yyjson_read(ev.data(), ev.size(), 0);
    if (!d) return "<unparseable>";
    yyjson_val* root = yyjson_doc_get_root(d);
    yyjson_val* data = yyjson_obj_get(root, "data");
    yyjson_val* v = data ? yyjson_obj_get(data, key) : nullptr;
    std::string out = (v && yyjson_is_str(v)) ? yyjson_get_str(v) : std::string("<missing>");
    yyjson_doc_free(d);
    return out;
}

// Pull data.component.<key> (empty string if no component object).
static std::string comp_str(const std::string& ev, const char* key) {
    yyjson_doc* d = yyjson_read(ev.data(), ev.size(), 0);
    if (!d) return "<unparseable>";
    yyjson_val* root = yyjson_doc_get_root(d);
    yyjson_val* data = yyjson_obj_get(root, "data");
    yyjson_val* comp = data ? yyjson_obj_get(data, "component") : nullptr;
    yyjson_val* v = comp ? yyjson_obj_get(comp, key) : nullptr;
    std::string out = (v && yyjson_is_str(v)) ? yyjson_get_str(v) : std::string();
    yyjson_doc_free(d);
    return out;
}

static bool has_component(const std::string& ev) {
    yyjson_doc* d = yyjson_read(ev.data(), ev.size(), 0);
    if (!d) return false;
    yyjson_val* root = yyjson_doc_get_root(d);
    yyjson_val* data = yyjson_obj_get(root, "data");
    bool has = data && yyjson_obj_get(data, "component");
    yyjson_doc_free(d);
    return has;
}

int main() {
    using xi::health;
    using xi::SysState;
    using xi::CompHealth;

    auto& H = health();
    H.set_notifier([](const std::string& ev) {
        std::lock_guard<std::mutex> lk(g_mu);
        g_events.push_back(ev);
    });
    H.reset_for_test();
    // The sections below assert one record/event per change; the coalescing
    // window has its own section at the end.
    H.set_publish_window_ms(0);

    // ---------------------------------------------------------------------
    SECTION("boot → project_loaded → running");
    reset_events();
    CHECK(H.state() == SysState::Boot);

    CHECK(H.set_state(SysState::ProjectLoaded));           // open_project
    CHECK(H.state() == SysState::ProjectLoaded);
    CHECK(event_count() == 1);
    CHECK(data_str(last_event(), "state") == "project_loaded");
    CHECK(data_str(last_event(), "schema") == "xi.health/1");
    CHECK(!has_component(last_event()));                    // pure state transition

    CHECK(H.set_state(SysState::Running));                 // start
    CHECK(H.state() == SysState::Running);
    CHECK(event_count() == 2);
    CHECK(data_str(last_event(), "state") == "running");

    // ---------------------------------------------------------------------
    SECTION("running → degraded is DERIVED from a caught instance fault");
    reset_events();
    H.mark_instance_fault("cam0", CompHealth::Degraded, xi::kReasonPluginFault);   // SEH catch path
    CHECK(H.state() == SysState::Degraded);                 // auto-flip
    CHECK(event_count() == 1);
    CHECK(data_str(last_event(), "state") == "degraded");
    CHECK(has_component(last_event()));
    CHECK(comp_str(last_event(), "kind") == "instance");
    CHECK(comp_str(last_event(), "name") == "cam0");
    CHECK(comp_str(last_event(), "health") == "degraded");
    CHECK(comp_str(last_event(), "reason_code") == "plugin_fault");

    // Coalesce: same fault again → no event, still degraded.
    reset_events();
    H.mark_instance_fault("cam0", CompHealth::Degraded, xi::kReasonPluginFault);
    CHECK(event_count() == 0);
    CHECK(H.state() == SysState::Degraded);

    // Overlay is readable for the get_health merge.
    { std::string r; int64_t s = 0; CompHealth h;
      CHECK(H.instance_fault("cam0", h, r, s));
      CHECK(r == "plugin_fault"); }

    // ---------------------------------------------------------------------
    SECTION("degraded → running when the fault clears");
    reset_events();
    CHECK(H.clear_instance_degraded("cam0"));
    CHECK(H.state() == SysState::Running);                  // auto-flip back
    CHECK(event_count() == 1);
    CHECK(data_str(last_event(), "state") == "running");
    { std::string r; int64_t s = 0; CompHealth h; CHECK(!H.instance_fault("cam0", h, r, s)); }
    // Clearing a non-degraded instance is a no-op (no event).
    reset_events();
    CHECK(!H.clear_instance_degraded("cam0"));
    CHECK(event_count() == 0);

    // ---------------------------------------------------------------------
    SECTION("item 14: on_fault=refuse marks the overlay failed/quarantined");
    reset_events();
    CHECK(H.state() == SysState::Running);
    // A quarantine is a runtime-fault overlay at CompHealth::Failed (pulled from
    // service), distinct from the `degraded` (kept in service) crash overlay.
    H.mark_instance_fault("sink0", CompHealth::Failed, xi::kReasonQuarantined);
    CHECK(H.state() == SysState::Degraded);                 // any overlay ⇒ degraded top
    CHECK(event_count() == 1);
    CHECK(comp_str(last_event(), "kind") == "instance");
    CHECK(comp_str(last_event(), "name") == "sink0");
    CHECK(comp_str(last_event(), "health") == "failed");
    CHECK(comp_str(last_event(), "reason_code") == "quarantined");
    // instance_fault surfaces the health level for the get_health merge.
    { xi::CompHealth h; std::string r; int64_t s = 0;
      CHECK(H.instance_fault("sink0", h, r, s));
      CHECK(h == CompHealth::Failed);
      CHECK(r == "quarantined"); }
    // A later crash on a quarantined instance does NOT downgrade the quarantine
    // (the adapter stays gated — P2a review #12); re-enable clears it to running.
    reset_events();
    H.mark_instance_fault("sink0", CompHealth::Degraded, xi::kReasonPluginFault);
    CHECK(event_count() == 0);
    { xi::CompHealth h; std::string r; int64_t s = 0;
      CHECK(H.instance_fault("sink0", h, r, s)); CHECK(r == "quarantined"); }
    CHECK(H.clear_instance_degraded("sink0"));
    CHECK(H.state() == SysState::Running);

    // ---------------------------------------------------------------------
    SECTION("a failed script also drives running → degraded → running");
    reset_events();
    H.set_script(CompHealth::Failed, xi::kReasonCompileError, "inspect.cpp");
    CHECK(H.state() == SysState::Degraded);
    CHECK(comp_str(last_event(), "kind") == "script");
    CHECK(comp_str(last_event(), "health") == "failed");
    CHECK(comp_str(last_event(), "reason_code") == "compile_error");
    H.set_script(CompHealth::Ok, "", "inspect.cpp");
    CHECK(H.state() == SysState::Running);
    { std::string n, r; CompHealth h; int64_t s = 0;
      CHECK(H.script_snapshot(n, h, r, s));
      CHECK(n == "inspect.cpp"); CHECK(h == CompHealth::Ok); }

    // ---------------------------------------------------------------------
    SECTION("stop: running → draining → project_loaded");
    reset_events();
    CHECK(H.set_state(SysState::Draining));
    CHECK(data_str(last_event(), "state") == "draining");
    CHECK(H.set_state(SysState::ProjectLoaded));
    CHECK(H.state() == SysState::ProjectLoaded);
    CHECK(event_count() == 2);

    // ---------------------------------------------------------------------
    SECTION("a fault OUTSIDE running records the component but does NOT flip state");
    reset_events();
    CHECK(H.state() == SysState::ProjectLoaded);
    H.mark_instance_fault("cam1", CompHealth::Degraded, xi::kReasonPluginFault);
    CHECK(H.state() == SysState::ProjectLoaded);            // no derivation off-run
    CHECK(has_component(last_event()));
    CHECK(comp_str(last_event(), "name") == "cam1");
    H.clear_all_instance_degraded();

    // ---------------------------------------------------------------------
    SECTION("close → boot; watchdog → fault; coalesce");
    reset_events();
    CHECK(H.set_state(SysState::Boot));                    // close_project
    CHECK(H.state() == SysState::Boot);
    // Coalesce a no-op transition.
    reset_events();
    CHECK(!H.set_state(SysState::Boot));
    CHECK(event_count() == 0);
    CHECK(H.set_state(SysState::Fault));                   // watchdog hard trip
    CHECK(data_str(last_event(), "state") == "fault");

    // ---------------------------------------------------------------------
    // The FE mirror: mirror_json()/mirror_snapshot() project the TOP-LEVEL health
    // (state + since_ms + last_reason) into the tiny file the FE polls — the FE
    // can't call get_health without stealing the single WS client slot. last_reason
    // carries the reason that drove the last non-ok state, and clears on a clean
    // return to running/loaded/boot.
    SECTION("FE mirror: state + last_reason projection");
    {
        H.reset_for_test();
        // Clean boot: state=boot, no reason.
        std::string mstate, mreason; int64_t msince = 0;
        H.mirror_snapshot(mstate, msince, mreason);
        CHECK(mstate == "boot");
        CHECK(mreason.empty());

        // Drive to running, then a caught fault -> degraded carries the reason.
        H.set_state(SysState::ProjectLoaded);
        H.set_state(SysState::Running);
        H.mirror_snapshot(mstate, msince, mreason);
        CHECK(mstate == "running");
        CHECK(mreason.empty());   // clean running clears any prior reason

        H.mark_instance_fault("cam0", CompHealth::Degraded, xi::kReasonPluginFault);
        H.mirror_snapshot(mstate, msince, mreason);
        CHECK(mstate == "degraded");
        CHECK(mreason == "plugin_fault");   // the fault reason is mirrored

        // The JSON form parses and carries the same fields.
        {
            std::string mj = H.mirror_json();
            yyjson_doc* d = yyjson_read(mj.data(), mj.size(), 0);
            CHECK(d != nullptr);
            if (d) {
                yyjson_val* r = yyjson_doc_get_root(d);
                CHECK(std::string(yyjson_get_str(yyjson_obj_get(r, "state"))) == "degraded");
                CHECK(std::string(yyjson_get_str(yyjson_obj_get(r, "last_reason"))) == "plugin_fault");
                CHECK(yyjson_is_int(yyjson_obj_get(r, "since_ms")));
                CHECK(yyjson_is_int(yyjson_obj_get(r, "ts_ms")));
                yyjson_doc_free(d);
            }
        }

        // Clearing the fault flips back to running AND clears the reason.
        H.clear_instance_degraded("cam0");
        H.mirror_snapshot(mstate, msince, mreason);
        CHECK(mstate == "running");
        CHECK(mreason.empty());

        // A watchdog hard trip -> fault carries watchdog_trip even with no component.
        H.set_state(SysState::Fault);
        H.mirror_snapshot(mstate, msince, mreason);
        CHECK(mstate == "fault");
        CHECK(mreason == "watchdog_trip");
    }

    // ---------------------------------------------------------------------
    SECTION("append_component() wire shape");
    {
        std::string out;
        xi::HealthRegistry::append_component(out, xi::kKindSource, "cam0",
                                             CompHealth::Ok, "", 1234,
                                             ",\"last_emit_age_ms\":41");
        yyjson_doc* d = yyjson_read(out.data(), out.size(), 0);
        CHECK(d != nullptr);
        if (d) {
            yyjson_val* r = yyjson_doc_get_root(d);
            CHECK(std::string(yyjson_get_str(yyjson_obj_get(r, "kind"))) == "source");
            CHECK(std::string(yyjson_get_str(yyjson_obj_get(r, "name"))) == "cam0");
            CHECK(std::string(yyjson_get_str(yyjson_obj_get(r, "health"))) == "ok");
            CHECK(yyjson_get_sint(yyjson_obj_get(r, "since_ms")) == 1234);
            CHECK(yyjson_get_sint(yyjson_obj_get(r, "last_emit_age_ms")) == 41);
            yyjson_doc_free(d);
        }
    }

    // ---------------------------------------------------------------------
    SECTION("name escaping in the component/event JSON stays valid");
    {
        H.reset_for_test();
        H.set_state(SysState::Running);
        reset_events();
        H.mark_instance_fault("weird\"name\\with\ttabs", CompHealth::Degraded, xi::kReasonPluginFault);
        // The emitted event must still parse.
        yyjson_doc* d = yyjson_read(last_event().data(), last_event().size(), 0);
        CHECK(d != nullptr);
        if (d) {
            CHECK(comp_str(last_event(), "name") == std::string("weird\"name\\with\ttabs"));
            yyjson_doc_free(d);
        }
    }

    // ---------------------------------------------------------------------
    // F3 regression: the FE health-mirror write must NEVER expose a torn/empty
    // file, even when many threads write it concurrently. The real notifier fires
    // with HealthRegistry::mu_ released, so two workers faulting different
    // instances can land in the writer at once; the writer's function-static mutex
    // + atomic_write must keep the canonical file always-complete. A concurrent
    // reader polling the file (like the FE supervisor) must always parse valid JSON.
    SECTION("F3: concurrent health-mirror writes never tear the file");
    {
        namespace fs = std::filesystem;
        // Per process: parallel runs of this test must not share the file.
        fs::path dir = fs::temp_directory_path() /
            ("xinsp_health_mirror_test_" + std::to_string(std::random_device{}()));
        std::error_code ec; fs::create_directories(dir, ec);
        fs::path mirror = dir / "health.json";
        fs::remove(mirror, ec);

        constexpr int kWriters = 8;
        constexpr int kIters   = 400;
        std::atomic<bool> go{false};
        std::atomic<bool> stop{false};
        std::atomic<int>  torn{0};      // reader saw an unparseable/empty file
        std::atomic<int>  reads{0};

        // Each writer emits a DISTINCT, differently-sized valid JSON payload so a
        // clobbered/interleaved write would produce invalid JSON a reader can catch.
        auto writer = [&](int id) {
            while (!go.load()) std::this_thread::yield();
            for (int i = 0; i < kIters; ++i) {
                std::ostringstream js;
                js << "{\"state\":\"degraded\",\"writer\":" << id
                   << ",\"iter\":" << i
                   << ",\"pad\":\"" << std::string((size_t)(id * 37 + i % 53), 'x')
                   << "\"}";
                xi::write_health_mirror_file(mirror.string(), js.str());
            }
        };
        // The reader models the FE supervisor: it opens the canonical path and
        // parses it. It must see a whole JSON object every time — never empty,
        // never truncated. (An absent file before the first write is skipped.)
        auto reader = [&]() {
            while (!go.load()) std::this_thread::yield();
            while (!stop.load()) {
                std::ifstream f(mirror, std::ios::binary);
                if (!f) continue;
                std::string s((std::istreambuf_iterator<char>(f)),
                              std::istreambuf_iterator<char>());
                if (s.empty()) continue;   // between remove and first write
                reads.fetch_add(1);
                yyjson_doc* d = yyjson_read(s.data(), s.size(), 0);
                if (!d || !yyjson_is_obj(yyjson_doc_get_root(d))) {
                    torn.fetch_add(1);
                }
                if (d) yyjson_doc_free(d);
            }
        };

        std::vector<std::thread> ts;
        for (int i = 0; i < kWriters; ++i) ts.emplace_back(writer, i);
        std::thread rd(reader);
        std::thread rd2(reader);
        go.store(true);
        for (auto& t : ts) t.join();
        stop.store(true);
        rd.join(); rd2.join();

        // The file must end complete and valid too.
        std::ifstream f(mirror, std::ios::binary);
        std::string s((std::istreambuf_iterator<char>(f)),
                      std::istreambuf_iterator<char>());
        yyjson_doc* d = yyjson_read(s.data(), s.size(), 0);
        CHECK(d != nullptr);
        CHECK(d && yyjson_is_obj(yyjson_doc_get_root(d)));
        if (d) yyjson_doc_free(d);

        CHECK(torn.load() == 0);         // <-- the F3 assertion: no torn read, ever
        CHECK(reads.load() > 0);         // the reader actually observed the file
        std::fprintf(stderr, "[F3] %d reads, %d torn\n", reads.load(), torn.load());
        fs::remove_all(dir, ec);
    }

    // ---------------------------------------------------------------------
    // P2a instance state rows (production-ready-core §1.1).
    {
        using xi::Service; using xi::Lifecycle;
        std::vector<std::string> rows;
        std::mutex rmu;
        H.reset_for_test();
        H.set_row_notifier([&](const std::string& r) { std::lock_guard<std::mutex> lk(rmu); rows.push_back(r); });
        auto nrows = [&] { std::lock_guard<std::mutex> lk(rmu); return rows.size(); };
        auto last_row = [&] { std::lock_guard<std::mutex> lk(rmu); return rows.empty() ? std::string() : rows.back(); };
        auto row_str = [&](const char* k) {
            std::string r = last_row();
            yyjson_doc* d = yyjson_read(r.data(), r.size(), 0);
            if (!d) return std::string("<unparseable>");
            yyjson_val* v = yyjson_obj_get(yyjson_doc_get_root(d), k);
            std::string o = v && yyjson_is_str(v) ? yyjson_get_str(v) : (v && yyjson_is_true(v) ? "true" : "<missing>");
            yyjson_doc_free(d);
            return o;
        };
        H.set_state(SysState::ProjectLoaded);
        H.set_state(SysState::Running);

        SECTION("P2a: lifecycle rows journal every change, no health_changed for lifecycle-only");
        reset_events();
        H.set_lifecycle("cam", Lifecycle::Starting);
        CHECK(nrows() == 1);
        CHECK(row_str("lifecycle") == "starting");
        CHECK(row_str("service") == "ok");
        CHECK(event_count() == 0);
        H.set_lifecycle("cam", Lifecycle::Ready);
        CHECK(nrows() == 2);
        H.set_lifecycle("cam", Lifecycle::Ready);      // coalesced
        CHECK(nrows() == 2);

        SECTION("P2a: plugin report -> origin plugin, legacy health derived, coalescing");
        reset_events();
        CHECK(H.plugin_report("cam", Service::Unavailable, "link_down", "unplugged"));
        CHECK(row_str("service") == "unavailable");
        CHECK(row_str("origin") == "plugin");
        CHECK(row_str("reason_code") == "link_down");
        CHECK(row_str("detail") == "unplugged");
        CHECK(row_str("health") == "failed");
        CHECK(H.state() == SysState::Degraded);
        CHECK(event_count() == 1);
        CHECK(comp_str(last_event(), "health") == "failed");
        size_t before = nrows();
        CHECK(!H.plugin_report("cam", Service::Unavailable, "link_down", "unplugged"));   // repeat
        CHECK(nrows() == before);
        CHECK(event_count() == 1);

        SECTION("P2a: worst wins; tie goes to core; plugin cannot clear a core overlay");
        H.plugin_report("cam", Service::Degraded, "link_slow", "");
        H.mark_instance_fault("cam", CompHealth::Failed, xi::kReasonQuarantined);   // core: unavailable
        { xi::HealthRegistry::RowView v; CHECK(H.row("cam", v));
          CHECK(v.service == Service::Unavailable); CHECK(v.origin_core); CHECK(v.reason == "quarantined"); }
        H.plugin_report("cam", Service::Ok, "", "");          // plugin says ok
        { xi::HealthRegistry::RowView v; H.row("cam", v);
          CHECK(v.service == Service::Unavailable); CHECK(v.origin_core); }
        H.plugin_report("cam", Service::Unavailable, "link_down", "");   // tie -> core
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.origin_core); CHECK(v.reason == "quarantined"); }
        H.clear_instance_degraded("cam");                    // core remedy (commit/reinit)
        { xi::HealthRegistry::RowView v; H.row("cam", v);
          CHECK(v.service == Service::Unavailable); CHECK(!v.origin_core); CHECK(v.reason == "link_down"); }
        H.mark_instance_fault("cam", CompHealth::Degraded, xi::kReasonPluginFault);   // core milder than plugin
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(!v.origin_core); CHECK(v.service == Service::Unavailable); }
        H.plugin_report("cam", Service::Ok, "", "");
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.origin_core); CHECK(v.reason == "plugin_fault");
          CHECK(v.service == Service::Degraded); }
        H.clear_instance_degraded("cam");
        CHECK(H.state() == SysState::Running);

        SECTION("P2a: custom token");
        before = nrows();
        CHECK(H.plugin_set_custom("cam", "homing"));
        CHECK(row_str("custom") == "homing");
        CHECK(!H.plugin_set_custom("cam", "homing"));
        CHECK(nrows() == before + 1);
        H.plugin_set_custom("cam", "");
        CHECK(row_str("custom") == "");

        SECTION("P2a: tokens: unknown/stale -> -1, bound -> applied, bad service -> -2");
        CHECK(H.token_report(0, 1, "x", "") == -1);
        CHECK(H.token_report(7, 1, "x", "") == -1);           // never bound
        H.bind_token(42, "cam");                               // adapter adopted id 42
        CHECK(H.token_report(42, 9, "x", "") == -2);
        CHECK(H.token_report(42, 1, "link_slow", "") == 0);
        CHECK(row_str("reason_code") == "link_slow");
        CHECK(H.token_report(42, 1, "link_slow", "") == 0);   // coalesced repeat
        CHECK(H.token_set_custom(42, "calibrating") == 0);
        CHECK(row_str("custom") == "calibrating");
        H.forget_token(42);                                    // adapter dtor
        CHECK(H.token_report(42, 0, "", "") == -1);
        CHECK(H.token_set_custom(42, "") == -1);
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.reason == "link_slow"); }   // no effect
        H.plugin_report("cam", Service::Ok, "", "");
        H.plugin_set_custom("cam", "");

        SECTION("P2a: fault_streak off/on + raise never masks a stronger core value");
        {
            xi::FaultStreak off;                // n == 0: callers never call note()
            CHECK(off.n == 0);
            xi::FaultStreak fs; fs.n = 3;
            CHECK(fs.note(true) == 0); CHECK(fs.note(true) == 0);
            CHECK(fs.note(true) == 1);           // latch edge at N
            CHECK(fs.note(true) == 0);           // stays latched, no repeat edge
            CHECK(fs.note(false) == -1);         // clear edge
            CHECK(fs.note(false) == 0);
            CHECK(fs.note(true) == 0); CHECK(fs.note(false) == 0);   // short streak: no edges
        }
        H.plugin_report("cam", Service::Ok, "", "");
        H.raise_core_service("cam", Service::Degraded, xi::kReasonFaultStreak);
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.reason == "fault_streak"); }
        CHECK(H.state() == SysState::Degraded);
        CHECK(H.clear_core_if("cam", xi::kReasonFaultStreak));
        CHECK(H.state() == SysState::Running);
        H.mark_instance_fault("cam", CompHealth::Failed, xi::kReasonQuarantined);
        H.raise_core_service("cam", Service::Degraded, xi::kReasonFaultStreak);
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.reason == "quarantined"); }
        CHECK(!H.clear_core_if("cam", xi::kReasonFaultStreak));
        H.clear_instance_degraded("cam");

        SECTION("P2a: prepare_failed does not drive running -> degraded; remove_row emits removed");
        H.set_core_service("cam", Service::Fault, xi::kReasonPrepareFailed);
        CHECK(H.state() == SysState::Running);
        CHECK(row_str("service") == "fault");
        SECTION("an instance that does not run at all does, whatever the order");
        H.set_core_service("cam", Service::Fault, xi::kReasonPrepareFailed, true);
        CHECK(H.state() == SysState::Degraded);
        H.set_core_service("cam", Service::Fault, xi::kReasonPrepareFailed);          // told again without saying it
        CHECK(H.state() == SysState::Degraded);
        CHECK(comp_str(last_event(), "reason_code") == "prepare_failed");
        { std::string st, why; int64_t since; H.mirror_snapshot(st, since, why); CHECK(st == "degraded" && why == "prepare_failed"); }
        CHECK(H.mirror_json().find("\"component\":\"cam\"") != std::string::npos);
        H.clear_instance_degraded("cam");
        CHECK(H.state() == SysState::Running);
        CHECK(comp_str(last_event(), "health") == "ok");                              // a client takes it off its list
        H.set_core_service("cam", Service::Fault, xi::kReasonLoadFailed, true);
        H.set_state(SysState::ProjectLoaded);
        H.set_state(SysState::Running);                                               // the order at a boot
        CHECK(H.state() == SysState::Degraded);
        { std::string st, why; int64_t since; H.mirror_snapshot(st, since, why); CHECK(why == "load_failed"); }
        H.clear_instance_degraded("cam");
        H.set_core_service("cam", Service::Fault, xi::kReasonPrepareFailed, false);
        CHECK(H.state() == SysState::Running);

        SECTION("an output that did not take a pack: degraded until it takes one, apart from other reasons");
        auto reason = [&] { xi::HealthRegistry::RowView v; H.row("plc", v); return v.reason; };
        CHECK(!H.set_undelivered("plc", false) && H.row_names().size() == 1);          // nothing to take back: no row
        CHECK(H.set_undelivered("plc", true) && !H.set_undelivered("plc", true));
        CHECK(H.state() == SysState::Degraded && reason() == "undelivered");
        CHECK(H.mirror_json().find("\"last_reason\":\"undelivered\",\"component\":\"plc\"") != std::string::npos);
        H.mark_instance_fault("plc", CompHealth::Degraded, xi::kReasonPluginFault);    // a crash says more
        CHECK(reason() == "plugin_fault");
        H.set_undelivered("plc", false);                                               // and a pack taken does not heal it
        CHECK(reason() == "plugin_fault" && H.state() == SysState::Degraded);
        H.set_undelivered("plc", true);
        H.clear_instance_degraded("plc");
        CHECK(reason() == "undelivered" && H.state() == SysState::Degraded);
        H.plugin_report("plc", Service::Degraded, "link_down", "");                    // the plugin knows why
        CHECK(reason() == "link_down");
        H.plugin_report("plc", Service::Ok, "", "");
        CHECK(reason() == "undelivered");
        H.set_undelivered("plc", false);
        CHECK(reason().empty() && H.state() == SysState::Running);
        CHECK(comp_str(last_event(), "health") == "ok" && H.mirror_json().find("\"last_reason\":\"\"") != std::string::npos);
        H.set_undelivered("out", true);                                                // the state is degraded anyway:
        H.set_core_service("plc", Service::Fault, xi::kReasonPrepareFailed, false);    // a refused def is not pushed,
        H.set_undelivered("plc", true);                                                // but what it hides is,
        CHECK(reason() == "undelivered" && comp_str(last_event(), "reason_code") == "undelivered" && comp_str(last_event(), "name") == "plc");
        H.set_undelivered("plc", false);                                               // and the way back
        CHECK(reason() == "prepare_failed" && comp_str(last_event(), "reason_code") == "prepare_failed");
        H.remove_row("out");
        CHECK(H.state() == SysState::Running);
        H.remove_row("plc");

        H.remove_row("cam");
        CHECK(row_str("removed") == "true");
        { xi::HealthRegistry::RowView v; CHECK(!H.row("cam", v)); }
        CHECK(H.row_names().empty());
        // A coalesced no-op on an unknown name leaves no row behind.
        H.set_core_service("ghost", Service::Ok, "");
        CHECK(H.row_names().empty());
        H.set_row_notifier(nullptr);
    }

    // ---------------------------------------------------------------------
    // xi.source@1: what a source declared against the frames that arrive.
    {
        H.reset_for_test();
        H.set_state(SysState::ProjectLoaded);
        H.bind_token(7, "cam");
        CHECK(H.token_source(8, true, true, 0) == -1);
        CHECK(H.token_source(7, true, true, -1) == -2);
        std::map<std::string, int64_t> ages;
        int64_t now = xi::mono_ms();
        auto tick = [&](int64_t ms) {   // in steps of a main loop that is not held up
            std::vector<std::pair<std::string, std::string>> news;
            for (; ms > 0; ms -= 250) { now += 250; for (auto& n : H.check_sources(now, ages)) news.push_back(n); }
            return news;
        };
        auto why = [&] { return H.source_snapshot().at("cam").reason; };

        SECTION("source: off although it should be on");
        CHECK(H.token_source(7, false, true, 500) == 0);
        CHECK(tick(10000).empty());                       // no script yet: nothing to expect
        H.set_state(SysState::Running);
        CHECK(tick(2500).empty() && H.state() == SysState::Running);   // it has a moment to start
        auto news = tick(1000);
        CHECK(news.size() == 1 && news[0].second == "source_off");
        CHECK(H.state() == SysState::Degraded);
        CHECK(H.mirror_json().find("\"sources_off\":[\"cam\"]") != std::string::npos);

        SECTION("source: on -> ok; an operator's stop is ok too, but visible");
        H.token_source(7, true, true, 500);
        ages["cam"] = 10;
        CHECK(tick(1000).empty() && H.state() == SysState::Running);
        H.token_source(7, false, false, 500);
        CHECK(tick(10000).empty() && H.state() == SysState::Running);
        CHECK(H.mirror_json().find("\"sources_off\":[\"cam\"]") != std::string::npos);
        CHECK(H.source_snapshot().at("cam").extra.find("\"on\":false") != std::string::npos);

        SECTION("source: silent longer than it declared, and back by itself");
        H.token_source(7, true, true, 500);
        ages["cam"] = 60000;                              // before the stop: not its fault
        CHECK(tick(500).empty());
        CHECK(tick(500).size() == 1 && why() == "source_silent" && H.state() == SysState::Degraded);
        ages.erase("cam");                                // a script reload forgets the ages
        CHECK(tick(500).empty() && why() == "source_silent");
        ages["cam"] = 20;
        CHECK(tick(250).empty() && why().empty() && H.state() == SysState::Running);

        SECTION("source: commands that keep the loop busy hide nothing (review 9)");
        ages["cam"] = 20;
        CHECK(tick(250).empty());
        {
            bool told = false;
            for (int i = 0; i < 5; ++i) {                  // one 1.2 s command after the other
                now += 1200; ages["cam"] += 1200;
                told = told || !H.check_sources(now, ages).empty();
            }
            CHECK(told && why() == "source_silent");
        }
        ages["cam"] = 20;
        CHECK(tick(250).empty() && why().empty());
        now += 20000;                                      // the frames came all the time
        CHECK(H.check_sources(now, ages).empty() && why().empty());

        SECTION("source: its def is set (a camera connects again): one new interval, not more");
        now += 300; ages["cam"] = 16000;
        H.token_source(7, true, true, 500);
        CHECK(H.check_sources(now, ages).empty());
        { bool told = false;
          for (int i = 0; i < 5; ++i) { now += 300; ages["cam"] += 300; H.token_source(7, true, true, 500); told = told || !H.check_sources(now, ages).empty(); }
          CHECK(told); }
        CHECK(why() == "source_silent");
        H.token_source(7, true, true, 500);
        CHECK(tick(250).empty() && why() == "source_silent");   // only a frame says that it is right again

        SECTION("source: it makes frames and nothing inspects them (review 2)");
        ages["cam"] = 20;
        CHECK(tick(250).empty() && H.state() == SysState::Running);
        { auto n = H.check_sources(now += 250, ages, {"cam", "plain"});   // one that declared itself, and one that did not
          CHECK(n.size() == 2 && n[0].second == "not_inspected" && H.state() == SysState::Degraded);
          CHECK(H.source_snapshot().size() == 2 && H.source_snapshot().at("plain").reason == "not_inspected"); }
        CHECK(H.check_sources(now += 250, ages, {"cam", "plain"}).empty());
        CHECK(tick(250).empty() && H.state() == SysState::Running && H.source_snapshot().size() == 1);

        SECTION("source: its object is gone");
        H.forget_token(7);
        CHECK(tick(250).empty() && H.source_snapshot().empty() && H.state() == SysState::Running);
        H.bind_token(9, "cam");                           // the next object, before and after the old one goes
        H.token_source(9, false, true, 0);
        H.forget_token(7);
        CHECK(tick(250).empty() && H.source_snapshot().size() == 1);
        H.remove_row("cam");
        CHECK(tick(250).empty() && H.source_snapshot().empty());
    }

    // ---------------------------------------------------------------------
    // P2a review fixes (#9 #11 #12 #13 #14 #20 #24)
    {
        using xi::Service;
        H.reset_for_test();
        H.set_state(SysState::ProjectLoaded);

        SECTION("review #9: generation-tagged tokens across remove/recreate");
        H.bind_token(100, "cam");
        CHECK(H.token_report(100, 1, "slow", "") == 0);
        H.remove_row("cam");                                   // removed while adapter 100 alive
        CHECK(H.token_report(100, 3, "late", "") == -1);       // cannot resurrect
        { xi::HealthRegistry::RowView v; CHECK(!H.row("cam", v)); }
        H.bind_token(101, "cam");                              // recreated: new owner id
        CHECK(H.token_report(101, 1, "fresh", "") == 0);
        CHECK(H.token_report(100, 3, "late", "") == -1);       // old generation stays stale
        { xi::HealthRegistry::RowView v; CHECK(H.row("cam", v)); CHECK(v.reason == "fresh"); }
        H.remove_row("cam");

        SECTION("removal before the first report still drops the token");
        H.bind_token(102, "early");
        H.remove_row("early");                                 // no row exists yet
        CHECK(H.bound_name(102).empty());
        CHECK(H.token_report(102, 3, "late", "") == -1);
        { xi::HealthRegistry::RowView v; CHECK(!H.row("early", v)); }

        SECTION("review #9: concurrent report vs remove never resurrects a row");
        {
            std::atomic<bool> stop{false};
            std::atomic<long> applied{0};
            for (int round = 0; round < 200; ++round) {
                const uint64_t tok = 1000 + round;
                H.bind_token(tok, "racer");
                stop = false;
                std::vector<std::thread> ts;
                for (int t = 0; t < 4; ++t)
                    ts.emplace_back([&, tok, t] {
                        int k = 0;
                        while (!stop.load()) {
                            if (H.token_report(tok, (k++ + t) % 4, "r", "d") == 0) applied++;
                        }
                    });
                std::this_thread::sleep_for(std::chrono::microseconds(200));
                H.remove_row("racer");
                // After removal no report may land: the row must stay gone.
                std::this_thread::sleep_for(std::chrono::microseconds(200));
                stop = true;
                for (auto& th : ts) th.join();
                xi::HealthRegistry::RowView v;
                CHECK(!H.row("racer", v));
                CHECK(H.bound_name(tok).empty());
            }
            CHECK(applied.load() > 0);
        }

        SECTION("review #14: a report before the row exists (initial set_def) is kept");
        H.bind_token(200, "boot");                             // adopt -> bind, before set_def
        CHECK(H.token_report(200, 3, "no_link", "startup") == 0);
        H.set_lifecycle("boot", xi::Lifecycle::Starting);      // inserted
        H.clear_stale_plugin_fields("boot");                   // resync: live token -> kept
        H.set_lifecycle("boot", xi::Lifecycle::Ready);
        { xi::HealthRegistry::RowView v; CHECK(H.row("boot", v));
          CHECK(v.service == Service::Unavailable); CHECK(!v.origin_core); CHECK(v.reason == "no_link"); }
        H.forget_token(200);                                   // that adapter died (reload)
        H.clear_stale_plugin_fields("boot");                   // dead adapter's report goes
        { xi::HealthRegistry::RowView v; H.row("boot", v); CHECK(v.service == Service::Ok); }
        H.remove_row("boot");

        SECTION("review #11: start recomputes from existing rows");
        H.reset_for_test();
        H.set_state(SysState::ProjectLoaded);
        H.plugin_report("cam", Service::Unavailable, "link_down", "");
        CHECK(H.state() == SysState::ProjectLoaded);
        CHECK(H.set_state(SysState::Running));
        CHECK(H.state() == SysState::Degraded);
        H.plugin_report("cam", Service::Ok, "", "");
        CHECK(H.state() == SysState::Running);

        SECTION("review #12: failed recovery never downgrades an active quarantine");
        H.mark_instance_fault("q", CompHealth::Failed, xi::kReasonQuarantined);
        CHECK(H.state() == SysState::Degraded);
        H.set_core_service("q", Service::Fault, xi::kReasonPrepareFailed);       // failed re-commit
        H.mark_instance_fault("q", CompHealth::Degraded, xi::kReasonPluginFault); // crash on retry
        { xi::HealthRegistry::RowView v; H.row("q", v);
          CHECK(v.reason == "quarantined"); CHECK(v.service == Service::Unavailable); }
        CHECK(H.state() == SysState::Degraded);
        CHECK(H.clear_instance_degraded("q"));                 // successful recovery lifts it
        CHECK(H.state() == SysState::Running);
        H.remove_row("q");

        SECTION("review #13: a fresh adapter's resync clears quarantine + fault_streak");
        H.mark_instance_fault("r", CompHealth::Failed, xi::kReasonQuarantined);
        H.clear_instance_degraded("r");                        // what resync does for a live fresh adapter
        { xi::HealthRegistry::RowView v; H.row("r", v); CHECK(v.service == Service::Ok); }
        {
            xi::FaultStreak fs; fs.n = 1;
            fs.note(true); H.streak_edge("r", fs);
            { xi::HealthRegistry::RowView v; H.row("r", v); CHECK(v.reason == "fault_streak"); }
            H.clear_instance_degraded("r");                    // reload: new counter starts at 0
            xi::FaultStreak fresh; fresh.n = 1;
            CHECK(fresh.note(false) == 0);                     // no clearing edge would come
            xi::HealthRegistry::RowView v; H.row("r", v); CHECK(v.service == Service::Ok);
        }
        H.remove_row("r");
        CHECK(H.state() == SysState::Running);

        SECTION("review #20: racing streak edges converge to the counter's truth");
        for (int round = 0; round < 50; ++round) {
            xi::FaultStreak fs; fs.n = 2;
            std::vector<std::thread> ts;
            for (int t = 0; t < 6; ++t)
                ts.emplace_back([&, t] {
                    for (int k = 0; k < 2000; ++k) {
                        const bool fault = ((k * 7 + t * 3 + round) % 5) != 0;
                        if (fs.note(fault) != 0) H.streak_edge("s", fs);
                    }
                });
            for (auto& th : ts) th.join();
            // Quiescent: whatever the interleaving, the row matches the counter.
            xi::HealthRegistry::RowView v;
            const bool has = H.row("s", v);
            const bool latched_row = has && v.reason == "fault_streak";
            CHECK(latched_row == fs.latched());
            H.clear_instance_degraded("s");
        }
        H.remove_row("s");

        SECTION("review #24: UTF-8-safe clipping");
        {
            std::string zh;
            for (int k = 0; k < 200; ++k) zh += "\xE7\x9B\xB8";   // 3-byte char, 600 bytes
            std::string c = xi::HealthRegistry::clip_utf8(zh, 512);
            CHECK(c.size() == 510);                            // 170 whole chars
            CHECK(xi::HealthRegistry::clip_utf8("abc", 512) == "abc");
            CHECK(xi::HealthRegistry::clip_utf8(std::string("a\xC3\xA9"), 2) == "a");
            H.plugin_report("u", Service::Degraded, zh, zh);
            xi::HealthRegistry::RowView v; H.row("u", v);
            CHECK(v.reason.size() <= 64 && v.reason.size() % 3 == 0);
            CHECK(v.detail.size() == 510);
            std::string js = "{\"d\":"; xi::health_json_str(js, v.detail); js += "}";
            yyjson_doc* d = yyjson_read(js.data(), js.size(), 0);
            CHECK(d != nullptr);                               // valid JSON / UTF-8
            if (d) yyjson_doc_free(d);
            H.remove_row("u");
        }
    }

    // ---------------------------------------------------------------------
    // P2a-fix2: per-row publication coalescing (flood resilience).
    {
        using xi::Service;
        std::vector<std::string> rows;
        std::mutex rmu;
        auto nrows = [&] { std::lock_guard<std::mutex> lk(rmu); return rows.size(); };
        auto last_row = [&] { std::lock_guard<std::mutex> lk(rmu); return rows.empty() ? std::string() : rows.back(); };
        H.reset_for_test();
        H.set_publish_window_ms(50);
        H.set_row_notifier([&](const std::string& r) { std::lock_guard<std::mutex> lk(rmu); rows.push_back(r); });
        H.set_state(SysState::ProjectLoaded);
        H.set_state(SysState::Running);

        SECTION("coalescing: a burst publishes the first change, then the final state once");
        H.set_lifecycle("cam", xi::Lifecycle::Ready);
        reset_events();
        const size_t r0 = nrows();
        H.bind_token(300, "cam");
        for (int k = 0; k < 1001; ++k) H.token_report(300, (k & 1) ? 0 : 3, "link_bounce", "");
        // last report was k=1000 -> unavailable; the row is exact immediately
        { xi::HealthRegistry::RowView v; H.row("cam", v); CHECK(v.service == Service::Unavailable); }
        CHECK(H.state() == SysState::Degraded);
        CHECK(nrows() - r0 <= 2);                      // not one record per flip
        std::this_thread::sleep_for(std::chrono::milliseconds(150));
        CHECK(nrows() - r0 <= 3);
        {
            std::string r = last_row();
            CHECK(r.find("\"service\":\"unavailable\"") != std::string::npos);   // final state published
            CHECK(r.find("\"coalesced\":") != std::string::npos);
            CHECK(r.find("\"coalesced\":0") == std::string::npos);                 // the folded flips are counted
        }
        CHECK(event_count() <= 3);
        CHECK(comp_str(last_event(), "health") == "failed");
        CHECK(data_str(last_event(), "state") == "degraded");

        SECTION("coalescing: a core change publishes immediately and carries the pending state");
        std::this_thread::sleep_for(std::chrono::milliseconds(80));
        H.token_report(300, 0, "", "");                // window open: published now
        const size_t r1 = nrows();
        H.token_report(300, 2, "jam", "");             // inside window: pending
        CHECK(nrows() == r1);
        H.set_lifecycle("cam", xi::Lifecycle::Stopping);   // core: immediate
        CHECK(nrows() == r1 + 1);
        CHECK(last_row().find("\"reason_code\":\"jam\"") != std::string::npos);
        CHECK(last_row().find("\"coalesced\":1") != std::string::npos);
        H.remove_row("cam");

        SECTION("stress: 3 threads flipping for 2 s; readers stay fast; final state exact");
        {
            for (int t = 0; t < 3; ++t) {
                const std::string n = "flip" + std::to_string(t);
                H.set_lifecycle(n, xi::Lifecycle::Ready);
                H.bind_token(400 + t, n);
            }
            std::atomic<bool> stop{false};
            std::vector<std::thread> ts;
            for (int t = 0; t < 3; ++t)
                ts.emplace_back([&, t] {
                    int k = 0;
                    while (!stop.load(std::memory_order_relaxed)) H.token_report(400 + t, (k++ & 1) ? 3 : 0, "link_bounce", "");
                    H.token_report(400 + t, t == 1 ? 1 : 0, "final", "");
                });
            const size_t rs = nrows();
            int64_t worst_us = 0;
            const auto t_end = std::chrono::steady_clock::now() + std::chrono::seconds(2);
            while (std::chrono::steady_clock::now() < t_end) {
                const auto a = std::chrono::steady_clock::now();
                SysState st; int64_t since; H.state_snapshot(st, since);
                for (auto& n : H.row_names()) { xi::HealthRegistry::RowView v; H.row(n, v); }
                const auto us = std::chrono::duration_cast<std::chrono::microseconds>(std::chrono::steady_clock::now() - a).count();
                worst_us = std::max<int64_t>(worst_us, us);
                std::this_thread::sleep_for(std::chrono::milliseconds(1));
            }
            stop = true;
            for (auto& th : ts) th.join();
            std::fprintf(stderr, "  stress: worst reader %lld us, %zu records in 2 s\n", (long long)worst_us, nrows() - rs);
            CHECK(worst_us < 200000);
            CHECK(nrows() - rs < 3 * 2000 / 50 + 30);  // <= ~1 record per row per 50 ms
            std::this_thread::sleep_for(std::chrono::milliseconds(150));
            for (int t = 0; t < 3; ++t) {
                xi::HealthRegistry::RowView v; CHECK(H.row("flip" + std::to_string(t), v));
                CHECK(v.service == (t == 1 ? Service::Degraded : Service::Ok));
            }
            CHECK(H.state() == SysState::Degraded);
        }
        H.set_row_notifier(nullptr);
        H.set_publish_window_ms(0);
    }

    if (fails) {
        std::fprintf(stderr, "\n[test_health] %d CHECK(s) FAILED\n", fails);
        return 1;
    }
    std::fprintf(stderr, "\n[test_health] OK\n");
    return 0;
}
