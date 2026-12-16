"""What a line must not hide and what must not kill it, part 2 of qa_restart_truth (same
project): frames that no workflow takes, a script that is not there, an inspection that hangs
with the log lock, many short commands in one go.
"""
import json, os, shutil, subprocess, sys, tempfile, threading, time
from pathlib import Path
ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py")); sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client  # noqa: E402
from ports import backend_exe, fe_exe, free_port  # noqa: E402

sys.stdout.reconfigure(line_buffering=True, encoding="utf-8")
STALE, WATCHDOG = 3000, 3000   # ms
TMP = Path(tempfile.mkdtemp(prefix="xi-edges-"))
only = [a for a in sys.argv[1:] if not a.startswith("-")]
fails = []


def check(ok, what):
    print(("  ok   " if ok else "  FAIL ") + what)
    if not ok:
        fails.append(what)


class Line:
    """The FE, a backend and a project of its own."""
    def __init__(self, name, *args, edit=lambda p: None):
        print(f"[{name}]")
        self.dir, self.port, self.c = TMP / name, free_port(), None
        self.proj = self.dir / "proj"
        shutil.copytree(REPO / "qa/qa_restart_truth", self.proj, ignore=shutil.ignore_patterns("driver.py", "__pycache__", "*.dll", "build", ".xinsp_work"))
        (self.dir / "machine").mkdir()
        edit(self.proj)
        self.log = open(self.dir / "fe.log", "wb")
        self.fe = subprocess.Popen([os.environ.get("XINSP_FE_EXE") or str(fe_exe()), f"--backend={os.environ.get('XINSP_BACKEND_EXE') or backend_exe()}",
                                    f"--port={self.port}", f"--project={self.proj}", f"--be-log={self.dir / 'be.log'}", "--boot-timeout-ms=180000",
                                    f"--heartbeat-stale-ms={STALE}", f"--watchdog-ms={WATCHDOG}", f"--be-arg=--machine-dir={self.dir / 'machine'}", *args],
                                   cwd=self.dir, stdout=self.log, stderr=self.log, stdin=subprocess.DEVNULL)

    def __enter__(self):
        return self

    def __exit__(self, *_):
        if self.c:
            self.c.close()
        self.fe.kill(); self.fe.wait(); self.log.close(); time.sleep(0.3)

    def status(self):
        for _ in range(20):
            try:
                return json.loads((self.dir / "fe-status.json").read_text("utf-8"))
            except (OSError, ValueError):
                time.sleep(0.05)
        return {"state": "", "backend_pid": 0}

    def until(self, what, fn, timeout=60):
        t0 = time.time()
        while time.time() - t0 < timeout:
            s = self.status()
            if fn(s):
                return check(True, f"{what} ({time.time() - t0:.1f} s)")
            time.sleep(0.1)
        check(False, f"{what}; fe-status: {json.dumps({k: s.get(k) for k in ('state', 'reason', 'be_health', 'last_event')})}")

    def connect(self):
        self.c = Client(url=f"ws://127.0.0.1:{self.port}/", timeout=60)
        self.c.connect()
        return self.c

    def deaths(self):
        p = self.dir / "crash-history.jsonl"
        return [json.loads(x) for x in p.read_text("utf-8").splitlines()] if p.exists() else []


health = lambda s: s.get("be_health") or {}
runs = lambda s: s["state"] == "healthy" and health(s).get("state") == "running"
bad = lambda why: lambda s: (health(s).get("state"), health(s).get("last_reason"), health(s).get("component")) == ("degraded", why, "cam")


def workflows(**subs):
    def edit(proj):
        p = proj / "project.json"; j = json.loads(p.read_text("utf-8"))
        j["workflows"] = {n: {"subscribe": [s]} for n, s in subs.items()}
        p.write_text(json.dumps(j), "utf-8")
        (proj / "inspect.cpp").write_text('#include <xi/xi.hpp>\n#include <xi/xi_result.hpp>\n#include <xi/xi_workflow.hpp>\n'
                                          'XI_WORKFLOW(main) { xi::result(1, "ok"); }\nXI_WORKFLOW(top) { xi::result(1, "ok"); }\n', "utf-8")
    return edit


