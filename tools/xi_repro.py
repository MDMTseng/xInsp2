#!/usr/bin/env python3
"""xi_repro.py: run the frames of a save bundle again, offline, and compare the codes.

A bundle (`xi.bundle/1`, docs/contracts/bundle.md) is what record_save writes with
`bundle_dir`: every result with the pack its script attached and the config it ran with.
This tool rebuilds an isolated project per config in a temporary folder, starts its own
backend on a temporary machine directory, sends the saved packs through record_replay
one by one, and reports each frame as

  reproduced            everything the result depends on was checked, and the code is the same.
                        When its message, class or reason_code is another one, the frame says so
                        (`details`) and counts as reproduced_details_differ, too
  same_code_unverified  the same code, but under conditions that are not the recorded ones
                        (an image kept as JPEG is one) or could not be checked: not a
                        reproduction, the reason says why
  differs               it ran and gave another code
  cannot_reproduce      with the reason

Only what the replayed workflows really used is created: the instances of their recorded
use-trace and the capability providers. Never a sink, and nothing whose plugin declares
"external": true (it works with real equipment) or does not declare it, unless the command
line names it. The live project, its backend and the machine directory are never opened or
written.

Usage:
  python tools/xi_repro.py <bundle> [--project DIR] [--out DIR] [--workflow NAME]
                           [--limit N] [--create INSTANCE] [--allow-undeclared PLUGIN]
                           [--skip INSTANCE] [--keep]
Exit code: 0 every frame reproduced and the bundle accounts for every result; 1 some
differ, also in their details only (--ignore-details: that is fine); 3 none differ, but some are not reproduced or results are missing from the bundle;
2 nothing was run (bad bundle, no backend).

Guide: docs/guides/save-bundle.md. Stdlib + the repo's xinsp2 client.
"""
from __future__ import annotations

import argparse
import datetime as _dt
import hashlib
import json
import os
import queue
import re
import shutil
import subprocess
import sys
import tempfile
import time
from array import array
from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xi_batch import REPO, BatchAbort, _free_port, _import_live, connect  # noqa: E402

SCHEMA = "xi.repro/1"
REPRODUCED, SAME_CODE, DIFFERS, CANNOT = "reproduced", "same_code_unverified", "differs", "cannot_reproduce"
DETAILS_DIFFER = "reproduced_details_differ"   # of the reproduced ones
REPLAY_PLUGIN = "record_replay"
SAVER_PLUGIN = "record_save"
DEFAULT_SOURCE = "xi_replay"          # for a run whose trigger had no named source
PROVIDER = "@auto:"                   # a machine capability provider in a config's targets
FRAME_EXT = (".xex1", ".xex1z", ".xex1j")
DETAILS = ("msg", "class", "reason_code")   # what a result says beside its code
SHOWN = 50                            # frames printed one by one; the report file has all
SKIP_TEXT = {
    "overload": "frame skipped: the saver could not keep up",
    "shutdown": "frame skipped: the saver was stopping",
    "dropped": "the frame never ran: its queue dropped it",
    "no_pack": "the script attached no pack (xi::result_attach)",
    "pack_expired": "frame skipped: the attached pack had expired",
    "write_failed": "frame skipped: it could not be written",
    "no_config": "no config snapshot",
    "config_pending": "the recording ended before the host gave this frame's config. Open the project once more with "
                      "record_save on this folder, on the machine it ran on: it is taken from the config history",
    "low_disk": "frame skipped: the disk was almost full",
}
INCLUDE_RE = re.compile(rb"^[ \t]*#[ \t]*include\b[ \t]*(.*)", re.M)


class BundleError(ValueError):
    pass


# =============================================================================
# Bundle
# =============================================================================

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def file_sha256(path: Path) -> str:
    with open(path, "rb") as f:
        h = hashlib.sha256()
        while block := f.read(1 << 20):
            h.update(block)
    return h.hexdigest()


def is_present(path: Path) -> bool:
    """Only "there is no such file" is no; one that cannot be looked at now is there."""
    try:
        path.stat()
    except (FileNotFoundError, NotADirectoryError):
        return False
    except OSError:
        pass
    return True


def read_present(path: Path, wait: float = 1.0) -> bytes | None:
    """The bytes; None = no such file. One that cannot be opened (a virus scanner, a copy in
    progress) is tried again for `wait` seconds, then that is the error."""
    until = time.monotonic() + wait
    while True:
        try:
            return path.read_bytes()
        except (FileNotFoundError, NotADirectoryError):
            return None
        except OSError as e:
            if time.monotonic() >= until:
                raise BundleError(f"{path.parent.name}/{path.name[:12]}{path.suffix} is there but cannot be read: {e}")
        time.sleep(0.02)


def may_use_kv(src: Path) -> bool:
    """May the script keep state in xi::kv()? Only a clear no counts as one: any mention of it
    in any spelling (`using namespace xi`, an alias, a macro, a comment), code put together by
    the preprocessor, or an include of a file that is not in the bundle is a yes."""
    root = src.resolve()
    for p in src.rglob("*"):
        if not p.is_file():
            continue
        text = re.sub(rb"\\[ \t]*\r?\n", b"", p.read_bytes())
        if re.search(rb"(?i)kv|##|\?\?/", text):
            return True
        for inc in INCLUDE_RE.findall(text):
            name = re.match(rb'["<]([^">]+)[">]', inc)
            if not name:
                return True
            # One that is simply not found here comes from the platform or the toolchain, else
            # the script would not build from the bundle.
            path = name[1].decode("utf-8", "replace").replace("\\", "/")
            if path.startswith("/") or ":" in path or not (p.parent / path).resolve().is_relative_to(root):
                return True
    return False


def hash_present(path: Path, wait: float = 1.0) -> str:
    """file_sha256 of a file that is there, waiting like read_present."""
    until = time.monotonic() + wait
    while True:
        try:
            return file_sha256(path)
        except OSError as e:
            if time.monotonic() >= until:
                raise BundleError(f"{path.parent.name}/{path.name[:12]} is there but cannot be read: {e}")
        time.sleep(0.02)


