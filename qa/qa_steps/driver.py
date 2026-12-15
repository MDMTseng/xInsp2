"""
qa_steps — the Step Map P1 end-to-end test (transport), against a live backend.

Contract: docs/roadmap/step-map-ui/contract.md §2.5 (levels, rate, product path),
§2.6 (gate word, xi.show via ui-egress, eviction, crash path), §2.9 (the P1
transport interface). The script (inspect.cpp) marks steps with the contract
API (<xi/xi_step.hpp>, package P0) over the real TRANSPORT
(<xi/xi_step_transport.hpp> + the expose / ui_egress / record_save plugins).

Sections (each prints one line; failures are collected):
  1 TRACE     an OK run's xi.trace/1 arrives on "xi.steps": $seq == run == run_id,
              run_uid "<16 hex>-<run>", pack tags level/run_uid/verdict, Chinese
              names intact, auto verdict OK; a live viewer gets full even at
              `.level = summary` (the product path stays summary, see 8); the
              ui-components decoder (step-trace.mjs) decodes it (node).
  2 NG        auto verdict from the first failing check: run_result -2, the
              trace is full (full_on_fail), msg "slot[1]/量測:寬度 6.31 ∉ …",
              iteration verdicts ok/ng/ok.
  3 SCRIPT    the script wrote xi::ok although a check failed: src "script".
  4 CRASH     a throwing run: XI_SYS_CRASHED; its trace (crashed:1, last step
              error, verdict null) arrives through publish_diag BEFORE the next
              run starts, exactly once.
  5 GATING    the gate word: 20 subscribed runs make ZERO "subscribed"
              re-queries; an unsubscribe costs exactly one; unsubscribed runs
              push nothing; a resubscribe is seen by the very next run.
  6 OFF       level off: no trace (subscribed), the verdict is still written.
  7 RATE      ok_max_hz 2 at ~40 fps: OK traces capped, every NG trace sent.
  8 PRODUCT   nobody subscribed: every trace still reaches record_save ("rec")
              as a .xex1 with channel xi.steps; nothing on the live channel.
  9 SHOW      no show subscriber -> zero egress pushes (no pixel copy); with
              "xi.show:slot[1]/定位" subscribed exactly that step's image arrives
              through ui-egress, seq == run, run_uid == that run's trace, site ==
              the step's file:line, key "roi"; other paths get nothing; on
              unsubscribe expose evicts the retained frame.

Run:  python qa/qa_steps/driver.py   (Windows; backend + expose, record_save,
      ui_egress, imgcodec built — Release backend, see qa/lib/ports.py)
      XI_STEPS_DUMP_FRAMES=1 also writes the first NG trace frame and the first
      show frame to ui-components/test/fixtures/step-{trace,show}.xex1 (the
      decoder test's real-backend fixtures).
"""
from __future__ import annotations

import json
import os
import queue
import re
import shutil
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
from xex1 import decode_xex1, is_xex1  # noqa: E402

BACKEND = backend_exe()
PORT = int(os.environ.get("PORT", "0")) or free_port()
XI_SYS_CRASHED = -999002
STEPS = "xi.steps"
SHOW_PATH = "slot[1]/定位"
SHOW = "xi.show:" + SHOW_PATH
ISO = Path(tempfile.gettempdir()) / "xi_qa_steps_iso"
RECDIR = ISO / "rec"


def spawn(port):
    ISO.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ); env["TEMP"] = env["TMP"] = env["TMPDIR"] = str(ISO)
    log = open(ISO / f"backend_{port}.log", "w", encoding="utf-8")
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
    """xi.steps traces by $seq (+ pack tags), xi.show:* frames, run_result by run_id."""

    def __init__(self, c):
        self.c = c
        self.traces: dict[int, dict] = {}
        self.tags: dict[int, dict] = {}
        self.order: list[int] = []
        self.shows: list[dict] = []
        self.results: dict[int, dict] = {}
        self.raw: dict[str, bytes] = {}        # first raw frame per kind (fixture dump)

    def pump(self):
        for raw in self.c.drain_binary():
            if not is_xex1(raw):
                continue
            fr = decode_xex1(raw)
            ch = fr.get("channel") or ""
            if ch == STEPS:
                seq = int(fr.get("seq") or 0)
                vals = fr.get("values") or {}
                self.traces[seq] = json.loads(vals.get("trace") or "{}")
                self.tags[seq] = vals
                self.order.append(seq)
                if (self.traces[seq].get("verdict") or {}).get("src") == "check":
                    self.raw.setdefault("trace", raw)
            elif ch.startswith("xi.show:"):
                self.shows.append(fr)
                self.raw.setdefault("show", raw)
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
            time.sleep(0.02)
        self.pump()
        return pred()

    def settle(self, s=0.4):
        self.wait(lambda: False, timeout=s)


