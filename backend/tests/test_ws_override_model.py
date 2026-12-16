"""Random sequences of what can happen to an instance and its machine override, over the real
backend, against a small reference model: rename, create, remove, enable, disable, override
edits and removed keys, put_asset, defs of both layers that name an asset, parts of defs, defs the
plugin refuses, prepare with and without a commit, rollback, save, commit, discard, a project file
edited by hand, opening another project, a plugin that faults (on_fault: reinit), a killed
backend, and files that cannot be written or stored. After each step every live instance must
say what the model says:

  1. an output somebody switched off is off until somebody enables it, also in the next backend;
  2. an override applies to exactly the instance it was written for, under whatever name;
  3. a machine_only value applies only in the project it was set in;
  4. a command replies ok exactly when it happened;
  5. an instance has the bytes its def names, whatever was put under that name since, and the
     project folder has every version its defs name, and no other old ones;
  6. what runs is what a new object made from the files would run: after a fault, a removed key, a
     part of a def, a prepare that nobody committed;
  7. an instance whose def the plugin refuses does not run, and keeps that def until it gets a
     better one;
  8. a commit that was cut short is finished as it was, without what was edited since;
  9. a rollback that nobody saved is gone after a restart, with both its layers, and one that
     nobody committed is gone after a discard: the machine override never stays with a project
     it was not made for. What is kept for that goes when nothing can come back any more.

  test_ws_override_model.py <backend> <switch_probe_plugin> <switch_probe_staged> [--seeds A-B] [--steps N]

A failing seed prints its steps; the same seed does the same again."""
import argparse
import base64
import copy
import ctypes
import hashlib
import json
import os
from pathlib import Path
import random
import shutil
import socket
import subprocess
import sys
import tempfile
import time

try:
    import websocket
except ImportError:
    sys.exit(77)

ap = argparse.ArgumentParser()
ap.add_argument("exe"); ap.add_argument("plugin"); ap.add_argument("staged")
ap.add_argument("--seeds", default="1-12")
ap.add_argument("--steps", type=int, default=60)
A = ap.parse_args()
WIN = os.name == "nt"
NAMES = ["a", "b", "c", "d"]
PLUGINS = ["plc", "robot"]          # an override is for one of them; robot stages its def
PROJECTS = ["p1", "p2"]
FILES = ["x.bin", "sub/y.bin"]
NEVER = 99                          # a version nobody put
REFUSED = 13                        # the plugin takes no def with this n
GONE = "taken out"                  # what a machine override says about a key that it removes
def text(v): return f"version {v}"
def sha(v): return hashlib.sha256(text(v).encode()).hexdigest()
def ref(t): return {"$asset": t[0], "sha256": sha(t[1])} if t else ""


# ---- the model -----------------------------------------------------------------------------
# An instance is known by its key: the name it was created with, or a fresh one when another
# instance of the project has that. disk = {"inst": {name: [key, plugin, n, t, layer]}, "dirs": {names},
# "files": {asset: version}}. t = (asset, version), () = none.

def others(o): return [w for l in o["layers"].values() for w in l["others"]]


