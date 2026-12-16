"""
qa_production_mode: export a project, verify the bundle against it, run the bundle on a "target"
without a compiler, and try every way around production mode.

The project is put together in a temporary folder: a template asset that the export encodes
(plugins/asset_xor decodes it), a licence check (plugins/license_file), an output with
auto_enable, a package with a plet, a plugin that stands for real equipment, a plugin that sends
backend commands, and a machine folder that somebody left in the project.

Run:  python qa/qa_production_mode/driver.py      (Windows; backend + toolbox built)
"""
from __future__ import annotations
import base64, ctypes, hashlib, json, os, shutil, stat, struct, subprocess, sys, tempfile, time, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(REPO / "tools"))
sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client, ProtocolError  # noqa: E402
from ports import free_port  # noqa: E402

BACKEND = REPO / "backend" / "build" / "Release" / "xinsp-backend.exe"
TOOLBOX = REPO / "toolbox"
ENCODER = f'"{sys.executable}" "{ROOT / "xor_encode.py"}"'


def png(value: int, w=16, h=16) -> bytes:
    def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    rows = b"".join(b"\0" + bytes([value]) * w for _ in range(h))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 0, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


def pgm(value: int) -> bytes: return b"P5\n8 8\n255\n" + bytes([value]) * 64
def sha(b: bytes) -> str: return hashlib.sha256(b).hexdigest()
def template(value: int) -> dict:
    return {"schema": "xi.template/1", "image": {"$asset": "templates/a.pgm", "sha256": sha(pgm(value))}, "media_type": "image/x-portable-graymap"}


def make_project(p: Path) -> None:
    shutil.copytree(ROOT / "plugins", p / "plugins", ignore=shutil.ignore_patterns("build"))
    shutil.copytree(REPO / "qa" / "qa_source_output_switch" / "plugins" / "plc_probe", p / "plugins" / "plc_probe", ignore=shutil.ignore_patterns("build"))
    shutil.copytree(TOOLBOX / "_packages" / "example_pkg", p / "packages" / "example_pkg", ignore=shutil.ignore_patterns("build"))
    pkg = p / "packages" / "example_pkg"                  # an asset in a folder that an export leaves out otherwise
    (pkg / "examples").mkdir(); (pkg / "examples" / "ref.txt").write_text("listed")
    pj = json.loads((pkg / "package.json").read_text()); pj["assets"] = ["examples/ref.txt"]
    (pkg / "package.json").write_text(json.dumps(pj))
    shutil.copy2(ROOT / "inspect.cpp", p / "inspect.cpp")
    inst = {"vault": ("asset_xor", {}), "lic": ("license_file", {}), "line": ("line_io", {}), "plc": ("plc_probe", {}),
            "tpl": ("template_probe", {"label": "a", "template": template(100)}), "size": ("package_probe", {"min_width": 4}),
            "ctl": ("control_probe", {}), "cam": ("mock_camera", {})}
    for n, (plugin, cfg) in inst.items():
        (p / "instances" / n).mkdir(parents=True)
        (p / "instances" / n / "instance.json").write_text(json.dumps({"plugin": plugin, "config": cfg}))
    names = ["asset_xor", "license_file", "line_io", "plc_probe"]
    (p / "project.json").write_text(json.dumps({
        "name": "prod", "script": "inspect.cpp", "instances": [{"name": n, "plugin": v[0]} for n, v in inst.items()],
        "plugins": {n: {"path": n, "compile": True} for n in names}, "parallelism": {"queue_depth": 64}}))
    (p / "assets" / "templates").mkdir(parents=True)
    (p / "assets" / "templates" / "a.pgm").write_bytes(pgm(100))
    t = p / "assets" / "testsets" / "parts"; t.mkdir(parents=True)
    for i, v in enumerate((20, 90, 110, 160, 240)): (t / f"p{i}.png").write_bytes(png(v))
    (t / "testset.json").write_text(json.dumps({"schema": "xi.testset/1", "name": "parts", "items": [{"file": f"p{i}.png"} for i in range(5)]}))
    # A machine folder in the project: it arms the output, and has a token.
    m = p / "my machine"; (m / "overrides").mkdir(parents=True)
    (m / "auth.json").write_text('{"principals":[{"name":"secret-person"}]}')
    (m / "overrides" / "plc.json").write_text(json.dumps({"schema": "xi.machine-override/1", "instance": "plc", "plugin": "plc_probe",
                                                          "patch": {"auto_enable": True}, "base": {}}))


