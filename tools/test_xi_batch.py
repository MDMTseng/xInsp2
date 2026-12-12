#!/usr/bin/env python3
"""Unit tests for tools/xi_batch.py pure logic (no backend).

Run: python tools/test_xi_batch.py   (also run by the gate's ctest stage)
The live leg is qa/qa_batch_tool/driver.py (run_qa).
"""
from __future__ import annotations

import io
import json
import math
import statistics
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import xi_batch as xb  # noqa: E402


def item(file, label=None, verdict="OK", values=None, limits=None, expect=None, error=None):
    return {"file": file, "label": label, "verdict": verdict, "values": values or {},
            "limits": limits or {}, "expect": expect or {}, "error": error, "ms": 1.0}


class Describe(unittest.TestCase):
    def test_sample_sigma(self):
        xs = [2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]
        d = xb.describe(xs)
        self.assertEqual(d["n"], 8)
        self.assertAlmostEqual(d["mean"], 5.0)
        self.assertAlmostEqual(d["sigma"], statistics.stdev(xs))   # n-1, not n
        self.assertEqual((d["min"], d["max"]), (2.0, 9.0))

    def test_small_and_nonfinite(self):
        self.assertIsNone(xb.describe([]).get("mean"))
        d = xb.describe([3.0])
        self.assertEqual((d["n"], d["mean"], d["sigma"]), (1, 3.0, None))
        d = xb.describe([1.0, float("nan"), 3.0, float("inf")])
        self.assertEqual((d["n"], d["n_nonfinite"], d["mean"]), (2, 2, 2.0))


class Cpk(unittest.TestCase):
    def test_two_sided(self):
        v, note = xb.cpk(10.0, 0.5, 8.0, 11.0)
        self.assertAlmostEqual(v, min(11 - 10, 10 - 8) / 1.5)
        self.assertEqual(note, "two-sided")

    def test_one_sided(self):
        v, note = xb.cpk(10.0, 1.0, None, 13.0)
        self.assertAlmostEqual(v, 1.0)
        self.assertEqual(note, "one-sided (max)")
        v, note = xb.cpk(10.0, 1.0, 4.0, None)
        self.assertAlmostEqual(v, 2.0)
        self.assertEqual(note, "one-sided (min)")

    def test_outside_limits_is_negative(self):
        v, _ = xb.cpk(12.0, 1.0, 8.0, 11.0)
        self.assertAlmostEqual(v, -1 / 3)

    def test_undefined(self):
        self.assertEqual(xb.cpk(1.0, 0.0, 0.0, 2.0), (None, "sigma = 0"))
        self.assertEqual(xb.cpk(1.0, None, 0.0, 2.0), (None, "n < 2"))
        self.assertEqual(xb.cpk(None, None, 0.0, 2.0), (None, "n < 2"))
        self.assertEqual(xb.cpk(1.0, 1.0, None, None), (None, "no limits"))
        self.assertEqual(xb.cpk(1.0, 1.0, 3.0, 2.0)[0], None)


class Limits(unittest.TestCase):
    def test_priority_cli_report_testset(self):
        its = [item("a", values={"d": 1.0}, limits={"d": {"min": 0.0, "max": 2.0}},
                    expect={"d": {"min": -5, "max": 5}}),
               item("b", values={"d": 1.5}, limits={"d": {"min": 0.0, "max": 2.0}})]
        self.assertEqual(xb.resolve_limits(its, "d", {"d": (0.5, None)})["source"], "cli")
        r = xb.resolve_limits(its, "d", {})
        self.assertEqual((r["min"], r["max"], r["source"], r["note"]), (0.0, 2.0, "report", None))
        for it in its:
            it["limits"] = {}
        r = xb.resolve_limits(its, "d", {})
        self.assertEqual((r["min"], r["max"], r["source"]), (-5.0, 5.0, "testset"))
        self.assertIsNone(xb.resolve_limits([item("c")], "d", {})["source"])

    def test_inconsistent_report_limits_use_most_common(self):
        its = [item(str(i), values={"d": 1.0}, limits={"d": {"min": 0.0, "max": m}})
               for i, m in enumerate([2.0, 2.0, 3.0])]
        r = xb.resolve_limits(its, "d", {})
        self.assertEqual(r["max"], 2.0)
        self.assertIn("vary", r["note"])

    def test_measurement_stats_end_to_end(self):
        its = [item(str(i), values={"d": v, "s": "txt", "b": True},
                    limits={"d": {"min": 0.0, "max": 10.0}}) for i, v in enumerate([4, 5, 6])]
        m = xb.measurement_stats(its)
        self.assertEqual(sorted(m), ["d"])           # strings and bools are not measurements
        d = m["d"]
        self.assertAlmostEqual(d["cpk"], (10 - 5) / (3 * 1.0))
        self.assertEqual(d["limit_source"], "report")
        # constant value -> sigma 0 -> Cpk undefined, not a division error
        m = xb.measurement_stats([item("x", values={"k": 3}), item("y", values={"k": 3})],
                                 {"k": (0.0, 5.0)})
        self.assertEqual((m["k"]["sigma"], m["k"]["cpk"], m["k"]["cpk_note"]), (0.0, None, "sigma = 0"))


