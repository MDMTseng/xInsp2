#!/usr/bin/env python3
"""Unit tests for tools/xi_repro.py pure logic (no backend).

Run: python tools/test_xi_repro.py   (also run by the gate's ctest stage)
The live leg is qa/qa_save_bundle/driver.py (run_qa).
"""
from __future__ import annotations

import argparse
import json
import os
import random
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import xi_repro as xr  # noqa: E402


BEGIN, END = {"type": "begin"}, {"type": "end", "complete": True}


def rec(code=1, seq=1, wf_seq=1, gen=1, **kw):
    r = {"type": "frame", "boot_id": "b", "seq": seq, "ts_ms": 1000,
         "result": {"code": code, "ms": 5, "workflow": "w",
                    "prov": {"workflow": "w", "wf_seq": wf_seq, "wf_gen": gen, "script_generation": 1}}}
    r.update(kw)
    return r


def change(target, seq, began, **wf_gens):
    return {"type": "config", "boot_id": "b", "seq": seq, "began_seq": began, "target": target, "wf_gens": wf_gens}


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

    def bundle(self, *rs, tail=b"", **kw):
        (self.root / "records.jsonl").write_bytes(b"".join(json.dumps(r).encode() + b"\n" for r in rs) + tail)
        return xr.Bundle(self.root, **kw)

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
        with self.assertRaises(xr.BundleError):
            self.bundle()

    def test_torn_records(self):
        b = self.bundle(BEGIN, rec(frame="f", config="c"), change("d", 2, 2), {"type": "frame"}, tail=b'{"type":"frame","bo')
        self.assertEqual((b.frames, b.torn), (1, [4, 5]))
        self.assertTrue(b.problems())

    def test_blob_hash(self):
        b = self.bundle()
        h = self.put("frames", ".xex1", b"data")
        self.assertEqual(b.blob("frames", h, ".xex1"), b"data")
        (self.root / "frames" / (h + ".xex1")).write_bytes(b"dat")
        with self.assertRaises(xr.BundleError):
            b.blob("frames", h, ".xex1")
        loose, bad = self.bundle(check_hashes=False), []
        self.assertEqual(loose.blob("frames", h, ".xex1", bad), b"dat")
        self.assertTrue(loose.notes and bad)
        with self.assertRaises(xr.BundleError):
            loose.blob("frames", "../../x", ".xex1")

    def test_frame_files(self):
        b = self.bundle()
        h = self.put("frames", ".xex1z", b"z")
        (self.root / "frames" / (h + ".xex1j")).write_bytes(b"j")
        self.assertEqual([p.suffix for p in b.frame_files(h)], [".xex1z", ".xex1j"])
        for bad in ("0" * 64, "../../x", None):
            with self.assertRaises(xr.Cannot):
                b.frame_files(bad)

    def test_in_use_is_not_missing(self):
        b, h = self.bundle(), self.put("frames", ".xex1", b"z")
        real, calls = Path.read_bytes, []

        def busy(p, times):
            def read(self):
                if self.name.startswith(h):
                    calls.append(1)
                    if len(calls) <= times:
                        raise PermissionError(13, "in use")
                return real(self)
            return mock.patch.object(Path, "read_bytes", read)
        with busy(h, 2):
            self.assertEqual(b.blob("frames", h, ".xex1"), b"z")
        calls.clear()
        with busy(h, 10 ** 6), self.assertRaisesRegex(xr.BundleError, "cannot be read"):
            b.blob("frames", h, ".xex1")
        with self.assertRaisesRegex(xr.BundleError, "missing"):
            b.blob("frames", "0" * 64, ".xex1")
        with mock.patch.object(Path, "stat", side_effect=PermissionError(13, "in use")):
            self.assertTrue(xr.is_present(Path("x")))

    def test_config_and_kv(self):
        c = self.bundle().config(self.config())
        self.assertEqual((c["targets"][0]["def"], c["uses_kv"], c["bad"]), ({"t": 1}, False, []))

    def test_kv_found(self):
        for text in ('auto n = xi::kv().get_i64("n", 0);',
                     "using namespace xi;\nauto n = kv().get_i64(\"n\", 0);",
                     "namespace p = xi; auto& s = p :: kv ();", "auto& s = xi::k\\\nv();",
                     "#define CAT(a, b) a##b\nauto& s = xi::CAT(k, v)();",
                     '#include "../shared.hpp"', '#include "C:/lib/state.hpp"', "#include STATE_HEADER"):
            self.assertTrue(self.bundle().config(self.config(text))["uses_kv"], text)
        for text in ('#include <xi/xi.hpp>\n#include "sub/a.hpp"\n#include <vector>\nint k, v;',):
            self.assertFalse(self.bundle().config(self.config(text))["uses_kv"], text)

    def test_assets(self):
        (self.root / "assets").mkdir()
        sha = self.put("assets", "", b"model")
        ref = {"$asset": "m/a.onnx", "sha256": sha}
        d = self.put("defs", ".json", json.dumps({"x": [{"deep": ref}]}).encode())
        targets = [{"name": "d", "plugin": "p", "def": d}]
        row = {"name": "m/a.onnx", "sha256": sha, "size": 5}
        h = self.config(targets=targets, assets=[row])
        self.assertEqual(list(self.bundle().config(h)["asset_files"]), [sha])
        self.assertEqual(xr.asset_refs([1, {"a": ref, "b": "$asset"}]), [("m/a.onnx", sha)])
        unlisted = self.put("configs", ".json", (self.root / "configs" / (h + ".json")).read_bytes().replace(b'"assets"', b'"other"'))
        with self.assertRaisesRegex(xr.BundleError, "does not list"):
            self.bundle().config(unlisted)
        (self.root / "assets" / sha).write_bytes(b"other")
        for check in (True, False):
            with self.assertRaisesRegex(xr.BundleError, "does not match its hash"):
                self.bundle(check_hashes=check).config(h)
        (self.root / "assets" / sha).unlink()
        with self.assertRaisesRegex(xr.BundleError, "missing from the bundle"):
            self.bundle().config(h)

    def test_changed_script(self):
        h = self.config()
        (next((self.root / "scripts").iterdir()) / "sub" / "a.hpp").write_text("y")
        with self.assertRaises(xr.BundleError):
            self.bundle().config(h)

    def test_order_and_limit(self):
        rs = [BEGIN, *(rec(code=n, seq=n, wf_seq=n, frame="f", config="ab"[n % 2]) for n in range(1, 9)), END]
        b = self.bundle(*rs)
        self.assertEqual({k: [r["result"]["code"] for r in b.records(v)] for k, v in b.groups.items()},
                         {("b", "w"): [1, 3, 5, 7], ("a", "w"): [2, 4, 6, 8]})
        self.assertEqual((self.bundle(*rs, limit=3).frames, self.bundle(*rs, workflow="x").frames), (3, 0))

    def test_config_that_came_later(self):
        late = {"skip": "config_pending", "frame": "f"}
        got = {"type": "resolved", "boot_id": "b", "workflow": "w", "wf_gen": 2, "config": "c"}
        b = self.bundle(BEGIN, rec(1, 1, 1, 2, **late), rec(2, 2, 2, 3, **late), rec(3, 3, 3, 4, **late), END,
                        BEGIN, got, rec(4, 4, 4, 2, frame="f", config="c"), {**got, "wf_gen": 3, "config": None, "lost": "pruned"}, END)
        self.assertEqual({k: [(r["result"]["code"], r["config"]) for r in b.records(v)] for k, v in b.groups.items()},
                         {("c", "w"): [(1, "c"), (4, "c")]})
        self.assertEqual([(r["skip"], r.get("note")) for r in b.records(b.skipped)], [("no_config", "pruned"), ("config_pending", None)])

    def test_a_large_bundle_is_read_in_linear_time(self):
        line = json.dumps(rec(frame="f", config="c")).encode() + b"\n"
        def seconds(n):
            (self.root / "records.jsonl").write_bytes(b'{"type":"begin"}\n' + b"".join(
                line.replace(b'"wf_seq": 1', b'"wf_seq": %d' % i) for i in range(n)))
            t = time.perf_counter()
            b = xr.Bundle(self.root)
            count = sum(1 for _ in b.records(b.groups["c", "w"]))
            self.assertEqual((b.frames, count, b.unaccounted), (n, n, 0))
            return time.perf_counter() - t
        seconds(1000)
        self.assertLess(seconds(40000), 25 * max(seconds(4000), 0.02))


