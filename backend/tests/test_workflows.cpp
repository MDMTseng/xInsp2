//
// test_workflows.cpp — P2b-1 host side of script workflows (xi_workflow_table.hpp,
// production-ready-core.md §1.2 / §1.3): table parse, the once-per-run I/O check,
// gapless wf_seq under concurrency, and the use-trace bitset.
//
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_workflow_table.hpp>
#include <xi/xi_wf_call.hpp>
#include <xi/xi_wf_gate.hpp>
#include <xi/xi_wf_subscribe.hpp>

#include <atomic>
#include <deque>
#include <cstdio>
#include <functional>
#include <set>
#include <stdexcept>
#include <thread>
#include <vector>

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

static int32_t dummy_fn(const xi_trigger_view*, int32_t, xi_pack_handle* o) {
    if (o) *o = XI_PACK_NULL;
    return 0;
}

static void test_parse() {
    SECTION("parse_table: good table, defaults, legacy absence");
    std::vector<xi::wf::Decl> out;
    std::string err;
    // An export that returns null is malformed (absent export = legacy, decided by the loader).
    CHECK(!xi::wf::parse_table(nullptr, out, err) && !err.empty());

    const xi_wf_io io[] = {
        {XI_WF_DIR_IN, XI_WF_T_IMAGE, "img", nullptr},
        {XI_WF_DIR_IN, XI_WF_T_JSON, "cfg", "{}"},
        {XI_WF_DIR_OUT, XI_WF_T_JSON, "report", nullptr},
    };
    const xi_wf_desc d[] = {
        {"top_insp", io, 3, 0, &dummy_fn},
        {"side", nullptr, 0, 0, &dummy_fn},
    };
    xi_wf_table t{XI_WF_TABLE_VERSION, 2, d};
    CHECK(xi::wf::parse_table(&t, out, err));
    CHECK(out.size() == 2);
    CHECK(out[0].name == "top_insp" && out[0].inputs.size() == 2 && out[0].outputs.size() == 1);
    CHECK(out[0].inputs[0].required && !out[0].inputs[1].required && out[0].inputs[1].default_json == "{}");
    CHECK(out[1].inputs.empty() && out[1].outputs.empty());

    SECTION("parse_table: malformed tables are refused");
    xi_wf_table bad_ver{99, 2, d};
    CHECK(!xi::wf::parse_table(&bad_ver, out, err) && !err.empty());
    const xi_wf_desc dup[] = {{"a", nullptr, 0, 0, &dummy_fn}, {"a", nullptr, 0, 0, &dummy_fn}};
    xi_wf_table td{XI_WF_TABLE_VERSION, 2, dup};
    CHECK(!xi::wf::parse_table(&td, out, err));
    const xi_wf_desc badname[] = {{"a b", nullptr, 0, 0, &dummy_fn}};
    xi_wf_table tb{XI_WF_TABLE_VERSION, 1, badname};
    CHECK(!xi::wf::parse_table(&tb, out, err));
    const xi_wf_io badtype[] = {{XI_WF_DIR_IN, 42, "x", nullptr}};
    const xi_wf_desc dt[] = {{"a", badtype, 1, 0, &dummy_fn}};
    xi_wf_table tt{XI_WF_TABLE_VERSION, 1, dt};
    CHECK(!xi::wf::parse_table(&tt, out, err));
    const xi_wf_io dupkey[] = {{XI_WF_DIR_IN, XI_WF_T_I64, "x", nullptr}, {XI_WF_DIR_IN, XI_WF_T_STR, "x", nullptr}};
    const xi_wf_desc dk[] = {{"a", dupkey, 2, 0, &dummy_fn}};
    xi_wf_table tk{XI_WF_TABLE_VERSION, 1, dk};
    CHECK(!xi::wf::parse_table(&tk, out, err));
    const xi_wf_desc nofn[] = {{"a", nullptr, 0, 0, nullptr}};
    xi_wf_table tn{XI_WF_TABLE_VERSION, 1, nofn};
    CHECK(!xi::wf::parse_table(&tn, out, err));

    SECTION("parse_table: strict direction + default metadata (#16)");
    auto one = [&](xi_wf_io io) {
        const xi_wf_desc d1[] = {{"a", &io, 1, 0, &dummy_fn}};
        xi_wf_table t1{XI_WF_TABLE_VERSION, 1, d1};
        err.clear();
        return xi::wf::parse_table(&t1, out, err);
    };
    CHECK(!one({2, XI_WF_T_I64, "x", nullptr}) && err.find("direction") != std::string::npos);
    CHECK(!one({-1, XI_WF_T_I64, "x", nullptr}));
    CHECK(!one({XI_WF_DIR_OUT, XI_WF_T_I64, "x", "3"}) && err.find("default") != std::string::npos);
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_JSON, "x", "{not json"}));
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_I64, "x", "\"str\""}));
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_I64, "x", "1.5"}));
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_BOOL, "x", "1"}));
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_IMAGE, "x", "{}"}));
    CHECK(!one({XI_WF_DIR_IN, XI_WF_T_BYTES, "x", "\"\""}));
    CHECK(one({XI_WF_DIR_IN, XI_WF_T_F64, "x", "5"}));      // a number literal
    CHECK(one({XI_WF_DIR_IN, XI_WF_T_STR, "x", "\"a\""}));
    CHECK(one({XI_WF_DIR_IN, XI_WF_T_JSON, "x", "[1,2]"}));
    CHECK(one({XI_WF_DIR_IN, XI_WF_T_BOOL, "x", "true"}));
}