class Confusion(unittest.TestCase):
    def test_matrix_and_rates(self):
        its = [item("1", "OK", "OK"), item("2", "OK", "NG"), item("3", "OK", "ERROR", error="timeout"),
               item("4", "NG", "NG"), item("5", "NG", "OK"), item("6", "NG", "NA"),
               item("7", None, "OK"), item("8", "scratch", "NG"), item("9", "OK", "weird")]
        c = xb.confusion(its)
        self.assertEqual(c["rows"], ["OK", "NG", "scratch", xb.UNLABELED])
        self.assertEqual(c["matrix"]["OK"], {"OK": 1, "NG": 1, "NA": 0, "ERROR": 2})
        self.assertEqual(c["matrix"]["NG"], {"OK": 1, "NG": 1, "NA": 1, "ERROR": 0})
        self.assertEqual(c["matrix"][xb.UNLABELED]["OK"], 1)
        self.assertEqual((c["labeled"], c["correct"]), (7, 2))
        self.assertAlmostEqual(c["accuracy"], 2 / 7)
        self.assertEqual((c["false_reject"], c["escape"], c["undecided"]), (1, 1, 3))
        self.assertAlmostEqual(c["false_reject_rate"], 1 / 4)
        self.assertAlmostEqual(c["escape_rate"], 1 / 3)

    def test_no_labels(self):
        c = xb.confusion([item("a")])
        self.assertIsNone(c["accuracy"])
        self.assertIsNone(c["escape_rate"])

    def test_verdict_of(self):
        self.assertEqual([xb.verdict_of(x) for x in ("ok", "ng", "na", "crashed", "no_verdict", None)],
                         ["OK", "NG", "NA", "ERROR", "ERROR", "ERROR"])


class Expect(unittest.TestCase):
    def test_kinds(self):
        it = item("f", values={"n": 3, "x": 0.1 + 0.2, "s": "A", "r": 5.0, "nan": float("nan")},
                  expect={"n": 3, "x": 0.3, "s": "A", "r": {"min": 1, "max": 4},
                          "missing": 1, "nan": {"min": 0}, "lo": {"min": 0}})
        it["values"]["lo"] = -1
        got = {m["key"]: m["reason"] for m in xb.check_expect(it)}
        self.assertEqual(got, {"r": "above max", "missing": "missing",
                               "nan": "not a finite number", "lo": "below min"})
        it = item("g", values={"n": 2, "s": "B"}, expect={"n": 3, "s": "A"})
        self.assertEqual({m["key"] for m in xb.check_expect(it)}, {"n", "s"})

    def test_errored_items_skip_expect(self):
        s = xb.summarize([item("a", error="timeout", expect={"k": 1})])
        self.assertEqual(s["expect_mismatches"], [])
        self.assertEqual(s["errors"], 1)


class Extract(unittest.TestCase):
    def test_report_and_scalars(self):
        v = {"$channel": "c", "$seq": 4, "$origin": "inject",
             "report": {"status": {"state": "ng"},
                        "data": {"dia": {"value": 8.03, "unit": "mm", "min": 7.95, "max": 8.05},
                                 "count": 3, "nested": {"x": 1}}},
             "score": 0.5, "name": "p", "img": {"w": 1}}
        e = xb.extract_frame(v)
        self.assertEqual(e["values"], {"dia": 8.03, "count": 3, "score": 0.5, "name": "p"})
        self.assertEqual(e["limits"], {"dia": {"min": 7.95, "max": 8.05}})
        self.assertEqual(e["report_state"], "ng")

    def test_merge_collisions_are_prefixed(self):
        m = xb.merge_channels({"b": {"k": 2, "only_b": 1}, "a": {"k": 1}})
        self.assertEqual(m["values"], {"k": 1, "b.k": 2, "only_b": 1})


class Compare(unittest.TestCase):
    def test_diff(self):
        old = {"started": "t0", "items": [item("a", "OK", "OK", {"v": 1.0, "s": "x"}),
                                          item("b", "NG", "NG", {"v": 2.0}),
                                          item("gone", "OK", "OK")]}
        new = {"started": "t1", "items": [item("a", "OK", "NG", {"v": 1.5, "s": "y"}),
                                          item("b", "NG", "NG", {"v": 2.0}),
                                          item("added", None, "OK")]}
        for r in (old, new):
            r["summary"] = xb.summarize(r["items"])
        d = xb.compare(old, new)
        self.assertEqual(d["verdict_flips"], [{"file": "a", "label": "OK", "old": "OK", "new": "NG"}])
        self.assertEqual([(x["file"], x["key"], x["delta"]) for x in d["value_deltas"]],
                         [("a", "s", None), ("a", "v", 0.5)])
        self.assertEqual((d["only_old"], d["only_new"], d["common"]), (["gone"], ["added"], 2))
        self.assertAlmostEqual(d["measurements"]["v"]["mean_delta"], 0.25)


