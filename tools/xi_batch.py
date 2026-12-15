#!/usr/bin/env python3
"""xi_batch.py: run a project's inspection over a testset and score it.

Feeds every image of a testset (`xi.testset/1`, see docs/contracts/testset.md)
through a running backend with `cmd:run` (`frame_path` + `meta`), collects the
verdict from the `run_result` event and the measurement values from the
project's `expose` channels, then writes:

  batch-<timestamp>.json   per item: file, label, verdict, values, ms, error
                           + summary: confusion matrix, per-measurement
                           mean / sigma / min / max / Cpk, expect mismatches
  batch-<timestamp>.html   (--html) self-contained static report
  --compare OLD.json       A/B diff: verdict flips + value deltas

Every injected run carries `$origin:"inject"` (the host stamps it), plus
`$file` and `$label`, so record_save / the HMI yield skip it and nothing
reaches production archives or counts.

Usage:
  python tools/xi_batch.py <testset dir | name> [--project DIR] [--spawn]
                           [--url ws://127.0.0.1:7823/] [--out DIR] [--html]
                           [--compare OLD.json] [--timeout S] [--limit k=min:max]
  python tools/xi_batch.py --load batch-X.json [--compare OLD.json] [--html]

Guide: docs/guides/batch-testing.md. Stdlib + the repo's xinsp2 client
(tools/xinsp2_py, including its XEX1 decoder `xinsp2.xex1`).
"""
from __future__ import annotations

import argparse
import datetime as _dt
import html as _html
import json
import math
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from collections import Counter
from pathlib import Path
from typing import Any, Iterable

REPO = Path(__file__).resolve().parents[1]
SCHEMA = "xi.batch/1"
TESTSET_SCHEMA = "xi.testset/1"
IMAGE_EXTS = (".png", ".bmp", ".jpg", ".jpeg", ".tif", ".tiff")
VERDICT_COLS = ("OK", "NG", "NA", "ERROR")
UNLABELED = "(unlabeled)"
OWNER = "xi_batch"


# =============================================================================
# Testset loading (xi.testset/1)
# =============================================================================

class TestsetError(ValueError):
    pass


def _norm_label(v: Any) -> str | None:
    if v is None:
        return None
    s = str(v).strip()
    if not s:
        return None
    return s.upper() if s.upper() in ("OK", "NG") else s


