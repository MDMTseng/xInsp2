//
// use_pack_door_test.cpp — polaris2 Gate P2 (docs/new_gen/10): script-side
// use()→pack-door CHAINING, end to end against the REAL built DLLs.
//
// The wave-2 pilot proved the door host-side (pack_pilot_test drives
// CAbiInstanceAdapter::run_pack_door directly). This test proves the SCRIPT
// surface over it: the genuine xi_use.hpp UseProxy::process(ScriptPack)
// overload — the same code a JIT-compiled inspection script runs — chained
// through a use_pack_process callback that mirrors the service's
// use_pack_process_cb (service_sinks.cpp), into blob_analysis's xi.pack@1 door.
// This TU plays the "script DLL" role: it OWNS the extern callback globals
// exactly as test_crash_leak_counter.cpp does.
//
// Covers:
//   1. DOOR ROUND-TRIP — a white-square gray pack through
//      xi::use("det0").process(pack) yields one blob (blob_count/threshold_used/
//      blobs read back through the returned ScriptPack, no mask).
//   2. RESULT OWNERSHIP — the returned ScriptPack owns its handle: it stays
//      readable after the input pack AND every other ref are gone, and its
//      last copy releases the registry entry (live_frames balances).
//   3. TRIGGER CHAINING — the literal P2 story: an event pack on an explicit
//      xi_trigger_view → t.pack() → use("det0").process(t.pack()) → result.
//   4. FAIL-LOUD CONTRACT — input missing "frame" returns a NORMAL sealed pack
//      stamped "$fault"=missing_input (not an empty pack).
//   5. FAIL-CLOSED EDGES — unknown instance (-1), Record-only plugin with no
//      door (-4, json_source), empty input pack, and an older host (callback
//      null) all yield an empty bool-false ScriptPack, never a crash.
//  5c. (ex-feedback) A SOURCE'S OWN DOOR — mock_camera is bilingual BOTH ways
//      now: a control pack {command:"set_gain", value} through
//      use("cam0").process() acks (gain clamped + echoed), and a command-less
//      pack faults loud (missing_input) — the closed-loop actuation seam
//      qa/qa_pack_feedback drives live.
//  5b. (U3, doc 17) SINK REJECTION — process(pack) on a DECLARED ORDERED SINK
//      is rejected at the funnel (-5, empty ScriptPack); the door never runs.
//   7. (U1, doc 15) FAULT ROUND-TRIP — ScriptPackBuilder::fault()/src() seal a
//      readable fault pack (is_fault/fault_reason/fault_key/fault_detail/src).
//   8. (U1) SHORT-CIRCUIT — a fault input with an otherwise-processable
//      payload never enters the door (call count unchanged), and the result
//      is a NEW fault pack: original reason + $seq carried, $src = the hop,
//      $prov appended.
//   9. (U1) PROVENANCE CHAIN across two chained doors — happy-path chain
//      det0→det1 accumulates $prov "det0/det1" (det1's plugin-minted contract
//      fault inherits det0's chain); a fault input short-circuited through
//      both hops accumulates the same chain without running either door.
//  10. (U1) NON-FAULT PACKS UNAFFECTED — the happy path still carries its
//      results, no $fault appears, and the door output is $src/$prov-stamped.
//  11. BALANCE (runs last) — PackRegistry live_frames + ImagePool live handles
//      return to baseline once every ScriptPack is dropped.
//
// LoadLibraryA/GetProcAddress/HMODULE/GetLastError for the loader below:
// real <windows.h> on Windows, dlopen/dlsym shim on POSIX (same names).
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_dynlib.hpp>

#include <xi/xi_cabi_adapter.hpp>   // CAbiInstanceAdapter (has_pack_door / run_pack_door)
#include <xi/xi_image_pool.hpp>     // make_host_api + cumulative().live_now
#include <xi/xi_instance.hpp>       // InstanceRegistry (the use() lookup table)
#include <xi/xi_pack_abi.hpp>       // install_pack_abi + pack_v1_iface + PackRegistry
#include <xi/xi_pack_contract.hpp>  // U1: is_fault/propagate_fault (the funnel short-circuit)
#include <xi/xi_script_pack.hpp>    // U1: ScriptPackBuilder (fault()/src() ergonomics)
#include <xi/xi_trigger_bus.hpp>    // the dispatch sink (TriggerBus)
#include <xi/xi_use.hpp>            // the REAL script surface: use()/UseProxy/ScriptPack/Trigger

