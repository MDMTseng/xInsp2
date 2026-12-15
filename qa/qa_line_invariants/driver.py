"""
qa_line_invariants — what a running line promises while an operator works on it.

One numbered source, one workflow, one ordered sink, all in-project plugins built
by the backend with the documented defaults. Checks, each on its own:

  0. accounting: from outside, emitted == results + drop markers + counters, whatever
     happened to the frame (ws-protocol.md "What became of a frame").
  1. conservation: every emitted frame reaches the sink or is counted as dropped
     while set_instance_def / commit_group are sent (ws-protocol.md `run_result`:
     "one Result per trigger with no gaps").
  2. order: the ordered sink never sees an older frame after a newer one, across
     stop / start with the source still streaming.
  3. crash report: an access violation in a plugin's exchange() is an error reply
     and shows on its health row (write-a-plugin.md "After a caught crash").
  4. rename: an instance renamed away and back is `ready` again, so the workflow
     using it is not `degraded`.

Run:  python qa/qa_line_invariants/driver.py   (backend built; XINSP2_BACKEND_EXE
overrides the exe)
"""
from __future__ import annotations
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "qa" / "lib"))
from backends import backend_built, backend_exe, connect, iso_tempdir  # noqa: E402
from ports import free_port  # noqa: E402


def main() -> int:
    if not backend_built():
        print("SKIP: backend not built")
        return 0
    iso = iso_tempdir("xi_line_invariants_iso")
    port = int(os.environ.get("PORT", "0")) or free_port()
    work = iso / f"run_{port}"          # own project copy + machine dir: the fixture stays clean
    proj, machine = work / "project", work / "machine"
    shutil.copytree(ROOT, proj, ignore=shutil.ignore_patterns("*.log", "build", "driver.py"))
    machine.mkdir()
    exe = os.environ.get("XINSP2_BACKEND_EXE") or str(backend_exe())
    env = dict(os.environ, TEMP=str(iso), TMP=str(iso), TMPDIR=str(iso))
    fails: list[str] = []
    with open(ROOT / f"backend_{port}.log", "w", encoding="utf-8") as log:
        proc = subprocess.Popen([exe, f"--port={port}", f"--machine-dir={machine}"],
                                stdout=log, stderr=subprocess.STDOUT, cwd=str(REPO), env=env)
        try:
            c = connect(port)
            assert c, "no connect"
            checks(c, proj, fails)
            c.close()
        except Exception as e:  # noqa: BLE001
            fails.append(f"exception: {e!r}")
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
    shutil.rmtree(work, ignore_errors=True)
    for f in fails:
        print("  -", f)
    print("VERDICT:", f"FAIL: {len(fails)} invariant(s) broken" if fails else "PASS")
    return 1 if fails else 0


