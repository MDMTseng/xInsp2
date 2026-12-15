"""Unit tests for check_sdk_headers.py on a small fake repository."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).parent))
from check_sdk_headers import REPO, check  # noqa: E402


class SdkHeadersTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.repo = Path(tmp.name)
        self.write("backend/include/xi/xi_abi.h", "")
        self.write("backend/include/xi/xi_plug.hpp", '#include "xi_abi.h"\n')
        self.write("backend/include/xi/xi_use.hpp", '#include "xi_abi.h"\n')
        self.write("backend/include/xi/xi_pool.hpp", '#include "xi_plug.hpp"\n#include "xi_use.hpp"\n')
        self.write("sdk/templates/easy/src/plugin.cpp", "#include <xi/xi_plug.hpp>\n")
        self.write("sdk/examples/a/tests/test_a.cpp", "#include <xi/xi_pool.hpp>\n")
        self.manifest = dict(shared=["xi_abi.h"], plugin=["xi_plug.hpp"], script=["xi_use.hpp"],
                             core=["xi_pool.hpp"])

    def write(self, name, text):
        path = self.repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf8")

    def run_check(self):
        self.write("sdk/headers.json", json.dumps(self.manifest))
        return list(check(self.repo))

    def test_clean(self):
        self.assertEqual([], self.run_check())

    def test_plugin_header_includes_core(self):
        self.write("backend/include/xi/xi_plug.hpp", '\n  # include <xi/xi_pool.hpp>\n// #include "xi_pool.hpp"\n')
        self.assertEqual(["backend/include/xi/xi_plug.hpp:2: plugin-facing code includes core-only xi_pool.hpp"],
                         self.run_check())

    def test_shared_header_stays_shared(self):
        self.write("backend/include/xi/xi_abi.h", '#include "xi_plug.hpp"\n')
        self.assertIn("plugin-only xi_plug.hpp", self.run_check()[0])

    def test_template_includes(self):
        self.write("sdk/templates/easy/src/plugin.cpp", "#include <xi/xi_pool.hpp>\n#include <xi/xi_use.hpp>\n")
        self.assertEqual(2, len(self.run_check()))

    def test_manifest_drift(self):
        self.write("backend/include/xi/xi_new.hpp", "")
        self.manifest["core"] += ["xi_gone.hpp", "xi_abi.h"]
        text = "\n".join(self.run_check())
        for part in ("xi_new.hpp has no audience", "xi_gone.hpp does not exist", "xi_abi.h is listed twice"):
            self.assertIn(part, text)

    def test_this_repository(self):
        self.assertEqual([], list(check(REPO)))


if __name__ == "__main__":
    unittest.main()