def unheard():
    with Line("no such workflow", edit=workflows(ghost={"source": "cam"})) as l:
        l.until("up", runs, 120); c = l.connect()
        c.exchange_instance("cam", {"command": "start"})
        l.until("the source makes frames and nothing inspects them: degraded", bad("not_inspected"), 10)
        s = [x for x in c.call("get_health")["components"] if x["kind"] == "source"]
        check(len(s) == 1 and s[0]["health"] == "degraded" and s[0]["on"], f"get_health: {s}")
        c.exchange_instance("cam", {"command": "stop"}); l.until("off: no frames are lost", runs, 10)
        c.exchange_instance("cam", {"command": "start"}); l.until("again", bad("not_inspected"), 10)
        src = l.proj / "inspect.cpp"; src.write_text(src.read_text("utf-8") + 'XI_WORKFLOW(ghost) { xi::result(1, "ok"); }\n', "utf-8")
        c.compile_and_load(str(src), timeout=120); l.until("the script has the workflow now: running", runs, 10)
    with Line("no such tag", edit=workflows(top={"source": "cam", "tags": ["B"]})) as l:
        l.until("up", runs, 120); c = l.connect()
        c.exchange_instance("cam", {"command": "start"})
        l.until("a filter that lets no frame through", bad("not_inspected"), 15)
    with Line("the right tag", edit=workflows(top={"source": "cam", "tags": ["A"]})) as l:
        l.until("up", runs, 120); c = l.connect()
        c.exchange_instance("cam", {"command": "start"}); time.sleep(6)
        check(runs(l.status()), "one that does is fine")


def missing_script():
    not_there = lambda s: s["state"] == "degraded" and s["reason"] == "ScriptNotLoaded"
    with Line("--script is not there", "--script=missing.cpp") as l:
        l.until("up, not inspecting", not_there, 60)
        l.connect().compile_and_load(str(l.proj / "inspect.cpp"), timeout=120); l.until("repaired in place", runs, 10)
        check(not l.deaths(), "by the same backend")
    with Line("the script of project.json is not there", edit=lambda p: (p / "inspect.cpp").unlink()) as l:
        l.until("up, not inspecting", not_there, 60)

    def nothing(p):
        (p / "inspect.cpp").unlink(); f = p / "project.json"; j = json.loads(f.read_text("utf-8")); del j["script"]; f.write_text(json.dumps(j), "utf-8")
    with Line("no script was asked for", edit=nothing) as l:
        l.until("open only: healthy", lambda s: s["state"] == "healthy", 60)
        l.connect().call("remove_instance", {"name": "cam"})   # writes project.json
        check("script" not in json.loads((l.proj / "project.json").read_text("utf-8")), "a save does not name one")


def hang():
    with Line("an inspection hangs and holds the log") as l:
        l.until("up", runs, 120); c = l.connect(); c.set_param("hang", 1)
        t0 = time.time(); c.call("run")
        l.until("the watchdog ends the backend", lambda s: bool(l.deaths()), 40)
        d = l.deaths()
        check(bool(d) and d[0]["reason"] == "BackendExit" and d[0].get("rc", d[0].get("backend_rc")) == 0x5744, f"by itself, not the FE ({time.time() - t0:.1f} s): {d[:1]}")


def burst():
    with Line("many short commands in one go") as l:
        l.until("up", runs, 120); c = l.connect(); pid = l.status()["backend_pid"]
        for i in range(18):   # 18 x 0.5 s, all in the socket before the first one is done
            c._ws.send(json.dumps({"type": "cmd", "id": 9000 + i, "name": "exchange_instance", "args": {"name": "cam", "cmd": {"command": "sleep", "ms": 500}}}))
        time.sleep(12)
        check(l.status()["backend_pid"] == pid and not l.deaths(), "the backend lives")


try:
    for fn in (unheard, missing_script, hang, burst):
        if not only or fn.__name__ in only:
            fn()
except Exception as e:  # noqa: BLE001
    import traceback; traceback.print_exc(); fails.append(f"aborted: {e}")
finally:
    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(x.split("; fe-status")[0] for x in fails))
    if fails or "-k" in sys.argv:
        print("kept", TMP)
    else:
        shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if fails else 0)