def tree_hash(root: Path) -> str:
    """The backend's script source hash: name \\0 size \\0 bytes of every file in path order."""
    files = [p.relative_to(root) for p in root.rglob("*") if p.is_file()]
    files.sort(key=lambda p: [x.encode("utf-16-be") for x in p.parts])
    h = hashlib.sha256()
    for rel in files:
        data = (root / rel).read_bytes()
        h.update(rel.as_posix().encode() + b"\0" + str(len(data)).encode() + b"\0" + data)
    return h.hexdigest()


def asset_refs(d) -> list[tuple[str, str]]:
    """(name, sha256) of every {"$asset":..} in a def, at any depth."""
    if isinstance(d, dict):
        if "$asset" in d:
            return [(d["$asset"], d.get("sha256"))]
        d = d.values()
    elif not isinstance(d, list):
        return []
    return [r for x in d for r in asset_refs(x)]


class Cover:
    """A set of wf_seq as disjoint sorted ranges: small, since they come almost in order."""

    def __init__(self):
        self.lo: list[int] = []
        self.hi: list[int] = []

    def add(self, a: int, b: int) -> None:
        i = bisect_left(self.hi, a - 1)
        j = bisect_right(self.lo, b + 1)
        if i < j:
            a, b = min(a, self.lo[i]), max(b, self.hi[j - 1])
        self.lo[i:j], self.hi[i:j] = [a], [b]

    def missing(self, upto: int = 0) -> int:
        """Numbers between the first and the last one that are not in it, above `upto`."""
        return sum(max(0, self.lo[i] - max(self.hi[i - 1], upto) - 1) for i in range(1, len(self.lo)))


class Transitions:
    """What the bundle knows about config changes of one boot: which runs they overlapped."""

    def __init__(self):
        self.by_wf: dict[str, list[tuple[int, int]]] = defaultdict(list)   # (new wf_gen, began_seq)
        self.changes: list[tuple[int, int, str, frozenset]] = []           # (seq, began_seq, target, workflows it moved)
        self.target: dict[tuple[str, int], str] = {}
        self.seen: dict[str, set[int]] = defaultdict(set)                  # generations that have frames
        self.lost_from: int | None = None                                  # a config record may be gone from here on

    def change(self, r: dict) -> None:
        seq, began = r.get("seq") or 0, r.get("began_seq") or 0
        self.changes.append((seq, began, r.get("target") or "?", frozenset(r.get("wf_gens") or {})))
        for wf, gen in (r.get("wf_gens") or {}).items():
            self.by_wf[wf].append((gen, began))
            self.target[wf, gen] = r.get("target") or "?"

    def finish(self, used: dict[str, set[str]]) -> None:
        self.changes.sort(key=lambda c: c[0])
        for v in self.by_wf.values():
            v.sort()
        self.gens = {wf: sorted(g) for wf, g in self.seen.items()}
        # Per workflow the changes of an instance it uses that gave it no new generation
        # (the use was not on record yet): seq, target, and the smallest began_seq from
        # there on. A change of anything else cannot reach it.
        self.silent: dict[str, tuple[list[int], list[str], list[int]]] = {}
        for wf in self.gens:
            mine = [c for c in self.changes if wf not in c[3] and c[2] in used.get(wf, ())]
            low = [c[1] for c in mine]
            for i in range(len(low) - 2, -1, -1):
                low[i] = min(low[i], low[i + 1])
            self.silent[wf] = [c[0] for c in mine], [c[2] for c in mine], low

    def overlap(self, wf: str, gen: int, seq: int) -> str:
        """"" or why it is not certain that a run saw exactly the config of its generation.

        A run reports the generation it started with. A result published before a change
        began cannot have seen it; one published later with the old generation may have."""
        ended = self.by_wf.get(wf, [])
        i = bisect_right(ended, (gen, sys.maxsize))
        if i < len(ended) and seq >= ended[i][1]:
            return f"{self.target[wf, ended[i][0]]} was changed while this frame ran"
        seqs, targets, began = self.silent.get(wf, ([], [], []))
        w = bisect_right(seqs, seq)
        if w < len(seqs) and began[w] <= seq:
            return f"{targets[w]} was being changed while this frame ran"
        gens = self.gens.get(wf, [])
        n = bisect_right(gens, gen)
        if n < len(gens) and (i >= len(ended) or ended[i][0] > gens[n]):
            return "the config changed after this frame, and the bundle does not have the change"
        if n >= len(gens) and i >= len(ended) and self.lost_from is not None and seq >= self.lost_from:
            return "records are missing from the bundle here; the config may have changed"
        return ""


