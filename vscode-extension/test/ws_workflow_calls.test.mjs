// ws_workflow_calls.test.mjs — P2b-3 (docs/roadmap/production-ready-core.md
// §1.2): xi::workflow(..).call / call_async from a live script, commit_group
// {workflow} with the workflow-scoped barrier, and wf_gen advancing when a used
// instance's def changes.
//
// Run: node --test test/ws_workflow_calls.test.mjs (needs build/Release backend
// + toolbox config_swap_probe, mock_camera).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';
import { session, writeProject, open, parse, slash } from './helpers/wf_session.mjs';

const CALLS = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_workflow.hpp>
#include <atomic>
#include <chrono>
#include <string>
#include <thread>
#include <vector>
static std::atomic<int> g_running{0}, g_finished{0};
static std::string show(const xi::CallResult& r) {
    return std::to_string(r.code) + "|" + r.reason + "|" + (r.pack.is_fault() ? "fault" : "pack");
}
static xi::ScriptPack img_pack() {
    xi::ScriptPackBuilder b;
    std::vector<uint8_t> px(64 * 48, 7);
    b.add_image("img", 64, 48, 1, px.data());
    b.add_i64("a", 2); b.add_i64("b", 3);
    return b.seal();
}
static void nap(int ms) { std::this_thread::sleep_for(std::chrono::milliseconds(ms)); }

