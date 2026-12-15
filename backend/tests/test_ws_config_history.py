"""P0b config choke point over the real backend: every def-mutation command bumps
def_gen exactly once and writes exactly one `config` audit record; content-addressed
dedup; rollback through prepare/commit (audited op:rollback); persisted flips on
save; script swap archives the source tree once per hash. Plus the P0b review
fixes: exchange routing, tier-1 rollback inside the drain barrier, script-instance
rollback + recompile replay, per-project identity, persistence negatives across
projects and crash-recovered scratch, and the second-backend history lock; the stored
def of a generation (get_history_def) and retention at startup."""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import threading
import time
from contextlib import contextmanager

try:
    import websocket
except ImportError:
    sys.exit(77)

EXE = Path(sys.argv[1]).resolve()


@contextmanager
def backend(machine, *flags):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(machine), XINSP2_AUTH="")
    proc = subprocess.Popen([str(EXE), f"--port={port}", *flags], env=env, stderr=subprocess.PIPE,
                            text=True, encoding="utf8", errors="replace")
    threading.Thread(target=lambda: [sys.stderr.write(l) for l in proc.stderr], daemon=True).start()
    ws = None
    for _ in range(200):
        try:
            ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=180)
            break
        except ConnectionRefusedError:
            assert proc.poll() is None
            time.sleep(.05)
    ws.proc = proc
    try:
        yield ws
    finally:
        try:
            ws.close(timeout=1)
        except Exception:
            pass
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=10)


_id = [0]


def cmd(ws, _cmd, **args):
    _id[0] += 1
    ws.send(json.dumps(dict(type="cmd", name=_cmd, id=_id[0], args=args)))
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "rsp" and msg["id"] == _id[0]:
            data = msg.get("data")
            if isinstance(data, str):
                try:
                    msg["data"] = json.loads(data)
                except ValueError:
                    pass
            return msg


def ok(ws, _cmd, **args):
    r = cmd(ws, _cmd, **args)
    assert r["ok"], (_cmd, r)
    return r.get("data")


def configs(ws):
    return [r for r in ok(ws, "audit_tail", n=256)["records"] if r["type"] == "config"]


def index(machine):
    return [json.loads(l) for l in (machine / "history" / "index.jsonl").read_text("utf8").splitlines()]


class Tracker:
    """Asserts each step adds exactly one config record and one index entry."""

    def __init__(self, ws, machine):
        self.ws, self.machine = ws, machine
        self.n_cfg = len(configs(ws))
        self.n_idx = len(index(machine)) if (machine / "history" / "index.jsonl").exists() else 0

    def step(self, target, op, gen=None, changes=1):
        recs = configs(self.ws)
        new = recs[self.n_cfg:]
        assert len(new) == changes, (op, new)
        self.n_cfg = len(recs)
        idx = index(self.machine)
        assert len(idx) == self.n_idx + changes, (op, idx[self.n_idx:])
        self.n_idx = len(idx)
        if not changes:
            return None
        rec = new[-1]
        assert (rec["target"], rec["op"], rec["ok"], rec["principal"]) == (target, op, True, "anonymous"), rec
        assert idx[-1]["def_gen"] == rec["def_gen"] and idx[-1]["instance"] == target and idx[-1]["op"] == op
        if gen is not None:
            assert rec["def_gen"] == gen, (rec, gen)
        return rec


def status(ws, name):
    return ok(ws, "exchange_instance", name=name, cmd=dict(command="get_status"))

T1_PLUGIN = r"""#include <xi/xi_abi.hpp>
#include <xi/xi_json.hpp>
#include <atomic>
// Tier-1 probe (no XI_PLUGIN_STAGED): prepare == set_def. process() is called twice
// per inspection; a value change between the two calls counts as torn.
class T1 : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        auto v = xi::Json::parse(j)["value"];
        if (v.is_number()) value_ = v.as_int();
        return true;
    }
    std::string get_def() const override { return xi::Json::object().set("value", value_.load()).dump(); }
    void process(xi::PackIn&, xi::PackOut& out) override {
        const int v = value_.load();
        if (calls_++ % 2 == 0) first_ = v;
        else if (v != first_) ++torn_;
        out.i64("v", v);
    }
    std::string exchange(const std::string& cmd) override {
        const std::string c = xi::Json::parse(cmd)["command"].as_string();
        if (c == "bump") ++value_;
        if (c == "get_status")
            return xi::Json::object().set("value", value_.load()).set("calls", (long long)calls_.load())
                .set("torn", torn_.load()).dump();
        return "{}";
    }
private:
    std::atomic<int> value_{0}, first_{0}, torn_{0};
    std::atomic<long long> calls_{0};
};
XI_PLUGIN_IMPL(T1)
XI_PLUGIN_PACK_DOOR(T1)
"""