class Bundle:
    """The records are read once, line by line; of a frame only its place in the file stays."""

    def __init__(self, root: Path, check_hashes: bool = True, workflow: str | None = None, limit: int = 0):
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
        self.groups: dict[tuple[str, str], array] = {}    # (config, workflow) -> offsets of its frames
        self.skipped = array("Q")                         # offsets of frames without an image or a config
        self.sources: dict[tuple[str, str], set[str]] = defaultdict(set)
        self.scripts: dict[tuple[str, str], set[tuple[str, int]]] = defaultdict(set)   # (boot, script_generation)
        self.uses: dict[tuple[str, int, str], set[str]] = defaultdict(set)
        self.uses_cut: set[tuple[str, int, str]] = set()
        # (boot, workflow, wf_gen) -> the config that arrived after its frames, or why there is none
        self.resolved: dict[tuple[str, str, int], dict] = {}
        self.boots: dict[str, Transitions] = defaultdict(Transitions)
        self.frames = 0
        self.torn: list[int] = []          # line numbers that are not records
        self.sessions = self.unfinished = self.incomplete = self.unaccounted = 0
        self.lost: Counter = Counter()     # reason -> events
        self.omitted: Counter = Counter()  # reason -> results
        self.pruned = 0
        self.undeclared: set[str] = set()  # plugins a replay needs that do not say whether they are external
        self._scan(workflow, limit)

    def _scan(self, workflow: str | None, limit: int) -> None:
        covers: dict[tuple[str, str], Cover] = defaultdict(Cover)
        upto: dict[tuple[str, str], int] = {}
        behind: dict[str, tuple[int, int]] = {}   # boot -> (resume_from, events) of a subscription that fell behind
        open_: list[tuple[int, str, dict]] = []   # frames whose config may be in a `resolved` record further on
        in_session = False

        def take(here: int, wf: str, r: dict, config: str) -> None:
            g = config, wf
            self.groups.setdefault(g, array("Q")).append(here)
            self.sources[g].add(r["result"].get("source") or DEFAULT_SOURCE)
            self.scripts[g].add((r.get("boot_id") or "", (r["result"].get("prov") or {}).get("script_generation") or 0))

        def close(finished: bool) -> None:
            nonlocal in_session
            if in_session or covers:
                self.sessions += 1
                self.unfinished += not finished
            self.unaccounted += sum(c.missing(upto.get(k, 0)) for k, c in covers.items())
            covers.clear()
            in_session = False

        try:
            f = open(self.root / "records.jsonl", "rb")
        except OSError as e:
            raise BundleError(f"{self.root}: no records.jsonl ({e})")
        with f:
            at = 0
            for n, raw in enumerate(f, 1):
                here, at = at, at + len(raw)
                if not raw.strip():
                    continue
                try:
                    r = json.loads(raw)
                    kind = r["type"]
                    if kind == "frame":
                        prov = r["result"].get("prov") or {}
                        wf, seq = r["result"].get("workflow") or "main", int(r.get("seq") or 0)
                    elif kind == "omitted":
                        key, a, b = (r["boot_id"], r["workflow"]), int(r["from"]), int(r["to"])
                except (ValueError, KeyError, TypeError, AttributeError):
                    self.torn.append(n)
                    continue
                boot = r.get("boot_id") or ""
                if boot in behind and (r.get("seq") or 0) >= behind[boot][0]:
                    del behind[boot]   # it resumed there and nothing between is gone; a gap in wf_seq would show
                if kind == "frame":
                    if isinstance(prov.get("wf_seq"), int):
                        covers[boot, wf].add(prov["wf_seq"], prov["wf_seq"])
                    if prov.get("wf_gen"):
                        self.boots[boot].seen[wf].add(prov["wf_gen"])
                    if (workflow and wf != workflow) or (limit and self.frames >= limit):
                        continue
                    self.frames += 1
                    if r.get("skip") == "config_pending" and r.get("frame"):
                        open_.append((here, wf, r))
                        continue
                    if r.get("skip") or not r.get("frame") or not r.get("config"):
                        self.skipped.append(here)
                        continue
                    take(here, wf, r, r["config"])
                elif kind == "resolved":
                    self.resolved[boot, r.get("workflow") or "", r.get("wf_gen") or 0] = r
                elif kind == "config":
                    self.boots[boot].change(r)
                elif kind == "uses":
                    k = boot, r.get("script_generation") or 0, r.get("workflow") or ""
                    self.uses[k].update(r.get("used") or [])
                    if r.get("complete") is False:
                        self.uses_cut.add(k)
                elif kind == "omitted":
                    covers[key].add(a, b)
                    # The one reason that is not a setting: the saver had no room.
                    (self.lost if r.get("reason") == "low_disk" else self.omitted)[str(r.get("reason"))] += b - a + 1
                elif kind == "lost":
                    why, events = str(r.get("reason")), int(r.get("events") or 0)
                    if why == "events_lost" and not r.get("closing"):
                        behind[boot] = int(r.get("from_seq") or 0), events
                        continue
                    self.lost[why] += events
                    if why in ("write_failed", "shutdown"):   # a config record may be among them
                        t = self.boots[boot]
                        first = int(r.get("from_seq") or 0)
                        t.lost_from = first if t.lost_from is None else min(t.lost_from, first)
                elif kind == "begin":
                    close(False)
                    in_session = True
                elif kind == "end":
                    self.incomplete += r.get("complete") is not True
                    close(True)
                elif kind == "pruned":
                    self.pruned += int(r.get("records") or 0)
                    for u in r.get("upto") or []:
                        upto[u["boot_id"], u["workflow"]] = u["wf_seq"]
        close(False)
        for here, wf, r in open_:
            if config := self.late(r).get("config"):
                take(here, wf, r, config)
            else:
                self.skipped.append(here)
        if open_:   # back in recorded order
            self.groups = {g: array("Q", sorted(v)) for g, v in sorted(self.groups.items(), key=lambda x: min(x[1]))}
            self.skipped = array("Q", sorted(self.skipped))
        for _, events in behind.values():
            self.lost["events_lost"] += events
        for boot, t in self.boots.items():
            used: dict[str, set[str]] = defaultdict(set)
            for (b, _, wf), names in self.uses.items():
                if b == boot:
                    used[wf] |= names
            t.finish(used)

    def late(self, r: dict) -> dict:
        """The `resolved` record of a frame whose config was still missing. {} = none."""
        prov = r["result"].get("prov") or {}
        return self.resolved.get((r.get("boot_id") or "", prov.get("workflow") or "", prov.get("wf_gen") or 0)) or {}

    def records(self, offsets):
        """The frame records at these places, one at a time."""
        with open(self.root / "records.jsonl", "rb") as f:
            for at in offsets:
                f.seek(at)
                r = json.loads(f.readline())
                if r.get("skip") == "config_pending":
                    late = self.late(r)
                    if late.get("config"):
                        r["config"] = late["config"]
                    elif late:
                        r["skip"], r["note"] = "no_config", late.get("lost")
                yield r

    def problems(self) -> list[str]:
        """Why this bundle does not account for every result of its recording."""
        out = [f"{n} events lost: {why}" for why, n in sorted(self.lost.items())]
        if self.unaccounted:
            out.append(f"{self.unaccounted} results have no record and no reason")
        if self.unfinished:
            out.append(f"{self.unfinished} of {self.sessions} recordings have no end (the backend died, or still runs): "
                       "results after the last record may be missing")
        if self.incomplete and not self.lost:
            out.append(f"{self.incomplete} recordings say they are incomplete")
        if self.torn:
            out.append(f"torn records in records.jsonl: lines {self.torn[:20]}")
        return out

    def blob(self, kind: str, name: str, ext: str, bad: list[str] | None = None) -> bytes:
        """A content-addressed file, checked against its name."""
        if not isinstance(name, str) or not re.fullmatch(r"[0-9a-f]{64}", name):
            raise BundleError(f"bad {kind} reference {name!r}")
        data = read_present(self.root / kind / (name + ext))
        if data is None:
            raise BundleError(f"{kind}/{name[:12]}{ext} is missing from the bundle")
        if sha256(data) != name:
            self.mismatch(f"{kind}/{name[:12]}{ext} does not match its hash (torn or changed)", bad)
        return data

    def frame_files(self, name) -> list[Path]:
        """A frame as it is stored: raw, compressed, or kept as JPEG; the best first. Two of
        them = the saver was stopped between two steps; each is whole. Looked at more than
        once: a saver at work may put one form in place of another between two looks."""
        if not re.fullmatch(r"[0-9a-f]{64}", str(name)):
            raise Cannot(f"bad frame reference {name!r}")
        for _ in range(3):
            found = [p for ext in FRAME_EXT if is_present(p := (self.root / "frames" / (name + ext)).resolve())]
            if found:
                return found
        raise Cannot(f"frames/{name[:12]} is missing from the bundle")

    def mismatch(self, what: str, bad: list[str] | None = None) -> None:
        if self.check:
            raise BundleError(what)
        if bad is not None and what not in bad:
            bad.append(what)
        if "ignored: " + what not in self.notes:
            self.notes.append("ignored: " + what)

    def config(self, name: str) -> dict:
        """The snapshot with its defs: {script, targets:[{name, plugin, def}], plugins}, plus
        source_dir, uses_kv and `bad`: what did not match its hash (only with --ignore-hashes)."""
        bad: list[str] = []
        c = json.loads(self.blob("configs", name, ".json", bad))
        if c.get("schema") != "xi.bundle-config/1":
            raise BundleError(f"config {name[:12]}: schema {c.get('schema')!r}")
        for t in c["targets"]:
            t["def"] = json.loads(self.blob("defs", t["def"], ".json", bad))
        c["asset_files"] = {}
        for x in c.get("assets") or []:
            f = self.root / "assets" / x["sha256"]
            if not re.fullmatch(r"[0-9a-f]{64}", x["sha256"]) or not is_present(f):
                raise BundleError(f"asset '{x['name']}' ({x['sha256'][:12]}) is missing from the bundle")
            if hash_present(f) != x["sha256"]:   # also with --ignore-hashes: the backend refuses it
                raise BundleError(f"asset '{x['name']}' ({x['sha256'][:12]}) does not match its hash (torn or changed)")
            c["asset_files"][x["sha256"]] = f
        for t in c["targets"]:
            for name, sha in asset_refs(t["def"]):
                if sha not in c["asset_files"]:
                    raise BundleError(f"{t['name']} uses asset '{name}' ({str(sha)[:12]}), which the config does not list")
        script = c.get("script")
        if not script:
            raise BundleError("the config has no script source (prebuilt script DLL)")
        src = self.root / "scripts" / script["source_hash"]
        if not (src / script["main"]).is_file():
            raise BundleError("the script source is missing from the bundle")
        if tree_hash(src) != script["source_hash"]:
            self.mismatch("the script source does not match its hash (torn or changed)", bad)
        c["source_dir"] = src
        c["uses_kv"] = may_use_kv(src)
        c["bad"] = bad
        return c


