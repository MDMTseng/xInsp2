"""qa_save_bundle — P4b acceptance: saved frames + config snapshot + script version, run
offline, give the same code for every frame.

Records (one live backend, its own machine directory): two workflows on one camera, OK and
NG frames, a machine override on `det`, a def change while frames flow and a param change,
so the bundle spans several generations of both workflows. Then tools/xi_repro.py:

  1. every frame reproduced (exit 0); live project and machine directory untouched
  2. a tampered def / image: refused by the hash check; with that off nothing that used
     the changed file counts as reproduced; the same code with another message is
     reproduced, but reported and not exit 0
  3. a torn last record is reported; another plugin DLL = cannot reproduce
  4. overload: frames skipped, counted in bundle_status and in the instance's health,
     recorded as skipped; the inspection itself drops nothing
  5. less free disk than the floor: nothing is saved, health and counter say so, and the
     bundle does not claim to be complete
  6. frames are compressed afterwards and still reproduce; OK frames kept as JPEG never count
     as reproduced, NG frames of the same recording do

Run:  python qa/qa_save_bundle/driver.py   (needs build/Release + toolbox)
"""
from __future__ import annotations
import hashlib
import json
import os
import queue
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(ROOT.parent / "lib"))
sys.path.insert(0, str(REPO / "tools"))
from ports import free_port, backend_exe  # noqa: E402
from backends import iso_tempdir, connect  # noqa: E402

PORT = int(os.environ.get("PORT", "0")) or free_port()
OVERRIDE, PROJECT_THR = 90, 128


def digest(folder: Path) -> dict:
    return {p.relative_to(folder).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in folder.rglob("*") if p.is_file() and p.name != "history.lock"}


def records(bundle: Path) -> list[dict]:
    return [r for r in map(json.loads, (bundle / "records.jsonl").read_text(encoding="utf-8").splitlines())
            if r["type"] == "frame"]


def take(c, results: list[dict], seconds: float) -> None:
    end = time.time() + seconds
    while time.time() < end:
        try:
            ev = c._inbox_events.get(timeout=0.1)
        except queue.Empty:
            continue
        if ev.get("name") == "run_result":
            results.append(ev["data"])


def idle(c, results: list[dict]) -> None:
    """Until every queued frame has run."""
    n = -1
    while n != len(results):
        n = len(results)
        take(c, results, 1.5)


def settle(c) -> dict:
    for _ in range(300):
        st = c.exchange_instance("rec", {"command": "bundle_status"})["bundle"]
        if not st["queued"]:
            return st
        time.sleep(0.1)
    raise AssertionError(f"the saver does not finish: {st}")


def compressed(c) -> dict:
    """Until the compressor has nothing left. It waits for a quiet machine, so on a busy one
    some frames stay raw: the checks below hold for any mix."""
    for _ in range(100):
        st = c.exchange_instance("rec", {"command": "bundle_status"})["bundle"]
        if not st["compress_waiting"]:
            break
        time.sleep(0.2)
    if st["compress_waiting"]:
        print(f"  the machine is busy: {st['compress_waiting']} frames stay raw")
        assert st["compress_paused"] or st["compressed"], st
    return st


def kinds(bundle: Path) -> dict[str, str]:
    """frame -> how it is stored"""
    return {p.name[:64]: p.suffix for p in sorted((bundle / "frames").iterdir(), reverse=True)}


