// ws_line_commands.test.mjs — what a streaming line keeps while an operator works on it:
// no frame without a run_result (a result or a drop marker), order across stop/start,
// honest state after a partial commit, a plugin crash from any build on its health row,
// saved params after a restart.
//
// Run: node --test test/ws_line_commands.test.mjs (needs build/Release backend)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { withBackend } from './helpers/client.mjs';
import { tmpProject } from './helpers/tmp.mjs';
import { session as wfSession, writeProject, slash, sleep } from './helpers/wf_session.mjs';

const CAM = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <xi/xi_wait.hpp>
#include <atomic>
#include <chrono>
#include <thread>
class Cam : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~Cam() override { on_ = false; if (th_.joinable()) th_.join(); }
    std::string exchange(const std::string& c) override {
        const auto cmd = xi::Json::parse(c)["command"].as_string();
        if (cmd == "on" && !on_) {
            on_ = true;
            th_ = std::thread([this] {
                while (on_) { auto p = new_pack(); p.i64("n", ++n_); emit(std::move(p)); xi::precise_sleep(std::chrono::milliseconds(4)); }
            });
        }
        if (cmd == "off") { on_ = false; if (th_.joinable()) th_.join(); }
        return xi::Json::object().set("n", n_.load()).dump();
    }
private:
    std::atomic<bool> on_{false};
    std::atomic<int>  n_{0};
    std::thread th_;
};
XI_PLUGIN_IMPL(Cam)
`;
// Staged op: {"v":N[,"fail":true]}; exchange/process/set_def/get_def crash on request.
const OP = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <stdexcept>
class Op : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        auto d = xi::Json::parse(j);
        if (d["boom"].as_bool(false)) boom();
        if (d["throw"].as_bool(false)) throw std::runtime_error("no such lens");
        v_ = d["v"].as_int(v_);
        return true;
    }
    std::string get_def() const override { if (get_boom_) const_cast<Op*>(this)->boom(); return xi::Json::object().set("v", v_.load()).dump(); }
    void process(xi::PackIn&, xi::PackOut& out) override { if (boom_next_) { boom_next_ = false; boom(); } out.i64("v", v_); }
    bool prepare(const std::string& j, const std::string&) override {
        auto d = xi::Json::parse(j); next_ = d["v"].as_int(0); fail_ = d["fail"].as_bool(false); return true;
    }
    bool drop_staged() override { return true; }   // XI_PLUGIN_STAGED requires it
    bool commit() override { if (fail_) throw std::runtime_error("no"); v_ = next_; return true; }
    std::string exchange(const std::string& c) override {
        const auto cmd = xi::Json::parse(c)["command"].as_string();
        if (cmd == "crash") boom();
        if (cmd == "arm_process") boom_next_ = true;
        if (cmd == "arm_get_def") get_boom_ = true;
        return "{}";
    }
private:
    void boom() { volatile int* p = nullptr; *p = 1; }
    std::atomic<int> v_{1};
    std::atomic<bool> boom_next_{false}, get_boom_{false};
    int next_ = 0;
    bool fail_ = false;
};
XI_PLUGIN_IMPL(Op)
XI_PLUGIN_STAGED(Op)
XI_PLUGIN_PACK_DOOR(Op)
`;
const SINK = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <mutex>
class Sink : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    void process(xi::PackIn& in, xi::PackOut&) override {
        std::lock_guard<std::mutex> lk(mu_);
        const int64_t n = in.i64_or("n", -1);
        ++got_; if (n < last_) ++bad_; last_ = n;
    }
    std::string exchange(const std::string&) override {
        std::lock_guard<std::mutex> lk(mu_);
        return xi::Json::object().set("got", got_).set("bad", bad_).dump();
    }
