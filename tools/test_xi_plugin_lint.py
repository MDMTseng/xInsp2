"""Small standalone plugin fixtures for xi_plugin_lint.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class PluginLintTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.plugin = self.root / "probe"
        self.plugin.mkdir()
        self.doc = dict(name="probe", description="fixture", dll="probe.dll",
                        factory="xi_plugin_create", has_ui=False, contributes={},
                        manifest=dict(inputs=[dict(key="frame", type="image")], outputs=[]),
                        contracts=dict(produces=[], consumes=["xi.frame/1"]))

    def check(self, status=0, *args):
        (self.plugin / "plugin.json").write_text(json.dumps(self.doc, indent=2), encoding="utf8")
        run = subprocess.run([sys.executable, str(Path(__file__).with_name("xi_plugin_lint.py")),
                              str(self.root), *args], capture_output=True, text=True)
        self.assertEqual(status, run.returncode, run.stdout + run.stderr)
        return run.stdout

    def test_clean(self):
        self.assertIn("0 warning(s)", self.check(0, "--strict"))

    def test_schema(self):
        del self.doc["has_ui"]
        self.doc.update(json_fallback=False, contributes=[], contracts={"produces": 1})
        self.doc["manifest"] = dict(inputs=[dict(name="img", kind="image")], outputs={})
        output = self.check()
        for key in ("has_ui", "json_fallback", "contributes", "contracts", "inputs", "outputs"):
            self.assertIn(key, output)

    def test_required_fields(self):
        self.doc = {}
        output = self.check(1, "--strict")
        for key in ("name", "description", "dll", "factory", "manifest", "has_ui"):
            self.assertIn(key, output)

    def test_bad_major(self):
        self.doc["contracts"]["produces"] = ["xi.overlay/0"]
        self.assertIn("contracts.produces", self.check(1, "--strict"))

    def test_handlers(self):
        (self.plugin / "src.cpp").write_text(
            '// in.image(x)\nxi::Record r;\nXI_PACK_TAG_IMAGE;\nin.image("x");\n'
            'if (cmd == "get_preview") {\n if (ok) { cv::imencode(ext, m, buf); }\n}\n'
            'void save() { cv::imencode(ext, m, buf); }\n', encoding="utf8")
        ui = self.plugin / "ui"
        ui.mkdir()
        (ui / "panel.js").write_text("setInterval(refresh, 500);", encoding="utf8")
        output = self.check()
        self.assertIn("5 warning(s)", output)
        self.assertIn("src.cpp:6: warning", output)
        self.assertIn("panel.js:1: warning", output)
        self.assertEqual(output, self.check(1, "--strict"))


if __name__ == "__main__":
    unittest.main()