#include "blob_analysis_keys.gen.h"

#include <cstdio>
#include <cstdint>
#include <memory>
#include <string>
#include <vector>

#ifndef BLOB_DLL_PATH
#define BLOB_DLL_PATH "xi-blob_analysis.dll"
#endif
#ifndef MOCK_DLL_PATH
#define MOCK_DLL_PATH "xi-mock_camera.dll"
#endif
#ifndef JSON_SOURCE_DLL_PATH
#define JSON_SOURCE_DLL_PATH "xi-json_source.dll"
#endif

static int g_failures = 0;
#define CHECK(cond)                                                            \
    do {                                                                       \
        if (!(cond)) {                                                         \
            std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #cond); \
            ++g_failures;                                                      \
        }                                                                      \
    } while (0)
#define SECTION(name) std::printf("[test] %s\n", name)

namespace bkeys = xi::blob::keys;

#include "mock_camera_keys.gen.h"   // 5c: the control-door vocabulary
namespace mkeys = xi::mock_camera::keys;

static int pool_live() { return xi::ImagePool::instance().cumulative().live_now; }

// xi_use.hpp declares these extern (the script DLL defines them static via
// xi_script_support.hpp). This host-role test OWNS the storage — the same
// idiom as test_crash_leak_counter.cpp / test_parallel_safety.cpp.
void* g_use_process_fn_      = nullptr;
void* g_use_exchange_fn_     = nullptr;
void* g_use_host_api_        = nullptr;
void* g_trigger_info_fn_     = nullptr;
void* g_trigger_image_fn_    = nullptr;
void* g_trigger_sources_fn_  = nullptr;
void* g_trigger_leader_fn_   = nullptr;
void* g_trigger_meta_fn_     = nullptr;
void* g_use_pack_process_fn_ = nullptr;   // Gate P2: the seam under test

// Mirror of service_sinks.cpp use_pack_process_cb, minus the item-14 fault
// machinery (no quarantine state in this harness): U1 fault short-circuit
// (the SAME xi::pack_contract::propagate_fault the service calls, doc 15) →
// registry lookup → adapter → U3 sink rejection (-5) → door probe →
// run_pack_door — the real funnel's combined order. Same return-code
// contract the script maps. g_door_calls counts actual door entries so the
// short-circuit sections can PROVE the plugin never ran.
static int g_door_calls = 0;
static int use_pack_process(const char* name, xi_pack_handle in, xi_pack_handle* out) {
    if (out) *out = XI_PACK_NULL;
    if (!name || !out) return -1;
    if (xi::pack_contract::is_fault(xi::pack_v1_iface(), in)) {
        *out = xi::pack_contract::propagate_fault(xi::pack_v1_iface(), in, name);
        return 0;
    }
    auto inst = xi::InstanceRegistry::instance().find(name);
    if (!inst) return -1;
    auto* a = dynamic_cast<xi::CAbiInstanceAdapter*>(inst.get());
    if (!a) return -4;
    // U3 (docs/new_gen/17): a declared ordered sink rejects process(pack) —
    // request-reply is not the sink feed (that's push()). The plugin is never
    // entered; the script maps -5 to an empty pack + a once-per-name log.
    // Same slot as the real funnel: after adapter resolution, before the
    // quarantine/door gates.
    if (a->is_sink()) return -5;
    if (!a->has_pack_door()) return -4;
    try {
        ++g_door_calls;
        *out = a->run_pack_door(in);
        return 0;
    } catch (...) {
        return -2;
    }
}

// Wrap a freshly sealed handle (rc 1, ours) in an OWNING ScriptPack — the
// keepalive releases the emitter ref on the last copy, exactly as the t.pack()
// path ties its ref to Trigger::Data.
static xi::ScriptPack own_pack(xi_pack_handle h, const xi_pack_v1* fi) {
    return xi::ScriptPack(h, fi, std::shared_ptr<const void>(
        static_cast<const void*>(fi), [fi, h](const void*) { fi->release(h); }));
}

