"""Dispatch is always on: stopping inspection is the SOURCE's job, protecting equipment
the OUTPUT plugin's (docs/guides/plugin-conventions.md "Switches"). Checks both switches
of xi_switch.hpp, the machine_only keys they need, and that no frame vanishes uncounted.
And the invariant of an output: once an operator switched it off, nothing but `enable` turns
it on again while the backend runs.
"""
import json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py")); sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client, ProtocolError  # noqa: E402
from ports import backend_exe, free_port  # noqa: E402

TMP = Path(tempfile.mkdtemp(prefix="xi-switch-"))
PROJ = TMP / "proj"
shutil.copytree(ROOT, PROJ, ignore=shutil.ignore_patterns("driver.py", "*.log", "__pycache__", "*.dll", "build"))
(TMP / "machine").mkdir()
fails = []


def check(ok, what):
    print(("  ok   " if ok else "  FAIL ") + what)
    if not ok:
        fails.append(what)


sys.stdout.reconfigure(line_buffering=True, encoding="utf-8")
port = free_port()
log = open(TMP / "be.log", "wb")
spawn = lambda: subprocess.Popen([os.environ.get("XINSP_BACKEND_EXE") or str(backend_exe()), f"--port={port}",
                                  f"--machine-dir={TMP / 'machine'}", f"--plugins-dir={REPO / 'toolbox'}"],
                                 stdout=log, stderr=log, stdin=subprocess.DEVNULL)
be = spawn()


def connect():
    for _ in range(100):
        try:
            c = Client(url=f"ws://127.0.0.1:{port}/", timeout=120)
            c.connect()
            return c
        except Exception:  # noqa: BLE001
            time.sleep(0.1)
    raise SystemExit("no backend")