def checks(c, proj: Path, fails: list[str]) -> None:
    def status(name, command="get_status"):
        return c.exchange_instance(name, {"command": command})

    def counts():
        s = status("sink")
        return (status("cam")["emitted"], s["received"], s["disorder"],
                c.call("dispatch_stats")["dropped_lifetime"])

    def stream(work_fn):
        """Run work_fn while the source streams; (emitted, vanished, disordered)."""
        e0, r0, d0, x0 = counts()
        status("cam", "start")
        time.sleep(0.5)
        work_fn()
        time.sleep(0.5)
        status("cam", "stop")
        prev = None
        while (cur := counts()) != prev:       # until everything queued has come out
            prev = cur
            time.sleep(0.7)
        e1, r1, d1, x1 = cur
        return e1 - e0, (e1 - e0) - (r1 - r0) - (x1 - x0), d1 - d0

    c.open_project(str(proj))
    accounting(c, proj, status, fails)

    n, lost, dis = stream(lambda: None)
    print(f"baseline: {n} frames, {lost} without sink delivery or drop, {dis} out of order")
    if lost or dis or not n:
        fails.append(f"baseline is not clean: emitted={n} lost={lost} disorder={dis}")

    # Before any set_instance_def: an instance that was only opened, never reconfigured.
    c.call("rename_instance", {"name": "op", "new_name": "op2"})
    c.call("rename_instance", {"name": "op2", "new_name": "op"})
    stream(lambda: None)                       # the workflow uses the renamed instance again
    wf = next(w for w in c.call("list_workflows")["workflows"] if w["name"] == "insp")
    if wf["health"] != "ok":
        fails.append(f"after renaming op away and back the workflow is {wf['health']} ({wf['reason_code']})")

    def tune():
        for i in range(10):
            c.call("set_instance_def", {"name": "op", "def": {"thr": i}})
            time.sleep(0.1)

    def commit():
        for i in range(10):
            c.call("prepare_instance", {"name": "op", "def": {"thr": 100 + i}})
            c.call("commit_group", {"instances": ["op"]})
            time.sleep(0.1)

    for what, fn in (("set_instance_def x10", tune), ("commit_group x10", commit)):
        n, lost, dis = stream(fn)
        print(f"{what}: {n} frames, {lost} without sink delivery or drop, {dis} out of order")
        if lost:
            fails.append(f"{what}: {lost} of {n} frames vanished (no result, no drop marker)")
        if dis:
            fails.append(f"{what}: {dis} sink deliveries out of order")

    def reload():
        for _ in range(3):
            c.compile_and_load(str(proj / "inspect.cpp"), timeout=300)
            time.sleep(0.5)

    n, lost, dis = stream(reload)
    print(f"script reload x3: {n} frames, {lost} without sink delivery or drop, {dis} out of order")
    if lost:
        fails.append(f"script reload x3: {lost} of {n} frames vanished (no result, no drop marker)")
    if dis:
        fails.append(f"script reload x3: {dis} sink deliveries out of order")

    try:
        c.call("exchange_instance", {"name": "op", "cmd": {"command": "crash"}})
        fails.append("a crash in exchange() got an ok reply")
    except Exception as e:  # noqa: BLE001
        print("crash reply:", str(e)[:120])
    row = next(x for x in c.call("get_health")["components"] if x["kind"] == "instance" and x["name"] == "op")
    if row["health"] == "ok" or row["crash_count"] < 1:
        fails.append(f"a crash in exchange() is not on the health row: {row['health']}, crash_count {row['crash_count']}")
    c.call("set_instance_def", {"name": "op", "def": {"thr": 1}})


def accounting(c, proj: Path, status, fails: list[str]) -> None:
    results: list[dict] = []
    inner = c._handle_text

    def seen(m):
        if m.get("type") == "event" and m.get("name") == "run_result" and m["data"].get("source") == "cam":
            results.append(m["data"])
        inner(m)

    c._handle_text = seen
    load = lambda name: c.compile_and_load(str(proj / name), timeout=300)  # noqa: E731
    burst = lambda n: c.exchange_instance("cam", {"command": "burst", "n": n})  # noqa: E731
    other = (proj / "inspect.cpp").read_text(encoding="utf-8").replace("XI_WORKFLOW(insp", "XI_WORKFLOW(renamed")
    (proj / "other.cpp").write_text(other, encoding="utf-8")
    counters = ("not_ready_lifetime", "unrouted_lifetime", "dropped_lifetime")
    s0 = c.call("dispatch_stats")
    e0 = status("cam")["emitted"]
    burst(20)             # no script yet
    load("inspect.cpp")
    burst(300)            # more than the queue takes, and the rest is queued when its workflow goes
    load("other.cpp")
    burst(30)             # nobody subscribes
    load("inspect.cpp")
    burst(5)
    c.wait_idle(30)
    c.ping()              # every result sent before this reply has been read
    time.sleep(0.2)
    c._handle_text = inner
    s1 = c.call("dispatch_stats")
    emitted = status("cam")["emitted"] - e0
    not_ready, unrouted, dropped = (s1[k] - s0[k] for k in counters)
    markers = sum(r["class"] == "dropped" for r in results)
    ran = len(results) - markers
    why = sorted({r.get("reason_code") for r in results if r["class"] == "dropped"})
    print(f"accounting: {emitted} emitted = {ran} results + {markers} drop markers {why} "
          f"+ {not_ready} not ready + {unrouted} unrouted")
    if emitted != 355 or emitted != ran + markers + not_ready + unrouted:
        fails.append("accounting: the sum does not match")
    if (not_ready, unrouted) != (20, 30) or dropped != markers or why != ["queue_full", "workflow_not_declared"]:
        fails.append(f"accounting: a frame is counted under another name: dropped_lifetime +{dropped}")
    if len({r["trigger_id"] for r in results}) != len(results):
        fails.append("accounting: a frame has two results")


if __name__ == "__main__":
    sys.exit(main())
