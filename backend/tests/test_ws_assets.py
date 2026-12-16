"""Project assets over the real backend, with toolbox/template_probe as the plugin:
list/get/put (names, pieces, local path or bytes, seats), `$asset` references (pinned by
hash, refused when the bytes are missing, rollback across versions, get_config_gen, machine
override, working copy, a copy of the project on another machine), an instance whose asset is
gone, or whose def the plugin refuses (it does not run and its def survives a save), what an open
finds changed in the folder, what retention must keep for a waiting override, frames while a
faulted instance is rebuilt,
a plugin writing an asset, a kill during puts, and a large template switched under a running
line (how long the lane is held)."""
import base64
import hashlib
import json
import os
from pathlib import Path
import random
import shutil
import socket
import stat
import subprocess
import sys
import tempfile
import threading
import time
from contextlib import contextmanager

try:
    import websocket
except ImportError:
    sys.exit(77)

EXE = Path(sys.argv[1]).resolve()
REPO = Path(__file__).resolve().parents[2]
if not (REPO / "toolbox" / "template_probe" / "xi-template_probe.dll").exists():
    print("SKIP: toolbox/template_probe is not built")
    sys.exit(77)


@contextmanager
def backend(machine, port_out=None):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(machine), XINSP2_AUTH="")
    proc = subprocess.Popen([str(EXE), f"--port={port}"], env=env, stderr=subprocess.PIPE,
                            text=True, encoding="utf8", errors="replace")
    threading.Thread(target=lambda: [sys.stderr.write(l) for l in proc.stderr], daemon=True).start()
    ws = None
    for _ in range(200):
        try:
            ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=180)
            break
        except ConnectionRefusedError:
            assert proc.poll() is None
            time.sleep(.05)
    ws.proc, ws.port, ws.events = proc, port, []
    try:
        yield ws
    finally:
        try:
            ws.close(timeout=1)
        except Exception:
            pass
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=10)


_id = [0]


def cmd(ws, _cmd, **args):
    _id[0] += 1
    ws.send(json.dumps(dict(type="cmd", name=_cmd, id=_id[0], args=args)))
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "rsp" and msg["id"] == _id[0]:
            data = msg.get("data")
            if isinstance(data, str):
                try:
                    msg["data"] = json.loads(data)
                except ValueError:
                    pass
            return msg
        if hasattr(ws, "events"):
            ws.events.append(msg)


def ok(ws, _cmd, **args):
    r = cmd(ws, _cmd, **args)
    assert r["ok"], (_cmd, r)
    return r.get("data")


def no(ws, word, _cmd, **args):
    r = cmd(ws, _cmd, **args)
    assert not r["ok"] and word in r["error"], (_cmd, word, r)
    return r["error"]


def result(ws):
    """One run of `main`: its message."""
    run = ok(ws, "run")["run_id"]
    end = time.time() + 30
    while time.time() < end:
        for e in ws.events:
            if e.get("name") == "run_result" and e["data"]["run_id"] == run:
                ws.events.clear()
                return e["data"]["msg"]
        ws.events.clear()
        ws.events.append(json.loads(ws.recv()))
    raise AssertionError("no result")


def sha(b):
    return hashlib.sha256(b).hexdigest()


def pgm(value, w=8, h=8):
    return b"P5\n%d %d\n255\n" % (w, h) + bytes([value]) * (w * h)


def put(ws, name, data, **kw):
    r = ok(ws, "put_asset", name=name, bytes=base64.b64encode(data).decode(), **kw)
    assert r["sha256"] == sha(data) and r["size"] == len(data), r
    return r


def tpl(name, data, **kw):
    return {"schema": "xi.template/1", "image": {"$asset": name, "sha256": sha(data)}, **kw}


def index(machine):
    return [json.loads(l) for l in (machine / "history" / "index.jsonl").read_text("utf8").splitlines()]


def blobs(machine):
    return {p.name for p in (machine / "history" / "assets").iterdir() if len(p.name) == 64}


def get_def(ws, name="tp"):
    return ok(ws, "get_instance_def", name=name)


def disk(proj, name="tp"):
    return json.loads((proj / "instances" / name / "instance.json").read_text("utf8"))["config"]


def files(proj):
    root = proj / "assets"
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in root.rglob("*") if p.is_file()}


SCRIPT = """#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    xi::ScriptPackBuilder b;
    b.add_i64("n", 1);
    auto out = xi::use("tp").process(b.seal());
    if (!out.valid()) return xi::ng(9, "no answer from tp");
    xi::ok(1, "sum=" + std::to_string(out.get_i64("sum").value_or(-1)));
}
"""


def project(root, name="proj"):
    p = root / name
    p.mkdir(parents=True)
    (p / "project.json").write_text(json.dumps({"name": name, "script": "inspect.cpp"}), "utf8")
    (p / "inspect.cpp").write_text(SCRIPT, "utf8")
    return p


def rmtree(p):
    def again(f, path, _):
        os.chmod(path, stat.S_IWRITE)
        f(path)
    shutil.rmtree(p, onerror=again)


