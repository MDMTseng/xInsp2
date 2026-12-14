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
def backend(directory, *flags):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(directory), XINSP2_AUTH="")
    proc = subprocess.Popen([str(Path(sys.argv[1]).resolve()), f"--port={port}", *flags], env=env)
    clients = []

    def connect(token="", denied=False, timestamp=None):
        headers = [f"Authorization: Bearer {token}"] if token else []
        if timestamp:
            headers.append(f"X-Xi-Timestamp: {timestamp}")
        for _ in range(100):
            try:
                ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", header=headers, timeout=5)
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

    machine = base / "custom"
    machine.mkdir()
    auth = machine / "auth.json"
    users = {"viewer": "observer", "ops": "line", "boss": "control"}
    auth.write_text(json.dumps(dict(
        principals=[dict(name=k, role=v, token_sha256=hashlib.sha256(k.encode()).hexdigest())
                    for k, v in users.items()],
        roles={"line": ["claim_control", "shutdown"]})))
    with backend(base, "--machine-dir", str(machine)) as (connect, proc):
        connect(denied=True)
        connect("wrong", denied=True)
        viewer = connect("viewer")
        assert cmd(viewer, "machine_info")["data"]["machine_dir"] == str(machine)
        assert "role" in cmd(viewer, "shutdown")["error"]  # holds the seat
        ops = connect("ops")
        assert "seat" in cmd(ops, "shutdown")["error"]
        assert "force" in cmd(ops, "claim_control", force=True)["error"]
        assert "role" in cmd(ops, "ping")["error"]
        boss = connect("boss")
        assert cmd(boss, "claim_control", force=True)["ok"]
        assert not cmd(viewer, "claim_control", force=True)["ok"]
        assert cmd(boss, "ping")["ok"]
        assert not cmd(boss, "get_instance_def")["ok"]  # handler error on a read
        assert not cmd(boss, "unknown", big="x" * 4000)["ok"]
        rows = cmd(boss, "audit_tail", n=20)["data"]["records"]
        assert [r["principal"] for r in rows] == ["viewer", "ops", "ops", "ops", "viewer", "boss", "boss"]
        assert all(not r["ok"] and r["error"] and r["duration_ms"] >= 0 for r in rows)
        assert rows[2]["args"] == {"force": True}
        assert rows[-1]["truncated"] and len(rows[-1]["args"]) == 2048
        assert cmd(boss, "shutdown")["ok"]
        assert proc.wait(timeout=10) == 0
    lines = [json.loads(line) for path in sorted((machine / "audit").glob("audit-????????.jsonl"))
             for line in path.read_text(encoding="utf8").splitlines()]
    assert lines[:-2] == rows
    assert [r["cmd"] for r in lines[-2:]] == ["audit_tail", "shutdown"]
    assert lines[-1]["ok"] and lines[-1]["boot_id"] == rows[0]["boot_id"]
    auth.write_text("{")
    with backend(machine) as (connect, _):
        connect(denied=True)
        connect("boss", denied=True)