class Backend:
    def __init__(self, exe: Path, machine: Path, *args, log: Path, env=None, wait=True):
        machine.mkdir(parents=True, exist_ok=True)
        self.port, self.log = free_port(), log
        sysroot = os.environ.get("SystemRoot", r"C:\Windows")
        bare = {"SystemRoot": sysroot, "windir": sysroot, "PATH": f"{sysroot}\\System32;{sysroot}", "TEMP": str(machine.parent), "TMP": str(machine.parent),
                "LOCALAPPDATA": os.environ["LOCALAPPDATA"]}
        self.f = open(log, "a", encoding="utf-8")
        self.p = subprocess.Popen([str(exe), f"--port={self.port}", f"--machine-dir={machine}", *map(str, args)],
                                  env=bare if env is None else env, cwd=str(machine.parent), stdout=self.f, stderr=subprocess.STDOUT)
        self.c = None
        for _ in range(240):
            try: self.c = Client(url=f"ws://127.0.0.1:{self.port}/", timeout=60); self.hello = self.c.connect(); break
            except Exception:
                assert self.p.poll() is None, f"backend exited {self.p.returncode}: {self.text()[-800:]}"
                time.sleep(.25)
        assert self.c, "backend did not come up"

    def text(self): self.f.flush(); return self.log.read_text(encoding="utf-8", errors="replace")
    def __enter__(self): return self
    def __exit__(self, *_):
        try: self.c.call("shutdown", timeout=20)
        except Exception: pass
        self.c.close()
        try: self.p.wait(20)
        except Exception: self.p.kill(); self.p.wait()
        self.f.close()
    def __call__(self, cmd, **a): return self.c.call(cmd, a, timeout=300)
    def no(self, word, cmd, **a):
        try: r = self(cmd, **a)
        except ProtocolError as e:
            assert word in str(e), (cmd, word, str(e))
            return e
        raise AssertionError(f"{cmd} was not refused: {r}")
    def host(self, name): return next((x for x in self("get_health")["components"] if x["kind"] == "host" and x["name"] == name), None)
    def run(self):
        """One plain run: its result."""
        rid = self("run")["run_id"]
        end = time.time() + 20
        while time.time() < end:
            try: e = self.c._inbox_events.get(timeout=1)
            except Exception: continue
            if e.get("name") == "run_result" and e["data"].get("run_id") == rid: return e["data"]
        raise AssertionError("no result")


def wait(pred, what, s=15):
    end = time.time() + s
    while time.time() < end:
        if v := pred(): return v
        time.sleep(.1)
    raise AssertionError(f"timeout: {what}")


def tool(*args, env=None) -> tuple[int, str]:
    r = subprocess.run([sys.executable, *map(str, args)], cwd=str(REPO), capture_output=True, text=True, encoding="utf-8", errors="replace",
                       timeout=900, env={**os.environ, "PYTHONIOENCODING": "utf-8", **(env or {})})
    return r.returncode, r.stdout + r.stderr


def rmtree(p: Path):
    def again(f, path, _): os.chmod(path, stat.S_IWRITE); f(path)
    if p.exists(): shutil.rmtree(p, onerror=again)


def export(proj: Path, out: Path, *more):
    rc, txt = tool(REPO / "tools" / "export_bundle.py", proj, out, "--fps=-1", f"--asset-encoder={ENCODER}", "--encoding=test-xor-5a", *more)
    assert rc == 0, txt[-2500:]
    return json.loads((out / "deploy.json").read_text(encoding="utf-8")), txt


