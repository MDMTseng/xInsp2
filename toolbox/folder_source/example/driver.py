"""folder_source example — a labelled testset through all three driving modes.

The project ships assets/testsets/demo (xi.testset/1): three labelled parts plus
one unlisted file that must NOT show up. The script judges each part and
compares its verdict with the item's $label.

  phase 1  trigger-only dispatch + the source's own timed mode
           (configure fps, start): every listed item arrives once, in list
           order, with $origin inject, the right $file / $label, and the
           verdict matches the label; the worker stops itself at the end.
  phase 2  on demand over exchange: seek {index:1} re-runs exactly that item,
           next runs the one after it, and a further next reports "end"
           without emitting.
  phase 3  the classic pull-source pump: the synthetic timer tick makes the
           script call process() on the source; after a rewind the three
           items arrive again, then the pump goes quiet (loop off).

Run:  python toolbox/folder_source/example/driver.py
"""
from __future__ import annotations
import json, os, re, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(REPO / "qa" / "lib"))
from ports import free_port          # noqa: E402
from backends import backend_built, spawn_backend, connect  # noqa: E402

PORT = int(os.environ.get("PORT", "0")) or free_port()
ITEM_RE = re.compile(r"item index=(-?\d+) file=(\S+) label=(\S+) verdict=(\S+) "
                     r"bright=(\d+) origin=(\S+) match=(\d)")
WANT = [("ok/part_01.png", "OK"), ("ng/part_02.png", "NG"), ("ok/part_03.png", "OK")]


def drain(c, seconds: float) -> list:
    out = []
    end = time.time() + seconds
    while time.time() < end:
        try:
            ev = c._inbox_events.get(timeout=max(0.05, end - time.time()))
        except Exception:
            break
        if ev.get("name") == "run_result":
            d = ev.get("data", {})
            out.append((d.get("code"), d.get("msg", "")))
    return out


def items(runs) -> list:
    """(index, file, label, verdict, origin, match) per judged item."""
    out = []
    for _, msg in runs:
        m = ITEM_RE.search(msg or "")
        if m:
            out.append((int(m.group(1)), m.group(2), m.group(3), m.group(4),
                        m.group(6), int(m.group(7))))
    return out


def ex(c, cmd: dict) -> dict:
    r = c.exchange_instance("src", cmd)
    return json.loads(r) if isinstance(r, str) else r


def check_full_pass(got, fails: list, phase: str) -> None:
    if [(f, l) for _, f, l, *_ in got] != WANT:
        fails.append(f"{phase}: items {[(f, l) for _, f, l, *_ in got]} != {WANT}")
        return
    for idx, f, label, verdict, origin, match in got:
        if origin != "inject":
            fails.append(f"{phase}: {f} origin={origin}, want inject")
        if not match:
            fails.append(f"{phase}: {f} verdict {verdict} != label {label}")


def main() -> int:
    if not backend_built():
        print("SKIP: backend not built"); return 0
    fails: list[str] = []
    proc = spawn_backend(PORT, ROOT / f"backend_{PORT}.log", tag="xi_folder_source_ex")
    try:
        c = connect(PORT)
        assert c, "no connect"
        c.call("open_project", {"path": str(ROOT)})
        c.compile_and_load(str(ROOT / "inspect.cpp"), timeout=300)

        st = ex(c, {"command": "status"})
        print(f"status: mode={st.get('mode')} total={st.get('total')} "
              f"decoder={st.get('decoder')} root={st.get('root')}")
        if st.get("mode") != "testset" or st.get("total") != 3:
            fails.append(f"testset not loaded as listed: mode={st.get('mode')} "
                         f"total={st.get('total')} list_error={st.get('list_error')}")
        if not st.get("decoder"):
            fails.append("no xi.image.decode provider (codec instance missing?)")

        # ---- phase 1: the source's own timed mode, trigger-only dispatch -----
        c.call("set_timer_fps", {"fps": -1})
        ex(c, {"command": "configure", "fps": 20})
        r = ex(c, {"command": "start"})
        if not r.get("ok"):
            fails.append(f"timed start refused: {r.get('reason')}")
        got = items(drain(c, 3.0))
        print(f"phase1 (timed): {len(got)} items: {[g[1] for g in got]}")
        check_full_pass(got, fails, "phase1")
        st = ex(c, {"command": "status"})
        if st.get("streaming"):
            fails.append("timed mode still streaming after the last item (loop off)")
        ex(c, {"command": "configure", "fps": 0})

        # ---- phase 2: on demand over exchange -----------------------------------
        r = ex(c, {"command": "seek", "index": 1})
        got = items(drain(c, 1.5))
        if r.get("emitted", {}).get("file") != "ng/part_02.png" or \
                [g[1] for g in got] != ["ng/part_02.png"]:
            fails.append(f"seek 1: reply={r.get('emitted')} runs={[g[1] for g in got]}")
        r = ex(c, {"command": "next"})
        got = items(drain(c, 1.5))
        if [g[1] for g in got] != ["ok/part_03.png"]:
            fails.append(f"next after seek: runs={[g[1] for g in got]}")
        r = ex(c, {"command": "next"})
        extra = items(drain(c, 1.0))
        if r.get("ok") is not False or r.get("reason") != "end" or extra:
            fails.append(f"next past the end: ok={r.get('ok')} reason={r.get('reason')} "
                         f"runs={len(extra)}")
        lst = ex(c, {"command": "list"})
        files = [it.get("file") for it in lst.get("items", [])]
        if files != [f for f, _ in WANT]:
            fails.append(f"list: {files}")
        print(f"phase2 (exchange): ok, list={files}")

        # ---- phase 3: the script pumps the door on the synthetic tick ----------
        ex(c, {"command": "rewind"})
        c.call("set_timer_fps", {"fps": 10})
        got = items(drain(c, 3.0))
        more = items(drain(c, 1.5))
        c.call("set_timer_fps", {"fps": 0})
        print(f"phase3 (pump): {len(got)} items, {len(more)} after the end")
        check_full_pass(got, fails, "phase3")
        if more:
            fails.append(f"phase3: {len(more)} items after the last one (loop off)")

        c.call("close_project"); c.close()
    except Exception as e:
        fails.append(f"{e}")
    finally:
        proc.terminate()
        try: proc.wait(5)
        except Exception: proc.kill()

    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(fails))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())