static void test_io_check() {
    SECTION("I/O check: missing / mistyped / defaulted inputs, outputs (one resolve per pack)");
    xi::install_pack_abi();
    const xi_pack_v1* fi = xi::pack_v1_iface();
    auto& reg = xi::PackRegistry::instance();
    xi::wf::Decl d;
    d.name = "w";
    d.inputs = {{"img", XI_WF_T_IMAGE, true, ""}, {"cfg", XI_WF_T_JSON, false, "{}"},
                {"thr", XI_WF_T_F64, true, ""}};
    d.outputs = {{"n", XI_WF_T_I64, true, ""}};

    // No pack at all: the first required input is named.
    CHECK(xi::wf::check_inputs(nullptr, d) == "missing_input:img");

    std::vector<uint8_t> px(16, 7);
    xi_pack_builder b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", 4, 4, 1, px.data());
    fi->builder_add_f64(b, "thr", 5.0);
    xi_pack_handle ok = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(reg.pack(ok), d).empty());   // cfg absent: optional
    CHECK(xi::wf::check_outputs(reg.pack(ok), d) == "missing_output:n");

    SECTION("I/O check: f64 is STRICT (an I64 entry is not read by get_f64) (#5)");
    b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", 4, 4, 1, px.data());
    fi->builder_add_i64(b, "thr", 5);
    xi_pack_handle int_thr = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(reg.pack(int_thr), d) == "bad_type:thr");
    double dv = 0;
    CHECK(fi->get_f64(int_thr, "thr", &dv) == 0);   // the reader agrees: no value
    CHECK(fi->get_f64(ok, "thr", &dv) == 1 && dv == 5.0);

    SECTION("I/O check: image requires an xi/image descriptor; any blob is a blob (#5)");
    const xi_pack_v4* f4 = xi::pack_v4_iface();
    b = fi->builder_new();
    {
        xi::mp::Writer w;
        w.map(1); w.key("t"); w.str("acme/pointcloud");
        auto desc = w.take();
        uint8_t payload[8] = {};
        CHECK(f4->builder_add_blob(b, "img", desc.data(), (int32_t)desc.size(), payload, 8) == 1);
    }
    fi->builder_add_f64(b, "thr", 1.0);
    xi_pack_handle notimg = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(reg.pack(notimg), d) == "bad_type:img");
    xi::wf::Decl db = d;
    db.inputs[0].type = XI_WF_T_BLOB;
    CHECK(xi::wf::check_inputs(reg.pack(notimg), db).empty());

    b = fi->builder_new();
    fi->builder_add_str(b, "img", "x", 1);              // wrong type
    fi->builder_add_f64(b, "thr", 1.0);
    xi_pack_handle bad = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(reg.pack(bad), d) == "bad_type:img");

    b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", 4, 4, 1, px.data());
    fi->builder_add_f64(b, "thr", 1.0);
    fi->builder_add_i64(b, "cfg", 1);                    // optional present but mistyped
    xi_pack_handle badopt = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(reg.pack(badopt), d) == "bad_type:cfg");

    b = fi->builder_new();
    fi->builder_add_i64(b, "n", 3);
    xi_pack_handle out = fi->builder_seal(b);
    CHECK(xi::wf::check_outputs(reg.pack(out), d).empty());
    b = fi->builder_new();
    fi->builder_add_str(b, "n", "3", 1);
    xi_pack_handle out_bad = fi->builder_seal(b);
    CHECK(xi::wf::check_outputs(reg.pack(out_bad), d) == "bad_type:n");
    // A workflow that wrote nothing (no reply pack) with no declared outputs is fine.
    xi::wf::Decl none;
    CHECK(xi::wf::check_outputs(nullptr, none).empty());
    CHECK(xi::wf::check_outputs(nullptr, d) == "missing_output:n");

    for (auto h : {ok, int_thr, notimg, bad, badopt, out, out_bad}) fi->release(h);
}

static void test_seq_gapless() {
    SECTION("wf_seq: gapless + unique under concurrent emitters");
    xi::wf::WorkflowRt rt("main");
    constexpr int kThreads = 8, kPer = 20000;
    std::vector<std::vector<uint64_t>> got(kThreads);
    std::vector<std::thread> th;
    for (int t = 0; t < kThreads; ++t)
        th.emplace_back([&, t] { for (int i = 0; i < kPer; ++i) got[t].push_back(rt.next_seq()); });
    for (auto& x : th) x.join();
    std::set<uint64_t> all;
    for (auto& v : got) all.insert(v.begin(), v.end());
    CHECK(all.size() == (size_t)kThreads * kPer);
    CHECK(*all.begin() == 1 && *all.rbegin() == (uint64_t)kThreads * kPer);
    // Registry records are immortal per name: the counter survives a re-get.
    auto* a = xi::wf::Registry::instance().get("w1");
    a->next_seq();
    CHECK(xi::wf::Registry::instance().get("w1") == a && a->seq.load() == 1);
}

static void test_trace() {
    SECTION("use-trace: first use only, members, reset, overflow");
    auto& ix = xi::wf::TraceIndex::instance();
    const uint32_t a = ix.index_of("cam0"), b = ix.index_of("blob");
    CHECK(ix.index_of("cam0") == a && a != b && ix.name_of(b) == "blob");
    ix.release(a);   // the second index_of("cam0") holder
    xi::wf::WorkflowRt rt("t");
    rt.note_use(a);
    CHECK(xi::wf::trace_growth().exchange(false));
    rt.note_use(a);                           // steady state: no growth
    CHECK(!xi::wf::trace_growth().load());
    CHECK(rt.trace.has(a) && !rt.trace.has(b));
    rt.note_use(b);
    CHECK(xi::wf::trace_growth().exchange(false));
    auto m = rt.trace.members();
    CHECK(m.size() == 2);
    rt.note_use(xi::wf::TraceIndex::kNone);  // a non-adapter instance: ignored
    CHECK(rt.trace.members().size() == 2);
    // Concurrent first uses: exactly one reports the growth per index.
    xi::wf::TraceSet ts;
    std::atomic<int> firsts{0};
    std::vector<std::thread> th;
    for (int t = 0; t < 8; ++t)
        th.emplace_back([&] { for (uint32_t i = 0; i < 500; ++i) if (ts.note(i)) ++firsts; });
    for (auto& x : th) x.join();
    CHECK(firsts.load() == 500);
    CHECK(ts.members().size() == 500);
    CHECK(ts.note(xi::wf::TraceSet::kBits + 3) && ts.overflow());
    ts.reset();
    CHECK(ts.members().empty() && !ts.overflow());
    ix.release(a);
    ix.release(b);
}