def check_contents(b: Path, m: dict):
    files = {p.relative_to(b).as_posix() for p in b.rglob("*") if p.is_file()}
    assert files == set(m["files"]) | {"deploy.json"}, files ^ set(m["files"])
    for f, h in m["files"].items(): assert sha((b / f).read_bytes()) == h, f
    bad = [f for f in files if f.endswith((".cpp", ".hpp", ".h", ".obj", ".pdb", ".py")) or "/build/" in f or "machine" in f]
    assert not bad, bad
    text = b"".join((b / f).read_bytes() for f in files if f.endswith(".json"))
    assert b"secret-person" not in text and b"auto_enable\": true" not in text and b"machine-override/1" not in text
    assert m["schema"] == "xi.deploy/1" and m["abi"] == 12 and m["hooks"]["license"] is True
    for need in ("project/script.dll", "project/packages/example_pkg/examples/ref.txt", "project/packages/example_pkg/plets/min_size/dist/min_size.mjs", "project/plugins/asset_xor/asset_xor.dll",
                 "project/packages/example_pkg/probe/package_probe.dll", "plugins/template_probe/xi-template_probe.dll", "plugins/imgcodec/xi-imgcodec.dll"):
        assert need in files, need
    enc = m["encoded"]["project/assets/templates/a.pgm"]
    assert enc["sha256"] == sha(pgm(100)) and (b / "project/assets/templates/a.pgm").read_bytes()[:2] != b"P5"
    assert {"name": "templates/a.pgm", "sha256": sha(pgm(100)), "size": len(pgm(100))} in m["config"]["assets"], m["config"]["assets"]
    assert m["script"]["source_hash"] and {t["name"] for t in m["config"]["targets"]} >= {"tpl", "$param:offset"}


def verify(b: Path, proj: Path, out: Path, *more):
    touch = out / "line"; touch.mkdir(parents=True, exist_ok=True)
    rc, txt = tool(REPO / "tools" / "verify_bundle.py", b, "--project", proj, "--testset", "parts", "--out", out, *more, env={"XI_QA_LINE_IO": str(touch)})
    reports = sorted(out.glob("verify-*.json"), key=lambda p: p.stat().st_mtime)
    return rc, txt, json.loads(reports[-1].read_text(encoding="utf-8")) if reports else None, (touch / "touched").exists()


def try_around(be: Backend, b: Path):
    """Everything that would bring other code in, from a client and from a plugin."""
    src = b.parent / "other"; (src / "plugins").mkdir(parents=True, exist_ok=True)
    (src / "inspect.cpp").write_text((ROOT / "inspect.cpp").read_text()); (src / "project.json").write_text('{"name":"o","script":"inspect.cpp"}')
    tries = [("compile_and_load", {"path": str(src / "inspect.cpp")}), ("compile_and_load", {"path": str(b / "project/plugins/asset_xor/asset_xor.dll")}),
             ("recompile_project_plugin", {"plugin": "asset_xor"}), ("rebuild_plugins", {}), ("rescan_plugins", {"dir": str(src)}),
             ("export_project_plugin", {"plugin": "asset_xor", "dest": str(src / "x")}), ("set_toolchain_override", {"key": "vcvars", "path": "x"}),
             ("create_project", {"folder": str(src / "n"), "name": "n"}), ("open_project", {"path": str(src)}), ("open_project", {"path": str(src), "working_copy": True}),
             ("create_instance", {"name": "n", "plugin": "expose"}), ("remove_instance", {"name": "ctl"}), ("rename_instance", {"name": "ctl", "new_name": "c2"}),
             ("save_project", {"path": str(b / "project/plugins/asset_xor/plugin.json")}), ("save_project", {"path": str(b / "project/plugins/new/plugin.json")}),
             ("save_project", {"path": str(b / "deploy.json")})]
    for cmd, args in tries:
        e = be.no("mode_refused", cmd, **args)
        assert e.data["code"] == "mode_refused" and e.data["instead"], e.data
    be.no("has no dev mode", "set_mode", mode="dev")
    cmds = [{"name": c, "args": a} for c, a in tries] + [{"name": "set_mode", "args": {"mode": "dev"}}]
    for c in cmds:
        replies = lambda: be.c.exchange_instance("ctl", {"command": "get_status"})["replies"]
        n = len(replies())
        be.c.exchange_instance("ctl", {"command": "submit", **c})
        rsp = wait(lambda: len(r := replies()) > n and r[-1], f"plugin {c['name']}")["rsp"]
        assert rsp["ok"] is False and ("mode_refused" in json.dumps(rsp) or "cannot change the mode" in rsp["error"]), (c, rsp)
    assert be("get_mode")["mode"] == "production"
    refused = be("get_mode")["refused"]
    assert {"compile_and_load", "create_instance", "open_project"} <= set(refused)
    # ... and the tries are in the audit, with who and why.
    lines = [r for r in be("audit_tail", limit=200)["records"] if r.get("cmd") == "compile_and_load" and not r.get("ok")]
    assert lines, "no audit of a refused command"


