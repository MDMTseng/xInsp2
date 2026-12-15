#!/usr/bin/env python3
"""xi_repro.py: run the frames of a save bundle again, offline, and compare the codes.

A bundle (`xi.bundle/1`, docs/contracts/bundle.md) is what record_save writes with
`bundle_dir`: every result with the pack its script attached and the config it ran with.
This tool rebuilds an isolated project per config in a temporary folder, starts its own
backend on a temporary machine directory, sends the saved packs through record_replay
one by one, and reports each frame as

  reproduced            it ran and gave the same code
  differs               it ran and gave another code
  cannot_reproduce      with the reason; such a frame never counts as a success

The live project, its backend and the machine directory are never opened or written.

Usage:
  python tools/xi_repro.py <bundle> [--project DIR] [--out DIR] [--workflow NAME]
                           [--limit N] [--skip INSTANCE] [--timeout S] [--keep]
Exit code: 0 all frames reproduced, 1 some differ, 3 none differ but some cannot be
reproduced, 2 nothing was run (bad bundle, no backend).

Guide: docs/guides/save-bundle.md. Stdlib + the repo's xinsp2 client.
"""
from __future__ import annotations

import argparse
import datetime as _dt
import hashlib
import json
import queue
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xi_batch import REPO, BatchAbort, _free_port, _import_live, connect  # noqa: E402

SCHEMA = "xi.repro/1"
REPRODUCED, DIFFERS, CANNOT = "reproduced", "differs", "cannot_reproduce"
REPLAY_PLUGIN = "record_replay"
SAVER_PLUGIN = "record_save"          # would write into the live output folders
DEFAULT_SOURCE = "xi_replay"          # for a run whose trigger had no named source
SKIP_TEXT = {
    "overload": "frame skipped: the saver could not keep up",
    "shutdown": "frame skipped: the saver was stopping",
    "dropped": "the frame never ran: its queue dropped it",
    "no_pack": "the script attached no pack (xi::result_attach)",
    "pack_expired": "frame skipped: the attached pack had expired",
    "write_failed": "frame skipped: it could not be written",
    "no_config": "no config snapshot",
}
KV_RE = re.compile(rb"\bxi::kv\s*\(|\bxi_kv\.hpp|\bXI_KV_SCHEMA\b|\bxi::set_kv_migrate\b")


class BundleError(ValueError):
    pass


# =============================================================================
# Bundle
# =============================================================================

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def tree_hash(root: Path) -> str:
    """The backend's script source hash: name \\0 size \\0 bytes of every file in path order."""
    files = [p.relative_to(root) for p in root.rglob("*") if p.is_file()]
    files.sort(key=lambda p: [x.encode("utf-16-be") for x in p.parts])
    h = hashlib.sha256()
    for rel in files:
        data = (root / rel).read_bytes()
        h.update(rel.as_posix().encode() + b"\0" + str(len(data)).encode() + b"\0" + data)
    return h.hexdigest()