# =============================================================================
# What to create
# =============================================================================

class Cannot(Exception):
    """Nothing of this group can run; the text is the reason for each of its frames."""


def same_def(want, got, path: str = "") -> list[str]:
    """Where `got` is not `want` (JSON values; 1 and 1.0 are the same)."""
    if isinstance(want, dict) and isinstance(got, dict):
        return [x for k in sorted(set(want) | set(got))
                for x in (same_def(want[k], got[k], f"{path}.{k}" if path else k) if k in want and k in got
                          else [f"{path}.{k}" if path else k])]
    if isinstance(want, bool) != isinstance(got, bool) or want != got:
        return [path or "value"]
    return []


class Plan:
    """The instances a group needs, decided from the bundle and the installed plugins'
    manifests before any of them is created."""

    def __init__(self, b: Bundle, cfg: dict, group: tuple[str, str], manifests: dict[str, dict], a, tmp: Path):
        workflow = group[1]
        self.sources = sorted(b.sources[group])
        traces = [(boot, sg, workflow) for boot, sg in b.scripts[group]]
        if not all(t in b.uses for t in traces):
            raise Cannot("unknown reach: the bundle does not say which instances this workflow used")
        if any(t in b.uses_cut for t in traces):
            raise Cannot("unknown reach: the recorded list of used instances is incomplete")
        used = set().union(*(b.uses[t] for t in traces))
        if both := sorted(used & set(self.sources)):
            raise Cannot(f"the script also calls its image source {', '.join(both)}, which the replay replaces")
        recorded = {p["name"]: p for p in cfg["plugins"]}
        by_name = {t["name"]: t for t in cfg["targets"]}
        self.relaxed: list[str] = []
        self.create: dict[str, dict] = {}     # instance -> {plugin, config}; providers first
        self.check: dict[str, dict] = {}      # instance -> the def it must report
        self.absent: dict[str, bool] = {}     # not created: True = a sink (a push to it has no reply), False = --skip
        self.script_defs = [t for t in cfg["targets"] if t["name"].startswith("$param:") or not t["plugin"]]
        blocked: list[str] = []

        def says(plugin: str, key: str):
            """The stricter of what was recorded and what is installed. None: not declared."""
            said = [m[key] for m in (recorded.get(plugin) or {}, manifests.get(plugin) or {}) if key in m]
            return any(said) if said else None

        def provides(t: dict) -> bool:
            m = manifests.get(t["plugin"]) or {}
            return t["name"].startswith(PROVIDER) or bool(m.get("provides") or m.get("lib"))

        for t in sorted((t for t in cfg["targets"] if t["plugin"]), key=lambda t: not provides(t)):
            name, plugin = t["name"], t["plugin"]
            if name in self.sources or not (name in used or name in a.create or provides(t)):
                continue
            if name in a.skip:
                self.absent[name] = False
                self.relaxed.append(f"{name} was not created (--skip)")
                continue
            sink, external = says(plugin, "sink"), says(plugin, "external")
            if plugin == SAVER_PLUGIN:
                external = False   # it writes files, but here into the temporary folder (below)
            if name in a.create:
                if sink or external is not False or name not in used:
                    self.relaxed.append(f"{name} was created on request (--create)")
            elif sink:
                self.absent[name] = True
                continue
            elif external:
                raise Cannot(f"{name} ({plugin}) works with something outside the backend (plugin.json external): not "
                             f"created. --create {name} runs the real one")
            elif external is None:
                b.undeclared.add(plugin)
                if plugin not in a.allow_undeclared:
                    blocked.append(f"{name} ({plugin})")
                    continue
                self.relaxed.append(f"{plugin} does not declare external (--allow-undeclared)")
            config = t["def"]
            if plugin == SAVER_PLUGIN and isinstance(config, dict):   # its folders are the operator's
                config = {**config, "bundle_dir": ""}
                if config.get("output_dir"):
                    config["output_dir"] = (tmp / "record_save" / name).as_posix()
            made = "xi_auto_" + name[len(PROVIDER):] if name.startswith(PROVIDER) else name
            self.create[made] = {"plugin": plugin, "config": config}
            self.check[made] = {k: v for k, v in config.items() if plugin != SAVER_PLUGIN or k != "count"} \
                if isinstance(config, dict) else config
        if blocked:
            raise Cannot(f"not created: {', '.join(blocked)}: plugin.json does not say whether it works with something "
                         "outside the backend (external: true or false). Declare it, or --allow-undeclared PLUGIN")
        for name in a.create:
            if name not in by_name and (note := f"--create {name}: no such instance in a config") not in b.notes:
                b.notes.append(note)