def test_commands(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)
    with backend(machine) as ws:
        no(ws, "no project", "list_assets")
        ok(ws, "open_project", path=str(proj))
        assert ok(ws, "list_assets") == {"layer": "project", "assets": [], "truncated": False}
        r = put(ws, "templates/a.pgm", v1, media_type="image/x-portable-graymap")
        assert r["def_gen"] > 0 and r["media_type"] == "image/x-portable-graymap"
        assert files(proj) == {"templates/a.pgm": v1}
        assert put(ws, "templates/a.pgm", v1)["def_gen"] == r["def_gen"]      # the same again: no new version
        g2 = put(ws, "templates/a.pgm", v2)
        assert g2["def_gen"] > r["def_gen"] and g2["media_type"] == "image/x-portable-graymap"   # kept
        e = index(machine)[-1]
        assert (e["instance"], e["op"], e["principal"], e["persisted"]) == ("$asset:templates/a.pgm", "put_asset", "anonymous", True), e
        assert e["assets"] == [sha(v2)]
        recs = [x for x in ok(ws, "audit_tail", n=50)["records"] if x["type"] == "config"]
        assert recs[-1]["target"] == "$asset:templates/a.pgm" and recs[-1]["new"]["sha256"] == sha(v2)
        assert "wf_gens" not in recs[-1]
        h = ok(ws, "history", instance="$asset:templates/a.pgm")
        assert len(h["entries"]) == 2

        (proj / "assets" / "loose.txt").write_bytes(b"x")
        got = {a["name"]: a for a in ok(ws, "list_assets")["assets"]}
        assert got["templates/a.pgm"]["sha256"] == sha(v2) and got["templates/a.pgm"]["def_gen"] == g2["def_gen"]
        assert got["loose.txt"] == {"name": "loose.txt", "size": 1, "sha256": None, "media_type": None, "def_gen": None}
        assert [a["name"] for a in ok(ws, "list_assets", prefix="temp")["assets"]] == ["templates/a.pgm"]
        assert ok(ws, "list_assets", limit=1)["truncated"]

        # This client is local: a path, to a file that never changes.
        a = ok(ws, "get_asset", name="templates/a.pgm")
        assert "bytes" not in a and Path(a["path"]).read_bytes() == v2 and Path(a["path"]).name == sha(v2)
        assert not os.access(a["path"], os.W_OK)
        old = ok(ws, "get_asset", name="templates/a.pgm", sha256=sha(v1))
        assert Path(old["path"]).read_bytes() == v1
        assert base64.b64decode(ok(ws, "get_asset", name="loose.txt", offset=0)["bytes"]) == b"x"
        no(ws, "no asset", "get_asset", name="nope")
        no(ws, "not available", "get_asset", name="templates/a.pgm", sha256="0" * 64)

        for bad in ("../x", "a/../../x", "/x", "C:/x", "a\\b", "", "a//b", "con", "x/NUL.txt", ".pinned/x", "a.", "a "):
            no(ws, "bad asset name", "put_asset", name=bad, bytes="")
            no(ws, "bad asset name", "get_asset", name=bad)
        no(ws, "differs only in case", "put_asset", name="Templates/a.pgm", bytes="")
        no(ws, "differs only in case", "get_asset", name="templates/A.pgm")
        no(ws, "base64", "put_asset", name="x", bytes="???")
        no(ws, "sha256", "put_asset", name="x", bytes="eA==", sha256="0" * 64)
        no(ws, "expected bytes", "put_asset", name="x")
        no(ws, "layer", "put_asset", name="x", bytes="", layer="other")
        assert set(files(proj)) == {"templates/a.pgm", "loose.txt"}
        if os.name == "nt":   # a way out of the folder
            (root / "outside").mkdir()
            subprocess.run(["cmd", "/c", "mklink", "/J", str(proj / "assets" / "link"), str(root / "outside")],
                           check=True, capture_output=True)
            no(ws, "outside", "put_asset", name="link/x", bytes="eA==")
            no(ws, "outside", "get_asset", name="link/x")
            assert not list((root / "outside").iterdir())
            os.rmdir(proj / "assets" / "link")

        # Pieces, each way. A repeated or skipped piece is refused and harms nothing.
        big = random.Random(5).randbytes(3_000_000)
        parts = [big[i:i + 1_000_000] for i in range(0, len(big), 1_000_000)]
        b64 = lambda b: base64.b64encode(b).decode()
        u = ok(ws, "put_asset", name="big.bin", bytes=b64(parts[0]), last=False)
        assert u["received"] == 1_000_000
        assert "big.bin" not in files(proj)
        no(ws, "offset must be 1000000", "put_asset", upload=u["upload"], offset=0, bytes=b64(parts[0]), last=False)
        no(ws, "offset must be 1000000", "put_asset", upload=u["upload"], offset=2_000_000, bytes=b64(parts[2]))
        ok(ws, "put_asset", upload=u["upload"], offset=1_000_000, bytes=b64(parts[1]), last=False)
        r = ok(ws, "put_asset", upload=u["upload"], offset=2_000_000, bytes=b64(parts[2]), sha256=sha(big))
        assert r["sha256"] == sha(big) and files(proj)["big.bin"] == big
        no(ws, "no upload", "put_asset", upload=u["upload"], offset=3_000_000, bytes="")
        u = ok(ws, "put_asset", name="big.bin", bytes=b64(b"z"), last=False)
        no(ws, "not " + "0" * 64, "put_asset", upload=u["upload"], offset=1, bytes="", sha256="0" * 64)
        assert files(proj)["big.bin"] == big

        # A client behind a proxy is not on this machine, whatever its socket says: bytes, no path.
        far = websocket.create_connection(f"ws://127.0.0.1:{ws.port}/", timeout=60, header=["X-Forwarded-For: 10.1.2.3"])
        out, at = b"", 0
        while at is not None:
            a = ok(far, "get_asset", name="big.bin", sha256=sha(big), offset=at, length=700_000)
            assert "path" not in a and a["offset"] == at and a["size"] == len(big)
            out += base64.b64decode(a["bytes"])
            at = a["next_offset"]
        assert out == big
        assert "bytes" in ok(far, "get_asset", name="big.bin") and "path" not in ok(far, "get_asset", name="big.bin")
        # It is an observer: reading is fine, writing is not.
        ok(far, "list_assets")
        no(far, "control seat", "put_asset", name="x", bytes="")
        # An upload belongs to its connection.
        u = ok(ws, "put_asset", name="mine", bytes=b64(b"1"), last=False)
        ok(far, "claim_control", force=True)
        no(far, "no upload", "put_asset", upload=u["upload"], offset=1, bytes="")
        ok(ws, "claim_control", force=True)
        # ... and to its project.
        other = project(root, "other")
        ok(ws, "open_project", path=str(other))
        no(ws, "another project", "put_asset", upload=u["upload"], offset=1, bytes="")
        assert not (other / "assets").exists()
        ok(ws, "open_project", path=str(proj))

        # A stored version becomes the newest again without its bytes.
        r = ok(ws, "put_asset", name="templates/a.pgm", sha256=sha(v1))
        assert files(proj)["templates/a.pgm"] == v1 and r["def_gen"] > g2["def_gen"]

        # get_dashboard: alias, the assets folder first, then the old place.
        assert ok(ws, "get_dashboard")["found"] is False
        (proj / "dashboard.json").write_text('{"title":"old"}')
        assert ok(ws, "get_dashboard")["dashboard"] == {"title": "old"}
        put(ws, "dashboard.json", b'{"title":"new"}')
        assert ok(ws, "get_dashboard")["dashboard"] == {"title": "new"}
        assert ok(ws, "get_dashboard", name="../x")["found"] is False


