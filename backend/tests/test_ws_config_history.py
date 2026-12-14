"""P0b config choke point over the real backend: every def-mutation command bumps
def_gen exactly once and writes exactly one `config` audit record; content-addressed
dedup; rollback through prepare/commit (audited op:rollback); persisted flips on
save; script swap archives the source tree once per hash."""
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
    try:
        yield ws
    finally:
        ws.close(timeout=1)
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
        rec = t.step("sw2", "rename_instance", g6)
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

    # Script: compile_and_load archives the source tree once per hash; set_param bumps.
    script = proj / "inspect.cpp"
    script.write_text("#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\nstatic xi::Param<int> thr{\"thr\", 5, {0, 100}};\n"
                      "XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }\n")
    with backend(machine) as ws:
        t = Tracker(ws, machine)
        c1 = ok(ws, "compile_and_load", path=str(script))
        rec = t.step("$script", "compile_and_load", c1["def_gen"])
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
        assert rec["new"] == {"value": 7} and rec["old"] is None
        rec = t.step("$param:thr", "set_param", ok(ws, "set_param", name="thr", value=8)["def_gen"])
        assert rec["old"] == {"value": 7}
        assert not cmd(ws, "set_param", name="nope", value=1)["ok"]   # unknown param: no record
        t.step("$param:thr", "set_param", changes=0)
        ok(ws, "save_project", path=str(proj / "project.json"))
        assert index(machine)[-1]["instance"] == "$param:thr" and index(machine)[-1]["persisted"] is True

    print("ws_config_history: OK")
