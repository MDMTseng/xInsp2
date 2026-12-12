"""qa_batch_tool: tools/xi_batch.py end to end against the Release backend.

Builds a tiny labeled testset of synthetic PNGs (4x4 squares = blobs), then runs
the CLI as a subprocess against a backend this driver spawned:

  1. seat: the driver holds the control seat, so a run WITHOUT --force (no tty)
     must refuse with exit 2 and touch nothing;
  2. batch A (--force --html): confusion matrix (incl. a mislabeled OK, an
     escape, an unlabeled and a missing item), values from the expose report
     (blob_count with report tolerances, fg_px), Cpk recomputed here, the one
     planted expect mismatch, $file/$label round-trip, self-contained HTML;
  3. production safety: every injected capture is refused by record_save
     (`non_live`), the captures dir stays empty, and a live-control run with the
     origin dropped IS saved (so the refusal is the origin rule, not a broken
     writer);
  4. batch B after raising det.min_area past the square size + --compare A:
     every A-OK item flips to NG, blob_count deltas are reported.
  5. per-item timeout: a "slow/" item (the script sleeps 1.5 s) with
     --timeout 0.5 becomes an ERROR item (annotated with how the run ended),
     the tool waits that run out before the next one (cmd:run is serial), and
     the next item gets ITS OWN values (frames are matched by $seq = run id).

Run:  python qa/qa_batch_tool/driver.py
"""
from __future__ import annotations
import json, math, os, shutil, struct, subprocess, sys, tempfile, time, zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
sys.path.insert(0, str(REPO / "qa" / "lib"))
sys.path.insert(0, str(REPO / "tools"))
from ports import free_port                                   # noqa: E402
from backends import backend_built, spawn_backend, connect    # noqa: E402
import xi_batch                                               # noqa: E402

PORT = int(os.environ.get("PORT", "0")) or free_port()
CAPTURES = ROOT / "instances" / "rec" / "captures"
W, H = 48, 32