private:
    std::mutex mu_;
    int got_ = 0, bad_ = 0;
    int64_t last_ = 0;
};
XI_PLUGIN_IMPL(Sink)
XI_PLUGIN_PACK_DOOR(Sink)
`;
const SCRIPT = (msg = 'a', params = '') => `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_workflow.hpp>
#include <xi/xi_wait.hpp>
#include <chrono>
#include <thread>
${params}
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(insp) {
    auto r = xi::use("op").process(wf.in);
    xi::precise_sleep(std::chrono::milliseconds(6));
    xi::use("sink").push(wf.in);
    xi::result(r.is_fault() ? -1 : 1, "${msg}");
}
`;
const PLUGINS = { cam: CAM, op: OP, op1: OP.replace('XI_PLUGIN_STAGED(Op)\n', ''), sink: SINK };   // op1: not staged (reinit needs that)

function project(tag, { wf = {}, instances = {}, script = SCRIPT(), extra = {} } = {}) {
    const dir = tmpProject(`xi-line-${tag}-`);
    writeProject(dir, { cam: { plugin: 'cam' }, op: { plugin: 'op' }, sink: { plugin: 'sink' }, ...instances }, {
        plugins: Object.fromEntries(Object.keys(PLUGINS).map((p) => [p, { path: p, compile: true }])),
        workflows: { insp: { subscribe: [{ source: 'cam' }], max_parallel: 3, queue_depth: 8, result_order: 'arrival', ...wf } },
        ...extra,
    }, script);
    for (const [p, src] of Object.entries(PLUGINS)) {
        const pdir = join(dir, 'plugins', p);
        mkdirSync(pdir, { recursive: true });
        writeFileSync(join(pdir, p + '.cpp'), src);
        writeFileSync(join(pdir, 'plugin.json'), JSON.stringify({
            name: p, dll: p + '.dll', factory: 'xi_plugin_create',
            ...(p === 'cam' ? {} : { optional: [{ iface: 'xi.pack', min: 1 }] }),
            ...(p === 'sink' ? { sink: true } : {}),
        }));
    }
    return dir;
}

// ok(): the reply data of a command that must succeed; cmd(): the raw reply.
const session = (c) => { const w = wfSession(c); return { ok: w.cmd, cmd: w.raw, pump: w.pump, journal: w.journal }; };
const ex = (s, name, command) => s.ok('exchange_instance', { name, cmd: { command } });
const load = async (s, dir) => {
    await s.ok('open_project', { folder: dir });
    return s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
};
const row = async (s, name) => (await s.ok('get_health')).components.find((c) => c.kind === 'instance' && c.name === name);

const firstGen = async (s, instance) => (await s.ok('history', { instance, limit: 1000 })).entries[0].def_gen;
// Journal-based accounting: one run_result of `insp` per emitted frame.
async function follow(s) {
    await s.ok('subscribe_events', {});
    const from = s.journal.length;
    return () => s.journal.slice(from).filter((e) => e.kind === 'run_result' && e.data.workflow === 'insp').map((e) => e.data);
}
async function settled(s, results, n, ms = 20000) {
    for (const t0 = Date.now(); Date.now() - t0 < ms && results().length < n;) await s.pump(50);
    await s.pump(300);
    return results().length;
}

test('no frame is lost, no result out of order, while commands run', { timeout: 300000 }, async () => {
    const dir = project('keep');
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        const results = await follow(s);
        await ex(s, 'cam', 'on');
        await sleep(200);
        const step = async (what, fn) => {
            const before = (await s.ok('dispatch_stats')).dropped_lifetime;
            await fn();
            const st = await s.ok('dispatch_stats');
            assert.ok(st.dropped_lifetime >= before, what);
        };
        await step('set_instance_def', async () => { for (let i = 0; i < 5; ++i) { await s.ok('set_instance_def', { name: 'op', def: { v: i } }); await sleep(30); } });
        await step('commit_group', async () => { for (let i = 0; i < 5; ++i) { await s.ok('prepare_instance', { name: 'op', def: { v: 10 + i } }); await s.ok('commit_group', { instances: ['op'] }); await sleep(30); } });
        await step('rollback', async () => s.ok('rollback', { instance: 'op', to_gen: await firstGen(s, 'op') }));
        await step('create/rename/remove', async () => {
            await s.ok('create_instance', { name: 'tmp', plugin: 'op' });
            await s.ok('rename_instance', { name: 'tmp', new_name: 'tmp2' });
            await s.ok('remove_instance', { name: 'tmp2' });
        });
        // The frames that queue during the compile (seconds) overflow: drop markers.
        writeFileSync(join(dir, 'inspect.cpp'), SCRIPT('b'));
        await step('compile_and_load', () => s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) }));
        // The counters went on counting through all of that.
        const lane = (await s.ok('dispatch_stats')).groups.find((g) => g.workflow === 'insp');
        assert.ok(lane.dropped > 0, 'the lane counted its drops: ' + JSON.stringify(lane));
        await ex(s, 'cam', 'off');
        const { n } = await ex(s, 'cam', 'n');
        assert.equal(await settled(s, results, n), n, 'one run_result per emitted frame');
        const res = results();
        const seqs = res.map((r) => r.prov.wf_seq).sort((a, b) => a - b);
        assert.deepEqual([...new Set(seqs)].length, n, 'wf_seq is unique');
        assert.equal(seqs[n - 1] - seqs[0], n - 1, 'wf_seq has no gap');
        const codes = new Set(res.filter((r) => r.class === 'dropped').map((r) => r.reason_code));
        assert.ok(codes.has('queue_full'), [...codes].join());
        const sink = await ex(s, 'sink', 'stat');
        assert.equal(sink.bad, 0, 'the ordered sink saw no older frame after a newer one');
        assert.equal(sink.got, res.filter((r) => r.class !== 'dropped').length, 'every result was delivered');
        assert.equal((await s.ok('dispatch_stats')).journal.lost_events, 0);
    });
});

test('a frame queued before a script swap runs with the new script', { timeout: 300000 }, async () => {
    const dir = project('swap', { wf: { queue_depth: 4000, max_parallel: 1 } });
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        const results = await follow(s);
        await ex(s, 'cam', 'on');
        await sleep(300);
        writeFileSync(join(dir, 'inspect.cpp'), SCRIPT('b'));
        const r = await s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        await ex(s, 'cam', 'off');
        const { n } = await ex(s, 'cam', 'n');
        assert.equal(await settled(s, results, n, 60000), n);
        const res = results();
        assert.equal(res.filter((x) => x.class === 'dropped').length, 0, 'the queue was deep enough for all');
        const split = res.findIndex((x) => x.msg === 'b');
        assert.ok(split > 0 && res.slice(split).every((x) => x.msg === 'b' && x.script_generation === r.script_generation), 'old script, then new script');
        assert.equal((await ex(s, 'sink', 'stat')).bad, 0);
    });
});

test('run next to a stream: one result each, refused when the queue is full, nothing before a script', { timeout: 300000 }, async () => {
    const dir = project('run', { wf: { max_parallel: 1, queue_depth: 3, overflow: 'drop_newest' } });
    await withBackend(async (c) => {
        const s = session(c);
        await s.ok('open_project', { folder: dir });
        const early = (await s.ok('dispatch_stats')).not_ready_lifetime;
        await ex(s, 'cam', 'on');
        await sleep(200);
        await ex(s, 'cam', 'off');
        const { n: n0 } = await ex(s, 'cam', 'n');
        assert.equal((await s.ok('dispatch_stats')).not_ready_lifetime - early, n0, 'frames without a script are counted');
        const none = await s.cmd('run');
        assert.equal(none.ok, false);
        await s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        const results = await follow(s);
        await ex(s, 'cam', 'on');
        await sleep(300);
        for (const name of ['start', 'stop']) assert.deepEqual(await s.ok(name), { deprecated: true });
        await ex(s, 'cam', 'off');
        const n = (await ex(s, 'cam', 'n')).n - n0;
        assert.equal(await settled(s, results, n), n, 'stop did not stop anything, start did not start anything twice');
        assert.ok(results().some((r) => r.class === 'dropped'), '4 ms frames, 6 ms runs: some must drop');
        assert.equal((await ex(s, 'sink', 'stat')).bad, 0);
        const st = await s.ok('dispatch_stats');
        assert.equal(st.idle, true);
        assert.ok(st.dropped > 0);
        await s.ok('set_instance_def', { name: 'op', def: { v: 3 } });
        assert.equal((await s.ok('dispatch_stats')).dropped, st.dropped, 'a def change keeps the counters');
        await s.ok('reset_dispatch_stats');
        const zero = await s.ok('dispatch_stats');
        assert.deepEqual([zero.dropped, zero.queue_depth_high_watermark, zero.dropped_lifetime], [0, 0, st.dropped_lifetime]);
    });
});

test('instance commands on one project', { timeout: 300000 }, async (t) => {
    const dir = project('ops', { instances: { op2: { plugin: 'op' }, opr: { plugin: 'op', on_fault: 'refuse' }, opi: { plugin: 'op1', on_fault: 'reinit' } } });
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        await t.test('a created or renamed instance is ready', async () => {
            await s.ok('rename_instance', { name: 'op', new_name: 'op9' });
            assert.equal((await row(s, 'op9')).lifecycle, 'ready');
            await s.ok('rename_instance', { name: 'op9', new_name: 'op' });
            await s.ok('create_instance', { name: 'fresh', plugin: 'op' });
            for (const n of ['op', 'fresh']) assert.equal((await row(s, n)).lifecycle, 'ready');
            // The workflow that uses it is not degraded by the rename.
            await ex(s, 'cam', 'on'); await sleep(150); await ex(s, 'cam', 'off'); await sleep(200);
            assert.equal((await s.ok('list_workflows')).workflows.find((w) => w.name === 'insp').health, 'ok');
        });
        await t.test('a def set after prepare_instance is not undone by the next commit_group', async () => {
            const v = async () => (await s.ok('get_instance_def', { name: 'op' })).v ?? (await s.ok('get_instance_def', { name: 'op' })).def?.v;
            await s.ok('prepare_instance', { name: 'op', def: { v: 50 } });
            await s.ok('set_instance_def', { name: 'op', def: { v: 60 } });
            const r = await s.ok('commit_group', { instances: ['op'] });
            assert.match(r.results[0].warning, /replaced by a later change/);
            assert.equal(await v(), 60);
            await s.ok('prepare_instance', { name: 'op', def: { v: 51 } });
            await s.ok('rollback', { instance: 'op', to_gen: await firstGen(s, 'op') });
            await s.ok('commit_group', { instances: ['op'] });
            assert.equal(await v(), 1);
            await s.ok('prepare_instance', { name: 'op', def: { v: 52 } });
            await s.ok('commit_group', { instances: ['op'] });
            assert.equal(await v(), 52);
        });
        // In-project plugins are built /EHa: the trampolines see the hardware fault.
        await t.test('a crash or throw in any entry point reaches health and on_fault', async () => {
            for (const n of ['op', 'opr', 'opi']) assert.equal((await row(s, n)).lifecycle, 'ready');
            let r = await s.cmd('exchange_instance', { name: 'op', cmd: { command: 'crash' } });
            assert.match(r.error, /0xC0000005/);
            let h = await row(s, 'op');
            assert.equal(h.health, 'degraded');
            assert.equal(h.crash_count, 1);
            r = await s.cmd('set_instance_def', { name: 'op', def: { boom: true } });
            assert.match(r.error, /crashed: 0xC0000005/);
            r = await s.cmd('set_instance_def', { name: 'op', def: { throw: true } });
            assert.match(r.error, /no such lens/);
            assert.equal((await row(s, 'op')).crash_count, 3);
            await s.ok('set_instance_def', { name: 'op', def: { v: 2 } });
            await ex(s, 'op', 'arm_process');
            const results = await follow(s);
            await ex(s, 'cam', 'on'); await sleep(150); await ex(s, 'cam', 'off'); await s.pump(400);
            assert.ok(results().some((x) => x.code === -1), 'the frame whose op crashed got no result');
            assert.equal((await row(s, 'op')).crash_count, 4);
            // refuse
            r = await s.cmd('exchange_instance', { name: 'opr', cmd: { command: 'crash' } });
            assert.equal(r.ok, false);
            r = await s.cmd('exchange_instance', { name: 'opr', cmd: { command: 'x' } });
            assert.match(r.error, /quarantined/);
            await s.ok('set_instance_def', { name: 'opr', def: { v: 4 } });
            await ex(s, 'opr', 'x');
            // reinit: rebuilt with the last accepted def before the next call
            await s.ok('set_instance_def', { name: 'opi', def: { v: 5 } });
            r = await s.cmd('exchange_instance', { name: 'opi', cmd: { command: 'crash' } });
            assert.equal(r.ok, false);
            await ex(s, 'opi', 'x');
            assert.equal(JSON.stringify((await s.ok('get_instance_def', { name: 'opi' }))).includes('5'), true);
        });
        await t.test('partial commit: held, said so, until THAT group is consistent', async () => {
            const results = await follow(s);
            const n0 = (await ex(s, 'cam', 'n')).n;
            await ex(s, 'cam', 'on');
            const breakIt = async () => {
                await s.ok('prepare_instance', { name: 'op', def: { v: 7 } });
                await s.ok('prepare_instance', { name: 'op2', def: { v: 7, fail: true } });
                const r = await s.cmd('commit_group', { instances: ['op', 'op2'] });
                assert.equal(r.ok, false);
            };
            const life = async () => { await s.pump(200); return s.journal.filter((e) => e.kind === 'lifecycle').map((e) => e.data); };
            const held = async (what) => {
                assert.equal((await s.ok('get_health')).state, 'project_loaded', what);
                const r = await s.cmd('run');
                assert.equal(r.ok, false, what);
                assert.match(r.error, /op2/);
            };
            const up = async (what) => assert.notEqual((await s.ok('get_health')).state, 'project_loaded', what);
            await breakIt();
            assert.ok((await life()).some((e) => e.event === 'dispatch_held' && e.reason === 'partial_commit'));
            assert.ok(results().some((r) => r.reason_code === 'config_fault'), 'frames that arrive now are marked');
            const ran = (await ex(s, 'sink', 'stat')).got;
            await sleep(100);
            assert.equal((await ex(s, 'sink', 'stat')).got, ran, 'nothing runs on the half-applied group');
            await held('after the failed commit');
            // Unrelated work does not end it.
            await s.ok('prepare_instance', { name: 'fresh', def: { v: 9 } });
            await s.ok('commit_group', { instances: ['fresh'] });
            await s.ok('set_instance_def', { name: 'fresh', def: { v: 8 } });
            await held('a good commit of another instance');
            await s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
            await held('a script reload');
            await s.ok('set_instance_def', { name: 'op2', def: { v: 7 } });        // fix the failed one
            await up('all new');
            for (const name of ['op', 'op2']) await s.ok('set_instance_def', { name, def: { v: 1 } });
            await breakIt();
            await s.ok('set_instance_def', { name: 'op', def: { v: 9 } });
            await held('op is new, op2 is not');
            await s.ok('rollback', { instance: 'op', to_gen: await firstGen(s, 'op') });                 // v 1
            await up('all as before');
            await breakIt();
            await held('a second group');
            const { instances } = await s.ok('accept_partial_commit');             // as it is
            assert.match(instances, /op2/);
            await up('accepted');
            assert.ok((await life()).some((e) => e.event === 'partial_commit_accepted' && /op2/.test(e.instances)));
            assert.equal((await s.cmd('accept_partial_commit')).ok, false, 'nothing to accept');
            await ex(s, 'cam', 'off');
            const { n } = await ex(s, 'cam', 'n');
            assert.equal(await settled(s, results, n - n0), n - n0, 'and still one run_result per frame');
        });
    });
});

test('saved params survive a restart; one that no longer fits keeps the default', { timeout: 300000 }, async () => {
    const P = (extra) => SCRIPT('p', `static xi::Param<int> thr{"thr", 10, {0, 100}};\nstatic xi::Param<double> gain{"gain", 1.5};\n${extra}`);
    const dir = project('params', { script: P('static xi::Param<int> kind{"kind", 1};\nstatic xi::Param<int> gone{"gone", 2};') });
    const machine = tmpProject('xi-line-machine-');
    const args = [`--machine-dir=${machine}`];
    const live = async (s) => Object.fromEntries((await s.ok('list_params')).params.map((p) => [p.name, p.value]));
    const head = async (s, n) => {
        const { def_gen } = await s.ok('history', { instance: '$param:' + n, limit: 1 });
        return (await s.ok('get_history_def', { instance: '$param:' + n, gen: def_gen })).def.value;
    };
    await withBackend(async (c) => {
        const s = session(c);
        await load(s, dir);
        for (const [n, v] of [['thr', 42], ['gain', 0.1], ['kind', 5], ['gone', 6]]) await s.ok('set_param', { name: n, value: v });
        await s.ok('save_project', { path: slash(join(dir, 'project.json')) });
        await s.ok('set_param', { name: 'thr', value: 77 });   // not saved
    }, { args });
    writeFileSync(join(dir, 'inspect.cpp'), P('static xi::Param<bool> kind{"kind", true};'));
    const check = async (s, r) => {
        assert.deepEqual(await live(s), { thr: 42, gain: 0.1, kind: true });
        if (r) {
            assert.equal(r.param_warnings.length, 2);
            assert.match(r.param_warnings.join('\n'), /kind: saved as int, the script declares bool/);
            assert.match(r.param_warnings.join('\n'), /gone: the script does not declare it/);
        }
        assert.equal(await head(s, 'thr'), 42, 'history head = live value');
        assert.equal(await head(s, 'kind'), true);
        // The generation a run reports resolves to the values it really had.
        const gen = async () => (await s.ok('list_workflows')).workflows.find((w) => w.name === 'insp').wf_gen;
        const at = async (g) => Object.fromEntries((await s.ok('get_config_gen', { workflow: 'insp', gen: g })).targets
            .filter((t) => t.name.startsWith('$param:')).map((t) => [t.name.slice(7), t.def.value]));
        const g = await gen();
        assert.deepEqual(await at(g), { thr: 42, gain: 0.1, kind: true });
        await s.ok('set_param', { name: 'thr', value: 50 });
        assert.ok(await gen() > g);
        assert.equal((await at(await gen())).thr, 50);
        assert.equal((await at(g)).thr, 42);
        await s.ok('set_param', { name: 'thr', value: 42 });
    };
    await withBackend(async (c) => {
        const s = session(c);
        await check(s, await load(s, dir));
        const again = await s.ok('compile_and_load', { path: slash(join(dir, 'inspect.cpp')) });
        assert.equal(again.param_warnings, undefined, 'warned once');
        assert.equal((await live(s)).thr, 42);
    }, { args });
    await withBackend(async (c) => {   // headless: the backend opens and compiles by itself
        const s = session(c);
        for (let i = 0; i < 600 && !Object.keys(await live(s)).length; ++i) await sleep(100);
        await check(s, null);
    }, { args: [...args, `--project=${dir}`] });
    assert.match(readFileSync(join(dir, 'project.json'), 'utf8'), /"thr"/);
});
