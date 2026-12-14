"""P1 event journal over WS: subscribe_events catch-up (from N+1 = exact gapless
continuation), kinds filter, observer seats never get audit kinds, run_result over
the journal carries run_id (and the legacy broadcast carries its seq), the `control`
record of cmd:run carries the same run_id, a slow subscriber is dropped and resumes
by seq, and replay across a restart ends the old boot at the new boot's
boot_boundary record."""
import json
import os
from pathlib import Path
import socket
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

EXE = str(Path(sys.argv[1]).resolve())


@contextmanager
def backend(machine, *flags):
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    env = dict(os.environ, XINSP2_MACHINE_DIR=str(machine), XINSP2_AUTH="")
    proc = subprocess.Popen([EXE, f"--port={port}", *flags], env=env, stderr=subprocess.PIPE,
                            text=True, encoding="utf8", errors="replace")
    log = []

    def pump():
        for line in proc.stderr:
            log.append(line)
    threading.Thread(target=pump, daemon=True).start()
    clients = []

    def connect(timeout=10, **kw):
        for _ in range(200):
            try:
                ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=timeout, **kw)
                clients.append(ws)
                return ws
            except ConnectionRefusedError:
                if proc.poll() is not None:
                    raise
                time.sleep(.05)
        raise TimeoutError("backend failed to listen")
    proc.log = log
    try:
        yield connect, proc
    finally:
        for ws in clients:
            try:
                ws.close(timeout=1)
            except Exception:
                pass
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=10)


def cmd(ws, name, sink=None, **args):
    ws.send(json.dumps(dict(type="cmd", name=name, id=1, args=args)))
    while True:
        msg = json.loads(ws.recv())
        if msg["type"] == "rsp":
            return msg
        if sink is not None:
            sink.append(msg)


def journal_events(ws, until, timeout=20):
    """Collect `journal` event envelopes until until(list) is true."""
    out = []
    deadline = time.time() + timeout
    while not until(out):
        assert time.time() < deadline, f"timeout; got {len(out)} events: {out[-3:]}"
        msg = json.loads(ws.recv())
        if msg["type"] == "event" and msg["name"] == "journal":
            out.append(msg["data"])
    return out


def wait_script(ws, proc):
    deadline = time.time() + 180
    while True:
        r = cmd(ws, "run")
        if r["ok"] or time.time() > deadline:
            assert r["ok"], (r, "".join(proc.log[-40:]))
            return r["data"]["run_id"]
        time.sleep(.5)