static void test_trace_lifecycle() {
    SECTION("trace index: retire on removal/rename, no inherited relations, compaction (#2/#15)");
    auto& ix = xi::wf::TraceIndex::instance();
    ix.compact();
    const uint32_t hp = ix.index_of("hp");
    xi::wf::WorkflowRt rt("lc");
    rt.note_use(hp);
    // Remove: the adapter goes (release) and the name is retired.
    ix.release(hp);
    ix.retire("hp");
    bool retired = false;
    CHECK(ix.name_of(hp, &retired) == "hp" && retired);
    // Recreate the same name: a NEW index; the old trace still names the old one.
    const uint32_t hp2 = ix.index_of("hp");
    CHECK(hp2 != hp);
    CHECK(ix.name_of(hp2, &retired) == "hp" && !retired);
    auto m = rt.trace.members();
    CHECK(m.size() == 1 && m[0] == hp);
    // Quiescent boundary: everything unheld is reusable; held names survive.
    const size_t before = ix.capacity_used();
    rt.trace.reset();
    ix.compact();
    CHECK(ix.capacity_used() == 1);   // only hp2 (still held)
    CHECK(ix.index_of("hp") == hp2);  // live mapping kept
    ix.release(hp2);
    (void)before;
    // Cumulative churn does not leak capacity across project boundaries.
    for (int round = 0; round < 5; ++round) {
        std::vector<uint32_t> ids;
        for (int i = 0; i < 1000; ++i) ids.push_back(ix.index_of("tmp_" + std::to_string(round) + "_" + std::to_string(i)));
        for (auto id : ids) ix.release(id);
        ix.compact();
    }
    ix.release(ix.index_of("hp"));   // drop the remaining holders of hp2
    ix.release(hp2);
    ix.compact();
    const uint32_t fresh = ix.index_of("after_churn");
    CHECK(fresh < xi::wf::TraceSet::kBits);
    ix.release(fresh);
}

static void test_published_state_order() {
    SECTION("workflow state follows the highest published wf_seq (#9/#10)");
    xi::wf::WorkflowRt rt("st");
    // A (seq 2, crash) publishes AFTER B (seq 3, clean): the state stays clean.
    CHECK(!rt.publish_outcome(3, false));
    CHECK(!rt.publish_outcome(2, true) && !rt.error());
    CHECK(rt.publish_outcome(4, true) && rt.error());
    CHECK(rt.publish_outcome(5, false) && !rt.error());
    rt.publish_outcome(6, true);
    rt.clear_error();
    CHECK(!rt.error() && !rt.publish_outcome(6, true));   // the seq survives the clear
    // Concurrent publishers: the final state is the max-seq outcome.
    xi::wf::WorkflowRt c("conc");
    std::vector<std::thread> th;
    std::atomic<uint64_t> next{0};
    for (int t = 0; t < 8; ++t)
        th.emplace_back([&] {
            for (int i = 0; i < 20000; ++i) {
                const uint64_t s = next.fetch_add(1) + 1;
                c.publish_outcome(s, (s % 3) == 0);
            }
        });
    for (auto& x : th) x.join();
    const uint64_t last = next.load();
    CHECK((c.st.load() >> 1) == last);
    CHECK(c.error() == ((last % 3) == 0));
}