class Completeness(Folder):
    def problems(self, *rs, **kw):
        return len(self.bundle(*rs, **kw).problems())

    def test_whole(self):
        self.assertEqual(self.problems(BEGIN, rec(wf_seq=4), rec(wf_seq=6), rec(wf_seq=5), END), 0)
        omitted = {"type": "omitted", "reason": "filtered", "boot_id": "b", "workflow": "w", "from": 2, "to": 8}
        b = self.bundle(BEGIN, rec(wf_seq=1), rec(wf_seq=9), omitted, END)
        self.assertEqual((b.problems(), b.omitted), ([], {"filtered": 7}))
        # Recording was off in between: no gap.
        self.assertEqual(self.problems(BEGIN, rec(wf_seq=1), END, BEGIN, rec(wf_seq=50), END), 0)

    def test_holes(self):
        self.assertEqual(self.problems(BEGIN, rec(wf_seq=1), rec(wf_seq=3), END), 1)
        self.assertEqual(self.bundle(BEGIN, rec(wf_seq=1), rec(wf_seq=9), END).unaccounted, 7)
        self.assertEqual(self.problems(BEGIN, rec()), 1)                     # no end
        self.assertEqual(self.problems(BEGIN, rec(), BEGIN, rec(wf_seq=2), END), 1)
        self.assertEqual(self.problems(rec(), {"type": "end"}), 1)           # it says it is not complete
        low = {"type": "omitted", "reason": "low_disk", "boot_id": "b", "workflow": "w", "from": 2, "to": 8}
        b = self.bundle(BEGIN, rec(wf_seq=1), low, rec(wf_seq=9), {"type": "end", "complete": False})
        self.assertEqual((b.problems(), b.omitted), (["7 events lost: low_disk"], {}))
        lost = {"type": "lost", "reason": "overload", "boot_id": "b", "from_seq": 5, "events": 3}
        self.assertEqual(self.bundle(BEGIN, rec(), lost, END).problems(), ["3 events lost: overload"])

    def test_events_lost(self):
        lost = {"type": "lost", "reason": "events_lost", "boot_id": "b", "from_seq": 5, "events": 4100}
        self.assertEqual(self.problems(BEGIN, rec(), lost, rec(seq=5, wf_seq=2), END), 0)    # it caught up
        self.assertEqual(self.problems(BEGIN, rec(), lost, END), 1)
        self.assertEqual(self.problems(BEGIN, rec(), {**lost, "closing": True}, {"type": "end", "complete": False}), 1)

    def test_pruned(self):
        pruned = {"type": "pruned", "records": 7, "upto": [{"boot_id": "b", "workflow": "w", "wf_seq": 8}]}
        omitted = {"type": "omitted", "reason": "filtered", "boot_id": "b", "workflow": "w", "from": 5, "to": 5}
        self.assertEqual(self.problems(pruned, BEGIN, rec(wf_seq=9), omitted, END), 0)
        self.assertEqual(self.problems(pruned, BEGIN, rec(wf_seq=12), omitted, END), 1)

    def test_cover(self):
        for seed in range(50):
            r = random.Random(seed)
            c, have = xr.Cover(), set()
            for _ in range(r.randrange(1, 40)):
                a = r.randrange(1, 100)
                b = a + r.randrange(5)
                c.add(a, b)
                have.update(range(a, b + 1))
            upto = r.randrange(120)
            want = sum(n not in have and n > upto for n in range(min(have), max(have)))
            self.assertEqual(c.missing(upto), want)


