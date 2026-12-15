"""
export_bundle + AOT — a deployment bundle runs on a target with NO toolchain.

Exports an existing project (qa_group_parallelism: a plugin + a script) via
tools/export_bundle.py, then runs the BUNDLE's backend with --aot and a STRIPPED
PATH (no MSVC / no cl.exe reachable). Asserts: the backend loads the prebuilt
plugin + script DLLs (log "AOT: loading prebuilt", no "compiling project plugin")
and actually inspects (run_results flow). This is the no-toolchain proof.

Run:  python qa/qa_export_bundle/driver.py   (Windows; backend built)
"""
from __future__ import annotations
import hashlib, json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
SRC_PROJECT = REPO / "qa" / "qa_group_parallelism"   # plugin + script, source-driven
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client  # noqa: E402
from ports import free_port  # noqa: E402

BACKEND = REPO / "backend" / "build" / "Release" / "xinsp-backend.exe"
PORT = int(os.environ.get("PORT", "0")) or free_port()          # bundle run port
EXPORT_PORT = free_port()                                       # baked into the bundle


def exports_every_asset() -> list[str]:
    """An asset whose folder or name looks like the litter of a run is in the bundle; a project
    that lacks one is not exported."""
    tmp = Path(tempfile.mkdtemp(prefix="xi_qa_export_"))
    fails: list[str] = []
    try:
        proj, out = tmp / "proj", tmp / "out"
        data = b"P5\n2 2\n255\n\x01\x01\x01\x01"
        names = ["snapshots/ref.pgm", "a.log", "_results_1.json"]
        (proj / "assets" / "snapshots").mkdir(parents=True)
        (proj / "snapshots").mkdir()
        (proj / "snapshots" / "litter.png").write_bytes(b"x")
        for i, n in enumerate(names):
            (proj / "assets" / n).write_bytes(data + bytes([i]))
            (proj / "instances" / f"t{i}").mkdir(parents=True)
            (proj / "instances" / f"t{i}" / "instance.json").write_text(json.dumps({"plugin": "template_probe", "config": {
                "template": {"schema": "xi.template/1", "image": {"$asset": n, "sha256": hashlib.sha256(data + bytes([i])).hexdigest()}}}}))
        (proj / "project.json").write_text(json.dumps({"name": "p", "script": "inspect.cpp"}))
        (proj / "inspect.cpp").write_text("#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\n#include <xi/xi_script_pack.hpp>\nXI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }\n")
        export = lambda: subprocess.run([sys.executable, str(REPO / "tools" / "export_bundle.py"), str(proj), str(out),
                                         f"--port={free_port()}"], cwd=str(REPO), capture_output=True, text=True, timeout=400)
        r = export()
        if r.returncode: return [f"export with assets failed: {r.stdout[-800:]} {r.stderr[-800:]}"]
        for n in names:
            if not (out / "project" / "assets" / n).exists(): fails.append(f"the bundle lacks assets/{n}")
        if (out / "project" / "snapshots").exists(): fails.append("the bundle has the litter of a run")
        # What the copy leaves out is found by opening the copy, not by knowing the rule.
        sys.path.insert(0, str(REPO / "tools"))
        import export_bundle
        (out / "project" / "assets" / names[0]).unlink()
        try:
            export_bundle.check_bundle(out, ["t0", "t1", "t2"], free_port())
            fails.append("a bundle without an asset passed the check")
        except RuntimeError as e:
            if names[0] not in str(e): fails.append(f"the check does not name the asset: {e}")
        (proj / "assets" / names[1]).unlink()
        if not export().returncode or out.exists() and not (out / "fe.json").exists(): fails.append("a project without its asset was exported")
    except Exception as e:
        fails.append(f"assets: {type(e).__name__}: {e}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"assets in the bundle: {'ok' if not fails else fails}")
    return fails


def needs_only_the_bundle() -> list[str]:
    """A project with a toolbox plugin, a package and an asset. The bundle runs from another
    folder. With any of their files gone, neither the check of the export nor verify_bundle.py
    finds them anywhere else, although this machine offers them in every way there is: also
    when deploy.json does not list them, so that only loading can tell."""
    sys.path.insert(0, str(REPO / "tools"))
    import export_bundle, verify_bundle
    toolbox = REPO / "toolbox"
    tmp = Path(tempfile.mkdtemp(prefix="xi_qa_export_"))
    fails: list[str] = []
    old_env = os.environ.get("XINSP2_EXTRA_PLUGIN_DIRS")
    os.environ["XINSP2_EXTRA_PLUGIN_DIRS"] = str(toolbox)
    try:
        proj, out = tmp / "proj", tmp / "out"
        data = b"P5\n2 2\n255\n\x01\x01\x01\x01"
        (proj / "assets" / "testsets").mkdir(parents=True)
        (proj / "assets" / "t.pgm").write_bytes(data)
        shutil.copytree(toolbox / "folder_source" / "example" / "assets" / "testsets" / "demo", proj / "assets" / "testsets" / "demo")
        shutil.copytree(toolbox / "_packages" / "example_pkg", proj / "packages" / "example_pkg", ignore=shutil.ignore_patterns("build"))
        tpl = {"template": {"schema": "xi.template/1", "image": {"$asset": "t.pgm", "sha256": hashlib.sha256(data).hexdigest()}}}
        for name, plugin, cfg in (("cam", "mock_camera", {}), ("size", "package_probe", {}), ("tpl", "template_probe", tpl)):
            (proj / "instances" / name).mkdir(parents=True)
            (proj / "instances" / name / "instance.json").write_text(json.dumps({"plugin": plugin, "config": cfg}))
        (proj / "project.json").write_text(json.dumps({"name": "p", "script": "inspect.cpp"}))
        (proj / "inspect.cpp").write_text("#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\n#include <xi/xi_script_pack.hpp>\n#include <xi/xi_result.hpp>\nXI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::ok(1, \"ran\"); }\n")
        export_bundle.export(proj, out, plugin_dirs=[str(toolbox)])
        moved = tmp / "other place" / "line"
        shutil.copytree(out, moved)
        names = ["cam", "size", "tpl"]
        exe = moved / "bin" / "xinsp-backend.exe"
        with export_bundle.throwaway_backend(exe, free_port(), export_bundle.clean_env(), f"--plugins-dir={toolbox}") as c:
            export_bundle.open_complete(c, moved / "project")
            c.call("compile_and_load", {"path": str(moved / "project" / "script.dll")}, timeout=120)
            rid = c.call("run")["run_id"]
            end = time.time() + 10
            while True:
                ev = c._inbox_events.get(timeout=max(.1, end - time.time()))
                if ev.get("name") == "run_result" and ev["data"]["run_id"] == rid: break
            if ev["data"].get("msg") != "ran": fails.append(f"the moved bundle gave {ev['data']}")
            if outside := [p["name"] for p in c.list_plugins() if not Path(p["folder"]).resolve().is_relative_to(moved.resolve())]:
                fails.append(f"plugins from outside the bundle: {outside}")
            c.call("close_project")

        def verify(b: Path) -> int:
            return verify_bundle.main([str(b), "--project", str(proj), "--testset", "demo", "--out", str(tmp / "v"), f"--plugins-dir={toolbox}"])
        if rc := verify(out): fails.append(f"verify of the whole bundle: {rc}")
        manifest = json.loads((out / "deploy.json").read_text(encoding="utf-8"))
        dlls = {p: f for p in ("mock_camera", "package_probe") for f in manifest["files"] if f.endswith(f"{p}.dll")}
        for what, rel in {**dlls, "asset": "project/assets/t.pgm"}.items():
            for listed in (True, False):
                b = tmp / f"without {what} {listed}"
                shutil.copytree(out, b)
                (b / rel).unlink()
                if not listed:
                    (b / "deploy.json").write_text(json.dumps({**manifest, "files": {k: v for k, v in manifest["files"].items() if k != rel}}))
                try:
                    export_bundle.check_bundle(b, names, free_port())
                    fails.append(f"the check passed without {rel} (listed: {listed})")
                except export_bundle.ExportError as e: print(f"  without {what}, listed {listed}: {str(e)[:150]}")
                if verify(b) != 2: fails.append(f"verify passed without {rel} (listed: {listed})")
    except Exception as e:
        fails.append(f"needs only the bundle: {type(e).__name__}: {e}")
    finally:
        if old_env is None: os.environ.pop("XINSP2_EXTRA_PLUGIN_DIRS")
        else: os.environ["XINSP2_EXTRA_PLUGIN_DIRS"] = old_env
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"nothing from outside the bundle: {'ok' if not fails else fails}")
    return fails