// ---- P2b-2: subscriptions, $tag filter, zero-copy fan-out -------------------
static void test_subscriptions() {
    SECTION("P2b-2 tag_matches: no tags = every frame; tags = exact match of one");
    using xi::wf::tag_matches;
    const std::vector<std::string> none, top{"top"}, two{"top", "side"};
    CHECK(tag_matches(none, std::nullopt));
    CHECK(tag_matches(none, std::string_view("anything")));
    CHECK(!tag_matches(top, std::nullopt));               // untagged frame: filtered out
    CHECK(tag_matches(top, std::string_view("top")));
    CHECK(!tag_matches(top, std::string_view("side")));
    CHECK(!tag_matches(top, std::string_view("TOP")));    // exact, case-sensitive
    CHECK(!tag_matches(top, std::string_view("to")));
    CHECK(tag_matches(two, std::string_view("side")));

    SECTION("P2b-2 frame_tag: reads the reserved `$tag` str key on the borrowed pack");
    xi::install_pack_abi();
    const xi_pack_v1* fi = xi::pack_v1_iface();
    auto& reg = xi::PackRegistry::instance();
    xi_pack_builder b = fi->builder_new();
    fi->builder_add_str(b, "$tag", "top", 3);
    fi->builder_add_i64(b, "seq", 1);
    xi_pack_handle tagged = fi->builder_seal(b);
    b = fi->builder_new();
    fi->builder_add_i64(b, "seq", 2);
    xi_pack_handle untagged = fi->builder_seal(b);
    b = fi->builder_new();
    fi->builder_add_i64(b, "$tag", 7);                    // not a str: no tag
    xi_pack_handle badtag = fi->builder_seal(b);
    CHECK(xi::wf::frame_tag(tagged) && *xi::wf::frame_tag(tagged) == "top");
    CHECK(!xi::wf::frame_tag(untagged));
    CHECK(!xi::wf::frame_tag(badtag));
    CHECK(!xi::wf::frame_tag(XI_PACK_NULL));

    SECTION("P2b-2 fan_out: N subscribers share ONE pack handle, one ref each (no copy)");
    const size_t live0 = reg.live_frames();
    std::vector<std::vector<uint8_t>> px(1, std::vector<uint8_t>(64 * 48 * 3, 9));
    b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "frame", 64, 48, 3, px[0].data());
    xi_pack_handle frame = fi->builder_seal(b);            // rc 1 = the bus's event ref
    CHECK(reg.refcount(frame) == 1);
    const xi::Pack* before = reg.pack(frame);
    xi::TriggerEvent ev;
    ev.leader_source = "cam0";
    ev.pack = frame;
    std::vector<xi::TriggerEvent> got;
    xi::wf::fan_out(std::move(ev), 3, [&](size_t i, xi::TriggerEvent&& e) {
        CHECK(i == got.size());
        got.push_back(std::move(e));
    });
    CHECK(got.size() == 3);
    for (auto& e : got) CHECK(e.pack == frame && e.leader_source == "cam0");   // same blob handle
    CHECK(ev.pack == XI_PACK_NULL);                        // the original ref moved into the last
    CHECK(reg.refcount(frame) == 3);                       // one ref per subscriber
    CHECK(reg.pack(frame) == before);                      // the same sealed pack object
    CHECK(reg.live_frames() == live0 + 1);                 // no new pack was created
    for (auto& e : got) { reg.release(e.pack); e.pack = XI_PACK_NULL; }
    CHECK(reg.refcount(frame) == 0 && reg.live_frames() == live0);   // freed exactly once

    SECTION("P2b-2 fan_out: a single subscriber takes NO extra ref (legacy cost)");
    b = fi->builder_new();
    fi->builder_add_i64(b, "seq", 3);
    xi_pack_handle one = fi->builder_seal(b);
    xi::TriggerEvent e1; e1.pack = one;
    int calls = 0;
    xi::wf::fan_out(std::move(e1), 1, [&](size_t, xi::TriggerEvent&& e) {
        ++calls;
        CHECK(reg.refcount(one) == 1);
        reg.release(e.pack);
    });
    CHECK(calls == 1 && reg.refcount(one) == 0);

    SECTION("P2b-2 per-subscriber overflow is independent: a slow subscriber drops, a fast one keeps all");
    // Two bounded drop_oldest queues fed by fan_out (the lane enqueue rule): the
    // slow one (depth 2, never drained) sheds its OWN oldest frames; the fast one
    // (drained every frame) receives every frame. Refs balance exactly.
    std::deque<xi::TriggerEvent> slow;
    std::vector<int64_t> fast_seen;
    uint64_t slow_drops = 0;
    const size_t live1 = reg.live_frames();
    for (int i = 0; i < 20; ++i) {
        b = fi->builder_new();
        fi->builder_add_i64(b, "seq", i);
        xi::TriggerEvent e; e.pack = fi->builder_seal(b); e.arrival_id = i;
        xi::wf::fan_out(std::move(e), 2, [&](size_t sub, xi::TriggerEvent&& x) {
            if (sub == 0) {                                // slow: depth 2, drop_oldest
                if (slow.size() >= 2) { reg.release(slow.front().pack); slow.pop_front(); ++slow_drops; }
                slow.push_back(std::move(x));
            } else {                                       // fast: consumes at once
                fast_seen.push_back(x.arrival_id);
                reg.release(x.pack);
            }
        });
    }
    CHECK(fast_seen.size() == 20 && slow_drops == 18 && slow.size() == 2);
    CHECK(slow.back().arrival_id == 19);
    for (auto& e : slow) reg.release(e.pack);
    CHECK(reg.live_frames() == live1);

    reg.release(tagged); reg.release(untagged); reg.release(badtag);
}

// Review #16: a throw part-way through a fan-out releases every ref not yet
// handed to a subscriber (incl. ev's own) — the pack returns to its baseline.
static void test_fan_out_exception_safety() {
    SECTION("fan_out: a throwing deliver releases the undispatched refs");
    auto& reg = xi::PackRegistry::instance();
    const xi_pack_v1* fi = xi::pack_v1_iface();
    xi_pack_builder b = fi->builder_new();
    fi->builder_add_i64(b, "n", 1);
    xi_pack_handle h = fi->builder_seal(b);   // our ref (rc 1)
    reg.retain_n(h, 1);                       // the event's ref (rc 2)
    xi::TriggerEvent ev;
    ev.pack = h;
    size_t delivered = 0;
    bool threw = false;
    try {
        xi::wf::fan_out(std::move(ev), 4, [&](size_t i, xi::TriggerEvent&& e) {
            if (i == 1) throw std::runtime_error("enqueue failed");
            ++delivered;
            reg.release(e.pack);   // the subscriber consumed its ref
        });
    } catch (const std::exception&) { threw = true; }
    CHECK(threw && delivered == 1);
    // Subscriber 1 owned its ref when it threw (its own releaser's job — here
    // nobody released it, so release it as that subscriber would have).
    reg.release(h);
    // Back to our single ref: the release below must be the last one.
    CHECK(reg.pack(h) != nullptr);
    reg.release(h);
    CHECK(reg.pack(h) == nullptr);
}

// ---- P2b-3: call chain + call pool ------------------------------------------
namespace {
struct FnTask : xi::wf::CallTask {
    std::function<void(FnTask&)> fn;
    bool ran = false, skipped = false;
    std::atomic<bool> started{false};
    void execute() override { ran = true; started = true; if (fn) fn(*this); }
    void never_ran() override { skipped = true; }
};
std::shared_ptr<FnTask> call_task(const xi::wf::CallNode* owner, xi::wf::WorkflowRt* rt, std::function<void(FnTask&)> fn) {
    auto t = std::make_shared<FnTask>();
    t->owner = owner;
    t->node.wf = rt;
    t->node.parent = owner;
    t->fn = std::move(fn);
    return t;
}
void until(const std::function<bool()>& f) {
    for (int i = 0; i < 5000 && !f(); ++i) std::this_thread::sleep_for(std::chrono::milliseconds(1));
}
} // namespace

