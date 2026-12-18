// ws_config_hold.test.mjs — no frame runs on a half-applied configuration, and what ends
// the hold; cmd:run admission next to a stream; a run that feeds its own lane.
// The result message of a run is "<v of a>/<v of b>", so a mixed set is visible.
//
// Run: node --test test/ws_config_hold.test.mjs (needs build/Release backend)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';
import { session as wfSession, writeProject, slash, sleep } from './helpers/wf_session.mjs';

// Emits every period_us (below 1000: it spins, a sleep is too coarse) on its own thread ("on" / "off"), and once per pack-door call.
const CAM = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <chrono>
#include <thread>
class Cam : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~Cam() override { on_ = false; if (th_.joinable()) th_.join(); }
    void process(xi::PackIn&, xi::PackOut&) override { one(); }
    std::string exchange(const std::string& c) override {
        const auto d = xi::Json::parse(c);
        const auto cmd = d["command"].as_string();
        const int us = d["period_us"].as_int(4000);
        if (cmd == "on" && !on_) {
            on_ = true;
            th_ = std::thread([this, us] { while (on_) {
                one();
                if (us >= 1000) { std::this_thread::sleep_for(std::chrono::microseconds(us)); continue; }
                for (auto t = std::chrono::steady_clock::now() + std::chrono::microseconds(us); std::chrono::steady_clock::now() < t;) {}
            } });
        }
        if (cmd == "off") { on_ = false; if (th_.joinable()) th_.join(); }
        return xi::Json::object().set("n", n_.load()).dump();
    }
private:
    void one() { auto p = new_pack(); p.i64("n", ++n_); emit(std::move(p)); }
    std::atomic<bool> on_{false};
    std::atomic<int>  n_{0};
    std::thread th_;
};
XI_PLUGIN_IMPL(Cam)
XI_PLUGIN_PACK_DOOR(Cam)
`;
// Staged: {"v":N,"log":N}; "fail": commit() throws; v < 0 is refused; set_def sleeps "ms".
const PART = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <chrono>
#include <stdexcept>
#include <thread>
class Part : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        auto d = xi::Json::parse(j);
        std::this_thread::sleep_for(std::chrono::milliseconds(d["ms"].as_int(0)));
        if (d["v"].as_int(0) < 0) return false;
        if (d["crash"].as_bool(false)) { volatile int* p = nullptr; *p = 1; }
        if (!stubborn_) v_ = d["v"].as_int(v_);
        log_ = d["log"].as_int(log_);
        return true;
    }
    std::string get_def() const override { return blind_ ? "" : xi::Json::object().set("v", v_.load()).set("log", log_).dump(); }
    void process(xi::PackIn&, xi::PackOut& out) override { out.i64("v", v_); }
    bool prepare(const std::string& j, const std::string&) override {
        auto d = xi::Json::parse(j); next_ = d["v"].as_int(0); fail_ = d["fail"].as_bool(false); return true;
    }
    bool commit() override { ++commits_; if (fail_) throw std::runtime_error("no"); v_ = next_; return true; }
    bool drop_staged() override { return true; }
    std::string exchange(const std::string& c) override {
        auto d = xi::Json::parse(c);
        blind_ = d["blind"].as_bool(blind_); stubborn_ = d["stubborn"].as_bool(stubborn_);
        if (d["set_v"].valid()) v_ = d["set_v"].as_int(v_);   // a def change by a command
        return xi::Json::object().set("commits", commits_.load()).dump();
    }
private:
    std::atomic<int> v_{1};
    int log_ = 0, next_ = 0;
    std::atomic<int> commits_{0};
    bool fail_ = false, blind_ = false, stubborn_ = false;
};
XI_PLUGIN_IMPL(Part)
XI_PLUGIN_STAGED(Part)
XI_PLUGIN_PACK_DOOR(Part)
`;
// A sink that emits one frame per push, while the push is delivered.
const ECHO = `
#include <xi/xi_abi.hpp>
class Echo : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn&, xi::PackOut&) override { auto p = new_pack(); p.i64("n", 1); emit(std::move(p)); }
};
XI_PLUGIN_IMPL(Echo)
XI_PLUGIN_PACK_DOOR(Echo)
`;
const PLUGINS = { cam: CAM, part: PART, echo: ECHO };

