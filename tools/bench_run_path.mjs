// bench_run_path.mjs — the REAL production run path, end to end: a source plugin
// emits packs as fast as a blocking lane takes them into a live backend; each frame
// goes bus -> routing -> lane -> run_one_inspection -> script (use() / workflow
// calls) -> ordered flush -> run_result + journal + WS send. bench_hotpath covers
// the same span with the engine's parts linked into one program; this one runs the
// exe, so service_*.cpp is measured too.
//
//   node tools/bench_run_path.mjs [--exe=PATH]... [--frames=20000] [--repeat=5] [--only=use8,call]
//
// Prints the median and the spread of µs per run for each exe and scenario. Give two
// --exe to compare builds: their repeats are interleaved, so a drift of the machine hits
// both. Not a gate: numbers depend on the machine and on what else runs.

import { join } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { spawnBackend, Client, backendExe } from '../vscode-extension/test/helpers/client.mjs';
import { tmpProject } from '../vscode-extension/test/helpers/tmp.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.filter((a) => a.startsWith(`--${k}=`)).map((a) => a.slice(k.length + 3)).pop() ?? d);
const exes = args.filter((a) => a.startsWith('--exe=')).map((a) => a.slice(6));
if (!exes.length) exes.push(backendExe);
const FRAMES = Number(opt('frames', 20000)), REPEAT = Number(opt('repeat', 5));
const only = opt('only', '').split(',').filter(Boolean);

// Source + op in one plugin: {"command":"go","n":N} emits N packs on its own thread;
// process() is a counter; {"command":"stat"} = time between the first and last `last`.
const PLUGIN = `
#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
#include <chrono>
#include <thread>
class Bp : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    ~Bp() override { if (th_.joinable()) th_.join(); }
    void process(xi::PackIn&, xi::PackOut&) override { n_.fetch_add(1, std::memory_order_relaxed); }
    std::string exchange(const std::string& c) override {
        auto j = xi::Json::parse(c);
        const std::string cmd = j["command"].as_string();
        if (cmd == "go") {
            if (th_.joinable()) th_.join();
            const int n = j["n"].as_int(1);
            th_ = std::thread([this, n] {
                for (int i = 0; i < n; ++i) { auto p = new_pack(); p.i64("i", i); emit(std::move(p)); }
            });
        }
        return "{}";
    }
private:
    std::atomic<long long> n_{0};
    std::thread th_;
};
XI_PLUGIN_IMPL(Bp)
XI_PLUGIN_PACK_DOOR(Bp)
`;

const SCRIPT = `
#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_workflow.hpp>
#include <atomic>
#include <chrono>
#include <string>
#include <thread>
#include <vector>
static std::atomic<long long> g_n{0}, g_t0{0};
static long long now() { return std::chrono::duration_cast<std::chrono::nanoseconds>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
// The run that completes the batch reports ns/run as its message.
static void finish() {
    const long long n = g_n.fetch_add(1) + 1;
    if (n == 1) g_t0 = now();
    if (n == ${FRAMES}) { const long long dt = now() - g_t0; g_n = 0; xi::result(2, std::to_string(dt / (${FRAMES} - 1))); }
    else xi::result(1, "ok");
}
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }
XI_WORKFLOW(leaf) { (void)wf; }
XI_WORKFLOW(slow) { (void)wf; while (!xi::cancellation_requested()) std::this_thread::sleep_for(std::chrono::milliseconds(1)); }
XI_WORKFLOW(plain) { (void)wf; finish(); }
// A 640x480 image pack per run, dropped at the end (pack) or attached to the result
// (attach): the difference is what xi::result_attach costs. Past ~870 runs the event
// window is at its pack_ref_bytes budget, so every attach also evicts one.
static std::vector<uint8_t> g_px(640 * 480, 7);
static xi::ScriptPack image_pack() { xi::ScriptPackBuilder b; b.add_i64("n", 1); b.add_image("img", 640, 480, 1, g_px.data()); return b.seal(); }
XI_WORKFLOW(pack)   { (void)wf; auto p = image_pack(); finish(); }
XI_WORKFLOW(attach) { (void)wf; auto p = image_pack(); xi::result_attach(p); finish(); }
XI_WORKFLOW(use8)  { for (const char* i : {"o0","o1","o2","o3","o4","o5","o6","o7"}) xi::use(i).process(wf.in); finish(); }
XI_WORKFLOW(call)  { for (int i = 0; i < 4; ++i) xi::workflow("leaf").call(wf.in); finish(); }
XI_WORKFLOW(async) { auto a = xi::workflow("leaf").call_async(wf.in); auto b = xi::workflow("leaf").call_async(wf.in); a.get(); b.get(); finish(); }
// Keeps 100 async calls unfinished for a while, on its own lane ("busy").
XI_WORKFLOW(hog) {
    std::vector<xi::CallFuture> fs;
    for (int i = 0; i < 100; ++i) fs.push_back(xi::workflow("slow").call_async(wf.in));
    std::this_thread::sleep_for(std::chrono::milliseconds(${Math.max(1500, FRAMES / 10)}));
    for (auto& f : fs) f.cancel();
    xi::result(1, "hog");
}
`;
// scenario -> [workflow, workers, hog running]. "busy" = plain x4 while another
// workflow's run has 100 unfinished async calls.
const SCENARIOS = {
    plain: ['plain', 1], 'plain x4': ['plain', 4], use8: ['use8', 1], call: ['call', 1], async: ['async', 1],
    pack: ['pack', 1], attach: ['attach', 1], 'pack x4': ['pack', 4], 'attach x4': ['attach', 4],
    busy: ['plain', 4, true],
};