XI_WORKFLOW(add, XI_IN(i64, a), XI_IN(i64, b), XI_OUT(i64, sum), XI_OUT(i64, run)) {
    xi::result(7, "callee verdict");
    wf.out.add_i64("sum", *wf.in.get_i64("a") + *wf.in.get_i64("b"));
    wf.out.add_i64("run", (int64_t)xi::run_id() == (int64_t)wf.t.run_id() ? (int64_t)xi::run_id() : -1);
}
XI_WORKFLOW(no_out, XI_OUT(i64, n)) { (void)wf; }
XI_WORKFLOW(self) { auto r = xi::workflow("self").call(); wf.out.add_str("r", r.reason); }
XI_WORKFLOW(ping) { auto r = xi::workflow("pong").call(); wf.out.add_str("r", *r.pack.get_str("r")); }
XI_WORKFLOW(pong) { auto r = xi::workflow("ping").call_async(); wf.out.add_str("r", r.get().reason); }
XI_WORKFLOW(boom) { (void)wf; volatile int* p = nullptr; *p = 1; }
XI_WORKFLOW(uses_a) { xi::use("sw_a").process(wf.in); }
XI_WORKFLOW(slow, XI_OUT(i64, done)) {          // ends early when cancelled
    g_running.fetch_add(1);
    for (int i = 0; i < 600 && !xi::cancellation_requested(); ++i) nap(5);
    g_finished.fetch_add(1);
    if (!xi::cancellation_requested()) wf.out.add_i64("done", 1);
}
XI_WORKFLOW(brief, XI_OUT(i64, done)) { nap(150); wf.out.add_i64("done", xi::cancellation_requested() ? 0 : 1); }
XI_WORKFLOW(nest, XI_IN(i64, depth), XI_OUT(i64, n)) {   // each level waits for the next one's async call
    xi::ScriptPackBuilder b; b.add_i64("a", *wf.in.get_i64("depth")); b.add_i64("b", 1);
    auto f = xi::workflow("add").call_async(b.seal());
    wf.out.add_i64("n", *f.get().pack.get_i64("sum"));
}
XI_WORKFLOW(main, XI_IN(str, what, "\\"\\"")) {
    const std::string what(wf.in.get_str("what").value_or(""));
    auto say = [](const std::string& m) { xi::result(1, m); };
    auto in = img_pack();
    if (what == "sync" || what == "async") {
        xi::CallResult r;
        if (what == "sync") r = xi::workflow("add").call(in);
        else { auto f = xi::workflow("add").call_async(in); r = f.get(); }
        say(show(r) + "|" + std::to_string(*r.pack.get_i64("sum")) + "|" +
            (*r.pack.get_i64("run") == xi::run_id() ? "same_run" : "other_run") + "|" + std::to_string(r.verdict) + ":" + r.verdict_msg);
    } else if (what == "bad_missing") { xi::ScriptPackBuilder b; b.add_i64("a", 1); say(show(xi::workflow("add").call(b.seal())));
    } else if (what == "bad_type")    { xi::ScriptPackBuilder b; b.add_i64("a", 1); b.add_f64("b", 1); auto f = xi::workflow("add").call_async(b.seal()); say(show(f.get()));
    } else if (what == "bad_out")     { say(show(xi::workflow("no_out").call()));
    } else if (what == "fault_in")    { xi::ScriptPackBuilder b; b.fault("missed_trigger", "frame"); auto r = xi::workflow("add").call(b.seal());
        say(r.reason + "|" + std::string(r.pack.fault_reason().value_or("lost")) + (r.pack ? "|usable" : "|stop"));
    } else if (what == "unknown")     { say(show(xi::workflow("ghost").call()));
    } else if (what == "self")        { say(std::string(*xi::workflow("self").call().pack.get_str("r")));
    } else if (what == "loop")        { say(std::string(*xi::workflow("ping").call().pack.get_str("r")));
    } else if (what == "boom")        { say(show(xi::workflow("boom").call()));
    } else if (what == "uses")        { say(show(xi::workflow("uses_a").call(in)));
    } else if (what == "cancel") {
        auto a = xi::workflow("slow").call_async(in);
        auto b = xi::workflow("brief").call_async(in);
        for (int i = 0; i < 400 && !g_running.load(); ++i) nap(5);
        a.cancel();
        say(show(a.get()) + ";" + show(b.get()) + "|" + std::to_string(*b.get().pack.get_i64("done")));
    } else if (what == "nest") {
        std::vector<xi::CallFuture> fs;
        for (int i = 0; i < 60; ++i) {
            xi::ScriptPackBuilder b; b.add_i64("depth", i);
            fs.push_back(xi::workflow("nest").call_async(b.seal()));
        }
        long long n = 0;
        for (auto& f : fs) n += *f.get().pack.get_i64("n");
        say("n=" + std::to_string(n));
    } else if (what == "drop" || what == "crash") {
        g_running = 0; g_finished = 0;
        static std::vector<xi::CallFuture>* leaked = new std::vector<xi::CallFuture>();   // outlives the run on purpose
        leaked->clear();
        for (int i = 0; i < 20; ++i) leaked->push_back(xi::workflow("slow").call_async(img_pack()));
        for (int i = 0; i < 400 && !g_running.load(); ++i) nap(5);
        if (what == "crash") { volatile int* p = nullptr; *p = 1; }
        say("left running");
    } else if (what == "count") {
        say(std::to_string(g_running.load() - g_finished.load()) + " outstanding, " + std::to_string(g_running.load() > 0));
    } else say("plain");
}
`;

test('call / call_async: outputs, bad I/O, recursion, cancel, caller crash', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfcall-');
    writeProject(dir, { sw_a: { plugin: 'config_swap_probe', config: { value: 1 } } }, {}, CALLS);
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, dir);
        const msg = async (what) => {
            const r = await s.run({ what });
            assert.equal(r.class, 'ok', `${what}: ${JSON.stringify(r)}`);
            return r.msg;
        };
        assert.equal(await msg('plain'), 'plain');
        const base = await s.pool();

        // Outputs come back; the callee's xi::result() is handed over, not adopted.
        for (const what of ['sync', 'async'])
            assert.equal(await msg(what), '0||pack|5|same_run|7:callee verdict', what);
        assert.equal(await msg('bad_missing'), '-999006|missing_input:b|fault');
        assert.equal(await msg('bad_type'), '-999006|bad_type:b|fault');
        assert.equal(await msg('bad_out'), '-999006|missing_output:n|fault');
        assert.equal(await msg('unknown'), '-999101|workflow_not_declared:ghost|fault');
        // Recursion is refused at call time, direct and through a chain (one link async).
        assert.equal(await msg('fault_in'), 'fault_input:missed_trigger|missed_trigger|stop');
        assert.equal(await msg('self'), 'call_cycle:self>self');
        assert.equal(await msg('loop'), 'call_cycle:ping>pong>ping');
        assert.match(await msg('boom'), /^-999002\|crashed: 0xC0000005\|fault$/);
        // Cancel reaches that call only.
        assert.equal(await msg('cancel'), '-999103|cancelled|fault;0||pack|1');
        assert.equal(await msg('nest'), 'n=' + (59 * 60 / 2 + 60));

        // A run that ends, or crashes, with 20 async calls outstanding (handles
        // leaked): nothing runs on afterwards and nothing stays allocated.
        assert.equal(await msg('drop'), 'left running');
        assert.equal(await msg('count'), '0 outstanding, 1');
        const crash = await s.run({ what: 'crash' });
        assert.equal(crash.class, 'crashed');
        assert.equal(await msg('count'), '0 outstanding, 1');
        assert.equal(await msg('sync'), '0||pack|5|same_run|7:callee verdict', 'calls work after a crash');
        assert.deepEqual(await s.pool(), base, 'pack + image baselines');

        // Only `main` reports; calls are counted apart and take no wf_seq.
        assert.deepEqual([...new Set(s.results.map((r) => r.workflow))], ['main']);
        assert.equal(await msg('uses'), '0||pack');
        const w = await s.workflows();
        assert.equal(w.add.wf_seq, 0);
        assert.ok(w.add.calls >= 64, `calls counted (${w.add.calls})`);
        assert.equal(w.boom.state, 'ready', 'a called crash is the caller\'s business');
        assert.deepEqual(w.uses_a.used, ['sw_a']);
        assert.deepEqual(w.main.used, ['sw_a'], 'the callee\'s instances are the caller\'s dependency');

        // Reload while async calls are outstanding in a run: the swap waits for the
        // run, which drains its calls.
        await s.cmd('run', { meta: { what: 'drop' } });
        await s.cmd('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        assert.equal(await msg('async'), '0||pack|5|same_run|7:callee verdict');
        assert.deepEqual(await s.pool(), base, 'baselines after the reload');
    });
});

const SCOPED = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_workflow.hpp>
#include <chrono>
#include <string>
#include <thread>
static void rep(xi::WorkflowCtx& wf) { xi::result(1, std::to_string(wf.in.get_i64("seq").value_or(-1))); }
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::result(1, "main"); }
XI_WORKFLOW(helper) { xi::use("a").process(wf.in); }
XI_WORKFLOW(w1) {                       // uses a only through helper
    xi::workflow("helper").call(wf.in); xi::use("shared").process(wf.in);
    std::this_thread::sleep_for(std::chrono::milliseconds(250)); rep(wf);
}
XI_WORKFLOW(w2) { xi::use("b").process(wf.in); xi::use("shared").process(wf.in); rep(wf); }
XI_WORKFLOW(w3) { xi::use("b").process(wf.in); rep(wf); }
`;