def test_references(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2, v3 = pgm(1), pgm(2), pgm(3)
    a = "templates/a.pgm"
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert result(ws) == "sum=0"
        put(ws, a, v1)
        no(ws, "sha256", "set_instance_def", name="tp", **{"def": {"template": {"schema": "xi.template/1", "image": {"$asset": a}}}})
        no(ws, "not available", "set_instance_def", name="tp", **{"def": {"template": tpl(a, v2)}})
        st = ok(ws, "get_state", name="tp")
        assert "faulted" not in json.dumps(st), st            # refused before the plugin: it runs on
        assert result(ws) == "sum=0"
        g1 = ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl(a, v1, anchor={"x": 3})}})["def_gen"]
        assert get_def(ws)["template"] == tpl(a, v1, anchor={"x": 3})       # the reference, not the bytes
        assert result(ws) == "sum=64"
        ok(ws, "save_instance_config", name="tp")

        # A new version of the name changes nothing that runs.
        put(ws, a, v2)
        assert result(ws) == "sum=64"
        assert files(proj) == {a: v2, ".pinned/" + sha(v1): v1}              # the project still has both
        # Staged: checked and pinned at prepare, live at commit.
        no(ws, "not available", "prepare_instance", name="tp", **{"def": {"template": tpl(a, v3)}})
        ok(ws, "prepare_instance", name="tp", **{"def": {"template": tpl(a, v2)}})
        assert result(ws) == "sum=64"
        ok(ws, "commit_group", instances=["tp"])
        assert result(ws) == "sum=128"
        ok(ws, "save_instance_config", name="tp")
        ok(ws, "list_assets")
        assert files(proj) == {a: v2}                                        # nothing names v1 any more

        # What a run used, as the complete config.
        gens = {w["name"]: w for w in ok(ws, "list_workflows")["workflows"]}
        c = ok(ws, "get_config_gen", workflow="main", gen=gens["main"]["wf_gen"])
        assert [(x["name"], x["sha256"], x["size"]) for x in c["assets"]] == [(a, sha(v2), len(v2))]
        assert Path(c["assets"][0]["path"]).read_bytes() == v2
        assert all(not t["name"].startswith("$asset") for t in c["targets"])

        # Rollback across asset versions: the def gets its own bytes back.
        ok(ws, "rollback", instance="tp", to_gen=g1)
        assert result(ws) == "sum=64" and get_def(ws)["template"]["image"]["sha256"] == sha(v1)
        ok(ws, "list_assets")
        assert files(proj) == {a: v2, ".pinned/" + sha(v1): v1}
        ok(ws, "save_instance_config", name="tp")

        # load_project: a recipe that names missing bytes does not apply.
        rec = root / "recipe.json"
        rec.write_text(json.dumps({"instances": [{"name": "tp", "def": {"template": tpl(a, v3)}}]}))
        r = cmd(ws, "load_project", path=str(rec))
        assert not r["ok"] and "not available" in json.dumps(r["data"]), r
        assert result(ws) == "sum=64"

    # The project as a plain copy on another machine: every version its defs name is in it.
    there = root / "there"
    shutil.copytree(proj, there)
    m2 = root / "m2"
    m2.mkdir()
    with backend(m2) as ws:
        ok(ws, "open_project", path=str(there))
        ok(ws, "compile_and_load", path=str(there / "inspect.cpp"))
        assert result(ws) == "sum=64"
        assert sha(v1) in blobs(m2)
        assert not [w for w in ok(ws, "open_project_warnings")["warnings"] if w["instance"] == "tp"]

    # The bytes are gone everywhere: a load failure of this instance, not a default template.
    rmtree(m2)
    m2.mkdir()
    shutil.rmtree(there / "assets" / ".pinned")
    with backend(m2) as ws:
        ok(ws, "open_project", path=str(there))
        w = [w for w in ok(ws, "open_project_warnings")["warnings"] if w["instance"] == "tp"]
        assert len(w) == 1 and "not available" in w[0]["reason"] and a in w[0]["reason"], w
        row = next(x for x in ok(ws, "get_health")["components"] if x.get("name") == "tp")
        assert (row["health"], row["reason_code"]) == ("failed", "asset_missing"), row
        ok(ws, "compile_and_load", path=str(there / "inspect.cpp"))
        assert result(ws) == "no answer from tp"                             # never a result of the defaults
        assert get_def(ws)["template"]["image"]["sha256"] == sha(v1)         # still its def
        ok(ws, "save_instance_config", name="tp")
        assert disk(there)["template"]["image"]["sha256"] == sha(v1)
        r = cmd(ws, "commit_group", instances=["tp"])
        assert not r["ok"], r
        ok(ws, "accept_partial_commit")
        assert result(ws) == "no answer from tp"
        # A part of a def does not turn it on with the rest at default.
        no(ws, "not available", "set_instance_def", name="tp", **{"def": {"label": "x"}})
        put(ws, "elsewhere/b.pgm", v1)                                       # the bytes are back, under any name
        ok(ws, "set_instance_def", name="tp", **{"def": {"label": "x"}})
        assert result(ws) == "sum=64" and get_def(ws)["label"] == "x"
        row = next(x for x in ok(ws, "get_health")["components"] if x.get("name") == "tp")
        assert row["health"] == "ok", row


def test_working_copy(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2, v3 = pgm(1), pgm(2), pgm(3)
    b64 = lambda b: base64.b64encode(b).decode()
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        put(ws, "a.pgm", v1)
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v1)}})
        ok(ws, "save_instance_config", name="tp")
        ok(ws, "open_project", path=str(proj), working_copy=True)
        put(ws, "a.pgm", v2)
        assert files(proj) == {"a.pgm": v1} and index(machine)[-1]["persisted"] is False
        # An upload in pieces goes on across a commit.
        u = ok(ws, "put_asset", name="b.pgm", bytes=b64(v3[:20]), last=False)
        ok(ws, "commit_working_copy")
        assert files(proj) == {"a.pgm": v2, ".pinned/" + sha(v1): v1}        # tp still names v1
        assert [e["persisted"] for e in index(machine) if e["instance"] == "$asset:a.pgm"][-1] is True
        ok(ws, "put_asset", upload=u["upload"], offset=20, bytes=b64(v3[20:]))
        assert "b.pgm" not in files(proj)
        put(ws, "a.pgm", v3)
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v3)}})
        ok(ws, "discard_working_copy")
        assert get_def(ws)["template"]["image"]["sha256"] == sha(v1)
        got = {a["name"]: a for a in ok(ws, "list_assets")["assets"]}
        assert set(got) == {"a.pgm"} and got["a.pgm"]["sha256"] == sha(v2) and got["a.pgm"]["def_gen"]
        e = index(machine)
        assert [x["hash"] for x in e if x["instance"] == "$asset:b.pgm"][-1] is None
        ws.proc.kill()
        ws.proc.wait()
    # A crash with an uncommitted put: resumed with the scratch, persisted by the next commit.
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj), working_copy=True)
        put(ws, "a.pgm", v3)
        ws.proc.kill()
        ws.proc.wait()
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj), working_copy=True)
        assert ok(ws, "list_assets")["assets"][0]["sha256"] == sha(v3)
        ok(ws, "commit_working_copy")
        assert files(proj)["a.pgm"] == v3 and [x["persisted"] for x in index(machine) if x["instance"] == "$asset:a.pgm"][-1]


def test_machine_layer(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2, v3 = pgm(1), pgm(2), pgm(3)
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        put(ws, "a.pgm", v1)
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v1)}})
        put(ws, "cal/a.pgm", v2, layer="machine")
        assert (machine / "assets" / "cal" / "a.pgm").read_bytes() == v2 and files(proj) == {"a.pgm": v1}
        ok(ws, "set_instance_def", name="tp", layer="machine",
           **{"def": {"template": {"image": {"$asset": "cal/a.pgm", "sha256": sha(v2)}}}})
        assert result(ws) == "sum=128"
        ok(ws, "save_instance_config", name="tp")
        assert disk(proj)["template"]["image"]["$asset"] == "a.pgm"
        ok(ws, "list_assets")
        assert files(proj) == {"a.pgm": v1}                                  # nothing of this machine in the project
        patch = json.loads((machine / "overrides" / "tp.json").read_text("utf8"))["patch"]
        assert patch == {"template": {"image": {"$asset": "cal/a.pgm", "sha256": sha(v2)}}}, patch
        # The project moves on; the override keeps its own pair of name and hash.
        put(ws, "new.pgm", v3)
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("new.pgm", v3)}})
        ok(ws, "save_instance_config", name="tp")
        assert result(ws) == "sum=128"
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert result(ws) == "sum=128"
        ok(ws, "clear_override", name="tp")
        assert result(ws) == "sum=192"
    # The machine's blob is needed by nobody's project folder: gone from the store, it comes
    # back from <machine-dir>/assets, and only from there.
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        assert ok(ws, "get_asset", name="cal/a.pgm", layer="machine")["sha256"] == sha(v2)
        no(ws, "no asset", "get_asset", name="cal/a.pgm")