def png_gray(path: Path, squares: int) -> None:
    """Write a W x H 8-bit gray PNG with `squares` 4x4 blobs (value 200)."""
    px = bytearray(W * H)
    for i in range(squares):
        x0, y0 = 3 + (i % 5) * 9, 4 + (i // 5) * 12
        for y in range(4):
            for x in range(4):
                px[(y0 + y) * W + x0 + x] = 200
    raw = b"".join(b"\x00" + bytes(px[y * W:(y + 1) * W]) for y in range(H))

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 0, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


# file -> (squares drawn, label, expect)
CASES = {
    "ok/one.png":     (1, "OK", {"blob_count": 1, "fg_px": {"max": 10}}),   # planted mismatch: fg 16
    "ok/three.png":   (3, "OK", {"blob_count": 3, "fg_px": {"min": 40, "max": 56}}),
    "ok/trick.png":   (5, "OK", {}),     # labeled OK, judged NG -> false reject
    "ng/empty.png":   (0, "NG", {}),
    "ng/five.png":    (5, "NG", {}),
    "ng/escape.png":  (2, "NG", {}),     # labeled NG, judged OK -> escape
    "misc/plain.png": (2, None, {}),
}
MISSING = "ok/gone.png"


def make_testset(d: Path) -> None:
    items = []
    for f, (n, lab, exp) in CASES.items():
        png_gray(d / f, n)
        items.append({"file": f, "label": lab, "expect": exp})
    items.append({"file": MISSING, "label": "OK"})
    png_gray(d / "unlisted.png", 1)       # on disk, not listed: must be ignored
    (d / "testset.json").write_text(json.dumps(
        {"schema": "xi.testset/1", "name": "qa_batch", "items": items}), encoding="utf-8")


def tool(args: list[str], out: Path) -> tuple[int, str]:
    p = subprocess.run([sys.executable, str(REPO / "tools" / "xi_batch.py"), *args,
                        "--url", f"ws://127.0.0.1:{PORT}/", "--out", str(out)],
                       capture_output=True, text=True, timeout=600,
                       stdin=subprocess.DEVNULL)
    return p.returncode, p.stdout + p.stderr


def newest(out: Path) -> dict:
    f = sorted(out.glob("batch-*.json"))[-1]
    return json.loads(f.read_text(encoding="utf-8")), f


def main() -> int:
    if not backend_built():
        print("SKIP: backend not built")
        return 0
    fails: list[str] = []
    tmp = Path(tempfile.mkdtemp(prefix="xi_batch_qa_"))
    ts, out = tmp / "testset", tmp / "out"
    make_testset(ts)
    out.mkdir()
    shutil.rmtree(CAPTURES, ignore_errors=True)
    proc = spawn_backend(PORT, ROOT / f"backend_{PORT}.log", tag="xi_batch_qa")
    try:
        c = connect(PORT)
        assert c, "no connect"
        if c.role != "control":
            c.claim_control(force=True)

        # ---- 1. seat refusal without --force --------------------------------
        rc, log = tool([str(ts), "--project", str(ROOT)], out)
        if rc != 2 or "control seat" not in log or list(out.glob("batch-*.json")):
            fails.append(f"1: expected seat refusal (rc 2), got rc {rc}: {log[-400:]}")

        # ---- 2. batch A ------------------------------------------------------
        rc, log = tool([str(ts), "--project", str(ROOT), "--force", "--html",
                        "--timeout", "20"], out)
        if rc != 0:
            fails.append(f"2: batch A rc {rc}: {log[-1500:]}")
            raise SystemExit
        a, a_path = newest(out)
        items = {it["file"]: it for it in a["items"]}
        if sorted(items) != sorted(list(CASES) + [MISSING]):
            fails.append(f"2: item set {sorted(items)}")
        cf = a["summary"]["confusion"]
        want = {"OK": {"OK": 2, "NG": 1, "NA": 0, "ERROR": 1},
                "NG": {"OK": 1, "NG": 2, "NA": 0, "ERROR": 0},
                "(unlabeled)": {"OK": 1, "NG": 0, "NA": 0, "ERROR": 0}}
        if cf["matrix"] != want:
            fails.append(f"2: confusion {cf['matrix']} != {want}")
        if (cf["labeled"], cf["correct"], cf["false_reject"], cf["escape"]) != (7, 4, 1, 1):
            fails.append(f"2: rates {cf}")
        if items[MISSING]["error"] != "missing file":
            fails.append(f"2: missing item error {items[MISSING]['error']!r}")
        counts = []
        for f, (n, lab, _) in CASES.items():
            it = items[f]
            v = it["values"]
            if it["error"] or v.get("blob_count") != n or v.get("fg_px") != 16 * n:
                fails.append(f"2: {f}: values {v} error {it['error']!r}")
            if v.get("file") != f or v.get("label") != (lab or ""):
                fails.append(f"2: {f}: $file/$label did not round-trip: {v}")
            if v.get("rec_saved") is not False or v.get("rec_reason") != "non_live":
                fails.append(f"2: {f}: record_save did not refuse the injected capture: {v}")
            if it["verdict"] != ("OK" if 1 <= n <= 3 else "NG"):
                fails.append(f"2: {f}: verdict {it['verdict']}")
            if it.get("limits", {}).get("blob_count") != {"min": 1.0, "max": 3.0}:
                fails.append(f"2: {f}: report limits {it.get('limits')}")
            counts.append(n)
        m = a["summary"]["measurements"].get("blob_count") or {}
        mu = sum(counts) / len(counts)
        sd = math.sqrt(sum((x - mu) ** 2 for x in counts) / (len(counts) - 1))
        cpk = min(3 - mu, mu - 1) / (3 * sd)
        if not (m.get("n") == len(counts) and math.isclose(m["mean"], mu)
                and math.isclose(m["sigma"], sd) and m.get("limit_source") == "report"
                and math.isclose(m["cpk"], cpk)):
            fails.append(f"2: blob_count stats {m} (want mean {mu} sigma {sd} cpk {cpk})")
        mm = a["summary"]["expect_mismatches"]
        if [(x["file"], x["key"], x["reason"]) for x in mm] != [("ok/one.png", "fg_px", "above max")]:
            fails.append(f"2: expect mismatches {mm}")
        html = a_path.with_suffix(".html")
        body = html.read_text(encoding="utf-8") if html.exists() else ""
        if "Confusion matrix" not in body or "src=" in body or "href=" in body or "@import" in body:
            fails.append("2: HTML report missing or not self-contained")

        # ---- 3. production safety -------------------------------------------
        files = [p for p in CAPTURES.rglob("*") if p.is_file()] if CAPTURES.exists() else []
        if files:
            fails.append(f"3: injected runs wrote {len(files)} capture file(s)")
        c.claim_control(force=True)
        c._drain(c._inbox_events)
        rsp = c.call("run", {"frame_path": str(ts / "ok/one.png"), "meta": {"live_control": 1}})
        end = time.monotonic() + 20
        got = None
        while time.monotonic() < end and got is None:
            try:
                ev = c._inbox_events.get(timeout=0.2)
            except Exception:
                continue
            if ev.get("name") == "run_result" and ev["data"].get("run_id") == rsp["run_id"]:
                got = ev["data"]
        time.sleep(0.3)
        files = [p for p in CAPTURES.rglob("*") if p.is_file()] if CAPTURES.exists() else []
        if got is None or len(files) != 1:
            fails.append(f"3: live control: run_result {got}, {len(files)} capture file(s) (want 1)")

        # ---- 4. batch B + compare -------------------------------------------
        c.set_instance_def("det", {"threshold": 128, "min_area": 17,
                                   "max_area": 999999, "invert": False})
        time.sleep(1.1)                       # distinct batch-<timestamp> name
        rc, log = tool([str(ts), "--force", "--compare", str(a_path),
                        "--channels", "batch", "--timeout", "20"], out)
        if rc != 0:
            fails.append(f"4: batch B rc {rc}: {log[-1500:]}")
            raise SystemExit
        b, _ = newest(out)
        d = b.get("compare") or {}
        a_ok = sorted(f for f, it in items.items() if it["verdict"] == "OK")
        flips = sorted(x["file"] for x in d.get("verdict_flips", []))
        if flips != a_ok or any(x["new"] != "NG" for x in d.get("verdict_flips", [])):
            fails.append(f"4: flips {flips} != {a_ok}")
        dk = {(x["file"], x["key"]) for x in d.get("value_deltas", [])}
        if not all((f, "blob_count") in dk for f, (n, _, _) in CASES.items() if n):
            fails.append(f"4: blob_count deltas missing: {sorted(dk)}")
        if any(x["key"] == "blob_count" and x["file"] == "ng/empty.png" for x in d.get("value_deltas", [])):
            fails.append("4: unchanged value reported as a delta")

        # ---- 5. per-item timeout --------------------------------------------
        ts2 = tmp / "testset2"
        png_gray(ts2 / "slow/a.png", 1)
        png_gray(ts2 / "fast/b.png", 3)
        (ts2 / "testset.json").write_text(json.dumps({"items": [
            {"file": "slow/a.png", "label": "OK"}, {"file": "fast/b.png", "label": "OK"}]}),
            encoding="utf-8")
        time.sleep(1.1)
        t0 = time.monotonic()
        rc, log = tool([str(ts2), "--force", "--timeout", "0.5", "--channels", "batch"], out)
        took = time.monotonic() - t0
        c5, _ = newest(out)
        it5 = {it["file"]: it for it in c5["items"]}
        slow, fast = it5.get("slow/a.png", {}), it5.get("fast/b.png", {})
        if rc != 0 or not str(slow.get("error", "")).startswith("timeout")                 or "ended later as NG" not in slow["error"] or slow.get("verdict") != "ERROR":
            fails.append(f"5: slow item {slow} rc {rc}: {log[-600:]}")
        if fast.get("error") or fast.get("values", {}).get("file") != "fast/b.png"                 or fast["values"].get("blob_count") != 0:   # min_area 17 still set from phase 4
            fails.append(f"5: item after a timeout got wrong values: {fast}")
        if took > 30:
            fails.append(f"5: batch with a timed-out item took {took:.1f}s")
        c.close()
    except SystemExit:
        pass
    except Exception as e:  # noqa: BLE001
        fails.append(f"driver exception: {type(e).__name__}: {e}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        shutil.rmtree(CAPTURES, ignore_errors=True)
        shutil.rmtree(tmp, ignore_errors=True)

    for f in fails:
        print("FAIL", f)
    if fails:
        print(f"VERDICT: FAIL: batch tool ({len(fails)} checks)")
        return 1
    print("VERDICT: PASS: xi_batch confusion/stats/Cpk/expect/HTML/compare + "
          "injected runs never archived (live control saved)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
