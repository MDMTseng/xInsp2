// ws_workflow_gate.test.mjs — P2b-3 hardening (docs/roadmap/production-ready-core.md
// §1.2): the workflow-scoped commit is atomic for EVERY workflow, a failed call
// delivers no sink command, calls and reload/close/shutdown overlap safely, and the
// call API's edge outcomes.
//
// The interleavings are forced with latches, not sleeps: the `lp` plugin's commit()
// and the scripts stop at files in the project's `latch` folder.
//
// Run: node --test test/ws_workflow_gate.test.mjs (needs build/Release backend +
// toolbox mock_camera).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { join } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';
import { session, writeProject, open, parse, slash, sleep } from './helpers/wf_session.mjs';

// {"value":N[, "latch":file][, "fail":true]}. process() replies the live value.
// commit(): create <latch>.in, wait for <latch>.go, then throw or go live. `latch`
// and `fail` belong to the commit, so get_def leaves them out.
const LP = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <chrono>
#include <filesystem>
#include <fstream>
#include <stdexcept>
#include <string>
#include <thread>
class Lp : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { live_ = xi::Json::parse(j)["value"].as_int(0); return true; }
    std::string get_def() const override { return xi::Json::object().set("value", live_.load()).dump(); }
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("value", live_); }
    bool prepare(const std::string& def, const std::string&) override {
        auto j = xi::Json::parse(def);
        staged_ = j["value"].as_int(0); latch_ = j["latch"].as_string(); fail_ = j["fail"].as_bool(false);
        return true;
    }
    void commit() override {
        if (!latch_.empty()) {
            std::ofstream(latch_ + ".in") << "x";
            for (int i = 0; i < 6000 && !std::filesystem::exists(latch_ + ".go"); ++i)
                std::this_thread::sleep_for(std::chrono::milliseconds(5));
        }
        if (fail_) throw std::runtime_error("no");
        live_ = staged_;
    }
private:
    std::atomic<int> live_{0};
    int staged_ = 0;
    bool fail_ = false;
    std::string latch_;
};
XI_PLUGIN_IMPL(Lp)
XI_PLUGIN_STAGED(Lp)
XI_PLUGIN_PACK_DOOR(Lp)
`;
// An ordered sink that remembers the "n" of every pack it got.
const SK = `
#include <xi/xi_abi.hpp>
#include <mutex>
#include <string>
class Sk : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut&) override {
        std::lock_guard<std::mutex> lk(mu_);
        got_ += (got_.empty() ? "" : ",") + std::to_string(in.i64_or("n", -1));
    }
    std::string exchange(const std::string&) override {
        std::lock_guard<std::mutex> lk(mu_);
        std::string r = "{\\"got\\":\\"" + got_ + "\\"}";
        got_.clear();
        return r;
    }
private:
    std::mutex mu_;
    std::string got_;
};
XI_PLUGIN_IMPL(Sk)
XI_PLUGIN_PACK_DOOR(Sk)
`;
// A staged provider: the capability "t.<instance>" replies the live value.
const CP = LP.replace('using xi::Plugin::Plugin;', `Lp(const xi_host_api* h, const char* n) : xi::Plugin(h, n) {
        pk_ = static_cast<const xi_pack_v1*>(h->get_interface("xi.pack", 1));
        auto* p = static_cast<const xi_cap_provider_v1*>(h->get_interface("xi.cap.provider", 1));
        p->register_capability((std::string("t.") + n).c_str(), [](void* self, xi_pack_handle) {
            auto* me = static_cast<Lp*>(self);
            auto b = me->pk_->builder_new();
            me->pk_->builder_add_i64(b, "value", me->live_);
            return me->pk_->builder_seal(b);
        }, this);
    }
    const xi_pack_v1* pk_ = nullptr;`);
// Its consumer: value = 100 * t.pa + t.pb.
const CC = `
#include <xi/xi_abi.hpp>
class Cc : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("value", 100 * ask("t.pa") + ask("t.pb")); }
private:
    int64_t ask(const char* name) {
        auto* cap = static_cast<const xi_cap_v1*>(host()->get_interface("xi.cap", 1));
        auto* pk = static_cast<const xi_pack_v1*>(host()->get_interface("xi.pack", 1));
        auto in = pk->builder_seal(pk->builder_new());
        xi_pack_handle r = XI_PACK_NULL;
        int64_t v = -1;
        if (cap->call(name, in, &r) == 0) { pk->get_i64(r, "value", &v); pk->release(r); }
        pk->release(in);
        return v;
    }
};
XI_PLUGIN_IMPL(Cc)
XI_PLUGIN_PACK_DOOR(Cc)
`;
// A staged plugin that misbehaves after commit(): exchange {"mode":M}. ignore = commit()
// does nothing; once / mute = get_def() throws once / always from then on.
const ST = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <stdexcept>
#include <string>
class St : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override { live_ = j; return true; }
    std::string get_def() const override {
        if (throws_) { if (mode_ == "once") throws_ = false; throw std::runtime_error("no def"); }
        return live_;
    }
    bool prepare(const std::string& d, const std::string&) override { staged_ = d; return true; }
    void commit() override {
        if (mode_ == "ignore") return;
        if (!staged_.empty()) live_ = staged_;
        staged_.clear();
        if (mode_ == "mute" || (mode_ == "once" && !did_)) throws_ = did_ = true;
    }
    std::string exchange(const std::string& c) override { mode_ = xi::Json::parse(c)["mode"].as_string(); throws_ = did_ = false; return "{}"; }
    void process(xi::PackIn&, xi::PackOut&) override {}
private:
    std::string live_ = "{}", staged_, mode_;
    mutable bool throws_ = false;
    bool did_ = false;
};
XI_PLUGIN_IMPL(St)
XI_PLUGIN_STAGED(St)
XI_PLUGIN_PACK_DOOR(St)
`;
const PLUGINS = { lp: LP, sk: SK, cp: CP, cc: CC, st: ST };