class Overlap(Folder):
    """A run of generation 1; the change that ends it began at seq 10 and is recorded at 20."""

    def why(self, seq, gen, *rs):
        return self.bundle(BEGIN, rec(seq=seq, gen=gen), *rs, END).boots["b"].overlap("w", gen, seq)

    def test_transition(self):
        c = change("$param:x", 20, 10, w=2)
        self.assertEqual(self.why(9, 1, c), "")                      # finished before it began
        self.assertIn("$param:x was changed", self.why(10, 1, c))
        self.assertIn("$param:x was changed", self.why(30, 1, c))    # a long run, published after the record
        self.assertEqual(self.why(15, 2, c), "")                     # started with the new value
        self.assertEqual(self.why(30, 2, c), "")

    def test_a_change_that_moved_no_generation(self):
        c = change("side", 20, 10)
        self.assertEqual(self.why(15, 1, c), "")    # the workflow does not use it
        uses = {"type": "uses", "boot_id": "b", "script_generation": 1, "workflow": "w", "used": ["side"]}
        self.assertEqual([bool(self.why(s, 1, c, uses)) for s in (9, 10, 19, 20, 21)], [False, True, True, False, False])

    def test_the_change_is_not_in_the_bundle(self):
        later = rec(seq=40, wf_seq=2, gen=3)
        self.assertIn("does not have the change", self.why(5, 1, later))
        self.assertEqual(self.why(5, 1, change("x", 20, 10, w=2), later), "")
        cut = {"type": "lost", "reason": "write_failed", "boot_id": "b", "from_seq": 4, "events": 1}
        self.assertIn("may have changed", self.why(5, 1, cut))
        self.assertEqual(self.why(3, 1, cut), "")


