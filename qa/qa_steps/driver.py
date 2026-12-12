"""
qa_steps — e2e for the Step Map phase-1 step markers (backend/include/xi/xi_step.hpp).

The script marks steps with XI_STEP("name") under an XI_STEP_RUN() guard; at run
end the guard pushes one pack to the `expose` sink on channel "xi.steps" with
$seq = run id and a compact JSON "trace" string. This driver subscribes that
channel, drives the script's case cycle (see inspect.cpp) and decodes the XEX1
frames with qa/lib/xex1.py.

Asserts:
  1. OK run: acquire/measure/helper/judge all "ok", in execution order; the
     untaken-branch marker "fallback" is ABSENT; "helper" is attributed to the
     #included header (f = "inspect_steps.hpp", script-relative, l=9); $seq ==
     trace.run == run_id.
  2. NG run: the step current at the run's LAST verdict write (xi::ng in
     "measure") is "ng", the rest "ok"; run_result code -2. NG-then-OK run: no
     red step (the host's last-write-wins verdict is OK).
  3. THROW run: run_result is the framework crash code (XI_SYS_CRASHED). The
     host drops a crashed run's staged pushes, so the guard publishes the trace
     through expose's `publish_diag` exchange (inline, not staged): it must
     arrive IMMEDIATELY — before the next run is even started — with $seq = the
     crashed run id, "x":1, "explode" = ng + x, earlier steps ok; and exactly
     once (the next run carries no copy).
  4. BENCH run: the in-script marker cost (ns/marker, reported in the verdict
     message) is printed and must stay under a generous 200 ns ceiling.
  5. PARALLEL_FOR (serial here — no /openmp — so the body runs on the inspect
     thread itself; the OpenMP multi-thread path is the ctest xi_step): markers and NG inside the body are never
     attributed — "pf_body" absent; a body NG as the run's last write leaves no
     red step; an NG after the region lands on the enclosing "pf_outer".
  7. DEMAND GATING: expose's `subscribed` query answers; with xi.steps
     unsubscribed no trace is pushed; re-subscribed, the next run's is.
  8. SUBSCRIPTION LIFETIME (expose ref-counts per owner, drops a dead
     connection's owners): two viewers subscribe; one leaves -> traces keep
     coming; the other leaves -> no trace once the script's 250 ms "yes" TTL has
     passed. A viewer whose connection closes WITHOUT unsubscribing is dropped
     by the next connection's first subscribe (new session).
  6. PARALLEL (dispatch_threads=4, `start` at a high fps, overlapping runs, each
     run doing a parallel_for): every trace's NG step matches run_id % 3 of ITS
     OWN $seq and the body marker never shows — per-run state never leaks.

Writes the first OK-run frame's raw bytes to qa/qa_steps/last_xi_steps_frame.bin
(.gitignored scratch) when XI_STEPS_DUMP_FRAME is set — that is how the
extension's committed decoder fixture was captured.

Run:  python qa/qa_steps/driver.py   (Windows; backend + expose built)
"""
from __future__ import annotations

import json
import os
import queue
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client  # noqa: E402
from ports import free_port, backend_exe  # noqa: E402
from xex1 import decode_xex1, is_xex1, subscribe, unsubscribe  # noqa: E402

BACKEND = backend_exe()
PORT = int(os.environ.get("PORT", "0")) or free_port()
XI_SYS_CRASHED = -999002
CHANNEL = "xi.steps"


def spawn(port):
    iso = Path(tempfile.gettempdir()) / "xi_qa_steps_iso"
    iso.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ); env["TEMP"] = env["TMP"] = env["TMPDIR"] = str(iso)
    log = open(ROOT / f"backend_{port}.log", "w", encoding="utf-8")
    return subprocess.Popen([str(BACKEND), f"--port={port}"], stdout=log,
                            stderr=subprocess.STDOUT, cwd=str(REPO), env=env)


def connect(port):
    for _ in range(80):
        try:
            c = Client(url=f"ws://127.0.0.1:{port}/", timeout=60); c.connect(); c.ping(); return c
        except Exception:
            time.sleep(0.5)
    return None


