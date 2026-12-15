#!/usr/bin/env python3
"""verify_bundle.py: does an exported bundle inspect like the project it was made from?

Runs a testset (`xi.testset/1`) twice, each time with a backend of its own on an empty
machine folder: the project with this repo's backend in dev mode, and a copy of the bundle
with the bundle's backend, in production mode and with no compiler in PATH. Then, frame by
frame, the two must have the same code, message, class and reason_code, and the same config:
what `prov.wf_gen` of each result stands for (`get_config_gen`), def by def and by hash. The
script of the project must be the one the bundle was built from.

No output is ever enabled: overrides live in the machine folder, and that is empty. Sinks are
not created, nor is an instance whose plugin declares "external": true (it works with real
equipment) or does not declare it, unless the command line names it, the same on both sides.

  python tools/verify_bundle.py <bundle> --project DIR --testset DIR|NAME
         [--create INSTANCE] [--allow-undeclared PLUGIN] [--plugins-dir DIR]
         [--timeout S] [--out DIR] [--keep]

Exit code: 0 the same; 1 something differs; 3 nothing differs, but a frame did not run (or ran
without an instance that was not created here): not verified; 2 nothing was run.
Guide: docs/guides/deploy.md. Stdlib + the repo's xinsp2 client.
"""
from __future__ import annotations

import argparse
import datetime as _dt
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_bundle import BACKEND, clean_env, remove_tree  # noqa: E402
from xi_batch import (BatchAbort, Runner, TestsetError, _free_port, _import_live, connect,  # noqa: E402
                      load_testset, resolve_testset)

SCHEMA = "xi.verify/1"
COMPARED = ("code", "msg", "class", "reason_code")
SHOWN = 20


class VerifyError(RuntimeError):
    pass


def plan(bundle: Path, manifest: dict, create: list[str], allow: list[str]) -> tuple[list[str], list[str]]:
    """The instances that are not created, and notes. From the manifests, before any starts."""
    plugins = {}
    for f in [*bundle.glob("plugins/**/plugin.json"), *bundle.glob("project/**/plugin.json")]:   # the project's win
        m = json.loads(f.read_text(encoding="utf-8"))
        plugins[m["name"]] = m
    skip, unknown, notes = [], [], []
    for name, plugin in manifest["instances"].items():
        m = plugins.get(plugin) or {}
        if name in create:
            continue
        if m.get("sink") is True or m.get("role") == "sink":
            skip.append(name)
        elif m.get("external") is True:
            skip.append(name)
            notes.append(f"{name} ({plugin}) works with something outside the backend: not created. --create {name} runs the real one")
        elif "external" not in m and plugin not in allow:
            unknown.append(f"{name} ({plugin})")
    if unknown:
        raise VerifyError(f"plugin.json does not say whether it works with something outside the backend (external: true "
                          f"or false): {', '.join(unknown)}. Declare it, or --allow-undeclared PLUGIN")
    if bad := [n for n in create if n not in manifest["instances"]]:
        raise VerifyError(f"--create: no such instance: {', '.join(bad)}")
    return skip, notes