def main() -> int:
    if os.name != "nt":
        print("SKIP: Windows-only"); return 0
    if not BACKEND.exists():
        print(f"SKIP: backend not built ({BACKEND})"); return 0
    fails: list[str] = []
    bundle = Path(os.environ["LOCALAPPDATA"]) / "Temp" / "xi_qa_bundle"
    if bundle.exists(): shutil.rmtree(bundle, ignore_errors=True)
    try:
        # 1. Export (dev box has the toolchain). --fps=-1: source-driven, no timer ticks.
        r = subprocess.run([sys.executable, str(REPO / "tools" / "export_bundle.py"),
                            str(SRC_PROJECT), str(bundle), "--fps=-1", f"--port={EXPORT_PORT}"],
                           cwd=str(REPO), capture_output=True, text=True, timeout=400)
        if r.returncode != 0:
            print(r.stdout[-1500:]); fails.append(f"export failed rc={r.returncode}")
            print("VERDICT: FAIL: " + "; ".join(fails)); return 1
        for need in ["bin/xinsp-backend.exe", "project/script.dll",
                     "project/plugins/burst_source/burst_source.dll", "fe.json", "run.bat"]:
            if not (bundle / need).exists(): fails.append(f"bundle missing {need}")

        # 2. Run the bundle backend with a STRIPPED PATH (no MSVC / no cl.exe) + --aot.
        sysroot = os.environ.get("SystemRoot", r"C:\Windows")
        tmp = bundle / "_tmp"; tmp.mkdir(exist_ok=True)
        env = {"SystemRoot": sysroot, "windir": sysroot,
               "PATH": f"{bundle / 'bin'};{sysroot}\\System32;{sysroot}",
               "TEMP": str(tmp), "TMP": str(tmp),
               "LOCALAPPDATA": os.environ["LOCALAPPDATA"], "USERPROFILE": os.environ.get("USERPROFILE", "")}
        if shutil.which("cl", path=env["PATH"]):
            fails.append("cl.exe IS on the stripped PATH — test can't prove no-toolchain")
        log = bundle / "aot_be.log"
        be = subprocess.Popen([str(bundle / "bin" / "xinsp-backend.exe"), "--aot",
                               f"--project={bundle / 'project'}", f"--port={PORT}", "--autostart-fps=-1"],
                              stdout=open(log, "w"), stderr=subprocess.STDOUT, env=env, cwd=str(bundle / "bin"))
        try:
            c = None
            for _ in range(80):
                try: c = Client(url=f"ws://127.0.0.1:{PORT}/", timeout=30); c.connect(); c.ping(); break
                except Exception: time.sleep(0.5)
            if not c: fails.append("bundle backend did not come up")
            else:
                n = 0; end = time.time() + 3
                while time.time() < end:
                    try: ev = c._inbox_events.get(timeout=1)
                    except Exception: break
                    if ev.get("name") == "run_result": n += 1
                print(f"AOT bundle run_results in 3s: {n}")
                if n < 5: fails.append(f"AOT bundle produced too few run_results ({n})")
                c.close()
        finally:
            be.terminate()
            try: be.wait(5)
            except Exception: be.kill()

        txt = log.read_text(errors="replace") if log.exists() else ""
        if "AOT: loading prebuilt" not in txt: fails.append("log missing 'AOT: loading prebuilt'")
        if "compiling project plugin" in txt:  fails.append("backend COMPILED (AOT not honored)")
        print(f"log: prebuilt-load={'AOT: loading prebuilt' in txt} compiled={'compiling project plugin' in txt}")
    except Exception as e:
        fails.append(f"{e}")
    finally:
        shutil.rmtree(bundle, ignore_errors=True)

    fails += exports_every_asset()
    fails += needs_only_the_bundle()
    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(fails))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())