static void test_call_chain() {
    SECTION("call chain: cycle paths, trace attributed to every caller");
    xi::wf::WorkflowRt a("a"), b("b"), c("c");
    xi::wf::CallNode na{&a, nullptr}, link{nullptr, &na}, nb{&b, &link};
    xi::wf::CommitGate gate;
    CHECK(xi::wf::call_cycle(nb, &c).empty());
    CHECK(xi::wf::call_cycle(nb, &a) == "a>b>a");
    CHECK(xi::wf::call_cycle(nb, &b) == "b>b");
    xi::wf::trace_growth() = false;
    CHECK(gate.use(nb, 7) && gate.call(nb, &c));
    CHECK(xi::wf::trace_growth().exchange(false));          // a callee's growth is published by any run
    CHECK(a.callees.has(c.index) && b.callees.has(c.index) && !c.callees.has(c.index));
    CHECK(a.trace.members() == std::vector<uint32_t>{7} && b.trace.members() == std::vector<uint32_t>{7});
    CHECK(c.trace.members().empty());
}

static void test_call_pool() {
    SECTION("call pool: nested waits on a full pool do not deadlock");
    xi::wf::WorkflowRt a("a"), b("b");
    {
        xi::wf::CallPool pool(2, 80);
        xi::wf::CallNode run{&a, nullptr};
        std::atomic<int> done{0};
        std::vector<std::shared_ptr<FnTask>> ts;
        // Far more than 2 threads; each call starts and waits for one more.
        for (int i = 0; i < 40; ++i) {
            ts.push_back(call_task(&run, &b, [&](FnTask& t) {
                auto in = call_task(&t.node, &a, [&](FnTask&) { ++done; });
                pool.start(in);
                pool.wait(in);
                pool.drain(&t.node);
                ++done;
            }));
            pool.start(ts.back());
        }
        for (auto& t : ts) { pool.wait(t); CHECK(pool.ready(t)); }
        CHECK(done == 80 && pool.live() == 0);
    }
    SECTION("call pool: cancel reaches one call and what it started, nothing else");
    {
        xi::wf::CallPool pool(3, 64);
        xi::wf::CallNode run{&a, nullptr}, other{&b, nullptr};
        auto spin = [](FnTask& t) { until([&] { return t.token.cancelled.load(); }); };
        std::atomic<bool> release{false};
        std::shared_ptr<FnTask> inner;
        auto outer = call_task(&run, &a, [&](FnTask& t) {
            inner = call_task(&t.node, &b, spin);
            pool.start(inner);
            until([&] { return inner->started.load(); });
            t.started = true;
            pool.wait(inner);
        });
        auto bystander = call_task(&run, &a, [&](FnTask&) { until([&] { return release.load(); }); });
        pool.start(bystander);
        until([&] { return bystander->started.load(); });
        pool.start(outer);
        until([&] { return pool.live() == 3; });
        until([&] { return inner && inner->started.load(); });
        pool.cancel(outer);
        pool.wait(outer);
        CHECK(inner->token.cancelled && outer->token.cancelled);
        CHECK(!bystander->token.cancelled && !pool.ready(bystander));
        // Queued + cancelled: never runs. (All three threads are kept busy.)
        std::vector<std::shared_ptr<FnTask>> busy;
        for (int i = 0; i < 2; ++i) {
            busy.push_back(call_task(&other, &b, [&](FnTask&) { until([&] { return release.load(); }); }));
            pool.start(busy.back());
            until([&] { return busy.back()->started.load(); });
        }
        auto queued = call_task(&run, &b, nullptr);
        pool.start(queued);
        pool.cancel(queued);
        CHECK(pool.ready(queued) && queued->skipped && !queued->ran);
        // drain(run) cancels run's calls only and returns once they ended.
        auto mine = call_task(&run, &b, nullptr);
        pool.start(mine);
        std::thread t([&] { std::this_thread::sleep_for(std::chrono::milliseconds(50)); release = true; });
        pool.drain(&run);
        CHECK(pool.ready(bystander) && bystander->token.cancelled && mine->skipped);
        CHECK(!busy[0]->token.cancelled && !busy[1]->token.cancelled);
        t.join();
        pool.drain(&other);
        CHECK(pool.live() == 0);
    }
    SECTION("call pool: drain on unwind; threads restart after stop_threads");
    {
        xi::wf::CallPool pool(2, 8);
        std::shared_ptr<FnTask> t;
        bool ended = false;
        try {
            xi::wf::CallNode run{&a, nullptr};
            xi::wf::CallDrain d(pool, &run);
            t = call_task(&run, &b, [&](FnTask& x) { until([&] { return x.token.cancelled.load(); }); ended = true; });
            pool.start(t);
            until([&] { return t->started.load(); });
            throw std::runtime_error("the caller crashed");
        } catch (const std::exception&) { CHECK(ended && pool.live() == 0); }
        pool.stop_threads();
        xi::wf::CallNode run{&a, nullptr};
        auto again = call_task(&run, &b, nullptr);
        pool.start(again);
        pool.wait(again);
        CHECK(again->ran);
    }
    SECTION("call pool: a child started AFTER its caller was cancelled never runs");
    {
        xi::wf::CallPool pool(2, 8);
        xi::wf::CallNode run{&a, nullptr};
        std::atomic<bool> cancelled{false};
        std::shared_ptr<FnTask> child, grandchild;
        xi::wf::CallPool::Started how{};
        auto parent = call_task(&run, &a, [&](FnTask& t) {
            until([&] { return cancelled.load(); });   // past its own cancellation check
            // Through a synchronous call's two frames, as the host builds them.
            xi::wf::CallNode callee{&b, &t.node}, link{nullptr, &callee};
            child = call_task(&link, &b, [](FnTask& c) { until([&] { return c.token.cancelled.load(); }); });
            how = pool.start(child);
            pool.wait(child);   // must not hang
            pool.drain(&link);
        });
        pool.start(parent);
        until([&] { return parent->started.load(); });
        pool.cancel(parent);
        cancelled = true;
        pool.wait(parent);
        CHECK(how == xi::wf::CallPool::Started::Cancelled && child->skipped && !child->ran && child->token.cancelled);
        CHECK(pool.live() == 0 && run.tasks.own == 0);
    }
    SECTION("call pool: a full run is refused, other runs are not; nothing runs on the caller");
    {
        xi::wf::CallPool pool(1, 3);
        xi::wf::CallNode run{&a, nullptr}, other{&b, nullptr};
        std::atomic<bool> release{false};
        const auto me = std::this_thread::get_id();
        std::atomic<bool> on_caller{false};
        auto body = [&](FnTask&) {
            if (std::this_thread::get_id() == me) on_caller = true;
            until([&] { return release.load(); });
        };
        std::vector<std::shared_ptr<FnTask>> ts;
        for (int i = 0; i < 3; ++i) {
            ts.push_back(call_task(&run, &b, body));
            CHECK(pool.start(ts.back()) == xi::wf::CallPool::Started::Queued);
        }
        auto over = call_task(&run, &b, body);
        CHECK(pool.start(over) == xi::wf::CallPool::Started::Full);
        CHECK(pool.ready(over) && !over->ran && !over->skipped);
        pool.wait(over);   // returns at once
        auto theirs = call_task(&other, &a, body);
        CHECK(pool.start(theirs) == xi::wf::CallPool::Started::Queued);
        // A run that started nothing drains without looking at the others' calls.
        xi::wf::CallNode idle{&a, nullptr};
        pool.drain(&idle);
        CHECK(pool.live() == 4 && !ts[0]->token.cancelled);
        // A queued task is cancelled without waiting for the running one.
        pool.cancel(ts[2]);
        CHECK(ts[2]->skipped && pool.live() == 3 && run.tasks.own == 2);
        release = true;
        pool.drain(&other);
        pool.drain(&run);
        CHECK(!on_caller && pool.live() == 0 && run.tasks.run == 0 && other.tasks.run == 0);
    }
    SECTION("call pool: every pool thread polls ready() on a child: all of them finish");
    {
        xi::wf::CallPool pool(2, 64);
        xi::wf::CallNode run{&a, nullptr};
        std::atomic<int> in{0}, done{0};
        std::vector<std::shared_ptr<FnTask>> ts;
        for (int i = 0; i < 2; ++i) {
            ts.push_back(call_task(&run, &a, [&](FnTask& t) {
                ++in;
                until([&] { return in.load() == 2; });   // both threads are taken now
                // The child runs until its poller cancels it: a poll that ran it
                // in place would never get there.
                auto c = call_task(&t.node, &b, [](FnTask& x) { until([&] { return x.token.cancelled.load(); }); });
                pool.start(c);
                until([&] { return pool.ready(c) || c->started.load(); });
                if (c->started) ++done;
                CHECK(!pool.ready(c));
                pool.cancel(c);
                until([&] { return pool.ready(c); });
                pool.drain(&t.node);
            }));
            pool.start(ts.back());
        }
        until([&] { return in.load() == 2; });   // so that wait() runs neither of them here
        for (auto& t : ts) pool.wait(t);
        CHECK(done == 2 && pool.threads() > 2 && pool.live() == 0);
    }
    SECTION("call pool: calls that wait for xi::async-style helpers polling ready(): all finish");
    {
        xi::wf::CallPool pool(2, 64);
        xi::wf::CallNode run{&a, nullptr};
        std::atomic<int> in{0}, done{0};
        std::vector<std::shared_ptr<FnTask>> ts;
        for (int i = 0; i < 2; ++i) {
            ts.push_back(call_task(&run, &a, [&](FnTask& t) {
                ++in;
                until([&] { return in.load() == 2; });   // both pool threads wait for a helper from here on
                std::thread([&] {                        // runs under the call's context, not on the pool
                    xi::wf::CallNode link{nullptr, &t.node};
                    auto c = call_task(&link, &b, [](FnTask&) {});
                    pool.start(c);
                    until([&] { return pool.ready(c); });
                    if (c->ran) ++done;
                    pool.drain(&link);
                }).join();
            }));
            pool.start(ts.back());
        }
        until([&] { return in.load() == 2; });
        for (auto& t : ts) pool.wait(t);
        CHECK(done == 2 && pool.live() == 0);
    }
    SECTION("call pool: polling a call the run itself started adds no thread");
    {
        xi::wf::CallPool pool(1, 8);
        xi::wf::CallNode run{&a, nullptr};
        std::atomic<bool> go{false};
        auto busy = call_task(&run, &b, [&](FnTask&) { until([&] { return go.load(); }); });
        auto queued = call_task(&run, &b, [](FnTask&) {});
        pool.start(busy);
        until([&] { return busy->started.load(); });
        pool.start(queued);
        for (int i = 0; i < 50; ++i) CHECK(!pool.ready(queued));
        CHECK(pool.threads() == 1 && !queued->ran);
        go = true;
        pool.drain(&run);
    }
    SECTION("call pool: the owner may die as soon as it drained (completion is published)");
    {
        xi::wf::CallPool pool(4, 64);
        for (int i = 0; i < 3000; ++i) {
            auto run = std::make_unique<xi::wf::CallNode>();
            run->wf = &a;
            auto seen = std::make_unique<int>(0);
            int* p = seen.get();
            auto t = call_task(run.get(), &b, [p](FnTask&) { *p = 1; });
            pool.start(t);
            if (i % 3) pool.wait(t); else until([&] { return t->started.load() || i % 2; });
            pool.drain(run.get());
            CHECK(t->skipped || *seen == 1);
        }
        CHECK(pool.live() == 0);
    }
}

