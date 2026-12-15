"""P4a machine base override over the real backend (production-ready-core.md §3.1):
set_instance_def {layer:"machine"} writes <machine-dir>/overrides/<name>.json and the
plugin sees the merged (effective) def; get_instance_def {layers:true}; saving the
project (save_instance_config, commit_working_copy) writes the PROJECT layer only;
a program update that changes an overridden key warns (machine wins); orphaned and
plugin-mismatched overrides are reported and not applied; a renamed instance keeps its
override; clear_override (keys / all); history + audit records carry the layer; a rollback writes
both layers, so it survives save + reopen, and a failed one leaves both as they were."""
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
def backend(machine):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(machine), XINSP2_AUTH="")
    proc = subprocess.Popen([str(EXE), f"--port={port}"], env=env, stderr=subprocess.PIPE,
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


def warnings(ws):
    return ok(ws, "open_project_warnings")["warnings"]


def eff(ws, name):
    """A key that was taken out is sent as null, and this plugin, which has no defaults, keeps that."""
    return {k: v for k, v in ok(ws, "get_instance_def", name=name).items() if v is not None}


def disk(proj, name):
    return json.loads((proj / "instances" / name / "instance.json").read_text("utf8"))["config"]


# Stores its def verbatim, so the test sees exactly what the core handed it.
PLUGIN = r"""#include <xi/xi_abi.hpp>
#include <mutex>
class DefStore : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        std::lock_guard lk(mu_);
        if (reject_) return false;
        def_ = j;
        return true;
    }
    std::string exchange(const std::string& cmd) override {
        std::lock_guard lk(mu_);
        reject_ = cmd.find("reject_on") != std::string::npos;
        return "{}";
    }
    std::string get_def() const override { std::lock_guard lk(mu_); return def_; }
    void process(xi::PackIn&, xi::PackOut&) override {}
private:
    mutable std::mutex mu_;
    std::string def_ = "{}";
    bool reject_ = false;
};
XI_PLUGIN_IMPL(DefStore)
XI_PLUGIN_PACK_DOOR(DefStore)
"""

PROJECT_DEF = {"thr": 5, "cam": {"exp": 10, "gain": 2}, "roi": [0, 0, 10, 10]}

with tempfile.TemporaryDirectory(dir=".") as tmp:
    base = Path(tmp).resolve()
    machine = base / "machine"
    machine.mkdir()
    proj = base / "proj"
    (proj / "plugins" / "defstore" / "src").mkdir(parents=True)
    (proj / "plugins" / "defstore" / "plugin.json").write_text(json.dumps(dict(
        name="defstore", description="verbatim def store", dll="defstore.dll", factory="xi_plugin_create",
        has_ui=False)))
    (proj / "plugins" / "defstore" / "src" / "plugin.cpp").write_text(PLUGIN)
    # machine_only keys are literal names: the dot in this one is no path.
    DOT = "dev.auto"
    (proj / "plugins" / "dotted" / "src").mkdir(parents=True)
    (proj / "plugins" / "dotted" / "plugin.json").write_text(json.dumps(dict(
        name="dotted", dll="dotted.dll", factory="xi_plugin_create", has_ui=False, machine_only=[DOT])))
    (proj / "plugins" / "dotted" / "src" / "plugin.cpp").write_text(PLUGIN)
    (proj / "instances" / "dot").mkdir(parents=True)
    (proj / "instances" / "dot" / "instance.json").write_text(json.dumps(dict(
        plugin="dotted", config={DOT: True, "dev": {"auto": 1}})))
    for n, cfg in (("cam", PROJECT_DEF), ("other", {"v": 1})):
        (proj / "instances" / n).mkdir(parents=True)
        (proj / "instances" / n / "instance.json").write_text(json.dumps(dict(plugin="defstore", config=cfg)))
    (proj / "project.json").write_text(json.dumps(dict(
        name="ovr", params=[], instances=[], plugins={p: dict(path=p, compile=True) for p in ("defstore", "dotted")})))
    ovdir = machine / "overrides"

    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        assert eff(ws, "cam") == PROJECT_DEF
        assert not [w for w in warnings(ws) if "override" in w["reason"] and w["instance"] != "dot"]
        assert eff(ws, "dot") == {"dev": {"auto": 1}}
        assert any(w["instance"] == "dot" and DOT in w["reason"] for w in warnings(ws)), warnings(ws)
        assert DOT in cmd(ws, "set_instance_def", name="dot", **{"def": {DOT: True}})["error"]
        ok(ws, "set_instance_def", name="dot", layer="machine", **{"def": {DOT: True, "k": 2}})
        assert eff(ws, "dot") == {"dev": {"auto": 1}, "k": 2, DOT: True}
        ok(ws, "save_instance_config", name="dot")
        assert disk(proj, "dot") == {"dev": {"auto": 1}}, disk(proj, "dot")
        f = json.loads((ovdir / "dot.json").read_text("utf8"))
        assert f["patch"] == {"k": 2} and list(f["by_project"].values()) == [{DOT: True}], f
        r = ok(ws, "clear_override", instance="dot", keys=[DOT])
        assert r["patch"] == {"k": 2} and DOT not in eff(ws, "dot")
        ok(ws, "clear_override", instance="dot")
        assert not (ovdir / "dot.json").exists()

        # ---- machine layer: patch = diff vs project; plugin gets the merge ----
        r = ok(ws, "set_instance_def", name="cam", layer="machine", **{"def": {"thr": 7, "cam": {"gain": 3}}})
        assert r["def_gen"] > 0
        want = {"thr": 7, "cam": {"exp": 10, "gain": 3}, "roi": [0, 0, 10, 10]}
        assert eff(ws, "cam") == want
        f = json.loads((ovdir / "cam.json").read_text("utf8"))
        assert f["plugin"] == "defstore" and f["patch"] == {"thr": 7, "cam": {"gain": 3}}, f
        assert f["base"] == PROJECT_DEF, f
        lay = ok(ws, "get_instance_def", name="cam", layers=True)
        assert lay == {"project": PROJECT_DEF, "machine": {"thr": 7, "cam": {"gain": 3}}, "effective": want}, lay
        rec = configs(ws)[-1]
        assert (rec["target"], rec["op"], rec["layer"], rec["ok"]) == ("cam", "set_instance_def", "machine", True), rec
        assert rec["new"] == want
        h = index(machine)[-1]
        assert (h["instance"], h["layer"], h["def_gen"]) == ("cam", "machine", r["def_gen"]), h

        # ---- saving writes the PROJECT layer only ----
        ok(ws, "save_instance_config", name="cam")
        assert disk(proj, "cam") == PROJECT_DEF, disk(proj, "cam")

        # ---- project layer under an override: machine value still wins ----
        ok(ws, "set_instance_def", name="cam", **{"def": {"thr": 9, "cam": {"exp": 12, "gain": 2}, "roi": [1, 1, 9, 9]}})
        assert eff(ws, "cam") == {"thr": 7, "cam": {"exp": 12, "gain": 3}, "roi": [1, 1, 9, 9]}
        assert configs(ws)[-1]["layer"] == "project" and index(machine)[-1]["layer"] == "project"
        ok(ws, "save_instance_config", name="cam")
        assert disk(proj, "cam") == {"thr": 9, "cam": {"exp": 12, "gain": 2}, "roi": [1, 1, 9, 9]}
        assert json.loads((ovdir / "cam.json").read_text("utf8"))["base"]["thr"] == 9   # base follows

        # plugin mismatch on write is refused
        (ovdir / "other.json").write_text(json.dumps(dict(plugin="nope", patch={"v": 99}, base={})))
        r = cmd(ws, "set_instance_def", name="other", layer="machine", **{"def": {"v": 2}})
        assert not r["ok"] and "clear_override" in r["error"], r
        assert not cmd(ws, "set_instance_def", name="cam", layer="bogus", **{"def": {}})["ok"]

    # ---- program update: a new instance.json changes an overridden key ----
    cfg = disk(proj, "cam")
    cfg["thr"] = 11            # overridden -> collision
    cfg["cam"]["exp"] = 13     # not overridden -> no collision
    (proj / "instances" / "cam" / "instance.json").write_text(json.dumps(dict(plugin="defstore", config=cfg)))
    (ovdir / "ghost.json").write_text(json.dumps(dict(plugin="defstore", patch={"x": 1}, base={})))
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        w = warnings(ws)
        col = [x for x in w if x["instance"] == "cam" and "collision" in x["reason"]]
        assert len(col) == 1 and "'thr'" in col[0]["reason"], w
        assert eff(ws, "cam") == {"thr": 7, "cam": {"exp": 13, "gain": 3}, "roi": [1, 1, 9, 9]}   # machine wins
        assert any(x["instance"] == "ghost" and "orphaned" in x["reason"] for x in w), w
        assert (ovdir / "ghost.json").exists()                                     # kept
        assert any(x["instance"] == "other" and "not applied" in x["reason"] for x in w), w
        assert eff(ws, "other") == {"v": 1}                                        # mismatch not applied
        lay = ok(ws, "get_instance_def", name="other", layers=True)
        assert lay["machine"] is None and lay["machine_mismatch"] == {"plugin": "nope"}, lay

        # ---- rename: the override stays where it is, the instance knows its file ----
        before = (ovdir / "cam.json").read_bytes()
        ok(ws, "rename_instance", name="cam", new_name="ghost")   # there is an override of that name: not its own
        assert eff(ws, "ghost")["thr"] == 7 and "x" not in eff(ws, "ghost")
        assert ok(ws, "get_instance_def", name="ghost", layers=True)["machine_file"] == "cam.json"
        r = cmd(ws, "clear_override", instance="cam")
        assert not r["ok"] and "'ghost'" in r["error"], r
        ok(ws, "create_instance", name="cam", plugin="defstore")  # a new one is another instance
        lay = ok(ws, "get_instance_def", name="cam", layers=True)
        assert lay["machine"] is None and lay["machine_file"].startswith("cam~"), lay
        ok(ws, "remove_instance", name="cam", delete_folder=True)
        ok(ws, "rename_instance", name="ghost", new_name="cam2")
        assert (ovdir / "cam.json").read_bytes() == before
        assert eff(ws, "cam2")["thr"] == 7
        assert disk(proj, "cam2")["thr"] == 11
        assert json.loads((proj / "instances" / "cam2" / "instance.json").read_text("utf8"))["override_key"] == "cam"
        ok(ws, "open_project", folder=str(proj))
        assert eff(ws, "cam2")["thr"] == 7
        assert [x["instance"] for x in warnings(ws) if "orphaned" in x["reason"]] == ["ghost"], warnings(ws)

        # ---- clear_override: keys, then all ----
        n_cfg = len(configs(ws))
        r = ok(ws, "clear_override", instance="cam2", keys=["thr"])
        assert r["applied"] is True and r["patch"] == {"cam": {"gain": 3}}, r
        assert eff(ws, "cam2") == {"thr": 11, "cam": {"exp": 13, "gain": 3}, "roi": [1, 1, 9, 9]}
        rec = configs(ws)[-1]
        assert len(configs(ws)) == n_cfg + 1
        assert (rec["op"], rec["layer"], rec["def_gen"]) == ("clear_override", "machine", r["def_gen"]), rec
        assert index(machine)[-1]["layer"] == "machine"
        ok(ws, "clear_override", instance="cam2")
        assert not (ovdir / "cam.json").exists()
        assert eff(ws, "cam2") == cfg
        assert not cmd(ws, "clear_override", instance="cam2")["ok"]     # nothing left
        # orphan: file-only clear
        r = ok(ws, "clear_override", instance="ghost")
        assert r["applied"] is False and not (ovdir / "ghost.json").exists()
        ok(ws, "clear_override", instance="other")

    # ---- working copy: commit writes the project layer only ----
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        ok(ws, "set_instance_def", name="other", layer="machine", **{"def": {"v": 42, "m": True}})
        assert eff(ws, "other") == {"v": 42, "m": True}
        ok(ws, "commit_working_copy")
        assert disk(proj, "other") == {"v": 1}, disk(proj, "other")
        # create_instance adopts a waiting override of the same plugin
        (ovdir / "fresh.json").write_text(json.dumps(dict(plugin="defstore", patch={"k": 1}, base={})))
        ok(ws, "create_instance", name="fresh", plugin="defstore")
        assert eff(ws, "fresh").get("k") == 1
        ok(ws, "clear_override", instance="fresh")
        ok(ws, "clear_override", instance="other")

    # ---- rollback writes both layers ----
    def layers(ws, name):
        return ok(ws, "get_instance_def", name=name, layers=True)

    def patch(name):
        return json.loads((ovdir / f"{name}.json").read_text("utf8"))["patch"]

    A = {"thr": 1, "cam": {"exp": 1, "gain": 1}, "gone": 1}
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        ok(ws, "create_instance", name="rb", plugin="defstore")
        ok(ws, "set_instance_def", name="rb", **{"def": A})
        ga = ok(ws, "set_instance_def", name="rb", layer="machine", **{"def": {"thr": 10, "cam": {"gain": 10}}})["def_gen"]
        old = eff(ws, "rb")
        assert old == {"thr": 10, "cam": {"exp": 1, "gain": 10}, "gone": 1}
        B = {"thr": 2, "cam": {"exp": 2, "gain": 2}, "new": True}
        ok(ws, "set_instance_def", name="rb", **{"def": B})
        ok(ws, "set_instance_def", name="rb", layer="machine", **{"def": {"thr": 20, "cam": {"gain": 20}}})
        ok(ws, "save_instance_config", name="rb")

        # A rollback that fails leaves the file, the project layer and the live def alone.
        before = (layers(ws, "rb"), (ovdir / "rb.json").read_bytes())
        n_cfg, n_idx = len(configs(ws)), len(index(machine))

        def failed_rollback(text):
            global n_cfg
            r = cmd(ws, "rollback", instance="rb", to_gen=ga)
            assert not r["ok"] and text in r["error"], r
            assert (layers(ws, "rb"), (ovdir / "rb.json").read_bytes()) == before
            recs = configs(ws)
            assert len(recs) == n_cfg + 1 and recs[-1]["ok"] is False and recs[-1]["op"] == "rollback"
            n_cfg = len(recs)
            assert len(index(machine)) == n_idx

        ok(ws, "exchange_instance", name="rb", cmd=dict(command="reject_on"))
        failed_rollback("prepare returned false")           # the machine file was written: put back
        ok(ws, "exchange_instance", name="rb", cmd=dict(command="reject_off"))
        (ovdir / "rb.json.tmp").mkdir()                     # the machine file cannot be written
        failed_rollback("write failed")
        (ovdir / "rb.json.tmp").rmdir()

        r = ok(ws, "rollback", instance="rb", to_gen=ga)
        assert r["layer"] == "both" and eff(ws, "rb") == old
        lay = layers(ws, "rb")
        assert lay["machine"] == {"thr": 10, "cam": {"gain": 10}} == patch("rb")
        assert lay["project"] == {"thr": 2, "cam": {"exp": 1, "gain": 2}, "gone": 1, "new": None}, lay   # "new": taken out again
        recs = configs(ws)
        assert len(recs) == n_cfg + 1 and len(index(machine)) == n_idx + 1      # one rollback
        assert (recs[-1]["op"], recs[-1]["layer"], recs[-1]["def_gen"]) == ("rollback", "both", r["def_gen"])
        assert index(machine)[-1]["layer"] == "both"
        ok(ws, "save_instance_config", name="rb")
        assert disk(proj, "rb") == lay["project"]
        # Without an override a rollback is a project change, as before.
        ok(ws, "set_instance_def", name="other", **{"def": {"v": 5}})
        g = index(machine)[-1]["def_gen"]
        ok(ws, "set_instance_def", name="other", **{"def": {"v": 6}})
        assert ok(ws, "rollback", instance="other", to_gen=g)["layer"] == "project"
        assert not (ovdir / "other.json").exists() and eff(ws, "other") == {"v": 5}
        # The history goes with the instance: also the generations from before a rename.
        ok(ws, "set_instance_def", name="other", **{"def": {"v": 7}})
        ok(ws, "rename_instance", name="other", new_name="other2")
        h = ok(ws, "history", instance="other2")["entries"]
        assert {"other", "other2"} == {e["instance"] for e in h} and g in [e["def_gen"] for e in h], h
        assert h[-1]["key"] == "other" and [e["def_gen"] for e in h] == sorted(e["def_gen"] for e in h)
        ok(ws, "rollback", instance="other2", to_gen=g)
        assert eff(ws, "other2") == {"v": 5} and ok(ws, "get_history_def", instance="other2", gen=g)["def"] == {"v": 5}
        ok(ws, "create_instance", name="other", plugin="defstore")     # another instance: not its history
        assert g not in [e["def_gen"] for e in ok(ws, "history", instance="other")["entries"]]
        assert not cmd(ws, "rollback", instance="other", to_gen=g)["ok"]
        ok(ws, "remove_instance", name="other", delete_folder=True)
        ok(ws, "rename_instance", name="other2", new_name="other")
        # A staged plugin: the same split through prepare -> commit.
        ok(ws, "create_instance", name="st", plugin="config_swap_probe")
        g = ok(ws, "set_instance_def", name="st", layer="machine", **{"def": {"value": 4}})["def_gen"]
        ok(ws, "set_instance_def", name="st", layer="machine", **{"def": {"value": 5}})
        assert ok(ws, "rollback", instance="st", to_gen=g)["layer"] == "both"
        assert patch("st") == {"value": 4} and eff(ws, "st")["value"] == 4
        ok(ws, "save_instance_config", name="st")

    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        assert eff(ws, "rb") == old and eff(ws, "st")["value"] == 4            # survives save + reopen
        assert not [w for w in warnings(ws) if "collision" in w["reason"]], warnings(ws)
        assert disk(proj, "st") == {"value": 0}

print("test_ws_machine_override: all checks passed")
