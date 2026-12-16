"""Live values that are not saved, over the real backend: save_project writes every instance.json
and the script values, or nothing, and says which instance stopped it; a save that a crash cut
short is finished by the next open; get_unsaved / unsaved_changed / get_health say which values a
restart would lose (none when the value is back to the saved one, none for a machine override or
a runtime key); with a working copy a saved value is still one that the project does not have;
values that a killed backend had live are reported once, with old and new value, and not put back."""
import hashlib
import json
import os
from pathlib import Path
import socket
import stat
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
_id = [0]


@contextmanager
def backend(machine, *flags):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(machine), XINSP2_AUTH="")
    proc = subprocess.Popen([str(EXE), f"--port={port}", *flags], env=env, stderr=subprocess.PIPE,
                            text=True, encoding="utf8", errors="replace")
    threading.Thread(target=lambda: [sys.stderr.write(l) for l in proc.stderr], daemon=True).start()
    for _ in range(200):
        try:
            ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=180)
            break
        except ConnectionRefusedError:
            assert proc.poll() is None
            time.sleep(.05)
    ws.events = []
    try:
        yield ws
    finally:      # killed, not shut down: what a crash leaves
        proc.kill()
        proc.wait(timeout=10)
        try: ws.close(timeout=1)
        except Exception: pass


def cmd(ws, _cmd, **args):
    _id[0] += 1
    ws.send(json.dumps(dict(type="cmd", name=_cmd, id=_id[0], args=args)))
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "event": ws.events.append(msg)
        if msg["type"] == "rsp" and msg["id"] == _id[0]: return msg


def ok(ws, _cmd, **args):
    r = cmd(ws, _cmd, **args)
    assert r["ok"], (_cmd, r)
    return r.get("data")


def unsaved(ws):
    """{name: (where, [(key, saved, live)..])}"""
    d = ok(ws, "get_unsaved")
    assert d["count"] == len(d["items"])
    assert ok(ws, "get_health")["unsaved"] == {k: d[k] for k in ("count", "since_ms", "lost")}
    return {i["name"]: (i["where"], [(c["key"], c.get("saved"), c.get("live")) for c in i["changes"]]) for i in d["items"]}


def lost(ws):
    return {i["name"]: [(c["key"], c.get("was"), c.get("now")) for c in i["changes"]] for i in ok(ws, "get_unsaved")["lost_values"]}


def disk(proj, name):
    return json.loads((proj / "instances" / name / "instance.json").read_text("utf8"))["config"]


def pj(proj):
    return json.loads((proj / "project.json").read_text("utf8"))


def setdef(ws, name, _layer="project", **d):
    ok(ws, "set_instance_def", name=name, layer=_layer, **{"def": d})


# Keeps the known keys; `count` is what it says about the running object. {"boom":1}: its get_def fails.
PLUGIN = r"""#include <xi/xi_abi.hpp>
#include <atomic>
#include <stdexcept>
class Num : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string& j) override {
        auto num = [&](const char* k, int& v) { auto p = j.find(std::string("\"") + k + "\":"); if (p != j.npos) v = std::atoi(j.c_str() + p + std::strlen(k) + 3); };
        num("lo", lo_); num("hi", hi_); num("boom", boom_);
        return true;
    }
    std::string exchange(const std::string&) override { return "{}"; }
    std::string get_def() const override {
        if (boom_ && ++reads_ > 1) throw std::runtime_error("no def");
        return "{\"lo\":" + std::to_string(lo_) + ",\"hi\":" + std::to_string(hi_) + ",\"count\":" + std::to_string(++n_) + "}";
    }
    void process(xi::PackIn&, xi::PackOut&) override {}
private:
    int lo_ = 1, hi_ = 9, boom_ = 0;
    mutable std::atomic<int> n_{0}, reads_{0};
};
XI_PLUGIN_IMPL(Num)
XI_PLUGIN_PACK_DOOR(Num)
"""
SCRIPT = ('#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\nstatic xi::Param<int> thr{"thr", 5, {0, 100}};\n'
          'static xi::Param<int> other{"other", 3, {0, 100}};\nXI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }\n')

