"""ws_rollback_overtaken: a live edit that lands between a rollback's prepare and its
commit wins. The staged plugin's prepare is slow; a running script edits the instance's
def meanwhile (a non-readonly exchange). The commit then finds the staged def stale: the
rollback must answer not done, and the edit must stay live (nothing is put back).

  test_ws_rollback_overtaken.py <backend> <switch_probe_staged>
"""
import json, os, shutil, socket, subprocess, sys, tempfile, time
from pathlib import Path
try:
    import websocket
except ImportError:
    print("websocket-client missing: skipped"); sys.exit(77)

EXE, STAGED = sys.argv[1], sys.argv[2]
SCRIPT = r"""#include <xi/xi.hpp>
#include <xi/xi_use.hpp>
#include <chrono>
#include <string>
#include <thread>
XI_INSPECT_ENTRY(t, frame) {
    (void)t; (void)frame;
    for (int i = 0; i < 60; ++i) {   // ~1.2 s of edits
        xi::use("a").exchange("{\"n\":" + std::to_string(100 + i) + "}");   // a new value each time
        std::this_thread::sleep_for(std::chrono::milliseconds(20));
    }
}
"""


def main():
    base = Path(tempfile.mkdtemp(prefix="xi-rb-"))
    d = base / "plugins" / "robot"
    d.mkdir(parents=True)
    shutil.copy(STAGED, d / "robot.dll")
    (d / "plugin.json").write_text(json.dumps(dict(name="robot", dll="robot.dll", factory="xi_plugin_create", has_ui=False)))
    proj = base / "p"
    (proj / "instances").mkdir(parents=True)
    (proj / "project.json").write_text(json.dumps(dict(name="p", script="inspect.cpp")))
    (proj / "inspect.cpp").write_text(SCRIPT)
    (base / "machine").mkdir()
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
    log = open(base / "be.log", "ab")
    proc = subprocess.Popen([EXE, f"--port={port}", f"--plugins-dir={base / 'plugins'}"],
                            env=dict(os.environ, XINSP2_MACHINE_DIR=str(base / "machine"), XINSP2_AUTH=""),
                            stdin=subprocess.DEVNULL, stdout=log, stderr=log)
    n = [0]
    try:
        for _ in range(400):
            try:
                ws = websocket.create_connection(f"ws://127.0.0.1:{port}/", timeout=120); break
            except OSError:
                time.sleep(.02)

        def cmd(_cmd, **args):
            n[0] += 1
            ws.send(json.dumps(dict(type="cmd", name=_cmd, id=n[0], args=args)))
            while True:
                m = json.loads(ws.recv())
                if m["type"] == "rsp" and m["id"] == n[0]: return m

        def ok(_cmd, **args):
            r = cmd(_cmd, **args)
            assert r["ok"], (_cmd, r)
            return r.get("data")

        ok("open_project", folder=str(proj))
        ok("create_instance", name="a", plugin="robot")
        g1 = ok("set_instance_def", name="a", **{"def": {"n": 1}})["def_gen"]
        ok("set_instance_def", name="a", **{"def": {"n": 2}})
        ok("compile_and_load", path=str(proj / "inspect.cpp"))
        ok("exchange_instance", name="a", cmd={"slow_prepare_ms": 400})
        ok("run")
        time.sleep(0.1)   # the script is editing now
        r = cmd("rollback", instance="a", to_gen=g1)
        txt = json.dumps(r)
        assert not r["ok"] or "came in between" in txt, ("an overtaken rollback reported done", r)
        time.sleep(1.5)   # the run ends
        live = ok("get_instance_def", name="a")
        assert live["n"] >= 100, ("the edits that came in between were not kept", live)
        print("ws_rollback_overtaken: OK")
    finally:
        proc.kill(); proc.wait(timeout=20)
        log.close()
        shutil.rmtree(base, ignore_errors=True)


if __name__ == "__main__":
    main()
