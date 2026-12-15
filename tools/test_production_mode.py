#!/usr/bin/env python3
"""Units of production mode that need no backend: every command is in the refusal table or in
the allowed set (service_mode.cpp), and what verify_bundle.py calls the same.
The whole thing, with a backend: qa/qa_production_mode."""
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "tools"))
import verify_bundle as vb  # noqa: E402

SRC = REPO / "backend" / "src"


class Commands(unittest.TestCase):
    def test_every_command_is_decided(self):
        main = (SRC / "service_main.cpp").read_text(encoding="utf-8")
        mode = (SRC / "service_mode.cpp").read_text(encoding="utf-8")
        table = set(re.findall(r'^\s*\{"(\w+)", cmd_\w+\}', main.split("g_cmd_table = {", 1)[1].split("\n};", 1)[0], re.M))
        refused = set(re.findall(r'^\s*\{"(\w+)",', mode.split("kRefused[] = {", 1)[1].split("\n};", 1)[0], re.M))
        allowed = set(re.findall(r'"(\w+)"', mode.split("kAllowed = {", 1)[1].split("\n};", 1)[0]))
        self.assertGreater(len(table), 50)
        self.assertEqual(table - refused - allowed, set(), "decide: allowed in production mode or not?")
        self.assertEqual((refused | allowed) - table, set())
        self.assertEqual(refused & allowed, set())


MAN = {"script": {"dll": "project/script.dll", "source_hash": "S"}, "files": {"project/script.dll": "D"},
       "instances": {"cam": "cam", "plc": "plc", "log": "log", "new": "new"}}
REC = {"code": 1, "msg": "ok", "class": "ok", "reason_code": None}
DEV = {"targets": {"cam": "a" * 64}, "source_hash": "S", "dll_hash": "X"}
BUN = {"targets": {"cam": "a" * 64}, "source_hash": None, "dll_hash": "D"}


class Compare(unittest.TestCase):
    def cmp(self, dev=None, bun=None, cdev=None, cbun=None):
        return vb.compare({}, {**REC, **(dev or {})}, {**REC, **(bun or {})}, {**DEV, **(cdev or {})}, {**BUN, **(cbun or {})}, MAN)

    def test_compare(self):
        self.assertEqual(self.cmp(), ("same", {}))
        for k, v in (("code", 0), ("msg", "x"), ("class", "ng"), ("reason_code", "r")):
            st, what = self.cmp(bun={k: v})
            self.assertEqual((st, list(what)), ("differs", [k]))
        # The same verdict with another def, script or DLL is a difference.
        self.assertEqual(self.cmp(cbun={"targets": {"cam": "b" * 64}})[1], {"def of cam": ["a" * 12, "b" * 12]})
        self.assertEqual(self.cmp(cbun={"targets": {}})[1], {"def of cam": ["a" * 12, "none"]})
        self.assertEqual(self.cmp(cdev={"source_hash": "T"})[0], "differs")
        self.assertEqual(self.cmp(cbun={"dll_hash": "E"})[0], "differs")
        # A frame that did not run is never the same, also when neither side ran it.
        self.assertEqual(self.cmp(dev={"error": "crash"}, bun={"error": "crash"})[0], "not_run")
        self.assertEqual(self.cmp(bun={"error": "timeout"}), ("not_run", {"bundle": "timeout"}))
        self.assertEqual(self.cmp(cbun={"error": "gone"})[0], "not_run")

    def test_plan(self):
        with tempfile.TemporaryDirectory() as d:
            b = Path(d)
            for n, m in {"cam": {"external": False}, "plc": {"external": True}, "log": {"sink": True}, "new": {}}.items():
                (b / "plugins" / n).mkdir(parents=True)
                (b / "plugins" / n / "plugin.json").write_text(json.dumps({"name": n, **m}))
            with self.assertRaisesRegex(vb.VerifyError, "new"):
                vb.plan(b, MAN, [], [])
            self.assertEqual(vb.plan(b, MAN, [], ["new"])[0], ["plc", "log"])
            self.assertEqual(vb.plan(b, MAN, ["plc"], ["new"])[0], ["log"])
            with self.assertRaisesRegex(vb.VerifyError, "no such instance"):
                vb.plan(b, MAN, ["nope"], ["new"])
            self.assertEqual(vb.plan(b, MAN, [], ["new"])[2], {"log"})

    def test_unreached(self):
        side = vb.Side.__new__(vb.Side)
        missing = [{"name": n, "push_only": p} for n, p in (("log", True), ("plc", True), ("typo", True), ("cam", False))]
        side.c = type("C", (), {"call": lambda self, *a: {"workflows": [{"missing": missing}]}})()
        # Pushed to, but only `log` is a sink: what the others would have done did not happen.
        self.assertEqual(side.unreached({"log"}), ["cam", "plc", "typo"])
        self.assertEqual(side.unreached({"cam"}), ["cam", "log", "plc", "typo"])


if __name__ == "__main__":
    unittest.main()