test('commit_group {workflow} holds only the workflows it touches; a used def change moves wf_gen', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfscope-'), machine = tmpProject('xi-wfscope-m-');
    const probe = { plugin: 'config_swap_probe', config: { value: 1 } };
    const cam = { plugin: 'mock_camera', config: { width: 64, height: 48, fps: 40 } };
    writeProject(dir, { a: probe, b: probe, shared: probe, cam1: cam, cam2: cam, cam3: cam }, {
        workflows: {
            w1: { subscribe: [{ source: 'cam1' }], queue_depth: 1 },
            w2: { subscribe: [{ source: 'cam2' }], queue_depth: 1000 },
            w3: { subscribe: [{ source: 'cam3' }], queue_depth: 1000 },
        },
    }, SCOPED);
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, dir);
        await s.cmd('subscribe_events', { kinds: ['workflow_state', 'run_result'] });
        const prepare = (name, value) => s.cmd('prepare_instance', { name, def: { value } });
        const active = async (name) => (await s.cmd('exchange_instance', { name, cmd: { command: 'get_status' } })).active;

        await prepare('a', 2);
        let r = await s.cmd('commit_group', { workflow: 'w1', instances: ['a'] });
        assert.equal(r.barrier, 'workflow');   // the lanes are up from the compile on
        for (const [args, err] of [[{ workflow: 'nope' }, /unknown workflow 'nope'/], [{ workflow: 'w1' }, /used no instance yet/]]) {
            const bad = await s.raw('commit_group', args);
            assert.equal(bad.ok, false);
            assert.match(bad.error, err);
        }

        for (const cam of ['cam1', 'cam2']) await s.cmd('exchange_instance', { name: cam, cmd: { command: 'start' } });
        const n = (wf) => s.results.filter((x) => x.workflow === wf && x.class === 'ok').length;
        await s.until(() => n('w1') >= 2 && n('w2') >= 10, 20000, 'both workflows run');

        // A change of `a` touches w1 (through helper) and w3 (it has not run: an
        // unknown trace counts as touching everything), never w2.
        const w0 = await s.workflows();
        assert.deepEqual(w0.w1.used.sort(), ['a', 'shared']);
        assert.equal(w0.w3.health, 'unknown');
        await prepare('a', 10);
        // Commit early in a w1 run: the barrier lasts as long as that run still takes (250 ms in all).
        // Near its end, or between two runs, it is over before the next frame of w2 (25 ms). A frame
        // for w1 is always waiting, so 60 ms after a result the next run is well under way.
        const ran = n('w1');
        await s.until(() => n('w1') > ran, 10000, 'the next w1 run');
        await s.pump(60);
        const mark = s.journal.length;
        r = await s.cmd('commit_group', { workflow: 'w1', instances: ['a'] });
        assert.equal(r.status, 'committed');
        assert.equal(r.barrier, 'workflow');
        assert.deepEqual(r.held_workflows, ['w1', 'w3']);
        assert.equal(await active('a'), 10);

        const w1 = await s.workflows();
        for (const w of ['w1', 'helper']) assert.ok(w1[w].wf_gen > w0[w].wf_gen, `${w}: new wf_gen`);
        assert.equal(w1.w2.wf_gen, w0.w2.wf_gen, 'w2 keeps its generation');
        assert.equal(w1.w1.switching, false);

        // The journal shows `switching` around the barrier for the held workflows
        // only, and w2 publishing results inside it (w1's run takes 250 ms).
        const gen1 = w1.w1.wf_gen;
        await s.until(() => s.results.some((x) => x.workflow === 'w1' && x.prov.wf_gen === gen1 && x.class === 'ok'), 10000, 'w1 resumes on the new gen');
        const ev = s.journal.slice(mark);
        const st = (wf, on) => ev.find((e) => e.kind === 'workflow_state' && e.data.workflow === wf && e.data.switching === on);
        const on = st('w1', true), off = ev.find((e) => e.kind === 'workflow_state' && e.data.workflow === 'w1' && !e.data.switching && e.seq > on.seq);
        assert.ok(on && off, 'w1 switching on, then off');
        assert.ok(st('w3', true));
        assert.ok(!st('w2', true), 'w2 never switching');
        const within = (wf) => ev.filter((e) => e.kind === 'run_result' && e.data.workflow === wf && e.data.class === 'ok' && e.seq > on.seq && e.seq < off.seq);
        const at = (wf) => s.journal.filter((e) => e.kind === 'run_result' && e.data.workflow === wf && e.data.class === 'ok'
            && Math.abs(e.ts_ms - on.ts_ms) < 400).map((e) => e.ts_ms - on.ts_ms).join(' ');
        assert.ok(within('w2').length >= 1, `w2 keeps running during the barrier (it took ${off.ts_ms - on.ts_ms} ms; ms from its begin: w1 ${at('w1')}; w2 ${at('w2')})`);
        assert.ok(within('w1').length <= 1, 'w1: at most the run the barrier drained');

        // Repeat under load: w2 loses no frame.
        for (let i = 0; i < 4; ++i) {
            await prepare('a', 20 + i);
            r = await s.cmd('commit_group', { workflow: 'w1', instances: ['a'] });
            assert.ok(!r.held_workflows.includes('w2'));
        }
        // `shared` is used by both: both held. On its own the selector targets the
        // workflow's trace (w3 is unknown still).
        await prepare('shared', 5);
        r = await s.cmd('commit_group', { workflow: 'w1', instances: ['shared'] });
        assert.deepEqual(r.held_workflows, ['w1', 'w2', 'w3']);
        assert.equal(await active('shared'), 5);
        r = await s.cmd('commit_group', { workflow: 'w2' });
        assert.deepEqual(r.results.map((x) => x.name).sort(), ['b', 'shared']);
        assert.deepEqual(r.held_workflows, ['w1', 'w2', 'w3']);

        const before = n('w2');
        await s.until(() => n('w2') > before + 5, 10000, 'w2 runs on');
        await s.cmd('exchange_instance', { name: 'cam2', cmd: { command: 'stop' } });
        await s.pump(500);
        const w2 = s.results.filter((x) => x.workflow === 'w2');
        assert.equal(w2.filter((x) => x.class !== 'ok').length, 0, 'w2: no drop, no failure');
        const seqs = w2.map((x) => Number(x.msg));
        for (let i = 1; i < seqs.length; ++i) assert.equal(seqs[i], seqs[i - 1] + 1, 'w2: every frame, in order');
        assert.ok(s.results.some((x) => x.workflow === 'w1' && x.class === 'dropped'), 'w1 overflowed its own lane while held/slow');

        // Plain def change: every workflow that uses the instance, and only those.
        const g0 = await s.workflows();
        const set = await s.cmd('set_instance_def', { name: 'shared', def: { value: 77 } });
        const g1 = await s.workflows();
        for (const w of ['w1', 'w2']) assert.ok(g1[w].wf_gen > g0[w].wf_gen, `${w} bumped`);
        for (const w of ['w3', 'helper', 'main']) assert.equal(g1[w].wf_gen, g0[w].wf_gen, `${w} unchanged`);
        const lines = readFileSync(join(machine, 'history', 'workflows.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
        const last = lines.find((l) => l.workflow === 'w2' && l.wf_gen === g1.w2.wf_gen);
        assert.deepEqual(last.cause, { instance: 'shared', def_gen: set.def_gen });
        assert.deepEqual(last.used.map((u) => u.instance).sort(), ['b', 'shared']);
        assert.equal(last.used.find((u) => u.instance === 'shared').def_gen, set.def_gen);
        for (const u of last.used) assert.match(u.hash, /^[0-9a-f]{64}$/);
    }, { args: [`--machine-dir=${machine}`] });
});