function project(tag, instances, script, extra = {}) {
    const dir = tmpProject(`xi-wfg-${tag}-`);
    const latch = join(dir, 'latch');
    mkdirSync(latch);
    const used = [...new Set(Object.values(instances).map((i) => i.plugin))].filter((p) => PLUGINS[p]);
    const head = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_workflow.hpp>
#include <atomic>
#include <chrono>
#include <filesystem>
#include <fstream>
#include <string>
#include <thread>
#include <vector>
static const std::string L = "${slash(latch)}/";
static bool flag(const char* n) { return std::filesystem::exists(L + n); }
static void mark(const char* n) { std::ofstream(L + n) << "x"; }
static void nap(int ms) { std::this_thread::sleep_for(std::chrono::milliseconds(ms)); }
static void wait(const char* n) { for (int i = 0; i < 6000 && !flag(n); ++i) nap(5); }
static int val(const char* inst, const xi::ScriptPack& in) { return (int)xi::use(inst).process(in).get_i64("value").value_or(-1); }
static std::string show(const xi::CallResult& r) {
    return std::to_string(r.code) + "|" + r.reason + "|" + (r.pack.is_fault() ? "fault" : "pack");
}
`;
    writeProject(dir, instances, {
        ...extra,
        plugins: Object.fromEntries(used.map((p) => [p, { path: p, compile: true }])),
    }, head + script);
    for (const p of used) {
        const pdir = join(dir, 'plugins', p);
        mkdirSync(pdir, { recursive: true });
        writeFileSync(join(pdir, p + '.cpp'), PLUGINS[p]);
        writeFileSync(join(pdir, 'plugin.json'), JSON.stringify({
            name: p, dll: p + '.dll', factory: 'xi_plugin_create', optional: [{ iface: 'xi.pack', min: 1 }],
            ...(p === 'sk' ? { sink: true } : {}),
        }));
    }
    return {
        dir, head,
        latch: (n) => slash(join(latch, n)),
        set: (n) => writeFileSync(join(latch, n), 'x'),
        clear: (n) => rmSync(join(latch, n), { force: true }),
        async reached(n, ms = 30000) {
            for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(5)) if (existsSync(join(latch, n))) return;
            assert.fail('latch never reached: ' + n);
        },
    };
}
const lp = (value) => ({ plugin: 'lp', config: { value } });
const cam = { plugin: 'mock_camera', config: { width: 64, height: 48, fps: 40 } };
const msgs = (s, wf, from = 0) => s.results.slice(from).filter((r) => r.workflow === wf && r.class === 'ok').map((r) => r.msg);
async function startCams(s, ...cams) {
    await s.cmd('start', { fps: 0 });
    for (const c of cams) await s.cmd('exchange_instance', { name: c, cmd: { command: 'start' } });
}

// w1 uses a (and b on a flag); w2 uses c, and on a flag takes a branch it never took.
const ATOMIC = `
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(w1) {
    std::string m = "w1:" + std::to_string(val("a", wf.in));
    if (flag("grow")) { mark("w1.in"); wait("w1.go"); m += "," + std::to_string(val("b", wf.in)); }
    xi::result(1, m);
}
XI_WORKFLOW(helper) { xi::use("a").process(wf.in); }
XI_WORKFLOW(w2) {
    val("c", wf.in);
    if (flag("pair")) {
        mark("pair.in");
        const int a = val("a", wf.in);
        xi::result(1, "pair:" + std::to_string(a) + "," + std::to_string(val("b", wf.in)));
    } else if (flag("call")) {
        mark("call.in");
        auto r = xi::workflow("w1").call(wf.in);
        xi::result(1, "called:" + std::to_string(r.code) + ":" + r.verdict_msg);
    } else if (flag("helper")) {
        xi::workflow("helper").call(wf.in);
        xi::result(1, "helper");
    } else xi::result(1, "c");
}
`;

test('scoped commit: first use, first call and target growth during the commit; a failed one', { timeout: 600000 }, async () => {
    const p = project('atomic', { a: lp(1), b: lp(1), z: lp(1), c: lp(1), cam1: cam, cam2: cam }, ATOMIC, {
        workflows: { w1: { subscribe: [{ source: 'cam1' }] }, w2: { subscribe: [{ source: 'cam2' }], queue_depth: 1000 } },
    });
    const machine = tmpProject('xi-wfg-m-');
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        await s.cmd('subscribe_events', { kinds: ['workflow_state'] });
        await startCams(s, 'cam1', 'cam2');
        const prepare = (name, def) => s.cmd('prepare_instance', { name, def });
        const bothRun = async (from) => s.until(() => msgs(s, 'w1', from).length && msgs(s, 'w2', from).length, 20000, 'both run');
        // A reload empties the traces: w2 "has never used a" again.
        const reload = async () => {
            await s.cmd('compile_and_load', { path: slash(join(p.dir, 'inspect.cpp')) });
            const from = s.results.length;
            await bothRun(from);
            return from;
        };
        await bothRun(0);

        // #1: the commit stops with `a` new and `b` old. w2 (not held: it has used only
        // c) now uses both for the first time.
        await prepare('a', { value: 2 });
        await prepare('z', { value: 2, latch: p.latch('z1') });
        await prepare('b', { value: 2 });
        let commit = s.cmd('commit_group', { workflow: 'w1', instances: ['a', 'z', 'b'] });
        await p.reached('z1.in');
        p.set('pair');
        await p.reached('pair.in');
        await sleep(3000);                 // well past the watchdog: the wait is not the run's time
        p.set('z1.go');
        let r = await commit;
        assert.equal(r.barrier, 'workflow');
        assert.deepEqual(r.held_workflows, ['w1']);
        await s.until(() => msgs(s, 'w2').some((m) => m.startsWith('pair:')), 10000, 'w2 pair');
        assert.deepEqual([...new Set(msgs(s, 'w2').filter((m) => m.startsWith('pair:')))], ['pair:2,2']);
        // Three instances, one commit: one new generation per workflow, with all causes.
        const w1line = readFileSync(join(machine, 'history', 'workflows.jsonl'), 'utf8').trim().split('\n')
            .map((l) => JSON.parse(l)).filter((l) => l.workflow === 'w1' && (l.cause || l.causes));
        assert.equal(w1line.length, 1);
        assert.deepEqual(w1line[0].causes.map((x) => x.instance), ['a', 'z', 'b']);
        assert.equal((await s.workflows()).w1.wf_gen, w1line[0].wf_gen);
        p.clear('pair');

        // #2: w2 calls the held w1 for the first time.
        let from = await reload();
        await prepare('a', { value: 3 });
        await prepare('z', { value: 3, latch: p.latch('z2') });
        commit = s.cmd('commit_group', { workflow: 'w1', instances: ['z', 'a'] });
        await p.reached('z2.in');
        p.set('call');
        await p.reached('call.in');
        await sleep(300);
        p.set('z2.go');
        r = await commit;
        assert.deepEqual(r.held_workflows, ['w1']);
        await s.until(() => msgs(s, 'w2', from).some((m) => m.startsWith('called:')), 10000, 'w2 call');
        assert.deepEqual([...new Set(msgs(s, 'w2', from).filter((m) => m.startsWith('called:')))], ['called:0:w1:3']);
        p.clear('call');
        // Now w2 is known to call w1: a commit that holds w1 holds w2 too.
        await prepare('a', { value: 4 });
        r = await s.cmd('commit_group', { workflow: 'w1', instances: ['a'] });
        assert.deepEqual(r.held_workflows, ['w1', 'w2']);

        // #3: workflow-only selection; the outstanding w1 run uses b for the first time
        // while the barrier drains it.
        from = await reload();
        assert.deepEqual((await s.workflows()).w1.used, ['a']);
        await prepare('a', { value: 5 });
        await prepare('b', { value: 5 });
        p.set('grow');
        await p.reached('w1.in');
        let mark = s.journal.length;
        commit = s.cmd('commit_group', { workflow: 'w1' });
        const held = (e) => e.kind === 'workflow_state' && e.data.workflow === 'w1' && e.data.switching;
        await s.until(() => s.journal.slice(mark).some(held), 10000, 'w1 held');
        p.set('w1.go');
        r = await commit;
        assert.deepEqual(r.results.map((x) => x.name).sort(), ['a', 'b']);
        for (const n of ['a', 'b']) assert.deepEqual(await s.cmd('get_instance_def', { name: n }), { value: 5 });
        await s.until(() => msgs(s, 'w1', from).includes('w1:5,5'), 10000, 'w1 on the new pair');
        assert.deepEqual([...new Set(msgs(s, 'w1', from).filter((m) => m.includes(',')))].sort(), ['w1:4,2', 'w1:5,5'], 'no mixed pair');
        p.clear('grow');

        // #12: w2 calls helper, whose OWN trace grows: published without another event.
        mark = s.journal.length;
        p.set('helper');
        await s.until(() => s.journal.slice(mark).some((e) => e.data.workflow === 'helper' && e.data.used.includes('a')), 10000, 'helper state published');
        p.clear('helper');

        // A commit() that throws fails its target. A run waiting at the gate is turned away: it never gets
        // the half-applied pair, and dispatch can stop.
        from = await reload();
        await prepare('a', { value: 6 });
        await prepare('b', { value: 6, latch: p.latch('b1'), fail: true });
        p.clear('pair.in');
        const bad = s.raw('commit_group', { workflow: 'w1', instances: ['a', 'b'] });
        await p.reached('b1.in');
        p.set('pair');
        await p.reached('pair.in');
        await sleep(100);
        p.set('b1.go');
        r = await bad;
        assert.equal(r.ok, false);
        const d = parse(r.data);
        assert.equal(d.status, 'partial');
        assert.match(JSON.stringify(d.results.find((x) => x.name === 'b')), /"error":"no"/);
        await s.pump(300);
        for (const m of msgs(s, 'w2', from).filter((x) => x.startsWith('pair:'))) assert.equal(m, 'pair:-1,-1', 'refused, never mixed');
        const n = s.results.length;
        await s.pump(400);
        assert.ok(s.results.slice(n).every((x) => x.class === 'dropped' && x.reason_code === 'config_fault'), 'dispatch stopped, frames marked');
        assert.equal((await s.raw('start', { fps: 0 })).ok, false, 'refused on a half-applied group');
        await s.cmd('start', { fps: 0, force: true });
        await s.until(() => msgs(s, 'w2', n).includes('pair:6,5'), 10000, 'the operator restarted on what is live');
    }, { args: [`--machine-dir=${machine}`, '--watchdog=1500'] });
});

// The script holds its own lock across use(): the waiting w2 run blocks the held w1.
test('scoped commit: a lock held by the script falls back to the global barrier', { timeout: 400000 }, async () => {
    const p = project('lock', { a: lp(1), c: lp(1), cam1: cam, cam2: cam }, `
#include <mutex>
static std::mutex g_m;
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(w1) {
    val("a", wf.in);
    if (flag("go")) { mark("w1.in"); wait("w2.in"); nap(300); std::lock_guard<std::mutex> lk(g_m); xi::result(1, "w1:locked"); }
    else xi::result(1, "w1");
}
XI_WORKFLOW(w2) {
    val("c", wf.in);
    if (flag("go2")) { std::lock_guard<std::mutex> lk(g_m); mark("w2.in"); xi::result(1, "a:" + std::to_string(val("a", wf.in))); }
    else xi::result(1, "w2");
}
`, { workflows: { w1: { subscribe: [{ source: 'cam1' }] }, w2: { subscribe: [{ source: 'cam2' }] } } });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        await s.cmd('subscribe_events', { kinds: ['workflow_state'] });
        await startCams(s, 'cam1', 'cam2');
        await s.until(() => msgs(s, 'w1').length && msgs(s, 'w2').length, 20000, 'both run');
        await s.cmd('prepare_instance', { name: 'a', def: { value: 2 } });
        p.set('go');
        await p.reached('w1.in');
        const t0 = Date.now();
        const commit = s.cmd('commit_group', { workflow: 'w1', instances: ['a'] });
        await s.until(() => s.journal.some((e) => e.data.workflow === 'w1' && e.data.switching), 10000, 'w1 held');
        p.set('go2');
        const r = await commit;
        assert.equal(r.barrier, 'global');
        assert.equal(r.status, 'committed');
        assert.ok(Date.now() - t0 < 15000, 'no 50 s wait');
        await s.until(() => msgs(s, 'w2').includes('a:2'), 10000, 'w2 runs on the new def');
    });
});

// A detached worker is in no trace and outlives its run.
test('commit: a worker outside any run never sees a half-committed group', { timeout: 400000 }, async () => {
    const p = project('worker', { a: lp(1), b: lp(1), z: lp(1), cam1: cam }, `
#include <xi/xi_thread.hpp>
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
static void worker(std::string n) {
    wait((n + ".go").c_str());
    mark((n + ".in").c_str());
    xi::ScriptPackBuilder b; auto in = b.seal();
    const int x = val("a", in);
    const std::string got = std::to_string(x) + "," + std::to_string(val("b", in));
    { std::ofstream(L + n + ".tmp") << got; }
    std::filesystem::rename(L + n + ".tmp", L + n + ".out");
}
XI_WORKFLOW(w1) {
    static std::string last;
    for (const char* n : {"k1", "k2"})
        if (flag(n) && last < n) { last = n; xi::spawn_worker(n, worker, std::string(n)).detach(); mark((last + ".up").c_str()); }
    val("a", wf.in);
    xi::result(1, "w1");
}
`, { workflows: { w1: { subscribe: [{ source: 'cam1' }] } } });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        await startCams(s, 'cam1');
        await s.until(() => msgs(s, 'w1').length, 20000, 'w1 runs');
        for (const [k, v, barrier] of [['k1', 2, 'workflow'], ['k2', 3, 'global']]) {
            p.set(k);
            await p.reached(k + '.up');
            await s.cmd('prepare_instance', { name: 'a', def: { value: v } });
            await s.cmd('prepare_instance', { name: 'z', def: { value: v, latch: p.latch('z' + k) } });
            await s.cmd('prepare_instance', { name: 'b', def: { value: v } });
            const commit = s.cmd('commit_group', { workflow: 'w1', instances: ['a', 'z', 'b'] });
            await p.reached(`z${k}.in`);          // a is new, b is old
            p.set(k + '.go');
            await p.reached(k + '.in');
            await sleep(500);
            assert.ok(!existsSync(join(p.dir, 'latch', k + '.out')), 'the worker waits');
            p.set(`z${k}.go`);
            // k2: the group is known to be used outside runs by now.
            assert.equal((await commit).barrier, barrier);
            await p.reached(k + '.out');
            assert.equal(readFileSync(join(p.dir, 'latch', k + '.out'), 'utf8'), `${v},${v}`);
        }
        const n = s.results.length;
        await s.until(() => s.results.length > n + 3, 10000, 'runs go on');
    });
});

// w2 reaches pa and pb only through cc: no trace shows them.
test('commit: capability providers are committed under the global barrier', { timeout: 400000 }, async () => {
    const cp = (value) => ({ plugin: 'cp', config: { value } });
    const p = project('cap', { pa: cp(1), pb: cp(1), z: lp(1), a: lp(1), cc: { plugin: 'cc', config: {} }, cam1: cam, cam2: cam }, `
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(w1) { val("a", wf.in); xi::result(1, "w1"); }
XI_WORKFLOW(w2) { xi::result(1, "cc:" + std::to_string(val("cc", wf.in))); }
`, { workflows: { w1: { subscribe: [{ source: 'cam1' }] }, w2: { subscribe: [{ source: 'cam2' }] } } });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        await startCams(s, 'cam1', 'cam2');
        await s.until(() => msgs(s, 'w1').length && msgs(s, 'w2').length, 20000, 'both run');
        assert.deepEqual((await s.workflows()).w2.used, ['cc']);
        await s.cmd('prepare_instance', { name: 'pa', def: { value: 2 } });
        await s.cmd('prepare_instance', { name: 'z', def: { value: 2, latch: p.latch('z') } });
        await s.cmd('prepare_instance', { name: 'pb', def: { value: 2 } });
        const commit = s.cmd('commit_group', { workflow: 'w1', instances: ['pa', 'z', 'pb'] });
        await p.reached('z.in');
        await sleep(500);                  // a dozen frames of cam2
        p.set('z.go');
        const r = await commit;
        assert.equal(r.barrier, 'global');
        assert.equal(r.held_workflows, '*');
        await s.until(() => msgs(s, 'w2').includes('cc:202'), 10000, 'the new pair');
        assert.deepEqual([...new Set(msgs(s, 'w2'))].sort(), ['cc:101', 'cc:202'], 'never a mixed pair');
        // Without a provider among the targets the scope stays narrow.
        assert.deepEqual((await s.cmd('commit_group', { workflow: 'w1', instances: ['a'] })).held_workflows, ['w1']);
    });
});

// The last run of w1 reaches an instance past the trace capacity (1024) while it is drained.
test('commit: a trace that overflows during the drain commits nothing', { timeout: 600000 }, async () => {
    const many = Object.fromEntries(Array.from({ length: 1030 }, (_, i) => ['x' + String(i).padStart(4, '0'), lp(1)]));
    const p = project('overflow', { a: lp(1), cam1: cam, ...many }, `
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(w1) {
    val("a", wf.in);
    if (flag("grow")) { mark("w1.in"); wait("w1.go"); val("x1029", wf.in); }
    xi::result(1, "w1");
}
`, { workflows: { w1: { subscribe: [{ source: 'cam1' }] } } });
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        await s.cmd('subscribe_events', { kinds: ['workflow_state'] });
        await startCams(s, 'cam1');
        await s.until(() => msgs(s, 'w1').length, 20000, 'w1 runs');
        await s.cmd('prepare_instance', { name: 'a', def: { value: 2 } });
        await s.cmd('prepare_instance', { name: 'x1029', def: { value: 2 } });
        p.set('grow');
        await p.reached('w1.in');
        const commit = s.raw('commit_group', { workflow: 'w1' });
        await s.until(() => s.journal.some((e) => e.data.workflow === 'w1' && e.data.switching), 10000, 'w1 held');
        p.set('w1.go');
        const r = await commit;
        assert.equal(r.ok, false);
        assert.match(r.error, /incomplete use-trace; name the instances/);
        for (const name of ['a', 'x1029']) assert.deepEqual(await s.cmd('get_instance_def', { name }), { value: 1 });
        const n = s.results.length;
        await s.until(() => s.results.length > n + 3, 10000, 'runs go on');
        assert.equal((await s.cmd('commit_group', { workflow: 'w1', instances: ['a', 'x1029'] })).status, 'committed');
        for (const name of ['a', 'x1029']) assert.deepEqual(await s.cmd('get_instance_def', { name }), { value: 2 });
    });
});

// Both layers or none, and no success that was not read back.
test('rollback: stuck runs, a commit that is ignored, a def that cannot be read back', { timeout: 600000 }, async () => {
    const p = project('rollback', { s: { plugin: 'st', config: { v: 1, m: 1 } } }, `
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; if (flag("stuck")) { mark("run.in"); wait2("run.go"); } }
`.replace('wait2("run.go")', 'while (!flag("run.go")) nap(20)'));
    const machine = tmpProject('xi-wfg-rb-');
    const file = join(machine, 'overrides', 's.json');
    await withBackend(async (c) => {
        await c.nextText(); // hello
        const s = session(c);
        await open(s, p.dir);
        const def = () => s.cmd('get_instance_def', { name: 's' });
        const layers = () => s.cmd('get_instance_def', { name: 's', layers: true });
        const mode = (m) => s.cmd('exchange_instance', { name: 's', cmd: { mode: m } });
        const { def_gen: to_gen } = await s.cmd('set_instance_def', { name: 's', layer: 'machine', def: { m: 2 } });
        await s.cmd('set_instance_def', { name: 's', def: { v: 3, m: 1 } });
        await s.cmd('set_instance_def', { name: 's', layer: 'machine', def: { m: 3 } });
        const before = { l: await layers(), f: readFileSync(file, 'utf8') };
        assert.deepEqual(before.l.effective, { v: 3, m: 3 });
        const fails = async (re, status) => {
            const r = await s.raw('rollback', { instance: 's', to_gen });
            assert.equal(r.ok, false, JSON.stringify(r));
            assert.match(JSON.stringify(r), re);
            if (status) assert.equal(parse(r.data).status, status);
            assert.equal(readFileSync(file, 'utf8'), before.f, 'the override file is back');
            return r;
        };
        const unchanged = async () => assert.deepEqual(await layers(), before.l);

        // #3: an inspection makes no progress for 50 s.
        p.set('stuck');
        await s.cmd('run');
        await p.reached('run.in');
        await fails(/inspection\(s\) are stuck/);
        await unchanged();
        p.clear('stuck');
        p.set('run.go');
        await s.until(() => s.results.length === 1, 10000, 'the run ends');
        // What the failed rollback staged never goes live ...
        assert.equal((await s.cmd('commit_group', { instances: ['s'] })).status, 'committed');
        await unchanged();
        // ... and what is prepared afterwards does.
        await s.cmd('prepare_instance', { name: 's', def: { v: 9, m: 3 } });
        await s.cmd('commit_group', { instances: ['s'] });
        assert.deepEqual(await def(), { v: 9, m: 3 });
        await s.cmd('set_instance_def', { name: 's', def: { v: 3, m: 1 } });
        before.f = readFileSync(file, 'utf8');

        // #6: commit() does nothing; get_def() fails once; get_def() fails from then on.
        await mode('ignore');
        await fails(/did not (apply|change).*the previous def is live/, 'partial');
        await mode('');
        await unchanged();
        const skipped = (await s.cmd('commit_group', { instances: ['s'] })).results[0];
        assert.match(skipped.warning, /failed rollback/);
        await unchanged();                 // not the def it ignored
        await s.cmd('start', { fps: 0 });  // the old def is live: nothing is half applied
        await s.cmd('stop');
        await mode('once');
        await fails(/whether it applied is unknown.*the previous def is live/, 'partial');
        await mode('');
        await unchanged();
        await mode('mute');
        await fails(/whether it applied is unknown.*could not be put back for certain/, 'partial');
        await fails(/cannot be read; nothing was changed/);
        await mode('');
        // Nobody knows what is live: `start` is refused until a def is really set.
        const refused = async () => assert.match((await s.raw('start', { fps: 0 })).error, /start refused.* s /);
        await refused();
        await s.cmd('commit_group', { instances: ['s'] });   // nothing prepared: proves nothing
        await refused();
        // #11: the override file cannot be read: it is not "no override".
        await s.cmd('set_instance_def', { name: 's', def: { v: 3, m: 1 } });
        await s.cmd('start', { fps: 0 });
        await s.cmd('stop');
        const good = readFileSync(file, 'utf8');
        writeFileSync(file, before.f = '{"half');
        await fails(/unreadable override file/);
        writeFileSync(file, before.f = good);
        await unchanged();
        const ok = await s.cmd('rollback', { instance: 's', to_gen });
        assert.equal(ok.layer, 'both');
        assert.deepEqual(await def(), { v: 1, m: 2 });
    }, { args: [`--machine-dir=${machine}`] });
});

const MISC = `
XI_WORKFLOW(push_ok)  { xi::ScriptPackBuilder b; b.add_i64("n", 10); xi::use("sink").push(b.seal()); (void)wf; }
XI_WORKFLOW(push_die) { xi::workflow("push_ok").call(); xi::ScriptPackBuilder b; b.add_i64("n", 11); xi::use("sink").push(b.seal()); (void)wf; volatile int* p = nullptr; *p = 1; }
XI_WORKFLOW(push_bad, XI_OUT(i64, x)) { xi::ScriptPackBuilder b; b.add_i64("n", 12); xi::use("sink").push(b.seal()); (void)wf; }
XI_WORKFLOW(push_throw) { xi::workflow("push_ok").call(); (void)wf; throw std::runtime_error("no"); }
XI_WORKFLOW(noout) { (void)wf; mark("noout.in"); for (int i = 0; i < 2000 && !xi::cancellation_requested(); ++i) nap(5); }
XI_WORKFLOW(badtype, XI_OUT(i64, n)) { mark("badtype.in"); for (int i = 0; i < 2000 && !xi::cancellation_requested(); ++i) nap(5); wf.out.add_f64("n", 1); }
XI_WORKFLOW(block) { (void)wf; for (int i = 0; i < 2000 && !xi::cancellation_requested(); ++i) nap(5); }
XI_WORKFLOW(quick, XI_OUT(i64, n)) { wf.out.add_i64("n", 1); }
XI_WORKFLOW(poll, XI_OUT(i64, n)) {
    static std::atomic<int> in{0};
    ++in;
    for (int i = 0; i < 400 && in.load() < 8; ++i) nap(5);      // take every pool thread
    auto f = xi::workflow("quick").call_async();
    for (int i = 0; i < 2000 && !f.ready(); ++i) nap(1);
    wf.out.add_i64("n", f.ready() ? 1 : 0);
}
XI_WORKFLOW(trig, XI_OUT(str, t)) {
    wf.out.add_str("t", std::string(wf.t.is_active() ? "on" : "off") + (xi::current_trigger().is_active() ? ",on" : ",off") +
        "," + std::to_string(wf.in.get_i64("k").value_or(-1)) + (wf.t.run_id() == xi::run_id() ? ",run" : ",?"));
}
XI_WORKFLOW(uses_lp) { val("lp", wf.in); }
XI_WORKFLOW(main, XI_IN(str, what, "\\"\\"")) {
    std::string what(wf.in.get_str("what").value_or(""));
    if (what.empty()) what = xi::current_frame_path();
    auto say = [](const std::string& m) { xi::result(1, m); };
    if (what == "sink") {
        xi::ScriptPackBuilder b; b.add_i64("n", 1); xi::use("sink").push(b.seal());
        std::string m;
        for (const char* w : {"push_die", "push_bad", "push_throw", "push_ok"}) m += std::to_string(xi::workflow(w).call().code) + " ";
        xi::ScriptPackBuilder e; e.add_i64("n", 2); xi::use("sink").push(e.seal());
        say(m);
    } else if (what == "cancel") {
        auto a = xi::workflow("noout").call_async();
        auto b = xi::workflow("badtype").call_async();
        wait("noout.in"); wait("badtype.in");
        a.cancel(); b.cancel();
        say(show(a.get()) + " " + show(b.get()));
    } else if (what == "fault") {
        const auto& f = xi::workflow("ghost").call_async().get();   // a temporary future: by value
        auto r = xi::workflow("quick").call(f);
        auto i = xi::use("lp").process(f);
        say(show(r) + " " + std::string(*r.pack.get_str("$fault")) + " " + std::string(*r.pack.get_str("$fault_key")) + " " + std::string(*i.get_str("$fault_key")));
    } else if (what == "full") {
        std::vector<xi::CallFuture> fs;
        int ok = 0, full = 0, other = 0;
        for (int i = 0; i < 300; ++i) fs.push_back(xi::workflow("block").call_async());
        for (auto& f : fs) if (f.ready()) { f.get().code == XI_WF_CALL_QUEUE_FULL ? ++full : ++other; } else ++ok;
        const std::string why = fs.back().get().reason;
        for (auto& f : fs) f.cancel();
        say(std::to_string(ok) + "/" + std::to_string(full) + "/" + std::to_string(other) + " " + why);
    } else if (what == "poll") {
        std::vector<xi::CallFuture> fs;
        for (int i = 0; i < 8; ++i) fs.push_back(xi::workflow("poll").call_async());
        long long n = 0;
        for (auto& f : fs) n += f.get().pack.get_i64("n").value_or(0);
        say("poll " + std::to_string(n));
    } else if (what == "trig") {
        xi::ScriptPackBuilder b; b.add_i64("k", 7); auto in = b.seal();
        say(std::string(*xi::workflow("trig").call(in).pack.get_str("t")) + " " + std::string(*xi::workflow("trig").call_async(in).get().pack.get_str("t")));
    } else if (what == "uses") {
        xi::ScriptPackBuilder b; b.add_i64("k", 7);
        say(show(xi::workflow("uses_lp").call(b.seal())));
    } else if (what == "live") {
        static std::vector<xi::CallFuture>* leaked = new std::vector<xi::CallFuture>();
        leaked->clear();
        for (int i = 0; i < 40; ++i) leaked->push_back(xi::workflow("block").call_async());
        mark("live.in"); wait("live.go"); mark("live.out");
        say("live");
    } else say("plain");
}
`;

test('calls: failed calls keep their sink commands, edge outcomes, overlap with lifecycle ops', { timeout: 600000 }, async () => {
    const p = project('misc', { sink: { plugin: 'sk', config: {} }, lp: lp(1) }, MISC);
    await withBackend(async (c, child) => {
        await c.nextText(); // hello
        let err = '';
        child.stderr.on('data', (d) => { err += d; });
        const s = session(c);
        await open(s, p.dir);
        const msg = async (what) => {
            const r = await s.run({ what });
            assert.equal(r.class, 'ok', `${what}: ${JSON.stringify(r)}`);
            return r.msg;
        };
        // #8: only the caller's own commands and the successful call's are delivered.
        assert.equal(await msg('sink'), '-999002 -999006 -999002 0 ');
        assert.equal((await s.cmd('exchange_instance', { name: 'sink', cmd: {} })).got, '1,10,2');
        const base = await s.pool();
        assert.equal(await msg('cancel'), '-999103|cancelled|fault -999006|bad_type:n|fault');           // #15 #16
        assert.equal(await msg('fault'), '-999106|fault_input:workflow_call|fault workflow_call ghost ghost');   // #17 #18
        assert.equal(await msg('full'), '256/44/0 call_queue_full');                                      // #14
        assert.equal(await msg('poll'), 'poll 8');                                                        // #13
        assert.equal(await msg('trig'), 'on,on,7,run on,on,7,run');                                       // #23
        const { run_id } = await s.cmd('run', { frame_path: 'trig' });
        assert.equal((await s.until(() => s.results.find((r) => r.run_id === run_id), 20000, 'plain run')).msg, 'off,off,7,run off,off,7,run');
        assert.deepEqual(await s.pool(), base, 'pack + image baselines');

        // #22: a selector that came out empty or malformed never widens the commit.
        for (const [args, re] of [
            [{ workflow: 'main', instances: [] }, /"instances" must be a non-empty array/],
            [{ workflow: 'main', instances: [7] }, /"instances" must be/],
            [{ workflow: 'main', instances: ['lp', ''] }, /"instances" must be/],
            [{ instances: 'lp' }, /"instances" must be/],
            [{ workflow: 'main', plugin: null }, /"plugin" must be a string/],
            [{ instances: ['lp'], workflow: 3 }, /"workflow" must be a string/],
        ]) {
            const r = await s.raw('commit_group', args);
            assert.equal(r.ok, false, JSON.stringify(args));
            assert.match(r.error, re);
        }

        // #11: a replacement of a removed instance is not the dependency the trace names.
        assert.equal(await msg('uses'), '0||pack');
        const g0 = (await s.workflows()).uses_lp.wf_gen;
        await s.cmd('remove_instance', { name: 'lp' });
        const g1 = (await s.workflows()).uses_lp;
        assert.ok(g1.wf_gen > g0, 'the removal itself changes what uses_lp depends on');
        assert.equal(g1.reason_code, 'lp:dependency_missing');
        await s.cmd('create_instance', { name: 'lp', plugin: 'lp', config: { value: 4 } });
        await s.cmd('set_instance_def', { name: 'lp', def: { value: 9 } });
        assert.equal((await s.workflows()).uses_lp.wf_gen, g1.wf_gen, 'uses_lp never used the new lp');

        // #24: reload and close while a run with 40 unfinished calls is provably live.
        for (const op of [['compile_and_load', { path: slash(join(p.dir, 'inspect.cpp')) }], ['close_project', {}]]) {
            for (const n of ['live.in', 'live.go', 'live.out']) p.clear(n);
            await s.cmd('run', { meta: { what: 'live' } });
            await p.reached('live.in');
            const done = s.cmd(...op).then(() => existsSync(join(p.dir, 'latch', 'live.out')));
            assert.equal(await Promise.race([done.then(() => 'done'), sleep(400).then(() => 'waiting')]), 'waiting', op[0]);
            p.set('live.go');
            assert.equal(await done, true, `${op[0]} completed after the run ended`);
        }
        // ... and shutdown.
        await open(s, p.dir);
        for (const n of ['live.in', 'live.go', 'live.out']) p.clear(n);
        await s.cmd('run', { meta: { what: 'live' } });
        await p.reached('live.in');
        c.send({ type: 'cmd', id: 99999, name: 'shutdown' });
        await sleep(400);
        assert.equal(child.exitCode, null, 'shutdown waits for the run');
        p.set('live.go');
        const [code] = child.exitCode === null ? await once(child, 'exit') : [child.exitCode];
        assert.equal(code, 0);
        assert.match(err, /teardown: packs_live=0 image_handles=0/);
    });
});

// #5: the source stalls between its routing lookup and the launch while the script is
// replaced; the frame then runs the NEW script's workflow.
test('a one-shot admitted across a reload runs the script that is loaded', { timeout: 400000 }, async () => {
    const wf = (v) => `
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(w1) { (void)wf; xi::result(1, "${v}"); }
`;
    const p = project('oneshot', { cam1: { ...cam, config: { ...cam.config, fps: 2 } } }, wf('old'), { workflows: { w1: { subscribe: [{ source: 'cam1' }] } } });
    process.env.XINSP2_TEST_ONESHOT_STALL_MS = '15000';
    try {
        await withBackend(async (c, child) => {
            await c.nextText(); // hello
            let err = '';
            child.stderr.on('data', (d) => { err += d; });
            const s = session(c);
            await open(s, p.dir);
            writeFileSync(join(p.dir, 'inspect.cpp'), p.head + wf('new'));
            await s.cmd('exchange_instance', { name: 'cam1', cmd: { command: 'start' } });
            await s.until(() => err.includes('TEST one-shot stalled'), 10000, 'stalled');
            await s.cmd('compile_and_load', { path: slash(join(p.dir, 'inspect.cpp')) });
            assert.equal(s.results.length, 0, 'the frame is still on its way');
            assert.equal(err.split('TEST one-shot stalled').length, 2, 'the reload finished inside the stall');
            await s.until(() => s.results.length > 0, 20000, 'the stalled frame runs');
            assert.equal(s.results[0].workflow, 'w1');
            assert.equal(s.results[0].msg, 'new');
            assert.equal(s.results[0].class, 'ok');
        });
    } finally { delete process.env.XINSP2_TEST_ONESHOT_STALL_MS; }
});