class Model:
    def __init__(self):
        self.ov = {}        # key -> {"plugin", "n": int|None, "t": t|None, "auto": {project: bool},
                            #         "base": (n, t) of the project it was written against,
                            #         "layers": {project: {"now": id, "others": [{"id", "n", "t", "base"}]}}}:
                            # n and t from before a rollback, while that may come back
        self.ids = 0
        self.cut = False    # a rollback was killed before that save
        self.canon = {p: {"inst": {}, "dirs": set(), "files": {}} for p in PROJECTS}
        self.work = {p: None for p in PROJECTS}      # the scratch
        self.pending = {}                            # project whose commit was cut short -> what was committed
        self.proj = None; self.wc = False
        self.live = {}                               # name -> dict(key, plugin, n, t, auto, on, off, layer)
        self.staged = {}                             # name -> (key, value) that a commit_group makes live
        self.off = set()                             # (project, key) somebody switched off
        self.idle = set()                            # off, but nobody said so: until the project is closed

    @property
    def disk(self): return self.work[self.proj] if self.wc else self.canon[self.proj]

    def eff(self, i, k="n"):
        o = self.ov.get(i["key"])
        v = o[k] if o and o["plugin"] == i["plugin"] and o[k] is not None else i[k]
        return v if v != GONE else 0 if k == "n" else ()

    def bad(self, i): return self.eff(i) == REFUSED      # it does not run

    def gone(self, i):
        k = (self.proj, i["key"])
        self.last_plugin[k] = i["plugin"]
        if self.bad(i): return                           # it was never asked to do anything
        (self.off.add if i["off"] else self.off.discard)(k)
        (self.idle.add if i["auto"] and not i["on"] and not i["off"] else self.idle.discard)(k)

    last_plugin = None

    def make(self, key, plugin, n, t, layer=""):
        k = (self.proj, key)
        o = self.ov.get(key)
        auto = bool(o and o["plugin"] == plugin and o["auto"].get(self.proj))
        known = self.last_plugin.get(k, plugin)
        if (k in self.off or k in self.idle or k in self.known) and known != plugin: self.off.add(k)   # in doubt
        off = k in self.off
        return dict(key=key, plugin=plugin, n=n, t=t, layer=layer, auto=auto, off=off, on=auto and not off and k not in self.idle)

    @property
    def known(self): return self.last_plugin

    def close(self):
        for i in self.live.values(): self.gone(i)
        self.live = {}; self.staged = {}

    def end_session(self):
        self.idle.clear()
        self.last_plugin = {k: p for k, p in self.last_plugin.items() if k in self.off}

    def roll(self, p):
        if p in self.pending: self.canon[p] = self.pending.pop(p)

    def load(self):
        for k, _, n, t, layer in self.disk["inst"].values():
            o = self.ov.get(k)
            l = o and o["layers"].get(self.proj)
            if l and l["now"] != layer:
                w = next((w for w in l["others"] if w["id"] == layer), l["others"][0])
                have = dict(id=l["now"], n=o["n"], t=o["t"], base=o["base"])
                l["now"], o["n"], o["t"], o["base"] = w["id"], w["n"], w["t"], w["base"]
                w.update(have)
        self.live = {n: self.make(*v) for n, v in self.disk["inst"].items()}
        self.settle()

    def settle(self):
        """Nothing but the present layer on disk, here or in the working copy: forget the others."""
        if self.proj in self.pending: return
        there = {}
        for d in (self.canon[self.proj], self.work[self.proj]):
            for v in (d or {"inst": {}})["inst"].values(): there.setdefault(v[0], set()).add(v[4])
        for k in list(self.ov):
            l = self.ov[k]["layers"].get(self.proj)
            if not l: continue
            if there.get(k, set()) <= {l["now"]}: del self.ov[k]["layers"][self.proj]
            else: l["others"] = l["others"][:1] + [w for w in l["others"][1:] if w["id"] in there[k]]
            self._tidy(k)

    def open(self, p, wc, same_session=False):
        self.close()
        if not same_session: self.end_session()
        self.roll(p)
        if wc and self.work[p] is None: self.work[p] = copy.deepcopy(self.canon[p])
        self.proj, self.wc = p, wc
        self.load()

    def new_key(self, name):
        have = {i["key"] for i in self.live.values()}
        if name not in have: return name
        key, n = f"{name}~{self.proj}", 2
        while key in have: key, n = f"{name}~{self.proj}.{n}", n + 1
        return key

    def save(self, name):
        i = self.live[name]
        l = self.ov.get(i["key"], {"layers": {}})["layers"].get(self.proj)
        if l: i["layer"] = l["now"]
        self.disk["inst"][name] = [i["key"], i["plugin"], i["n"], i["t"], i["layer"]]
        self.disk["dirs"].add(name)
        self.settle()

    # One command, done. False = it must be refused, and nothing changes.
    def do(self, op, *a):
        if op not in ("project", "ref", "machine", "clear", "rollback", "prepare", "cgroup"):
            return getattr(self, "do_" + op)(*a)
        # A new def. The plugin may refuse it; the first one it takes after it refused one is the
        # first one of the object.
        was, before = self.bad(self.live[a[0]]), copy.deepcopy(self.__dict__)
        ok = getattr(self, "do_" + op)(*a)
        i = self.live[a[0]]
        o = before["ov"].get(i["key"])
        if op == "clear" and o and o["plugin"] != i["plugin"]: return ok   # only the file changes: the plugin gets no def
        if ok and self.bad(i) and op not in ("prepare", "cgroup"):   # (prepared, it still has the old one)
            self.__dict__ = before
            return False
        if ok and was and not self.bad(i):
            k = (self.proj, i["key"])
            o = self.ov.get(i["key"])
            i["auto"] = bool(o and o["plugin"] == i["plugin"] and o["auto"].get(self.proj))
            i["off"] = k in self.off
            i["on"] = i["auto"] and not i["off"] and k not in self.idle
        if ok and op not in ("prepare", "cgroup"): self.staged.pop(a[0], None)
        return ok

    def do_create(self, name, plugin):
        if name in self.live: return None
        i = self.make(self.new_key(name), plugin, 0, ())
        self.live[name] = i
        self.save(name)
        return True

    def do_remove(self, name, delete):
        if name not in self.live: return False
        self.gone(self.live.pop(name)); self.staged.pop(name, None)
        self.disk["inst"].pop(name, None)
        if delete: self.disk["dirs"].discard(name)
        self.settle()
        return True

    def do_rename(self, a, b):
        if a not in self.live or b in self.live or b in self.disk["dirs"]: return False
        i = self.live[b] = self.live.pop(a); self.staged.pop(a, None)
        i["on"] = i["on"] and i["auto"]          # a new object: what was enabled by hand only is off
        self.disk["inst"].pop(a); self.disk["dirs"].discard(a)
        self.save(b)
        return True

    def do_crash(self, name):
        i = self.live[name]
        if self.bad(i): return False                  # nobody gets in to crash it
        if i["plugin"] == "plc": i["on"] = i["on"] and i["auto"]     # a new object, like a rename (a staged one is kept)
        return None                                   # the command fails, and it happened

    def do_prepare(self, name, key, v):
        i = self.live[name]
        if key == "t" and v[1] == NEVER: return False
        t = copy.deepcopy(self); t.live[name][key] = v
        if t.bad(t.live[name]): return False
        if i["plugin"] == "robot": self.staged[name] = (key, v)
        else: i[key] = v; self._applied(i)
        return True

    def do_cgroup(self, name):
        if name in self.staged: k, v = self.staged.pop(name); self.live[name][k] = v
        return True

    def do_switch(self, name, on):
        if self.bad(self.live[name]): return False
        self.live[name].update(on=on, off=not on)
        return True

    def do_project(self, name, n):
        self.live[name]["n"] = n
        self._base(self.live[name])
        self._applied(self.live[name])
        return True

    def do_ref(self, name, t):
        if t[1] == NEVER: return False
        self.live[name]["t"] = t
        self._base(self.live[name])
        self._applied(self.live[name])
        return True

    def do_put(self, name, v):
        self.disk["files"][name] = v
        return True

    def do_rollback(self, name, gen, n, t):
        i = self.live[name]
        o = self.ov.get(i["key"])
        applies = o and o["plugin"] == i["plugin"]
        before = applies and dict(n=o["n"], t=o["t"], base=(i["n"], i["t"]))
        for k, v in (("n", n), ("t", t)):
            if applies and o[k] is not None: o[k] = v
            else: i[k] = v
        if applies:
            self.ids += 1
            l = o["layers"].setdefault(self.proj, {"now": i["layer"], "others": []})
            l["others"] = [w for w in l["others"] if w["id"] != l["now"]] + [dict(before, id=l["now"])]
            l["now"] = self.ids
            self._base(i)
            # Only the machine layer moved: there is nothing to save.
            if self.disk["inst"][name][2:4] == [i["n"], i["t"]] and not self.cut: self.save(name)
        return True

    # Versions the project in `d` names, or an instance runs with from the project layer.
    def pinned(self, d, live=()):
        ts = {i[3] for i in d["inst"].values()} | {i["t"] for i in live}
        return {t[1] for t in ts if t and d["files"].get(t[0]) != t[1]}

    def _base(self, i):
        o = self.ov.get(i["key"])
        if o and o["plugin"] == i["plugin"]: o["base"] = (i["n"], i["t"])

    def _applied(self, i):   # an effective def: the plugin takes auto_enable from it, if it is there
        o = self.ov.get(i["key"])
        if o and o["plugin"] == i["plugin"] and self.proj in o["auto"]: i["auto"] = o["auto"][self.proj]

    def do_machine(self, name, d):
        i = self.live[name]
        o = self.ov.get(i["key"])
        if o and o["plugin"] != i["plugin"] or (d.get("t") or (0, 0))[1] == NEVER: return False
        o = self.ov.setdefault(i["key"], {"plugin": i["plugin"], "n": None, "t": None, "auto": {}, "layers": {}})
        self._base(i)
        for k in ("n", "t"):
            if k in d:
                o[k] = GONE if d[k] is None else d[k] if d[k] != i[k] else None
                for w in others(o):    # what is set now holds, whatever becomes of the rollback
                    w[k] = GONE if d[k] is None else d[k] if d[k] != w["base"][k == "t"] else None
        if "auto_enable" in d: o["auto"][self.proj] = d["auto_enable"]
        self._applied(i)
        self._tidy(i["key"])
        return True

    def _tidy(self, key):
        o = self.ov[key]
        if o["n"] is None and o["t"] is None and not o["auto"] and not o["layers"]: del self.ov[key]

    def do_clear(self, name, key):
        i = self.live[name]
        o = self.ov.get(i["key"])
        if not o: return False
        if key not in ("n", "t") and o["plugin"] == i["plugin"]: i["auto"] = False
        if key is None: del self.ov[i["key"]]; return True
        self._base(i)
        if key in ("n", "t"):
            o[key] = None
            for w in others(o): w[key] = None
        else: o["auto"].pop(self.proj, None)
        self._applied(i)
        self._tidy(i["key"])
        return True

    def do_save(self, name):
        self.save(name)
        return True

    def do_commit(self):
        if not self.wc: return False
        for n in self.live: self.save(n)
        self.pending.pop(self.proj, None)
        self.canon[self.proj] = copy.deepcopy(self.work[self.proj])
        self.settle()
        return True

    def do_discard(self):
        if not self.wc: return False
        self.roll(self.proj)
        self.close()
        self.work[self.proj] = copy.deepcopy(self.canon[self.proj])
        self.load()
        return True

    def restart(self):   # the next process knows what was switched off, and nothing else
        for i in self.live.values():
            if not self.bad(i): (self.off.add if i["off"] else self.off.discard)((self.proj, i["key"]))
            self.last_plugin[(self.proj, i["key"])] = i["plugin"]
        self.live = {}; self.staged = {}; self.proj = None
        self.end_session()