T1_SCRIPT = r"""#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <chrono>
#include <cstdlib>
#include <thread>
// A script-owned instance with the DEFAULT exchange (no prepare/commit handler).
struct Knob : xi::InstanceBase {
    std::string n_, p_ = "knob";
    int v = 0;
    explicit Knob(std::string_view n) : n_(n) {}
    const std::string& name() const override { return n_; }
    const std::string& plugin_name() const override { return p_; }
    std::string get_def() const override { return "{\"value\":" + std::to_string(v) + "}"; }
    bool set_def(const std::string& j) override {
        auto at = j.find("\"value\":");
        if (at == std::string::npos) return false;
        v = std::atoi(j.c_str() + at + 8);
        return true;
    }
};
namespace xi {
template <> std::shared_ptr<Knob> make_plugin_instance<Knob>(std::string_view n) { return std::make_shared<Knob>(n); }
}
static xi::Instance<Knob> knob{"knob"};
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    xi::ScriptPackBuilder a;
    xi::use("t1").process(a.seal());
    std::this_thread::sleep_for(std::chrono::milliseconds(800));
    xi::ScriptPackBuilder b;
    xi::use("t1").process(b.seal());
}
"""


with tempfile.TemporaryDirectory(dir=".") as tmp:
    base = Path(tmp).resolve()
    machine = base / "machine"
    machine.mkdir()
    proj = base / "proj"
    with backend(machine) as ws:
        ok(ws, "create_project", folder=str(proj), name="cfg")
        t = Tracker(ws, machine)

        g = ok(ws, "create_instance", name="sw", plugin="config_swap_probe")["def_gen"]
        t.step("sw", "create_instance", g)
        assert index(machine)[-1]["persisted"] is True   # create writes instance.json

        g1 = ok(ws, "set_instance_def", name="sw", **{"def": {"value": 1}})["def_gen"]
        assert g1 > g
        rec = t.step("sw", "set_instance_def", g1)
        assert rec["new"]["value"] == 1 and rec["old"] is not None
        defs_before = len(list((machine / "history" / "defs").iterdir()))
        g2 = ok(ws, "set_instance_def", name="sw", **{"def": {"value": 1}})["def_gen"]
        assert g2 == g1 + 1
        t.step("sw", "set_instance_def", g2)
        assert len(list((machine / "history" / "defs").iterdir())) == defs_before   # dedup by hash
        assert index(machine)[-1]["hash"] == index(machine)[-2]["hash"]

        # Failed set_def: one ok:false config record, no bump, no index entry.
        bad = cmd(ws, "set_instance_def", name="sw", **{"def": {"value": "nope", "schema": 99}})
        if not bad["ok"]:
            recs = configs(ws)
            assert recs[-1]["ok"] is False and recs[-1]["def_gen"] == g2
            t.n_cfg = len(recs)
        else:   # plugin accepted it: an ordinary change
            g2 = bad["data"]["def_gen"]
            t.step("sw", "set_instance_def", g2)
            g2 = ok(ws, "set_instance_def", name="sw", **{"def": {"value": 1}})["def_gen"]
            t.step("sw", "set_instance_def", g2)

        # Staged plugin: prepare does not touch the live def (no record); commit does.
        p = ok(ws, "prepare_instance", name="sw", **{"def": {"value": 2}})
        assert p["def_gen"] == g2
        t.step("sw", "prepare_instance", changes=0)
        assert status(ws, "sw")["active"] == 1
        cg = ok(ws, "commit_group", instances=["sw"])
        g3 = cg["results"][0]["def_gen"]
        assert g3 > g2
        t.step("sw", "commit_group", g3)
        assert status(ws, "sw")["active"] == 2

        # history read command.
        h = ok(ws, "history", instance="sw", limit=2)
        assert h["def_gen"] == g3 and [e["def_gen"] for e in h["entries"]] == [g2, g3]
        assert all(e["layer"] == "project" and e["boot_id"] for e in h["entries"])

        # The stored def of a generation, also while another one is live.
        d = ok(ws, "get_history_def", instance="sw", gen=g1)
        assert (d["instance"], d["gen"], d["plugin"], d["def"]["value"]) == ("sw", g1, "config_swap_probe", 1), d
        r = cmd(ws, "get_history_def", instance="sw", gen=999999)
        assert not r["ok"] and "no generation 999999" in r["error"], r
        assert not cmd(ws, "get_history_def", instance="sw")["ok"]
        store = machine / "history" / "defs" / f"{index(machine)[-1]['hash']}.json"
        good = store.read_bytes()
        store.write_text('{"value":3}')
        r = cmd(ws, "get_history_def", instance="sw", gen=g3)
        assert not r["ok"] and "hash mismatch" in r["error"], r
        store.write_bytes(good)
        t.step("sw", "get_history_def", changes=0)

        # Rollback to g1 (value 1) through prepare -> commit, audited as op:rollback.
        rb = ok(ws, "rollback", instance="sw", to_gen=g1)
        assert rb["status"] == "committed" and rb["from_gen"] == g3 and rb["to_gen"] == g1
        g4 = rb["def_gen"]
        assert g4 > g3
        rec = t.step("sw", "rollback", g4)
        assert rec["new"]["value"] == 1 and rec["old"]["value"] == 2
        assert status(ws, "sw")["active"] == 1
        assert index(machine)[-1]["hash"] == [e for e in index(machine) if e["def_gen"] == g1][0]["hash"]
        # Rolling back to the current def still writes exactly one record.
        g5 = ok(ws, "rollback", instance="sw", to_gen=g1)["def_gen"]
        t.step("sw", "rollback", g5)
        assert not cmd(ws, "rollback", instance="sw", to_gen=999999)["ok"]
        assert not cmd(ws, "rollback", instance="$script", to_gen=1)["ok"]
        t.n_cfg = len(configs(ws))

        # Persisted flips on save (a new, append-only index line).
        assert index(machine)[-1]["persisted"] is False
        ok(ws, "save_instance_config", name="sw")
        last = index(machine)[-1]
        assert last["persisted"] is True and last["def_gen"] == g5
        t.n_idx += 1

        g6 = ok(ws, "rename_instance", name="sw", new_name="sw2")["def_gen"]
        rec = t.step("sw2", "rename_instance", g6, changes=2)   # the old name ends, the new one starts
        gone = configs(ws)[-2], index(machine)[-2]
        assert gone[0]["target"] == "sw" and gone[0]["new"] is None and gone[1]["hash"] is None, gone
        assert rec["from"] == "sw" and index(machine)[-1]["from"] == "sw"
        g7 = ok(ws, "remove_instance", name="sw2")["def_gen"]
        t.step("sw2", "remove_instance", g7)
        assert index(machine)[-1]["hash"] is None

    # Working copy: persisted only on commit_working_copy; open_project records a baseline.
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        t = Tracker(ws, machine)
        g = ok(ws, "create_instance", name="wc", plugin="config_swap_probe")["def_gen"]
        t.step("wc", "create_instance", g)
        assert index(machine)[-1]["persisted"] is False
        assert g > g7   # the counter resumed across the restart
        ok(ws, "set_instance_def", name="wc", **{"def": {"value": 5}})
        t.step("wc", "set_instance_def")
        ok(ws, "save_instance_config", name="wc")   # into the working copy only
        assert index(machine)[-1]["persisted"] is False
        ok(ws, "commit_working_copy")
        assert index(machine)[-1]["persisted"] is True and index(machine)[-1]["instance"] == "wc"

    # Project (re)load paths: one record per instance, persisted (it is what disk holds).
    with backend(machine) as ws:
        t = Tracker(ws, machine)
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        rec = t.step("wc", "open_project")
        assert rec["new"]["value"] == 5 and index(machine)[-1]["persisted"] is True
        ok(ws, "set_instance_def", name="wc", **{"def": {"value": 6}})
        t.step("wc", "set_instance_def")
        ok(ws, "discard_working_copy")
        assert t.step("wc", "discard_working_copy")["new"]["value"] == 5
        recipe = base / "recipe.json"
        recipe.write_text(json.dumps(dict(instances=[dict(name="wc", plugin="config_swap_probe", **{"def": {"value": 9}})])))
        ok(ws, "load_project", path=str(recipe))
        assert t.step("wc", "load_project")["new"]["value"] == 9
        # One target twice (#19): each transition gets its own generation and old/new.
        recipe.write_text(json.dumps(dict(instances=[
            dict(name="wc", plugin="config_swap_probe", **{"def": {"value": 10}}),
            dict(name="wc", plugin="config_swap_probe", **{"def": {"value": 11}})])))
        ok(ws, "load_project", path=str(recipe))
        recs = configs(ws)[-2:]
        assert [(r["old"]["value"], r["new"]["value"]) for r in recs] == [(9, 10), (10, 11)], recs
        assert recs[0]["def_gen"] < recs[1]["def_gen"]
        t.n_cfg += 2
        t.n_idx += 2

    # Script: compile_and_load archives the source tree once per hash; set_param bumps.
    script = proj / "inspect.cpp"
    script.write_text("#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\nstatic xi::Param<int> thr{\"thr\", 5, {0, 100}};\n"
                      "XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }\n")
    with backend(machine) as ws:
        t = Tracker(ws, machine)
        c1 = ok(ws, "compile_and_load", path=str(script))
        rec = t.step("$script", "compile_and_load", c1["def_gen"], changes=2)   # and the value `thr` has
        assert c1["wf_gen"] >= 1 and c1["script_generation"] >= 1
        src_hash = rec["new"]["source_hash"]
        assert len(src_hash) == 64 and len(rec["new"]["dll_hash"]) == 64
        archive = machine / "history" / "scripts" / src_hash
        assert (archive / "inspect.cpp").read_text() == script.read_text()
        stamp = (archive / "inspect.cpp").stat().st_mtime_ns
        c2 = ok(ws, "compile_and_load", path=str(script))
        rec2 = t.step("$script", "compile_and_load", c2["def_gen"])
        assert rec2["new"]["source_hash"] == src_hash and c2["wf_gen"] == c1["wf_gen"] + 1
        assert (archive / "inspect.cpp").stat().st_mtime_ns == stamp   # archived once
        scripts = [json.loads(l) for l in (machine / "history" / "scripts.jsonl").read_text("utf8").splitlines()]
        assert [s["archived"] for s in scripts[-2:]] == [True, False]
        wf = [json.loads(l) for l in (machine / "history" / "workflows.jsonl").read_text("utf8").splitlines()]
        assert wf[-1] == dict(wf[-1], workflow="main", wf_gen=c2["wf_gen"], used=[],
                              script_generation=c2["script_generation"])

        gp = ok(ws, "set_param", name="thr", value=7)["def_gen"]
        rec = t.step("$param:thr", "set_param", gp)
        assert rec["new"] == {"value": 7} and rec["old"] == {"value": 5}   # the real source default
        # A param is read without a use-trace, so it ends the generation of every workflow;
        # get_config_gen gives the whole config a run of either generation had.
        now = {w["name"]: w["wf_gen"] for w in ok(ws, "list_workflows")["workflows"]}["main"]
        assert now == c2["wf_gen"] + 1
        old, new = (ok(ws, "get_config_gen", workflow="main", gen=g) for g in (c2["wf_gen"], now))
        assert (old["current"], new["current"]) == (False, True)
        # Never set, but declared: the value the script really started with.
        assert [(x["name"], x["def"]) for x in old["targets"]] == [("$param:thr", {"value": 5})], old
        assert [(x["name"], x["plugin"], x["def_gen"], x["def"]) for x in new["targets"]] == \
               [("$param:thr", "", gp, {"value": 7})], new
        assert new["script"]["source_hash"] == src_hash and new["script"]["main"] == "inspect.cpp"
        assert Path(new["script"]["archive"]) == archive and new["script"]["script_generation"] == c2["script_generation"]
        for bad in (dict(workflow="main"), dict(gen=1), dict(workflow="main", gen=0)):
            assert "expected {workflow" in cmd(ws, "get_config_gen", **bad)["error"]
        assert "no generation" in cmd(ws, "get_config_gen", workflow="main", gen=now + 1)["error"]
        assert "no generation" in cmd(ws, "get_config_gen", workflow="nope", gen=now)["error"]
        t.step("$param:thr", "get_config_gen", changes=0)

        rec = t.step("$param:thr", "set_param", ok(ws, "set_param", name="thr", value=8)["def_gen"])
        assert rec["old"] == {"value": 7}
        assert not cmd(ws, "set_param", name="nope", value=1)["ok"]   # unknown param: no record
        t.step("$param:thr", "set_param", changes=0)
        # Out of range: the param clamps; history records the EFFECTIVE value (#18).
        rec = t.step("$param:thr", "set_param", ok(ws, "set_param", name="thr", value=200)["def_gen"])
        assert rec["old"] == {"value": 8} and rec["new"] == {"value": 100}, rec
        ok(ws, "save_project", path=str(proj / "project.json"))
        assert index(machine)[-1]["instance"] == "$param:thr" and index(machine)[-1]["persisted"] is True

        # Review P4b #10: a reload whose range clamps the replayed value, and one that does
        # not declare the param any more: the generation has what the new DLL really has.
        source = script.read_text()
        def reloaded(text):
            script.write_text(text)
            ok(ws, "compile_and_load", path=str(script))
            w = {w["name"]: w["wf_gen"] for w in ok(ws, "list_workflows")["workflows"]}["main"]
            return {x["name"]: x["def"] for x in ok(ws, "get_config_gen", workflow="main", gen=w)["targets"]}
        assert "0, 100" in source
        assert reloaded(source.replace("0, 100", "0, 50")) == {"$param:thr": {"value": 50}}
        assert reloaded("\n".join(l for l in source.splitlines() if "thr" not in l)) == {}
        assert reloaded(source) == {"$param:thr": {"value": 100}}
        # A change says which generations it ended, and from which journal seq on.
        rec = [r for r in configs(ws) if r["target"] == "$script"][-1]
        assert set(rec["wf_gens"]) == {"main"} and rec["began_seq"] > 0, rec

    # ---- review fixes (P0b-fix): a tier-1 (non-staged) source plugin + a script
    # instance with the default exchange, in a second project.
    proj2 = base / "proj2"
    (proj2 / "plugins" / "t1probe" / "src").mkdir(parents=True)
    for n in ("t1", "gone"):
        (proj2 / "instances" / n).mkdir(parents=True)
        (proj2 / "instances" / n / "instance.json").write_text(json.dumps(dict(plugin="t1probe", config={})))
    (proj2 / "plugins" / "t1probe" / "plugin.json").write_text(json.dumps(dict(
        name="t1probe", description="tier-1 config probe", dll="t1probe.dll", factory="xi_plugin_create",
        has_ui=False, readonly_commands=["get_status"])))
    (proj2 / "plugins" / "t1probe" / "src" / "plugin.cpp").write_text(T1_PLUGIN)
    (proj2 / "project.json").write_text(json.dumps(dict(
        name="cfg2", script="inspect.cpp", params=[], instances=[],
        plugins=dict(t1probe=dict(path="t1probe", compile=True)))))
    (proj2 / "inspect.cpp").write_text(T1_SCRIPT)
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj2))
        t = Tracker(ws, machine)
        c = ok(ws, "compile_and_load", path=str(proj2 / "inspect.cpp"))
        t.step("$script", "compile_and_load", c["def_gen"], changes=2)   # and knob's own def

        # Exchange routing (#15): only a non-readonly command that changed the def records.
        g = ok(ws, "set_instance_def", name="t1", **{"def": {"value": 1}})["def_gen"]
        t.step("t1", "set_instance_def", g)
        ok(ws, "exchange_instance", name="t1", cmd=dict(command="noop"))
        t.step("t1", "exchange_instance", changes=0)
        status(ws, "t1")   # readonly: not snapshotted, not recorded
        t.step("t1", "exchange_instance", changes=0)
        ok(ws, "exchange_instance", name="t1", cmd=dict(command="bump"))
        rec = t.step("t1", "exchange_instance")
        assert rec["old"] == {"value": 1} and rec["new"] == {"value": 2} and rec["plugin"] == "t1probe", rec
        assert index(machine)[-1]["plugin"] == "t1probe"

        # Tier-1 rollback with an inspection in flight (#1): the script calls t1 twice
        # 800 ms apart; the rollback must land in the drain barrier, never between.
        g1 = ok(ws, "set_instance_def", name="t1", **{"def": {"value": 1}})["def_gen"]
        t.step("t1", "set_instance_def", g1)
        g2 = ok(ws, "set_instance_def", name="t1", **{"def": {"value": 2}})["def_gen"]
        t.step("t1", "set_instance_def", g2)
        calls = status(ws, "t1")["calls"]
        ok(ws, "run")
        time.sleep(0.3)
        rb = ok(ws, "rollback", instance="t1", to_gen=g1)
        rec = t.step("t1", "rollback", rb["def_gen"])
        assert rb["from_gen"] == g2 and rec["new"] == {"value": 1} and rec["old"] == {"value": 2}
        st = status(ws, "t1")
        assert st["calls"] == calls + 2 and st["torn"] == 0 and st["value"] == 1, st

        # Script instance with the default exchange (#2, #12, #15).
        r = cmd(ws, "exchange_instance", name="knob", cmd=dict(command="prepare", **{"def": {"value": 9}}))
        assert not r["ok"] and "reserved" in r["error"], r
        ok(ws, "exchange_instance", name="knob", cmd=dict(command="noop"))
        t.step("knob", "exchange_instance", changes=0)
        ga = ok(ws, "set_instance_def", name="knob", **{"def": {"value": 3}})["def_gen"]
        t.step("knob", "set_instance_def", ga)
        gb = ok(ws, "set_instance_def", name="knob", **{"def": {"value": 4}})["def_gen"]
        t.step("knob", "set_instance_def", gb)
        rb = ok(ws, "rollback", instance="knob", to_gen=ga)
        t.step("knob", "rollback", rb["def_gen"])
        assert ok(ws, "get_instance_def", name="knob")["value"] == 3
        # prepare/commit through a script instance that ignores them: the commit is
        # verified against the staged def and fails honestly (no generation).
        ok(ws, "prepare_instance", name="knob", **{"def": {"value": 9}})
        t.step("knob", "prepare_instance", changes=0)
        cg = cmd(ws, "commit_group", instances=["knob"])
        assert not cg["ok"] and "did not apply" in json.dumps(cg), cg
        recs = configs(ws)
        assert recs[-1]["ok"] is False and recs[-1]["target"] == "knob"
        t.n_cfg = len(recs)
        assert ok(ws, "get_instance_def", name="knob")["value"] == 3
        # Recompile replays the rolled-back def, not the pre-rollback cache (#12).
        c = ok(ws, "compile_and_load", path=str(proj2 / "inspect.cpp"))
        t.step("$script", "compile_and_load", c["def_gen"])
        assert ok(ws, "get_instance_def", name="knob")["value"] == 3

        # Rollback refuses a snapshot recorded for another plugin (#9).
        gp = ok(ws, "create_instance", name="pm", plugin="t1probe")["def_gen"]
        t.step("pm", "create_instance", gp)
        t.step("pm", "remove_instance", ok(ws, "remove_instance", name="pm")["def_gen"])
        t.step("pm", "create_instance", ok(ws, "create_instance", name="pm", plugin="config_swap_probe")["def_gen"])
        r = cmd(ws, "rollback", instance="pm", to_gen=gp)
        assert not r["ok"] and "plugin" in r["error"], r
        # ... and a generation of another project (#9): "wc" lived in proj.
        wc_gen = [e for e in index(machine) if e["instance"] == "wc" and e["project"].endswith("/proj")][-1]["def_gen"]
        t.step("wc", "create_instance", ok(ws, "create_instance", name="wc", plugin="config_swap_probe")["def_gen"])
        r = cmd(ws, "rollback", instance="wc", to_gen=wc_gen)
        assert not r["ok"] and "this project" in r["error"], r
        h = ok(ws, "history", instance="wc", project=str(proj), limit=1)
        assert len(h["entries"]) == 1 and h["entries"][0]["def_gen"] == wc_gen and h["project"].endswith("/proj")
        assert ok(ws, "history", instance="wc")["project"].endswith("/proj2")
        # An unsaved change in this project (persistence negative below).
        t.step("t1", "set_instance_def", ok(ws, "set_instance_def", name="t1", **{"def": {"value": 5}})["def_gen"])

    def head(project, target):
        rows = [e for e in index(machine) if e["instance"] == target and e["project"].endswith(project)]
        top = max(e["def_gen"] for e in rows)
        return [e for e in rows if e["def_gen"] == top][-1]

    # Persistence negatives (#7, #17): a working-copy commit of proj flips exactly what
    # it wrote (saved instances + the mirrored removal), not proj's unsaved param, not
    # proj2's unsaved instance.
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        ok(ws, "set_param", name="thr", value=9)
        ok(ws, "create_instance", name="wc2", plugin="config_swap_probe")
        ok(ws, "remove_instance", name="wc")
        assert head("/proj", "wc")["persisted"] is False and head("/proj", "wc")["hash"] is None
        ok(ws, "commit_working_copy")
        assert head("/proj", "wc2")["persisted"] is True
        assert head("/proj", "wc")["persisted"] is True          # removal committed
        assert head("/proj", "$param:thr")["persisted"] is False  # not written by the commit
        assert head("/proj", "$script")["persisted"] is False
        assert head("/proj2", "t1")["persisted"] is False         # another project

    # Crash-recovered scratch (#8): an edit saved into scratch, then a crash, is not
    # persisted on reopen; it becomes persisted at commit.
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        ok(ws, "set_instance_def", name="wc2", **{"def": {"value": 77}})
        ok(ws, "save_instance_config", name="wc2")
        assert head("/proj", "wc2")["persisted"] is False
        ws.proc.kill()
        ws.proc.wait(timeout=10)
    with backend(machine) as ws:
        t = Tracker(ws, machine)
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        rec = t.step("wc2", "open_project")
        assert rec["new"]["value"] == 77 and head("/proj", "wc2")["persisted"] is False
        ok(ws, "commit_working_copy")
        assert head("/proj", "wc2")["persisted"] is True

        # Second backend on the same machine dir (#14): history disabled, loudly, no corruption.
        n_idx = len(index(machine))
        with backend(machine) as ws2:
            assert not cmd(ws2, "history", instance="wc2")["ok"]
            ok(ws2, "create_project", folder=str(base / "proj3"), name="p3")
            assert ok(ws2, "create_instance", name="x", plugin="config_swap_probe")["def_gen"] == 0
        assert len(index(machine)) == n_idx
        assert ok(ws, "history", instance="wc2")["entries"]

    # Retention: at startup, off the command thread, with the bounds of events.json.
    rows = [e for e in index(machine) if e["instance"] == "wc2" and e["project"].endswith("/proj")]
    first, newest = rows[0]["def_gen"], rows[-1]["def_gen"]
    for e in (entries := index(machine)):
        e["ts"] -= 20 * 86400000
    (machine / "history" / "index.jsonl").write_bytes(
        "".join(json.dumps(e, separators=(",", ":")) + "\n" for e in entries).encode())
    with backend(machine) as ws:
        time.sleep(0.5)
        assert len(index(machine)) == len(entries)            # the default keeps a year
    (machine / "events.json").write_text(json.dumps(dict(history=dict(max_age_days=10))))
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        for _ in range(100):
            r = cmd(ws, "get_history_def", instance="wc2", gen=first)
            if not r["ok"]:
                break
            time.sleep(.05)
        assert "no longer in the history" in r["error"], r
        r = cmd(ws, "rollback", instance="wc2", to_gen=first)
        assert not r["ok"] and "no longer in the history" in r["error"], r
        assert ok(ws, "get_history_def", instance="wc2", gen=newest)["def"]["value"] == 77
        h = ok(ws, "history", instance="wc2")["entries"]
        assert h and all(e["def_gen"] >= newest for e in h), h
    print("ws_config_history: OK")
