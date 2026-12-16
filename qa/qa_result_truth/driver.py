"""
qa_result_truth — a result must not look good when a plugin failed or an output was
not delivered.

  1. fail closed: use(x).process() on a missing / crashed / quarantined / door-less /
     sink instance, and on a door that failed hard, is a fault pack that names the
     instance and the reason. A door that ran and had nothing to say is a pack without
     entries; an empty input stays empty.
  2. undelivered outputs: a sink that refused, crashed or is missing is named in
     `undelivered` of that run's run_result (verdict unchanged) and counted in
     get_health.
  3. order: a project whose outputs run in completion order on several workers is
     warned about at open, once per lane.
  4. watchdog: waiting for an earlier frame does not count; an output that hangs trips
     it, and the trip names the output.

Run:  python qa/qa_result_truth/driver.py   (backend built)
"""
from __future__ import annotations
import json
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

WD_MS = 700
WATCHDOG_EXIT_CODE = 0x5744 if os.name == "nt" else (0x5744 & 0xFF)
fails: list[str] = []


def check(ok, what) -> None:
    print(("ok   " if ok else "FAIL ") + what)
    if not ok:
        fails.append(what)


results: dict[int, dict] = {}


def result_of(c, run_id, timeout=20.0):
    end = time.time() + timeout
    while run_id not in results and time.time() < end:
        try:
            ev = c._inbox_events.get(timeout=max(0.05, end - time.time()))
        except Exception:  # noqa: BLE001
            break
        if ev.get("name") == "run_result":
            results[ev["data"].get("run_id")] = ev["data"]
    return results.get(run_id, {})


def run(c):
    r = result_of(c, c.call("run", {})["run_id"])
    check(r.get("code") == 1, f"the verdict is the script's own: code={r.get('code')}")
    return r


def mode(c, sink, m):
    c.exchange_instance(sink, {"command": "mode", "mode": m})


def checks(c, proc, proj: Path) -> None:
    def warnings():
        return [w for w in c.call("open_project_warnings")["warnings"] if "result_order" in w["reason"]]

    def undelivered(name):
        return next(x for x in c.call("get_health")["components"]
                    if x["kind"] == "instance" and x["name"] == name).get("undelivered")

    # --- 3: completion order warns, arrival order does not
    pj = proj / "project.json"
    good = pj.read_text(encoding="utf-8")
    bad = json.loads(good)
    bad["parallelism"]["result_order"] = "completion"
    pj.write_text(json.dumps(bad), encoding="utf-8")
    c.open_project(str(proj), timeout=300)
    w = warnings()
    check(len(w) == 1 and "out_a" in w[0]["reason"], f"completion order + sinks + 6 workers: one warning {w}")
    pj.write_text(good, encoding="utf-8")
    c.open_project(str(proj), timeout=300)
    check(not warnings(), f"arrival order: no warning {warnings()}")
    c.compile_and_load(str(proj / "inspect.cpp"), timeout=300)

    # --- 1
    want = {"op": "result", "quiet": "nothing", "absent": "empty",
            "no_such": "instance_missing/no_such/no_such/1", "crash": "instance_crashed/crash/crash/1",
            "quar": "instance_crashed/quar/quar/1", "hard": "instance_failed/hard/hard/1",
            "nodoor": "instance_no_pack_door/nodoor/nodoor/1", "out_a": "instance_is_sink/out_a/out_a/1"}
    for n in (1, 2):
        r = run(c)
        got = dict(x.split("=", 1) for x in r.get("msg", "").split(";") if x)
        for k, v in want.items():
            check(got.get(k) == v, f"run {n}: {k} -> {got.get(k)} (want {v})")
        check("undelivered" not in r, f"run {n}: everything delivered: {r.get('undelivered')}")
        want["quar"] = "instance_quarantined/quar/quar/1"
    c.set_param("probe", 0)

    # --- 2
    mode(c, "out_b", "fault")
    r = run(c)
    check(r.get("undelivered") == ["out_b"], f"refused twice, named once: {r.get('undelivered')}")
    check(undelivered("out_b") == 2 and undelivered("out_a") == 0, f"health counts them: {undelivered('out_b')}")
    mode(c, "out_b", "crash")
    mode(c, "out_a", "fault")
    r = run(c)
    check(r.get("undelivered") == ["out_a", "out_b"], f"crashed + refused: {r.get('undelivered')}")
    mode(c, "out_a", "ok")
    mode(c, "out_b", "ok")
    c.set_param("ghost", 1)
    r = run(c)
    check(r.get("undelivered") == ["no_such"], f"pushed to a missing instance: {r.get('undelivered')}")
    c.set_param("ghost", 0)
    r = run(c)
    check("undelivered" not in r, f"delivered again: {r.get('undelivered')}")

    # --- 4
    mode(c, "out_a", "slow")                       # 450 ms each, in frame order: the last waits > 2 s
    ids = [c.call("run", {})["run_id"] for _ in range(6)]
    got = [result_of(c, i).get("code") for i in ids]
    check(got == [1] * 6 and proc.poll() is None, f"waiting for earlier frames is not an overrun: {got}")
    mode(c, "out_a", "hang")
    try:
        c.call("run", {})
    except Exception:  # noqa: BLE001
        pass
    try:
        rc = proc.wait(timeout=15) & 0xFFFFFFFF
    except subprocess.TimeoutExpired:
        rc = None
    check(rc == WATCHDOG_EXIT_CODE, f"a hung output trips the watchdog: rc={rc}")


def main() -> int:
    if not backend_built():
        print("SKIP: backend not built")
        return 0
    iso = iso_tempdir("xi_result_truth_iso")
    port = int(os.environ.get("PORT", "0")) or free_port()
    work = iso / f"run_{port}"
    proj, machine = work / "project", work / "machine"
    shutil.copytree(ROOT, proj, ignore=shutil.ignore_patterns("*.log", "build", "driver.py"))
    machine.mkdir()
    env = dict(os.environ, TEMP=str(iso), TMP=str(iso), TMPDIR=str(iso))
    logf = ROOT / f"backend_{port}.log"
    with open(logf, "w", encoding="utf-8") as log:
        proc = subprocess.Popen([str(backend_exe()), f"--port={port}", f"--machine-dir={machine}",
                                 f"--watchdog={WD_MS}"], stdout=log, stderr=subprocess.STDOUT, cwd=str(REPO), env=env)
        c = None
        try:
            c = connect(port)
            assert c, "no connect"
            checks(c, proc, proj)
        except Exception as e:  # noqa: BLE001
            fails.append(f"exception: {e!r}")
        finally:
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
            if c:
                try:
                    c.close()
                except Exception:  # noqa: BLE001
                    pass
    trip = [x for x in logf.read_text(encoding="utf-8", errors="replace").splitlines() if "watchdog HARD trip" in x]
    check(trip and "out_a" in trip[0], f"the trip names the output: {trip[:1]}")
    shutil.rmtree(work, ignore_errors=True)
    for f in fails:
        print("  -", f)
    print("VERDICT:", f"FAIL: {len(fails)} check(s)" if fails else "PASS")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