# ---- the backend ---------------------------------------------------------------------------

class Lost(Exception): pass


class Backend:
    def __init__(self, base):
        self.base, self.proc, self.ws, self.n = base, None, None, 0
        self.log = open(base / "be.log", "ab")

    def start(self):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
        self.proc = subprocess.Popen([A.exe, f"--port={port}", f"--plugins-dir={self.base / 'plugins'}"],
                                     env=dict(os.environ, XINSP2_MACHINE_DIR=str(self.base / "machine"), XINSP2_AUTH=""),
                                     stdin=subprocess.DEVNULL, stdout=self.log, stderr=self.log)
        for _ in range(400):
            try:
                self.ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=60)
                return
            except (ConnectionRefusedError, OSError):
                assert self.proc.poll() is None, "the backend did not start"
                time.sleep(.02)
        raise AssertionError("no connection")

    def kill(self):
        self.proc.kill(); self.proc.wait(timeout=20)
        try: self.ws.close(timeout=0)
        except Exception: pass

    def send(self, cmd, args):
        self.n += 1
        self.ws.send(json.dumps(dict(type="cmd", name=cmd, id=self.n, args=args)))

    def cmd(self, _cmd, **args):
        self.send(_cmd, args)
        while True:
            m = json.loads(self.ws.recv())
            if m["type"] == "rsp" and m["id"] == self.n: return m

    def ok(self, _cmd, **args):
        r = self.cmd(_cmd, **args)
        assert r["ok"], (_cmd, args, r)
        d = r.get("data")
        return json.loads(d) if isinstance(d, str) else d


