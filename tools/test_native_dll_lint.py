"""Unit tests for native_dll_lint.py with fake DLLs carrying fake version data."""
import contextlib
import io
import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).parent))
import native_dll_lint as lint  # noqa: E402


def fake_dll(version, body=b""):
    a, b, c, d = version
    return b"MZ" + body + lint.FIXED_INFO + struct.pack("<II", a << 16 | b, c << 16 | d) + b"tail"


class NativeDllLintTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def plugin(self, name, dlls=None, deps=None, **doc):
        folder = self.root / name
        folder.mkdir()
        doc = dict(name=name, dll=f"{name}.dll", **doc)
        if deps:
            doc["native_deps"] = [dict(name=n, version=v) for n, v in deps]
        (folder / "plugin.json").write_text(json.dumps(doc), encoding="utf8")
        for file, data in (dlls or {}).items():
            path = folder / file
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(data)

    def run_lint(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            status = lint.main([str(self.root)])
        return status, out.getvalue()

    def test_pe_version(self):
        self.assertEqual("1.17.1.65535", lint.pe_version(fake_dll((1, 17, 1, 65535))))
        self.assertEqual("", lint.pe_version(b"MZ no resource"))
        self.assertEqual("", lint.pe_version(lint.FIXED_INFO))

    def test_version_conflict(self):
        self.plugin("a", {"OnnxRuntime.dll": fake_dll((1, 17, 1, 0))})
        self.plugin("b", {"build/onnxruntime.dll": fake_dll((1, 16, 3, 0))})
        status, out = self.run_lint()
        self.assertEqual(1, status)
        for part in ("CONFLICT onnxruntime.dll", "a: 1.17.1.0", "b: 1.16.3.0", "1 conflict(s)"):
            self.assertIn(part, out)

    def test_hash_conflict(self):
        self.plugin("a", {"cam.dll": fake_dll((5, 1, 0, 0))})
        self.plugin("b", {"cam.dll": fake_dll((5, 1, 0, 0), b"other build")})
        self.assertEqual(1, self.run_lint()[0])

    def test_same_file_is_fine(self):
        for name in "ab":
            self.plugin(name, {"cam.dll": fake_dll((5, 1, 0, 0))}, [("cam", "5.1")])
        status, out = self.run_lint()
        self.assertEqual(0, status)
        self.assertNotIn("note:", out)

    def test_declared(self):
        self.plugin("a", deps=[("opencv_world490", "4.9")])
        self.plugin("b", deps=[("opencv_world490.dll", "4.9.0")])
        self.assertEqual(0, self.run_lint()[0])
        self.plugin("c", {"opencv_world490.dll": fake_dll((4, 90, 0, 0))})
        status, out = self.run_lint()
        self.assertEqual(1, status)
        self.assertIn("native_deps", out)
        self.assertIn("note: c bundles opencv_world490.dll 4.90.0.0", out)

    def test_bundled_contradicts_own_declaration(self):
        self.plugin("a", {"cam.dll": fake_dll((5, 1, 0, 0))}, [("cam", "6")])
        self.assertEqual(1, self.run_lint()[0])

    def test_plugin_binaries_are_not_dependencies(self):
        for name in ("one", "two"):
            self.plugin(name, {"xi-probe.dll": name.encode(), "build/xi-probe_v3.dll": b"old" + name.encode()})
            manifest = self.root / name / "plugin.json"
            manifest.write_text(json.dumps(dict(name="probe", dll="xi-probe.dll")), encoding="utf8")
        self.assertEqual((0, "2 plugin(s), 0 conflict(s)\n"), self.run_lint())

    def test_nested_and_broken(self):
        self.assertEqual(2, self.run_lint()[0])
        (self.root / "pkg/broken").mkdir(parents=True)
        (self.root / "pkg/broken/plugin.json").write_text("{", encoding="utf8")
        status, out = self.run_lint()
        self.assertEqual(1, status)
        self.assertIn("cannot read plugin", out)


if __name__ == "__main__":
    unittest.main()
