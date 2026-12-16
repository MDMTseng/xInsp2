"""Small standalone plugin fixtures for xi_plugin_lint.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).parent))
from xi_plugin_lint import IGNORE, SCHEMA_PATH, validate  # noqa: E402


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

    def package(self, **changes):
        doc = dict(name="fixture", version="1.2.3-beta.1+build", abi=">=12 <14",
                   plugins=["probe"], contracts=dict(produces=[], consumes=["xi.frame/1"]))
        doc.update(changes)
        (self.root / "package.json").write_text(json.dumps(doc), encoding="utf8")

    def test_auto_enable_is_machine_only(self):
        self.check(0, "--strict")
        self.doc["manifest"]["switch"] = "output"
        self.assertIn("machine_only", self.check(1, "--strict"))
        self.doc["machine_only"] = ["auto_enable"]
        self.assertIn("switched_off", self.check(1, "--strict"))
        self.doc["manifest"]["sticky"] = ["switched_off"]
        self.check(0, "--strict")
        del self.doc["manifest"]["switch"], self.doc["machine_only"]
        (self.plugin / "probe.cpp").write_text('auto on = def["auto_enable"];', encoding="utf8")
        self.assertIn("machine_only", self.check(1, "--strict"))

    def test_auto_start_is_machine_only(self):
        self.doc["manifest"]["switch"] = "source"
        self.check(0, "--strict")                       # a source without it
        (self.plugin / "probe.cpp").write_text("source_.read_def(p, ...);  // auto_start", encoding="utf8")
        self.assertIn("machine_only", self.check(1, "--strict"))
        self.doc["machine_only"] = ["auto_start"]
        self.assertIn("switched_off", self.check(1, "--strict"))
        self.doc["manifest"]["sticky"] = ["switched_off"]
        self.check(0, "--strict")

    def test_package(self):
        self.package(extra=True)
        self.check(0, "--strict")
        del self.doc["factory"]
        self.assertIn("factory", self.check(1, "--strict"))

    def test_package_schema(self):
        self.package(version="01.2.3", abi=">=12 <", plugins=[7])
        result = self.check(1, "--strict")
        for key in ("version", "abi", "plugins[0]"):
            self.assertIn(key, result)

    def test_package_paths(self):
        self.package(plugins=["probe", "empty", "../outside"], plets=["controls"], assets=["samples"])
        (self.root / "empty").mkdir()
        result = self.check(1, "--strict")
        for key in ("empty/plugin.json", "outside", "controls", "samples"):
            self.assertIn(key, result)

    def plet(self, code="export { m as mount };\n", **changes):
        folder = self.root / "plets" / "gauge"
        (folder / "dist").mkdir(parents=True, exist_ok=True)
        (folder / "dist" / "gauge.mjs").write_text(code, encoding="utf8")
        doc = dict(name="gauge", version="1.0.0", pletApi="^1.0", ui=dict(artifact="dist/gauge.mjs"))
        doc.update(changes)
        (folder / "pluginlet.json").write_text(
            json.dumps({k: v for k, v in doc.items() if v is not None}, indent=2), encoding="utf8")
        self.package(plets=["plets/gauge"])

    def test_plet(self):
        self.plet()
        self.check(0, "--strict")
        self.plet(code="export async function mount(el, ctx) {}\n", note="free text")
        self.check(0, "--strict")
        for expected, changes in (
            ("ui.artifact needs pletApi", dict(pletApi=None)),
            ("$.pletApi must match", dict(pletApi="latest")),
            ("$.version must match", dict(version="1.0")),
            ("$.ui.artefact is not allowed (did you mean 'artifact'?)", dict(ui=dict(artefact="x.mjs"))),
            ("ui.artifact dist/x.mjs does not exist", dict(ui=dict(artifact="dist/x.mjs"))),
            ("ui.artifact must stay inside the plet", dict(ui=dict(artifact="../../x.mjs"))),
            ("build.ui: missing file ui/gone.mjs", dict(build=dict(ui=dict(entry="ui/gone.mjs")))),
            ("needs ui.artifact", dict(ui=None, halves=dict(ui=dict(symbol="m")))),
            ("does not export mount", dict(code="export { m as show };")),
            ("is not self-contained: it imports svelte", dict(code='import { a } from "svelte";\nexport { a as mount };')),
        ):
            with self.subTest(expected):
                self.plet(**changes)
                self.assertIn(expected, self.check(1, "--strict"))
        (self.root / "plets" / "gauge" / "pluginlet.json").unlink()
        self.assertIn("missing pluginlet.json", self.check(1, "--strict"))

    def test_native_only_plet(self):
        self.plet(ui=None, pletApi=None, halves=dict(native=dict(entry="gauge.hpp")))
        self.check(0, "--strict")

    def test_repository_plets(self):
        repo = SCHEMA_PATH.parents[1]
        schema = json.loads(SCHEMA_PATH.with_name("pluginlet.schema.json").read_text(encoding="utf8"))
        found = [*repo.glob("toolbox/pluginlets/*/pluginlet.json"), *repo.glob("toolbox/_packages/*/plets/*/pluginlet.json")]
        self.assertGreater(len(found), 3)
        for path in found:
            with self.subTest(str(path.relative_to(repo))):
                self.assertEqual([], list(validate(json.loads(path.read_text(encoding="utf-8-sig")), schema, {})))

    def test_package_contract_docs(self):
        self.package(abi="12", contracts=dict(produces=["xi.widget/1"], consumes=[]))
        self.assertIn("widget.md", self.check(1, "--strict"))
        (self.root / "contracts").mkdir()
        (self.root / "contracts/widget.md").write_text("# xi.widget/1")
        self.check(0, "--strict")

    def test_clean(self):
        self.doc["provides"] = ["probe.frame@1"]
        self.doc["requires"] = ["xi.ui.egress@1", {"iface": "xi.pack", "min": 1},
                                {"iface": "xi.cap"}]
        self.doc["contributes"] = {
            "cards": [{"id": "preview", "title": "Preview", "kind": "image",
                       "contract": "xi.report/1", "source": {"channel": "preview"}}],
            "layers": [{"id": "boxes", "title": "Boxes", "contract": "xi.overlay/1"}],
        }
        self.assertIn("0 warning(s)", self.check(0, "--strict"))

    def test_schema(self):
        del self.doc["has_ui"]
        self.doc.update(json_fallback=False, contributes=[], contracts={"produces": 1})
        self.doc["manifest"] = dict(inputs=[dict(name="img", kind="image")], outputs={})
        output = self.check()
        for field in ("has_ui", "json_fallback", "contributes", "contracts.produces",
                      "contracts.consumes", "manifest.inputs[0].key",
                      "manifest.inputs[0].type", "manifest.outputs"):
            self.assertIn(f"warning: $.{field} ", output)

    def test_required_fields(self):
        self.doc = {}
        output = self.check(1, "--strict")
        for key in ("name", "description", "dll", "factory", "manifest", "has_ui"):
            self.assertIn(key, output)

    def test_bad_major(self):
        self.doc["contracts"]["produces"] = ["xi.overlay/0", "xi.overlay/1\n"]
        self.doc["contracts"]["other"] = []
        output = self.check(1, "--strict")
        self.assertIn("$.contracts.produces[0]", output)
        self.assertIn("$.contracts.produces[1]", output)
        self.assertIn("$.contracts.other", output)

    def test_nonblank(self):
        self.doc["description"] = " \t"
        self.doc["manifest"]["inputs"][0]["type"] = ""
        output = self.check(1, "--strict")
        self.assertIn("$.description", output)
        self.assertIn("$.manifest.inputs[0].type", output)

    def test_contributions(self):
        self.doc["contributes"] = {
            "panel": {"entry": ""},
            "cards": [{"title": "Preview", "kind": "graph", "source": {}}],
            "layers": [{"id": "boxes", "title": "Boxes", "contract": "xi.frame/1"}],
        }
        output = self.check(1, "--strict")
        for field in ("panel.entry", "cards[0].id", "cards[0].kind", "cards[0].source",
                      "layers[0].contract"):
            self.assertIn(f"warning: $.contributes.{field} ", output)

    def test_capabilities(self):
        self.doc["provides"] = ["missing-version"]
        self.doc["requires"] = ["missing-version", {"min": 1}, {"iface": "xi.pack", "min": 0},
                                {"iface": "xi.cap", "min": True}]
        output = self.check(1, "--strict")
        self.assertIn("$.provides[0]", output)
        for index in range(4):
            self.assertIn(f"$.requires[{index}]", output)

    def test_readonly_commands(self):
        # The schema rule carries description + uniqueItems; both must lint, not crash.
        self.doc["readonly_commands"] = ["status", "list"]
        self.assertIn("0 warning(s)", self.check(0, "--strict"))
        self.doc["readonly_commands"] = ["status", "", "status"]
        output = self.check(1, "--strict")
        self.assertIn("$.readonly_commands[1]", output)
        self.assertIn("$.readonly_commands[2] duplicates an earlier item", output)

    def test_unknown_keys(self):
        self.doc.update(reentrent=True, _note="free text", abi=12)
        self.doc["requires"] = [{"iface": "xi.pack", "mim": 1}]
        self.doc["contributes"] = {"card": []}
        output = self.check(1, "--strict")
        self.assertIn("$.reentrent is not allowed (did you mean 'reentrant'?)", output)
        self.assertIn("$.abi is not allowed", output)
        self.assertIn("$.contributes.card is not allowed (did you mean 'cards'?)", output)
        self.assertIn("$.requires[0]", output)
        self.assertNotIn("_note", output)

    def test_every_host_field(self):
        self.doc.update({"$schema": "../../sdk/plugin.schema.json", "version": "1.0.0", "abi_version": 12,
                         "build": "cmake", "prebuilt": True, "pluginlets": ["controls"],
                         "reentrant": True, "thread_safe": True, "sink": False, "role": "sink",
                         "lib": False, "autoload": False, "on_fault": "reinit", "conn_events": True,
                         "optional": [{"iface": "xi.health", "min": 1}],
                         "native_deps": [{"name": "onnxruntime", "version": "1.17"}]})
        self.assertIn("0 warning(s)", self.check(0, "--strict"))
        self.doc.update(build="make", on_fault="retry", reentrant="true", dll="../evil.dll",
                        native_deps=[{"name": "onnxruntime"}, {"name": "x", "version": "v1"}])
        output = self.check(1, "--strict")
        for field in ("build", "on_fault", "reentrant", "dll", "native_deps[0].version",
                      "native_deps[1].version"):
            self.assertIn(f"$.{field} ", output)

    def test_repository_manifests(self):
        """Every toolbox, SDK example and SDK template manifest passes the schema."""
        repo = SCHEMA_PATH.parents[1]
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf8"))
        seen = 0
        for root in (repo / "toolbox", repo / "sdk"):
            for pattern in ("plugin.json", "plugin.json.tpl"):
                for path in root.rglob(pattern):
                    if IGNORE & set(path.relative_to(repo).parts):
                        continue
                    seen += 1
                    with self.subTest(str(path.relative_to(repo))):
                        doc = json.loads(path.read_text(encoding="utf-8-sig"))
                        self.assertEqual([], list(validate(doc, schema, schema["$defs"])))
        self.assertGreater(seen, 25)

    def test_nested_manifest(self):
        nested = self.plugin / "example" / "plugins" / "nested"
        nested.mkdir(parents=True)
        (nested / "plugin.json").write_text("[]", encoding="utf8")
        output = self.check(1, "--strict")
        self.assertIn(f"{nested / 'plugin.json'}:1: warning: $ must be of type object", output)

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