WIRE = {
    "create": lambda n, p: ("create_instance", dict(name=n, plugin=p)),
    "remove": lambda n, d: ("remove_instance", dict(name=n, delete_folder=d)),
    "rename": lambda a, b: ("rename_instance", dict(name=a, new_name=b)),
    "switch": lambda n, on: ("exchange_instance", dict(name=n, cmd=dict(command="enable" if on else "disable"))),
    "project": lambda n, v: ("set_instance_def", {"name": n, "def": {"n": v}}),
    "machine": lambda n, d: ("set_instance_def", {"name": n, "layer": "machine",
                                                  "def": {**d, **({"t": ref(d["t"])} if d.get("t") else {})}}),
    "prepare": lambda n, k, v: ("prepare_instance", {"name": n, "def": {k: ref(v) if k == "t" else v}}),
    "cgroup": lambda n: ("commit_group", dict(instances=[n])),
    "crash": lambda n: ("exchange_instance", dict(name=n, cmd=dict(crash=True))),
    "ref": lambda n, t: ("set_instance_def", {"name": n, "def": {"t": ref(t)}}),
    "put": lambda n, v: ("put_asset", dict(name=n, bytes=base64.b64encode(text(v).encode()).decode())),
    "rollback": lambda name, gen, n, t: ("rollback", dict(instance=name, to_gen=gen)),
    "clear": lambda n, k: ("clear_override", dict(instance=n, **({} if k is None else {"keys": [k]}))),
    "save": lambda n: ("save_instance_config", dict(name=n)),
    "commit": lambda: ("commit_working_copy", {}),
    "discard": lambda: ("discard_working_copy", {}),
}


class Locked:
    nothing = False     # True: the command must not have done anything to the project
    """A file nobody else can open, replace or remove while this is alive (Windows)."""
    def __init__(self, path):
        k = ctypes.windll.kernel32
        k.CreateFileW.restype = ctypes.c_void_p
        self.h = k.CreateFileW(str(path), 0x80000000, 0, None, 3, 0x02000000, None)
        assert self.h not in (None, ctypes.c_void_p(-1).value), path

    def close(self): ctypes.windll.kernel32.CloseHandle(ctypes.c_void_p(self.h))


class Blocked:
    """atomic_write() of `path` fails: its temp name is a folder."""
    def __init__(self, path):
        self.d = Path(str(path) + ".tmp")
        self.made = not self.d.exists()
        if self.d.is_file(): self.d.unlink(); self.made = True
        self.d.mkdir(parents=True, exist_ok=True)

    def close(self): self.d.rmdir()