class Planning(Folder):
    OK = {"external": False}

    def plan(self, targets, used, manifests, create=(), skip=(), source="cam", complete=True, plugins=(), allow=()):
        h = self.put("defs", ".json", b'{"output_dir":"C:/line","bundle_dir":"C:/b","enabled":true}')
        cfg = self.config(targets=[{"name": n, "plugin": p, "def": h} for n, p in targets], plugins=list(plugins))
        uses = {"type": "uses", "boot_id": "b", "script_generation": 1, "workflow": "w", "used": list(used)}
        if not complete:
            uses["complete"] = False
        r = rec(frame="f", config=cfg)
        r["result"]["source"] = source
        b = self.bundle(BEGIN, r, *([uses] if used is not None and manifests is not None else []), END)
        a = argparse.Namespace(create=list(create), skip=list(skip), allow_undeclared=list(allow))
        self.b = b
        return xr.Plan(b, b.config(cfg), (cfg, "w"), manifests or {}, a, Path("T"))

    def test_only_what_was_used(self):
        p = self.plan([("cam", "c"), ("det", "d"), ("idle", "d"), ("@auto:codec", "codec")], ["det"], {"d": self.OK, "codec": self.OK})
        self.assertEqual(list(p.create), ["xi_auto_codec", "det"])     # the provider first
        self.assertEqual((p.sources, p.relaxed), (["cam"], []))

    def test_sinks_and_gateways(self):
        t = [("det", "d"), ("plc", "gw"), ("view", "expose")]
        m = {"d": self.OK, "gw": {"external": True}, "expose": {"sink": True}}
        p = self.plan(t, ["det", "view"], m)            # plc was not used: no reason to refuse
        self.assertEqual((list(p.create), p.absent), (["det"], {"view": True}))

    def test_gateway_used(self):
        for m, rec_ in (({"gw": {"external": True}}, {}), ({"gw": {}}, {"name": "gw", "external": True})):
            self.setUp()
            with self.assertRaisesRegex(xr.Cannot, "plc .*external"):
                self.plan([("plc", "gw")], ["plc"], m, plugins=[rec_] if rec_ else [])

    def test_external_provider(self):
        with self.assertRaisesRegex(xr.Cannot, "external"):
            self.plan([("@auto:gw", "gw")], [], {"gw": {"external": True}})

    def test_undeclared(self):
        t = [("det", "d"), ("a", "plain"), ("@auto:codec", "codec"), ("idle", "other")]
        m = {"d": self.OK, "plain": {}, "codec": {}, "other": {}}
        with self.assertRaisesRegex(xr.Cannot, r"@auto:codec \(codec\), a \(plain\).*--allow-undeclared"):
            self.plan(t, ["det", "a"], m)            # all of them at once; `idle` was not used
        self.assertEqual(self.b.undeclared, {"plain", "codec"})
        self.setUp()
        with self.assertRaisesRegex(xr.Cannot, "codec"):
            self.plan(t, ["det", "a"], m, allow=["plain"])
        for kw in ({"allow": ["plain", "codec"]}, {"allow": ["codec"], "create": ["a"]}):
            self.setUp()
            p = self.plan(t, ["det", "a"], m, **kw)
            self.assertEqual((sorted(p.create), len(p.relaxed)), (["a", "det", "xi_auto_codec"], 2))   # never `reproduced`
        self.setUp()
        with self.assertRaisesRegex(xr.Cannot, "outside the backend"):     # it is no way around external: true
            self.plan([("plc", "gw")], ["plc"], {"gw": {"external": True}}, allow=["gw"])

    def test_declared_since_the_recording_or_only_then(self):
        for m, rec_ in (({"d": self.OK}, {"name": "d"}), ({"d": {}}, {"name": "d", "external": False})):
            self.setUp()
            self.assertEqual(list(self.plan([("det", "d")], ["det"], m, plugins=[rec_]).create), ["det"])

    def test_an_undeclared_sink_is_still_a_sink(self):
        self.assertEqual(self.plan([("view", "v")], ["view"], {"v": {"sink": True}}).absent, {"view": True})

    def test_create_on_request_is_not_a_reproduction(self):
        p = self.plan([("plc", "gw")], ["plc"], {"gw": {"external": True}}, create=["plc"])
        self.assertTrue(list(p.create) == ["plc"] and p.relaxed)

    def test_skip_is_not_a_reproduction(self):
        p = self.plan([("det", "d")], ["det"], {"d": self.OK}, skip=["det"])
        self.assertTrue(not p.create and p.relaxed)

    def test_unknown_reach(self):
        with self.assertRaisesRegex(xr.Cannot, "unknown reach"):
            self.plan([("det", "d")], ["det"], None)
        self.setUp()
        with self.assertRaisesRegex(xr.Cannot, "incomplete"):
            self.plan([("det", "d")], ["det"], {"d": self.OK}, complete=False)

    def test_script_calls_its_source(self):
        with self.assertRaisesRegex(xr.Cannot, "image source cam"):
            self.plan([("cam", "c")], ["cam"], {"c": self.OK})

    def test_the_saver_writes_into_the_temporary_folder(self):
        p = self.plan([("rec", xr.SAVER_PLUGIN)], ["rec"], {xr.SAVER_PLUGIN: {"external": True}})
        self.assertEqual(p.relaxed, [])
        self.assertEqual((p.create["rec"]["config"]["output_dir"], p.create["rec"]["config"]["bundle_dir"]),
                         ("T/record_save/rec", ""))

    def test_environment(self):
        old = dict(os.environ)
        self.addCleanup(lambda: (os.environ.clear(), os.environ.update(old)))
        os.environ.update(XINSP2_AUTOLOAD_LIB="1", XINSP2_LIB_CONFIG="x", XINSP2_MACHINE_DIR="y", XINSP_STATION_ID="s", KEEP_ME="1")
        env = xr.clean_env()
        self.assertFalse([k for k in env if k.startswith("XINSP")])
        self.assertEqual(env["KEEP_ME"], "1")