// ---- P2b-3: the commit gate. Each case stops the commit between the first and the
// second instance (a latch) and looks at the definition PAIR a run gets.
namespace {
struct Pair { std::atomic<int> a{1}, b{1}; };
}
static void test_commit_gate() {
    using xi::wf::CommitGate; using xi::wf::WorkflowRt; using xi::wf::CallNode;
    constexpr uint32_t A = 1, B = 2, C = 3;
    auto root = [](WorkflowRt& w) { CallNode n; n.wf = &w; return n; };
    auto held = [](std::vector<const WorkflowRt*> v) { return [v] { return v; }; };

    SECTION("gate: a first use during the commit waits and then sees the new pair");
    {
        CommitGate gate; Pair def; WorkflowRt w1("w1"), w2("w2");
        const CallNode r1 = root(w1), r2 = root(w2);
        CHECK(gate.use(r1, A) && gate.use(r1, B) && gate.use(r2, C));
        CHECK(gate.close({A, B}, held({&w1})));
        def.a = 2;                                        // half committed
        std::atomic<int> got{0};
        std::thread run([&] {
            CHECK(gate.use(r2, C));                       // not a target: free to run
            if (gate.use(r2, A)) { int a = def.a; CHECK(gate.use(r2, B)); got = a * 10 + def.b; }
        });
        until([&] { return gate.parked() == 1; });
        CHECK(gate.parked() == 1 && got == 0 && !w2.trace.has(A));
        CHECK(gate.use(r1, A));                           // a held run is let through: it has to drain
        def.b = 2;
        gate.release();
        run.join();
        CHECK(got == 22 && w2.trace.has(A) && w2.trace.has(B) && gate.parked() == 0);
    }
    SECTION("gate: a run that used the target before the scan is found by the scan");
    {
        CommitGate gate; WorkflowRt w1("w1"), w2("w2");
        const CallNode r2 = root(w2);
        std::atomic<bool> scanning{false}, go{false}, used{false};
        std::thread run([&] { until([&] { return scanning.load(); }); gate.use(r2, A); used = true; });
        bool in_scan = true;
        std::thread t([&] {
            gate.close({A}, [&] {                         // under the gate mutex
                scanning = true;
                until([&] { return go.load(); });
                in_scan = w2.trace.has(A);
                return std::vector<const WorkflowRt*>{&w1};
            });
        });
        until([&] { return scanning.load(); });
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
        CHECK(!used);                                     // ordered after the scan ...
        go = true;
        t.join();
        until([&] { return gate.parked() == 1; });
        CHECK(!in_scan && !used);                         // ... so it waits
        gate.release();
        run.join();
        CHECK(used);
    }
    SECTION("gate: an unheld workflow cannot enter a held one; an allowed chain opens no door");
    {
        CommitGate gate; WorkflowRt w1("w1"), w2("w2"), h("h");
        const CallNode r1 = root(w1), r2 = root(w2), r2b = root(w2);
        gate.close({A}, held({&w1}));
        std::atomic<bool> entered{false}, used{false};
        std::thread call([&] { CHECK(gate.call(r2, &w1)); entered = true; });
        until([&] { return gate.parked() == 1; });
        CHECK(!entered);
        // The held w1 calls w2, which uses A for the first time: allowed, but w2's
        // own runs must still stop at A.
        CallNode in2{&w2, &r1};
        CHECK(gate.call(r1, &w2) && gate.use(in2, A));
        CHECK(w1.trace.has(A) && !w2.trace.has(A));
        std::thread use([&] { gate.use(r2b, A); used = true; });
        until([&] { return gate.parked() == 2; });
        CHECK(gate.parked() == 2 && !used);
        CHECK(gate.call(r2, &h));                         // h is not held
        gate.release();
        call.join(); use.join();
        CHECK(entered && used && w2.trace.has(A) && w2.callees.has(w1.index));
    }
    SECTION("gate: a waiting run whose workflow becomes held goes on (target growth)");
    {
        CommitGate gate; Pair def; WorkflowRt w1("w1"), w2("w2");
        const CallNode r1 = root(w1), r2 = root(w2);
        gate.use(r2, B);
        gate.close({A}, held({&w1}));
        std::atomic<int> got{0};
        std::thread run([&] { if (gate.use(r2, A)) got = def.a * 10 + def.b; });
        until([&] { return gate.parked() == 1; });
        CHECK(gate.use(r1, B));                           // draining, w1 uses B for the first time
        CHECK(gate.close({A, B}, held({&w1, &w2})));      // B is a target now, so w2 is held
        run.join();                                       // and its run drains: before the commit
        CHECK(got == 11);
        CHECK(!gate.close({A, B}, held({&w1, &w2})));     // nothing new: stable
        def.a = 2; def.b = 2;
        gate.release();
    }
    SECTION("gate: a failed commit turns waiting and later first uses away");
    {
        CommitGate gate; WorkflowRt w1("w1"), w2("w2");
        const CallNode r2 = root(w2);
        gate.close({A}, held({&w1}));
        std::atomic<int> r{-1};
        std::thread run([&] { r = gate.use(r2, A); });
        until([&] { return gate.parked() == 1; });
        gate.refuse();
        run.join();
        CHECK(r == 0 && !gate.use(r2, A) && !gate.call(r2, &w1) && gate.use(r2, B));
        gate.release();
        CHECK(gate.use(r2, A) && gate.call(r2, &w1));
    }
    SECTION("gate: an index past the trace capacity is never let by during a commit");
    {
        CommitGate gate; WorkflowRt w1("w1"), w2("w2");
        const CallNode r2 = root(w2);
        const uint32_t big = xi::wf::TraceSet::kBits + 5;
        gate.close({A}, held({&w1}));
        std::atomic<bool> used{false};
        std::thread run([&] { gate.use(r2, big); used = true; });
        until([&] { return gate.parked() == 1; });
        CHECK(!used && !w2.trace.overflow());
        gate.release();
        run.join();
        CHECK(w2.trace.overflow() && gate.use(r2, big + 1));
    }
    SECTION("gate: on_park brackets the wait with the ROOT frame (watchdog)");
    {
        static std::atomic<int> parks{0}; static std::atomic<int> slot{0};
        CommitGate gate; WorkflowRt w1("w1"), w2("w2"), h("h");
        gate.on_park = [](const CallNode& r, bool begin) { slot = r.wd_slot; parks += begin ? 1 : 100; };
        CallNode r2 = root(w2);
        r2.wd_slot = 7;
        const CallNode in{&h, &r2};
        gate.close({A}, held({&w1}));
        std::thread run([&] { gate.use(in, A); });
        until([&] { return gate.parked() == 1; });
        gate.release();
        run.join();
        CHECK(parks == 101 && slot == 7);
    }
    SECTION("gate: an untraced use waits for the commit; a started one holds it up");
    {
        CommitGate gate; Pair def; xi::wf::UntracedUse ua, ub, uc;
        using U = CommitGate::Untraced;
        std::atomic<bool> inside{false}, leave{false}, closed{false};
        std::thread early([&] { U u(gate, &ua); CHECK(bool(u)); inside = true; until([&] { return leave.load(); }); CHECK(def.a == 1); });
        until([&] { return inside.load(); });
        CHECK(!gate.close_untraced({&ua, &ub}, std::chrono::milliseconds(30)));   // a stuck one: bounded
        gate.open_untraced();
        std::thread commit([&] {
            CHECK(gate.close_untraced({&ua, &ub}, std::chrono::seconds(20)));
            closed = true;
        });
        std::this_thread::sleep_for(std::chrono::milliseconds(30));
        CHECK(!closed);                                   // `early` is in a target
        { U other(gate, &uc); CHECK(bool(other)); }       // not a target: free
        leave = true;
        early.join(); commit.join();
        def.a = 2;                                        // half committed
        std::atomic<int> got{0};
        std::thread worker([&] {
            int a = 0, b = 0;
            { U u(gate, &ua); if (u) a = def.a; }
            { U u(gate, &ub); if (u) b = def.b; }
            got = a * 10 + b;
        });
        until([&] { return gate.parked() == 1; });
        CHECK(gate.parked() == 1 && got == 0);
        def.b = 2;
        gate.open_untraced();
        worker.join();
        CHECK(got == 22 && ua.ever && ub.ever && ua.in == 0 && ub.in == 0);
        CHECK(!xi::wf::UntracedUse().ever);
        // Half way failed: the waiting one and a later one are turned away until the end.
        CHECK(gate.close_untraced({&ua}, std::chrono::seconds(1)));
        std::atomic<int> r{-1};
        std::thread w2([&] { U u(gate, &ua); r = bool(u); });
        until([&] { return gate.parked() == 1; });
        gate.refuse_untraced();
        w2.join();
        std::thread([&] { U u(gate, &ua); CHECK(!u); }).join();
        CHECK(r == 0 && ua.in == 0);
        gate.open_untraced();
        { U u(gate, &ua); CHECK(bool(u)); }
        // Bounded: the commit may be waiting for a lock the thread holds.
        CHECK(gate.close_untraced({&ua}, std::chrono::seconds(1)));
        { U u(gate, &ua, std::chrono::milliseconds(20)); CHECK(!u && ua.in == 0); }
        gate.control = std::this_thread::get_id();
        { U u(gate, &ua); CHECK(bool(u) && ua.in == 0); } // the committing thread itself
        gate.open_untraced();
    }
    SECTION("gate: hammer — no run ever sees a mixed pair");
    {
        CommitGate gate; Pair def;
        std::atomic<bool> stop{false};
        std::atomic<int> mixed{0}, runs{0};
        std::vector<std::unique_ptr<WorkflowRt>> wfs;
        for (int i = 0; i < 4; ++i) wfs.push_back(std::make_unique<WorkflowRt>("w" + std::to_string(i)));
        std::atomic<int> running[4]{};
        std::atomic<bool> lane_held[4]{};
        std::vector<std::thread> th;
        for (int i = 0; i < 4; ++i)
            th.emplace_back([&, i] {
                for (int n = 0; !stop; ++n) {
                    ++running[i];
                    if (lane_held[i]) { --running[i]; std::this_thread::yield(); continue; }
                    const CallNode r = root(*wfs[i]);
                    if ((n + i) % 3) {
                        gate.use(r, A); const int a = def.a;
                        gate.use(r, B); const int b = def.b;
                        if (a != b) ++mixed;
                    }
                    ++runs;
                    --running[i];
                }
            });
        until([&] { return runs.load() > 100; });   // the threads are up
        for (int c = 2; c < 3000; ++c) {
            auto scan = [&] {
                std::vector<const WorkflowRt*> v;
                for (int i = 0; i < 4; ++i) if (wfs[i]->trace.has(A) || wfs[i]->trace.has(B)) { v.push_back(wfs[i].get()); lane_held[i] = true; }
                return v;
            };
            for (bool grew = true; grew;) {
                grew = gate.close({A, B}, scan);
                for (int i = 0; i < 4; ++i) while (lane_held[i] && running[i]) std::this_thread::yield();
            }
            def.a = c;
            std::this_thread::yield();
            def.b = c;
            for (int i = 0; i < 4; ++i) { if (lane_held[i]) wfs[i]->reset_trace(); }   // drained: makes first uses again
            gate.release();
            for (auto& l : lane_held) l = false;
        }
        stop = true;
        for (auto& t : th) t.join();
        CHECK(mixed == 0);
        CHECK(runs > 100);
    }
}

int main() {
    test_call_chain();
    test_call_pool();
    test_commit_gate();
    test_parse();
    test_io_check();
    test_seq_gapless();
    test_trace();
    test_trace_lifecycle();
    test_published_state_order();
    test_subscriptions();
    test_fan_out_exception_safety();
    if (fails) { std::fprintf(stderr, "\n%d failure(s)\n", fails); return 1; }
    std::fprintf(stderr, "\nall workflow tests passed\n");
    return 0;
}
