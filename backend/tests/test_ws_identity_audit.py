"""Exercise the actual upgrade, dispatch gate, response capture and writer."""
import hashlib
import hmac
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager

try:
    import websocket
except ImportError:
    sys.exit(77)


@contextmanager
def backend(directory, *flags, auth_env=""):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(directory), XINSP2_AUTH=auth_env)
    proc = subprocess.Popen([str(Path(sys.argv[1]).resolve()), f"--port={port}", *flags], env=env,
                            stderr=subprocess.PIPE, text=True, encoding="utf8", errors="replace")
    stderr_lines = []

    def pump():
        for line in proc.stderr:
            stderr_lines.append(line)
            sys.stderr.write(line)
    import threading
    threading.Thread(target=pump, daemon=True).start()
    clients = []

    def connect(token="", denied=False, timestamp=None, timeout=5):
        headers = [f"Authorization: Bearer {token}"] if token else []
        if timestamp:
            headers.append(f"X-Xi-Timestamp: {timestamp}")
        for _ in range(100):
            try:
                ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", header=headers, timeout=timeout)
            except ConnectionRefusedError:
                if proc.poll() is not None:
                    raise
                time.sleep(.05)
                continue
            except websocket.WebSocketBadStatusException as exc:
                assert denied and exc.status_code == 401
                return
            clients.append(ws)
            assert not denied
            return ws
        raise TimeoutError("backend failed to listen")

    proc.log = stderr_lines
    try:
        yield connect, proc
    finally:
        for ws in clients:
            ws.close(timeout=1)
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=5)


def cmd(ws, name, **args):
    ws.send(json.dumps(dict(type="cmd", name=name, id=1, args=args)))
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "rsp":
            return msg


def hello(ws):
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "event" and msg["name"] == "hello":
            return msg["data"]


def hmac_token(key, ts):
    return hmac.new(key.encode(), str(ts).encode(), "sha256").hexdigest()


def log_has(proc, text):
    for _ in range(100):
        if any(text in line for line in proc.log):
            return True
        time.sleep(.05)
    return False