def on_target(b: Path, proj: Path, tmp: Path):
    exe, project, machine, log = b / "bin" / "xinsp-backend.exe", b / "project", tmp / "target machine", tmp / "target.log"
    start = lambda *a, **k: Backend(exe, machine, f"--project={project}", "--autostart-fps=-1", *a, log=log, **k)

    # Damaged on the way here: nothing of it runs.
    ij = project / "instances" / "size" / "instance.json"
    for f, data, word in ((b / "project/script.dll", None, "script.dll was changed"), (b / "plugins/expose/xi-expose.dll", b"", None),
                          (ij, b'{"plugin":"package_probe","config":{"min_width":999}}', "instance.json was changed")):
        if not f.exists(): continue
        good = f.read_bytes()
        f.write_bytes(good[:-1] + bytes([good[-1] ^ 1]) if data is None else data)
        with start() as be:
            h = be.host("bundle")
            assert h["health"] == "failed" and h["reason_code"] == "bundle_mismatch" and f.name in h["detail"], h
            be.no("bundle_mismatch", "open_project", path=str(project))
            be.no("no script", "run")
            assert "autostart: ready" not in be.text().rsplit("autostart: open_project", 1)[-1]
        f.write_bytes(good)

    # It runs without a compiler, its assets decoded, its outputs off.
    with start("--plugins-dir=" + str(TOOLBOX), "--aot") as be:
        assert be.hello.get("mode", "production") == "production"
        m = be("get_mode")
        assert m["locked"] and m["bundle"]["ok"] and m["license"]["state"] == "ok" and not m["bundle"]["tuned"], m
        assert be.run()["msg"] == "template 100"
        assert be.c.exchange_instance("vault", {})["decoded"] == 1
        st = be.c.exchange_instance("plc", {"command": "get_status"})
        assert st["enabled"] is False and st["blocked"] >= 1 and st["sent"] == 0, st
        assert "plugin dir ignored" in be.text() and "compiling" not in be.text()
        # What the HMI does for a package's plet.
        plet = be("get_asset", package="example_pkg", name="plets/min_size/dist/min_size.mjs", offset=0)
        assert sha(base64.b64decode(plet["bytes"])) == json.loads((b / "deploy.json").read_text(encoding="utf-8"))["files"]["project/packages/example_pkg/plets/min_size/dist/min_size.mjs"]
        assert be("get_asset", package="example_pkg", name="examples/ref.txt", offset=0)["size"] == 6
        be.no("read-only", "put_asset", package="example_pkg", name="examples/ref.txt", bytes="eA==")
        try_around(be, b)
        # Tuning: a param, a def, a new template (audited), the output of this machine.
        be("set_param", name="offset", value=5)
        be("set_instance_def", name="size", **{"def": {"min_width": 8}}); be("save_instance_config", name="size")
        be("put_asset", name="templates/a.pgm", bytes=base64.b64encode(pgm(120)).decode())
        be("set_instance_def", name="tpl", **{"def": {"label": "b", "template": template(120)}}); be("save_instance_config", name="tpl")
        be("save_project", path=str(project / "project.json"))
        be("set_instance_def", name="plc", layer="machine", **{"def": {"auto_enable": True}})
        assert be.run()["msg"] == "template 125"
        assert [r for r in be("audit_tail", limit=200)["records"] if r.get("cmd") == "put_asset" and r.get("ok")]
        be.c.exchange_instance("plc", {"command": "enable"})
    with start() as be:   # a restart keeps all that, and says what was tuned
        m = be("get_mode")
        assert m["bundle"]["ok"] and "project/assets/templates/a.pgm" in m["bundle"]["tuned"], m
        assert be.run()["msg"] == "template 125"
        assert be.c.exchange_instance("plc", {"command": "get_status"})["enabled"] is True
        be.c.exchange_instance("plc", {"command": "disable"})
        be("rollback", instance="tpl", to_gen=be("history", instance="tpl")["entries"][0]["def_gen"])
        assert be.run()["msg"] == "template 105"
        # An unload and the bundle's own script again: what a client does after a close.
        be("close_project"); be("open_project", path=str(project)); be("compile_and_load", path=str(project / "script.dll"))
        assert be.run()["msg"].startswith("template ")

    # Switched off by hand stays off over a restart, also in a bundle and against auto_enable.
    with start() as be: assert be.c.exchange_instance("plc", {"command": "get_status"})["enabled"] is False
    # A def that the plugin refuses is no damage once the bundle was opened: the rest runs.
    tj = project / "instances/tpl/instance.json"; good = tj.read_bytes()
    broken = json.loads(good); broken["config"]["template"]["image"]["sha256"] = "0" * 64; tj.write_text(json.dumps(broken))
    with start() as be:
        assert be("get_mode")["bundle"]["ok"]
        row = next(x for x in be("get_health")["components"] if x["kind"] == "instance" and x["name"] == "tpl")
        assert row["health"] == "failed" and row["reason_code"] == "asset_missing", row
        assert be.run()["msg"] == "no answer from tpl"
        assert be("get_instance_def", name="tpl")["template"]["image"]["sha256"] == "0" * 64     # kept as it was
    tj.write_bytes(good)

    # After the first open, too: code must be the exported code, and the instance set the exported one.
    pj = project / "project.json"
    for f, data, word in ((b / "project/plugins/evil/plugin.json", b'{"name":"evil"}', "not part of the bundle"), (b / "bin/extra.dll", b"x", "not part"),
                          (pj, pj.read_bytes().replace(b"script.dll", b"inspect.cpp"), "project.json"),
                          (project / "instances/more/instance.json", b'{"plugin":"expose"}', "instance 'more'"),
                          (ij, ij.read_bytes().replace(b"package_probe", b"template_probe"), "another plugin")):
        good = f.read_bytes() if f.exists() else None
        f.parent.mkdir(exist_ok=True); f.write_bytes(data)
        with start() as be: assert word in be.no("bundle_mismatch", "open_project", path=str(project)).args[0], word
        if good is None: f.unlink(); f.parent.name in ("evil", "more") and rmtree(f.parent)
        else: f.write_bytes(good)

    # A working copy may bring values back, not code.
    with start("--working-copy") as be:
        be("set_instance_def", name="size", **{"def": {"min_width": 3}})
        be("commit_working_copy")
        assert json.loads(ij.read_text())["config"]["min_width"] == 3
        # Taught again: the asset goes the same way, and the project gets it with its def.
        be("put_asset", name="templates/a.pgm", bytes=base64.b64encode(pgm(130)).decode())
        be("set_instance_def", name="tpl", **{"def": {"label": "c", "template": template(130)}})
        assert sha((project / "assets/templates/a.pgm").read_bytes()) != sha(pgm(130))
        be("commit_working_copy")
        assert (project / "assets/templates/a.pgm").read_bytes() == pgm(130) and not (project / ".xinsp_committed").exists()
        scratch = project / ".xinsp_work"
        pl = scratch / "plugins/asset_xor/plugin.json"; good = pl.read_bytes(); pl.write_bytes(good + b" ")
        assert "asset_xor/plugin.json" in be.no("mode_refused", "commit_working_copy").args[0]
        pl.write_bytes(good)
        (scratch / "inspect.cpp").write_text("x")
        be.no("inspect.cpp", "commit_working_copy")
        shutil.copytree(scratch, project / ".xinsp_committed")   # and not by a crash in the middle of it
    with start("--working-copy") as be:
        be.no("inspect.cpp", "open_project", path=str(project), working_copy=True)
    rmtree(project / ".xinsp_committed"); rmtree(project / ".xinsp_work")
    interrupted(project, start)
    return start