def test_missing_and_renamed(root):
    """What has no asset stays out of service under a new name, and as a new instance that a
    waiting override gives a reference; a reference an override hides is checked as well."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)

    def row(ws, name):
        r = next(x for x in ok(ws, "get_health")["components"] if x.get("name") == name)
        return r["health"], r["reason_code"]

    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        put(ws, "a.pgm", v1)
        put(ws, "m.pgm", v2, layer="machine")
        ok(ws, "set_instance_def", name="tp", layer="machine", **{"def": {"template": tpl("m.pgm", v2)}})
        no(ws, "not available", "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", pgm(9))}})
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v1)}})
        ok(ws, "save_instance_config", name="tp")
        no(ws, "no working copy", "commit_working_copy")
    rmtree(machine / "history")                                              # the store and the machine's file
    shutil.rmtree(machine / "assets")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        assert row(ws, "tp") == ("failed", "asset_missing")
        ok(ws, "rename_instance", name="tp", new_name="other")
        assert row(ws, "other") == ("failed", "asset_missing")
        assert get_def(ws, "other")["template"]["image"]["sha256"] == sha(v2)
        ok(ws, "save_instance_config", name="other")
        assert disk(proj, "other")["template"]["image"]["sha256"] == sha(v1)  # the project's own
        ok(ws, "rename_instance", name="other", new_name="tp")
        ok(ws, "remove_instance", name="tp", delete_folder=True)
        ok(ws, "create_instance", name="tp", plugin="template_probe")         # its override waits
        assert row(ws, "tp") == ("failed", "asset_missing")
        assert result(ws) == "no answer from tp"                              # not the defaults
        put(ws, "m.pgm", v2, layer="machine")                                 # the bytes are back
        ok(ws, "rename_instance", name="tp", new_name="x")                    # a new object: it loads
        assert row(ws, "x")[0] == "ok"
        ok(ws, "rename_instance", name="x", new_name="tp")
        assert result(ws) == "sum=128"


def test_refused(root):
    """An asset that is there and sound, but not what the plugin can use: like one that is gone."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, cut = pgm(1), pgm(1)[:-5]
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        put(ws, "a.pgm", v1)
        put(ws, "cut.pgm", cut)
        ok(ws, "set_instance_def", name="tp", **{"def": {"label": "x", "template": tpl("a.pgm", v1)}})
        ok(ws, "save_instance_config", name="tp")
        ok(ws, "close_project")
        f = proj / "instances" / "tp" / "instance.json"
        j = json.loads(f.read_text("utf8"))
        j["config"]["template"] = tpl("cut.pgm", cut)
        f.write_text(json.dumps(j), "utf8")
        ok(ws, "open_project", path=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        row = next(x for x in ok(ws, "get_health")["components"] if x.get("name") == "tp")
        assert (row["health"], row["reason_code"]) == ("failed", "prepare_failed"), row
        assert any("does not run" in w["reason"] for w in ok(ws, "open_project_warnings")["warnings"] if w["instance"] == "tp")
        assert result(ws) == "no answer from tp"
        no(ws, "does not run", "exchange_instance", name="tp", cmd={"command": "get_status"})
        ok(ws, "save_instance_config", name="tp")
        assert disk(proj) == j["config"]
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v1)}})
        assert result(ws) == "sum=64" and get_def(ws)["label"] == "x"
        # A part of a def, then the machine takes the template out: it is out, also after an open.
        ok(ws, "set_instance_def", name="tp", **{"def": {"label": "y"}})
        assert result(ws) == "sum=64"
        ok(ws, "set_instance_def", name="tp", layer="machine", **{"def": {"template": None}})
        live = get_def(ws)
        assert result(ws) == "sum=0" and live == {"label": "y", "template": None}, live
        ok(ws, "save_instance_config", name="tp")
        ok(ws, "open_project", path=str(proj))
        assert get_def(ws) == live and disk(proj)["template"] == tpl("a.pgm", v1)
        ok(ws, "clear_override", instance="tp")
        assert ok(ws, "exchange_instance", name="tp", cmd={"command": "get_status"})["sum"] == 64


def test_defaults(root):
    """An instance nobody configured is saved with the defaults of its plugin, and the plugin takes
    them back: else it would be out of service after the next open. Every plugin of the toolbox."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        for p in ok(ws, "list_plugins"):
            ok(ws, "create_instance", name="i_" + p["name"], plugin=p["name"])
            ok(ws, "save_instance_config", name="i_" + p["name"])
        ok(ws, "open_project", path=str(proj))
        bad = [x["name"] for x in ok(ws, "get_health")["components"] if x["kind"] == "instance" and x["health"] != "ok"]
        assert not bad, (bad, ok(ws, "open_project_warnings"))


def test_override_keeps_its_asset(root):
    """The instance is gone and the machine's file of that name has other content: an override
    that waits for the instance still has its version, whatever the history forgot."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)
    (machine / "events.json").write_text(json.dumps({"history": {"max_age_days": 1}}))
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        put(ws, "m.pgm", v1, layer="machine")
        put(ws, "stray.pgm", pgm(7), layer="machine")
        ok(ws, "set_instance_def", name="tp", layer="machine", **{"def": {"template": tpl("m.pgm", v1)}})
        put(ws, "m.pgm", v2, layer="machine")
        put(ws, "stray.pgm", pgm(8), layer="machine")
        ok(ws, "remove_instance", name="tp", delete_folder=True)
        ok(ws, "close_project")
    f = machine / "history" / "index.jsonl"
    lines = [json.loads(l) for l in f.read_text("utf8").splitlines()]
    f.write_text("".join(json.dumps({**l, "ts": l["ts"] - 3 * 86400000}, separators=(",", ":")) + "\n" for l in lines), "utf8")
    with backend(machine) as ws:
        for _ in range(100):
            if sha(pgm(7)) not in blobs(machine):
                break
            time.sleep(.05)
        assert sha(pgm(7)) not in blobs(machine) and sha(v1) in blobs(machine)
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        assert ok(ws, "exchange_instance", name="tp", cmd={"command": "get_status"})["sum"] == 64


