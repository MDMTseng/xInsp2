#!/usr/bin/env python3
"""A touched header rebuilds what includes it, whatever codepage the console had when the
tree was configured and has when it is built (sdk/cmake/xi_header_deps.cmake).

Needs cl, cmake and ninja on PATH (a vcvars64 shell); skips without them.
Run: python tools/test_header_deps.py   (also run by the gate's ctest stage)
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]


@unittest.skipUnless(sys.platform == "win32" and all(map(shutil.which, ("cl", "cmake", "ninja"))),
                     "needs a vcvars64 shell with cmake and ninja")
class HeaderDeps(unittest.TestCase):
    def test_touch_rebuilds(self):
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
            src = Path(t)
            (src / "a.h").write_text("#pragma once\n#define V 1\n")
            (src / "a.cpp").write_text('#include "a.h"\n#include <stdio.h>\nint main() { printf("%d", V); }\n')
            (src / "CMakeLists.txt").write_text(
                "cmake_minimum_required(VERSION 3.16)\nproject(t CXX)\n"
                f'include("{(REPO / "sdk" / "cmake" / "xi_header_deps.cmake").as_posix()}")\nadd_executable(a a.cpp)\n')

            def run(codepage: int, *cmd: str) -> str:
                # Its own console, so this one keeps its codepage.
                p = subprocess.run(f"cmd /c chcp {codepage} >nul & " + subprocess.list2cmdline(cmd), shell=True,
                                   cwd=t, capture_output=True, creationflags=subprocess.CREATE_NO_WINDOW,
                                   env=dict(os.environ, CCACHE_DISABLE="1"))
                out = (p.stdout + p.stderr).decode(errors="replace")
                self.assertEqual(p.returncode, 0, out)
                return out

            v = 1
            for configured, built in ((950, 65001), (65001, 950), (437, 936)):
                build = f"b{configured}"
                run(configured, "cmake", "-S", ".", "-B", build, "-G", "Ninja")
                run(built, "cmake", "--build", build)
                v += 1
                time.sleep(0.05)
                (src / "a.h").write_text(f"#pragma once\n#define V {v}\n")
                run(built, "cmake", "--build", build)
                got = subprocess.run([str(src / build / "a.exe")], capture_output=True, text=True).stdout
                self.assertEqual(got, str(v), f"configured in {configured}, built in {built}: a.h did not rebuild a.cpp")


if __name__ == "__main__":
    unittest.main()