def interrupted(project: Path, start):
    """A commit that a power cut ended: the project is torn, the snapshot is whole. The bundle opens
    with it. And what is loaded, a working copy or such a snapshot, has the instances of the bundle."""
    work, snap, ij, pj = project / ".xinsp_work", project / ".xinsp_committed", project / "instances/size/instance.json", project / "project.json"
    for wc in (False, True):
        with start("--working-copy") as be:
            be("set_instance_def", name="size", **{"def": {"min_width": 7 + wc}})
            ctypes.windll.kernel32.CreateFileW.restype = ctypes.c_void_p
            held = ctypes.windll.kernel32.CreateFileW(str(pj), 0x80000000, 0, None, 3, 0, None)      # it cannot be written
            be.no("could not be written", "commit_working_copy")
            assert snap.exists()
            be.p.kill(); be.p.wait()
            ctypes.windll.kernel32.CloseHandle(ctypes.c_void_p(held))
        whole = (snap / "project.json").read_bytes()
        pj.write_bytes(whole[:len(whole) // 2]); ij.write_bytes(b"")
        with start(*(["--working-copy"] if wc else [])) as be:
            assert be("get_mode")["bundle"]["ok"], be("get_mode")
            assert be("get_instance_def", name="size")["min_width"] == 7 + wc and be.run()["msg"].startswith("template ")
            assert not snap.exists() and pj.read_bytes() == whole and json.loads(ij.read_text())["config"]["min_width"] == 7 + wc
    rmtree(work)
    (project / "line.log").write_text("one\n"); (project / "recipes").mkdir(); (project / "recipes/a.json").write_text("{}")
    with start("--working-copy") as be:                  # logs and recipes beside a project are normal
        with open(work / "line.log", "a") as f: f.write("two\n")
        (work / "recipes/b.json").write_text("{}"); (work / "result.csv").write_text("1")
        be("commit_working_copy"); be("discard_working_copy")
        assert (project / "line.log").read_text() == "one\ntwo\n" and (project / "recipes/b.json").exists()
        (work / "more.dll").write_text("x")
        be.no("more.dll", "commit_working_copy")
        (work / "more.dll").unlink()
        be("close_project")
    for tree in (work, snap):
        if tree == snap: shutil.copytree(work, snap)
        other = tree / "instances/size/instance.json"; good = other.read_bytes()
        for f, data, word in ((tree / "instances/more/instance.json", b'{"plugin":"expose"}', "instance 'more'"),
                              (other, good.replace(b"package_probe", b"template_probe"), "another plugin")):
            f.parent.mkdir(exist_ok=True); f.write_bytes(data)
            with start("--working-copy") as be: assert word in be.no("bundle_mismatch", "open_project", path=str(project), working_copy=True).args[0], word
            if f == other: f.write_bytes(good)
            else: rmtree(f.parent)
    rmtree(snap); rmtree(work)


def licence(b: Path, start):
    answer = b / "project/instances/lic/answer.json"
    def say(**a):
        tmp = answer.with_suffix(".tmp")
        tmp.write_text(json.dumps(a))
        for left in range(50, -1, -1):
            try: return os.replace(tmp, answer)
            except PermissionError:                      # the plugin is reading it
                if not left: raise
                time.sleep(.02)
    say(ok=True, check_again_s=1)
    with start() as be:
        assert be("get_mode")["license"]["state"] == "ok"
        be("set_timer_fps", fps=200)
        def count(name, seen={}):
            while True:
                try: e = be.c._inbox_events.get_nowait()
                except Exception: return seen
                d = e.get("data") or {}
                if e.get("name") in ("run_started", "run_result", "run_error"): seen.setdefault(e["name"], set()).add(d.get("run_id"))
        wait(lambda: len(count("")["run_result"] if "run_result" in count("") else ()) > 50, "runs")
        say(fault=True)                                  # no answer is not a no
        wait(lambda: (be.host("license") or {}).get("reason_code") == "license_no_answer", "no answer")
        assert be.host("license")["health"] == "degraded" and be("get_health")["state"] == "running"
    say(ok=True, check_again_s=1)
    with start() as be:
        be("set_timer_fps", fps=200)
        be.c.exchange_instance("cam", {"command": "start"})      # a real source, beside the ticks
        seen, dropped = {"run_started": set(), "run_result": set()}, []
        def pump():
            while True:
                try: e = be.c._inbox_events.get_nowait()
                except Exception: return seen
                if e.get("name") == "run_result" and e["data"].get("class") == "dropped": dropped.append(e["data"].get("reason_code"))
                elif e.get("name") in seen: seen[e["name"]].add(e["data"].get("run_id"))
        wait(lambda: len(pump()["run_result"]) > 50, "runs")
        say(ok=False, detail="expired yesterday", check_again_s=1)
        h = wait(lambda: (x := be.host("license"))["health"] == "failed" and x, "refusal")
        assert h["reason_code"] == "license_refused" and h["detail"] == "expired yesterday", h
        assert be("get_mode")["license"]["state"] == "refused"
        time.sleep(.3); pump()
        assert seen["run_started"] <= seen["run_result"], "a run was cut off"   # each that began, ended
        n = len(seen["run_result"]); time.sleep(.5)
        assert len(pump()["run_result"]) == n, "it still inspects"
        assert dropped and set(dropped) == {"license_refused"}, set(dropped)     # and every frame has a result
        be.no("expired yesterday", "run")
        be("set_instance_def", name="size", **{"def": {"min_width": 2}})        # tuning goes on
        be("prepare_instance", name="size", **{"def": {"min_width": 6}}); be("commit_group", instances=["size"])
        assert be("get_instance_def", name="size")["min_width"] == 6
        assert be("get_health")["state"] == "project_loaded"
        say(ok=True, check_again_s=1)
        wait(lambda: len(pump()["run_result"]) > n, "runs again")
    # The project is opened again while a timed check is out: its answer was for the one before.
    say(ok=True, check_again_s=1, delay_ms=0)
    with start() as be:
        asked = lambda: be.c.exchange_instance("lic", {"command": "get_status"})["asked"]
        say(ok=True, check_again_s=1, delay_ms=1500)
        wait(lambda: asked() > 1, "a timed check")
        say(ok=False, detail="not this one")
        be("open_project", path=str(b / "project"))
        for _ in range(15):
            lic = be("get_mode")["license"]
            assert (lic["state"], lic["detail"]) == ("refused", "not this one"), lic
            time.sleep(.1)
    say(fault=True)
    with start() as be:                                  # at the open somebody must say yes
        assert be.host("license")["reason_code"] == "license_no_answer" and be("get_mode")["license"]["state"] == "no_answer"
        be.no("license_no_answer", "run")
    answer.unlink()


def dev_box(proj: Path, tmp: Path):
    """Production mode on the dev box: the same refusals, and back."""
    log = tmp / "dev.log"
    with Backend(BACKEND, tmp / "dev machine", log=log, env=dict(os.environ)) as be:
        assert be("get_mode") == {"mode": "dev", "locked": False, "bundle": None, "license": None, "refused": {}}
        be("open_project", path=str(proj), working_copy=True)
        be("compile_and_load", path=str(proj / ".xinsp_work/inspect.cpp"))
        assert be.run()["msg"] == "template 100"
        be.no("mode must be", "set_mode", mode="x")
        m = be("set_mode", mode="production")
        assert m["mode"] == "production" and not m["locked"] and m["license"]["state"] == "ok", m
        assert be.run()["msg"] == "template 100"          # what runs, runs on
        for cmd, a in (("compile_and_load", {"path": str(proj / "inspect.cpp")}), ("recompile_project_plugin", {"plugin": "plc_probe"}),
                       ("discard_working_copy", {}), ("open_project", {"path": str(proj)}), ("create_instance", {"name": "z", "plugin": "expose"})):
            be.no("mode_refused", cmd, **a)
        be("set_instance_def", name="size", **{"def": {"min_width": 5}}); be("commit_working_copy")
        s = proj / ".xinsp_work/inspect.cpp"; good = s.read_text(); s.write_text(good + "\n//x")
        be.no("inspect.cpp", "commit_working_copy"); s.write_text(good)
        be.c.exchange_instance("ctl", {"command": "submit", "name": "set_mode", "args": {"mode": "dev"}})
        time.sleep(.5); assert be("get_mode")["mode"] == "production"
        assert be("set_mode", mode="dev")["license"] is None
        be("compile_and_load", path=str(s)); assert be.run()["msg"] == "template 100"
    rmtree(proj / ".xinsp_work")
    # Started in it, a source project does not open, and the line is not reported ready.
    with Backend(BACKEND, tmp / "dev machine", "--mode=production", f"--project={proj}", log=tmp / "dev2.log", env=dict(os.environ)) as be:
        assert be("get_mode")["mode"] == "production" and "autostart: ready" not in be.text() and "compiling" not in be.text(), be.text()[-800:]
        be("set_mode", mode="dev"); be("open_project", path=str(proj))


def main() -> int:
    if os.name != "nt": print("SKIP: Windows-only"); return 0
    for need in (BACKEND, TOOLBOX / "template_probe/xi-template_probe.dll", TOOLBOX / "imgcodec/xi-imgcodec.dll", TOOLBOX / "mock_camera/xi-mock_camera.dll", TOOLBOX / "control_probe/xi-control_probe.dll"):
        if not need.exists(): print(f"SKIP: not built: {need}"); return 0
    tmp = Path(tempfile.mkdtemp(prefix="xi qa prod "))
    step = "setup"
    try:
        proj, out = tmp / "dev" / "line one", tmp / "out" / "bundle"
        proj.mkdir(parents=True); rmtree(proj); proj.mkdir(); make_project(proj)
        def do(name, fn, *a):
            nonlocal step
            step = name; t = time.time(); r = fn(*a); print(f"  ok  {name} ({time.time() - t:.0f}s)", flush=True); return r
        m, _ = do("export", export, proj, out)
        do("contents", check_contents, out, m)
        rc, txt, rep, touched = do("verify", verify, out, proj, tmp / "v")
        assert rc == 0 and rep["counts"] == {"same": 5, "differs": 0, "not_run": 0}, txt[-2000:]
        assert not touched and set(rep["not_created"]) == {"plc", "line"}, (touched, rep["not_created"])
        assert [f["dev"]["code"] > 0 for f in rep["frames"]] == [False, False, True, True, True], rep["frames"]
        assert json.loads((out / "deploy.json").read_text(encoding="utf-8")) == m; check_contents(out, m)

        # The project moves on: another def is found although every verdict is the same.
        ij = proj / "instances/tpl/instance.json"; good = ij.read_text()
        ij.write_text(good.replace('"label": "a"', '"label": "z"'))
        rc, txt, rep, _ = do("verify: other def", verify, out, proj, tmp / "v2")
        assert rc == 1 and rep["counts"]["differs"] == 5 and "def of tpl" in rep["frames"][0]["what"], txt[-1500:]
        ij.write_text(good)
        # A frame that cannot run, and a script that wants the equipment: not verified.
        ts = proj / "assets/testsets/parts/testset.json"; tg = ts.read_text(); ts.write_text(tg.replace("p4.png", "p9.png"))
        rc, txt, rep, _ = do("verify: missing frame", verify, out, proj, tmp / "v3")
        assert rc == 3 and rep["counts"] == {"same": 4, "differs": 0, "not_run": 1}, txt[-1500:]
        ts.write_text(tg)

        moved = tmp / "target pc" / "line 1"; moved.parent.mkdir(); os.replace(out, moved)
        start = do("on the target", on_target, moved, proj, tmp)
        do("licence", licence, moved, start)
        do("dev box", dev_box, proj, tmp)

        # The next release, in the same place on the same machine: what was armed is off again.
        src = proj / "inspect.cpp"; src.write_text("#define QA_CALLS_LINE\n" + src.read_text())
        m2, _ = do("second export", export, proj, out)
        assert m2["id"] != m["id"]
        rc, txt, rep, touched = do("verify: needs the equipment", verify, out, proj, tmp / "v4")
        assert rc == 3 and rep["counts"]["not_run"] == 5 and not touched, txt[-1500:]
        rmtree(moved); os.replace(out, moved); step = "second release on the target"
        with start() as be:
            assert be.c.exchange_instance("plc", {"command": "get_status"})["enabled"] is False
            w = [x["reason"] for x in be("open_project_warnings")["warnings"] if x["instance"] == "plc"]
            assert any("auto_enable" in x for x in w), w
        print("VERDICT: PASS"); return 0
    except Exception as e:
        import traceback; traceback.print_exc()
        for f in ("target.log", "dev.log", "dev2.log"):
            if (tmp / f).exists(): print(f"--- {f}\n" + (tmp / f).read_text(encoding="utf-8", errors="replace")[-2500:])
        print(f"VERDICT: FAIL at '{step}': {e!r:.400}"); return 1
    finally:
        if "--keep" in sys.argv: print(tmp)
        else: rmtree(tmp)


if __name__ == "__main__":
    sys.exit(main())