with tempfile.TemporaryDirectory(dir=".") as tmp:
    base = Path(tmp).resolve()
    with backend(base) as (connect, _):
        data = cmd(connect(), "machine_info")["data"]
        assert data == dict(machine_dir=str(base), principal="anonymous", role="control")
    with backend(base, "--auth=secret") as (connect, _):
        connect("wrong", denied=True)
        assert cmd(connect("secret"), "machine_info")["data"]["principal"] == "default"

    project = base / "project"
    project.mkdir()
    (project / "project.json").write_text("{}")
    with backend(base, "--auth=hmac:key", f"--project={project}") as (connect, _):
        timestamp = str(int(time.time()))
        token = hmac.new(b"key", timestamp.encode(), "sha256").hexdigest()
        client = connect(token, timestamp=timestamp)
        assert cmd(client, "machine_info")["data"]["principal"] == "default"
        row = cmd(client, "audit_tail")["data"]["records"][0]
        assert (row["principal"], row["conn"], row["cmd"]) == ("host", 0, "open_project")

    # #1: an explicit machine dir that does not exist is fatal (no silent anonymous fallback).
    missing = base / "no-such-dir"
    for flags, env_dir in ((("--machine-dir", str(missing)), base), ((), missing)):
        r = subprocess.run([str(Path(sys.argv[1]).resolve()), "--port=0", *flags], capture_output=True,
                           text=True, encoding="utf8", errors="replace", timeout=30,
                           env=dict(os.environ, XINSP2_MACHINE_DIR=str(env_dir), XINSP2_AUTH=""))
        assert r.returncode == 2 and "does not exist" in r.stderr, (r.returncode, r.stderr[-500:])
    assert not missing.exists()

    machine = base / "custom dir"   # space: also the FE quoting case
    machine.mkdir()
    auth = machine / "auth.json"
    users = {"viewer": "observer", "ops": "line", "boss": "control"}
    auth.write_text(json.dumps(dict(
        principals=[dict(name=k, role=v, token_sha256=hashlib.sha256(k.encode()).hexdigest())
                    for k, v in users.items()],
        roles={"line": ["claim_control", "shutdown"]})))

    # #15/#22 precedence matrix: a secret beats a valid file (reported loudly), env beats CLI.
    with backend(base, "--machine-dir", str(machine), "--auth=secret") as (connect, proc):
        assert log_has(proc, "credentials: shared secret") and log_has(proc, "IGNORED")
        assert log_has(proc, "machine dir: " + str(machine))
        connect("boss", denied=True)
        assert cmd(connect("secret"), "machine_info")["data"]["principal"] == "default"
    with backend(base, "--machine-dir", str(machine), "--auth=cli", auth_env="env") as (connect, proc):
        connect("cli", denied=True)
        connect("env")
    with backend(base, "--machine-dir", str(machine), "--auth=hmac:key") as (connect, proc):
        assert log_has(proc, "credentials: HMAC")
        now = int(time.time())
        connect("boss", denied=True)                                       # file token ignored
        connect(hmac_token("wrong", now), denied=True, timestamp=now)      # wrong signature
        connect(hmac_token("key", now), denied=True)                       # missing timestamp
        connect(hmac_token("key", now - 600), denied=True, timestamp=now - 600)  # stale
        connect(hmac_token("key", now), timestamp=now)
    with backend(base) as (connect, proc):
        assert log_has(proc, "credentials: none")

    with backend(base, "--machine-dir", str(machine)) as (connect, proc):
        assert log_has(proc, "credentials: auth.json")
        connect(denied=True)
        connect("wrong", denied=True)
        viewer = connect("viewer")
        assert hello(viewer)["role"] == "observer"  # #16: observer role is never auto-seated
        assert cmd(viewer, "machine_info")["data"]["machine_dir"] == str(machine)
        assert "seat" in cmd(viewer, "shutdown")["error"]
        assert cmd(viewer, "claim_control")["ok"]   # free seat; audited as a seat change
        assert "role" in cmd(viewer, "shutdown")["error"]
        ops = connect("ops")
        assert "seat" in cmd(ops, "shutdown")["error"]
        assert "force" in cmd(ops, "claim_control", force=True)["error"]
        assert "role" in cmd(ops, "ping")["error"]
        boss = connect("boss")
        assert cmd(boss, "claim_control", force=True)["ok"]   # #17: audited
        assert not cmd(viewer, "claim_control", force=True)["ok"]
        assert cmd(boss, "claim_control")["ok"]               # already held: no change, not audited
        assert cmd(boss, "ping")["ok"]
        assert not cmd(boss, "get_instance_def")["ok"]  # handler error on a read
        assert not cmd(boss, "unknown", big="x" * 4000)["ok"]
        tail = cmd(boss, "audit_tail", n=20)["data"]
        rows = tail["records"]
        assert tail["dropped"] == 0
        assert [(r["principal"], r["cmd"], r["ok"]) for r in rows] == [
            ("viewer", "shutdown", False), ("viewer", "claim_control", True),
            ("viewer", "shutdown", False), ("ops", "shutdown", False),
            ("ops", "claim_control", False), ("ops", "ping", False),
            ("boss", "claim_control", True), ("viewer", "claim_control", False),
            ("boss", "get_instance_def", False), ("boss", "unknown", False)], rows
        assert all(r["duration_ms"] >= 0 and (r["ok"] or r["error"]) for r in rows)
        assert rows[6]["args"] == {"force": True}
        assert rows[-1]["truncated"] and len(rows[-1]["args"]) == 2048
        assert cmd(boss, "shutdown")["ok"]
        assert proc.wait(timeout=10) == 0
    # P1: the audit is the journal's audit segment family (xi.event/1 envelopes).
    envs = [json.loads(line) for path in sorted((machine / "events").glob("audit-*.jsonl"))
            for line in path.read_text(encoding="utf8").splitlines()]
    assert all(e["kind"] in ("control", "config") for e in envs)
    assert [e["seq"] for e in envs] == sorted(e["seq"] for e in envs)
    lines = [e["data"] for e in envs]
    assert lines[:-2] == rows
    assert [r["cmd"] for r in lines[-2:]] == ["audit_tail", "shutdown"]
    assert lines[-1]["ok"] and lines[-1]["boot_id"] == rows[0]["boot_id"]

    # #5: a refused cmd:run (queue full) is an error rsp AND an ok:false audit record.
    runcap = base / "runcap"
    runcap.mkdir()
    (runcap / "project.json").write_text(json.dumps(dict(
        name="runcap", script="inspect.cpp", parallelism=dict(queue_depth=1))))
    (runcap / "inspect.cpp").write_text(
        "#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\n#include <chrono>\n#include <thread>\n"
        "XI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame;\n"
        "  std::this_thread::sleep_for(std::chrono::milliseconds(3000)); }\n")
    with backend(base, f"--project={runcap}") as (connect, proc):
        client = connect(timeout=150)   # the headless compile runs before the poll loop serves
        deadline = time.time() + 150
        while True:
            first = cmd(client, "run")
            if first["ok"] or "no script" not in first.get("error", "") or time.time() > deadline:
                break
            time.sleep(.5)
        assert first["ok"], first
        time.sleep(.5)                  # the worker took it: the next one fills the queue
        first = cmd(client, "run")
        assert first["ok"], first
        second = cmd(client, "run")
        assert not second["ok"] and "not launched" in second["error"], second
        runs = [r for r in cmd(client, "audit_tail")["data"]["records"] if r.get("cmd") == "run"]
        assert [r["ok"] for r in runs[-2:]] == [True, False], runs
        assert runs[-2]["run_id"] == first["data"]["run_id"] and "run_id" not in runs[-1], runs
        assert "not launched" in runs[-1]["error"]

    auth.write_text("{")
    with backend(machine) as (connect, proc):
        assert log_has(proc, "auth.json INVALID")
        connect(denied=True)
        connect("boss", denied=True)