with tempfile.TemporaryDirectory(dir=".", ignore_cleanup_errors=True) as tmp:
    base = Path(tmp).resolve()
    machine, proj = base / "machine", base / "proj"
    machine.mkdir()
    (proj / "plugins" / "num" / "src").mkdir(parents=True)
    (proj / "plugins" / "num" / "plugin.json").write_text(json.dumps(dict(
        name="num", dll="num.dll", factory="xi_plugin_create", has_ui=False, manifest=dict(runtime=["count"]))))
    (proj / "plugins" / "num" / "src" / "plugin.cpp").write_text(PLUGIN)
    for n in ("a", "b", "c"):
        (proj / "instances" / n).mkdir(parents=True)
        (proj / "instances" / n / "instance.json").write_text(json.dumps(dict(plugin="num", config=dict(lo=1, hi=9))))
    (proj / "project.json").write_text(json.dumps(dict(
        name="u", instances=[dict(name=n, plugin="num") for n in "abc"], watchdog_ms=7000,
        plugins=dict(num=dict(path="num", compile=True)))))
    (proj / "inspect.cpp").write_text(SCRIPT)

    # ---- save_project saves the instances ----
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        setdef(ws, "a", lo=2); setdef(ws, "b", hi=8)
        ok(ws, "save_project", path=str(proj / "project.json"))
        assert (disk(proj, "a")["lo"], disk(proj, "b")["hi"]) == (2, 8), "save_project answered ok and did not save the instances"
        assert pj(proj)["watchdog_ms"] == 7000 and {i["name"] for i in pj(proj)["instances"]} == set("abc"), pj(proj)

    # ---- unsaved: appears, goes with the value, with a save; event; since ----
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert unsaved(ws) == {} and lost(ws) == {}
        t0 = time.time() * 1000
        setdef(ws, "a", lo=3)
        assert unsaved(ws) == {"a": ("memory", [("lo", 2, 3)])}, unsaved(ws)
        since = ok(ws, "get_unsaved")["items"][0]["since_ms"]
        assert t0 - 1500 < since <= time.time() * 1000 + 1500
        setdef(ws, "a", lo=4)
        item = ok(ws, "get_unsaved")["items"][0]
        assert item["since_ms"] == since and item["principal"] and item["def_gen"] > 0 and item["plugin"] == "num"
        time.sleep(.4); ok(ws, "ping")
        ev = [e["data"] for e in ws.events if e["name"] == "unsaved_changed"]
        assert ev and ev[-1]["items"][0]["changes"] == [{"key": "lo", "saved": 2, "live": 4}], ev
        setdef(ws, "a", lo=2)                         # the saved value again
        assert unsaved(ws) == {}
        ok(ws, "set_param", name="thr", value=7)
        assert unsaved(ws) == {"thr": ("memory", [("value", 5, 7)])}, unsaved(ws)
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))   # replayed: as unsaved as before
        assert unsaved(ws) == {"thr": ("memory", [("value", 5, 7)])}, unsaved(ws)
        ok(ws, "set_param", name="thr", value=5)
        assert unsaved(ws) == {}
        # A new default in the source is nobody's value.
        (proj / "inspect.cpp").write_text(SCRIPT.replace('"other", 3', '"other", 4'))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert unsaved(ws) == {}, unsaved(ws)
        setdef(ws, "c", _layer="machine", lo=6)       # on disk at once, in the override file
        assert unsaved(ws) == {}, unsaved(ws)
        setdef(ws, "c", hi=7)
        assert unsaved(ws) == {"c": ("memory", [("hi", 9, 7)])}, unsaved(ws)
        ok(ws, "save_instance_config", name="c")
        assert unsaved(ws) == {} and disk(proj, "c") == {"lo": 1, "hi": 7, "count": disk(proj, "c").get("count")}, disk(proj, "c")
        setdef(ws, "a", lo=5); ok(ws, "set_param", name="thr", value=8)
        assert set(unsaved(ws)) == {"a", "thr"}
        r = ok(ws, "save_project")                    # no path: the open project
        assert r["saved"] >= 4 and r["working_copy"] is False and unsaved(ws) == {}
        assert {p["name"]: p["value"] for p in pj(proj)["params"]} == {"thr": 8, "other": 4}

        # ---- all or nothing: b's file cannot be written ----
        before = {n: (proj / "instances" / n / "instance.json").read_bytes() for n in "abc"}
        before["p"] = (proj / "project.json").read_bytes()
        for n in "abc": setdef(ws, n, hi=20)
        f = proj / "instances" / "b" / "instance.json"
        f.chmod(stat.S_IREAD)
        r = cmd(ws, "save_project")
        f.chmod(stat.S_IREAD | stat.S_IWRITE)
        assert not r["ok"] and "nothing was saved" in r["error"] and "'b'" in r["error"], r
        assert r["data"]["failed"][0]["instance"] == "b", r
        after = {n: (proj / "instances" / n / "instance.json").read_bytes() for n in "abc"}
        after["p"] = (proj / "project.json").read_bytes()
        assert before == after and not (proj / ".xinsp_saving.json").exists()
        assert set(unsaved(ws)) == set("abc")
        setdef(ws, "b", boom=1)                       # its def cannot be read
        r = cmd(ws, "save_project")
        assert not r["ok"] and "'b'" in r["error"] and "cannot be read" in r["error"], r
        assert (proj / "instances" / "a" / "instance.json").read_bytes() == before["a"]

        # ---- a recipe file gets every instance's def, the project's files stay ----
        setdef(ws, "a", hi=21)

    # ---- killed with unsaved values: reported once, not put back ----
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        assert lost(ws)["a"] == [("hi", 21, 9)], lost(ws)
        assert {"a", "b", "c"} >= set(lost(ws)) and lost(ws)["c"] == [("hi", 20, 7)], lost(ws)
        assert any(w["instance"] == "a" and "21 -> 9" in w["reason"] for w in ok(ws, "open_project_warnings")["warnings"])
        assert unsaved(ws) == {} and disk(proj, "a")["hi"] == 9
        assert ok(ws, "get_instance_def", name="a")["hi"] == 9
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert "thr" not in lost(ws)                  # 8 was saved
        setdef(ws, "a", hi=21)                        # somebody decided
        assert "a" not in lost(ws) and "c" in lost(ws)
        ok(ws, "accept_lost_values")
        assert lost(ws) == {}
        ok(ws, "set_param", name="thr", value=9)
        # A recipe: every def, in a file of its own.
        ok(ws, "save_project", path=str(base / "recipe.json"))
        rec = {i["name"]: i.get("def") for i in json.loads((base / "recipe.json").read_text("utf8"))["instances"]}
        assert rec["a"] == {"lo": 5, "hi": 21} and rec["c"] == {"lo": 1, "hi": 7}, rec
        assert set(unsaved(ws)) == {"a", "thr"}       # a recipe is not the project
        setdef(ws, "a", hi=22)
        ok(ws, "load_project", path=str(base / "recipe.json"))
        assert unsaved(ws)["a"] == ("memory", [("hi", 9, 21)])
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        assert lost(ws) == {"a": [("hi", 21, 9)]}, lost(ws)
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert lost(ws)["thr"] == [("value", 9, 8)], lost(ws)
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert lost(ws) == {}                         # once
        # No script loaded: its saved values stay.
        ok(ws, "open_project", folder=str(proj))
        setdef(ws, "a", lo=6); ok(ws, "save_project")
        assert {p["name"]: p["value"] for p in pj(proj)["params"]} == {"thr": 8, "other": 4}, pj(proj)
        ok(ws, "create_instance", name="d", plugin="num")
        assert unsaved(ws) == {}
        setdef(ws, "d", lo=3)
        ok(ws, "rename_instance", name="d", new_name="e")
        assert unsaved(ws) == {}, unsaved(ws)         # the rename wrote it
        setdef(ws, "e", lo=4); ok(ws, "remove_instance", name="e", delete_folder=True)
        assert unsaved(ws) == {}

    # ---- a save that a crash cut short: the next open finishes it ----
    fa, fb = (proj / "instances" / n / "instance.json" for n in "ab")
    sha = lambda b: hashlib.sha256(b).hexdigest()
    new = {f: f.read_bytes().replace(b'"hi":', b'"x":0,"hi":') for f in (fa, fb)}
    files = [dict(path=f"instances/{n}/instance.json", was=sha(f.read_bytes()), text=new[f].decode()) for n, f in (("a", fa), ("b", fb))]
    files.append(dict(path="inspect.cpp", was=sha((proj / "inspect.cpp").read_bytes()), text="no"))   # not a file of a save
    files.append(dict(path="instances/c/instance.json", was="0" * 64, text="{}"))                     # edited since
    (proj / ".xinsp_saving.json").write_text(json.dumps(dict(files=files)))
    fa.write_bytes(new[fa])                           # it died after the first one
    script, c = (proj / "inspect.cpp").read_bytes(), (proj / "instances" / "c" / "instance.json").read_bytes()
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj))
        assert fb.read_bytes() == new[fb] and fa.read_bytes() == new[fa] and not (proj / ".xinsp_saving.json").exists()
        assert (proj / "inspect.cpp").read_bytes() == script and (proj / "instances" / "c" / "instance.json").read_bytes() == c

    # ---- working copy ----
    with backend(machine) as ws:
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        ok(ws, "compile_and_load", path=str(proj / ".xinsp_work" / "inspect.cpp"))
        base_lo = disk(proj, "a")["lo"]
        setdef(ws, "a", lo=11); ok(ws, "set_param", name="thr", value=12)
        assert ok(ws, "get_unsaved")["save_command"] == "commit_working_copy"
        assert {k: v[0] for k, v in unsaved(ws).items()} == {"a": "memory", "thr": "memory"}
        ok(ws, "save_project", path=str(proj / "project.json"))        # goes to the working copy
        assert disk(proj, "a")["lo"] == base_lo and disk(proj / ".xinsp_work", "a")["lo"] == 11
        assert unsaved(ws) == {"a": ("working_copy", [("lo", base_lo, 11)]), "thr": ("working_copy", [("value", 8, 12)])}, unsaved(ws)
    with backend(machine) as ws:                      # resumed: not lost, and the project still has the old ones
        ok(ws, "open_project", folder=str(proj), working_copy=True)
        ok(ws, "compile_and_load", path=str(proj / ".xinsp_work" / "inspect.cpp"))
        assert lost(ws) == {} and {k: v[0] for k, v in unsaved(ws).items()} == {"a": "working_copy", "thr": "working_copy"}, unsaved(ws)
        ok(ws, "set_param", name="thr", value=13)
        ok(ws, "commit_working_copy")                 # saves what is live, also the params
        assert unsaved(ws) == {} and disk(proj, "a")["lo"] == 11
        assert {p["name"]: p["value"] for p in pj(proj)["params"]}["thr"] == 13
        setdef(ws, "a", lo=14)
        ok(ws, "discard_working_copy")                # thrown away on purpose: not lost
        assert unsaved(ws) == {} and lost(ws) == {}
        ok(ws, "close_project")
        assert unsaved(ws) == {} and not cmd(ws, "save_project")["ok"]
print("ok")