function writeProject(wf, workers, hog) {
    const dir = tmpProject('xi-bench-');
    const inst = { src: {}, hogsrc: {} };
    for (let i = 0; i < 8; ++i) inst['o' + i] = {};
    for (const n of Object.keys(inst)) {
        mkdirSync(join(dir, 'instances', n), { recursive: true });
        writeFileSync(join(dir, 'instances', n, 'instance.json'), JSON.stringify({ plugin: 'bp', config: {} }));
    }
    const workflows = { [wf]: { subscribe: [{ source: 'src' }], queue_depth: 64, overflow: 'block', max_parallel: workers, result_order: 'arrival' } };
    if (hog) workflows.hog = { subscribe: [{ source: 'hogsrc' }], queue_depth: 4 };
    writeFileSync(join(dir, 'project.json'), JSON.stringify({
        name: 'bench', script: 'inspect.cpp', workflows,
        instances: Object.keys(inst).map((name) => ({ name, plugin: 'bp' })),
        plugins: { bp: { path: 'bp', compile: true } },
    }));
    writeFileSync(join(dir, 'inspect.cpp'), SCRIPT);
    mkdirSync(join(dir, 'plugins', 'bp'), { recursive: true });
    writeFileSync(join(dir, 'plugins', 'bp', 'bp.cpp'), PLUGIN);
    writeFileSync(join(dir, 'plugins', 'bp', 'plugin.json'), JSON.stringify({
        name: 'bp', dll: 'bp.dll', factory: 'xi_plugin_create', reentrant: true, optional: [{ iface: 'xi.pack', min: 1 }],
    }));
    return dir.replace(/\\/g, '/');
}

// One live backend with the scenario loaded; run() = µs per run of one batch.
async function bench(exe, [wf, workers, hog]) {
    const dir = writeProject(wf, workers, hog);
    const { child, port } = await spawnBackend([], { exe, stdout: 'ignore' });
    const c = new Client(`ws://127.0.0.1:${port}`);
    await c.opened();
    await c.nextText();
    let id = 1, result = null;
    const see = (m) => { if (m.type === 'event' && m.name === 'run_result' && m.data.code === 2) result = Number(m.data.msg) / 1000; };
    const cmd = async (name, a = {}) => {
        const my = ++id;
        c.send({ type: 'cmd', id: my, name, args: a });
        for (;;) {
            const m = await c.nextText(170000);
            see(m);
            if (m.type !== 'rsp' || m.id !== my) continue;
            if (!m.ok) throw new Error(`${name}: ${m.error}`);
            return m.data;
        }
    };
    await cmd('open_project', { folder: dir });
    await cmd('compile_and_load', { path: dir + '/inspect.cpp', optimize: true });
    await cmd('start', { fps: 0 });   // for older executables; does nothing now
    return {
        async run() {
            if (hog) await cmd('exchange_instance', { name: 'hogsrc', cmd: { command: 'go', n: 1 } });
            if (hog) await new Promise((r) => setTimeout(r, 100));
            result = null;
            await cmd('exchange_instance', { name: 'src', cmd: { command: 'go', n: FRAMES } });
            while (result === null) see(await c.nextText(170000));
            return result;
        },
        close() { c.close(); child.kill(); },
    };
}

const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
console.log(`${FRAMES} frames, ${REPEAT} repeats; µs per run: median [min..max]`);
for (const [name, sc] of Object.entries(SCENARIOS)) {
    if (only.length && !only.includes(name)) continue;
    const live = [];
    for (const exe of exes) live.push({ exe, b: await bench(exe, sc), us: [] });
    for (const l of live) await l.b.run();   // warm-up
    for (let i = 0; i < REPEAT; ++i) for (const l of live) l.us.push(await l.b.run());
    for (const l of live) {
        l.b.close();
        console.log(`${name.padEnd(10)} ${median(l.us).toFixed(2).padStart(8)} [${Math.min(...l.us).toFixed(2)}..${Math.max(...l.us).toFixed(2)}]  ${l.exe.split(/[\\/]/).pop()}`);
    }
}
process.exit(0);