function project(tag, script, extra) {
    const dir = tmpProject(`xi-hold-${tag}-`);
    writeProject(dir, { cam: { plugin: 'cam' }, cam2: { plugin: 'cam' }, a: { plugin: 'part' }, b: { plugin: 'part' }, idle: { plugin: 'part' }, echo: { plugin: 'echo' } }, {
        plugins: Object.fromEntries(Object.keys(PLUGINS).map((p) => [p, { path: p, compile: true }])), ...extra,
    }, script);
    for (const [p, src] of Object.entries(PLUGINS)) {
        const pdir = join(dir, 'plugins', p);
        mkdirSync(pdir, { recursive: true });
        writeFileSync(join(pdir, p + '.cpp'), src);
        writeFileSync(join(pdir, 'plugin.json'), JSON.stringify({ name: p, dll: p + '.dll', factory: 'xi_plugin_create', optional: [{ iface: 'xi.pack', min: 1 }], ...(p === 'echo' && { sink: true }) }));
    }
    return dir;
}
const HEAD = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_workflow.hpp>
#include <chrono>
#include <filesystem>
#include <thread>
static int v_of(const char* n) { xi::ScriptPackBuilder q; return (int)xi::use(n).process(q.seal()).get_i64("v").value_or(-1); }
static void both() { const int a = v_of("a"), b = v_of("b"); xi::result(1, std::to_string(a) + "/" + std::to_string(b)); }
`;
const session = (c) => { const w = wfSession(c); return { ...w, ok: w.cmd, cmd: w.raw }; };
const ex = (s, name, cmd) => s.ok('exchange_instance', { name, cmd });
const load = async (s, dir) => {
    await s.ok('open_project', { folder: slash(dir) });
    const r = await s.cmd("compile_and_load", { path: slash(join(dir, "inspect.cpp")) });
    assert.equal(r.ok, true, r.error + JSON.stringify((typeof r.data === "string" ? JSON.parse(r.data) : r.data ?? {}).diagnostics?.filter((d) => /error/.test(d.severity))));
};
const state = async (s) => (await s.ok('get_health')).state;
const msgs = (list) => [...new Set(list.filter((r) => r.class === 'ok').map((r) => r.msg))];

const WF = { workflows: { insp: { subscribe: [{ source: 'cam' }], max_parallel: 2, queue_depth: 8 }, other: { subscribe: [{ source: 'cam2' }] } } };

test('a half-applied commit or recipe holds dispatch until it is whole', { timeout: 600000 }, async (t) => {
    const latch = join(tmpProject('xi-hold-latch-'), 'go');
    const dir = project('hold', `${HEAD}