def node_decode(trace: dict) -> dict | None:
    """Decode a trace with ui-components/src/step-trace.mjs (cross-language check)."""
    node = shutil.which("node")
    if not node:
        return None
    src = (REPO / "ui-components" / "src" / "step-trace.mjs").as_uri()
    js = ("import { decodeTrace } from %s;"
          "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{"
          "const d=decodeTrace(JSON.parse(s));"
          "process.stdout.write(JSON.stringify({paths:d.steps.map(x=>x.path),"
          "iters:d.iters.map(i=>[i.prefix,i.s]),verdict:d.verdict&&d.verdict.path,"
          "runUid:d.runUid,crashed:d.crashed}));});") % json.dumps(src)
    r = subprocess.run([node, "--input-type=module", "-e", js], input=json.dumps(trace),
                       capture_output=True, text=True, encoding="utf-8", timeout=30)
    if r.returncode != 0:
        return {"error": r.stderr.strip()[:400]}
    return json.loads(r.stdout)


def marker_line(name: str) -> int:
    for i, line in enumerate((ROOT / "inspect.cpp").read_text(encoding="utf-8").splitlines(), 1):
        if f'XI_STEP("{name}")' in line:
            return i
    return -1


def main() -> int:
    if not BACKEND.exists():
        print(f"SKIP: backend not built ({BACKEND})"); return 0
    fails: list[str] = []
    shutil.rmtree(ISO, ignore_errors=True)
    proc = spawn(PORT)
    try:
        c = connect(PORT)
        assert c, "no connect"
        c.call("open_project", {"path": str(ROOT)})
        c.compile_and_load(str(ROOT / "inspect.cpp"), timeout=300)
        RECDIR.mkdir(parents=True, exist_ok=True)
        c.set_instance_def("rec", {"output_dir": str(RECDIR), "enabled": True, "naming_rule": "trace_{count}"})
        col = Collector(c)

        def ex(inst, cmd):
            return c.exchange_instance(inst, cmd)

        def sub(chs, on=True):
            ex("expose", {"command": "subscribe" if on else "unsubscribe", "channels": chs,
                          "owner": "qa", "session": "qa-s1"})

        def params(**kv):
            for k, v in kv.items():
                c.set_param(k, v)

        def run():
            rid = c.call("run", {})["run_id"]
            col.wait(lambda: rid in col.results)
            return rid

        def gstats():
            return ex("expose", {"command": "gate_stats"})

        def estats():
            return ex("egress", {"command": "stats"})

        sub([STEPS])
        c.drain_binary()

        # ---- 1 TRACE ---------------------------------------------------------
        params(mode=0, level=1, ok_hz=0, product=0)
        rid = run()
        col.wait(lambda: rid in col.traces, timeout=10)
        tr, tg = col.traces.get(rid), col.tags.get(rid) or {}
        if not tr:
            fails.append("1: no xi.steps trace for an OK run")
        else:
            names = [s[2] for s in tr.get("sites", [])]
            checks = [
                (tr.get("schema") == "xi.trace/1", f"schema {tr.get('schema')}"),
                (tr.get("run") == rid, f"run {tr.get('run')} != run_id {rid}"),
                (re.fullmatch(r"[0-9a-f]{16}-%d" % rid, tr.get("run_uid", "")) is not None,
                 f"run_uid {tr.get('run_uid')!r}"),
                (tr.get("level") == "full", f"level {tr.get('level')} (a live viewer always gets full)"),
                (names == ["取像", "定位", "量測", "回報"], f"sites {names}"),
                (tr.get("scopes") == [["slot", -1]], f"scopes {tr.get('scopes')}"),
                (tr.get("files") == ["inspect.cpp", "report_step.hpp"]
                 and tr["sites"][-1][:2] == [1, 9], f"header marker site {tr.get('files')} {tr['sites'][-1:]}"),
                ([i[3] for i in tr.get("iters", [])] == [1, 1, 1], f"iters {tr.get('iters')}"),
                ((tr.get("verdict") or {}).get("src") == "auto" and tr["verdict"].get("code") == 1,
                 f"verdict {tr.get('verdict')}"),
                (len(tr.get("steps", [])) == 8, f"live OK run at .level=summary is still full: {len(tr.get('steps', []))} steps"),
                (tg.get("level") == "full" and tg.get("run_uid") == tr.get("run_uid")
                 and tg.get("verdict") == 1, f"pack tags {[(k, tg.get(k)) for k in ('level', 'run_uid', 'verdict')]}"),
                (col.results[rid].get("code") == 1, f"run_result {col.results[rid].get('code')}"),
            ]
            fails += [f"1: {m}" for ok, m in checks if not ok]
        params(level=2)
        rid_full = run()
        col.wait(lambda: rid_full in col.traces, timeout=10)
        trf = col.traces.get(rid_full) or {}
        nd = node_decode(trf) if trf else None
        print(f"1 TRACE: .level=summary live run {rid}: {json.dumps(tr, ensure_ascii=False)[:160]}…")
        print(f"         full run {rid_full}: {len(trf.get('steps', []))} steps, "
              f"{len(trf.get('vals', []))} vals, {len(trf.get('shows', []))} shows; node decode: {nd}")
        if trf.get("level") != "full" or len(trf.get("steps", [])) != 8 or len(trf.get("shows", [])) != 4:
            fails.append(f"1: level full: {trf.get('level')} steps={len(trf.get('steps', []))} "
                         f"shows={len(trf.get('shows', []))} (want full, 8, 4)")
        if nd is not None:
            want = ["取像", "slot[0]/定位", "slot[0]/量測", "slot[1]/定位", "slot[1]/量測",
                    "slot[2]/定位", "slot[2]/量測", "回報"]
            if nd.get("paths") != want or nd.get("runUid") != trf.get("run_uid"):
                fails.append(f"1: step-trace.mjs decode {nd} (want paths {want})")

        # ---- 2 NG --------------------------------------------------------------
        params(mode=1, level=1)
        rid = run()
        col.wait(lambda: rid in col.traces, timeout=10)
        tr = col.traces.get(rid) or {}
        v = tr.get("verdict") or {}
        nd = node_decode(tr) if tr else None
        print(f"2 NG: run {rid} code {col.results[rid].get('code')} level {tr.get('level')} "
              f"verdict {json.dumps(v, ensure_ascii=False)} iters {[i[3] for i in tr.get('iters', [])]}")
        if col.results[rid].get("code") != -2:
            fails.append(f"2: run_result {col.results[rid].get('code')} != -2")
        if tr.get("level") != "full":
            fails.append(f"2: NG run level {tr.get('level')} (full_on_fail)")
        if v.get("src") != "check" or v.get("code") != -2 or v.get("msg") != "slot[1]/量測:寬度 6.31 ∉ [5.80, 6.20]":
            fails.append(f"2: verdict {v}")
        if [i[3] for i in tr.get("iters", [])] != [1, 2, 1]:
            fails.append(f"2: iteration verdicts {tr.get('iters')}")
        if nd is not None and nd.get("verdict") != "slot[1]/量測":
            fails.append(f"2: decoded verdict path {nd}")
        if (col.results[rid].get("message") or col.results[rid].get("msg") or "").find("寬度") < 0:
            fails.append(f"2: run_result message lost its Unicode: {col.results[rid]}")

        # ---- 3 SCRIPT verdict -------------------------------------------------
        params(mode=3)
        rid = run()
        col.wait(lambda: rid in col.traces, timeout=10)
        v = (col.traces.get(rid) or {}).get("verdict") or {}
        print(f"3 SCRIPT: run {rid} code {col.results[rid].get('code')} verdict {v}")
        if col.results[rid].get("code") != 1 or v.get("src") != "script" or v.get("code") != 1:
            fails.append(f"3: script verdict {col.results[rid].get('code')} {v}")

        # ---- 4 CRASH ------------------------------------------------------------
        params(mode=2)
        rid = run()
        immediate = col.wait(lambda: rid in col.traces, timeout=5)   # before any next run
        params(mode=0, level=1)
        nxt = run()
        col.settle()
        tr = col.traces.get(rid) or {}
        last = (tr.get("steps") or [[0, [], 1, 0, 0, -1]])[-1]
        print(f"4 CRASH: run {rid} code {col.results[rid].get('code')} immediate={immediate} "
              f"crashed={tr.get('crashed')} last step={last} copies={col.order.count(rid)}")
        if col.results[rid].get("code") != XI_SYS_CRASHED:
            fails.append(f"4: crashed run code {col.results[rid].get('code')}")
        if not immediate:
            fails.append("4: the crashed run's trace did not arrive before the next run")
        if tr.get("crashed") != 1 or tr.get("verdict") is not None or last[5] != 3:
            fails.append(f"4: crashed trace {tr}")
        if col.order.count(rid) != 1:
            fails.append(f"4: crashed trace delivered {col.order.count(rid)}x")

        # ---- 5 GATING ---------------------------------------------------------
        g0 = gstats()
        n0 = len(col.order)
        rids = [run() for _ in range(20)]
        col.wait(lambda: all(r in col.traces for r in rids), timeout=10)
        g1 = gstats()
        traced = len(col.order) - n0
        sub([STEPS], on=False)
        col.settle(0.2)
        n1 = len(col.order)
        rids = [run() for _ in range(5)]
        col.settle()
        g2 = gstats()
        quiet = len(col.order) - n1
        sub([STEPS])
        rid = run()
        back = col.wait(lambda: rid in col.traces, timeout=5)
        g3 = gstats()
        print(f"5 GATING: 20 subscribed runs -> {traced} traces, {g1['queries'] - g0['queries']} re-queries; "
              f"unsubscribe -> {g2['queries'] - g1['queries']} re-query, {quiet} traces in 5 runs; "
              f"resubscribe -> next run traced={back}; gate handouts {g3['gate_handouts']}")
        if traced != 20 or g1["queries"] != g0["queries"]:
            fails.append(f"5: steady state: {traced}/20 traced, {g1['queries'] - g0['queries']} re-queries (want 0)")
        if quiet != 0 or g2["queries"] - g1["queries"] != 1:
            fails.append(f"5: unsubscribed: {quiet} traces, {g2['queries'] - g1['queries']} re-queries (want 0, 1)")
        if not back:
            fails.append("5: the run right after a resubscribe was not traced")
        if g3["gate_handouts"] != 1:
            fails.append(f"5: gate word fetched {g3['gate_handouts']}x (want once)")

        # ---- 6 OFF ------------------------------------------------------------
        params(level=0)
        n0 = len(col.order)
        r_ok = run()
        params(mode=1)
        r_ng = run()
        col.settle()
        print(f"6 OFF: {len(col.order) - n0} traces; codes {col.results[r_ok].get('code')}, {col.results[r_ng].get('code')}")
        if len(col.order) != n0 or col.results[r_ok].get("code") != 1 or col.results[r_ng].get("code") != -2:
            fails.append(f"6: level off: {len(col.order) - n0} traces, codes {col.results[r_ok].get('code')}/{col.results[r_ng].get('code')}")

        # ---- 7 RATE -----------------------------------------------------------
        params(mode=4, level=1, ok_hz=2)
        before = set(col.results)
        t0 = time.time()
        c.call("set_timer_fps", {"fps": 40})
        time.sleep(2.0)
        try:
            c.call("set_timer_fps", {"fps": 0})
        except Exception:
            pass
        dur = time.time() - t0
        col.settle(1.0)
        new = [r for r in col.results if r not in before]
        ok_runs = [r for r in new if r % 2 == 0]
        ng_runs = [r for r in new if r % 2 == 1]
        ok_tr = [r for r in ok_runs if r in col.traces]
        ng_tr = [r for r in ng_runs if r in col.traces]
        print(f"7 RATE: {len(new)} runs in {dur:.1f}s; OK traced {len(ok_tr)}/{len(ok_runs)} (cap 2 Hz); "
              f"NG traced {len(ng_tr)}/{len(ng_runs)}")
        if len(new) < 20:
            fails.append(f"7: too few runs ({len(new)})")
        if len(ok_tr) > int(2 * (dur + 1)) + 1 or len(ok_tr) == 0:
            fails.append(f"7: {len(ok_tr)} OK traces in {dur:.1f}s at ok_max_hz 2")
        if len(ng_tr) != len(ng_runs):
            fails.append(f"7: NG runs must always be sent: {len(ng_tr)}/{len(ng_runs)}")

        # ---- 8 PRODUCT --------------------------------------------------------
        sub([STEPS], on=False)
        for f in RECDIR.glob("*.xex1"):
            f.unlink()
        params(mode=0, level=1, ok_hz=0, product=1)
        n0 = len(col.order)
        prids = [run() for _ in range(3)]
        params(mode=1)
        prids.append(run())
        params(product=0, mode=0)
        col.settle()
        files = sorted(RECDIR.glob("*.xex1"))
        recs = []
        for f in files:
            d = decode_xex1(f.read_bytes())
            t = json.loads((d.get("values") or {}).get("trace") or "{}")
            recs.append((d.get("channel"), d.get("seq"), t.get("level"), t.get("schema")))
        print(f"8 PRODUCT: {len(files)} .xex1 in rec ({recs}); live traces while unsubscribed: {len(col.order) - n0}")
        want = [(STEPS, r, "full" if i == 3 else "summary", "xi.trace/1") for i, r in enumerate(prids)]
        if sorted(recs, key=lambda x: x[1]) != want:
            fails.append(f"8: product records {recs} != {want}")
        if len(col.order) != n0:
            fails.append("8: product path leaked onto the live channel")
        sub([STEPS])

        # ---- 9 SHOW -----------------------------------------------------------
        e0 = estats()
        quiet_rids = [run() for _ in range(3)]
        col.settle()
        e1 = estats()
        sub([SHOW, "xi.show:slot[7]/定位"])
        col.shows.clear()
        srids = []
        for _ in range(3):   # one at a time: egress keeps a latest-wins slot per (channel, key)
            r = run()
            srids.append(r)
            col.wait(lambda: r in col.traces and any(f.get("seq") == r for f in col.shows), timeout=10)
        col.settle(0.3)
        e2 = estats()
        line = marker_line("定位")
        bad = []
        for fr in col.shows:
            vals = fr.get("values") or {}
            seq = fr.get("seq")
            img = (fr.get("images") or {}).get("roi") or {}
            trace_uid = (col.traces.get(seq) or {}).get("run_uid")
            if (fr.get("channel") != SHOW or vals.get("key") != "roi" or vals.get("run_uid") != trace_uid
                    or vals.get("site") != f"inspect.cpp:{line}" or img.get("w") != 32 or img.get("h") != 24):
                bad.append({"ch": fr.get("channel"), "seq": seq, "vals": vals, "img": {k: img.get(k) for k in ("w", "h")},
                            "trace_uid": trace_uid})
        got = sorted({f.get("seq") for f in col.shows})
        print(f"9 SHOW: no subscriber -> {e1['pushes'] - e0['pushes']} egress pushes in 3 runs; subscribed "
              f"{SHOW!r} -> frames for runs {got} (runs {srids}), pushes {e2['pushes'] - e1['pushes']}, "
              f"tagged {e2.get('tagged', 0) - e1.get('tagged', 0)}; bad {bad[:2]}")
        if e1["pushes"] != e0["pushes"]:
            fails.append(f"9: {e1['pushes'] - e0['pushes']} egress pushes without a show subscriber (pixel copies)")
        if got != sorted(srids) or bad:
            fails.append(f"9: show frames for {got} (want {srids}); bad {bad[:2]}")
        if e2["pushes"] - e1["pushes"] != len(srids):
            fails.append(f"9: {e2['pushes'] - e1['pushes']} pushes for {len(srids)} runs (only slot[1] is watched)")
        g = ex("expose", {"command": "get", "channel": SHOW})
        held = bool(g.get("found"))
        sub([SHOW, "xi.show:slot[7]/定位"], on=False)
        g = ex("expose", {"command": "get", "channel": SHOW})
        gs = gstats()
        e3 = estats()
        run()
        col.settle()
        e4 = estats()
        print(f"9 SHOW: retained while subscribed={held}; after unsubscribe found={g.get('found')} "
              f"retained_show={gs.get('retained_show')}; pushes after {e4['pushes'] - e3['pushes']}")
        if not held or g.get("found") or gs.get("retained_show") != 0:
            fails.append(f"9: eviction: held={held} after={g} stats={gs}")
        if e4["pushes"] != e3["pushes"]:
            fails.append("9: pushes after the show unsubscribe")

        # Real frames for the ui-components decoder test (step-trace.mjs):
        # XI_STEPS_DUMP_FRAMES=1 python qa/qa_steps/driver.py
        if os.environ.get("XI_STEPS_DUMP_FRAMES"):
            fx = REPO / "ui-components" / "test" / "fixtures"
            for kind, raw in col.raw.items():
                (fx / f"step-{kind}.xex1").write_bytes(raw)
                print(f"dumped {fx / f'step-{kind}.xex1'} ({len(raw)} B)")

        c.call("close_project")
        c.close()
    except Exception as e:
        import traceback
        traceback.print_exc()
        fails.append(f"exception: {e!r}")
    finally:
        try:
            proc.terminate(); proc.wait(timeout=10)
        except Exception:
            proc.kill()
        shutil.rmtree(ISO, ignore_errors=True)

    if fails:
        for f in fails:
            print("  -", f)
        print("VERDICT: FAIL: step map P1 transport e2e")
        return 1
    print("VERDICT: PASS: step map P1 transport: xi.trace/1 on xi.steps, auto/script verdicts, crash via "
          "publish_diag, gate word (no per-run re-query), level off/summary/full + OK rate, product path, "
          "xi.show images via ui-egress tagged with the run + eviction")
    return 0


if __name__ == "__main__":
    sys.exit(main())