SLOW = r"""#include <xi/xi_abi.hpp>
#include <chrono>
#include <thread>
class Slow : public xi::Plugin {
public:
    using xi::Plugin::Plugin;
    bool set_def(const std::string&) override { std::this_thread::sleep_for(std::chrono::milliseconds(700)); return true; }
    std::string get_def() const override { return "{\"big\":1}"; }
    void process(xi::PackIn& in, xi::PackOut& out) override {
        if (in.i64("crash").value_or(0)) { volatile int* p = nullptr; *p = 1; }
        out.i64("sum", 1);
    }
};
XI_PLUGIN_IMPL(Slow)
XI_PLUGIN_PACK_DOOR(Slow)
"""


def test_rebuild_beside_the_line(root):
    """A fault: the instance is rebuilt by the control thread, which takes long (it loads what the
    def names). The frames meanwhile do not wait for it; each has a marker and is counted."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    (proj / "plugins" / "slow" / "src").mkdir(parents=True)
    (proj / "plugins" / "slow" / "plugin.json").write_text(json.dumps(dict(
        name="slow", description="slow", dll="slow.dll", factory="xi_plugin_create", has_ui=False, on_fault="reinit")))
    (proj / "plugins" / "slow" / "src" / "plugin.cpp").write_text(SLOW)
    (proj / "project.json").write_text(json.dumps({"name": "proj", "script": "inspect.cpp", "plugins": {"slow": {"path": "slow", "compile": True}}}))
    for n, p, c in (("s", "slow", {"big": 1}), ("cam", "mock_camera", {"fps": 100})):
        (proj / "instances" / n).mkdir(parents=True)
        (proj / "instances" / n / "instance.json").write_text(json.dumps({"plugin": p, "config": c}), "utf8")
    (proj / "inspect.cpp").write_text(SCRIPT.replace('use("tp")', 'use("s")').replace("from tp", "from s").replace('b.add_i64("n", 1);',
        'static std::atomic<int> k{0}; b.add_i64("crash", ++k == 30);')
        .replace("    xi::ok(1,", "    if (out.is_fault()) return xi::ng(2, std::string(*out.fault_reason()));\n    xi::ok(1,")
        .replace("#include <xi/xi.hpp>", "#include <xi/xi.hpp>\n#include <atomic>"), "utf8")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        ws.events.clear()
        ok(ws, "exchange_instance", name="cam", cmd={"command": "start"})
        seen, end = [], time.time() + 3
        ws.settimeout(.5)
        while time.time() < end:
            try:
                m = json.loads(ws.recv())
            except websocket.WebSocketTimeoutException:
                continue
            if m.get("name") == "run_result":
                seen.append((time.perf_counter(), m["data"]["msg"]))
        ws.settimeout(180)
        ok(ws, "exchange_instance", name="cam", cmd={"command": "stop"})
        time.sleep(.3)
        msgs = [m for _, m in seen]
        marked = msgs.count("instance_recovering")
        row = next(x for x in ok(ws, "get_health")["components"] if x.get("name") == "s")
        gap = max(b[0] - a[0] for a, b in zip(seen, seen[1:]))
        print(f"  {len(msgs)} results, {marked} with the marker, longest gap {gap * 1e3:.0f} ms")
        assert set(msgs) == {"sum=1", "no answer from s", "instance_recovering"} and msgs.count("no answer from s") == 1, set(msgs)
        assert marked > 20 and row["skipped_recovering"] >= marked and msgs[-1] == "sum=1", (marked, row)
        assert gap < .5, gap                                                 # less than the rebuild
        assert row["health"] == "ok", row


KNOB = """#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_result.hpp>
// A script's own instance: it keeps any def, and takes part in prepare / commit.
struct Knob : xi::InstanceBase {
    std::string n_, p_ = "knob", def_ = "{}", staged_;
    explicit Knob(std::string_view n) : n_(n) {}
    const std::string& name() const override { return n_; }
    const std::string& plugin_name() const override { return p_; }
    std::string get_def() const override { return def_; }
    bool set_def(const std::string& j) override { def_ = j; return true; }
    std::string exchange(const std::string& c) override {
        const auto at = c.find("\\"def\\":");
        if (c.find("\\"prepare\\"") != std::string::npos && at != std::string::npos) staged_ = c.substr(at + 6, c.size() - at - 7);
        else if (c.find("\\"commit\\"") != std::string::npos && !staged_.empty()) def_ = staged_;
        return "{}";
    }
};
namespace xi {
template <> std::shared_ptr<Knob> make_plugin_instance<Knob>(std::string_view n) { return std::make_shared<Knob>(n); }
}
static xi::Instance<Knob> knob{"knob"};
XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; xi::ok(1, knob->def_); }
"""


def test_script_instance(root):
    """A script's own instance is refused a def without its assets, like a plugin instance."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    (proj / "inspect.cpp").write_text(KNOB, "utf8")
    v1, v2 = pgm(1), pgm(2)
    good, better, lost = ({"t": tpl("a.pgm", v)} for v in (v1, v2, pgm(3)))
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        put(ws, "a.pgm", v1)
        put(ws, "a.pgm", v2)
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        gen = ok(ws, "set_instance_def", name="knob", **{"def": good})["def_gen"]
        ok(ws, "set_instance_def", name="knob", **{"def": better})
        no(ws, "a.pgm", "set_instance_def", name="knob", **{"def": lost})
        no(ws, "a.pgm", "prepare_instance", name="knob", **{"def": lost})
        recipe = root / "recipe.json"
        recipe.write_text(json.dumps({"instances": [{"name": "knob", "def": lost}]}))
        r = cmd(ws, "load_project", path=str(recipe))
        assert not r["ok"] and "a.pgm" in r["data"]["instance_warnings"][0] and "dispatch" not in r["data"], r
        assert get_def(ws, "knob") == better
        ok(ws, "commit_group", instances=["knob"])                        # nothing was prepared
        assert get_def(ws, "knob") == better
        ok(ws, "prepare_instance", name="knob", **{"def": good})
        ok(ws, "commit_group", instances=["knob"])
        assert get_def(ws, "knob") == good
        ok(ws, "set_instance_def", name="knob", **{"def": better})
        # The stored def names bytes that are gone by now: not rolled back to.
        ok(ws, "list_assets")                                             # the project's copy went after the last command
        assert not list(proj.rglob(sha(v1)))
        f = machine / "history" / "assets" / sha(v1)
        os.chmod(f, stat.S_IWRITE)
        f.unlink()
        no(ws, "a.pgm", "rollback", instance="knob", to_gen=gen)
        assert get_def(ws, "knob") == better
        assert json.loads(result(ws)) == better
        ok(ws, "save_project", path=str(proj / "project.json"))
    # The project comes to a machine without that asset. The script is not told, does not go on
    # with the default in its source, and everybody can see it. The def is kept, also by a save.
    rmtree(proj / "assets")
    (root / "m2").mkdir()
    with backend(root / "m2") as ws:
        ok(ws, "open_project", path=str(proj))
        for _ in range(2):                                                # and again after the next compile
            ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
            ws.events.clear()
            assert result(ws) == "inspect error"                          # the run fails, and the log says why
            said = json.dumps(ok(ws, "recent_errors"))
            assert "does not run" in said and "a.pgm" in said, said
            assert get_def(ws, "knob") == better
            no(ws, "does not run", "exchange_instance", name="knob", cmd={})
            no(ws, "does not run", "prepare_instance", name="knob", **{"def": {}})
            assert not cmd(ws, "commit_group", instances=["knob"])["ok"]
            ok(ws, "accept_partial_commit")
            row = [c for c in ok(ws, "get_health")["components"] if c["name"] == "knob"]
            assert [(c["kind"], c["health"], c["reason_code"]) for c in row] == [("instance", "failed", "asset_missing")], row
            ok(ws, "save_project", path=str(proj / "project.json"))
            assert sha(v2) in (proj / "project.json").read_text("utf8")
        put(ws, "a.pgm", v2)
        ok(ws, "set_instance_def", name="knob", **{"def": better})
        assert json.loads(result(ws)) == better
        assert [c["health"] for c in ok(ws, "get_health")["components"] if c["name"] == "knob"] == ["ok"]
        ok(ws, "exchange_instance", name="knob", cmd={})