// A partial scoped commit must not resume on a half-applied set: ALL dispatch
// stops (as with the global barrier), the held lanes included.
const BAD_COMMIT = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <stdexcept>
class BadCommit : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { v_ = xi::Json::parse(j)["value"].as_int(0); return true; }
    std::string get_def() const override { return xi::Json::object().set("value", v_.load()).dump(); }
    void process(xi::PackIn&, xi::PackOut&) override {}
private:
    std::atomic<int> v_{0};
};
XI_PLUGIN_IMPL(BadCommit)
XI_PLUGIN_PACK_DOOR(BadCommit)
// Hand-written pair: XI_PLUGIN_STAGED swallows a commit() exception, so the host
// would see a success.
extern "C" XI_EXPORT int xi_plugin_prepare(void*, const char*, const char*) { return 0; }
extern "C" XI_EXPORT void xi_plugin_commit(void*) { throw std::runtime_error("no"); }
`;

test('a failed scoped commit stops dispatch and clears switching', { timeout: 400000 }, async () => {
    const dir = tmpProject('xi-wfpart-');
    const cam = { plugin: 'mock_camera', config: { width: 64, height: 48, fps: 40 } };
    writeProject(dir, { bad: { plugin: 'bad_commit', config: {} }, cam1: cam }, {
        plugins: { bad_commit: { path: 'bad_commit', compile: true } },
        workflows: { w1: { subscribe: [{ source: 'cam1' }] }, w2: { subscribe: [{ source: 'cam1' }] } },
    }, [
        '#include <xi/xi.hpp>', '#include <xi/xi_use.hpp>', '#include <xi/xi_result.hpp>', '#include <xi/xi_workflow.hpp>',
        'XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }',
        'XI_WORKFLOW(w1) { xi::use("bad").process(wf.in); xi::result(1, "1"); }',
        'XI_WORKFLOW(w2) { xi::use("cam1").exchange("{}"); xi::result(1, "2"); }', ''].join('\n'));
    const pdir = join(dir, 'plugins', 'bad_commit');
    mkdirSync(pdir, { recursive: true });
    writeFileSync(join(pdir, 'bad_commit.cpp'), BAD_COMMIT);
    writeFileSync(join(pdir, 'plugin.json'), JSON.stringify({
        name: 'bad_commit', dll: 'bad_commit.dll', factory: 'xi_plugin_create', optional: [{ iface: 'xi.pack', min: 1 }],
    }));
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, dir);
        await s.cmd('exchange_instance', { name: 'cam1', cmd: { command: 'start' } });
        await s.until(() => ['w1', 'w2'].every((w) => s.results.some((r) => r.workflow === w && r.class === 'ok')), 15000, 'both run');
        await s.cmd('subscribe_events', { kinds: ['lifecycle'] });
        await s.cmd('prepare_instance', { name: 'bad', def: { value: 2 } });
        const r = await s.raw('commit_group', { workflow: 'w1', instances: ['bad'] });
        assert.equal(r.ok, false);
        const d = parse(r.data);
        assert.equal(d.status, 'partial');
        assert.deepEqual(d.held_workflows, ['w1']);
        await s.pump(200);
        const ran = () => s.results.filter((x) => x.class !== 'dropped').length;
        const n = s.results.length, n0 = ran();
        await s.pump(500);
        assert.equal(ran(), n0, 'nothing runs after a partial commit');
        assert.ok(s.results.slice(n).every((x) => x.reason_code === 'config_fault'), 'the frames are marked');
        assert.match((await s.raw('run')).error, /run refused.* bad /, 'run is refused on a half-applied group');
        const w = await s.workflows();
        assert.equal(w.w1.switching, false);
        assert.equal(w.w2.state, 'ready');
        await s.cmd('commit_group', { instances: ['cam1'] });     // a good commit of something else
        await s.cmd('set_instance_def', { name: 'cam1', def: { fps: 21 } });
        assert.equal((await s.raw('run')).ok, false, 'an unrelated instance does not end the hold');
        assert.equal((await s.cmd('accept_partial_commit')).instances, 'bad');
        assert.match((await s.raw('accept_partial_commit')).error, /no partial commit/);
        await s.until(() => ['dispatch_held', 'partial_commit_accepted'].every((n) => s.journal.some((e) => e.data.event === n)), 5000, 'lifecycle events');
        await s.until(() => s.results.slice(n).some((x) => x.workflow === 'w1' && x.class === 'ok'), 10000, 'w1 runs again');
    });
});

// ABI v13: a nested call hands the callee the 64-bit run id as its frame; runs above
// INT32_MAX (the backend starts its run ids there) must not wrap.
const BIG = `
#include <xi/xi.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_workflow.hpp>
#include <string>
XI_WORKFLOW(f, XI_OUT(i64, frame)) { wf.out.add_i64("frame", wf.frame); }
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    auto a = xi::workflow("f").call();
    auto b = xi::workflow("f").call_async().get();
    xi::result(1, std::to_string(a.pack.get_i64("frame").value_or(-1)) + "/" +
                  std::to_string(b.pack.get_i64("frame").value_or(-1)));
}
`;

test('call / call_async above INT32_MAX: the callee frame is the 64-bit run id', { timeout: 300000 }, async () => {
    const dir = tmpProject('xi-wfbig-');
    writeProject(dir, {}, {}, BIG);
    const first = 2 ** 31 + 5;
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, dir);
        const r = await s.run({});
        assert.ok(r.run_id > 2 ** 31, `run_id ${r.run_id}`);
        assert.equal(r.msg, `${r.run_id}/${r.run_id}`);
    }, { args: [`--first-run-id=${first}`] });
});