def run(seed, base):
    rnd = random.Random(seed)
    trace = []
    for p in PLUGINS:
        d = base / "plugins" / p
        d.mkdir(parents=True)
        shutil.copy(A.staged if p == "robot" else A.plugin, d / (p + ".dll"))
        (d / "plugin.json").write_text(json.dumps(dict(name=p, dll=p + ".dll", factory="xi_plugin_create", has_ui=False, on_fault="reinit",
                                                       machine_only=["auto_enable"], manifest=dict(sticky=["switched_off"]))))
    (base / "machine").mkdir()
    for p in PROJECTS:
        (base / p / "instances").mkdir(parents=True)
        (base / p / "project.json").write_text(json.dumps(dict(name=p)))
        (base / p / "notes.txt").write_text("nobody reads this")
    be = Backend(base)
    be.start()
    M = Model()
    M.last_plugin = {}
    stored = {1}                 # versions whose content the backend has seen
    gens = {}                    # (project, key, plugin) -> {def_gen: (n, t)}; a rename keeps the history
    count = dict(steps=0, refused=0, faults=0, kills=0, crashes=0, spoiled=0)

    def root(m): return base / m.proj / (".xinsp_work" if m.wc else "")

    def real_key(m, key): return key.replace("~" + m.proj, real_key.suffix[m.proj]) if "~" in key else key
    real_key.suffix = {}
    for p in PROJECTS:   # xi_machine_override.hpp new_key()
        f = (base / p).resolve().as_posix()
        h = 2166136261
        for c in (f.lower() if WIN else f).encode(): h = ((h ^ c) * 16777619) & 0xffffffff
        real_key.suffix[p] = "~%08x" % h

    def check(m):
        """What is wrong, or None."""
        data = be.ok("list_instances")
        names = {i["name"] for i in (data if isinstance(data, list) else data["instances"]) if not i["name"].startswith("@")}
        if names != set(m.live): return f"instances {names} != {set(m.live)}"
        for n, i in m.live.items():
            lay = be.ok("get_instance_def", name=n, layers=True)
            bad = m.bad(i)
            if bad:
                e = be.cmd("exchange_instance", name=n, cmd={})
                if e["ok"] or "does not run" not in e["error"]: return f"{n} must not run: {e}"
                st = dict(enabled=i["on"], asset=text(m.eff(i, "t")[1]) if m.eff(i, "t") else "")
            else:
                e = be.cmd("exchange_instance", name=n, cmd={})
                if not e["ok"]: return f"{n} must run: {e}"
                st = json.loads(e["data"]) if isinstance(e["data"], str) else e["data"]
            o = m.ov.get(i["key"])
            want = None
            if o and o["plugin"] == i["plugin"]:
                want = {}
                if o["n"] is not None: want["n"] = None if o["n"] == GONE else o["n"]
                if o["t"] is not None: want["t"] = None if o["t"] == GONE else ref(o["t"])
                if m.proj in o["auto"]: want["auto_enable"] = o["auto"][m.proj]
            e = {"n": 0, "t": "", **lay["effective"]}    # a key that was taken out is at its default
            have = (e["n"], lay["project"]["n"], lay["machine"], lay.get("machine_file", n + ".json"), st["enabled"],
                    e["t"], lay["project"]["t"], st["asset"])
            need = (m.eff(i), i["n"], want, real_key(m, i["key"]) + ".json", i["on"],
                    ref(m.eff(i, "t")), ref(i["t"]), text(m.eff(i, "t")[1]) if m.eff(i, "t") else "")
            if have != need: return f"{n}: (effective n, project n, machine, file, enabled, effective t, project t, asset) {have} != {need}"
        dirs = {d.name for d in (root(m) / "instances").iterdir()}
        if dirs != m.disk["dirs"]: return f"folders {dirs} != {m.disk['dirs']}"
        listed = {a["name"]: a for a in be.ok("list_assets")["assets"]}
        if {k: a["sha256"] for k, a in listed.items()} != {k: sha(v) for k, v in m.disk["files"].items()} or \
                not all(a["def_gen"] for a in listed.values()): return f"list_assets {listed} != {m.disk['files']}"
        for where, d, live in ((root(m), m.disk, m.live.values()), (base / m.proj, m.canon[m.proj], () if m.wc else m.live.values())):
            if d is not m.disk and m.proj in m.pending: continue     # half a commit
            a = where / "assets"
            have = {f.relative_to(a).as_posix(): f.read_text() for f in a.rglob("*") if f.is_file()}
            need = {**{k: text(v) for k, v in d["files"].items()}, **{".pinned/" + sha(v): text(v) for v in m.pinned(d, live)}}
            if d is m.disk and have != need: return f"assets in {where} {have} != {need}"
            # Committed with the defs of that moment, so it may have more than it needs, never less.
            if not need.items() <= have.items(): return f"assets in {where} {have} lack some of {need}"
        files = {f.stem for f in (base / "machine" / "overrides").glob("*.json")}
        keys = set()
        for k in m.ov:
            p = k.split("~")[1].split(".")[0] if "~" in k else ""
            keys.add(k.replace("~" + p, real_key.suffix[p]) if p else k)
        if files != keys: return f"override files {files} != {keys}"
        for k, o in m.ov.items():
            p = k.split("~")[1].split(".")[0] if "~" in k else ""
            f = base / "machine" / "overrides" / ((k.replace("~" + p, real_key.suffix[p]) if p else k) + ".json")
            have = {Path(x).name: len(l["others"]) for x, l in json.loads(f.read_text()).get("layers", {}).items()}
            need = {p: len(l["others"]) for p, l in o["layers"].items()}
            if have != need: return f"layers kept in {f.name}: {have} != {need}"
        return None

    def opened(p, wc):
        be.ok("open_project", folder=str(base / p), working_copy=wc)
        M.open(p, wc)

    def recover(candidates):
        """After a kill: one of these is the truth."""
        nonlocal M
        be.start()
        p, wc = rnd.choice(PROJECTS) if rnd.random() < .3 else candidates[0].proj, rnd.random() < .8
        trace.append(("restart", p, wc))
        for c in candidates: c.restart()
        # What is recorded as switched off: tells apart what looks the same (off, and no auto_enable).
        marks = [json.loads(f.read_text()) for f in (base / "machine" / "switched_off").glob("*.json")]
        marks = {(Path(m["project"]).name, m["instance"]) for m in marks}
        candidates = sorted(candidates, key=lambda c: {(p, k.replace("~" + p, real_key.suffix[p])) for p, k in c.off} != marks)
        be.ok("open_project", folder=str(base / p), working_copy=wc)
        why, left = [], []
        for c in candidates:
            c.open(p, wc)
            w = check(c)
            if w: why.append(w)
            else: left.append(c)
        assert left, "after a kill: " + " / ".join(why)
        M = left[0]
        # Candidates that look the same now may differ in the project that is not open: look.
        if len(left) > 1:
            q = next(x for x in PROJECTS if x != p)
            for proj, w in ((q, True), (q, False), (p, not wc), (p, wc)):
                be.ok("open_project", folder=str(base / proj), working_copy=w)
                for c in left: c.open(proj, w)
                left = [c for c in left if check(c) is None]
                assert left, "after a kill, in " + proj
            M = left[0]

    def value(): return REFUSED if rnd.random() < .12 else rnd.randint(1, 5)

    def pick():
        live = sorted(M.live)
        if live and rnd.random() < .14:
            n = rnd.choice(live)
            r = rnd.random()
            if r < .35: return "crash", n
            if r < .70:
                k = rnd.choice("nt")
                return "prepare", n, k, value() if k == "n" else (rnd.choice(FILES), NEVER if rnd.random() < .1 else rnd.choice(sorted(stored)))
            if not M.bad(M.live[n]) or n in M.staged: return "cgroup", n
        r = rnd.random()
        if not live or r < .10: return "create", rnd.choice(NAMES), rnd.choice(PLUGINS) if rnd.random() < .3 else PLUGINS[0]
        n = rnd.choice(live)
        if r < .28: return "rename", n, rnd.choice(NAMES)
        if r < .34: return "remove", n, rnd.random() < .6
        if r < .43: return "switch", n, True
        if r < .51: return "switch", n, False
        t = (rnd.choice(FILES), NEVER if rnd.random() < .1 else rnd.choice(sorted(stored)))
        if r < .60: return "machine", n, {"auto_enable": rnd.random() < .8} if rnd.random() < .4 else \
            {rnd.choice("nt"): None} if rnd.random() < .25 else {"n": value()} if rnd.random() < .5 else {"t": t}
        if r < .63: return "project", n, value()
        if r < .67: return "ref", n, t
        if r < .72: return "put", rnd.choice(FILES), rnd.randint(1, 9)
        if r < .77:
            old = gens.get((M.proj, M.live[n]["key"], M.live[n]["plugin"]))
            if old: g = rnd.choice(sorted(old)); return "rollback", n, g, *old[g]
        if r < .79: return "clear", n, rnd.choice([None, "n", "t", "auto_enable"])
        if r < .82: return "save", n
        if r < .88: return ("commit",)
        return ("discard",)

    def fault(op, a):
        """Make a file operation of this command fail. -> (undo, the command must fail) or None."""
        i = M.live.get(a[0]) if a else None
        ov = base / "machine" / "overrides"
        if op == "machine" and i and (i["key"] not in M.ov or M.ov[i["key"]]["plugin"] == i["plugin"]):
            t = copy.deepcopy(M); t.do(op, *a)
            if i["key"] in t.ov: return Blocked(ov / (real_key(M, i["key"]) + ".json"))
        if op in ("save", "rename") and i: return Blocked(root(M) / "instances" / a[0] / "instance.json")
        if not WIN: return None
        if op == "put" and M.disk["files"].get(a[0], a[1]) != a[1]: return Locked(root(M) / "assets" / a[0])
        if op == "remove" and i: return Locked(root(M) / "instances" / a[0] / "instance.json")
        if op == "rename" and i: return Locked(root(M) / "instances" / a[0])
        if op == "discard" and M.wc: return Locked(root(M) / "notes.txt")
        if op == "commit" and M.wc:
            old = sorted((root(M) / "assets" / ".pinned").glob("*")) if rnd.random() < .6 else []
            if old: f = Locked(rnd.choice(old)); f.nothing = True; return f     # an asset that the commit needs
            return Locked(base / M.proj / "project.json")
        return None

    soon = []                    # what comes next for certain
    try:
        for p in PROJECTS:
            opened(p, False)
            be.ok(*[(c := WIRE["put"](FILES[0], 1))[0]], **c[1])
            M.do_put(FILES[0], 1)
        opened(PROJECTS[0], True)
        for _ in range(A.steps):
            count["steps"] += 1
            r = rnd.random()
            if r < .07:
                p, wc = rnd.choice(PROJECTS), rnd.random() < .75
                trace.append(("open", p, wc))
                opened(p, wc)
            elif r < .085 and M.disk["inst"]:
                # Somebody edits a project file by hand, so that the plugin does not take the def.
                n = rnd.choice(sorted(M.disk["inst"]))
                trace.append(("spoil", n)); count["spoiled"] += 1
                f = root(M) / "instances" / n / "instance.json"
                j = json.loads(f.read_text()); j["config"]["n"] = REFUSED; f.write_text(json.dumps(j))
                M.disk["inst"][n][2] = REFUSED
                opened(M.proj, M.wc)
            elif r < .10:
                trace.append(("kill",)); count["kills"] += 1
                be.kill()
                recover([M])
            else:
                op, *a = soon.pop(0) if soon else pick()
                if op not in ("commit", "discard") and a[0] not in M.live and op != "create": continue
                if op == "create" and a[0] in M.live: continue
                if op == "rename" and a[0] == a[1]: continue
                name, args = WIRE[op](*a)
                after = copy.deepcopy(M)
                want = after.do(op, *a)
                f = fault(op, a) if want and (rnd.random() < .15 or op == "commit" and soon and rnd.random() < .7) else None
                if f:
                    trace.append((op, *a, "(its file operation fails)")); count["faults"] += 1
                    try: rsp = be.cmd(name, **args)
                    finally: f.close()
                    assert not rsp["ok"], f"ok, but the file could not be written: {rsp}"
                    if op == "discard": # the project was closed and opened, with what had been saved
                        M.roll(M.proj)      # a pending commit was finished first
                        M.close(); M.load()
                    elif op == "commit":
                        for n in M.live: M.save(n)
                        # (with one pending, that one has to be finished first, and cannot)
                        if not f.nothing and M.proj not in M.pending: M.roll(M.proj); M.pending[M.proj] = copy.deepcopy(M.work[M.proj])
                elif op == "crash":
                    trace.append((op, *a)); count["crashes"] += 1
                    rsp = be.cmd(name, **args)
                    assert not rsp["ok"] and ("crash" in rsp["error"]) == (want is None), rsp
                    M = after
                    if rnd.random() < .5: time.sleep(rnd.choice([.01, .15]))   # the rebuild comes by itself
                elif want and rnd.random() < (.4 if op == "rollback" else .04) and not (op == "commit" and any(
                        M.disk["inst"][n][2:] != [i["n"], i["t"], M.ov.get(i["key"], {"layers": {}})["layers"].get(M.proj, {"now": i["layer"]})["now"]]
                        for n, i in M.live.items())):
                    trace.append((op, *a, "(killed meanwhile)")); count["kills"] += 1
                    be.send(name, args)
                    time.sleep(rnd.choice([0, .001, .003, .01, .03]))
                    be.kill()
                    both = [copy.deepcopy(M), after]
                    if op in ("create", "remove"):       # only its folder is there
                        c = copy.deepcopy(after if op == "remove" else M)
                        c.disk["dirs"].add(a[0]); both.append(c)
                    if op == "rollback":                 # on record, and not what is on disk
                        c = copy.deepcopy(M); c.cut = True; c.do(op, *a); c.cut = False; both.append(c)
                    if op == "rename":                   # the def of the last save, not the live one
                        c = copy.deepcopy(after)
                        c.disk["inst"][a[1]][2:] = M.disk["inst"][a[0]][2:]; c.ov = copy.deepcopy(M.ov); both.append(c)
                    recover(both)
                else:
                    trace.append((op, *a))
                    rsp = be.cmd(name, **args)
                    assert rsp["ok"] == want, f"reply {rsp}, expected ok={want}"
                    if want or op == "commit": M = after
                    if want and op == "rollback" and rnd.random() < .6:      # what may become of it
                        soon = rnd.choice([[("save", a[0]), ("discard",)], [("commit",), ("discard",)], [("remove", a[0], True)],
                                           [("remove", a[0], False), ("discard",)], [("save", a[0]), ("rollback", *a), ("discard",)]])
                    elif want and op == "rollback" and rnd.random() < .5:     # done, and not saved
                        trace.append(("kill",)); count["kills"] += 1
                        be.kill()
                        recover([M])
                        continue
                    if not want: count["refused"] += 1
                    elif op == "put": stored.add(a[1])
                    elif op in ("project", "ref", "machine", "rollback", "clear"):
                        d = json.loads(rsp["data"]) if isinstance(rsp["data"], str) else rsp["data"]
                        i = M.live[a[0]]
                        if d.get("def_gen"): gens.setdefault((M.proj, i["key"], i["plugin"]), {})[d["def_gen"]] = (M.eff(i), M.eff(i, "t"))
            w = check(M)
            assert w is None, w
        return count
    except Exception as e:
        print(f"\nseed {seed} FAILED after {count['steps']} steps: {type(e).__name__}: {e}")
        for t in trace: print("   ", *t)
        raise
    finally:
        be.kill()
        be.log.close()