def write_project(dst: Path, cfg: dict, workflow: str, plan: Plan, live_project: Path | None) -> None:
    shutil.copytree(cfg["source_dir"], dst)
    plugins = {}
    if live_project:
        try:
            plugins = json.loads((live_project / "project.json").read_text(encoding="utf-8")).get("plugins") or {}
        except (OSError, ValueError, AttributeError):
            pass
        for sub in ("plugins", "assets"):
            if (live_project / sub).is_dir():
                shutil.copytree(live_project / sub, dst / sub, dirs_exist_ok=True,
                                ignore=shutil.ignore_patterns("build"))
        if any((live_project / "assets").glob("*")):
            plan.relaxed.append("assets/ is the project's of today (--project), not the recorded one")
    if cfg["asset_files"]:   # where the backend looks for a version a def names
        pinned = dst / "assets" / ".pinned"
        pinned.mkdir(parents=True, exist_ok=True)
        for sha, f in cfg["asset_files"].items():
            shutil.copyfile(f, pinned / sha)
    insts = dict(plan.create)
    for s in plan.sources:
        insts[s] = {"plugin": REPLAY_PLUGIN, "config": {"enabled": True, "dir": ""}}
    for name, inst in insts.items():
        d = dst / "instances" / name
        d.mkdir(parents=True, exist_ok=True)
        (d / "instance.json").write_text(json.dumps(inst), encoding="utf-8")
    (dst / "project.json").write_text(json.dumps({
        "name": "xi_repro", "script": cfg["script"]["main"],
        "instances": [{"name": n, "plugin": i["plugin"]} for n, i in insts.items()],
        "plugins": plugins, "parallelism": {"dispatch_threads": 1, "queue_depth": 64},
        "workflows": {workflow: {"subscribe": [{"source": s} for s in plan.sources], "queue_depth": 64}},
    }), encoding="utf-8")


# =============================================================================
# One backend
# =============================================================================

def clean_env() -> dict[str, str]:
    """This shell's environment without the deployment's settings (autoload, lib config,
    machine folder, plugin folders, auth): the replay backend is not the production one."""
    return {k: v for k, v in os.environ.items() if not k.upper().startswith("XINSP")}