with tempfile.TemporaryDirectory(dir=".") as tmp:
    base = Path(tmp).resolve()
    machine = base / "machine"
    machine.mkdir()
    (machine / "events.json").write_text(json.dumps({"subscriber": {"max_events": 8, "stall_ms": 300}}))
    project = base / "proj"
    project.mkdir()
    (project / "project.json").write_text(json.dumps(dict(name="journal", script="inspect.cpp")))
    (project / "inspect.cpp").write_text(
        "#include <xi/xi.hpp>\n#include <xi/xi_use.hpp>\nXI_INSPECT_ENTRY(t, frame) { (void)t; (void)frame; }\n")

    with backend(machine, f"--project={project}") as (connect, proc):
        ctl = connect(timeout=180)
        legacy = []
        first_run = wait_script(ctl, proc)
        run_ids = [first_run] + [cmd(ctl, "run", sink=legacy)["data"]["run_id"] for _ in range(4)]
        time.sleep(.5)
        stats = cmd(ctl, "dispatch_stats", sink=legacy)["data"]["journal"]
        boot, head = stats["boot_id"], stats["head_seq"]
        assert head > 10, stats
        # Legacy run_result broadcast: same body, plus the journal seq.
        rr = [m for m in legacy if m["type"] == "event" and m["name"] == "run_result"]
        assert rr and all(isinstance(m["seq"], int) and "run_id" in m["data"] for m in rr), rr

        # Full replay on the control seat: gapless 1..head, every kind incl. the audit.
        sub = cmd(ctl, "subscribe_events", **{"from": {"boot_id": boot, "seq": 1}})
        assert sub["ok"] and sub["data"]["audit"] and sub["data"]["from_seq"] == 1, sub
        evs = journal_events(ctl, lambda e: len(e) >= head)
        assert [e["seq"] for e in evs] == list(range(1, len(evs) + 1))
        assert all(e["boot_id"] == boot and isinstance(e["ts_ms"], int) for e in evs)
        assert evs[0]["kind"] == "lifecycle" and evs[0]["data"]["event"] == "boot_boundary"
        kinds = {e["kind"] for e in evs}
        assert {"lifecycle", "control", "config", "run_result"} <= kinds, kinds
        assert any(e["kind"] == "lifecycle" and e["data"]["event"] == "project_open" for e in evs)
        assert any(e["kind"] == "lifecycle" and e["data"]["event"] == "script_swap" for e in evs)
        results = {e["data"]["run_id"]: e for e in evs if e["kind"] == "run_result" and "run_id" in e["data"]}
        controls = {e["data"]["run_id"]: e for e in evs if e["kind"] == "control" and e["data"]["cmd"] == "run"
                    and "run_id" in e["data"]}
        for rid in run_ids:
            assert rid in results and rid in controls, (rid, sorted(results), sorted(controls))
        # The legacy broadcast's seq is the journal event's seq.
        by_seq = {e["seq"]: e for e in evs}
        for m in rr:
            assert by_seq[m["seq"]]["kind"] == "run_result" and by_seq[m["seq"]]["data"] == m["data"]
        # Live continuation on the same subscription.
        pre = []
        cmd(ctl, "run", sink=pre)
        live = [m["data"] for m in pre if m["type"] == "event" and m["name"] == "journal"]
        live += journal_events(ctl, lambda e: any(x["kind"] == "run_result" for x in live + e))
        assert live[0]["seq"] == len(evs) + 1
        last = max(e["seq"] for e in evs + live)
        assert cmd(ctl, "unsubscribe_events")["ok"]

        # Observer: from N+1 is the exact gapless continuation; audit kinds withheld.
        obs = connect()
        n = 5
        sub = cmd(obs, "subscribe_events", **{"from": {"boot_id": boot, "seq": n + 1}})
        assert sub["ok"] and not sub["data"]["audit"], sub
        got = journal_events(obs, lambda e: e and e[-1]["seq"] >= last - 2)
        assert got[0]["seq"] >= n + 1
        assert all(e["kind"] not in ("control", "config") for e in got)
        expect = [e["seq"] for e in evs + live if e["seq"] > n and e["kind"] not in ("control", "config")]
        assert [e["seq"] for e in got] == expect[:len(got)], ([e["seq"] for e in got][:20], expect[:20])
        # Observer asking only for audit kinds is refused.
        assert not cmd(obs, "subscribe_events", kinds=["control"])["ok"]
        assert not cmd(obs, "subscribe_events", kinds=["bogus"])["ok"]

        # kinds filter.
        flt = connect()
        assert cmd(flt, "subscribe_events", kinds=["run_result"], **{"from": {"boot_id": boot, "seq": 1}})["ok"]
        only = journal_events(flt, lambda e: len(e) >= len(results))
        assert all(e["kind"] == "run_result" for e in only)

        obs.close()
        flt.close()
        time.sleep(.3)
        # Slow subscriber: tiny receive buffer, never reads -> backlog over the
        # subscriber bound (8 events) for > stall_ms -> dropped. Resumes by seq.
        slow = connect(sockopt=((socket.SOL_SOCKET, socket.SO_RCVBUF, 2048),))
        assert cmd(slow, "subscribe_events", **{"from": {"boot_id": boot, "seq": 1}})["ok"]
        for _ in range(400):
            cmd(ctl, "run")
        dropped = 0
        for _ in range(100):
            dropped = cmd(ctl, "dispatch_stats")["data"]["journal"]["subscriber_drops"]
            if dropped:
                break
            time.sleep(.1)
        assert dropped >= 1, "slow subscriber was not dropped"
        seen = []
        try:
            while True:
                msg = json.loads(slow.recv())
                if msg["type"] == "event" and msg["name"] == "journal":
                    seen.append(msg["data"]["seq"])
        except Exception:
            pass   # connection closed by the backend
        resume_from = (max(seen) + 1) if seen else 1
        back = connect()
        assert cmd(back, "subscribe_events", **{"from": {"boot_id": boot, "seq": resume_from}})["ok"]
        head = cmd(ctl, "dispatch_stats")["data"]["journal"]["head_seq"]
        rest = journal_events(back, lambda e: e and e[-1]["seq"] >= head - 3, timeout=60)
        assert rest[0]["seq"] >= resume_from
        print(f"slow subscriber: saw {len(seen)} events before the drop, resumed from {resume_from}")
        assert cmd(ctl, "shutdown")["ok"]
        assert proc.wait(timeout=20) == 0
    old_boot = boot

    # Restart: replay the old boot from seq 3, then the new boot's boot_boundary.
    with backend(machine) as (connect, proc):
        ws = connect()
        sub = cmd(ws, "subscribe_events", **{"from": {"boot_id": old_boot, "seq": 3}})
        assert sub["ok"] and sub["data"]["from_boot_id"] == old_boot, sub
        new_boot = sub["data"]["boot_id"]
        assert new_boot != old_boot
        evs = journal_events(ws, lambda e: any(x["boot_id"] == new_boot for x in e), timeout=60)
        old = [e for e in evs if e["boot_id"] == old_boot]
        assert [e["seq"] for e in old] == list(range(3, 3 + len(old)))
        assert old[-1]["kind"] == "lifecycle" and old[-1]["data"]["event"] == "shutdown"
        nb = evs[-1]
        assert nb["seq"] == 1 and nb["data"]["event"] == "boot_boundary"
        assert nb["data"]["prev_boot_id"] == old_boot and nb["data"]["prev_last_seq"] == old[-1]["seq"]
        # audit_tail reads the audit family (both boots' control records are there).
        tail = cmd(ws, "audit_tail", n=5)["data"]["records"]
        assert tail and all(r["type"] in ("control", "config") or r.get("event") for r in tail)
print("ws_event_journal: OK")