USER = """#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <xi/xi_script_pack.hpp>
#include <xi/xi_result.hpp>
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    static int n = 0;
    auto im = [] { xi::Image i(32, 32, 1); std::memset(i.data(), 40, 32 * 32); return i; };
    auto pack = [&] { xi::ScriptPackBuilder b; b.add_str("$channel", "c"); b.add_i64("$seq", ++n); b.add_i64("n", n); b.add_image("image", im()); return b.seal(); };
    for (const char* p : {%s}) { (void)xi::use(p).process(pack()); xi::use(p).push(pack()); }
    xi::ok(1, "used");
}
"""


def test_toolbox_recovers(root):
    """Every toolbox plugin, after it was used: a def that cannot be taken puts it out of service,
    and the same def without the mistake brings it back. What get_def() says about the running
    object (counters) is no sign that a def was not taken: the plugin names such keys."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    infos = {}
    for f in sorted((REPO / "toolbox").glob("*/plugin.json")):
        i = json.loads(f.read_text("utf8"))
        if (f.parent / i["dll"]).exists(): infos[i["name"]] = i
    assert len(infos) > 15, sorted(infos)
    (proj / "inspect.cpp").write_text(USER % ", ".join(f'"{p}"' for p in infos), "utf8")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "put_asset", name="x.bin", bytes="eA==")
        for p in infos: ok(ws, "create_instance", name=p, plugin=p)
        out = str(root / "out")
        ok(ws, "set_instance_def", name="record_save", **{"def": {"output_dir": out, "enabled": True, "record_non_live": True}})
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        for _ in range(3): result(ws)
        ok(ws, "set_instance_def", name="record_replay", **{"def": {"dir": out}})
        fresh = {p: get_def(ws, p) for p in infos}
        for p in infos:
            for c in ("start", "load", "step", "next", "play", "tick", "enable"): cmd(ws, "exchange_instance", name=p, cmd={"command": c})
        time.sleep(1)                                                     # the sources run the script now
        used = {p: get_def(ws, p) for p in infos}
        for p, i in infos.items():                                        # who switched what: not a def's business
            for k in i.get("manifest", {}).get("sticky", []): used[p].pop(k, None)
        for p in infos: ok(ws, "save_instance_config", name=p)
    print("  moved by use: " + ", ".join(f"{p}: {sorted(k for k in used[p] if used[p][k] != fresh[p].get(k))}" for p in infos if used[p] != fresh[p]))
    for p in infos:
        f = proj / "instances" / p / "instance.json"
        j = json.loads(f.read_text("utf8"))
        j["config"]["$x"] = {"$asset": "x.bin", "sha256": "0" * 64}
        f.write_text(json.dumps(j), "utf8")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        bad = []
        for p in infos:
            assert "does not run" in no(ws, "", "exchange_instance", name=p, cmd={}), p
            r = cmd(ws, "set_instance_def", name=p, **{"def": {**used[p], "$x": None}})
            if not r["ok"] or not [c for c in ok(ws, "get_health")["components"] if c["kind"] == "instance" and c["name"] == p and c["health"] == "ok"]:
                bad.append((p, r, used[p]))
        assert not bad, bad


def test_old_commit(root):
    """A commit that a backend before the snapshots did not finish: the working copy is the only
    whole copy of the project, so nobody throws it away before it is committed again."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj), working_copy=True)
        put(ws, "a.pgm", v1)
        (proj / ".xinsp_commit_pending").write_text("")
        no(ws, "older backend", "discard_working_copy")
        assert files(proj / ".xinsp_work") == {"a.pgm": v1}
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj), working_copy=True)
        no(ws, "Commit it", "discard_working_copy")
        ok(ws, "commit_working_copy")
        assert files(proj) == {"a.pgm": v1} and not (proj / ".xinsp_commit_pending").exists()
        put(ws, "a.pgm", v2)
        ok(ws, "discard_working_copy")
        assert files(proj / ".xinsp_work") == {"a.pgm": v1}