class Session:
    def __init__(self, tmp: Path, a):
        self.tmp, self.a = tmp, a
        self.proc = self.c = None

    def __enter__(self):
        port = _free_port()
        (self.tmp / "machine").mkdir(exist_ok=True)
        self.logf = open(self.tmp / "backend.log", "a", encoding="utf-8")
        self.proc = subprocess.Popen(
            [str(self.a.backend_exe), f"--port={port}", f"--machine-dir={self.tmp / 'machine'}",
             *(f"--plugins-dir={Path(d).resolve()}" for d in self.a.plugins_dir), *self.a.backend_arg],
            stdout=self.logf, stderr=subprocess.STDOUT, cwd=str(self.tmp), env=clean_env())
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

    def manifests(self, live_project: Path | None) -> dict[str, dict]:
        """plugin -> its plugin.json, plus `_folder`. Nothing is loaded or created for it."""
        out = {}
        folders = {p["name"]: Path(p["folder"]) for p in self.c.list_plugins()}
        if live_project and (live_project / "plugins").is_dir():
            for p in (live_project / "plugins").glob("*/plugin.json"):   # these win over the shared ones
                try:
                    folders[json.loads(p.read_text(encoding="utf-8"))["name"]] = p.parent
                except (OSError, ValueError, KeyError):
                    pass
        for name, folder in folders.items():
            try:
                m = json.loads((folder / "plugin.json").read_text(encoding="utf-8"))
            except (OSError, ValueError):
                m = {}
            out[name] = {**m, "_folder": folder}
            if m.get("role") == "sink":
                out[name]["sink"] = True
        return out

    def check_plugins(self, cfg: dict, plan: Plan, have: dict[str, dict]) -> list[str]:
        """Is every plugin the recorded build? Before the project is opened: opening it runs them."""
        want = {p["name"]: p for p in cfg["plugins"]}
        bad = []
        if REPLAY_PLUGIN not in have:
            raise Cannot(f"missing plugin: {REPLAY_PLUGIN}")
        for name in sorted({i["plugin"] for i in plan.create.values()}):
            if name not in have:
                raise Cannot(f"missing plugin: {name}")
            w, m = want.get(name) or {}, have[name]
            try:
                digest = file_sha256(m["_folder"] / m["dll"]) if m.get("dll") else ""
            except OSError:
                digest = ""
            if (m.get("version") or "") != (w.get("version") or ""):
                bad.append(f"{name}: version {m.get('version') or '?'}, recorded {w.get('version') or '?'}")
            elif not digest or not w.get("dll_sha256"):
                bad.append(f"{name}: DLL hash unknown")
            elif digest != w["dll_sha256"]:
                bad.append(f"{name}: DLL differs from the recorded one")
        if bad and not self.a.allow_plugin_mismatch:
            raise Cannot("plugin version or hash differs: " + "; ".join(bad))
        return ["plugin differs (allowed): " + x for x in bad]

    def open(self, project: Path, cfg: dict, plan: Plan, have: dict[str, dict]) -> list[str]:
        """Open, compile, apply, and read everything back. Returns the conditions that are
        not the recorded ones (only those an option allows)."""
        P = _import_live()[0]
        relaxed = self.check_plugins(cfg, plan, have)
        try:
            self.c.open_project(str(project), timeout=600)
        except P.ProtocolError as e:
            raise Cannot(f"the project does not open: {e.error or e}")
        now = {p["name"]: Path(p["folder"]) for p in self.c.list_plugins()}
        for i in plan.create.values():   # the one that was checked is the one that was loaded
            was, is_ = have[i["plugin"]]["_folder"], now.get(i["plugin"])
            if not is_ or (is_.resolve() != was.resolve() and not is_.resolve().is_relative_to(project.resolve())):
                raise Cannot(f"plugin {i['plugin']} was loaded from {is_}, checked in {was}")
        try:
            self.c.compile_and_load(str(project / cfg["script"]["main"]), timeout=600)
        except P.ProtocolError as e:
            raise Cannot("the script does not compile: " + str(e.error or e).splitlines()[0][:300])
        wrong = []
        params = {}
        for t in plan.script_defs:
            try:
                if t["name"].startswith("$param:"):
                    params[t["name"][7:]] = t["def"]["value"]
                    self.c.set_param(t["name"][7:], t["def"]["value"])
                else:
                    self.c.set_instance_def(t["name"], t["def"])
                    plan.check[t["name"]] = t["def"]
            except P.ProtocolError as e:
                wrong.append(f"{t['name']} was rejected ({e.error or e})")
        # What really runs, against what was recorded.
        for name, want in plan.check.items():
            try:
                got = self.c.call("get_instance_def", {"name": name})
            except P.ProtocolError as e:
                wrong.append(f"{name} has no def ({e.error or e})")
                continue
            keys = same_def(want, got)
            if have.get((plan.create.get(name) or {}).get("plugin"), {}).get("name") == SAVER_PLUGIN:
                # Not its counter, nor how it keeps a bundle: here it has none, and an older one has no such setting.
                keys = [k for k in keys if k != "count" and not k.startswith("bundle_")]
            if keys:
                wrong.append(f"{name} runs with another {', '.join(keys[:5])}")
        real = self.params()
        for n in sorted(set(real) | set(params)):
            if n not in real:
                wrong.append(f"param {n} does not exist")
            elif n not in params:
                wrong.append(f"param {n} has no recorded value")
            elif same_def(params[n], real[n]):
                wrong.append(f"param {n} is {real[n]}, recorded {params[n]}")
        if wrong and not self.a.allow_def_mismatch:
            raise Cannot("the recorded config could not be restored: " + "; ".join(wrong))
        relaxed += ["not the recorded config (allowed): " + w for w in wrong]
        self.c.call("set_timer_fps", {"fps": 0})
        return relaxed

    def params(self) -> dict:
        while True:
            try:
                self.c._inbox_events.get_nowait()
            except queue.Empty:
                break
        r = self.c.call("list_params")
        return {p["name"]: p["value"] for p in (r or {}).get("params") or [] if "value" in p}

    def run(self, source: str, frame: Path, digest: str, workflow: str) -> tuple[dict, int]:
        """Emit one dump under its own trigger id and wait for the result with that id:
        whatever else runs or arrives late cannot be taken for this frame's. Returns the
        result and the JPEG quality of the image, 0 = the recorded one."""
        c = self.c
        while True:
            try:
                c._inbox_events.get_nowait()
            except queue.Empty:
                break
        cmd = {"command": "emit_file", "value": str(frame)}
        if digest:
            cmd["sha256"] = digest
        r = c.exchange_instance(source, cmd)
        if not isinstance(r, dict) or not r.get("emitted") or not r.get("trigger_id"):
            raise Cannot(f"the saved frame was not replayed: {(r or {}).get('error') if isinstance(r, dict) else r}")
        deadline = time.monotonic() + self.a.timeout
        while (left := deadline - time.monotonic()) > 0:
            try:
                ev = c._inbox_events.get(timeout=min(left, 0.5))
            except queue.Empty:
                if self.proc.poll() is not None:
                    raise ConnectionError("the backend died while running this frame")
                continue
            data = ev.get("data") or {}
            if ev.get("name") == "run_result" and data.get("trigger_id") == r["trigger_id"] \
                    and (data.get("workflow") or "main") == workflow:
                return data, int(r.get("lossy") or 0)
        raise TimeoutError(f"no result within {self.a.timeout:g} s")

    def reached(self, workflow: str, plan: Plan) -> str:
        """The script reached for an instance this replay did not create: its answer was "no
        such instance", not what the recorded run got. "" = it did not."""
        for w in self.c.call("list_workflows")["workflows"]:
            if w["name"] != workflow:
                continue
            for m in w["missing"]:
                skipped = plan.absent.get(m["name"]) is False    # --skip: unverified anyway
                fed = plan.absent.get(m["name"]) and m["push_only"]
                if not skipped and not fed:
                    return f"the script calls {m['name']}, which was not created here"
        return ""


