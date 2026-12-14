//
// test_workflows.cpp — P2b-1 host side of script workflows (xi_workflow_table.hpp,
// production-ready-core.md §1.2 / §1.3): table parse, the once-per-run I/O check,
// gapless wf_seq under concurrency, and the use-trace bitset.
//
#include <xi/xi_image_blob_io.hpp>
#include <xi/xi_pack_abi.hpp>
#include <xi/xi_workflow_table.hpp>

#include <atomic>
#include <cstdio>
#include <set>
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
    CHECK(xi::wf::parse_table(nullptr, out, err) && out.empty());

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
}

static void test_io_check() {
    SECTION("I/O check: missing / mistyped / defaulted inputs, outputs");
    xi::install_pack_abi();
    const xi_pack_v1* fi = xi::pack_v1_iface();
    xi::wf::Decl d;
    d.name = "w";
    d.inputs = {{"img", XI_WF_T_IMAGE, true, ""}, {"cfg", XI_WF_T_JSON, false, "{}"},
                {"thr", XI_WF_T_F64, true, ""}};
    d.outputs = {{"n", XI_WF_T_I64, true, ""}};

    // No pack at all: the first required input is named.
    CHECK(xi::wf::check_inputs(fi, XI_PACK_NULL, d) == "missing_input:img");

    std::vector<uint8_t> px(16, 7);
    xi_pack_builder b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", 4, 4, 1, px.data());
    fi->builder_add_i64(b, "thr", 5);   // an i64 satisfies f64 (a number)
    xi_pack_handle ok = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(fi, ok, d).empty());   // cfg absent: optional
    CHECK(xi::wf::check_outputs(fi, ok, d) == "missing_output:n");

    b = fi->builder_new();
    fi->builder_add_str(b, "img", "x", 1);              // wrong type
    fi->builder_add_f64(b, "thr", 1.0);
    xi_pack_handle bad = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(fi, bad, d) == "bad_type:img");

    b = fi->builder_new();
    xi::add_u8_image(xi::pack_v4_iface(), b, "img", 4, 4, 1, px.data());
    fi->builder_add_f64(b, "thr", 1.0);
    fi->builder_add_i64(b, "cfg", 1);                    // optional present but mistyped
    xi_pack_handle badopt = fi->builder_seal(b);
    CHECK(xi::wf::check_inputs(fi, badopt, d) == "bad_type:cfg");

    b = fi->builder_new();
    fi->builder_add_i64(b, "n", 3);
    xi_pack_handle out = fi->builder_seal(b);
    CHECK(xi::wf::check_outputs(fi, out, d).empty());
    b = fi->builder_new();
    fi->builder_add_str(b, "n", "3", 1);
    xi_pack_handle out_bad = fi->builder_seal(b);
    CHECK(xi::wf::check_outputs(fi, out_bad, d) == "bad_type:n");

    for (auto h : {ok, bad, badopt, out, out_bad}) fi->release(h);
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
    xi::wf::WorkflowRt rt("t");
    rt.note_use(a);
    CHECK(rt.trace_grew.load());
    rt.trace_grew.store(false);
    rt.note_use(a);                           // steady state: no growth
    CHECK(!rt.trace_grew.load());
    rt.note_use(b);
    CHECK(rt.trace_grew.load());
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
}

int main() {
    test_parse();
    test_io_check();
    test_seq_gapless();
    test_trace();
    if (fails) { std::fprintf(stderr, "\n%d failure(s)\n", fails); return 1; }
    std::fprintf(stderr, "\nall workflow tests passed\n");
    return 0;
}