def test_commit_killed(root):
    """Killed at any point of a commit: the next open has the project from before it or the
    committed one, whole, and no journal."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    rnd = random.Random(1)
    names = [f"f{i}.pgm" for i in range(40)]
    before, cut = {}, 0
    for n in range(1, 25):
        with backend(machine) as ws:
            ok(ws, "open_project", path=str(proj), working_copy=True)
            scratch = proj / ".xinsp_work" / "assets"
            scratch.mkdir(exist_ok=True)
            after = {x: pgm(n, 16, 16) for x in names if rnd.random() < .9}
            for x in names:                      # (files that no def names: the commit carries them all the same)
                (scratch / x).unlink(missing_ok=True)
            for x, b in after.items():
                (scratch / x).write_bytes(b)
            _id[0] += 1
            ws.send(json.dumps(dict(type="cmd", name="commit_working_copy", id=_id[0], args={})))
            time.sleep(rnd.uniform(0, .25))
            ws.proc.kill()
            ws.proc.wait()
        snapshot = (proj / ".xinsp_committed").exists()
        cut += snapshot
        if snapshot:                             # power gone too: what was being written is torn
            some = [f for f in (proj / "assets").glob("*.pgm")][:3]
            for f in some:
                f.write_bytes(b"")
        with backend(machine) as ws:
            ok(ws, "open_project", path=str(proj))
            got = files(proj)
            assert got == after or (got == before and not snapshot), (n, snapshot, len(got), len(after), len(before))
            assert not (proj / ".xinsp_committed").exists()
            before = got
    print(f"  {cut} of 24 commits were cut short")     # (how many is luck; test_commit_fails cuts one for certain)


def test_commit_fails(root):
    """A commit that cannot write says so, and the next one or the next open finishes it."""
    if os.name != "nt":
        return
    import ctypes
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)
    k = ctypes.windll.kernel32
    k.CreateFileW.restype = ctypes.c_void_p
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        put(ws, "a.pgm", v1)
        ok(ws, "open_project", path=str(proj), working_copy=True)
        put(ws, "a.pgm", v2)
        held = k.CreateFileW(str(proj / "assets" / "a.pgm"), 0x80000000, 1, None, 3, 0, None)   # nobody may write
        e = no(ws, "could not be written", "commit_working_copy")
        assert "no working copy" not in e, e
        assert files(proj)["a.pgm"] == v1 and not index(machine)[-1]["persisted"]
        k.CloseHandle(ctypes.c_void_p(held))
        put(ws, "a.pgm", pgm(5))                                             # edited since: not a part of that commit
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        assert files(proj)["a.pgm"] == v2
        assert [e["persisted"] for e in index(machine) if e["instance"] == "$asset:a.pgm"][-1]
        # A version that a def names cannot be stored in the project: nothing is committed.
        ok(ws, "open_project", path=str(proj), working_copy=True)
        ok(ws, "discard_working_copy")
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v2)}})
        put(ws, "a.pgm", v1)
        pinned = proj / ".xinsp_work" / "assets" / ".pinned" / sha(v2)
        held = k.CreateFileW(str(pinned), 0x80000000, 0, None, 3, 0, None)
        no(ws, "nothing was committed", "commit_working_copy")
        assert files(proj)["a.pgm"] == v2 and not (proj / "instances" / "tp").exists()
        k.CloseHandle(ctypes.c_void_p(held))
        ok(ws, "commit_working_copy")
        assert files(proj) == {"a.pgm": v1, ".pinned/" + sha(v2): v2} and (proj / "instances" / "tp").exists()


def test_folder_edits(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    v1, v2 = pgm(1), pgm(2)
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        put(ws, "a.pgm", v1, media_type="m")
        put(ws, "b.bin", b"b")
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("a.pgm", v1)}})
        ok(ws, "save_instance_config", name="tp")
        # Changed while it is open: list_assets says so, the def still has its bytes.
        (proj / "assets" / "a.pgm").write_bytes(v2)
        got = {a["name"]: a for a in ok(ws, "list_assets")["assets"]}
        assert got["a.pgm"]["sha256"] == sha(v2) and got["a.pgm"]["def_gen"] is None
    (proj / "assets" / "b.bin").unlink()
    (proj / "assets" / "c.pgm").write_bytes(pgm(7))
    cfg = json.loads((proj / "instances" / "tp" / "instance.json").read_text("utf8"))
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        new = {e["instance"]: e for e in index(machine) if e["op"] == "open_project" and e["instance"].startswith("$asset:")}
        assert new["$asset:a.pgm"]["assets"] == [sha(v2)] and new["$asset:b.bin"]["hash"] is None, new
        assert "$asset:c.pgm" not in new                                     # nobody used it yet
        got = {a["name"]: a for a in ok(ws, "list_assets")["assets"]}
        assert got["a.pgm"]["def_gen"] and got["a.pgm"]["media_type"] == "m"
        assert get_def(ws)["template"]["image"]["sha256"] == sha(v1)
        assert files(proj)[".pinned/" + sha(v1)] == v1
        n = len(index(machine))
        if os.name == "nt":                                                  # in use while it opens: not gone
            import ctypes
            k = ctypes.windll.kernel32
            k.CreateFileW.restype = ctypes.c_void_p
            (proj / "assets" / "a.pgm").write_bytes(pgm(8))
            held = k.CreateFileW(str(proj / "assets" / "a.pgm"), 0x80000000, 0, None, 3, 0, None)
            ok(ws, "open_project", path=str(proj))
            no(ws, "cannot be read", "get_asset", name="a.pgm")
            k.CloseHandle(ctypes.c_void_p(held))
            (proj / "assets" / "a.pgm").write_bytes(v2)
        ok(ws, "open_project", path=str(proj))                               # nothing changed: nothing recorded
        assert not [e for e in index(machine)[n:] if e["instance"].startswith("$asset:")]
    # A def edited by hand to name the new file.
    cfg["config"]["template"] = tpl("c.pgm", pgm(7))
    (proj / "instances" / "tp" / "instance.json").write_text(json.dumps(cfg), "utf8")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        assert index(machine)[-1]["instance"] == "$asset:c.pgm"
        assert ok(ws, "exchange_instance", name="tp", cmd={"command": "get_status"})["sum"] == 7 * 64


def test_plugin_writes(root):
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        r = ok(ws, "exchange_instance", name="tp", cmd={"command": "teach", "name": "taught/t.pgm", "value": 5})
        assert r["ok"] and r["sha256"] == sha(pgm(5)), r
        for _ in range(100):
            st = ok(ws, "exchange_instance", name="tp", cmd={"command": "get_status"})
            if st["put_rc"] != -99:
                break
            time.sleep(.02)
        assert st["put_rc"] == 1 and st["put_rsp"]["data"]["sha256"] == sha(pgm(5)), st
        assert result(ws) == "sum=320"
        assert files(proj) == {"taught/t.pgm": pgm(5)}
        e = [x for x in index(machine) if x["instance"] == "$asset:taught/t.pgm"]
        assert len(e) == 1 and e[0]["principal"] == "plugin:tp", e
        assert get_def(ws)["template"]["teacher"]["value"] == 5
        ok(ws, "exchange_instance", name="tp", cmd={"command": "teach", "name": "../evil", "value": 5})
        assert "error" in ok(ws, "exchange_instance", name="tp", cmd={"command": "teach", "name": "../evil"})
        # Taught again and again: a version each, the def follows.
        for v in range(6, 12):
            ok(ws, "exchange_instance", name="tp", cmd={"command": "teach", "name": "taught/t.pgm", "value": v})
        assert result(ws) == "sum=%d" % (11 * 64)
        ok(ws, "save_instance_config", name="tp")
        # The instance goes while its put may still wait.
        ok(ws, "exchange_instance", name="tp", cmd={"command": "teach", "name": "taught/u.pgm", "value": 1})
        ok(ws, "remove_instance", name="tp")
        ok(ws, "close_project")


def test_kill(root):
    """Killed at any moment of a put: the file is a whole version, and the next open has the
    history, the store and the folder agree again."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    rnd = random.Random(11)
    data = [rnd.randbytes(400_000) for _ in range(4)]
    for n in range(6):
        with backend(machine) as ws:
            ok(ws, "open_project", path=str(proj))
            if (proj / "assets" / "a.bin").exists():
                now = files(proj)["a.bin"]
                assert now in data
                head = [e for e in index(machine) if e["instance"] == "$asset:a.bin"][-1]
                assert head["assets"] == [sha(now)], head
                got = ok(ws, "list_assets")["assets"]
                assert [(a["name"], a["sha256"]) for a in got] == [("a.bin", sha(now))] and got[0]["def_gen"]
            assert not [p for p in (proj / "assets").glob(".xi-*")] or n, "litter"
            for b in blobs(machine):
                assert sha((machine / "history" / "assets" / b).read_bytes()) == b
            timer = threading.Timer(.02 + rnd.random() * .25, ws.proc.kill)
            timer.start()
            try:
                for i in range(10_000):
                    put(ws, "a.bin", data[i % 4])
            except (websocket.WebSocketException, OSError, ValueError):
                pass
            timer.join()
            ws.proc.wait()