def fixed(base):
    """What the random walk would need luck for: a rollback over both layers, and a kill before,
    while and after it is saved; a def that names an asset nobody has once it runs."""
    for p in PLUGINS:
        d = base / "plugins" / p
        d.mkdir(parents=True)
        shutil.copy(A.staged if p == "robot" else A.plugin, d / (p + ".dll"))
        (d / "plugin.json").write_text(json.dumps(dict(name=p, dll=p + ".dll", factory="xi_plugin_create", has_ui=False,
                                                       machine_only=["auto_enable"], manifest=dict(sticky=["switched_off"]))))
    (base / "machine").mkdir()
    proj = base / "p"
    (proj / "instances").mkdir(parents=True)
    (proj / "project.json").write_text('{"name":"p"}')
    ov, inst = base / "machine" / "overrides" / "a.json", proj / "instances" / "a" / "instance.json"
    be = Backend(base)
    T = [ref((FILES[0], v)) for v in (1, 2)]
    put_ = lambda v: be.ok("put_asset", name=FILES[0], bytes=base64.b64encode(text(v).encode()).decode())
    set_ = lambda d, layer="project": be.ok("set_instance_def", name="a", layer=layer, **{"def": d})
    open_ = lambda wc=False: be.ok("open_project", folder=str(proj), working_copy=wc)

    def now():
        d = be.ok("get_instance_def", name="a", layers=True)
        assert d["effective"]["n"] == (d["machine"] or {}).get("n", d["project"]["n"]), d
        return d["effective"]["n"], T.index(d["effective"]["t"]) + 1

    def again(wc=False, opened=True):
        if be.proc and be.proc.poll() is None: be.kill()
        be.start()
        if opened: open_(wc)

    try:
        for plugin in PLUGINS:                       # (one applies a def at once, one stages it)
            shutil.rmtree(base / "machine" / "overrides", ignore_errors=True)
            again()
            be.ok("create_instance", name="a", plugin=plugin)
            put_(1); put_(2)
            set_({"t": T[0]}); g1 = set_({"n": 1}, "machine")["def_gen"]           # 1: n on this machine, t in the project
            set_({"t": T[1]}); set_({"n": 2}, "machine"); be.ok("save_instance_config", name="a")
            assert now() == (2, 2)
            # Killed at some point of the rollback: what was there before, or it whole. The project
            # has no part of it, so it is what was there before.
            for pause in (0, .0005, .001, .002, .004, .008, .015, .03, .06):
                be.send("rollback", dict(instance="a", to_gen=g1)); time.sleep(pause)
                again()
                assert now() == (2, 2), (plugin, pause, now())
            before = ov.read_bytes()
            # Done, and not saved: the same, also when the working copy is thrown away.
            be.ok("rollback", instance="a", to_gen=g1)
            assert now() == (1, 1) and ov.read_bytes() != before
            again()
            assert now() == (2, 2) and ov.read_bytes() == before, (now(), ov.read_text())
            again(True)
            be.ok("rollback", instance="a", to_gen=g1); be.ok("discard_working_copy")
            assert now() == (2, 2), now()
            be.ok("rollback", instance="a", to_gen=g1); be.ok("save_instance_config", name="a")      # saved is not committed
            again(True)
            assert now() == (1, 1)
            be.ok("discard_working_copy")
            assert now() == (2, 2) and ov.read_bytes() == before, (now(), ov.read_text())
            # A commit that does nothing, for the lack of an asset; then one that is done.
            be.ok("create_instance", name="z", plugin=plugin)
            be.ok("exchange_instance", name="z", cmd={"t": ref((FILES[0], NEVER))})
            be.ok("rollback", instance="a", to_gen=g1)
            assert not be.cmd("commit_working_copy")["ok"] and now() == (1, 1)
            be.ok("discard_working_copy")
            assert now() == (2, 2), now()
            # Only the machine layer moves: nothing to save, so a restart has it.
            set_({"n": 3}, "machine"); g3 = set_({"n": 4}, "machine")["def_gen"] - 1
            be.ok("rollback", instance="a", to_gen=g3)
            again(True)
            assert now() == (3, 2), now()
            be.ok("discard_working_copy")
            assert now() == (4, 2), now()
            set_({"n": 2}, "machine")
            be.ok("rollback", instance="a", to_gen=g1); be.ok("remove_instance", name="a", delete_folder=True)
            assert b'"layers"' in ov.read_bytes()
            be.ok("discard_working_copy")                              # it comes back, and so does its layer
            assert now() == (2, 2), now()
            be.ok("rollback", instance="a", to_gen=g1); be.ok("commit_working_copy")
            assert now() == (1, 1) and b'"layers"' not in ov.read_bytes()
            set_({"t": T[1]}); set_({"n": 2}, "machine"); be.ok("commit_working_copy")
            open_(); shutil.rmtree(proj / ".xinsp_work")
            # An override set after it holds, the rest of the rollback does not.
            again()
            be.ok("rollback", instance="a", to_gen=g1); set_({"n": 5}, "machine")
            again()
            assert now() == (5, 2), now()
            set_({"n": 2}, "machine")
            # Killed between the two writes of the save that ends it: instance.json has it.
            be.ok("rollback", instance="a", to_gen=g1)
            unsaved = ov.read_bytes()
            assert b'"layers"' in unsaved
            be.ok("save_instance_config", name="a")
            assert b'"layers"' not in ov.read_bytes()
            be.kill(); ov.write_bytes(unsaved); again()
            assert now() == (1, 1) and b'"layers"' not in ov.read_bytes(), now()
            for pause in (0, .0005, .001, .002, .004, .008):    # or at any point of it: one or the other
                set_({"t": T[1]}); set_({"n": 2}, "machine"); be.ok("save_instance_config", name="a")
                be.ok("rollback", instance="a", to_gen=g1)
                be.send("save_instance_config", dict(name="a")); time.sleep(pause)
                again()
                assert now() in ((1, 1), (2, 2)), (plugin, pause, now())

            # It takes a def and then names an asset that nobody has: the commit failed, health says
            # why, and a recovery goes to the def before it.
            again()
            row = lambda: next(x for x in be.ok("get_health")["components"] if x["kind"] == "instance" and x["name"] == "a")
            set_({"n": 3}, "machine")
            be.ok("exchange_instance", name="a", cmd={"teach": ref((FILES[0], NEVER))})
            be.ok("prepare_instance", name="a", **{"def": {"n": 4}}) if plugin == "robot" else None
            r = be.cmd("commit_group", instances=["a"]) if plugin == "robot" else \
                be.cmd("set_instance_def", name="a", layer="machine", **{"def": {"n": 4}})
            assert not r["ok"] and FILES[0] in json.dumps(r), r
            assert (row()["health"], row()["reason_code"]) == ("failed", "asset_missing"), row()
            if plugin == "robot": be.ok("accept_partial_commit")
            be.ok("exchange_instance", name="a", cmd={"t": T[0]})              # taught again, and now it is there
            assert row()["health"] == "ok", row()
            be.ok("exchange_instance", name="a", cmd={"t": ref((FILES[0], NEVER))})
            assert (row()["health"], row()["reason_code"]) == ("failed", "asset_missing"), row()
            set_({"t": T[0]})
            assert row()["health"] == "ok", row()
            be.ok("rollback", instance="a", to_gen=g1)
            be.ok("remove_instance", name="a", delete_folder=True)      # nothing of it can come back
            assert b'"layers"' not in ov.read_bytes()
            be.ok("clear_override", instance="a")
    finally:
        be.kill()
        be.log.close()


