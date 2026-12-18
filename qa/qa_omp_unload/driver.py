"""qa_omp_unload — the backend unloads a plugin built with OpenMP while its
OpenMP worker threads are alive, and keeps running.

The plugin is sdk/testing/tests/omp_probe (built by the toolbox CMake when
OpenMP is found). A project references it; the driver runs its parallel
region, reopens the project (unload + load), runs it again, closes the
project (unload), checks the backend still answers, and shuts it down.
Without the SDK's OpenMP runtime pin (xi_abi.hpp, first xi_plugin_create)
the unload drops the last vcomp/libomp reference and the workers crash the
process. Pass = the backend answers after every unload and exits 0.

Run:  python qa/qa_omp_unload/driver.py
"""
from __future__ import annotations

import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools/xinsp2_py"))
sys.path.insert(0, str(REPO / "qa/lib"))
from ports import free_port  # noqa: E402
from backends import spawn_backend, connect, backend_built  # noqa: E402

PROBE = REPO / "sdk/testing/tests/omp_probe"
DLL = PROBE / ("xi-omp_probe.dll" if os.name == "nt" else "xi-omp_probe.so")


def make_project(base: Path) -> Path:
    proj = base / "omp_unload"
    (proj / "instances/omp0").mkdir(parents=True)
    # a prebuilt plugin copied under a declared plugin_dir (paths must stay inside)
    dst = proj / "plugins/omp_probe"
    dst.mkdir(parents=True)
    for f in ("plugin.json", DLL.name):
        shutil.copy2(PROBE / f, dst / f)
    (proj / "project.json").write_text(json.dumps({
        "schema": "xi.project/1", "name": "omp_unload",
        "plugin_dirs": ["plugins"],
        "plugins": {"omp_probe": {"path": "omp_probe"}},
        "instances": [{"name": "omp0", "plugin": "omp_probe"}],
    }), encoding="utf-8")
    (proj / "instances/omp0/instance.json").write_text(
        json.dumps({"plugin": "omp_probe", "config": {}}), encoding="utf-8")
    return proj


def spin(c) -> int:
    r = c.exchange_instance("omp0", {"command": "spin"})
    if isinstance(r, str):
        r = json.loads(r)
    return int(r.get("threads", 0))


def main() -> int:
    if not backend_built() or not DLL.exists():
        print(f"SKIP: needs the Release backend and {DLL.name} (toolbox build with OpenMP)")
        return 0
    port = free_port()
    tmp = Path(tempfile.mkdtemp(prefix="xi_omp_unload_"))
    proc = spawn_backend(port, ROOT / f"backend_{port}.log", tag="xi_omp_unload")
    fails: list[str] = []
    try:
        c = connect(port)
        if not c:
            print("VERDICT: FAIL: backend never accepted a client")
            return 1
        proj = make_project(tmp)
        c.open_project(str(proj))
        n = spin(c)
        print(f"omp threads: {n}")
        if n < 1:
            fails.append("spin ran no parallel region")
        for _ in range(2):
            spin(c)
        c.open_project(str(proj))                 # reopen: unload + load with workers alive
        time.sleep(0.3)
        if spin(c) < 1:
            fails.append("spin after reopen failed")
        c.call("close_project")                   # unload again
        time.sleep(1.0)                           # workers wake up after the unload
        c.ping()
        if proc.poll() is not None:
            fails.append(f"backend died after unload (exit {proc.returncode})")
        try:
            c.call("shutdown")
        except Exception:
            pass
        try:
            rc = proc.wait(timeout=15)
        except Exception:
            proc.kill()
            fails.append("backend hung after shutdown")
            rc = None
        if rc not in (0, None):
            fails.append(f"exit code {rc} (expected 0)")
    except Exception as e:  # noqa: BLE001
        fails.append(f"{type(e).__name__}: {e}")
    finally:
        if proc.poll() is None:
            proc.kill()
        shutil.rmtree(tmp, ignore_errors=True)
    print("VERDICT: " + ("FAIL: " + "; ".join(fails) if fails else "PASS"))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