// Build + seal the blob-door happy-path input: a W×H gray image with a 5×5
// white square, threshold/min_area set for exactly one blob.
static xi_pack_handle build_square_pack(const xi_pack_v1* fi, int W = 16, int H = 16) {
    std::vector<uint8_t> gray((size_t)W * H, 0);
    for (int y = 5; y < 10; ++y)
        for (int x = 5; x < 10; ++x) gray[(size_t)y * W + x] = 255;
    xi_pack_builder b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, bkeys::kFrame, W, H, 1, gray.data());
    fi->builder_add_i64(b, bkeys::kThreshold, 128);
    fi->builder_add_i64(b, bkeys::kMinArea, 1);
    return fi->builder_seal(b);
}

int main() {
    std::printf("[test] Gate P2 — script use()->xi.pack@1 door chaining (UseProxy::process(ScriptPack))\n");

    xi::install_pack_abi();
    static xi_host_api host = xi::ImagePool::make_host_api();
    // [v12 THE CUT: the Record trigger hook is gone — install_pack_abi() wires the emit_pack forwarder]
    const xi_pack_v1* fi = xi::pack_v1_iface();

    // Load the pilot pair through the genuine C-ABI load path and register the
    // adapters where use()'s host callback looks them up.
    HMODULE blob_dll = LoadLibraryA(BLOB_DLL_PATH);
    HMODULE mock_dll = LoadLibraryA(MOCK_DLL_PATH);
    HMODULE json_dll = LoadLibraryA(JSON_SOURCE_DLL_PATH);   // 5: the Record-only (-4) subject
    if (!blob_dll || !mock_dll || !json_dll) {
        std::fprintf(stderr, "FAIL: LoadLibrary err %lu (blob=%p mock=%p json=%p)\n",
                     GetLastError(), (void*)blob_dll, (void*)mock_dll, (void*)json_dll);
        return 1;
    }
    auto bfac = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(blob_dll, "xi_plugin_create"));
    auto mfac = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(mock_dll, "xi_plugin_create"));
    auto jfac = reinterpret_cast<xi::PluginInfo::CFactoryFn>(GetProcAddress(json_dll, "xi_plugin_create"));
    CHECK(bfac && mfac && jfac);
    if (!bfac || !mfac || !jfac) return 1;
    void* binst = bfac(&host, "det0");
    void* binst1 = bfac(&host, "det1");   // U1: second door hop for the provenance chain
    void* minst = mfac(&host, "cam0");
    void* jinst = jfac(&host, "rec0");    // never started: only its (absent) door matters
    CHECK(binst && binst1 && minst && jinst);
    if (!binst || !binst1 || !minst || !jinst) return 1;
    xi::InstanceRegistry::instance().add(
        std::make_shared<xi::CAbiInstanceAdapter>("det0", "blob_analysis", blob_dll, binst));
    xi::InstanceRegistry::instance().add(
        std::make_shared<xi::CAbiInstanceAdapter>("det1", "blob_analysis", blob_dll, binst1));
    xi::InstanceRegistry::instance().add(
        std::make_shared<xi::CAbiInstanceAdapter>("cam0", "mock_camera", mock_dll, minst));
    xi::InstanceRegistry::instance().add(
        std::make_shared<xi::CAbiInstanceAdapter>("rec0", "json_source", json_dll, jinst));

    // Wire the script-side use() seam exactly as the host does per DLL load.
    g_use_host_api_        = (void*)&host;
    g_use_pack_process_fn_ = (void*)&use_pack_process;

    int    base_pool   = pool_live();
    size_t base_frames = xi::PackRegistry::instance().live_frames();

    // -----------------------------------------------------------------------
    SECTION("(1) door round-trip: use(\"det0\").process(pack) -> one blob");
    {
        auto in  = own_pack(build_square_pack(fi), fi);
        CHECK(in);
        auto out = xi::use("det0").process(in);
        CHECK(out.valid());
        if (out) {
            CHECK(out.get_i64(bkeys::kBlobCount).value_or(-1) == 1);
            CHECK(out.get_i64(bkeys::kThresholdUsed).value_or(-1) == 128);
            CHECK(!out.image_blob("binary"));
            CHECK(!out.get_str("$fault"));                       // a real result, not a fault pack
            CHECK(out.tag_of(bkeys::kBlobCount) == XI_PACK_TAG_I64);
            CHECK(out.get_mp(bkeys::kBlobs).has_value());        // nested contour payload rode along
        }
    }   // both ScriptPacks drop here → registry balances (checked at the end)

    // -----------------------------------------------------------------------
    SECTION("(2) result ownership: output outlives the input pack + all other refs");
    {
        xi::ScriptPack out;
        {
            auto in = own_pack(build_square_pack(fi), fi);
            out = xi::use("det0").process(in);
        }   // input released; only `out`'s own ref keeps its pack alive
        CHECK(out.valid());
        CHECK(out.get_i64(bkeys::kBlobCount).value_or(-1) == 1); // still readable
        size_t live_with_out = xi::PackRegistry::instance().live_frames();
        CHECK(live_with_out == base_frames + 1);                 // exactly the result pack
        out = xi::ScriptPack{};                                  // drop the last ref
        CHECK(xi::PackRegistry::instance().live_frames() == base_frames);
    }

    // -----------------------------------------------------------------------
    SECTION("(3) trigger chaining: event pack -> t.pack() -> use(\"det0\").process");
    {
        xi_pack_handle ev = build_square_pack(fi);               // our emitter ref (rc 1)
        xi_trigger_view v{};
        v.is_active     = 1;
        v.id            = xi_trigger_id{0x1234, 0x5678};
        v.timestamp_us  = 1;
        v.dequeued_at_us = 2;
        v.leader_source = "cam0";
        v.pack          = ev;                                    // borrowed by the view
        v.host          = &host;
        xi::Trigger t(&v);                                       // retains its OWN pack ref
        fi->release(ev);                                         // drop the emitter ref
        CHECK(t.is_active());
        auto f = t.pack();
        CHECK(f.valid());                                        // the trigger's pack survived
        auto out = xi::use("det0").process(f);                   // THE P2 chain
        CHECK(out.valid());
        if (out) CHECK(out.get_i64(bkeys::kBlobCount).value_or(-1) == 1);
    }

    // -----------------------------------------------------------------------
    SECTION("(3b) a fault frame from a source reaches the script with its reason");
    {
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_str(b, "$fault", "missed_trigger", 14);
        fi->builder_add_str(b, "$src", "cam9", 4);
        xi_pack_handle ev = fi->builder_seal(b);
        xi_trigger_view v{};
        v.is_active = 1;
        v.leader_source = "bus";
        v.pack = ev;
        v.host = &host;
        xi::Trigger t(&v);
        fi->release(ev);
        auto f = t.pack();
        CHECK(!f && f.valid() && f.is_fault());
        CHECK(f.fault_reason() == "missed_trigger");
        CHECK(t.has_source("bus") && t.has_source("cam9"));
        auto out = xi::use("det0").process(f);
        CHECK(!out && out.fault_reason() == "missed_trigger" && out.prov() == "cam9/det0");
    }

    // -----------------------------------------------------------------------
    SECTION("(4) fail-loud contract: missing 'frame' -> sealed $fault pack, not empty");
    {
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_i64(b, bkeys::kThreshold, 100);          // no gray image
        auto in  = own_pack(fi->builder_seal(b), fi);
        auto out = xi::use("det0").process(in);
        CHECK(out.valid());                                      // a contract failure is still a pack
        if (out.valid()) {
            auto fault = out.get_str("$fault");
            CHECK(fault && *fault == "missing_input");
            CHECK(out.fault_key().value_or("") == xi::pack_contract::kFrame);
            CHECK(!out.get_i64(bkeys::kBlobCount));              // no results on the failure pack
        }
    }

    // -----------------------------------------------------------------------
    SECTION("(5) fail-closed edges: miss / no door / empty input / older host");
    {
        auto in = own_pack(build_square_pack(fi), fi);

        // No result fails closed: a fault pack with the reason and the instance name.
        auto why = [&](const char* n, const xi::ScriptPack& p) {
            auto r = xi::use(n).process(p);
            CHECK(!r && r.valid());                  // `if (!r)` and is_fault() both catch it
            CHECK(r.is_fault() && r.fault_key() == n && r.src() == n && r.fault_detail());
            return std::string(r.fault_reason().value_or(""));
        };
        CHECK(why("no_such_instance", in) == "instance_missing");   // -1: unknown name
        // [v12 THE CUT — the "-4: no xi.pack@1 door" edge lost its integration
        //  subject: json_source (the last Record-only plugin) converted its
        //  process-tick to a pack door, so EVERY loaded subject now has a door.
        //  Its door is a SOURCE TICK: input ignored, payload rides emit_pack,
        //  and the reply is the door's ack — a valid, EMPTY, fault-free pack
        //  (the untouched-PackOut absence sentinel). Assert that shape here;
        //  the -4 code path itself stays unit-covered at the adapter level.]
        {
            auto ack = xi::use("rec0").process(in);
            CHECK(ack.valid());                                  // door exists: tick acked
            CHECK(!ack.get_str("$fault"));                       // not a fault pack
            CHECK(!ack.get_str("$src"));                         // untouched ack: no stamps
        }

        xi::ScriptPack empty;                                    // absence propagates
        CHECK(!xi::use("det0").process(empty).valid());
        CHECK(!xi::use("no_such_instance").process(empty).valid());

        void* saved = g_use_pack_process_fn_;                    // older host: callback never wired
        g_use_pack_process_fn_ = nullptr;
        CHECK(why("det0", in) == "instance_no_host");
        g_use_pack_process_fn_ = saved;

        // The happy path still works after all the failure probes.
        CHECK(xi::use("det0").process(in).valid());
    }

    // -----------------------------------------------------------------------
    SECTION("(5b) U3 doctrine: process(pack) on a DECLARED SINK -> rejected (-5, fault)");
    {
        // A second blob instance registered AS A SINK (plugin.json "sink": true
        // == ctor is_sink) — same DLL, same door, only the declared role differs.
        void* sinst = bfac(&host, "sinkish");
        CHECK(sinst != nullptr);
        if (sinst) {
            xi::InstanceRegistry::instance().add(std::make_shared<xi::CAbiInstanceAdapter>(
                "sinkish", "blob_analysis", blob_dll, sinst,
                /*reentrant=*/false, /*max_concurrency=*/0, /*is_sink=*/true));

            auto in = own_pack(build_square_pack(fi), fi);
            // The identical input that returns a VALID result pack through the
            // non-sink instance ("det0", section 1) comes back as a FAULT here (plus
            // the once-per-name log pointing at push()). The door was never entered —
            // an inline run on this input would have produced the blob_count pack.
            auto r = xi::use("sinkish").process(in);
            CHECK(r.fault_reason() == "instance_is_sink");
            CHECK(!r.get_i64(bkeys::kBlobCount));
            // Doctrine sanity: the same target via the non-sink twin still works.
            CHECK(xi::use("det0").process(in).valid());
        }
    }

    // -----------------------------------------------------------------------
    SECTION("(5c) ex-feedback: the SOURCE'S OWN door — control pack in, ack out");
    {
        // set_gain round-trips: the value is clamped into [0.05, 8.0], applied,
        // and echoed on the ack (the sealed door output IS the reply).
        xi::ScriptPackBuilder cb;
        CHECK(cb.add_str(mkeys::kCommand, mkeys::kSetGain));
        CHECK(cb.add_f64(mkeys::kValue, 0.5));
        auto ack = xi::use("cam0").process(cb.seal());
        CHECK(ack.valid() && !ack.is_fault());
        CHECK(ack.get_str(mkeys::kAck) && *ack.get_str(mkeys::kAck) == mkeys::kSetGain);
        CHECK(ack.get_f64(mkeys::kGain).value_or(-1) == 0.5);
        CHECK(ack.src() && *ack.src() == "cam0");            // glue-stamped producer

        // Out-of-range value: clamped, not rejected (a knob, not a contract).
        xi::ScriptPackBuilder cb2;
        cb2.add_str(mkeys::kCommand, mkeys::kSetGain);
        cb2.add_f64(mkeys::kValue, 99.0);
        auto ack2 = xi::use("cam0").process(cb2.seal());
        CHECK(ack2.valid() && ack2.get_f64(mkeys::kGain).value_or(-1) == 8.0);

        // Fail-loud: no command selector -> $fault missing_input, never a no-op.
        xi::ScriptPackBuilder nb;
        nb.add_i64(mkeys::kValue, 1);
        auto f = xi::use("cam0").process(nb.seal());
        CHECK(f.valid() && f.is_fault());
        CHECK(f.fault_reason() && *f.fault_reason() == "missing_input");
        CHECK(f.fault_key() && *f.fault_key() == mkeys::kCommand);

        // get_status reads back the applied knob (and the clamp stuck).
        xi::ScriptPackBuilder sb;
        sb.add_str(mkeys::kCommand, mkeys::kGetStatus);
        auto st = xi::use("cam0").process(sb.seal());
        CHECK(st.valid() && !st.is_fault());
        CHECK(st.get_str(mkeys::kAck) && *st.get_str(mkeys::kAck) == mkeys::kGetStatus);
        CHECK(st.get_f64(mkeys::kGain).value_or(-1) == 8.0);
    }

    // -----------------------------------------------------------------------
    SECTION("(7) U1 fault round-trip: ScriptPackBuilder::fault()/src() -> readable fault pack");
    {
        xi::ScriptPackBuilder b;
        CHECK(b.valid());
        CHECK(b.fault("frame_timeout", "frame", "sensor dropped the frame"));
        CHECK(b.src("qa_src"));
        CHECK(b.add_i64("$seq", 41));
        auto f = b.seal();
        CHECK(f.valid());
        CHECK(f.is_fault());
        CHECK(f.fault_reason() && *f.fault_reason() == "frame_timeout");
        CHECK(f.fault_key() && *f.fault_key() == "frame");
        CHECK(f.fault_detail() && *f.fault_detail() == "sensor dropped the frame");
        CHECK(f.src() && *f.src() == "qa_src");
        CHECK(!f.prov());                                    // origin: no chain yet
    }

    // -----------------------------------------------------------------------
    SECTION("(8) U1 short-circuit: fault input never enters the door; reason + $seq carried, hop appended");
    {
        // An OTHERWISE-PROCESSABLE payload (the happy-path square + threshold)
        // poisoned with $fault: if the door ran, blob_count would appear.
        std::vector<uint8_t> gray(16 * 16, 0);
        for (int y = 5; y < 10; ++y)
            for (int x = 5; x < 10; ++x) gray[(size_t)y * 16 + x] = 255;
        xi_pack_builder b = fi->builder_new();
        xi::add_u8_image(xi::pack_v4_iface(), b, bkeys::kFrame, 16, 16, 1, gray.data());
        fi->builder_add_i64(b, bkeys::kThreshold, 128);
        fi->builder_add_i64(b, bkeys::kMinArea, 1);
        fi->builder_add_str(b, "$origin", "trial", 5);
        fi->builder_add_str(b, "$fault", "upstream_timeout", 16);
        fi->builder_add_i64(b, "$seq", 7);
        auto in = own_pack(fi->builder_seal(b), fi);

        int calls_before = g_door_calls;
        auto out = xi::use("det0").process(in);
        CHECK(g_door_calls == calls_before);                 // the plugin NEVER ran
        CHECK(out.valid());                                  // poison flows, never empties
        CHECK(out.is_fault());
        CHECK(out.get_str("$origin") == "trial");
        xi::ScriptPackBuilder rebuilt;
        CHECK(rebuilt.inherit_origin(out));
        auto result = rebuilt.seal();
        CHECK(result.get_str("$origin") == "trial");
        CHECK(out.fault_reason() && *out.fault_reason() == "upstream_timeout");
        CHECK(!out.get_i64(bkeys::kBlobCount));              // no results were computed
        CHECK(!out.image_blob(bkeys::kFrame));                 // the poisoned payload is NOT carried
        CHECK(out.get_i64("$seq").value_or(-1) == 7);        // frame identity rides along
        CHECK(out.src() && *out.src() == "det0");            // the skipped hop owns the result
        CHECK(out.prov() && *out.prov() == "det0");

        // Poison propagates even through a NAME MISS (mirrors the Record NA
        // short-circuit running before instance resolution).
        auto miss = xi::use("no_such_instance").process(in);
        CHECK(miss.valid() && miss.is_fault());
        CHECK(miss.prov() && *miss.prov() == "no_such_instance");
    }

    // -----------------------------------------------------------------------
    SECTION("(8b) F1 stream identity: a propagated mid-stream fault keeps $stream/$part/$eof");
    {
        // A fault sealed mid-stream carries the doc-18 stream identity keys. When
        // it flows through a funnel hop (use().process() short-circuit), the
        // propagated fault must KEEP $stream/$part/$eof — else the consumer can no
        // longer match the poison to its stream and the stream is never poisoned.
        xi_pack_builder b = fi->builder_new();
        fi->builder_add_str(b, "$fault", "sensor_drop", 11);
        fi->builder_add_i64(b, "$seq", 5);
        fi->builder_add_i64(b, "$stream", 1002);
        fi->builder_add_i64(b, "$part", 2);
        fi->builder_add_bool(b, "$eof", 1);
        auto in = own_pack(fi->builder_seal(b), fi);

        int calls_before = g_door_calls;
        auto out = xi::use("det0").process(in);
        CHECK(g_door_calls == calls_before);                 // short-circuited, door never ran
        CHECK(out.valid() && out.is_fault());
        CHECK(out.fault_reason() && *out.fault_reason() == "sensor_drop");
        CHECK(out.get_i64("$seq").value_or(-1) == 5);
        CHECK(out.get_i64("$stream").value_or(-1) == 1002);  // F1: stream id SURVIVES the hop
        CHECK(out.get_i64("$part").value_or(-1) == 2);       // ... and the chunk index
        CHECK(out.get_bool("$eof").value_or(false) == true); // ... and the eof marker
        CHECK(out.src() && *out.src() == "det0");
    }

    // -----------------------------------------------------------------------
    SECTION("(9) U1 provenance chain across two chained doors");
    {
        // Happy-path chain: det0's result (a REAL door run) feeds det1. det1's
        // door runs and faults on contract (no 'frame' in det0's output) — a
        // PLUGIN-MINTED fault, auto-stamped by the door glue: $src = det1,
        // $prov = det0's chain + det1.
        auto in   = own_pack(build_square_pack(fi), fi);
        int calls_before = g_door_calls;
        auto out0 = xi::use("det0").process(in);
        CHECK(out0.valid() && !out0.is_fault());
        CHECK(out0.src() && *out0.src() == "det0");          // glue-stamped producer id
        CHECK(out0.prov() && *out0.prov() == "det0");        // unattributed input -> chain starts here
        auto out1 = xi::use("det1").process(out0);
        CHECK(g_door_calls == calls_before + 2);             // BOTH doors genuinely ran
        CHECK(out1.valid() && out1.is_fault());              // contract fault: no 'frame' entry
        CHECK(out1.fault_reason() && *out1.fault_reason() == "missing_input");
        CHECK(out1.src() && *out1.src() == "det1");
        CHECK(out1.prov() && *out1.prov() == "det0/det1");   // the chain accumulated

        // Fault chain: the same poison short-circuited through BOTH hops —
        // neither door runs, the chain still accumulates hop by hop.
        xi_pack_builder fb = fi->builder_new();
        fi->builder_add_str(fb, "$fault", "upstream_timeout", 16);
        auto poison = own_pack(fi->builder_seal(fb), fi);
        calls_before = g_door_calls;
        auto hop1 = xi::use("det0").process(poison);
        auto hop2 = xi::use("det1").process(hop1);
        CHECK(g_door_calls == calls_before);                 // zero door entries
        CHECK(hop2.valid() && hop2.is_fault());
        CHECK(hop2.fault_reason() && *hop2.fault_reason() == "upstream_timeout");
        CHECK(hop2.src() && *hop2.src() == "det1");
        CHECK(hop2.prov() && *hop2.prov() == "det0/det1");
    }

    // -----------------------------------------------------------------------
    SECTION("(10) U1 non-fault packs unaffected: results intact, no $fault, provenance stamped");
    {
        auto in  = own_pack(build_square_pack(fi), fi);
        auto out = xi::use("det0").process(in);
        CHECK(out.valid());
        CHECK(!out.is_fault());
        CHECK(!out.fault_reason());
        CHECK(out.get_i64(bkeys::kBlobCount).value_or(-1) == 1);   // the section-1 result, still
        CHECK(out.get_i64(bkeys::kThresholdUsed).value_or(-1) == 128);
        CHECK(out.src() && *out.src() == "det0");
        CHECK(out.prov() && *out.prov() == "det0");
    }

    // -----------------------------------------------------------------------
    SECTION("(11) balance: every pack + pooled image accounted for");
    CHECK(xi::PackRegistry::instance().live_frames() == base_frames);
    CHECK(pool_live() == base_pool);

    // Teardown: adapters (plugin destroy) BEFORE FreeLibrary.
    xi::InstanceRegistry::instance().clear();
    FreeLibrary(blob_dll);
    FreeLibrary(mock_dll);
    FreeLibrary(json_dll);

    if (g_failures == 0) {
        std::printf("\nALL TESTS PASSED\n");
        return 0;
    }
    std::fprintf(stderr, "\n%d FAILURES\n", g_failures);
    return 1;
}