class Testset(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def touch(self, rel):
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(b"x")

    def test_folder_without_manifest(self):
        for f in ("b/2.png", "a.BMP", "b/1.jpg", "notes.txt", "c/d/3.tif"):
            self.touch(f)
        ts = xb.load_testset(self.root)
        self.assertEqual([i["file"] for i in ts["items"]], ["a.BMP", "b/1.jpg", "b/2.png", "c/d/3.tif"])
        self.assertTrue(all(i["label"] is None for i in ts["items"]))

    def test_manifest(self):
        self.touch("x/1.png")
        self.touch("unlisted.png")
        (self.root / "testset.json").write_text(json.dumps({
            "schema": "xi.testset/1", "name": "n", "defaults": {"label": "ok"},
            "items": [{"file": "x/1.png", "tags": ["t"], "expect": {"k": 1}},
                      {"file": "x\\2.png", "label": None}]}), encoding="utf-8")
        ts = xb.load_testset(self.root)
        self.assertEqual([i["file"] for i in ts["items"]], ["x/1.png", "x/2.png"])
        a, b = ts["items"]
        self.assertEqual((a["label"], a["tags"], a["expect"], a["error"]), ("OK", ["t"], {"k": 1}, None))
        self.assertEqual((b["label"], b["error"]), (None, "missing file"))

    def test_manifest_errors(self):
        def bad(doc):
            (self.root / "testset.json").write_text(json.dumps(doc), encoding="utf-8")
            with self.assertRaises(xb.TestsetError):
                xb.load_testset(self.root)
        bad({"schema": "xi.testset/9", "items": []})
        bad({"items": [{"file": "../escape.png"}]})
        bad({"items": [{"file": "a.png"}, {"file": "a.png"}]})
        bad({"items": [{"label": "OK"}]})
        bad({"items": {}})
        with self.assertRaises(xb.TestsetError):
            xb.load_testset(self.root / "nope")

    def test_resolve_by_name(self):
        (self.root / "assets" / "testsets" / "s1").mkdir(parents=True)
        self.assertEqual(xb.resolve_testset("s1", str(self.root)).name, "s1")
        with self.assertRaises(xb.TestsetError):
            xb.resolve_testset("s2", str(self.root))


class Cli(unittest.TestCase):
    def test_parse_limit(self):
        self.assertEqual(xb.parse_limit("d=1:2"), ("d", (1.0, 2.0)))
        self.assertEqual(xb.parse_limit("d=:2.5"), ("d", (None, 2.5)))
        self.assertEqual(xb.parse_limit("d=-1:"), ("d", (-1.0, None)))
        for s in ("d", "d=1", "d=:", "d=a:b"):
            with self.assertRaises(Exception):
                xb.parse_limit(s)

    def test_html_is_self_contained_and_escaped(self):
        its = [item("<script>alert(1)</script>.png", "OK", "NG", {"v": 1.0})]
        res = xb.build_result({"name": "<b>"}, its, started="t", project=None, url=None,
                              cli_limits={}, warnings=[])
        old = json.loads(json.dumps(res))
        h = xb.render_html(res, xb.compare(old, res))
        self.assertNotIn("<script>", h)
        self.assertIn("&lt;script&gt;", h)
        for ext in ("src=", "href=", "@import", "url("):
            self.assertNotIn(ext, h)

    def test_load_mode_never_overwrites_input(self):
        with tempfile.TemporaryDirectory() as d:
            res = xb.build_result({"name": "n"}, [item("a", "OK", "OK", {"v": 1.0}),
                                                  item("b", "OK", "OK", {"v": 3.0})],
                                  started="t", project=None, url=None, cli_limits={}, warnings=[])
            src = Path(d) / "batch-1.json"
            text = json.dumps(res)
            src.write_text(text, encoding="utf-8")
            with redirect_stdout(io.StringIO()):
                rc = xb.main(["--load", str(src), "--limit", "v=0:4", "--html", "--out", d])
            self.assertEqual(rc, 0)
            self.assertEqual(src.read_text(encoding="utf-8"), text)
            re = json.loads((Path(d) / "batch-1-resummary.json").read_text(encoding="utf-8"))
            self.assertAlmostEqual(re["summary"]["measurements"]["v"]["cpk"],
                                   min(4 - 2, 2 - 0) / (3 * math.sqrt(2)))
            self.assertTrue((Path(d) / "batch-1-resummary.html").exists())


if __name__ == "__main__":
    unittest.main(verbosity=1)