class Side:
    """One backend with its project, on an empty machine folder."""

    def __init__(self, name: str, exe: Path, project: Path, script: str, skip: list[str], tmp: Path, args: list[str], env: dict):
        self.name, self.project, self.script = name, project, script
        self.dir = tmp / name
        (self.dir / "machine").mkdir(parents=True)
        self.port = _free_port()
        self.log = open(self.dir / "backend.log", "w", encoding="utf-8")
        # --autoload-lib: `run` with a file needs an image decoder, which no instance may provide.
        self.proc = subprocess.Popen([str(exe), f"--port={self.port}", f"--machine-dir={self.dir / 'machine'}", "--autoload-lib",
                                      *(f"--without-instance={n}" for n in skip), *args],
                                     cwd=str(self.dir), env={**env, "TEMP": str(self.dir), "TMP": str(self.dir)},
                                     stdout=self.log, stderr=subprocess.STDOUT)
        self.c = None
        self.configs: dict[tuple, dict] = {}

    def open(self) -> None:
        P = _import_live()[0]
        for left in range(120, -1, -1):
            if self.proc.poll() is not None:
                raise VerifyError(f"{self.name}: the backend exited with {self.proc.returncode}: {self.tail()}")
            try:
                self.c = connect(f"ws://127.0.0.1:{self.port}/", None, "bearer", attempts=1, timeout=30)
                break
            except BatchAbort:
                if not left:
                    raise
        try:
            self.c.call("open_project", {"path": str(self.project)}, timeout=900)
            bad = [x for x in self.c.call("get_health")["components"]
                   if x["kind"] in ("instance", "host") and x.get("reason_code") in ("load_failed", "asset_missing", "prepare_failed", "license_refused", "license_no_answer")]
            if bad:
                raise VerifyError(f"{self.name}: " + "; ".join(f"{x['name']}: {x['reason_code']} {x.get('detail') or ''}".strip() for x in bad))
            self.c.call("compile_and_load", {"path": str(self.project / self.script), "optimize": True}, timeout=900)
            self.c.call("set_timer_fps", {"fps": 0})
        except P.ProtocolError as e:
            raise VerifyError(f"{self.name}: {e.error or e}")

    def tail(self) -> str:
        self.log.flush()
        return (self.dir / "backend.log").read_text(encoding="utf-8", errors="replace")[-600:]

    def config(self, prov: dict | None) -> dict:
        """What a result ran with: {targets: name -> hash of its def, source_hash, dll_hash}."""
        key = ((prov or {}).get("workflow") or "main", (prov or {}).get("wf_gen") or 0)
        if key not in self.configs:
            try:
                c = self.c.call("get_config_gen", {"workflow": key[0], "gen": key[1]}, timeout=60)
                self.configs[key] = {"targets": {t["name"]: t["hash"] for t in c["targets"]},
                                     "source_hash": c["script"]["source_hash"], "dll_hash": c["script"]["dll_hash"]}
            except _import_live()[0].ProtocolError as e:
                self.configs[key] = {"error": str(e.error or e)}
        return self.configs[key]

    def unreached(self) -> list[str]:
        """Instances the script called that this run does not have; a push to a sink is none."""
        return sorted({m["name"] for w in self.c.call("list_workflows")["workflows"] for m in w.get("missing") or []
                       if not m.get("push_only")})

    def close(self) -> None:
        if self.c is not None:
            self.c.close()
        if self.proc.poll() is None:
            self.proc.terminate()
        try:
            self.proc.wait(10)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()
        self.log.close()


def compare(item: dict, dev: dict, bun: dict, cdev: dict, cbun: dict, manifest: dict) -> tuple[str, dict]:
    """("same" | "differs" | "not_run", what)."""
    if dev.get("error") or bun.get("error"):
        both = {"dev": dev.get("error"), "bundle": bun.get("error")}
        # The same crash on both sides is no proof either: there is no verdict to compare.
        return "not_run", {k: v for k, v in both.items() if v}
    diff = {k: [dev.get(k), bun.get(k)] for k in COMPARED if dev.get(k) != bun.get(k)}
    if "error" in cdev or "error" in cbun:
        return ("differs" if diff else "not_run"), {**diff, "config": cdev.get("error") or cbun.get("error")}
    a, b = cdev["targets"], cbun["targets"]
    for n in sorted(set(a) | set(b)):
        if a.get(n) != b.get(n):
            diff[f"def of {n}"] = [(a.get(n) or "none")[:12], (b.get(n) or "none")[:12]]
    want = manifest["script"]["source_hash"]
    if cdev["source_hash"] != want:
        diff["script source"] = [(cdev["source_hash"] or "none")[:12], f"built from {str(want)[:12]}"]
    if cbun["dll_hash"] != manifest["files"][manifest["script"]["dll"]]:
        diff["script DLL"] = ["of the export", str(cbun["dll_hash"])[:12]]
    return ("differs" if diff else "same"), diff