lo, _, hi = A.seeds.partition("-")
total, failed, t0 = {}, [], time.time()
if int(lo) == 1:
    tmp = Path(tempfile.mkdtemp(prefix="ovm-fixed-", dir="."))
    try: fixed(tmp.resolve())
    except Exception:  # noqa: BLE001
        print(f"fixed sequence FAILED; kept: {tmp.resolve()}")
        raise
    for f in tmp.rglob("*"): f.chmod(0o700)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"fixed sequences ok ({time.time() - t0:.0f} s)", flush=True)
for seed in range(int(lo), int(hi or lo) + 1):
    tmp = Path(tempfile.mkdtemp(prefix=f"ovm-{seed}-", dir="."))
    try:
        for k, v in run(seed, tmp.resolve()).items(): total[k] = total.get(k, 0) + v
        for f in tmp.rglob("*"): f.chmod(0o700)   # the stored assets are read-only
        shutil.rmtree(tmp, ignore_errors=True)
    except Exception as e:  # noqa: BLE001
        failed.append(seed)
        print(f"    kept: {tmp.resolve()}")
        if not isinstance(e, AssertionError): import traceback; traceback.print_exc()
        if len(failed) >= 3: break
print(f"test_ws_override_model: seeds {A.seeds}, {total}, {time.time() - t0:.0f} s, failed: {failed or 'none'}")
sys.exit(1 if failed else 0)