def load_testset(root: str | Path) -> dict:
    """Load a testset folder. Returns {name, description, root, items:[...]}.

    Each item: {file (posix, relative to root), path (absolute), label, tags,
    expect, error}. `error` is set for a listed file that is missing; the batch
    reports it instead of running it. Without testset.json every image file
    (recursive, sorted by path) is an unlabeled item."""
    root = Path(root).resolve()
    if not root.is_dir():
        raise TestsetError(f"testset folder not found: {root}")
    manifest = root / "testset.json"
    out: dict = {"name": root.name, "description": "", "root": str(root), "items": []}
    if not manifest.exists():
        files = sorted((p for p in root.rglob("*")
                        if p.is_file() and p.suffix.lower() in IMAGE_EXTS),
                       key=lambda p: p.relative_to(root).as_posix())
        for p in files:
            out["items"].append({"file": p.relative_to(root).as_posix(),
                                 "path": str(p), "label": None, "tags": [],
                                 "expect": {}, "error": None})
        return out
    try:
        doc = json.loads(manifest.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        raise TestsetError(f"{manifest}: unreadable testset.json: {e}") from e
    if not isinstance(doc, dict):
        raise TestsetError(f"{manifest}: top level must be an object")
    schema = doc.get("schema")
    if schema not in (None, TESTSET_SCHEMA):
        raise TestsetError(f"{manifest}: schema {schema!r}, expected {TESTSET_SCHEMA!r}")
    out["name"] = str(doc.get("name") or root.name)
    out["description"] = str(doc.get("description") or "")
    defaults = doc.get("defaults") if isinstance(doc.get("defaults"), dict) else {}
    items = doc.get("items")
    if not isinstance(items, list):
        raise TestsetError(f"{manifest}: 'items' must be a list")
    seen: set[str] = set()
    for i, it in enumerate(items):
        if not isinstance(it, dict) or not isinstance(it.get("file"), str) or not it["file"]:
            raise TestsetError(f"{manifest}: items[{i}] needs a 'file' string")
        rel = it["file"].replace("\\", "/")
        p = (root / rel).resolve()
        try:
            p.relative_to(root)
        except ValueError:
            raise TestsetError(f"{manifest}: items[{i}] file escapes the testset: {rel}")
        if rel in seen:
            raise TestsetError(f"{manifest}: items[{i}] duplicate file {rel}")
        seen.add(rel)
        label = it["label"] if "label" in it else defaults.get("label")
        expect = it.get("expect") if isinstance(it.get("expect"), dict) else {}
        tags = [str(t) for t in it.get("tags") or [] if isinstance(t, (str, int))]
        out["items"].append({
            "file": rel, "path": str(p), "label": _norm_label(label), "tags": tags,
            "expect": expect,
            "error": None if p.is_file() else "missing file"})
    return out


def resolve_testset(arg: str, project: str | None) -> Path:
    """A folder path wins; else `<project>/assets/testsets/<arg>`."""
    p = Path(arg)
    if p.is_dir():
        return p.resolve()
    if project:
        q = Path(project) / "assets" / "testsets" / arg
        if q.is_dir():
            return q.resolve()
    raise TestsetError(f"testset {arg!r} not found (as a folder"
                       + (f" or under {project}/assets/testsets" if project else "") + ")")


# =============================================================================
# Value extraction from decoded expose frames
# =============================================================================

def _is_num(v: Any) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def _limit(v: Any) -> float | None:
    return float(v) if _is_num(v) and math.isfinite(float(v)) else None


def extract_frame(values: dict) -> dict:
    """Pull measurements out of one decoded frame's `values` map.

    Returns {values:{key: scalar}, limits:{key:{min,max}}, report_state}.
    A `report` entry (xi.report/1) contributes `data.<key>` (a scalar, or a map
    with `value` and optional `min`/`max`/`unit`) and `status.state`; every other
    top-level scalar that is not a `$` key contributes itself."""
    out_vals: dict = {}
    limits: dict = {}
    state = None
    rep = values.get("report")
    if isinstance(rep, dict):
        st = rep.get("status")
        if isinstance(st, dict) and isinstance(st.get("state"), str):
            state = st["state"]
        data = rep.get("data")
        if isinstance(data, dict):
            for k, v in data.items():
                if isinstance(v, dict):
                    if "value" in v and (_is_num(v["value"]) or isinstance(v["value"], (str, bool))):
                        out_vals[str(k)] = v["value"]
                        lo, hi = _limit(v.get("min")), _limit(v.get("max"))
                        if lo is not None or hi is not None:
                            limits[str(k)] = {"min": lo, "max": hi}
                elif _is_num(v) or isinstance(v, (str, bool)):
                    out_vals[str(k)] = v
    for k, v in values.items():
        if k == "report" or not isinstance(k, str) or k.startswith("$"):
            continue
        if (_is_num(v) or isinstance(v, (str, bool))) and k not in out_vals:
            out_vals[k] = v
    return {"values": out_vals, "limits": limits, "report_state": state}


def merge_channels(frames: dict) -> dict:
    """Merge {channel: decoded values} into one item record. Channels merge in
    name order; a key already taken by an earlier channel becomes
    `<channel>.<key>` so nothing is silently overwritten."""
    vals: dict = {}
    lims: dict = {}
    state = None
    for ch in sorted(frames):
        ex = extract_frame(frames[ch])
        for k, v in ex["values"].items():
            name = k if k not in vals else f"{ch}.{k}"
            vals[name] = v
            if k in ex["limits"]:
                lims[name] = ex["limits"][k]
        if ex["report_state"] and state is None:
            state = ex["report_state"]
    return {"values": vals, "limits": lims, "report_state": state}


# =============================================================================
# Pure statistics
# =============================================================================

def verdict_of(cls: str | None) -> str:
    """run_result class -> batch verdict column."""
    return {"ok": "OK", "ng": "NG", "na": "NA"}.get(cls or "", "ERROR")


def describe(xs: Iterable[float]) -> dict:
    """n / mean / sample sigma (n-1) / min / max over the finite values.
    sigma is None for n < 2."""
    vals = [float(x) for x in xs]
    fin = [x for x in vals if math.isfinite(x)]
    n = len(fin)
    d = {"n": n, "n_nonfinite": len(vals) - n, "mean": None, "sigma": None,
         "min": None, "max": None}
    if n == 0:
        return d
    mean = math.fsum(fin) / n
    d.update(mean=mean, min=min(fin), max=max(fin))
    if n >= 2:
        var = math.fsum((x - mean) ** 2 for x in fin) / (n - 1)
        d["sigma"] = math.sqrt(var)
    return d


def cpk(mean: float | None, sigma: float | None, lsl: float | None,
        usl: float | None) -> tuple[float | None, str]:
    """Process capability. Two-sided: min(USL-mu, mu-LSL) / (3 sigma);
    one-sided: the side that exists (Cpu or Cpl). Returns (value, note); value
    is None when undefined (no limits, n < 2, sigma = 0, LSL > USL)."""
    if lsl is None and usl is None:
        return None, "no limits"
    if lsl is not None and usl is not None and lsl > usl:
        return None, "invalid limits (min > max)"
    if mean is None or sigma is None:
        return None, "n < 2"
    if sigma == 0:
        return None, "sigma = 0"
    sides = []
    if usl is not None:
        sides.append((usl - mean) / (3 * sigma))
    if lsl is not None:
        sides.append((mean - lsl) / (3 * sigma))
    note = "two-sided" if len(sides) == 2 else ("one-sided (max)" if usl is not None
                                                else "one-sided (min)")
    return min(sides), note


def _common_limits(pairs: list[tuple]) -> tuple[tuple | None, str | None]:
    """Pick one (min, max) from per-item pairs. Returns (pair, note)."""
    if not pairs:
        return None, None
    cnt = Counter(pairs)
    pair, n = cnt.most_common(1)[0]
    note = None if len(cnt) == 1 else f"limits vary across items ({len(cnt)} sets); using the most common"
    return pair, note


def resolve_limits(items: list[dict], key: str, cli: dict) -> dict:
    """Spec limits for `key`. Priority: --limit, report tolerances, testset
    expect {min,max}. Returns {min, max, source, note}."""
    if key in cli:
        lo, hi = cli[key]
        return {"min": lo, "max": hi, "source": "cli", "note": None}
    rep = [(it["limits"][key].get("min"), it["limits"][key].get("max"))
           for it in items if key in (it.get("limits") or {})]
    pair, note = _common_limits(rep)
    if pair:
        return {"min": pair[0], "max": pair[1], "source": "report", "note": note}
    exp = []
    for it in items:
        e = (it.get("expect") or {}).get(key)
        if isinstance(e, dict) and ("min" in e or "max" in e):
            exp.append((_limit(e.get("min")), _limit(e.get("max"))))
    pair, note = _common_limits(exp)
    if pair and (pair[0] is not None or pair[1] is not None):
        return {"min": pair[0], "max": pair[1], "source": "testset", "note": note}
    return {"min": None, "max": None, "source": None, "note": None}


def measurement_stats(items: list[dict], cli_limits: dict | None = None) -> dict:
    cli_limits = cli_limits or {}
    keys: set[str] = set()
    for it in items:
        keys.update(k for k, v in (it.get("values") or {}).items() if _is_num(v))
    keys.update(cli_limits)
    out = {}
    for k in sorted(keys):
        xs = [it["values"][k] for it in items
              if _is_num((it.get("values") or {}).get(k))]
        d = describe(xs)
        lim = resolve_limits(items, k, cli_limits)
        c, note = cpk(d["mean"], d["sigma"], lim["min"], lim["max"])
        d.update(lsl=lim["min"], usl=lim["max"], limit_source=lim["source"],
                 limit_note=lim["note"], cpk=c, cpk_note=note)
        out[k] = d
    return out


def confusion(items: list[dict]) -> dict:
    """Label x verdict matrix + labeled-item rates."""
    rows: dict[str, dict[str, int]] = {}
    for it in items:
        lab = it.get("label") or UNLABELED
        ver = it.get("verdict") if it.get("verdict") in VERDICT_COLS else "ERROR"
        row = rows.setdefault(lab, {c: 0 for c in VERDICT_COLS})
        row[ver] += 1
    order = [r for r in ("OK", "NG") if r in rows] + \
            sorted(r for r in rows if r not in ("OK", "NG", UNLABELED)) + \
            ([UNLABELED] if UNLABELED in rows else [])
    ok, ng = rows.get("OK", {}), rows.get("NG", {})
    n_ok, n_ng = sum(ok.values()), sum(ng.values())
    labeled = n_ok + n_ng
    correct = ok.get("OK", 0) + ng.get("NG", 0)

    def rate(a, b):
        return (a / b) if b else None
    return {
        "columns": list(VERDICT_COLS), "rows": order,
        "matrix": {r: rows[r] for r in order},
        "labeled": labeled, "correct": correct,
        "accuracy": rate(correct, labeled),
        "false_reject": ok.get("NG", 0), "false_reject_rate": rate(ok.get("NG", 0), n_ok),
        "escape": ng.get("OK", 0), "escape_rate": rate(ng.get("OK", 0), n_ng),
        "undecided": ok.get("NA", 0) + ok.get("ERROR", 0) + ng.get("NA", 0) + ng.get("ERROR", 0),
    }


def _num_equal(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)


def check_expect(item: dict) -> list[dict]:
    """Compare one item's values against its testset `expect`."""
    out = []
    vals = item.get("values") or {}
    for key, exp in (item.get("expect") or {}).items():
        act = vals.get(key)
        reason = None
        if act is None:
            reason = "missing"
        elif isinstance(exp, dict):
            lo, hi = _limit(exp.get("min")), _limit(exp.get("max"))
            if not _is_num(act) or not math.isfinite(float(act)):
                reason = "not a finite number"
            elif lo is not None and act < lo:
                reason = "below min"
            elif hi is not None and act > hi:
                reason = "above max"
        elif _is_num(exp):
            if not _is_num(act) or not _num_equal(float(act), float(exp)):
                reason = "not equal"
        elif exp != act:
            reason = "not equal"
        if reason:
            out.append({"file": item["file"], "key": key, "expect": exp,
                        "actual": act, "reason": reason})
    return out


def summarize(items: list[dict], cli_limits: dict | None = None) -> dict:
    mism: list[dict] = []
    for it in items:
        if not it.get("error"):
            mism.extend(check_expect(it))
    ms = [it["ms"] for it in items if _is_num(it.get("ms"))]
    return {
        "n": len(items),
        "errors": sum(1 for it in items if it.get("error")),
        "verdicts": dict(Counter(it.get("verdict") or "ERROR" for it in items)),
        "confusion": confusion(items),
        "measurements": measurement_stats([it for it in items if not it.get("error")],
                                          cli_limits),
        "expect_mismatches": mism,
        "timing_ms": describe(ms),
    }


def compare(old: dict, new: dict) -> dict:
    """A/B diff of two batch results, matched by item file."""
    oi = {it["file"]: it for it in old.get("items", [])}
    ni = {it["file"]: it for it in new.get("items", [])}
    common = [f for f in ni if f in oi]
    flips, deltas = [], []
    for f in common:
        a, b = oi[f], ni[f]
        if a.get("verdict") != b.get("verdict"):
            flips.append({"file": f, "label": b.get("label"), "old": a.get("verdict"),
                          "new": b.get("verdict")})
        av, bv = a.get("values") or {}, b.get("values") or {}
        for k in sorted(set(av) | set(bv)):
            x, y = av.get(k), bv.get(k)
            if _is_num(x) and _is_num(y):
                if not _num_equal(float(x), float(y)):
                    deltas.append({"file": f, "key": k, "old": x, "new": y,
                                   "delta": float(y) - float(x)})
            elif x != y:
                deltas.append({"file": f, "key": k, "old": x, "new": y, "delta": None})
    om = (old.get("summary") or {}).get("measurements") or {}
    nm = (new.get("summary") or {}).get("measurements") or {}
    per_key = {}
    for k in sorted(set(om) | set(nm)):
        a, b = om.get(k) or {}, nm.get(k) or {}
        ma, mb = a.get("mean"), b.get("mean")
        per_key[k] = {"old_mean": ma, "new_mean": mb,
                      "mean_delta": (mb - ma) if _is_num(ma) and _is_num(mb) else None,
                      "old_sigma": a.get("sigma"), "new_sigma": b.get("sigma"),
                      "old_cpk": a.get("cpk"), "new_cpk": b.get("cpk")}
    oc = (old.get("summary") or {}).get("confusion") or {}
    nc = (new.get("summary") or {}).get("confusion") or {}
    return {
        "old": old.get("started"), "new": new.get("started"),
        "common": len(common),
        "only_old": sorted(f for f in oi if f not in ni),
        "only_new": sorted(f for f in ni if f not in oi),
        "verdict_flips": flips, "value_deltas": deltas, "measurements": per_key,
        "accuracy": {"old": oc.get("accuracy"), "new": nc.get("accuracy")},
    }


# =============================================================================
# HTML report (self-contained)
# =============================================================================

def _fmt(v: Any, digits: int = 4) -> str:
    if v is None:
        return "-"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        if not math.isfinite(v):
            return str(v)
        return f"{v:.{digits}g}"
    return str(v)


def _pct(v: float | None) -> str:
    return "-" if v is None else f"{100 * v:.1f}%"


def render_html(result: dict, diff: dict | None = None) -> str:
    e = _html.escape
    s = result.get("summary") or {}
    cf = s.get("confusion") or {}
    parts = []
    a = parts.append
    a("<!doctype html><html lang='en'><head><meta charset='utf-8'>"
      "<meta name='viewport' content='width=device-width,initial-scale=1'>"
      f"<title>Batch report</title><style>{_CSS}</style></head><body><main>")
    a(f"<h1>Batch report: {e(str(result.get('testset', {}).get('name', '')))}</h1>")
    a(f"<p class='meta'>{e(str(result.get('started', '')))} &middot; {s.get('n', 0)} items"
      f" &middot; {s.get('errors', 0)} errors &middot; project {e(str(result.get('project') or '-'))}</p>")
    a("<section><h2>Verdicts</h2><div class='tiles'>")
    for k in VERDICT_COLS:
        a(f"<div class='tile v-{k.lower()}'><b>{(s.get('verdicts') or {}).get(k, 0)}</b><span>{k}</span></div>")
    a(f"<div class='tile'><b>{_pct(cf.get('accuracy'))}</b><span>accuracy (labeled)</span></div>")
    a(f"<div class='tile'><b>{cf.get('false_reject', 0)}</b><span>false reject (OK&rarr;NG)</span></div>")
    a(f"<div class='tile'><b>{cf.get('escape', 0)}</b><span>escape (NG&rarr;OK)</span></div>")
    a("</div></section>")
    a("<section><h2>Confusion matrix</h2><div class='scroll'><table><thead><tr><th>label \\ verdict</th>")
    for c in cf.get("columns", []):
        a(f"<th>{e(c)}</th>")
    a("<th>total</th></tr></thead><tbody>")
    for r in cf.get("rows", []):
        row = cf["matrix"][r]
        a(f"<tr><th>{e(r)}</th>")
        for c in cf["columns"]:
            hit = (r == c) and row[c]
            miss = r in ("OK", "NG") and c in ("OK", "NG") and r != c and row[c]
            cls = " class='hit'" if hit else (" class='miss'" if miss else "")
            a(f"<td{cls}>{row[c]}</td>")
        a(f"<td>{sum(row.values())}</td></tr>")
    a("</tbody></table></div></section>")
    meas = s.get("measurements") or {}
    if meas:
        a("<section><h2>Measurements</h2><div class='scroll'><table><thead><tr>"
          "<th>key</th><th>n</th><th>mean</th><th>&sigma;</th><th>min</th><th>max</th>"
          "<th>LSL</th><th>USL</th><th>Cpk</th><th>note</th></tr></thead><tbody>")
        for k, d in meas.items():
            note = d.get("cpk_note") or ""
            if d.get("limit_source"):
                note += f" ({d['limit_source']})"
            if d.get("limit_note"):
                note += f"; {d['limit_note']}"
            low = _is_num(d.get("cpk")) and d["cpk"] < 1.33
            a(f"<tr><th>{e(k)}</th><td>{d['n']}</td><td>{_fmt(d['mean'])}</td>"
              f"<td>{_fmt(d['sigma'])}</td><td>{_fmt(d['min'])}</td><td>{_fmt(d['max'])}</td>"
              f"<td>{_fmt(d.get('lsl'))}</td><td>{_fmt(d.get('usl'))}</td>"
              f"<td{' class=miss' if low else ''}>{_fmt(d.get('cpk'), 3)}</td>"
              f"<td class='note'>{e(note)}</td></tr>")
        a("</tbody></table></div></section>")
    mm = s.get("expect_mismatches") or []
    a(f"<section><h2>Expect mismatches ({len(mm)})</h2>")
    if mm:
        a("<div class='scroll'><table><thead><tr><th>file</th><th>key</th><th>expect</th>"
          "<th>actual</th><th>reason</th></tr></thead><tbody>")
        for m in mm:
            a(f"<tr><td>{e(m['file'])}</td><td>{e(m['key'])}</td>"
              f"<td>{e(json.dumps(m['expect']))}</td><td>{e(_fmt(m['actual']))}</td>"
              f"<td>{e(m['reason'])}</td></tr>")
        a("</tbody></table></div>")
    a("</section>")
    if diff:
        a(f"<section><h2>A/B compare</h2><p class='meta'>old {e(str(diff.get('old')))} &rarr; "
          f"new {e(str(diff.get('new')))} &middot; {diff['common']} common items &middot; "
          f"accuracy {_pct(diff['accuracy']['old'])} &rarr; {_pct(diff['accuracy']['new'])}</p>")
        a(f"<h3>Verdict flips ({len(diff['verdict_flips'])})</h3>")
        if diff["verdict_flips"]:
            a("<div class='scroll'><table><thead><tr><th>file</th><th>label</th><th>old</th>"
              "<th>new</th></tr></thead><tbody>")
            for f in diff["verdict_flips"]:
                a(f"<tr><td>{e(f['file'])}</td><td>{e(str(f['label'] or '-'))}</td>"
                  f"<td>{e(str(f['old']))}</td><td>{e(str(f['new']))}</td></tr>")
            a("</tbody></table></div>")
        if diff["measurements"]:
            a("<h3>Measurement shift</h3><div class='scroll'><table><thead><tr><th>key</th>"
              "<th>old mean</th><th>new mean</th><th>&Delta;</th><th>old Cpk</th>"
              "<th>new Cpk</th></tr></thead><tbody>")
            for k, d in diff["measurements"].items():
                a(f"<tr><th>{e(k)}</th><td>{_fmt(d['old_mean'])}</td><td>{_fmt(d['new_mean'])}</td>"
                  f"<td>{_fmt(d['mean_delta'])}</td><td>{_fmt(d['old_cpk'], 3)}</td>"
                  f"<td>{_fmt(d['new_cpk'], 3)}</td></tr>")
            a("</tbody></table></div>")
        a(f"<h3>Per-item value changes ({len(diff['value_deltas'])})</h3>")
        if diff["value_deltas"]:
            a("<div class='scroll'><table><thead><tr><th>file</th><th>key</th><th>old</th>"
              "<th>new</th><th>&Delta;</th></tr></thead><tbody>")
            for d in diff["value_deltas"][:500]:
                a(f"<tr><td>{e(d['file'])}</td><td>{e(d['key'])}</td><td>{e(_fmt(d['old']))}</td>"
                  f"<td>{e(_fmt(d['new']))}</td><td>{e(_fmt(d['delta']))}</td></tr>")
            a("</tbody></table></div>")
            if len(diff["value_deltas"]) > 500:
                a(f"<p class='meta'>first 500 of {len(diff['value_deltas'])} shown; see the JSON.</p>")
        a("</section>")
    items = result.get("items") or []
    a(f"<section><h2>Items ({len(items)})</h2><div class='scroll'><table><thead><tr><th>file</th>"
      "<th>label</th><th>verdict</th><th>ms</th><th>values</th><th>error / msg</th></tr></thead><tbody>")
    for it in items:
        v = it.get("verdict") or "ERROR"
        lab = it.get("label")
        wrong = lab in ("OK", "NG") and v in ("OK", "NG") and lab != v
        vals = ", ".join(f"{k}={_fmt(x)}" for k, x in (it.get("values") or {}).items())
        a(f"<tr{' class=wrong' if wrong else ''}><td>{e(it['file'])}</td><td>{e(str(lab or '-'))}</td>"
          f"<td class='v-{v.lower()}'>{e(v)}</td><td>{_fmt(it.get('ms'), 3)}</td>"
          f"<td class='note'>{e(vals)}</td><td class='note'>{e(str(it.get('error') or it.get('msg') or ''))}</td></tr>")
    a("</tbody></table></div></section></main></body></html>")
    return "".join(parts)


_CSS = """
:root{--bg:#fbfbfa;--fg:#1d1d1b;--mut:#6b6b66;--line:#e2e1dc;--card:#fff;
--ok:#1f7a4a;--ng:#b3261e;--na:#8a6d00;--err:#6b4fa3;--hit:#e5f3ea;--miss:#fbe4e2}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#161615;--fg:#ececea;
--mut:#a3a29c;--line:#34332f;--card:#1f1f1d;--ok:#5cc28a;--ng:#ef7b72;--na:#d9b84a;
--err:#b39ae0;--hit:#1d3326;--miss:#3d2120}}
:root[data-theme=dark]{--bg:#161615;--fg:#ececea;--mut:#a3a29c;--line:#34332f;--card:#1f1f1d;
--ok:#5cc28a;--ng:#ef7b72;--na:#d9b84a;--err:#b39ae0;--hit:#1d3326;--miss:#3d2120}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);
font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 16px 48px;min-width:0}
h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 8px}h3{font-size:14px;margin:16px 0 6px}
.meta{color:var(--mut);margin:0 0 8px;overflow-wrap:anywhere}.tiles{display:flex;flex-wrap:wrap;gap:8px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px 12px;min-width:110px}
.tile b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.tile span{color:var(--mut);font-size:12px}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;background:var(--card);font-variant-numeric:tabular-nums}
th,td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}
thead th{background:var(--bg);font-weight:600}td.note{color:var(--mut);font-size:12px;min-width:200px;overflow-wrap:anywhere}
td.hit{background:var(--hit)}td.miss,tr.wrong td{background:var(--miss)}
.v-ok{color:var(--ok)}.v-ng{color:var(--ng)}.v-na{color:var(--na)}.v-error{color:var(--err)}
.tile.v-ok b{color:var(--ok)}.tile.v-ng b{color:var(--ng)}.tile.v-na b{color:var(--na)}.tile.v-error b{color:var(--err)}
"""


# =============================================================================
# Live runner (backend I/O)
# =============================================================================

class BatchAbort(RuntimeError):
    pass


class _BackendBusy(RuntimeError):
    """A timed-out run is still running past the settle limit."""


def _import_live():
    sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
    import xinsp2                 # noqa: F401
    from xinsp2 import xex1       # noqa: F401
    return xinsp2, xex1


def claim_control(c, force: bool, interactive: bool, log=print) -> None:
    """Hold the control seat (cmd:run needs it). Asks before forcing."""
    xinsp2, _ = _import_live()
    if c.role == "control":
        return
    try:
        c.claim_control()
        return
    except xinsp2.ProtocolError as e:
        holder = str(e)
    if not force:
        if not interactive:
            raise BatchAbort(f"control seat is held by another client ({holder}); "
                             "re-run with --force to take it")
        try:   # (Windows reports the NUL device as a tty, so EOF is possible)
            ans = input(f"The control seat is held by another client ({holder}). "
                        "Take it (that client becomes read-only)? [y/N] ").strip().lower()
        except EOFError:
            ans = ""
        if ans not in ("y", "yes"):
            raise BatchAbort("control seat not taken; aborted")
    c.claim_control(force=True)
    log("took the control seat (force)")


class Runner:
    """Drives one testset through a connected xinsp2.Client."""

    def __init__(self, client, *, timeout: float = 10.0, grace: float = 0.3,
                 expose: str | None = None, channels: list[str] | None = None,
                 max_consecutive_failures: int = 3, settle: float = 30.0, log=print):
        self.c = client
        self.timeout = timeout
        self.settle = settle
        self.grace = grace
        self.expose = expose
        self.channels: list[str] = list(channels or [])
        self.auto_channels = not channels
        self.max_fail = max_consecutive_failures
        self.log = log
        self._events: dict[int, dict] = {}     # run_id -> {result, finished, error}
        self._late: dict[int, dict] = {}       # timed-out run_id -> its item record
        self.warnings: list[str] = []
        self._xinsp2, self.xex1 = _import_live()

    # ---- expose discovery / subscription ----------------------------------
    def setup_expose(self) -> None:
        if self.expose is None:
            for r in self._list_instances():
                if isinstance(r, dict) and r.get("plugin") == "expose":
                    self.expose = r.get("name")
                    break
        if not self.expose:
            self.warnings.append("no expose instance: values are not collected "
                                 "(verdicts only)")
            return
        if self.auto_channels:
            self._discover_channels()
        else:
            self._subscribe(self.channels)

    def _list_instances(self) -> list:
        """cmd:list_instances answers on the `instances` message channel. Wait
        for it explicitly (bounded) instead of taking the next event blindly."""
        try:
            self.c.call("list_instances")
        except Exception as e:
            self.warnings.append(f"list_instances failed: {e}")
            return []
        deadline = time.monotonic() + min(self.timeout, 10.0)
        while time.monotonic() < deadline:
            try:
                ev = self.c._inbox_events.get(timeout=0.1)
            except Exception:
                continue
            if isinstance(ev, dict) and ev.get("name") == "instances":
                d = ev.get("data") or {}
                return (d.get("instances") or []) if isinstance(d, dict) else []
        self.warnings.append("list_instances: no instances message")
        return []

    def _discover_channels(self) -> None:
        try:
            r = self.c.exchange_instance(self.expose, {"command": "list_channels"}) or {}
        except Exception as e:
            self.warnings.append(f"expose list_channels failed: {e}")
            return
        chans = r.get("channels") or {}
        names = sorted(chans) if isinstance(chans, dict) else sorted(
            x if isinstance(x, str) else x.get("channel") for x in chans)
        new = [n for n in names if n and n not in self.channels
               and not n.startswith("xi.show:") and not n.startswith("ui/")]
        if new:
            self._subscribe(new)

    def _subscribe(self, chans: list[str]) -> None:
        if not chans:
            return
        self.c.exchange_instance(self.expose, {"command": "subscribe",
                                               "channels": list(chans), "owner": OWNER})
        for ch in chans:
            if ch not in self.channels:
                self.channels.append(ch)

    def teardown(self) -> None:
        if self.expose:
            try:
                self.c.exchange_instance(self.expose, {"command": "unsubscribe",
                                                       "owner": OWNER})
            except Exception:
                pass

    # ---- event pump --------------------------------------------------------
    def _pump(self, until: float) -> bool:
        """Move one event (if any) into self._events; False on timeout."""
        q = self.c._inbox_events
        wait = max(0.0, until - time.monotonic())
        try:
            ev = q.get(timeout=min(wait, 0.1)) if wait > 0 else q.get_nowait()
        except Exception:
            return False
        name = ev.get("name") if isinstance(ev, dict) else None
        data = ev.get("data") if isinstance(ev, dict) else None
        if not isinstance(data, dict):
            return True
        rid = data.get("run_id")
        if name in ("run_result", "run_finished", "run_error") and isinstance(rid, int):
            slot = self._events.setdefault(rid, {})
            slot[{"run_result": "result", "run_finished": "finished",
                  "run_error": "error"}[name]] = data
        return True

    def _wait(self, rid: int, pred, deadline: float) -> bool:
        while True:
            if pred(self._events.get(rid, {})):
                return True
            if time.monotonic() >= deadline:
                return False
            self._pump(deadline)

    # ---- frames ------------------------------------------------------------
    def _collect_frames(self, rid: int, got: dict) -> None:
        """Add decoded frames to `got` {channel: (seq_match, values)}."""
        for raw in self.c.drain_binary():
            if not self.xex1.is_xex1(raw):
                continue
            try:
                fr = self.xex1.decode_xex1(raw)
            except Exception:
                continue
            ch = fr.get("channel")
            if ch not in self.channels:
                continue
            match = fr.get("seq") == rid
            prev = got.get(ch)
            if prev is None or match or not prev[0]:
                got[ch] = (match, fr.get("values") or {})

    def _pull(self, ch: str, rid: int):
        try:
            r = self.c.exchange_instance(self.expose, {"command": "get", "channel": ch})
        except Exception:
            return None
        if not r or not r.get("found") or not r.get("frame_b64"):
            return None
        import base64
        try:
            fr = self.xex1.decode_xex1(base64.b64decode(r["frame_b64"]))
        except Exception:
            return None
        return (fr.get("values") or {}) if fr.get("seq") == rid else None

    # ---- one item ----------------------------------------------------------
    def _settle_late(self) -> None:
        """cmd:run is serial, so a timed-out run that is still executing delays
        the next one. Wait (bounded by `settle`) for every timed-out run to end
        before the next item, so the next item's own timeout measures only its
        own run. The timed-out item stays an error; it is annotated with how the
        run eventually ended. Raises _BackendBusy if a run outlives `settle`."""
        if not self._late:
            return
        deadline = time.monotonic() + self.settle
        done = lambda s: "result" in s or "error" in s      # noqa: E731
        for rid in sorted(self._late):
            if not self._wait(rid, done, deadline):
                raise _BackendBusy(f"run {rid} still running {self.settle:g}s after "
                                   "its timeout")
            ev = self._events.pop(rid, {})
            rec = self._late.pop(rid)
            if "result" in ev:
                cls = self._xinsp2.RunOutcome.from_event(ev["result"]).cls
                rec["error"] += f"; the run ended later as {verdict_of(cls)}"
            else:
                rec["error"] += f"; the run ended later with run_error: {ev['error'].get('what')}"
        time.sleep(self.grace)        # its expose frames, then discard them
        self.c.drain_binary()

    def run_item(self, item: dict) -> dict:
        xinsp2, _ = _import_live()
        rec = {"file": item["file"], "label": item.get("label"), "tags": item.get("tags") or [],
               "expect": item.get("expect") or {}, "verdict": "ERROR", "code": None,
               "msg": "", "run_id": None, "ms": None, "values": {}, "limits": {},
               "report_state": None, "channels": [], "error": item.get("error")}
        if rec["error"]:
            return rec
        self._settle_late()
        meta = {"$origin": "inject", "$file": item["file"]}
        if item.get("label"):
            meta["$label"] = item["label"]
        self.c.drain_binary()
        t0 = time.monotonic()
        deadline = t0 + self.timeout
        try:
            rsp = self.c.call("run", {"frame_path": item["path"], "meta": meta},
                              timeout=self.timeout)
        except xinsp2.ConnectionLostError:
            raise
        except xinsp2.CmdTimeoutError:
            rec["error"] = f"timeout: no cmd:run reply within {self.timeout:g}s"
            return rec
        except xinsp2.ProtocolError as e:
            rec["error"] = f"run refused: {e.error or e}"
            return rec
        rid = rsp.get("run_id") if isinstance(rsp, dict) else None
        if not isinstance(rid, int):
            rec["error"] = f"run reply without run_id: {rsp!r}"
            return rec
        rec["run_id"] = rid
        if not self._wait(rid, lambda s: "result" in s, deadline):
            ev = self._events.get(rid, {})
            if "error" in ev:
                rec["error"] = f"run_error: {ev['error'].get('what')}"
                self._events.pop(rid, None)
            else:
                rec["error"] = f"timeout: no run_result within {self.timeout:g}s"
                self._late[rid] = rec
            return rec
        # run_result precedes run_finished/run_error; give those a short window.
        self._wait(rid, lambda s: "finished" in s or "error" in s,
                   min(deadline, time.monotonic() + max(self.grace, 0.5)))
        ev = self._events.pop(rid, {})
        res = ev["result"]
        out = xinsp2.RunOutcome.from_event(res)
        rec["code"], rec["msg"] = out.code, out.msg
        rec["verdict"] = verdict_of(out.cls)
        rec["class"], rec["reason_code"], rec["prov"] = res.get("class"), res.get("reason_code"), res.get("prov")
        if out.cls not in ("ok", "ng", "na"):
            rec["error"] = f"run outcome {out.cls}" + (f": {out.msg}" if out.msg else "")
        if "error" in ev and not rec["error"]:
            rec["error"] = f"run_error: {ev['error'].get('what')}"
        fin = ev.get("finished") or {}
        if _is_num(fin.get("inspect_compute_us")):
            rec["ms"] = fin["inspect_compute_us"] / 1000.0
        elif _is_num(fin.get("ms")):
            rec["ms"] = float(fin["ms"])
        else:
            rec["ms"] = (time.monotonic() - t0) * 1000.0
        # expose frames: subscribed channels push as the run ends.
        got: dict = {}
        if self.expose:
            fdl = min(deadline + self.grace, time.monotonic() + self.grace)
            while True:
                self._collect_frames(rid, got)
                if self.channels and all(got.get(ch, (False,))[0] for ch in self.channels):
                    break
                if time.monotonic() >= fdl:
                    break
                time.sleep(0.02)
            for ch in self.channels:
                if ch not in got:
                    v = self._pull(ch, rid)
                    if v is not None:
                        got[ch] = (True, v)
        frames = {ch: v for ch, (m, v) in got.items()}
        merged = merge_channels(frames)
        rec.update(values=merged["values"], limits=merged["limits"],
                   report_state=merged["report_state"], channels=sorted(frames))
        return rec

    def run_all(self, items: list[dict], progress=None) -> list[dict]:
        xinsp2, _ = _import_live()
        self.setup_expose()
        out: list[dict] = []
        fails = 0
        discovered = not self.auto_channels or not self.expose
        for i, it in enumerate(items):
            try:
                rec = self.run_item(it)
            except xinsp2.ConnectionLostError as e:
                self.warnings.append(f"connection lost at item {i}: {e}")
                for rest in items[i:]:
                    out.append(_error_record(rest, "connection lost"))
                break
            except _BackendBusy as e:
                self.warnings.append(f"aborted at item {i}: {e}")
                for rest in items[i:]:
                    out.append(_error_record(rest, "not run (backend still busy)"))
                break
            out.append(rec)
            if not discovered and rec.get("run_id") is not None:
                discovered = True
                before = set(self.channels)
                self._discover_channels()        # channels written by this first run
                if set(self.channels) != before and not rec["channels"]:
                    rec2 = self._repull_first(rec)
                    out[-1] = rec2
            is_fail = bool(rec.get("error")) and not it.get("error")
            fails = fails + 1 if is_fail and rec["error"].startswith(("timeout", "run refused")) else 0
            if progress:
                progress(i + 1, len(items), rec)
            if self.max_fail and fails >= self.max_fail:
                self.warnings.append(f"aborted after {fails} consecutive failed runs "
                                     f"(last: {rec['error']})")
                for rest in items[i + 1:]:
                    out.append(_error_record(rest, "not run (batch aborted)"))
                break
        try:
            self._settle_late()
        except (_BackendBusy, xinsp2.ConnectionLostError) as e:
            self.warnings.append(f"at the end: {e}")
        self.teardown()
        return out

    def _repull_first(self, rec: dict) -> dict:
        """First item ran before its channels were known: pull them by seq."""
        frames = {}
        for ch in self.channels:
            v = self._pull(ch, rec["run_id"])
            if v is not None:
                frames[ch] = v
        if frames:
            m = merge_channels(frames)
            rec = dict(rec, values=m["values"], limits=m["limits"],
                       report_state=m["report_state"], channels=sorted(frames))
        return rec


def _error_record(item: dict, err: str) -> dict:
    return {"file": item["file"], "label": item.get("label"), "tags": item.get("tags") or [],
            "expect": item.get("expect") or {}, "verdict": "ERROR", "code": None, "msg": "",
            "run_id": None, "ms": None, "values": {}, "limits": {}, "report_state": None,
            "channels": [], "error": item.get("error") or err}


# =============================================================================
# Backend spawn (optional)
# =============================================================================

def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def spawn_backend(exe: Path, log_path: Path, machine: Path) -> tuple[subprocess.Popen, str]:
    """`machine`: its own machine directory. The overrides of this machine may switch an
    output on when the project opens, and a batch must never reach equipment."""
    port = _free_port()
    log = open(log_path, "w", encoding="utf-8")
    proc = subprocess.Popen([str(exe), f"--port={port}", f"--machine-dir={machine}"], stdout=log,
                            stderr=subprocess.STDOUT, cwd=str(REPO))
    return proc, f"ws://127.0.0.1:{port}/"


def connect(url: str, token: str | None, auth_mode: str, attempts: int, timeout: float):
    xinsp2, _ = _import_live()
    last = None
    for _ in range(max(1, attempts)):
        try:
            c = xinsp2.Client(url=url, timeout=timeout, token=token, auth_mode=auth_mode)
            c.connect()
            return c
        except xinsp2.AuthError:
            raise
        except Exception as e:
            last = e
            time.sleep(0.5)
    raise BatchAbort(f"cannot connect to {url}: {last}")


def open_project(c, project: Path, log=print) -> None:
    log(f"opening project {project}")
    c.open_project(str(project), timeout=300)
    script = "inspect.cpp"
    try:
        pj = json.loads((project / "project.json").read_text(encoding="utf-8"))
        script = pj.get("script") or script
    except (OSError, ValueError):
        pass
    log(f"compiling {script}")
    c.compile_and_load(str(project / script), timeout=300)


# =============================================================================
# CLI
# =============================================================================

def parse_limit(s: str) -> tuple[str, tuple]:
    """'key=min:max' (either side may be empty) -> (key, (min|None, max|None))."""
    if "=" not in s or ":" not in s.split("=", 1)[1]:
        raise argparse.ArgumentTypeError(f"--limit wants key=min:max, got {s!r}")
    k, rng = s.split("=", 1)
    lo, hi = rng.split(":", 1)
    try:
        lo_v = float(lo) if lo.strip() else None
        hi_v = float(hi) if hi.strip() else None
    except ValueError:
        raise argparse.ArgumentTypeError(f"--limit numbers unreadable: {s!r}")
    if lo_v is None and hi_v is None:
        raise argparse.ArgumentTypeError(f"--limit needs at least one bound: {s!r}")
    return k.strip(), (lo_v, hi_v)


def build_result(testset: dict, items: list[dict], *, started: str, project: str | None,
                 url: str | None, cli_limits: dict, warnings: list[str]) -> dict:
    return {
        "schema": SCHEMA, "started": started,
        "finished": _dt.datetime.now().isoformat(timespec="seconds"),
        "project": project, "backend": url,
        "testset": {"name": testset.get("name"), "root": testset.get("root"),
                    "description": testset.get("description")},
        "limits_cli": {k: {"min": v[0], "max": v[1]} for k, v in cli_limits.items()},
        "warnings": warnings, "items": items,
        "summary": summarize(items, cli_limits),
    }


def print_summary(res: dict, diff: dict | None, log=print) -> None:
    s = res["summary"]
    cf = s["confusion"]
    log(f"\n{s['n']} items, {s['errors']} errors, verdicts {s['verdicts']}")
    log("confusion (label \\ verdict): " + "  ".join(cf["columns"]))
    for r in cf["rows"]:
        log(f"  {r:>12}: " + "  ".join(f"{cf['matrix'][r][c]:>3}" for c in cf["columns"]))
    if cf["labeled"]:
        log(f"accuracy {_pct(cf['accuracy'])}  false reject {cf['false_reject']}  "
            f"escape {cf['escape']}")
    for k, d in s["measurements"].items():
        log(f"  {k}: n={d['n']} mean={_fmt(d['mean'])} sigma={_fmt(d['sigma'])} "
            f"min={_fmt(d['min'])} max={_fmt(d['max'])} cpk={_fmt(d['cpk'], 3)} ({d['cpk_note']})")
    if s["expect_mismatches"]:
        log(f"{len(s['expect_mismatches'])} expect mismatches")
    for w in res.get("warnings") or []:
        log(f"warning: {w}")
    if diff:
        log(f"compare: {len(diff['verdict_flips'])} verdict flips, "
            f"{len(diff['value_deltas'])} value changes, accuracy "
            f"{_pct(diff['accuracy']['old'])} -> {_pct(diff['accuracy']['new'])}")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0],
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("testset", nargs="?", help="testset folder, or a name under <project>/assets/testsets")
    ap.add_argument("--load", help="skip running; re-summarize an existing batch JSON")
    ap.add_argument("--project", help="project folder to open + compile before the batch")
    ap.add_argument("--url", default="ws://127.0.0.1:7823/", help="backend WS url")
    ap.add_argument("--spawn", action="store_true",
                    help="start backend/build/Release/xinsp-backend.exe on a free port (needs --project)")
    ap.add_argument("--backend-exe", default=str(REPO / "backend" / "build" / "Release" / "xinsp-backend.exe"))
    ap.add_argument("--token", help="backend auth secret / HMAC key")
    ap.add_argument("--auth-mode", default="bearer", choices=("bearer", "hmac"))
    ap.add_argument("--force", action="store_true", help="take the control seat without asking")
    ap.add_argument("--out", default=".", help="output folder (default: cwd)")
    ap.add_argument("--html", action="store_true", help="also write a static HTML report")
    ap.add_argument("--compare", help="older batch JSON for an A/B diff")
    ap.add_argument("--timeout", type=float, default=10.0, help="per-item timeout, seconds")
    ap.add_argument("--settle", type=float, default=30.0,
                    help="after a timeout, how long to wait for that run to end before the next item")
    ap.add_argument("--grace", type=float, default=0.3, help="wait for expose frames after a run, seconds")
    ap.add_argument("--expose", help="expose instance name (default: auto-detect)")
    ap.add_argument("--channels", help="comma list of expose channels (default: all non-UI channels)")
    ap.add_argument("--limit", action="append", type=parse_limit, default=[],
                    help="spec limits for Cpk, key=min:max (repeatable)")
    ap.add_argument("--max-failures", type=int, default=3,
                    help="abort after N consecutive timeouts / refused runs (0 = never)")
    ap.add_argument("--fail-on-mismatch", action="store_true",
                    help="exit 3 when an item errors, a labeled item is misjudged or an expect fails")
    a = ap.parse_args(argv)
    cli_limits = dict(a.limit)
    out_dir = Path(a.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    if a.load:
        res = json.loads(Path(a.load).read_text(encoding="utf-8"))
        res["summary"] = summarize(res.get("items") or [], cli_limits or {
            k: (v.get("min"), v.get("max")) for k, v in (res.get("limits_cli") or {}).items()})
        base = out_dir / (Path(a.load).stem + "-resummary")   # never overwrite the input
    else:
        if not a.testset:
            ap.error("a testset (or --load) is required")
        if a.spawn and not a.project:
            ap.error("--spawn needs --project")
        try:
            ts = load_testset(resolve_testset(a.testset, a.project))
        except TestsetError as e:
            print(f"error: {e}", file=sys.stderr)
            return 2
        if not ts["items"]:
            print("error: the testset has no items", file=sys.stderr)
            return 2
        started = _dt.datetime.now()
        stamp = started.strftime("%Y%m%d-%H%M%S")
        base = out_dir / f"batch-{stamp}"
        proc = machine = None
        url = a.url
        c = None
        try:
            if a.spawn:
                exe = Path(a.backend_exe)
                if not exe.exists():
                    print(f"error: no backend at {exe}", file=sys.stderr)
                    return 2
                machine = Path(tempfile.mkdtemp(prefix="xi-batch-machine-"))
                proc, url = spawn_backend(exe, out_dir / f"batch-{stamp}-backend.log", machine)
                print(f"spawned backend pid {proc.pid} at {url}")
            c = connect(url, a.token, a.auth_mode, attempts=60 if a.spawn else 1, timeout=30)
            claim_control(c, a.force, sys.stdin.isatty())
            if a.project:
                open_project(c, Path(a.project).resolve())
            r = Runner(c, timeout=a.timeout, grace=a.grace, expose=a.expose,
                       channels=[x.strip() for x in a.channels.split(",")] if a.channels else None,
                       max_consecutive_failures=a.max_failures, settle=a.settle)

            def prog(i, n, rec):
                tail = rec["error"] or rec["msg"]
                print(f"[{i}/{n}] {rec['file']}: {rec['verdict']}"
                      + (f" ({tail})" if tail else ""))
            items = r.run_all(ts["items"], progress=prog)
            res = build_result(ts, items, started=started.isoformat(timespec="seconds"),
                               project=str(Path(a.project).resolve()) if a.project else None,
                               url=url, cli_limits=cli_limits, warnings=r.warnings)
        except BatchAbort as e:
            print(f"error: {e}", file=sys.stderr)
            return 2
        finally:
            if c is not None:
                c.close()
            if proc is not None:
                proc.terminate()
                try:
                    proc.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait(timeout=10)
            if machine is not None:
                shutil.rmtree(machine, ignore_errors=True)

    diff = None
    if a.compare:
        old = json.loads(Path(a.compare).read_text(encoding="utf-8"))
        diff = compare(old, res)
        res["compare"] = diff
    json_path = base.with_suffix(".json")
    if not a.load or a.compare or cli_limits:
        json_path.write_text(json.dumps(res, indent=1, default=str), encoding="utf-8")
        print(f"wrote {json_path}")
    if a.html:
        hp = base.with_suffix(".html")
        hp.write_text(render_html(res, diff), encoding="utf-8")
        print(f"wrote {hp}")
    print_summary(res, diff)
    if a.fail_on_mismatch:
        s = res["summary"]
        cf = s["confusion"]
        if s["errors"] or cf["false_reject"] or cf["escape"] or s["expect_mismatches"]:
            return 3
    return 0


if __name__ == "__main__":
    sys.exit(main())