static xi::Param<int> thr{"thr", 5, {0, 100}};
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(insp) { (void)wf; both(); }
XI_WORKFLOW(other) { (void)wf; v_of("idle"); while (!std::filesystem::exists("${slash(latch)}")) std::this_thread::sleep_for(std::chrono::milliseconds(5)); }
`, WF);
    const recipe = (name, instances, params = []) => {
        const p = join(dir, name);
        writeFileSync(p, JSON.stringify({ params, instances: Object.entries(instances).map(([n, def]) => ({ name: n, def })) }));
        return { path: slash(p) };
    };
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        const insp = () => s.results.filter((r) => r.workflow === 'insp');
        const commit = async (a, b, sel = { instances: ['a', 'b'] }) => {
            await s.ok('prepare_instance', { name: 'a', def: a });
            await s.ok('prepare_instance', { name: 'b', def: b });
            return s.cmd('commit_group', sel);
        };
        const both = async (v) => { assert.equal((await commit({ v }, { v })).ok, true); };
        const breakIt = async () => { assert.equal((await commit({ v: 7 }, { v: 7, fail: true })).ok, false); };
        const held = async (what) => {
            assert.equal(await state(s), 'project_loaded', what);
            assert.match((await s.cmd('run')).error, /half applied/, what);
        };
        const up = async (what) => assert.equal(await state(s), 'running', what);

        await t.test('another edit of the failed target is no repair', async () => {
            await breakIt();
            await s.ok('set_instance_def', { name: 'b', def: { log: 3 } });
            await held('only the log level of b changed');
            await s.ok('set_instance_def', { name: 'b', def: { v: 6 } });
            await held('b got something else');
            await s.ok('set_instance_def', { name: 'b', def: { v: 7 } });
            await up('b has what the commit wanted');
        });
        await t.test('a def that cannot be read back proves nothing', async () => {
            await both(1);
            await breakIt();
            await ex(s, 'b', { blind: true, stubborn: true });
            await s.ok('set_instance_def', { name: 'b', def: { v: 7 } });   // "accepted"
            await held('unreadable');
            await ex(s, 'b', { blind: false });
            await s.ok('set_instance_def', { name: 'b', def: { v: 7 } });
            await held('readable: still the old def');
            await ex(s, 'b', { stubborn: false });
            await s.ok('set_instance_def', { name: 'b', def: { v: 7 } });
            await up('now it took it');
        });
        await t.test('a bare retry of the group without a prepare is no repair', async () => {
            await both(1);
            await breakIt();
            // Nothing staged: both commits are no-ops and prove nothing (ABI v13 review #1/#2).
            const hooks = async () => [(await ex(s, 'a', {})).commits, (await ex(s, 'b', {})).commits];
            const before = await hooks();
            await s.cmd('commit_group', { instances: ['a', 'b'] });
            assert.deepEqual(await hooks(), before, 'no commit hook ran');
            await held('a has v 7, b has v 1');
            await both(8);
            await up('both have v 8');
        });
        await t.test('a def changed by a command makes the staged one obsolete', async () => {
            await both(1);
            await s.ok('prepare_instance', { name: 'a', def: { v: 5 } });
            await ex(s, 'a', { set_v: 9 });
            const r = (await s.ok('commit_group', { instances: ['a'] })).results[0];
            assert.match(r.warning ?? '', /replaced by a later change/);
            assert.equal(JSON.parse(typeof r.result === 'string' ? r.result : JSON.stringify(r.result)).v, 9);
            await both(1);
        });
        await t.test('a later commit of the whole group ends it', async () => {
            await both(1);
            await breakIt();
            await both(8);
            await up('both have v 8');
        });
        await t.test('load_project: a set_def that crashes is counted like any other', async () => {
            await both(1);
            const rowB = async () => (await s.ok('get_health')).components.find((c) => c.kind === 'instance' && c.name === 'b');
            const c0 = (await rowB())?.crash_count ?? 0;
            const r = await s.cmd('load_project', recipe('crash.json', { a: { v: 1 }, b: { v: 1, crash: true } }));
            assert.equal(r.ok, false);
            const row = await rowB();
            assert.equal(row?.crash_count, c0 + 1, JSON.stringify(row));      // counted once
            assert.notEqual(row.service, 'ok', JSON.stringify(row));          // on_fault: the state row is Faulted
            await s.ok('load_project', recipe('fine.json', { a: { v: 1 }, b: { v: 1 } }));
            await both(1);
        });
        await t.test('load_project: no run sees a part of it', async () => {
            await both(1);
            await ex(s, 'cam', { command: 'on' });
            await s.pump(100);
            s.results.length = 0;
            for (const v of [2, 3, 4]) {
                const r = await s.ok('load_project', recipe('r.json', { a: { v }, b: { v, ms: 150 } }));
                assert.equal(r.status, 'ok');
                await s.pump(60);
            }
            await s.until(() => msgs(insp()).includes('4/4'), 15000, '4/4');
            assert.deepEqual(msgs(insp()).filter((m) => m.split('/')[0] !== m.split('/')[1]), []);
        });
        await t.test('load_project: a def that does not apply holds dispatch', async () => {
            let r = await s.cmd('load_project', recipe('bad.json', { a: { v: 5 }, b: { v: -1 } }));
            assert.equal(r.ok, false);
            const d = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
            assert.deepEqual([d.status, d.dispatch], ['partial', 'held']);
            await held('a has the recipe, b does not');
            s.results.length = 0;
            await s.pump(200);
            assert.deepEqual(msgs(insp()), [], 'nothing ran on 5/4');
            assert.ok(insp().some((x) => x.reason_code === 'config_fault'));
            await s.ok('load_project', recipe('good.json', { a: { v: 6 }, b: { v: 6 } }));
            await up('a recipe that fits');
            // Nothing moved: nothing to hold for. A name that is not here: a warning.
            r = await s.cmd('load_project', recipe('same.json', { a: { v: 6 }, b: { v: -1 }, nobody: {} }, [{ name: 'gone', value: 1 }]));
            assert.equal(r.ok, false);
            await up('b refused, a had that value already');
            r = await s.cmd('load_project', recipe('param.json', { a: { v: 9 }, b: { v: 9 } }, [{ name: 'thr', value: true }]));
            assert.equal(r.ok, false);
            await held('the param of the recipe was refused');
            await s.ok('accept_partial_commit');
            await up('accepted');
            await ex(s, 'cam', { command: 'off' });
        });
        // Takes 50 s: the global barrier gives up on a run that never ends.
        await t.test('the hold is there before any lane is let go, also when another run is stuck', async () => {
            await both(1);
            await ex(s, 'cam', { command: 'on' });
            await s.until(() => msgs(insp()).includes('1/1'), 15000, '1/1');
            await ex(s, 'cam2', { command: 'on', period_us: 1000000 });
            await sleep(200);
            s.results.length = 0;
            const r = await commit({ v: 7 }, { v: 7, fail: true }, { instances: ['a', 'b'], workflow: 'insp' });
            assert.equal(r.ok, false);
            assert.equal((typeof r.data === 'string' ? JSON.parse(r.data) : r.data)?.barrier, 'workflow', r.error);
            await s.pump(500);
            assert.deepEqual(msgs(insp()).filter((m) => m !== '1/1'), [], 'no queued frame ran on 7/1');
            assert.ok(insp().some((x) => x.reason_code === 'config_fault'), 'they were dropped with a marker');
            writeFileSync(latch, '');
            await ex(s, 'cam2', { command: 'off' });
            await s.ok('set_instance_def', { name: 'b', def: { v: 7 } });
            await s.until(() => msgs(insp()).includes('7/7'), 15000, '7/7');
            await ex(s, 'cam', { command: 'off' });
        });
    });
});

const LINE = (cfg) => ({ parallelism: { dispatch_threads: 1, ...cfg } });

// The fault flag falls before the lanes are published. A frame that comes in between was
// counted as "no script yet", without a marker. No plugin code runs in that window, so it
// cannot be latched: a frame every 100 us or so and 40 turns hit it.
test('a frame that comes while a hold ends is run or marked', { timeout: 300000 }, async () => {
    const dir = project('edge', `${HEAD}
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(insp) { (void)wf; both(); }
`, { workflows: { insp: { subscribe: [{ source: 'cam' }], max_parallel: 2, queue_depth: 8 } } });
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        const before = await s.ok('dispatch_stats');
        const { n: n0 } = await ex(s, 'cam', { command: 'on', period_us: 100 });
        for (let i = 0; i < 40; ++i) {
            await s.ok('prepare_instance', { name: 'a', def: { v: 7 } });
            await s.ok('prepare_instance', { name: 'b', def: { v: 7, fail: true } });
            assert.equal((await s.cmd('commit_group', { instances: ['a', 'b'] })).ok, false);
            if (i % 2) await s.ok('accept_partial_commit');
            else for (const name of ['a', 'b']) await s.ok('set_instance_def', { name, def: { v: 7 } });
            assert.equal(await state(s), 'running');
        }
        const { n } = await ex(s, 'cam', { command: 'off' });
        assert.ok(n - n0 > 1000, 'the source was fast: ' + (n - n0));
        for (let i = 0; i < 100 && !(await s.ok('dispatch_stats')).idle; ++i) await sleep(50);
        const st = await s.ok('dispatch_stats');
        assert.equal(st.idle, true);
        assert.equal(st.not_ready_lifetime - before.not_ready_lifetime, 0, 'a script is loaded all the time');
        assert.equal(st.unrouted_lifetime - before.unrouted_lifetime, 0);
    });
});

test('cmd:run next to a fast source: capacity, order and reply hold', { timeout: 300000 }, async () => {
    const dir = project('admit', `${HEAD}
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; std::this_thread::sleep_for(std::chrono::milliseconds(1)); xi::result(1, "r"); }
`, LINE({ queue_depth: 2, overflow: 'drop_newest' }));
    await withBackend(async (c) => {
        const seen = [];
        const next = c.nextText.bind(c), drain = c.drainText.bind(c);
        const note = (m) => {
            if (m.type === 'rsp' && m.data !== undefined) { const d = typeof m.data === 'string' && m.data ? JSON.parse(m.data) : m.data; if (d?.run_id) seen.push(['rsp', d.run_id]); }
            if (m.type === 'event' && m.name === 'run_started') seen.push(['start', m.data.run_id]);
            if (m.type === 'event' && m.name === 'run_result') seen.push(['result', m.data.run_id]);
            return m;
        };
        c.nextText = async (ms) => note(await next(ms));
        c.drainText = () => drain().map(note);
        const s = session(c);
        await load(s, dir);
        await ex(s, 'cam', { command: 'on', period_us: 1000 });
        let launched = 0;
        for (let i = 0; i < 400; ++i) {
            const r = await s.cmd('run');
            if (r.ok) ++launched; else assert.match(r.error, /queue is full/);
        }
        await ex(s, 'cam', { command: 'off' });
        await s.pump(500);
        assert.ok(launched > 0, 'some got a slot');
        const st = await s.ok('dispatch_stats');
        assert.equal(st.queue_depth_high_watermark, 2, 'never more than the capacity');
        const started = seen.filter(([k]) => k === 'start').map(([, id]) => id);
        assert.ok(started.every((id, i) => i === 0 || id > started[i - 1]), 'one worker: run ids start in order');
        const told = new Map(seen.map(([k, id], i) => [k + id, i]));
        for (const [k, id] of seen) if (k === 'rsp') assert.ok(told.get('rsp' + id) < told.get('start' + id), 'the reply comes first');
    });
});

for (const depth of [0, 1]) {
    test(`a run that emits into its own block lane, queue_depth ${depth}`, { timeout: 300000 }, async () => {
        const dir = project('self' + depth, `${HEAD}