# =============================================================================
# The run
# =============================================================================

class Report:
    """Counts in memory, one line per frame in a file next to the report."""

    def __init__(self, path: Path, log):
        self.file, self.log = path, log
        self.f = open(path, "w", encoding="utf-8")
        self.status: Counter = Counter()
        self.reasons: dict[str, Counter] = {CANNOT: Counter(), SAME_CODE: Counter()}
        self.details = 0   # reproduced frames with other details
        self.shown = 0

    def add(self, item: dict) -> None:
        self.f.write(json.dumps(item) + "\n")
        self.status[item["status"]] += 1
        if item["status"] in self.reasons:
            c = self.reasons[item["status"]]
            c[item["reason"] if item["reason"] in c or len(c) < 200 else "(other reasons)"] += 1
        other = item["status"] == REPRODUCED and bool(item.get("details"))
        self.details += other
        if item["status"] == DIFFERS or other:
            self.shown += 1
            if self.shown <= SHOWN and other:
                self.log(f"  same code {item['code']}, other details: {item['workflow']} wf_seq {item['wf_seq']}: "
                         + "; ".join(f"{k} recorded {was!r}, got {got!r}" for k, (was, got) in item["details"].items()))
            elif self.shown <= SHOWN:
                self.log(f"  differs: {item['workflow']} wf_seq {item['wf_seq']}: recorded {item['code']} ({item['msg']}), "
                         f"got {item['got']} ({item.get('got_msg')})" + (f" [{item['reason']}]" if item["reason"] else ""))
            elif self.shown == SHOWN + 1:
                self.log("  ... more in the report")

    def close(self) -> None:
        self.f.close()


def item_of(r: dict) -> dict:
    res = r["result"]
    prov = res.get("prov") or {}
    return {"boot_id": r.get("boot_id"), "seq": r.get("seq"), "workflow": res.get("workflow") or "main",
            "wf_seq": prov.get("wf_seq"), "wf_gen": prov.get("wf_gen"), "source": res.get("source") or DEFAULT_SOURCE,
            "frame": r.get("frame"), "config": r.get("config"), "code": res.get("code"), "msg": res.get("msg"),
            "status": CANNOT, "reason": "", "got": None}


def details(recorded: dict, got: dict) -> dict:
    """What the two results say differently beside the code: name -> [recorded, got]."""
    return {k: [recorded.get(k), got.get(k)] for k in DETAILS if recorded.get(k) != got.get(k)}


def judge(item: dict, invalid: list[str], relaxed: list[str]) -> None:
    """`invalid`: the replay cannot have had the recorded conditions. `relaxed`: an option
    allowed others. Either way the same code proves nothing."""
    if item["got"] == item["code"]:
        why = invalid + relaxed
        item["status"], item["reason"] = (SAME_CODE, "; ".join(why)) if why else (REPRODUCED, "")
    elif invalid:
        item["status"], item["reason"] = CANNOT, "; ".join(invalid)
    else:
        item["status"], item["reason"] = DIFFERS, "; ".join(relaxed)


def reproduce(b: Bundle, a, rep: Report, log=print) -> dict:
    P = _import_live()[0]
    live_project = Path(a.project).resolve() if a.project else None
    for r in b.records(b.skipped):
        item = item_of(r)
        why = r.get("skip") or "no_config"
        item["reason"] = SKIP_TEXT.get(why, why) + (f" ({r['note']})" if r.get("note") else "")
        rep.add(item)

    for n, (group, offsets) in enumerate(b.groups.items(), 1):
        config, workflow = group
        log(f"[{n}/{len(b.groups)}] workflow {workflow}, config {config[:12]}: {len(offsets)} frames")
        todo = b.records(offsets)
        rec = next(todo, None)
        tmp = Path(tempfile.mkdtemp(prefix="xi-repro-"))

        def rest(why: str) -> None:
            nonlocal rec
            while rec is not None:
                rep.add({**item_of(rec), "reason": why})
                rec = next(todo, None)

        try:
            cfg = b.config(config)
            plan = None
            while rec is not None:
                # A frame that hangs or kills the backend costs its session, not the rest.
                with Session(tmp, a) as s:
                    have = s.manifests(live_project)
                    if plan is None:
                        plan = Plan(b, cfg, group, have, a, tmp)
                        if sinks := sorted(k for k, push in plan.absent.items() if push):
                            note = f"not created, they are sinks: {', '.join(sinks)}"
                            if note not in b.notes:
                                b.notes.append(note)
                        write_project(tmp / "project", cfg, workflow, plan, live_project)
                    relaxed = plan.relaxed + [f"changed bundle file: {x}" for x in cfg["bad"]] + s.open(
                        tmp / "project", cfg, plan, have)
                    if a.backend_arg:
                        relaxed.append("--backend-arg")
                    while rec is not None:
                        item, t = item_of(rec), b.boots[rec.get("boot_id") or ""]
                        changed, lossy = [], 0
                        try:
                            for path in (paths := b.frame_files(item["frame"])):
                                try:
                                    res, lossy = s.run(item["source"], path, item["frame"], workflow)
                                    break
                                except Cannot as e:
                                    if path != paths[-1]:
                                        continue
                                    if b.check or "does not match its hash" not in str(e):
                                        raise
                                    b.mismatch(f"frames/{path.name[:12]}{path.suffix} does not match its hash (torn or changed)", changed)
                                    res, lossy = s.run(item["source"], path, "", workflow)
                            if res.get("class") == "dropped":
                                raise Cannot("the replay dropped this frame")
                        except Cannot as e:
                            rep.add({**item, "reason": str(e)})
                            rec = next(todo, None)
                            continue
                        except (TimeoutError, P.CmdTimeoutError, P.ConnectionLostError, ConnectionError) as e:
                            rep.add({**item, "reason": f"did not finish: {e}"})
                            rec = next(todo, None)
                            break
                        item["got"], item["got_msg"] = res.get("code"), res.get("msg")
                        item["details"] = details(rec["result"], res)
                        invalid = [x for x in (
                            f"the image was kept as JPEG (quality {lossy}), its pixels are not the recorded ones" if lossy else "",
                            t.overlap(workflow, item["wf_gen"] or 0, item["seq"] or 0),
                            "the script uses xi::kv state (or may: the source does not rule it out), which the bundle does not hold" if cfg["uses_kv"] else "",
                            s.reached(workflow, plan)) if x]
                        judge(item, invalid, relaxed + ["changed bundle file: " + x for x in changed])
                        rep.add(item)
                        rec = next(todo, None)
        except (Cannot, BundleError, BatchAbort, P.ProtocolError, P.CmdTimeoutError, P.ConnectionLostError) as e:
            rest(str(e))
        except (KeyError, TypeError, ValueError, AttributeError) as e:
            rest(f"unreadable config snapshot: {e!r}")
        finally:
            if a.keep:
                log(f"    kept: {tmp}")
            else:
                shutil.rmtree(tmp, ignore_errors=True)
    return {"undeclared_plugins": sorted(b.undeclared)}


