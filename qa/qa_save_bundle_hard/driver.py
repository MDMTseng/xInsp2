"""qa_save_bundle_hard: a replay that cannot have had the recorded conditions is never
reported as reproduced, and it never touches what the live plugins touch.

Live: a param tuned while frames flow, the def of a machine capability provider changed, a
plugin rebuilt with the same def, an instance renamed, and the project closed in the middle
of the stream. Then tools/xi_repro.py, with the production environment variables still set:

  1. `main`: no frame differs, and none that overlapped a change counts as reproduced
  2. the gateway (plugin.json external) is never created, also when a workflow used it
  3. a rebuilt plugin: cannot reproduce; allowed = the same code, but not a reproduction
     a plugin that does not declare external: not created, unless --allow-undeclared
  4. a def the plugin does not take, and a frame file that cannot be parsed: cannot
     reproduce, and the frames after it are not credited with its result
  5. the config never came for some frames (as after a close at the wrong moment): opening the
     project again takes it from the history, and it is the same one

Run:  python qa/qa_save_bundle_hard/driver.py   (needs build/Release + toolbox)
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
from ports import free_port, backend_exe  # noqa: E402
from backends import iso_tempdir, connect  # noqa: E402

PORT = int(os.environ.get("PORT", "0")) or free_port()


def records(bundle: Path) -> list[dict]:
    return [json.loads(x) for x in (bundle / "records.jsonl").read_text(encoding="utf-8").splitlines()]


def take(c, results: list[dict], seconds: float) -> None:
    end = time.time() + seconds
    while time.time() < end:
        try:
            ev = c._inbox_events.get(timeout=0.05)
        except queue.Empty:
            continue
        if ev.get("name") == "run_result":
            results.append(ev["data"])


def variant(bundle: Path, dst: Path, change) -> Path:
    """A copy whose records went through `change(list) -> list`."""
    shutil.copytree(bundle, dst)
    (dst / "records.jsonl").write_text("".join(json.dumps(r, separators=(",", ":")) + "\n" for r in change(records(dst))), encoding="utf-8")
    return dst


def put(bundle: Path, kind: str, ext: str, data: bytes) -> str:
    h = hashlib.sha256(data).hexdigest()
    (bundle / kind / (h + ext)).write_bytes(data)
    return h


def main() -> int:
    if not backend_exe().exists():
        print("SKIP: backend not built"); return 0
    tmp = Path(tempfile.mkdtemp(prefix="xi_qa_bundle_hard-"))
    proj, machine, bundle, line = tmp / "project", tmp / "machine", tmp / "bundle", tmp / "line.txt"
    shutil.copytree(ROOT, proj, ignore=shutil.ignore_patterns("*.log", "__pycache__", "driver.py", "build"))
    machine.mkdir()
    env = dict(os.environ, XINSP2_AUTOLOAD_LIB="1", XINSP2_MACHINE_DIR=str(machine))
    env["TEMP"] = env["TMP"] = env["TMPDIR"] = str(iso_tempdir("xi_save_bundle_hard_iso"))

    def repro(b: Path, *args: str) -> tuple[int, dict, list[dict]]:
        out = tmp / "out"
        shutil.rmtree(out, ignore_errors=True)
        p = subprocess.run([sys.executable, str(REPO / "tools" / "xi_repro.py"), str(b), "--out", str(out),
                            "--backend-exe", str(backend_exe()), *args],
                           capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900, env=env)
        found = list(out.glob("repro-*.json"))
        assert found, f"no report: {p.stdout}\n{p.stderr}"
        rep = json.loads(found[0].read_text(encoding="utf-8"))
        s = rep["summary"]
        print(f"  xi_repro {' '.join(args)}: exit {p.returncode}, "
              f"{ {k: v for k, v in s.items() if v} }")
        return p.returncode, rep, [json.loads(x) for x in (out / rep["frames_file"]).read_text(encoding="utf-8").splitlines()]

    log = open(tmp / "backend.log", "w", encoding="utf-8")
    proc = subprocess.Popen([str(backend_exe()), f"--port={PORT}", f"--machine-dir={machine}"],
                            stdout=log, stderr=subprocess.STDOUT, cwd=str(REPO), env=env)
    live: list[dict] = []
    ok = False
    try:
        c = connect(PORT)
        assert c, "no connect"
        c.open_project(str(proj), timeout=300)
        c.compile_and_load(str(proj / "inspect.cpp"), timeout=300)
        c.call("set_instance_def", {"name": "gw", "def": {"line": line.as_posix()}})
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(bundle), "bundle_queue": 2000}})
        cam = lambda what: c.call("exchange_instance", {"name": "cam", "cmd": {"command": what}})
        gen = lambda w: {x["name"]: x["wf_gen"] for x in c.call("list_workflows")["workflows"]}[w]

        def overlap(limit: int) -> None:
            """A run of `main` begins with the old limit and ends with the new one, whatever the timing."""
            c.set_param("wait_for", limit)
            end, seen = time.time() + 30, 0
            while seen < 2:                      # running, and still running long after any other run ended
                lanes = next(w for w in c.call("list_workflows")["workflows"] if w["name"] == "main")["lanes"]
                seen = seen + 1 if sum(x["running"] for x in lanes) else 0
                assert time.time() < end, "no run of main waits"
                take(c, live, 0.25)
            c.set_param("limit", limit)
            c.set_param("wait_for", -1)

        cam("start")
        for i in range(5):                       # frames keep flowing: some runs overlap a change
            take(c, live, 0.31)
            (overlap if i == 2 else lambda v: c.set_param("limit", v))(40 + 10 * i)
        g = gen("main")
        c.call("set_instance_def", {"name": "@auto:imgcodec", "def": {"quality": 70}})
        assert gen("main") > g, "a changed provider is another config"
        take(c, live, 0.3)
        g = gen("aux")
        c.call("recompile_project_plugin", {"plugin": "scale"}, timeout=300)
        assert gen("aux") > g, "a rebuilt plugin is another config, also with the same def"
        take(c, live, 0.3)
        c.call("rename_instance", {"name": "det", "new_name": "det2"})
        take(c, live, 0.3)
        c.call("close_project")                  # in the middle of the stream
        take(c, live, 1.0)
        c.close()
        proc.terminate(); proc.wait(timeout=15)

        # --- what was recorded: every result up to the close, and it says it is complete -------
        rs = records(bundle)
        frames = [r for r in rs if r["type"] == "frame"]
        key = lambda d: (d["workflow"], d["prov"]["wf_seq"], d["code"])
        missing = {key(r) for r in live} - {key(r["result"]) for r in frames}
        assert not missing, f"results without a record: {sorted(missing)[:5]}"
        assert rs[-1]["type"] == "end" and rs[-1]["complete"] and not any(r["type"] == "lost" for r in rs), rs[-1]
        configs = {h: json.loads((bundle / "configs" / (h + ".json")).read_text(encoding="utf-8"))
                   for h in dict.fromkeys(r["config"] for r in frames if "config" in r)}
        why = {r["seq"]: (r["skip"], r.get("note")) for r in frames if r.get("skip") in ("no_config", "config_pending", "write_failed")}
        assert not why, f"{len(why)} frames without a config: {sorted(set(why.values()), key=str)}"
        names = [{t["name"]: t["def"] for t in x["targets"]} for x in configs.values()]
        twice = [sorted(n) for n in names if "det" in n and "det2" in n]
        assert not twice, f"a config has the renamed instance under both names: {twice}"
        neither = [sorted(n) for n in names if "det" not in n and "det2" not in n]
        assert not neither, f"a config without the renamed instance: {neither}"
        assert "det2" in names[-1], f"the last config is from before the rename: {sorted(names[-1])}"
        assert len({n["@auto:imgcodec"] for n in names}) == 2, "both defs of the machine provider"
        builds = {p["dll_sha256"] for x in configs.values() for p in x["plugins"] if p["name"] == "scale"}
        assert len(builds) == 2 and "" not in builds, f"both builds of scale: {builds}"
        said = {(p["name"], p.get("external")) for x in configs.values() for p in x["plugins"]}
        assert {("line_gw", True), ("scale", False)} <= said, f"what in-project plugins declare: {said}"
        assert len(line.read_text().splitlines()) == 1
        print(f"{len(frames)} records, {len(configs)} configs")

        # --- 1. overlapping runs --------------------------------------------------------------
        code, rep, out = repro(bundle, "--workflow", "main")
        changes = [r for r in rs if r["type"] == "config" and "main" in r.get("wf_gens", {})]
        overlapped = {f["seq"] for f in frames if f["result"]["workflow"] == "main" and any(
            f["result"]["prov"]["wf_gen"] < x["wf_gens"]["main"] and f["seq"] >= x["began_seq"] for x in changes)}
        good = {f["seq"] for f in out if f["status"] == "reproduced"}
        # A frame still waiting for the saver when the project closed: its record says so.
        skipped = {f["seq"] for f in frames if "skip" in f and f["result"]["workflow"] == "main"}
        after = {f["seq"] for f in frames if f["result"]["code"] == -901}
        assert code == 3 and not rep["summary"]["differs"], rep["summary"]
        assert good and overlapped and len(skipped) < 10 and not (good & overlapped), (len(good), len(overlapped))
        assert after and not (good & after), "det is gone here, so nothing shows that the replay is the recorded run"
        assert len(good) == len(out) - len(overlapped | after | skipped), rep["summary"]
        print(f"  {len(overlapped)} runs overlapped a change, {len(after)} ran without det")

        # --- 2. real equipment ----------------------------------------------------------------
        assert len(line.read_text().splitlines()) == 1, "the replay connected to the line"
        used = variant(bundle, tmp / "gw", lambda rs_: [
            {**r, "used": r["used"] + ["gw"]} if r["type"] == "uses" and r["workflow"] == "main" else r for r in rs_])
        code, rep, _ = repro(used, "--workflow", "main", "--limit", "2", "--project", str(proj), "--allow-plugin-mismatch")
        assert code == 3 and not rep["summary"]["reproduced"] and "gw (line_gw)" in str(rep["summary"]["reasons"]), rep["summary"]
        assert len(line.read_text().splitlines()) == 1, "the replay connected to the line"
        code, rep, _ = repro(used, "--workflow", "main", "--limit", "2", "--project", str(proj), "--allow-plugin-mismatch",
                             "--create", "gw")
        assert code == 3 and rep["summary"]["same_code_unverified"] == 2, rep["summary"]
        assert len(line.read_text().splitlines()) > 1, "--create runs the real one"

        # --- 3. the rebuilt plugin --------------------------------------------------------------
        code, rep, _ = repro(bundle, "--workflow", "aux", "--limit", "3", "--project", str(proj))
        assert code == 3 and rep["summary"]["cannot_reproduce"] == 3 and "scale: DLL" in str(rep["summary"]["reasons"]), rep["summary"]
        code, rep, _ = repro(bundle, "--workflow", "aux", "--limit", "3", "--project", str(proj), "--allow-plugin-mismatch")
        assert code == 3 and rep["summary"]["same_code_unverified"] == 3, rep["summary"]

        def undeclared(rs_):
            new = {}
            for h, x in configs.items():
                for p in (x := json.loads(json.dumps(x)))["plugins"]:
                    if p["name"] == "scale":
                        p.pop("external", None)
                new[h] = put(tmp / "silent", "configs", ".json", json.dumps(x).encode())
            return [{**r, "config": new[r["config"]]} if "config" in r and r["type"] == "frame" else r for r in rs_]

        old = tmp / "old_project"
        shutil.copytree(proj, old)
        f = old / "plugins" / "scale" / "plugin.json"
        f.write_text(json.dumps({k: v for k, v in json.loads(f.read_text(encoding="utf-8")).items() if k != "external"}))
        silent = variant(bundle, tmp / "silent", undeclared)
        args = ("--workflow", "aux", "--limit", "3", "--project", str(old), "--allow-plugin-mismatch")
        code, rep, _ = repro(silent, *args)
        assert code == 3 and rep["summary"]["cannot_reproduce"] == 3 and "scale (scale)" in str(rep["summary"]["reasons"]), rep["summary"]
        assert rep["undeclared_plugins"] == ["scale"], rep["undeclared_plugins"]
        code, rep, _ = repro(silent, *args, "--allow-undeclared", "scale")
        assert code == 3 and rep["summary"]["same_code_unverified"] == 3, rep["summary"]
        assert "does not declare external" in str(rep["summary"]["unverified"]), rep["summary"]

        # --- 4. a def that does not take, a frame that cannot be replayed -------------------------
        mains = [r for r in frames if r["result"]["workflow"] == "main" and r["seq"] not in overlapped]
        first = mains[0]["config"]

        def strange_def(rs_):
            cfg = json.loads(json.dumps(configs[first]))
            det = next(t for t in cfg["targets"] if t["name"] == "det")
            d = json.loads((bundle / "defs" / (det["def"] + ".json")).read_text())
            det["def"] = put(tmp / "strange", "defs", ".json", json.dumps({**d, "no_such_setting": 1}).encode())
            h = put(tmp / "strange", "configs", ".json", json.dumps(cfg).encode())
            return [{**r, "config": h} if r.get("config") == first else r for r in rs_]

        code, rep, _ = repro(variant(bundle, tmp / "strange", strange_def), "--workflow", "main", "--limit", "2")
        assert code == 3 and "det runs with another no_such_setting" in str(rep["summary"]["reasons"]), rep["summary"]

        of_first = [r for r in mains if r.get("config") == first][:4]

        def bad_file(rs_):
            raw = next((bundle / "frames").glob(of_first[1]["frame"] + ".xex1*")).read_bytes()   # raw or compressed
            h = put(tmp / "bad", "frames", ".xex1", raw[:len(raw) // 2])   # its name fits its bytes
            return [{**r, "frame": h} if r.get("seq") == of_first[1]["seq"] else r for r in rs_]

        _, _, out = repro(variant(bundle, tmp / "bad", bad_file), "--workflow", "main", "--limit", "12")
        by_seq = {f["seq"]: f for f in out}
        assert by_seq[of_first[1]["seq"]]["status"] == "cannot_reproduce", by_seq[of_first[1]["seq"]]
        assert [by_seq[r["seq"]]["status"] for r in (of_first[0], *of_first[2:])] == ["reproduced"] * 3

        # --- 5. configs that never came are in the history -----------------------------------------
        def forgotten(rs_):
            return [{**{k: v for k, v in r.items() if k != "config"}, "skip": "config_pending"}
                    if r["type"] == "frame" and "config" in r else r for r in rs_]

        late = variant(bundle, tmp / "late", forgotten)
        for f in (late / "configs").iterdir():
            f.unlink()
        proc = subprocess.Popen([str(backend_exe()), f"--port={PORT}", f"--machine-dir={machine}"],
                                stdout=log, stderr=subprocess.STDOUT, cwd=str(REPO), env=env)
        c = connect(PORT)
        assert c, "no connect"
        c.open_project(str(proj), timeout=300)
        c.call("set_instance_def", {"name": "rec", "def": {"enabled": True, "bundle_dir": str(late)}})
        end = time.time() + 60
        while True:
            st = c.call("exchange_instance", {"name": "rec", "cmd": {"command": "bundle_status"}})["bundle"]
            if st["active"] and not st["config_pending"]:
                break
            assert time.time() < end, f"not resolved: {st}"
            time.sleep(0.5)
        c.call("close_project")
        c.close()
        proc.terminate(); proc.wait(timeout=15)
        got = {(r["workflow"], r["wf_gen"]): r for r in records(late) if r["type"] == "resolved"}
        want = {(r["result"]["workflow"], r["result"]["prov"]["wf_gen"]): r["config"] for r in frames if "config" in r}
        assert got.keys() == want.keys() and all("config" in r for r in got.values()), (sorted(got), sorted(want))
        for k, h in want.items():
            x, y = configs[h], json.loads((late / "configs" / (got[k]["config"] + ".json")).read_text(encoding="utf-8"))
            dlls = [{p["name"]: p["dll_sha256"] for p in z["plugins"]} for z in (x, y)]
            assert (x["script"], x["targets"], dlls[0]) == (y["script"], y["targets"], dlls[1]), f"another config for {k}"
        code, rep, out = repro(late, "--workflow", "main", "--limit", "12")
        assert not rep["summary"]["differs"] and rep["summary"]["reproduced"] > 5, rep["summary"]
        ok = True
        print("VERDICT: PASS: no false reproduction, and nothing outside the temporary folder was touched")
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