#include <xi/xi_async.hpp>
template <class T> static int num(T& t, const char* k) { return t.is_active() ? (int)t.pack().get_i64(k).value_or(0) : 0; }
static void tick() { xi::ScriptPackBuilder q; xi::use("cam").process(q.seal()); }
XI_INSPECT_ENTRY(t, frame) {
    (void)frame;
    for (int i = 0; i < (int)num(t, "tick"); ++i) tick();
    for (int i = 0; i < (int)num(t, "push"); ++i) { xi::ScriptPackBuilder q; xi::use("echo").push(q.seal()); }
    if (num(t, "async")) { auto f = xi::async([] { tick(); }); f.get(); }
    xi::result(1, num(t, "n") ? "frame" : "manual");
}
`, LINE({ queue_depth: depth, overflow: 'block' }));
        await withBackend(async (c) => {
            const s = session(c);
            await load(s, dir);
            const one = async (meta, emitted, ran) => {
                s.results.length = 0;
                await s.ok('run', { meta });
                await s.until(() => s.results.length >= 1 + emitted, 8000, `the run and ${emitted} frame(s) of it: ${JSON.stringify(s.results)}`);
                assert.equal(s.results.filter((r) => r.msg === 'manual').length, 1);
                assert.equal(s.results.filter((r) => r.msg === 'frame').length, ran, 'what fits runs next');
                const drops = s.results.filter((r) => r.class === 'dropped');
                assert.equal(drops.length, emitted - ran);
                for (const d of drops) { assert.match(d.msg, /on this lane/); assert.equal(d.reason_code, 'queue_full'); }
            };
            await one({ tick: 1 }, 1, 1);
            await one({ tick: 3 }, 3, 1);
            await one({ async: 1 }, 1, 1);
            await one({ tick: 1, async: 1 }, 2, 1);
            await one({ push: 1 }, 1, 1);   // by a staged sink: after the script, still this run
            await one({ push: 3 }, 3, 1);
        });
    });
}