def repro(bundle: Path, out: Path, *args: str) -> tuple[int, dict]:
    shutil.rmtree(out, ignore_errors=True)
    p = subprocess.run([sys.executable, str(REPO / "tools" / "xi_repro.py"), str(bundle), "--out", str(out),
                        "--backend-exe", str(backend_exe()), *args],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    found = list(out.glob("repro-*.json"))
    assert found, f"no report: {p.stdout}\n{p.stderr}"
    rep = json.loads(found[0].read_text(encoding="utf-8"))
    rep["frames"] = [json.loads(x) for x in (out / rep["frames_file"]).read_text(encoding="utf-8").splitlines()]
    print(f"  xi_repro {' '.join(args)}: exit {p.returncode}, {rep['summary']}")
    return p.returncode, rep


def rewrite(bundle: Path, kind: str, name: str, ext: str, change) -> None:
    f = bundle / kind / (name + ext)
    data = change(f.read_bytes())
    assert data != f.read_bytes(), "tampering changed nothing"
    f.write_bytes(data)


def main() -> int:
    if not backend_exe().exists():
        print("SKIP: backend not built"); return 0
    tmp = Path(tempfile.mkdtemp(prefix="xi_qa_bundle-"))
    proj, machine, bundle, flood = tmp / "project", tmp / "machine", tmp / "bundle", tmp / "flood"
    shutil.copytree(ROOT, proj, ignore=shutil.ignore_patterns("*.log", "__pycache__", "driver.py"))
    machine.mkdir()
    env = dict(os.environ)
    env["TEMP"] = env["TMP"] = env["TMPDIR"] = str(iso_tempdir("xi_save_bundle_iso"))
    log = open(tmp / "backend.log", "w", encoding="utf-8")
    proc = subprocess.Popen([str(backend_exe()), f"--port={PORT}", f"--machine-dir={machine}"],
                            stdout=log, stderr=subprocess.STDOUT, cwd=str(REPO), env=env)
    live: list[dict] = []
    ok = False
    try:
        c = connect(PORT)
        assert c, "no connect"
        c.open_project(str(proj))
        c.compile_and_load(str(proj / "inspect.cpp"), timeout=300)
        # The machine value wins over the project's threshold in every run below.
        c.call("set_instance_def", {"name": "det", "def": {"threshold": OVERRIDE}, "layer": "machine"})
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(bundle), "bundle_queue": 1000}})
        cam = lambda what: c.call("exchange_instance", {"name": "cam", "cmd": {"command": what}})

        cam("start")
        take(c, live, 1.5)
        det = c.call("get_instance_def", {"name": "det"})
        det = det.get("def", det)
        c.call("set_instance_def", {"name": "det", "def": {**det, "min_area": 60}})   # frames keep flowing
        take(c, live, 1.5)
        cam("stop")
        take(c, live, 0.5)
        c.set_param("limit", 90)
        cam("start")
        take(c, live, 1.5)
        cam("stop")
        idle(c, live)
        st = settle(c)
        print(f"recorded: {st}")
        assert st["active"] and not st["error"] and not st["skipped"], st
        st = compressed(c)
        assert not st["compress_error"], st

        # --- overload: big frames, room for one ---------------------------------------
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(flood), "bundle_queue": 1}})
        c.call("exchange_instance", {"name": "cam", "cmd": {"command": "set_resolution", "width": 2000, "height": 1500}})
        c.call("exchange_instance", {"name": "cam", "cmd": {"command": "set_fps", "value": 60}})
        many: list[dict] = []
        cam("start")
        degraded = False
        for _ in range(12):
            take(c, many, 0.25)
            row = next(x for x in c.call("get_health")["components"] if x.get("name") == "rec")
            degraded = degraded or row.get("reason_code") == "bundle_overload"
        cam("stop")
        idle(c, many)
        st = settle(c)
        print(f"overload: {st}")
        over = records(flood)
        assert st["skipped_by"].get("overload", 0) > 0 and degraded, (st, degraded)
        assert sum(r.get("skip") == "overload" for r in over) == st["skipped_by"]["overload"]
        assert len(over) == len(many) and not any(r["class"] == "dropped" for r in many), "the saver held the line up"
        take(c, many, 4.5)
        row = next(x for x in c.call("get_health")["components"] if x.get("name") == "rec")
        assert row.get("reason_code", "") == "", row   # caught up again

        # --- OK as JPEG, NG lossless -----------------------------------------------------
        jpeg, some = tmp / "jpeg", []
        c.call("exchange_instance", {"name": "cam", "cmd": {"command": "set_resolution", "width": 400, "height": 300}})
        c.call("exchange_instance", {"name": "cam", "cmd": {"command": "set_fps", "value": 10}})
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(jpeg), "bundle_queue": 1000,
                                                           "bundle_compress_ok": "jpeg:80"}})
        cam("start")
        take(c, some, 2.5)
        cam("stop")
        idle(c, some)
        settle(c)
        print(f"jpeg: {compressed(c)}")
        kept = c.call("get_instance_def", {"name": "rec"})
        assert (kept.get("def", kept))["bundle_compress_ok"] == "jpeg:80", kept

        # --- less free than the floor ---------------------------------------------------
        full, some = tmp / "full", []
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(full), "bundle_min_free_mb": 10**9}})
        time.sleep(1.5)
        cam("start")
        take(c, some, 1.0)
        cam("stop")
        idle(c, some)
        st = settle(c)
        row = next(x for x in c.call("get_health")["components"] if x.get("name") == "rec")
        print(f"low disk: {st}")
        assert some and st["low_disk"] and st["skipped_by"]["low_disk"] == len(some), (st, len(some))
        assert row.get("reason_code") == "bundle_low_disk" and not list((full / "frames").iterdir()), row
        assert 0 < st["max_bytes"] <= 50 << 30, st   # a limit without being asked for
        c.call("set_instance_def", {"name": "rec", "def": {"bundle_dir": "", "bundle_min_free_mb": 0}})
        end = [json.loads(x) for x in (full / "records.jsonl").read_text(encoding="utf-8").splitlines()] \
            if settle(c) and not time.sleep(1.5) else []
        assert end[-1]["type"] == "end" and not end[-1]["complete"], end[-1]
        c.call("close_project")
        c.close()
        proc.terminate(); proc.wait(timeout=15)

        # --- what was recorded ----------------------------------------------------------
        recs = records(bundle)
        truth = {(r["workflow"], r["prov"]["wf_seq"]): r["code"] for r in live}
        saved = {(r["result"]["workflow"], r["result"]["prov"]["wf_seq"]): r["result"]["code"] for r in recs}
        assert saved == truth and len(recs) == len(live), f"{len(saved)} saved, {len(truth)} live"
        for wf, gens in (("area", 2), ("main", 2)):
            of = [r["result"] for r in recs if r["result"]["workflow"] == wf]
            codes = [r["code"] for r in of]
            assert any(x > 0 for x in codes) and any(x < 0 for x in codes), f"{wf}: needs OK and NG, got {codes}"
            assert len({r["prov"]["wf_gen"] for r in of}) >= gens, f"{wf}: one generation only"
        files = kinds(bundle)
        assert all(x in (".xex1", ".xex1z") for x in files.values()), files
        assert len(files) < len(recs), "workflows that share a frame store it once"
        configs = {r["config"] for r in recs}
        first = json.loads((bundle / "configs" / (recs[0]["config"] + ".json")).read_text(encoding="utf-8"))
        det_hash = next(t["def"] for t in first["targets"] if t["name"] == "det")
        assert json.loads((bundle / "defs" / (det_hash + ".json")).read_text())["threshold"] == OVERRIDE
        print(f"{len(recs)} records, {len(files)} frames, {len(configs)} configs")

        # --- 1. reproduce ---------------------------------------------------------------
        types = [json.loads(x)["type"] for x in (bundle / "records.jsonl").read_text(encoding="utf-8").splitlines()]
        assert types[0] == "begin" and types[-1] == "end" and "lost" not in types, types
        before = digest(proj), digest(machine), digest(bundle)
        code, rep = repro(bundle, tmp / "out")
        assert code == 0 and rep["summary"]["reproduced"] == len(recs), rep["summary"]
        assert (digest(proj), digest(machine), digest(bundle)) == before, "the reproduction wrote into live folders"

        # --- 2. tampering ---------------------------------------------------------------
        area = [r for r in recs if r["result"]["workflow"] == "area"]
        n = 6
        bad = tmp / "bad_def"
        shutil.copytree(bundle, bad)
        rewrite(bad, "defs", det_hash, ".json",
                lambda d: d.replace(f'"threshold":{OVERRIDE}'.encode(), f'"threshold":{PROJECT_THR}'.encode()))
        code, rep = repro(bad, tmp / "out", "--workflow", "area", "--limit", str(n))
        assert code == 3 and rep["summary"]["reproduced"] == 0 and "hash" in str(rep["summary"]["reasons"]), rep["summary"]
        code, rep = repro(bad, tmp / "out", "--workflow", "area", "--limit", str(n), "--ignore-hashes")
        assert code == 1 and rep["summary"]["differs"] > 0 and not rep["summary"]["reproduced"], rep["summary"]

        bad = tmp / "bad_image"
        shutil.copytree(bundle, bad)
        how = files[area[2]["frame"]]
        rewrite(bad, "frames", area[2]["frame"], how, lambda d: d[:-3000] + bytes(2000) + d[-1000:])
        code, rep = repro(bad, tmp / "out", "--workflow", "area", "--limit", str(n), "--ignore-hashes")
        st2 = {f["wf_seq"]: f["status"] for f in rep["frames"]}
        seq = area[2]["result"]["prov"]["wf_seq"]
        # Compressed, a changed file does not even open.
        want = (1, "differs") if how == ".xex1" else (3, "cannot_reproduce")
        assert (code, st2.pop(seq)) == want and set(st2.values()) == {"reproduced"}, (seq, how, rep["summary"])

        bad = tmp / "other_message"
        shutil.copytree(bundle, bad)
        seq, lines = area[1]["result"]["prov"]["wf_seq"], []
        for x in map(json.loads, (bad / "records.jsonl").read_text(encoding="utf-8").splitlines()):
            if x["type"] == "frame" and (x["result"]["workflow"], x["result"]["prov"]["wf_seq"]) == ("area", seq):
                x["result"]["msg"] = "scratch at 10,20"
            lines.append(json.dumps(x) + "\n")
        (bad / "records.jsonl").write_text("".join(lines), encoding="utf-8", newline="")
        for flag, want in ((), 1), (("--ignore-details",), 0):
            code, rep = repro(bad, tmp / "out", "--workflow", "area", *flag)
            said = {f["wf_seq"]: f["details"]["msg"] for f in rep["frames"] if f["details"]}
            s = rep["summary"]
            assert (code, s["reproduced_details_differ"]) == (want, 1) and s["reproduced"] == s["frames"], (code, s)
            assert list(said) == [seq] and said[seq] == ["scratch at 10,20", area[1]["result"]["msg"]], said

        code, rep = repro(flood, tmp / "out", "--workflow", "main", "--limit", "3")
        assert code == 3 and "could not keep up" in str(rep["summary"]["reasons"]), rep["summary"]

        # --- 6. lossy frames --------------------------------------------------------------
        how, jrecs = kinds(jpeg), records(jpeg)
        code, rep = repro(jpeg, tmp / "out")
        wrong = [(f["status"], how[f["frame"]]) for f in rep["frames"]
                 if (how[f["frame"]] == ".xex1j") == (f["status"] == "reproduced") or f["status"] == "differs"]
        assert not wrong and len(rep["frames"]) == len(jrecs), (wrong, rep["summary"])
        ng = {r["frame"] for r in jrecs if r["result"]["class"] != "ok"}
        said = {r["frame"] for r in map(json.loads, (jpeg / "records.jsonl").read_text(encoding="utf-8").splitlines())
                if r["type"] == "lossy"}
        lossy = {h for h, x in how.items() if x == ".xex1j"}
        assert not ng & lossy and lossy <= said, "an NG frame kept as JPEG, or a JPEG frame without its record"
        assert code == (3 if lossy else 0) and (not lossy or "JPEG" in str(rep["summary"])), rep["summary"]
        print(f"  {len(lossy)} of {len(how)} frames are JPEG")

        # --- 3. a torn record, another DLL -----------------------------------------------
        bad = tmp / "torn"
        shutil.copytree(bundle, bad)
        with open(bad / "records.jsonl", "ab") as f:
            f.write(b'{"type":"frame","boot_id":"ab')
        name = recs[0]["config"]
        cfg = json.loads((bad / "configs" / (name + ".json")).read_text(encoding="utf-8"))
        for p in cfg["plugins"]:
            if p["name"] == "blob_analysis":
                p["dll_sha256"] = "0" * 64
        raw = json.dumps(cfg).encode()
        other = hashlib.sha256(raw).hexdigest()
        (bad / "configs" / (other + ".json")).write_bytes(raw)
        log_ = (bad / "records.jsonl").read_bytes().replace(name.encode(), other.encode())
        (bad / "records.jsonl").write_bytes(log_)
        code, rep = repro(bad, tmp / "out", "--workflow", "area", "--limit", "2")
        assert code == 3 and rep["summary"]["torn_records"] and "DLL differs" in str(rep["summary"]["reasons"]), rep["summary"]
        ok = True
        print("VERDICT: PASS: every saved frame reproduced offline; tampering, torn data and overload are reported")
        return 0
    finally:
        if proc.poll() is None:
            proc.kill(); proc.wait()
        log.close()
        if ok:
            shutil.rmtree(tmp, ignore_errors=True)
        else:
            print(f"VERDICT: FAIL: see {tmp}")


if __name__ == "__main__":
    try:
        sys.exit(main())
    except AssertionError as e:
        print(f"assertion: {e}")
        sys.exit(1)