def test_bundle(root):
    """A save bundle has the bytes of both template versions its frames ran with, once each,
    and xi_repro runs the frames on them. Without one of them its frames cannot be reproduced."""
    machine, proj, bundle = root / "m1", project(root), root / "bundle"
    machine.mkdir()
    (proj / "inspect.cpp").write_text(SCRIPT.replace("    xi::ScriptPackBuilder", "    xi::result_attach(t.pack());\n    xi::ScriptPackBuilder")
                                      .replace("xi::ok(1,", "xi::ok((int)out.get_i64(\"sum\").value_or(-1),"), "utf8")
    (proj / "instances" / "cam").mkdir(parents=True)
    (proj / "instances" / "cam" / "instance.json").write_text(
        json.dumps({"plugin": "mock_camera", "config": {"width": 64, "height": 48, "fps": 20}}), "utf8")
    v1, v2 = pgm(1), pgm(2)
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        ok(ws, "create_instance", name="rec", plugin="record_save")
        for v in (v1, v2):
            put(ws, "t.pgm", v)
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"))
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("t.pgm", v1)}})
        ok(ws, "set_instance_def", name="rec", **{"def": {"enabled": True, "bundle_dir": str(bundle), "bundle_compress_ok": "off"}})
        for v in (v1, v2, v1):
            ok(ws, "set_instance_def", name="tp", **{"def": {"template": tpl("t.pgm", v)}})
            ok(ws, "exchange_instance", name="cam", cmd={"command": "start"})
            time.sleep(1)
            ok(ws, "exchange_instance", name="cam", cmd={"command": "stop"})
            time.sleep(.5)
        ok(ws, "set_instance_def", name="rec", **{"def": {"enabled": False}})
        time.sleep(1)
        ok(ws, "close_project")
    assert {p.name for p in (bundle / "assets").iterdir()} == {sha(v1), sha(v2)}

    def repro():
        out = root / "out"
        shutil.rmtree(out, ignore_errors=True)
        p = subprocess.run([sys.executable, str(REPO / "tools" / "xi_repro.py"), str(bundle), "--out", str(out),
                            "--backend-exe", str(EXE)], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=250)
        found = list(out.glob("repro-*.json"))
        assert found, (p.stdout, p.stderr)
        rep = json.loads(found[0].read_text("utf8"))
        rep["frames"] = [json.loads(l) for l in (out / rep["frames_file"]).read_text("utf8").splitlines()]
        return p.returncode, rep

    code, rep = repro()
    assert code == 0 and {f["code"] for f in rep["frames"]} == {64, 128}, (code, rep["summary"])
    (bundle / "assets" / sha(v2)).unlink()
    code, rep = repro()
    by = {}
    for f in rep["frames"]:
        by.setdefault(f["code"], set()).add(f["status"])
    assert code == 3 and by == {64: {"reproduced"}, 128: {"cannot_reproduce"}}, (code, rep["summary"])
    assert "missing from the bundle" in json.dumps(rep["summary"]["reasons"]), rep["summary"]


def test_switch(root, side=2048):
    """A large template under a running line: prepare loads next to it, commit swaps."""
    machine, proj = root / "m1", project(root)
    machine.mkdir()
    (proj / "instances" / "cam").mkdir(parents=True)
    (proj / "instances" / "cam" / "instance.json").write_text(json.dumps({"plugin": "mock_camera", "config": {"fps": 200}}), "utf8")
    (proj / "inspect.cpp").write_text(SCRIPT, "utf8")
    with backend(machine) as ws:
        ok(ws, "open_project", path=str(proj))
        ok(ws, "create_instance", name="tp", plugin="template_probe")
        (proj / "assets").mkdir()
        big = [pgm(v, side, side) for v in (1, 2)]
        refs = []
        for i, b in enumerate(big):
            (proj / "assets" / f"big{i}.pgm").write_bytes(b)                 # large files come in through the folder
            t = time.perf_counter()
            a = ok(ws, "get_asset", name=f"big{i}.pgm")
            refs.append(tpl(f"big{i}.pgm", b))
            print(f"  import + hash of {len(b) / 1e6:.0f} MB: {(time.perf_counter() - t) * 1e3:.0f} ms")
            assert a["sha256"] == sha(b)
        ok(ws, "set_instance_def", name="tp", **{"def": {"template": refs[0]}})
        ok(ws, "compile_and_load", path=str(proj / "inspect.cpp"), optimize=True)
        ok(ws, "exchange_instance", name="cam", cmd={"command": "start"})
        time.sleep(1)
        seen = []

        def pump(seconds):
            end = time.perf_counter() + seconds
            ws.settimeout(.2)
            while time.perf_counter() < end:
                try:
                    seen.append((time.perf_counter(), json.loads(ws.recv())))
                except websocket.WebSocketTimeoutException:
                    pass
            ws.settimeout(180)

        def timed(_cmd, **args):
            t = time.perf_counter()
            _id[0] += 1
            ws.send(json.dumps(dict(type="cmd", name=_cmd, id=_id[0], args=args)))
            while True:
                m = json.loads(ws.recv())
                seen.append((time.perf_counter(), m))
                if m["type"] == "rsp" and m["id"] == _id[0]:
                    assert m["ok"], m
                    return t, time.perf_counter()

        pump(1)
        commits, prepares = [], []
        for i in range(1, 9):
            prepares.append(timed("prepare_instance", name="tp", **{"def": {"template": refs[i % 2]}}))
            pump(.2)
            commits.append(timed("commit_group", instances=["tp"]))
            pump(.2)
        ok(ws, "exchange_instance", name="cam", cmd={"command": "stop"})
        runs = [(t, m["data"]["msg"]) for t, m in seen if m.get("name") == "run_result"]
        assert {x for _, x in runs} == {f"sum={v * side * side}" for v in (1, 2)}, {x for _, x in runs}
        during = sum(1 for t, _ in runs if any(a <= t <= b for a, b in prepares))
        assert during > 0, "the line stood still while an asset was loaded"
        gaps = [b[0] - a[0] for a, b in zip(runs, runs[1:])]
        ms = lambda v: ", ".join(f"{x * 1e3:.1f}" for x in v)
        print(f"  prepare: {ms(b - a for a, b in prepares)} ms ({during} results came meanwhile)")
        print(f"  commit_group, the lane held within it: {ms(b - a for a, b in commits)} ms")
        print(f"  results {ms([sorted(gaps)[len(gaps) // 2]])} ms apart (median), longest gap {ms([max(gaps)])} ms")


def main():
    only = sys.argv[2:]
    if only and only[0].isdigit():
        tests, side = [test_switch], int(only[0])
    else:
        tests = [f for n, f in globals().items() if n.startswith("test_") and (not only or n in only)]
        side = 2048
    for t in tests:
        root = Path(tempfile.mkdtemp(prefix="xi-assets-"))
        print(t.__name__, flush=True)
        try:
            t(root, side) if t is test_switch else t(root)
        finally:
            for _ in range(20):
                try:
                    rmtree(root)
                    break
                except OSError:
                    time.sleep(.2)
    print("ws_assets: OK")


if __name__ == "__main__":
    main()
