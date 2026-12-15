#!/usr/bin/env python3
"""Unit tests for tools/xi_repro.py pure logic (no backend).

Run: python tools/test_xi_repro.py   (also run by the gate's ctest stage)
The live leg is qa/qa_save_bundle/driver.py (run_qa).
"""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import xi_repro as xr  # noqa: E402


def rec(code=1, **kw):
    r = {"type": "frame", "boot_id": "b", "seq": 1, "ts_ms": 1000,
         "result": {"code": code, "ms": 5, "workflow": "w", "prov": {"workflow": "w", "wf_seq": 1, "wf_gen": 1}}}
    r.update(kw)
    return r


class Folder(unittest.TestCase):
    def setUp(self):
        self._t = tempfile.TemporaryDirectory()
        self.root = Path(self._t.name)
        self.addCleanup(self._t.cleanup)
        for d in ("frames", "configs", "defs", "scripts"):
            (self.root / d).mkdir()
        (self.root / "bundle.json").write_text('{"schema":"xi.bundle/1"}')

    def put(self, kind, ext, data: bytes) -> str:
        h = xr.sha256(data)
        (self.root / kind / (h + ext)).write_bytes(data)
        return h

    def lines(self, *rs, tail=b""):
        (self.root / "records.jsonl").write_bytes(b"".join(json.dumps(r).encode() + b"\n" for r in rs) + tail)

    def config(self, text="xi::ok(1);", **kw):
        src = self.root / "tmp"
        (src / "sub").mkdir(parents=True)
        (src / "inspect.cpp").write_text(text)
        (src / "sub" / "a.hpp").write_text("x")
        h = xr.tree_hash(src)
        src.rename(self.root / "scripts" / h)
        c = {"schema": "xi.bundle-config/1", "script": {"source_hash": h, "main": "inspect.cpp"}, "plugins": [],
             "targets": [{"name": "d", "plugin": "p", "def": self.put("defs", ".json", b'{"t":1}')}], **kw}
        return self.put("configs", ".json", json.dumps(c).encode())


class Reading(Folder):
    def test_not_a_bundle(self):
        with self.assertRaises(xr.BundleError):
            xr.Bundle(self.root / "frames")
        (self.root / "bundle.json").write_text('{"schema":"xi.bundle/2"}')
        self.lines()
        with self.assertRaises(xr.BundleError):
            xr.Bundle(self.root)

    def test_torn_records(self):
        self.lines(rec(), {"type": "config", "target": "d"}, {"type": "frame"}, tail=b'{"type":"frame","bo')
        b = xr.Bundle(self.root)
        self.assertEqual((len(b.frames), len(b.changes), b.torn), (1, 1, [3, 4]))

    def test_blob_hash(self):
        self.lines()
        h = self.put("frames", ".xex1", b"data")
        self.assertEqual(xr.Bundle(self.root).blob("frames", h, ".xex1"), b"data")
        (self.root / "frames" / (h + ".xex1")).write_bytes(b"dat")
        with self.assertRaises(xr.BundleError):
            xr.Bundle(self.root).blob("frames", h, ".xex1")
        loose = xr.Bundle(self.root, check_hashes=False)
        self.assertEqual(loose.blob("frames", h, ".xex1"), b"dat")
        self.assertTrue(loose.notes)
        with self.assertRaises(xr.BundleError):
            loose.blob("frames", "../../x", ".xex1")

    def test_config_and_kv(self):
        self.lines()
        c = xr.Bundle(self.root).config(self.config())
        self.assertEqual((c["targets"][0]["def"], c["uses_kv"]), ({"t": 1}, False))

    def test_kv_found(self):
        self.lines()
        self.assertTrue(xr.Bundle(self.root).config(self.config("auto n = xi::kv().get_i64(\"n\", 0);"))["uses_kv"])

    def test_changed_script(self):
        self.lines()
        h = self.config()
        (next((self.root / "scripts").iterdir()) / "sub" / "a.hpp").write_text("y")
        with self.assertRaises(xr.BundleError):
            xr.Bundle(self.root).config(h)


class Judging(unittest.TestCase):
    def judge(self, got, uses_kv=False, changes=()):
        i = {"code": 5, "got": got, "_rec": rec(5), "status": xr.CANNOT, "reason": ""}
        xr.judge(i, {"uses_kv": uses_kv}, list(changes))
        return i["status"]

    def test_status(self):
        self.assertEqual(self.judge(5), xr.REPRODUCED)
        self.assertEqual(self.judge(5, uses_kv=True), xr.REPRODUCED)
        self.assertEqual(self.judge(-5), xr.DIFFERS)
        self.assertEqual(self.judge(-5, uses_kv=True), xr.CANNOT)
        self.assertEqual(self.judge(-5, changes=[{"boot_id": "b", "ts_ms": 996}]), xr.CANNOT)
        self.assertEqual(self.judge(-5, changes=[{"boot_id": "b", "ts_ms": 900}]), xr.DIFFERS)
        self.assertEqual(self.judge(-5, changes=[{"boot_id": "other", "ts_ms": 996}]), xr.DIFFERS)

    def test_gaps(self):
        def at(n):
            r = rec()
            r["result"]["prov"]["wf_seq"] = n
            return r
        self.assertEqual(xr.gaps([at(4), at(2), at(7)]), 3)

    def test_exit_code(self):
        def code(r, d, c, torn=()):
            return xr.exit_code({"summary": {xr.REPRODUCED: r, xr.DIFFERS: d, xr.CANNOT: c, "torn_records": list(torn)}})
        self.assertEqual([code(3, 0, 0), code(3, 1, 1), code(3, 0, 1), code(3, 0, 0, [2]), code(0, 0, 0)], [0, 1, 3, 3, 3])


if __name__ == "__main__":
    unittest.main()