class Collector:
    """Accumulates xi.steps traces (by $seq) and run_result events (by run_id)."""

    def __init__(self, c):
        self.c = c
        self.traces: dict[int, dict] = {}
        self.order: list[int] = []          # $seq in arrival order
        self.raw: dict[int, bytes] = {}
        self.results: dict[int, dict] = {}

    def pump(self):
        for raw in self.c.drain_binary():
            if not is_xex1(raw):
                continue
            fr = decode_xex1(raw)
            if fr.get("channel") != CHANNEL:
                continue
            seq = int(fr.get("seq") or 0)
            tr = json.loads((fr.get("values") or {}).get("trace") or "{}")
            self.traces[seq] = tr
            self.order.append(seq)
            self.raw.setdefault(seq, raw)
        while True:
            try:
                ev = self.c._inbox_events.get_nowait()
            except queue.Empty:
                break
            if ev.get("name") == "run_result":
                d = ev.get("data") or {}
                self.results[int(d.get("run_id") or 0)] = d

    def wait(self, pred, timeout=15.0):
        end = time.time() + timeout
        while time.time() < end:
            self.pump()
            if pred():
                return True
            time.sleep(0.05)
        self.pump()
        return pred()


def steps_of(tr: dict) -> dict[str, dict]:
    return {s["p"]: s for s in tr.get("steps", [])}