try:
    results = []

    def attach():
        c = connect()
        inner = c._handle_text

        def seen(m):
            if m.get("type") == "event" and m.get("name") == "run_result":
                results.append(m["data"])
            inner(m)
        c._handle_text = seen
        return c
    c = attach()

    def refused(fn):
        try:
            fn()
        except ProtocolError as e:
            return str(e.error or e)
        return ""

    plc = lambda cmd="get_status", **kw: c.exchange_instance("plc", {"command": cmd, **kw})
    cam = lambda cmd="get_status": c.exchange_instance("cam", {"command": cmd})
    eager = lambda fps: c.set_instance_def("eager", {"fps": fps})
    emitted = lambda: c.exchange_instance("eager", {"command": "x"})["emitted"]
    stats = lambda: c.call("dispatch_stats")
    comp = lambda: c.compile_and_load(str(PROJ / "inspect.cpp"), timeout=180)
    plcdef = lambda d, layer="project": c.call("set_instance_def", {"name": "plc", "def": d, "layer": layer})

    def op():
        c.open_project(str(PROJ), timeout=300)

    def writecfg(inst, plugin, cfg):
        (PROJ / "instances" / inst / "instance.json").write_text(json.dumps({"plugin": plugin, "config": cfg}))

    def quiet():
        """Wait for empty queues (and for the last results to arrive)."""
        c.wait_idle(20)
        c.ping()
        time.sleep(0.1)

    def classes():
        d = {}
        for r in results:
            d[r["class"]] = d.get(r["class"], 0) + 1
        return d

    print("[idle] a loaded script, no source, no configured timer")
    op(); comp(); time.sleep(1)
    check(not results, "nothing runs")
    check(c.call("get_health")["state"] == "running", "dispatch is up")
    old = c.call("start", {"fps": 50}); c.call("stop"); time.sleep(0.5)
    check(old == {"deprecated": True} and not results, "start / stop are accepted and do nothing")

    print("[open] the source streams at once, before a script is loaded")
    writecfg("eager", "eager_source", {"fps": 100})
    n0 = stats()["not_ready_lifetime"]
    op(); time.sleep(0.3); n1 = stats()["not_ready_lifetime"] - n0
    check(n1 > 0, f"frames without a script are counted ({n1})")
    results.clear(); comp(); time.sleep(1); eager(0); quiet()
    e, d = emitted(), stats()
    got = len(results) + d["not_ready_lifetime"] - n0
    check(got == e, f"{e} emitted = {len(results)} results {classes()} + {d['not_ready_lifetime'] - n0} before the script")
    s = plc()
    check(not s["enabled"] and s["sent"] == 0 and s["blocked"] == classes().get("ok", 0), f"the output is off after open, every command counted: {s}")

    print("[edit while streaming] reload, def change: queued or marked, none vanish")
    results.clear(); e0 = emitted(); eager(100); comp()
    plcdef({"send_ms": 1}); time.sleep(0.5); eager(0); quiet()
    check(len(results) == emitted() - e0, f"{emitted() - e0} emitted, {len(results)} results {classes()}")
    before = stats()["dropped"]; eager(0)
    check(stats()["dropped"] == before > 0, "a def change does not reset the drop counter")
    c.call("reset_dispatch_stats")
    check(stats()["dropped"] == 0, "reset_dispatch_stats does")
    results.clear(); eager(100); time.sleep(0.2)
    rid = c.call("run", {"meta": {"x": 1}})["run_id"]; eager(0); quiet()
    check(sum(r["run_id"] == rid for r in results) == 1, "a manual run next to a live source has exactly one result")

    print("[machine_only] auto_enable belongs to this machine")
    writecfg("plc", "plc_probe", {"send_ms": 5, "auto_enable": True})
    op(); comp()
    w = [x["reason"] for x in c.call("open_project_warnings")["warnings"] if x["instance"] == "plc"]
    check(not plc()["enabled"] and any("auto_enable" in x and "machine_only" in x for x in w), f"ignored in the project: {w}")
    why = refused(lambda: plcdef({"send_ms": 5, "auto_enable": True}))
    check("machine" in why and "auto_enable" in why, f"a project-layer set is refused: {why}")
    check("auto_enable" in refused(lambda: c.call("prepare_instance", {"name": "plc", "def": {"auto_enable": True}})), "so is a prepare")
    plcdef({"send_ms": 6, "auto_enable": False})
    check(plc()["enabled"] is False, "a def that only repeats the current value is fine")
    plcdef({"auto_enable": True}, "machine")
    check(not plc()["enabled"], "the machine layer takes it; the live output stays as it is")
    lay = c.call("get_instance_def", {"name": "plc", "layers": True})
    check(lay["machine"] == {"auto_enable": True} and "auto_enable" in lay["machine_only"] and "auto_enable" not in lay["project"], f"layers: {lay['project']} / {lay['machine']}")
    op(); comp(); check(plc()["enabled"], "it enables on the next open")
    c.call("save_instance_config", {"name": "plc"})
    saved = json.loads((PROJ / "instances/plc/instance.json").read_text())["config"]
    check(not {"auto_enable", "switched_off"} & set(saved), f"a save keeps it out of the project: {saved}")

    print("[rebuild] the plugin is rebuilt under an auto_enable output")
    c.call("recompile_project_plugin", {"plugin": "plc_probe"}, timeout=300)
    check(plc()["enabled"], "on stays on")
    plc("disable")
    c.call("recompile_project_plugin", {"plugin": "plc_probe"}, timeout=300)
    check(not plc()["enabled"], "an output an operator switched off stays off")
    c.call("clear_override", {"name": "plc"}); op(); comp()
    check(not plc()["enabled"], "without the override it is off again")

    print("[invariant] auto_enable on this machine, the operator switches the output off")
    pjpath = str(PROJ / "project.json")
    auto = lambda v=True: plcdef({"auto_enable": v}, "machine")
    opwc = lambda: (c.call("open_project", {"folder": str(PROJ), "working_copy": True}, timeout=300), comp())
    hist = lambda: c.call("history", {"instance": "plc", "limit": 1000})["entries"]
    recipe = TMP / "recipe.json"
    recipe.write_text(json.dumps({"params": [], "instances": [{"name": "plc", "def": {"send_ms": 4}}]}))

    def reinit():
        plc("arm_crash"); c.call("run"); quiet(); c.call("run"); quiet()
        s = plc()
        assert s["sent"] + s["blocked"] == 1, f"it was not rebuilt: {s}"

    def recreate():
        c.call("remove_instance", {"name": "plc"})
        c.call("create_instance", {"name": "plc", "plugin": "plc_probe"})

    def commit(cmd):
        c.call("prepare_instance", {"name": "plc", "def": {"send_ms": 2}})
        c.call(cmd, {"instances": ["plc"]})

    def discard():
        c.call("discard_working_copy", timeout=300); comp()

    ovfile = lambda n: TMP / "machine" / "overrides" / f"{n}.json"
    rename = lambda a, b: c.call("rename_instance", {"name": a, "new_name": b})

    def renamed_then_off():
        """On while it was renamed, switched off under the new name."""
        plc("enable")
        rename("plc", "plc9")
        c.exchange_instance("plc9", {"command": "disable"})
        c.call("create_instance", {"name": "plc", "plugin": "plc_probe"})   # another one, of the old name
        auto()
        discard()

    def rename_onto_an_override():
        ovfile("taken").write_text(json.dumps({"plugin": "plc_probe", "patch": {"send_ms": 1}, "base": {}}))
        before = ovfile("plc").read_bytes()
        rename("plc", "taken")
        lay = c.call("get_instance_def", {"name": "taken", "layers": True})
        check(lay["machine_file"] == "plc.json" and lay["machine"].get("send_ms") != 1 and ovfile("plc").read_bytes() == before,
              f"a renamed instance keeps its override, whatever the new name has: {lay['machine']}")
        ovfile("taken").unlink()

    ij = PROJ / "instances/plc/instance.json"
    ij.write_text(json.dumps({"plugin": "plc_probe", "config": {"send_ms": 5}, "on_fault": "reinit"}))
    writecfg("eager", "eager_source", {"fps": 0})
    auto(); opwc()
    check(not plc()["enabled"], "it was switched off before: opening the project does not enable it")
    plc("enable"); opwc()
    check(plc()["enabled"], "after an enable it does")
    reinit(); check(plc()["enabled"], "a fault reinit does not switch it off")
    plc("disable")
    for what, fn in [
            ("set_instance_def", lambda: plcdef({"send_ms": 3})),
            ("a machine-layer def", lambda: plcdef({"send_ms": 7, "auto_enable": True}, "machine")),
            ("clear_override of another key", lambda: c.call("clear_override", {"instance": "plc", "keys": ["send_ms"]})),
            ("prepare + commit_group", lambda: commit("commit_group")),
            ("rollback", lambda: c.call("rollback", {"instance": "plc", "to_gen": hist()[0]["def_gen"]})),
            ("rollback to a generation with the output on", lambda: c.call("rollback", {"instance": "plc", "to_gen": hist()[1]["def_gen"]})),
            ("load_project", lambda: c.call("load_project", {"path": str(recipe)})),
            ("commit_working_copy", lambda: c.call("commit_working_copy")),
            ("a script reload", comp),
            ("a plugin rebuild", lambda: c.call("recompile_project_plugin", {"plugin": "plc_probe"}, timeout=300)),
            ("a renamed instance and back", lambda: [c.call("rename_instance", {"name": a, "new_name": b}) for a, b in (("plc", "plc9"), ("plc9", "plc"))]),
            ("clearing and setting auto_enable", lambda: (auto(False), auto())),
            ("discard_working_copy", discard),
            ("a rename onto another override + discard", lambda: (rename_onto_an_override(), discard())),
            ("a rename, off, a new one of the old name, discard", renamed_then_off),
            ("a second discard", discard),
            ("closing and opening the project", lambda: (c.call("close_project"), opwc())),
            ("another project and back", lambda: (c.open_project(str(REPO / "qa/qa_kv_reload"), timeout=300), opwc())),
            ("remove + create", recreate),
            ("remove + discard", lambda: (c.call("remove_instance", {"name": "plc"}), discard())),
    ]:
        try:
            fn()
        except ProtocolError as e:
            check(False, f"{what}: {e}")
        a = plc()["enabled"]
        # ... and the next fault does not bring back what the operation left behind.
        reinit(); b = plc()["enabled"]
        check(not a and not b, f"off after {what}" + (", and after a reinit" if not a else ""))
    plc("enable"); reinit(); check(plc()["enabled"], "enable does switch it on, for good")
    discard(); check(plc()["enabled"], "a discard restarts an output that was on")
    op(); comp(); check(plc()["enabled"], "and so does opening the project")

    print("[another project] the same instance name does not inherit auto_enable")
    P2 = TMP / "proj2"
    shutil.copytree(PROJ, P2, ignore=shutil.ignore_patterns(".xinsp_work", "build"))
    plcdef({"send_ms": 7, "auto_enable": True}, "machine")
    c.open_project(str(P2), timeout=300)
    w = [x["reason"] for x in c.call("open_project_warnings")["warnings"] if x["instance"] == "plc"]
    check(not plc()["enabled"] and any("auto_enable" in x and "ignored in this project" in x for x in w), f"off, with a warning: {w}")
    lay = c.call("get_instance_def", {"name": "plc", "layers": True})
    check(lay["machine"] == {"send_ms": 7} and lay["machine_ignored"] == ["auto_enable"], f"other keys apply as ever: {lay['machine']}")
    plcdef({"send_ms": 8}, "machine"); c.open_project(str(P2), timeout=300)
    check(not plc()["enabled"], "setting another key confirms nothing")
    auto(False); c.open_project(str(P2), timeout=300)
    check(not any("ignored" in x["reason"] for x in c.call("open_project_warnings")["warnings"]), "decided here too: no warning any more")
    op(); check(plc()["enabled"], "the first project keeps its own decision")
    auto(); c.open_project(str(P2), timeout=300); auto(); c.open_project(str(P2), timeout=300)
    check(plc()["enabled"], "confirmed there: it enables")
    rename("plc", "plc2"); op()
    check(plc()["enabled"], "renamed there: here it keeps its name and its decision")
    c.open_project(str(P2), timeout=300)
    check(c.exchange_instance("plc2", {"command": "get_status"})["enabled"], "and there the decision follows the instance")
    check(not ovfile("plc2").exists() and list(json.loads(ovfile("plc").read_text())["by_project"].values()) == [{"auto_enable": True}] * 2,
          "in one file all along")
    rename("plc2", "plc")
    c.call("clear_override", {"instance": "plc"}); op(); comp()
    check(not plc()["enabled"], "cleared: off in both")

    print("[switch kind] a rebuilt plugin reports its new manifest")
    kind = lambda: next(p for p in c.call("list_plugins") if p["name"] == "eager_source").get("manifest", {}).get("switch")
    was = kind(); pd = PROJ / "plugins/eager_source/plugin.json"
    m = json.loads(pd.read_text()); m["manifest"]["switch"] = "source"; pd.write_text(json.dumps(m))
    c.call("recompile_project_plugin", {"plugin": "eager_source"}, timeout=300)
    check((was, kind()) == (None, "source"), f"{was} -> {kind()}")

    print("[output off in flight] 4 ordered lanes, 5 ms per command")
    plc("enable"); eager(100); time.sleep(1); s = plc("disable"); time.sleep(0.5); s2 = plc()
    eager(0); quiet()
    check(s["sent"] == s2["sent"] > 0 and s2["blocked"] > s["blocked"], f"nothing leaves after the disable reply: {s2}")

    print("[hold] off_policy hold: max count, max age, in order")
    plcdef({"send_ms": 0, "off_policy": "hold", "hold_max": 3, "hold_max_age_ms": 60000})
    plc("reset_counts")
    ids = [c.call("run")["run_id"] for _ in range(5)]; quiet()
    s = plc(); check((s["blocked"], s["held"], s["expired"]) == (5, 3, 2), f"three of five are held: {s}")
    s = plc("enable"); check(s["last"][-3:] == ids[-3:] and s["held"] == 0, f"sent in order on enable: {s['last']}")
    plc("device", up=False); ids = [c.call("run")["run_id"] for _ in range(2)]; quiet()
    s = plc(); check(not s["connected"] and s["held"] == 2 and s["enabled"], f"a lost connection holds too: {s}")
    s = plc("device", up=True); check(s["last"][-2:] == ids, "and sends when it is back")
    plcdef({"hold_max_age_ms": 200}); plc("disable"); plc("reset_counts"); c.call("run"); quiet(); time.sleep(0.4)
    s = plc("enable"); check((s["sent"], s["expired"]) == (0, 1), f"too old: not sent, counted: {s}")
    plcdef({"off_policy": "drop"})

    print("[unplugged] an output that is on and does not deliver")
    def one(what, lost, state):
        results.clear(); c.call("run"); quiet()
        want = (["plc"] if lost else None, state, "undelivered" if state == "degraded" else "")
        def got():
            h = c.call("get_health")
            return results[0].get("undelivered"), h["state"], next(x["reason_code"] for x in h["components"] if x["kind"] == "instance" and x["name"] == "plc")
        end = time.time() + 3
        while (g := got()) != want and time.time() < end: time.sleep(0.05)
        check(g == want, f"{what}: {g}")
    plc("enable"); one("it delivers", False, "running")
    plc("device", up=False); one("unplugged", True, "degraded")
    plc("disable"); one("switched off: no fault", False, "running")
    plc("enable"); one("on, still unplugged", True, "degraded")
    plc("device", up=True); one("plugged in again", False, "running")
    plcdef({"off_policy": "hold", "hold_max": 1, "hold_max_age_ms": 200}); plc("device", up=False)
    one("held is taken", False, "running"); one("one held is pushed out", True, "degraded")
    time.sleep(0.4); plc("device", up=True); one("one held became too old", True, "degraded")
    one("and it delivers", False, "running")
    plcdef({"off_policy": "drop", "hold_max": 3})
    # The host records what a script switched a moment later. It must not take the miss for one
    # of an output that is off.
    hidden = 0
    plc("slow_get_def", ms=300)
    for _ in range(10):
        plc("device", up=True); c.set_param("off", 0); c.call("run"); quiet(); time.sleep(0.3)
        plc("device", up=False); c.set_param("off", 2); results.clear(); c.call("run"); quiet(); time.sleep(1.2)
        assert results[0].get("undelivered") == ["plc"], results
        hidden += c.call("get_health")["state"] != "degraded"
    check(hidden == 0, f"off and on again by the script, and unplugged: degraded each time ({hidden} of 10 hidden)")
    c.set_param("off", 0); plc("slow_get_def", ms=0); plc("device", up=True)

    print("[killed] a script switches the output off, and the backend dies 30 ms later")
    c.call("save_instance_config", {"name": "plc"}); auto(); c.set_param("work_ms", 0)
    back = []
    for _ in range(12):
        plc("enable"); results.clear()
        c.set_param("off", 1); c.call("run")
        while not results: time.sleep(0.001)
        time.sleep(0.03)
        be.kill(); be.wait(); c.close()
        be = spawn(); c = attach(); op(); back.append(plc()["enabled"]); comp(); c.set_param("work_ms", 0)
    check(not any(back), f"off after the restart: {back}")
    plc("enable"); op(); check(plc()["enabled"], "and on after an enable"); comp()

    print("[source off] a full block lane, and the run that must free it waits for the source")
    pj = json.loads((PROJ / "project.json").read_text())
    pj["parallelism"] = {"dispatch_threads": 1, "queue_depth": 1, "overflow": "block"}
    (PROJ / "project.json").write_text(json.dumps(pj))
    writecfg("eager", "eager_source", {"fps": 0})
    op(); check(not cam()["streaming"], "the source is off after open")
    comp(); c.set_param("work_ms", 100); c.set_param("ask_cam", 1)
    worst = 0.0
    for _ in range(5):
        cam("start"); time.sleep(0.7)
        t0 = time.time(); s = cam("stop"); worst = max(worst, time.time() - t0)
        check(s["streaming"] is False, "stopped")
        quiet()
    check(worst < 1.0, f"stop replies at once ({1000 * worst:.0f} ms at worst)")
    n = len(results); time.sleep(0.5); check(len(results) == n, "then silence")

    print("[shutdown] frames that come while the sources are destroyed are counted")
    c.call("set_instance_def", {"name": "eager", "def": {"fps": 0, "last_words": 50}}); quiet()
    c.call("shutdown", timeout=30); be.wait(timeout=20)
    line = [x for x in (TMP / "be.log").read_text("utf-8", "replace").splitlines() if "teardown:" in x]
    check(bool(line) and "frames_dropped=50" in line[0], f"{line}")
    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(fails))
finally:
    try:
        c.call("shutdown", timeout=10)
    except Exception:  # noqa: BLE001
        pass
    try:
        be.wait(timeout=20)
    except subprocess.TimeoutExpired:
        be.kill()
    log.close()
    if sys.exc_info()[0]: fails.append("aborted")
    if fails or "-k" in sys.argv:
        print("kept", TMP)
    else:
        shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if fails else 0)
