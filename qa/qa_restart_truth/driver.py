"""After a boot or a crash the line inspects again, or says that it does not; and the FE does
not kill a backend that works. Runs xinsp-fe with a source that can be slow, silent, broken
or crash (docs/internals/fe-be.md, docs/guides/plugin-conventions.md "Source: on / off").

XINSP_FE_EXE / XINSP_BACKEND_EXE take another build; --compat then runs only what an old and a
new one must still do together.
"""
import json, os, shutil, signal, subprocess, sys, tempfile, threading, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py")); sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client  # noqa: E402
from ports import backend_exe, fe_exe, free_port  # noqa: E402

sys.stdout.reconfigure(line_buffering=True, encoding="utf-8")
TMP = Path(tempfile.mkdtemp(prefix="xi-restart-"))
PROJ = TMP / "proj"
shutil.copytree(ROOT, PROJ, ignore=shutil.ignore_patterns("driver.py", "*.log", "__pycache__", "*.dll", "build"))
(TMP / "machine").mkdir()
STALE, BUDGET = 3000, 8000   # ms: the FE's heartbeat window; the deadline of a plain command
# The crashes below come faster than the FE's 30 s of "recovered".
(TMP / "fe.json").write_text(json.dumps({"respawn_reset_ms": 2000, "respawn_backoff_ms": 300}))
port = free_port()
fails, c = [], None


def check(ok, what):
    print(("  ok   " if ok else "  FAIL ") + what)
    if not ok:
        fails.append(what)


def status():
    for _ in range(20):
        try:
            return json.loads((TMP / "fe-status.json").read_text("utf-8"))
        except (OSError, ValueError):
            time.sleep(0.05)
    return {}


def until(what, fn, timeout=60):
    t0, s = time.time(), {}
    while time.time() - t0 < timeout:
        s = status()
        if fn(s):
            check(True, f"{what} ({time.time() - t0:.1f} s)")
            return s
        time.sleep(0.1)
    check(False, f"{what}; fe-status: {json.dumps(s)}")
    return s


health = lambda s: s.get("be_health") or {}
runs = lambda s: s["state"] == "healthy" and health(s).get("state") == "running"
degraded = lambda why: lambda s: (health(s).get("state"), health(s).get("last_reason"), health(s).get("component")) == ("degraded", why, "cam")
pid = lambda: status()["backend_pid"]


def connect():
    global c
    for _ in range(300):
        try:
            c = Client(url=f"ws://127.0.0.1:{port}/", timeout=60)
            c.connect()
            return
        except Exception:  # noqa: BLE001
            time.sleep(0.1)
    raise SystemExit("no backend")


def after_death(old):
    """The process `old` is gone and the next one serves."""
    global c
    c.close()
    until("a new backend is up", lambda s: s["backend_pid"] not in (0, old) and s["state"] in ("healthy", "degraded"), 120)
    connect()


def crash():
    time.sleep(3)   # serving long enough to count as recovered
    old = pid()
    os.kill(old, signal.SIGTERM)   # Windows: TerminateProcess
    after_death(old)


cam = lambda cmd="get_status", **kw: c.exchange_instance("cam", {"command": cmd, **kw})


def inspects(what, want=True):
    """Frames come, and the script takes them."""
    a, n = c.call("dispatch_stats"), cam()["frames"]
    time.sleep(1.0)
    b, m = c.call("dispatch_stats"), cam()["frames"]
    check((m > n) == want and a["not_ready_lifetime"] == b["not_ready_lifetime"], f"{what}: {m - n} frames in 1 s")


def deaths():
    p = TMP / "crash-history.jsonl"
    return len(p.read_text("utf-8").splitlines()) if p.exists() else 0


log = open(TMP / "fe.log", "wb")
fe = subprocess.Popen([os.environ.get("XINSP_FE_EXE") or str(fe_exe()), f"--backend={os.environ.get('XINSP_BACKEND_EXE') or backend_exe()}",
                       f"--port={port}", f"--project={PROJ}", f"--be-log={TMP / 'be.log'}", "--boot-timeout-ms=180000",
                       f"--heartbeat-stale-ms={STALE}",
                       f"--be-arg=--machine-dir={TMP / 'machine'}", f"--be-arg=--command-budget-ms={BUDGET}"],
                      cwd=TMP, stdout=log, stderr=log, stdin=subprocess.DEVNULL)
