"""Dispatch is always on: stopping inspection is the SOURCE's job, protecting equipment
the OUTPUT plugin's (docs/guides/plugin-conventions.md "Switches"). Checks both switches
of xi_switch.hpp, the machine_only keys they need, and that no frame vanishes uncounted.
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
be = subprocess.Popen([os.environ.get("XINSP_BACKEND_EXE") or str(backend_exe()), f"--port={port}",
                       f"--machine-dir={TMP / 'machine'}", f"--plugins-dir={REPO / 'toolbox'}"],
                      stdout=log, stderr=log, stdin=subprocess.DEVNULL)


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
    c = connect()
    results = []
    inner = c._handle_text

    def seen(m):
        if m.get("type") == "event" and m.get("name") == "run_result":
            results.append(m["data"])
        inner(m)
    c._handle_text = seen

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
        for _ in range(400):
            if stats()["idle"]:
                break
            time.sleep(0.05)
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