# =============================================================================
# Report
# =============================================================================

def summary(b: Bundle, rep: Report) -> dict:
    st = rep.status
    return {"frames": sum(st.values()), **{k: st[k] for k in (REPRODUCED, SAME_CODE, DIFFERS, CANNOT)},
            DETAILS_DIFFER: rep.details,
            "reasons": dict(rep.reasons[CANNOT]), "unverified": dict(rep.reasons[SAME_CODE]),
            "bundle_problems": b.problems(), "lost_events": dict(b.lost), "results_unaccounted": b.unaccounted,
            "torn_records": b.torn, "omitted": dict(b.omitted), "pruned_records": b.pruned}


def exit_code(s: dict, ignore_details: bool = False) -> int:
    if s[DIFFERS] or (s[DETAILS_DIFFER] and not ignore_details):
        return 1
    return 0 if s[REPRODUCED] and s[REPRODUCED] == s["frames"] and not s["bundle_problems"] else 3


def print_summary(s: dict, notes: list[str], log=print) -> None:
    log(f"\n{s['frames']} frames: {s[REPRODUCED]} reproduced, {s[SAME_CODE]} same code but unverified, "
        f"{s[DIFFERS]} differ, {s[CANNOT]} cannot be reproduced")
    if s[DETAILS_DIFFER]:
        log(f"  {s[DETAILS_DIFFER]} of the reproduced ones have another message, class or reason code than the recorded result")
    for why, n in s["unverified"].items():
        log(f"  same code, not a reproduction {n}: {why}")
    for why, n in s["reasons"].items():
        log(f"  cannot reproduce {n}: {why}")
    for x in s["bundle_problems"]:
        log(f"  the bundle is not complete: {x}")
    for why, n in s["omitted"].items():
        log(f"  {n} results were not recorded on purpose: {why}")
    if s["pruned_records"]:
        log(f"  {s['pruned_records']} older records were removed by the bundle's size or age limit")
    for x in notes:
        log(f"  note: {x}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("bundle", help="bundle folder (record_save's bundle_dir)")
    ap.add_argument("--project", help="project to copy plugins/ and assets/ from (read only)")
    ap.add_argument("--plugins-dir", action="append", default=[], metavar="DIR", help="extra plugin folder (repeatable)")
    ap.add_argument("--out", default=".", help="folder for the JSON report (default: cwd)")
    ap.add_argument("--workflow", help="only this workflow")
    ap.add_argument("--limit", type=int, default=0, help="only the first N records")
    ap.add_argument("--create", action="append", default=[], metavar="INSTANCE",
                    help="create this instance although it is a sink, external, undeclared or was not used (repeatable). "
                         "IT MAY MOVE REAL EQUIPMENT")
    ap.add_argument("--allow-undeclared", action="append", default=[], metavar="PLUGIN",
                    help="create the instances of this plugin although its plugin.json does not declare external "
                         "(repeatable). IT MAY MOVE REAL EQUIPMENT")
    ap.add_argument("--skip", action="append", default=[], metavar="INSTANCE", help="do not create this instance (repeatable)")
    ap.add_argument("--timeout", type=float, default=20.0, help="per frame, seconds")
    ap.add_argument("--allow-plugin-mismatch", action="store_true", help="run although a plugin is not the recorded one")
    ap.add_argument("--allow-def-mismatch", action="store_true", help="run although a def or param could not be restored")
    ap.add_argument("--ignore-details", action="store_true",
                    help="exit 0 also when a reproduced frame has another message, class or reason_code")
    ap.add_argument("--ignore-hashes", action="store_true", help="run although bundle files do not match their hash")
    ap.add_argument("--backend-exe", default=str(REPO / "backend" / "build" / "Release" / "xinsp-backend.exe"))
    ap.add_argument("--backend-arg", action="append", default=[], help="extra backend flag; no frame counts as reproduced then")
    ap.add_argument("--keep", action="store_true", help="keep the temporary projects")
    a = ap.parse_args(argv)
    started = _dt.datetime.now()
    try:
        if not Path(a.backend_exe).exists():
            raise BundleError(f"no backend at {a.backend_exe}")
        b = Bundle(Path(a.bundle).resolve(), not a.ignore_hashes, a.workflow, a.limit)
    except BundleError as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    path = out / f"repro-{started.strftime('%Y%m%d-%H%M%S')}.json"
    rep = Report(path.with_suffix(".frames.jsonl"), print)
    try:
        info = reproduce(b, a, rep)
    finally:
        rep.close()
    s = summary(b, rep)
    path.write_text(json.dumps({
        "schema": SCHEMA, "bundle": str(b.root), "started": started.isoformat(timespec="seconds"),
        "finished": _dt.datetime.now().isoformat(timespec="seconds"), "summary": s, **info,
        "notes": b.notes, "frames_file": rep.file.name}, indent=1), encoding="utf-8")
    print_summary(s, b.notes)
    print(f"wrote {path}")
    return exit_code(s, a.ignore_details)


if __name__ == "__main__":
    sys.exit(main())