try:
    script = PROJ / "inspect.cpp"
    good = script.read_text("utf-8")
    if "--compat" in sys.argv:
        until("the line is up", runs, 120)
        time.sleep(2 * STALE / 1000)
        check(deaths() == 0, "it stays up: the heartbeat is read")
        connect(); old = pid()
        try:
            c.call("exchange_instance", {"name": "cam", "cmd": {"command": "sleep", "ms": 60000}}, timeout=1)
        except Exception:  # noqa: BLE001
            pass
        after_death(old)
        check(deaths() == 1, "a hang is killed")
        raise SystemExit(1 if fails else 0)

    print("[boot] nobody configured the source to start")
    s = until("the line is up and says which source is off", lambda s: runs(s) and health(s)["sources_off"] == ["cam"], 120)
    connect(); inspects("no frames", want=False)

    print("[auto_start] on this machine, and the backend dies")
    c.call("set_instance_def", {"name": "cam", "def": {"auto_start": True}, "layer": "machine"})
    until("configured to start, but off: that is degraded", degraded("source_off"))
    crash()
    until("running, every source on", lambda s: runs(s) and health(s)["sources_off"] == [])
    inspects("it inspects again by itself")
    check(c.call("dispatch_stats")["not_ready_lifetime"] == 0, "no frame came before the script")
    c.call("close_project"); c.open_project(str(PROJ), timeout=120); time.sleep(1)
    check(not cam()["streaming"] and cam()["frames"] == 0, "a project without a script yet: the source waits")
    c.compile_and_load(str(script), timeout=120); inspects("and starts when the script is there")

    kept = [p.read_text("utf-8", "replace") for p in TMP.glob("be.log.[1-5]")]
    check(len(kept) == 1 and "autostart: ready" in kept[0], f"the log of the backend that died is kept ({len(kept)})")

    print("[stop] an operator stops it")
    cam("stop"); until("visible, not alarmed", lambda s: runs(s) and health(s)["sources_off"] == ["cam"])
    crash(); time.sleep(1); inspects("it stays stopped across a restart", want=False)
    until("and that is visible", lambda s: runs(s) and health(s)["sources_off"] == ["cam"])
    cam("start"); crash(); time.sleep(0.5); inspects("a start is remembered too")

    print("[recovery] the plugin crashes in a run and is made new")
    c.set_param("crash", 1); time.sleep(0.5); c.set_param("crash", 0); time.sleep(1)
    inspects("the new object starts by itself"); until("running", runs)

    print("[silent] it is on, but no frame comes")
    cam("mute"); until("degraded", degraded("source_silent"), 10)
    row = [x for x in c.call("get_health")["components"] if x["kind"] == "source"]
    check(len(row) == 1 and row[0]["health"] == "degraded" and row[0]["on"] and row[0]["max_gap_ms"] == 1000, f"get_health: {row}")
    cam("mute", value=False); until("it recovers by itself", runs, 10)

    print("[busy] a command that takes longer than the heartbeat window")
    old, n = pid(), deaths()
    th = threading.Thread(target=lambda: cam("sleep", ms=2 * STALE)); th.start()
    until("fe-status names it", lambda s: (s.get("busy") or {}).get("command") == "exchange_instance", 5)
    th.join(); time.sleep(STALE / 1000 + 1)
    check(pid() == old and deaths() == n, "the backend lives")
    until("no longer busy, and no false alarm", lambda s: s["busy"] is None and runs(s), 5)
    t0 = time.time()
    try:
        c.call("exchange_instance", {"name": "cam", "cmd": {"command": "sleep", "ms": 600000}}, timeout=1)
    except Exception:  # noqa: BLE001
        pass
    after_death(old)
    took = json.loads((TMP / "crash-history.jsonl").read_text("utf-8").splitlines()[-1])["ts_ms"] / 1000 - t0
    check(BUDGET / 1000 - 1 < took < BUDGET / 1000 + 8 and deaths() == n + 1, f"one that overruns its deadline is killed ({took:.0f} s)")
    until("running", runs); inspects("and the line inspects again")

    print("[open] the source cannot be opened after a crash")
    cfg = PROJ / "instances/cam/instance.json"; was = cfg.read_text("utf-8"); bad = json.loads(was)
    bad["config"]["refuse"] = True; cfg.write_text(json.dumps(bad), "utf-8")
    crash(); until("degraded, and it says which", degraded("prepare_failed"))
    cfg.write_text(was, "utf-8")
    c.call("set_instance_def", {"name": "cam", "def": {"refuse": False, "max_gap_ms": 1000}})
    until("its def is repaired: running", runs, 10); inspects("and it streams")
    try:
        c.call("set_instance_def", {"name": "cam", "def": {"refuse": True}})
        check(False, "a bad def is refused")
    except Exception:  # noqa: BLE001
        time.sleep(1); check(runs(status()), "a def that is refused while it runs is no alarm")

    print("[script] it does not compile, and the backend dies")
    script.write_text(good + "\nnot c++", "utf-8")
    n = deaths(); crash()
    until("up, not inspecting", lambda s: s["state"] == "degraded" and s["reason"] == "ScriptNotLoaded" and health(s).get("last_reason") == "compile_error")
    crash(); old = pid(); time.sleep(8)
    s = status(); check(pid() == old and s["state"] == "degraded" and deaths() == n + 2 and fe.poll() is None, "also after another crash; no respawn loop")
    check(not cam()["streaming"], "the source waits for the script")
    script.write_text(good, "utf-8"); c.compile_and_load(str(script), timeout=120)
    until("repaired in place: healthy", runs, 10); inspects("and inspecting")
    check(pid() == old, "by the same backend")

    print("[project] it does not open, for longer than the FE tries")
    (PROJ / "project.json").rename(PROJ / "away.json")
    n = deaths(); old = pid(); c.close(); os.kill(old, signal.SIGTERM)
    s = until("the last try stays up and says so", lambda s: s["state"] == "degraded" and s["reason"] == "ProjectNotOpen", 90)
    old = pid(); time.sleep(4); check(pid() == old and fe.poll() is None and not s["latched"], "no respawn loop, no exit")
    n = len(list(TMP.glob("be.log.[0-9]*"))); check(deaths() > 5 and n == 5, f"{deaths()} deaths, {n} logs kept")
    (PROJ / "away.json").rename(PROJ / "project.json"); connect()
    c.open_project(str(PROJ), timeout=120); c.compile_and_load(str(script), timeout=120)
    until("repaired in place", runs, 10); inspects("and inspecting")
except SystemExit as e:
    if e.code not in (0, 1):
        fails.append(str(e.code))
except Exception as e:  # noqa: BLE001
    import traceback; traceback.print_exc(); fails.append(f"aborted: {e}")
finally:
    try:
        c.close()
    except Exception:  # noqa: BLE001
        pass
    fe.kill(); fe.wait(); log.close(); time.sleep(0.5)
    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(x.split("; fe-status")[0] for x in fails))
    if fails or "-k" in sys.argv:
        print("kept", TMP)
    else:
        shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if fails else 0)