def main() -> int:
    if not BACKEND.exists():
        print(f"SKIP: backend not built ({BACKEND})"); return 0
    fails: list[str] = []
    proc = spawn(PORT)
    try:
        c = connect(PORT)
        assert c, "no connect"
        c.call("open_project", {"path": str(ROOT)})
        c.compile_and_load(str(ROOT / "inspect.cpp"), timeout=300)
        subscribe(c, [CHANNEL])
        c.drain_binary()
        col = Collector(c)

        # ---- sequential cases k = 0..4 --------------------------------------
        rids = []
        crash_immediate = False
        for k in range(8):
            rid = c.call("run", {})["run_id"]
            rids.append(rid)
            col.wait(lambda: rid in col.results)
            # Every run's trace, the CRASHED one (k=2) included, must arrive
            # before the next run is started.
            got = col.wait(lambda: rid in col.traces)
            if k == 2:
                crash_immediate = got
        ok_rid, ng_rid, x_rid, after_rid, bench_rid, pf_rid, pfng_rid, ngok_rid = rids
        print("run ids:", rids)
        for rid in rids:
            print(f"  run {rid}: code={col.results.get(rid, {}).get('code')} "
                  f"trace={json.dumps(col.traces.get(rid), ensure_ascii=False)}")

        # 1. OK run
        tr = col.traces.get(ok_rid)
        if not tr:
            fails.append("1: no xi.steps trace for the OK run")
        else:
            st = steps_of(tr)
            names = [s["p"] for s in tr["steps"]]
            if names != ["acquire", "measure", "helper", "judge"]:
                fails.append(f"1: executed steps/order {names} != acquire,measure,helper,judge")
            if any(s["s"] != "ok" for s in tr["steps"]):
                fails.append(f"1: non-ok status in OK run: {tr['steps']}")
            if "fallback" in st:
                fails.append("1: untaken-branch marker 'fallback' present (must be absent)")
            h = st.get("helper") or {}
            # "f" is relative to the script's folder, never an absolute build path.
            if h.get("f") != "inspect_steps.hpp" or h.get("l") != 9:
                fails.append(f"1: helper marker attribution {h} (want inspect_steps.hpp:9)")
            if st.get("acquire", {}).get("f") != "inspect.cpp":
                fails.append(f"1: acquire file {st.get('acquire')} (want script-relative inspect.cpp)")
            if any(":" in s.get("f", "") or "\\" in s.get("f", "") for s in tr["steps"]):
                fails.append(f"1: absolute / backslash path in a trace: {tr['steps']}")
            if tr.get("run") != ok_rid:
                fails.append(f"1: trace.run {tr.get('run')} != run_id {ok_rid}")
            if os.environ.get("XI_STEPS_DUMP_FRAME") and ok_rid in col.raw:
                (ROOT / "last_xi_steps_frame.bin").write_bytes(col.raw[ok_rid])

        # 2. NG run
        tr = col.traces.get(ng_rid)
        if not tr:
            fails.append("2: no trace for the NG run")
        else:
            st = steps_of(tr)
            want = {"acquire": "ok", "measure": "ng", "helper": "ok", "judge": "ok"}
            got = {k: v["s"] for k, v in st.items()}
            if got != want:
                fails.append(f"2: statuses {got} != {want}")
        if col.results.get(ng_rid, {}).get("code") != -2:
            fails.append(f"2: NG run_result code {col.results.get(ng_rid, {}).get('code')} != -2")

        tr = col.traces.get(ngok_rid)
        if not tr or any(s["s"] != "ok" for s in tr["steps"]):
            fails.append(f"2: NG-then-OK run must have no red step: {tr}")
        if col.results.get(ngok_rid, {}).get("code") != 1:
            fails.append(f"2: NG-then-OK run_result code {col.results.get(ngok_rid, {}).get('code')} != 1")

        # 3. THROW run (carried to the next run)
        if col.results.get(x_rid, {}).get("code") != XI_SYS_CRASHED:
            fails.append(f"3: crashed run code {col.results.get(x_rid, {}).get('code')} != {XI_SYS_CRASHED}")
        tr = col.traces.get(x_rid)
        print(f"crash trace delivered before the next run started: {crash_immediate}")
        if not crash_immediate:
            fails.append("3: crashed run's trace not delivered at once (publish_diag staged or dropped?)")
        if col.order.count(x_rid) != 1:
            fails.append(f"3: crashed trace delivered {col.order.count(x_rid)}x (want exactly once)")
        if not tr:
            fails.append("3: crashed run's trace never delivered")
        else:
            st = steps_of(tr)
            got = {k: (v["s"], v.get("x", 0)) for k, v in st.items()}
            want = {"acquire": ("ok", 0), "measure": ("ok", 0), "explode": ("ng", 1)}
            if got != want or tr.get("x") != 1:
                fails.append(f"3: crashed trace {got} x={tr.get('x')} != {want} x=1")
            o = col.order
            if x_rid in o and after_rid in o and o.index(x_rid) > o.index(after_rid):
                fails.append(f"3: crashed trace arrived AFTER the next run's own ({o})")

        # 4. BENCH
        msg = col.results.get(bench_rid, {}).get("message") or col.results.get(bench_rid, {}).get("msg") or ""
        ns = None
        if "ns_per_marker=" in msg:
            ns = float(msg.split("ns_per_marker=")[1].split()[0])
        print(f"in-script marker cost: {ns} ns/marker (script DLL /O2, 1,000,000 markers)")
        if ns is None:
            fails.append(f"4: no ns_per_marker in bench verdict ({col.results.get(bench_rid)})")
        elif ns > 200:
            fails.append(f"4: marker cost {ns:.1f} ns > 200 ns ceiling")

        # 5. PARALLEL_FOR
        tr = col.traces.get(pf_rid) or {}
        got = {k: v["s"] for k, v in steps_of(tr).items()}
        if got != {"pf_outer": "ok"} or col.results.get(pf_rid, {}).get("code") != -4:
            fails.append(f"5: body-NG run: steps {got} code {col.results.get(pf_rid, {}).get('code')} "
                         "(want only pf_outer ok, code -4)")
        tr = col.traces.get(pfng_rid) or {}
        got = {k: v["s"] for k, v in steps_of(tr).items()}
        if got != {"pf_outer": "ng"} or col.results.get(pfng_rid, {}).get("code") != -6:
            fails.append(f"5: NG-after-region run: steps {got} (want pf_outer ng, code -6)")

        # 6. PARALLEL
        before = set(col.traces)
        c.call("start", {"fps": 400})
        time.sleep(3.0)
        try: c.call("stop")
        except Exception: pass
        col.wait(lambda: False, timeout=1.5)
        par = {s: t for s, t in col.traces.items() if s not in before}
        bad = []
        for seq, tr in par.items():
            st = steps_of(tr)
            want_ng = ["parallel/first", "parallel/second", "parallel/third"][seq % 3]
            got = {k: v["s"] for k, v in st.items()}
            want = {n: ("ng" if n == want_ng else "ok") for n in ("parallel/first", "parallel/second", "parallel/third")}
            if got != want or tr.get("run") != seq:
                bad.append((seq, got))
        print(f"parallel (dispatch x4 + parallel_for): {len(par)} traces, {len(bad)} mismatched")
        if len(par) < 40:
            fails.append(f"6: too few parallel-phase traces ({len(par)})")
        if bad:
            fails.append(f"6: {len(bad)} traces with wrong attribution, e.g. {bad[:3]}")

        # 7. DEMAND GATING: unsubscribed -> no trace is built or pushed; the
        #    script sees a new subscriber within its short cache TTL.
        q = c.exchange_instance("expose", {"command": "subscribed", "channel": CHANNEL})
        if not (q.get("subscribed") is True and isinstance(q.get("gen"), int)):
            fails.append(f"7: expose subscribed query answer {q}")
        unsubscribe(c, [CHANNEL])
        time.sleep(0.4)                                   # > the script's 250 ms "yes" TTL
        col.wait(lambda: False, timeout=0.5)
        n0 = len(col.order)
        gated = [c.call("run", {})["run_id"] for _ in range(5)]
        col.wait(lambda: all(r in col.results for r in gated), timeout=10)
        col.wait(lambda: False, timeout=0.5)
        if len(col.order) != n0:
            fails.append(f"7: {len(col.order) - n0} trace(s) pushed while unsubscribed")
        subscribe(c, [CHANNEL])
        time.sleep(0.1)                                   # > the script's 50 ms "no" TTL
        rid = c.call("run", {})["run_id"]
        if not col.wait(lambda: rid in col.traces, timeout=10):
            fails.append("7: no trace after re-subscribing")
        print(f"demand gating: 5 unsubscribed runs -> {len(col.order) - n0 - (1 if rid in col.traces else 0)} "
              f"traces; resubscribed run {rid} traced: {rid in col.traces}")

        # 8. SUBSCRIPTION LIFETIME: two owners on one connection, ref-counted.
        def ex(cli, cmd):
            return cli.exchange_instance("expose", cmd)

        def gated_runs(cli, cl, n=4):
            """n runs started > the 250 ms yes-TTL from now; returns traces pushed."""
            time.sleep(0.35)
            cl.wait(lambda: False, timeout=0.3)
            n0 = len(cl.order)
            rs = [cli.call("run", {})["run_id"] for _ in range(n)]
            cl.wait(lambda: all(r in cl.results for r in rs), timeout=10)
            cl.wait(lambda: False, timeout=0.4)
            return len(cl.order) - n0

        unsubscribe(c, [CHANNEL])                          # drop section 7's anonymous ref
        S1 = "qa-s1"
        ex(c, {"command": "subscribe", "channels": [CHANNEL], "owner": "panel", "session": S1})
        r = ex(c, {"command": "subscribe", "channels": [CHANNEL], "owner": "hmi", "session": S1})
        if (r.get("owners") or {}).get(CHANNEL) != 2:
            fails.append(f"8: two owners expected, got {r}")
        ex(c, {"command": "unsubscribe", "channels": [CHANNEL], "owner": "panel", "session": S1})
        q = ex(c, {"command": "subscribed", "channel": CHANNEL})
        kept = gated_runs(c, col)
        if not (q.get("subscribed") is True and q.get("owners") == 1) or kept == 0:
            fails.append(f"8: one viewer left -> gate must stay on ({q}, {kept} traces)")
        ex(c, {"command": "unsubscribe", "channels": [CHANNEL], "owner": "hmi", "session": S1})
        t_off = time.time()
        q = ex(c, {"command": "subscribed", "channel": CHANNEL})
        off = gated_runs(c, col)
        if q.get("subscribed") is not False or off != 0:
            fails.append(f"8: last viewer left -> gate must go off ({q}, {off} traces)")
        print(f"lifetime: 1 of 2 viewers left -> {kept} traces; both left -> {off} traces "
              f"(runs checked over the {int((time.time() - t_off) * 1000)} ms after the last leave)")

        # A viewer dies with its connection (no unsubscribe); the next connection
        # (new session) drops it on its first subscribe.
        ex(c, {"command": "subscribe", "channels": [CHANNEL], "owner": "panel", "session": S1})
        c.close()
        c = connect(PORT)
        assert c, "no reconnect"
        col = Collector(c)
        S2 = "qa-s2"
        r = ex(c, {"command": "subscribe", "channels": [CHANNEL], "owner": "hmi", "session": S2})
        if (r.get("owners") or {}).get(CHANNEL) != 1:
            fails.append(f"8: the dead connection's owner must be dropped, got {r}")
        ex(c, {"command": "unsubscribe", "channels": [CHANNEL], "owner": "hmi", "session": S2})
        dead = gated_runs(c, col)
        if dead != 0:
            fails.append(f"8: {dead} traces after the only live viewer left (dead owner kept the gate on)")
        print(f"lifetime: dead connection's viewer dropped by the next session -> {dead} traces")

        c.call("close_project")
        c.close()
    except Exception as e:
        fails.append(f"exception: {e!r}")
    finally:
        try:
            proc.terminate(); proc.wait(timeout=10)
        except Exception:
            proc.kill()

    if fails:
        for f in fails:
            print("  -", f)
        print("VERDICT: FAIL: xi.steps step-map trace e2e")
        return 1
    print("VERDICT: PASS: xi.steps traces: statuses, not-run absence, NG + exception attribution, "
          "parallel_for non-attribution, parallel isolation, demand gating, subscription lifetime")
    return 0


if __name__ == "__main__":
    sys.exit(main())