class Declarations(unittest.TestCase):
    def test_every_shipped_plugin_says_whether_it_is_external(self):
        repo = Path(__file__).resolve().parent.parent
        files = [p for d in ("toolbox", "sdk") for p in (repo / d).rglob("plugin.json*")
                 if not {"build", "node_modules"} & set(p.relative_to(repo).parts)]
        self.assertGreater(len(files), 25)
        missing = []
        for p in files:
            if not isinstance(json.loads(p.read_text(encoding="utf-8")).get("external"), bool):
                missing.append(p.relative_to(repo).as_posix())
        self.assertEqual(missing, [])


class Judging(unittest.TestCase):
    def test_status(self):
        def judge(got, invalid=(), relaxed=()):
            i = {"code": 5, "got": got, "status": xr.CANNOT, "reason": ""}
            xr.judge(i, list(invalid), list(relaxed))
            return i["status"]
        self.assertEqual(judge(5), xr.REPRODUCED)
        self.assertEqual(judge(-5), xr.DIFFERS)
        self.assertEqual(judge(5, invalid=["kv"]), xr.SAME_CODE)
        self.assertEqual(judge(-5, invalid=["kv"]), xr.CANNOT)
        self.assertEqual(judge(5, relaxed=["another DLL"]), xr.SAME_CODE)
        self.assertEqual(judge(-5, relaxed=["another DLL"]), xr.DIFFERS)

    def test_details(self):
        was = {"code": -2, "msg": "scratch at 10", "class": "ng", "run_id": 1}
        self.assertEqual(xr.details(was, {**was, "run_id": 9}), {})
        other = xr.details(was, {**was, "msg": "dent at 90", "reason_code": "x"})
        self.assertEqual(other, {"msg": ["scratch at 10", "dent at 90"], "reason_code": [None, "x"]})
        lines = []
        with tempfile.TemporaryDirectory() as d:
            rep = xr.Report(Path(d) / "f.jsonl", lines.append)
            for status, det in ((xr.REPRODUCED, {}), (xr.REPRODUCED, other), (xr.SAME_CODE, other)):
                rep.add({"status": status, "details": det, "reason": "r", "code": -2, "workflow": "w", "wf_seq": 1})
            rep.close()
            written = [json.loads(x).get("details") for x in (Path(d) / "f.jsonl").read_text().splitlines()]
        self.assertEqual((rep.status[xr.REPRODUCED], rep.details, written), (2, 1, [{}, other, other]))
        self.assertTrue(len(lines) == 1 and "dent at 90" in lines[0], lines)
        s = {"frames": 2, xr.REPRODUCED: 2, xr.DIFFERS: 0, xr.DETAILS_DIFFER: 1, "bundle_problems": []}
        self.assertEqual((xr.exit_code(s), xr.exit_code(s, ignore_details=True)), (1, 0))

    def test_same_def(self):
        self.assertEqual(xr.same_def({"a": 1, "b": [1, 2]}, {"b": [1.0, 2], "a": 1}), [])
        self.assertEqual(xr.same_def({"a": 1, "b": {"c": True}}, {"a": 2, "b": {"c": 1}, "d": 0}), ["a", "b.c", "d"])

    def test_exit_code(self):
        def code(r, u, d, c, problems=()):
            return xr.exit_code({"frames": r + u + d + c, xr.REPRODUCED: r, xr.SAME_CODE: u, xr.DIFFERS: d, xr.CANNOT: c,
                                 xr.DETAILS_DIFFER: 0, "bundle_problems": list(problems)})
        self.assertEqual([code(3, 0, 0, 0), code(3, 1, 1, 1), code(3, 0, 0, 1), code(3, 1, 0, 0), code(3, 0, 0, 0, ["lost"]),
                          code(0, 0, 0, 0)], [0, 1, 3, 3, 3, 3])


if __name__ == "__main__":
    unittest.main()