def verify(a, log=print) -> int:
    bundle, project = Path(a.bundle).resolve(), Path(a.project).resolve()
    manifest = json.loads((bundle / "deploy.json").read_text(encoding="utf-8"))
    if manifest.get("schema") != "xi.deploy/1":
        raise VerifyError(f"{bundle}: not an xi.deploy/1 bundle")
    items = load_testset(resolve_testset(a.testset, str(project)))["items"]
    if not items:
        raise VerifyError("the testset has no images")
    skip, notes = plan(bundle, manifest, a.create, a.allow_undeclared)
    if skip:
        notes.insert(0, f"not created: {', '.join(skip)}")
    tmp = Path(tempfile.mkdtemp(prefix="xi-verify-"))
    sides: list[Side] = []
    sysroot = os.environ.get("SystemRoot", r"C:\Windows")
    env = clean_env()
    # A copy: opening a project leaves marks in it, and the bundle must arrive untouched.
    shutil.copytree(bundle, tmp / "bundle", ignore=shutil.ignore_patterns("machine", ".opened", "*.log"))
    bare = {k: v for k, v in env.items() if k.upper() in ("SYSTEMROOT", "WINDIR", "LOCALAPPDATA", "APPDATA", "USERPROFILE",
                                                          "PROGRAMDATA", "NUMBER_OF_PROCESSORS", "COMPUTERNAME")}
    bare["PATH"] = os.pathsep.join([str(Path(sysroot) / "System32"), sysroot])
    try:
        log(f"dev: {project}")
        sides.append(Side("dev", Path(a.backend_exe), project, manifest["script"]["main"], skip, tmp,
                          [f"--plugins-dir={Path(d).resolve()}" for d in a.plugins_dir], env))
        sides[0].open()
        log(f"bundle: {bundle} ({manifest['id'][:12]})")
        sides.append(Side("bundle", tmp / "bundle" / "bin" / "xinsp-backend.exe", tmp / "bundle" / "project",
                          Path(manifest["script"]["dll"]).name, skip, tmp, ["--mode=production"], bare))
        sides[1].open()
        mode = sides[1].c.call("get_mode")
        if mode["mode"] != "production" or not (mode["bundle"] or {}).get("ok"):
            raise VerifyError(f"the bundle's backend is not in production mode on a whole bundle: {mode}")
        recs = {}
        for s in sides:
            r = Runner(s.c, timeout=a.timeout, channels=["-"], log=log)
            r.expose = ""                      # verdicts only: the sinks are not here
            recs[s.name] = r.run_all(items)
            notes += [f"{s.name}: {w}" for w in r.warnings if "no expose instance" not in w]
        rows = []
        for it, d, b in zip(items, recs["dev"], recs["bundle"]):
            status, what = compare(it, d, b, sides[0].config(d.get("prov")), sides[1].config(b.get("prov")), manifest)
            rows.append({"file": it["file"], "status": status, "what": what,
                         "dev": {k: d.get(k) for k in COMPARED}, "bundle": {k: b.get(k) for k in COMPARED}})
        away = sorted(set(sides[0].unreached()) | set(sides[1].unreached()))
        if away:
            for r in rows:
                if r["status"] == "same":
                    r.update(status="not_run", what={"script": f"called {', '.join(away)}, not created here"})
    finally:
        for s in sides:
            s.close()
        if a.keep:
            log(f"kept: {tmp}")
        else:
            remove_tree(tmp)

    n = {k: sum(r["status"] == k for r in rows) for k in ("same", "differs", "not_run")}
    for r in [r for r in rows if r["status"] != "same"][:SHOWN]:
        log(f"  {r['status'].replace('_', ' ')}: {r['file']}: {json.dumps(r['what'], ensure_ascii=False)}")
    for x in notes:
        log(f"note: {x}")
    stamp = _dt.datetime.now().strftime("%Y%m%d-%H%M%S")
    out = Path(a.out) if a.out else Path.cwd()
    out.mkdir(parents=True, exist_ok=True)
    report = out / f"verify-{stamp}.json"
    report.write_text(json.dumps({"schema": SCHEMA, "bundle": {"id": manifest["id"], "name": manifest["name"], "path": str(bundle)},
                                  "project": str(project), "testset": str(a.testset), "counts": n, "not_created": skip,
                                  "notes": notes, "frames": rows}, indent=1, ensure_ascii=False), encoding="utf-8")
    verdict = "DIFFERS" if n["differs"] else "NOT VERIFIED" if n["not_run"] else "SAME"
    log(f"{verdict}: {len(rows)} frames, {n['same']} the same, {n['differs']} differ, {n['not_run']} did not run. {report}")
    return 1 if n["differs"] else 3 if n["not_run"] else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bundle")
    ap.add_argument("--project", required=True, help="the dev project the bundle was exported from")
    ap.add_argument("--testset", required=True, help="a folder, or the name of one in <project>/assets/testsets/")
    ap.add_argument("--create", action="append", default=[], metavar="INSTANCE")
    ap.add_argument("--allow-undeclared", action="append", default=[], metavar="PLUGIN")
    ap.add_argument("--plugins-dir", action="append", default=[])
    ap.add_argument("--backend-exe", default=str(BACKEND))
    ap.add_argument("--timeout", type=float, default=30.0, help="seconds per frame")
    ap.add_argument("--out", help="folder of the report (default: here)")
    ap.add_argument("--keep", action="store_true", help="keep the temporary folder with both logs")
    a = ap.parse_args(argv)
    try:
        return verify(a)
    except (VerifyError, BatchAbort, TestsetError, OSError, ValueError) as e:
        print(f"nothing was verified: {e}")
        return 2


if __name__ == "__main__":
    sys.exit(main())