class Bundle:
    def __init__(self, root: Path, check_hashes: bool = True):
        self.root = root
        self.check = check_hashes
        self.notes: list[str] = []
        try:
            head = json.loads((root / "bundle.json").read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            raise BundleError(f"{root}: no readable bundle.json ({e})")
        if not isinstance(head, dict) or head.get("schema") != "xi.bundle/1":
            raise BundleError(f"{root}: schema {head.get('schema') if isinstance(head, dict) else head!r}, "
                              "expected 'xi.bundle/1'")
        self.frames: list[dict] = []       # `frame` records in file order
        self.changes: list[dict] = []      # `config` records
        self.torn: list[int] = []          # line numbers that are not records
        try:
            lines = (root / "records.jsonl").read_bytes().split(b"\n")
        except OSError as e:
            raise BundleError(f"{root}: no records.jsonl ({e})")
        if lines and not lines[-1]:
            lines.pop()
        for n, raw in enumerate(lines, 1):
            if not raw:
                continue
            try:
                r = json.loads(raw)
                ok = isinstance(r, dict) and (r.get("type") != "frame" or isinstance(r.get("result"), dict))
            except ValueError:
                ok = False
            if not ok:
                self.torn.append(n)
            elif r.get("type") == "frame":
                self.frames.append(r)
            elif r.get("type") == "config":
                self.changes.append(r)

    def blob(self, kind: str, name: str, ext: str) -> bytes:
        """A content-addressed file, checked against its name."""
        if not isinstance(name, str) or not re.fullmatch(r"[0-9a-f]{64}", name):
            raise BundleError(f"bad {kind} reference {name!r}")
        try:
            data = (self.root / kind / (name + ext)).read_bytes()
        except OSError:
            raise BundleError(f"{kind}/{name[:12]}{ext} is missing from the bundle")
        if sha256(data) != name:
            self._mismatch(f"{kind}/{name[:12]}{ext} does not match its hash (torn or changed)")
        return data

    def _mismatch(self, what: str) -> None:
        if self.check:
            raise BundleError(what)
        if what not in self.notes:
            self.notes.append("ignored: " + what)

    def config(self, name: str) -> dict:
        """The snapshot, with its defs loaded: {script, targets:[{name, plugin, def}], plugins}."""
        c = json.loads(self.blob("configs", name, ".json"))
        if c.get("schema") != "xi.bundle-config/1":
            raise BundleError(f"config {name[:12]}: schema {c.get('schema')!r}")
        for t in c["targets"]:
            t["def"] = json.loads(self.blob("defs", t["def"], ".json"))
        script = c.get("script")
        if not script:
            raise BundleError("the config has no script source (prebuilt script DLL)")
        src = self.root / "scripts" / script["source_hash"]
        if not (src / script["main"]).is_file():
            raise BundleError("the script source is missing from the bundle")
        if tree_hash(src) != script["source_hash"]:
            self._mismatch("the script source does not match its hash (torn or changed)")
        c["source_dir"] = src
        c["uses_kv"] = any(KV_RE.search(p.read_bytes()) for p in src.rglob("*") if p.is_file())
        return c


def change_during(rec: dict, changes: list[dict]) -> dict | None:
    """A config change that landed while this run was in progress: the run reports the
    generation it started with but may have read the new value (no barrier for live tuning)."""
    end = rec.get("ts_ms") or 0
    start = end - (rec["result"].get("ms") or 0) - 2
    for c in changes:
        if c.get("boot_id") == rec.get("boot_id") and start <= (c.get("ts_ms") or 0) <= end + 2:
            return c
    return None


# =============================================================================
# One temporary project per (config, workflow)
# =============================================================================

def write_project(dst: Path, cfg: dict, workflow: str, sources: list[str], omit: set[str],
                  live_project: Path | None) -> list[dict]:
    """Returns the targets to apply after the compile (params, script instances)."""
    shutil.copytree(cfg["source_dir"], dst)
    if live_project:
        for sub in ("plugins", "assets"):
            if (live_project / sub).is_dir():
                shutil.copytree(live_project / sub, dst / sub, dirs_exist_ok=True,
                                ignore=shutil.ignore_patterns("build"))
    insts: dict[str, dict] = {}
    later = []
    for t in cfg["targets"]:
        if t["name"].startswith("$param:") or not t["plugin"]:
            later.append(t)
        elif t["name"] not in omit and t["plugin"] != SAVER_PLUGIN:
            insts[t["name"]] = {"plugin": t["plugin"], "config": t["def"]}
    for s in sources:
        insts[s] = {"plugin": REPLAY_PLUGIN, "config": {"enabled": True, "dir": ""}}
    for name, inst in insts.items():
        d = dst / "instances" / name
        d.mkdir(parents=True, exist_ok=True)
        (d / "instance.json").write_text(json.dumps(inst), encoding="utf-8")
    (dst / "project.json").write_text(json.dumps({
        "name": "xi_repro", "script": cfg["script"]["main"],
        "instances": [{"name": n, "plugin": i["plugin"]} for n, i in insts.items()],
        "parallelism": {"dispatch_threads": 1, "queue_depth": 64},
        "workflows": {workflow: {"subscribe": [{"source": s} for s in sources], "queue_depth": 64}},
    }), encoding="utf-8")
    return later


class Cannot(Exception):
    """Nothing of this group can run; the text is the reason for each of its frames."""


class Session:
    def __init__(self, tmp: Path, a, log):
        self.tmp, self.a, self.log = tmp, a, log
        self.proc = self.c = None

    def __enter__(self):
        port = _free_port()
        (self.tmp / "machine").mkdir(exist_ok=True)
        self.logf = open(self.tmp / "backend.log", "a", encoding="utf-8")
        self.proc = subprocess.Popen(
            [str(self.a.backend_exe), f"--port={port}", f"--machine-dir={self.tmp / 'machine'}", *self.a.backend_arg],
            stdout=self.logf, stderr=subprocess.STDOUT, cwd=str(self.tmp))
        try:
            for left in range(60, -1, -1):
                if self.proc.poll() is not None:
                    raise BatchAbort(f"the backend exited with {self.proc.returncode} (--keep keeps backend.log)")
                try:
                    self.c = connect(f"ws://127.0.0.1:{port}/", None, "bearer", attempts=1, timeout=30)
                    break
                except BatchAbort:
                    if not left:
                        raise
        except BaseException:
            self.__exit__()
            raise
        return self

    def __exit__(self, *_):
        if self.c is not None:
            self.c.close()
        self.proc.terminate()
        try:
            self.proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()
        self.logf.close()

    def check_plugins(self, cfg: dict, used: set[str]) -> None:
        have = {p["name"]: p for p in self.c.list_plugins()}
        want = {p["name"]: p for p in cfg["plugins"]}
        bad = []
        for name in sorted(used | {REPLAY_PLUGIN}):
            if name not in have:
                raise Cannot(f"missing plugin: {name}")
            w = want.get(name)
            if not w or name == REPLAY_PLUGIN:
                continue
            folder = Path(have[name]["folder"])
            try:
                manifest = json.loads((folder / "plugin.json").read_text(encoding="utf-8"))
                digest = sha256((folder / manifest["dll"]).read_bytes()) if manifest.get("dll") else ""
            except (OSError, ValueError):
                manifest, digest = {}, ""
            if (manifest.get("version") or "") != w["version"]:
                bad.append(f"{name}: version {manifest.get('version') or '?'}, recorded {w['version'] or '?'}")
            elif digest != w["dll_sha256"]:
                bad.append(f"{name}: DLL differs from the recorded one" if digest and w["dll_sha256"]
                           else f"{name}: DLL hash unknown")
        if bad and not self.a.allow_plugin_mismatch:
            raise Cannot("plugin version or hash differs: " + "; ".join(bad))
        self.notes = ["plugin differs (allowed): " + b for b in bad]

    def open(self, project: Path, cfg: dict, later: list[dict]) -> None:
        P = _import_live()[0]
        try:
            self.c.open_project(str(project), timeout=600)
        except P.ProtocolError as e:
            raise Cannot(f"the project does not open: {e.error or e}")
        used = {json.loads(p.read_text(encoding="utf-8"))["plugin"]
                for p in (project / "instances").glob("*/instance.json")}
        self.check_plugins(cfg, used)
        warned = self.c.call("open_project_warnings")
        for w in (warned.get("warnings") if isinstance(warned, dict) else warned) or []:
            self.notes.append(f"open: {w.get('instance')}: {w.get('reason')}" if isinstance(w, dict) else f"open: {w}")
        try:
            self.c.compile_and_load(str(project / cfg["script"]["main"]), timeout=600)
        except P.ProtocolError as e:
            raise Cannot("the script does not compile: " + str(e.error or e).splitlines()[0][:300])
        for t in later:
            try:
                if t["name"].startswith("$param:"):
                    self.c.set_param(t["name"][7:], t["def"]["value"])
                else:
                    self.c.set_instance_def(t["name"], t["def"])
            except P.ProtocolError as e:
                # Not declared by this script any more: the live run did not have it either.
                self.notes.append(f"{t['name']} not applied: {e.error or e}")
        self.c.call("start", {"fps": 0})

    def run(self, source: str, frame: Path, workflow: str) -> dict:
        """Emit one dump, wait for the workflow's result. Frames go one at a time, so the
        next result of the workflow is this frame's."""
        c = self.c
        while True:
            try:
                c._inbox_events.get_nowait()
            except queue.Empty:
                break
        r = c.exchange_instance(source, {"command": "emit_file", "value": str(frame)})
        if not isinstance(r, dict) or not r.get("emitted"):
            raise Cannot(f"the saved frame is unreadable: {(r or {}).get('error') if isinstance(r, dict) else r}")
        deadline = time.monotonic() + self.a.timeout
        while (left := deadline - time.monotonic()) > 0:
            try:
                ev = c._inbox_events.get(timeout=min(left, 0.5))
            except queue.Empty:
                if self.proc.poll() is not None:
                    raise ConnectionError("the backend died while running this frame")
                continue
            if ev.get("name") == "run_result" and (ev["data"].get("workflow") or "main") == workflow:
                return ev["data"]
        raise TimeoutError(f"no result within {self.a.timeout:g} s")


def reproduce(b: Bundle, a, log=print) -> list[dict]:
    P = _import_live()[0]
    out = []
    groups: dict[tuple[str, str], list[dict]] = {}
    sources_all = {r["result"].get("source") or DEFAULT_SOURCE for r in b.frames}
    for r in b.frames:
        res = r["result"]
        prov = res.get("prov") or {}
        item = {"boot_id": r.get("boot_id"), "seq": r.get("seq"), "workflow": res.get("workflow") or "main",
                "wf_seq": prov.get("wf_seq"), "wf_gen": prov.get("wf_gen"), "source": res.get("source") or DEFAULT_SOURCE,
                "frame": r.get("frame"), "config": r.get("config"), "code": res.get("code"), "msg": res.get("msg"),
                "status": CANNOT, "reason": "", "got": None}
        if a.workflow and item["workflow"] != a.workflow:
            continue
        if a.limit and len(out) >= a.limit:
            break
        out.append(item)
        if r.get("skip") or not item["frame"] or not item["config"]:
            why = r.get("skip") or "no_config"
            item["reason"] = SKIP_TEXT.get(why, why) + (f" ({r['note']})" if r.get("note") else "")
            continue
        try:
            b.blob("frames", item["frame"], ".xex1")
        except BundleError as e:
            item["reason"] = str(e)
            continue
        item["_rec"] = r
        groups.setdefault((item["config"], item["workflow"]), []).append(item)

    for n, ((config, workflow), items) in enumerate(groups.items(), 1):
        log(f"[{n}/{len(groups)}] workflow {workflow}, config {config[:12]}: {len(items)} frames")
        todo = list(items)
        tmp = Path(tempfile.mkdtemp(prefix="xi-repro-"))
        try:
            cfg = b.config(config)
            sources = sorted({i["source"] for i in items})
            later = write_project(tmp / "project", cfg, workflow, sources, sources_all | set(a.skip),
                                  Path(a.project).resolve() if a.project else None)
            while todo:
                # A frame that hangs or kills the backend costs its session, not the rest.
                with Session(tmp, a, log) as s:
                    s.open(tmp / "project", cfg, later)
                    for x in s.notes:
                        if x not in b.notes:
                            b.notes.append(x)
                    while todo:
                        item = todo.pop(0)
                        try:
                            res = s.run(item["source"], (b.root / "frames" / (item["frame"] + ".xex1")).resolve(), workflow)
                        except Cannot as e:
                            item["reason"] = str(e)
                            continue
                        except (TimeoutError, P.CmdTimeoutError, P.ConnectionLostError, ConnectionError) as e:
                            item["reason"] = f"did not finish: {e}"
                            break
                        item["got"], item["got_msg"] = res.get("code"), res.get("msg")
                        judge(item, cfg, b.changes)
        except (Cannot, BundleError, BatchAbort, P.ProtocolError, P.CmdTimeoutError, P.ConnectionLostError) as e:
            for i in todo:
                i["reason"] = str(e)
        except (KeyError, TypeError, ValueError) as e:
            for i in todo:
                i["reason"] = f"unreadable config snapshot: {e!r}"
        finally:
            if a.keep:
                log(f"    kept: {tmp}")
            else:
                shutil.rmtree(tmp, ignore_errors=True)
    for i in out:
        i.pop("_rec", None)
    return out


def judge(item: dict, cfg: dict, changes: list[dict]) -> None:
    if item["got"] == item["code"]:
        item["status"], item["reason"] = REPRODUCED, ""
        return
    moved = change_during(item["_rec"], changes)
    if cfg["uses_kv"]:
        item["reason"] = "the script uses xi::kv state, which the bundle does not hold"
    elif moved:
        item["reason"] = f"{moved.get('target')} was changed while this frame ran"
    else:
        item["status"], item["reason"] = DIFFERS, ""


# =============================================================================
# Report
# =============================================================================

def gaps(frames: list[dict]) -> int:
    """Results between the first and last record of each workflow that the bundle does not name."""
    seen: dict = {}
    for r in frames:
        p = r["result"].get("prov") or {}
        if isinstance(p.get("wf_seq"), int):
            seen.setdefault((r.get("boot_id"), p.get("workflow")), set()).add(p["wf_seq"])
    return sum(max(s) - min(s) + 1 - len(s) for s in seen.values())


def build_report(b: Bundle, items: list[dict], started: str) -> dict:
    st = Counter(i["status"] for i in items)
    return {"schema": SCHEMA, "bundle": str(b.root), "started": started,
            "finished": _dt.datetime.now().isoformat(timespec="seconds"),
            "summary": {"frames": len(items), REPRODUCED: st[REPRODUCED], DIFFERS: st[DIFFERS], CANNOT: st[CANNOT],
                        "reasons": dict(Counter(i["reason"] for i in items if i["status"] == CANNOT)),
                        "torn_records": b.torn, "results_not_in_bundle": gaps(b.frames)},
            "notes": b.notes, "frames": items}


def exit_code(rep: dict) -> int:
    s = rep["summary"]
    if s[DIFFERS]:
        return 1
    return 3 if s[CANNOT] or s["torn_records"] or not s[REPRODUCED] else 0


def print_report(rep: dict, log=print) -> None:
    s = rep["summary"]
    log(f"\n{s['frames']} frames: {s[REPRODUCED]} reproduced, {s[DIFFERS]} differ, {s[CANNOT]} cannot be reproduced")
    for i in rep["frames"]:
        if i["status"] == DIFFERS:
            log(f"  differs: {i['workflow']} wf_seq {i['wf_seq']}: recorded {i['code']} ({i['msg']}), "
                f"got {i['got']} ({i.get('got_msg')})")
    for why, n in s["reasons"].items():
        log(f"  cannot reproduce {n}: {why}")
    if s["torn_records"]:
        log(f"  torn records in records.jsonl (a crash while writing): lines {s['torn_records']}")
    if s["results_not_in_bundle"]:
        log(f"  {s['results_not_in_bundle']} results in between are not in the bundle (non-live, or not delivered)")
    for x in rep["notes"]:
        log(f"  note: {x}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("bundle", help="bundle folder (record_save's bundle_dir)")
    ap.add_argument("--project", help="project to copy plugins/ and assets/ from (read only)")
    ap.add_argument("--out", default=".", help="folder for the JSON report (default: cwd)")
    ap.add_argument("--workflow", help="only this workflow")
    ap.add_argument("--limit", type=int, default=0, help="only the first N records")
    ap.add_argument("--skip", action="append", default=[], metavar="INSTANCE",
                    help="do not create this instance (repeatable), e.g. a gateway that talks to real equipment")
    ap.add_argument("--timeout", type=float, default=20.0, help="per frame, seconds")
    ap.add_argument("--allow-plugin-mismatch", action="store_true", help="run although a plugin is not the recorded one")
    ap.add_argument("--ignore-hashes", action="store_true", help="run although bundle files do not match their hash")
    ap.add_argument("--backend-exe", default=str(REPO / "backend" / "build" / "Release" / "xinsp-backend.exe"))
    ap.add_argument("--backend-arg", action="append", default=[], help="extra backend flag, e.g. --backend-arg=--autoload-lib")
    ap.add_argument("--keep", action="store_true", help="keep the temporary projects")
    a = ap.parse_args(argv)
    started = _dt.datetime.now()
    try:
        if not Path(a.backend_exe).exists():
            raise BundleError(f"no backend at {a.backend_exe}")
        b = Bundle(Path(a.bundle).resolve(), not a.ignore_hashes)
    except BundleError as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    rep = build_report(b, reproduce(b, a), started.isoformat(timespec="seconds"))
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    path = out / f"repro-{started.strftime('%Y%m%d-%H%M%S')}.json"
    path.write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print_report(rep)
    print(f"wrote {path}")
    return exit_code(rep)


if __name__ == "__main__":
    sys.exit(main())
