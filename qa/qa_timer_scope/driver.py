"""The backend leaves the timer resolution of its process alone (xi_wait.hpp).

Raising it (timeBeginPeriod) changes the waits inside vendor SDKs too: a USB camera SDK
lost every frame of one camera while another one sent. Checks on Windows:
  - by default sleep_for(1 ms) in the process takes a system tick (~15.6 ms), with OpenCV,
    the JPEG codec and a running source loaded; precise_sleep(1 ms) does not;
  - no DLL in the process, apart from those of Windows, can ask for another resolution;
  - --timer-1ms brings the old behaviour back.

Run:  python qa/qa_timer_scope/driver.py   (Windows; backend + toolbox built)
"""
import ctypes, json, os, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools" / "xinsp2_py")); sys.path.insert(0, str(REPO / "qa" / "lib"))
from xinsp2 import Client  # noqa: E402
from ports import backend_exe, free_port  # noqa: E402
from backends import iso_tempdir  # noqa: E402

NAMES = (b"timeBeginPeriod", b"NtSetTimerResolution", b"ZwSetTimerResolution")


def modules(pid):
    """Paths of the DLLs a process has loaded."""
    k, ps = ctypes.WinDLL("kernel32"), ctypes.WinDLL("psapi")
    k.OpenProcess.restype = ctypes.c_void_p
    h = ctypes.c_void_p(k.OpenProcess(0x0410, False, pid))   # QUERY_INFORMATION | VM_READ
    try:
        arr, need = (ctypes.c_void_p * 2048)(), ctypes.c_ulong()
        if not ps.EnumProcessModulesEx(h, arr, ctypes.sizeof(arr), ctypes.byref(need), 3):
            raise OSError("EnumProcessModulesEx failed")
        out, buf = [], ctypes.create_unicode_buffer(1024)
        for m in arr[:need.value // ctypes.sizeof(ctypes.c_void_p)]:
            if ps.GetModuleFileNameExW(h, ctypes.c_void_p(m), buf, 1024):
                out.append(Path(buf.value))
        return out
    finally:
        k.CloseHandle(h)


def measure(flags):
    port = free_port()
    env = dict(os.environ)
    env["TEMP"] = env["TMP"] = env["TMPDIR"] = str(iso_tempdir("xi_timer_scope_iso"))
    with open(ROOT / f"backend_{port}.log", "wb") as log:
        be = subprocess.Popen([str(backend_exe()), f"--port={port}", "--autoload-lib",
                               f"--plugins-dir={REPO / 'toolbox'}", *flags],
                              stdout=log, stderr=log, cwd=str(REPO), env=env)
    try:
        for _ in range(80):
            try:
                c = Client(url=f"ws://127.0.0.1:{port}/", timeout=120); c.connect(); break
            except Exception:  # noqa: BLE001
                time.sleep(0.25)
        else:
            raise SystemExit("no backend")
        c.call("open_project", {"path": str(ROOT)})
        c.compile_and_load(str(ROOT / "inspect.cpp"), timeout=300)
        c.exchange_instance("cam", {"command": "start"})
        c.call("set_timer_fps", {"fps": 1})
        end = time.time() + 60
        while time.time() < end:
            try:
                ev = c._inbox_events.get(timeout=5)
            except Exception:  # noqa: BLE001
                continue
            d = ev.get("data") or {}
            if ev.get("name") == "run_result" and d.get("code") == 1:
                r = json.loads(d["msg"])
                break
        else:
            raise SystemExit("no measurement")
        mods = modules(be.pid)
        c.close()
        return r, mods
    finally:
        be.kill(); be.wait()


def main():
    if sys.platform != "win32" or not backend_exe().exists():
        print("SKIP: Windows with a built backend only"); return 0
    if sys.getwindowsversion().build < 19041:
        print("SKIP: before Windows 10 2004 the resolution is one value for all processes"); return 0
    fails = []

    def check(ok, what):
        print(("  ok   " if ok else "  FAIL ") + what)
        if not ok:
            fails.append(what)

    r, mods = measure([])
    print("default:", r)
    check(r["plain"] > 10, f"default: sleep_for(1 ms) takes a system tick ({r['plain']:.2f} ms)")
    check(r["precise"] < 10, f"default: precise_sleep(1 ms) does not ({r['precise']:.2f} ms)")
    names = {m.name.lower() for m in mods}
    check("turbojpeg.dll" in names or "xi-imgcodec.dll" in names, "the JPEG codec is loaded")
    if r["cv"]:
        check(any(n.startswith("opencv_") for n in names), "OpenCV is loaded")
    win = os.environ["SystemRoot"].lower()
    own = [m for m in mods if not str(m).lower().startswith(win) and m.suffix.lower() == ".dll"]
    bad = [m.name for m in own if any(n in m.read_bytes() for n in NAMES)]
    check(not bad, f"none of {len(own)} loaded DLLs asks for a timer resolution {bad or ''}")

    r, _ = measure(["--timer-1ms"])
    print("--timer-1ms:", r)
    check(r["plain"] < 10, f"--timer-1ms: sleep_for(1 ms) is short ({r['plain']:.2f} ms)")

    print("VERDICT:", "PASS" if not fails else "FAIL: " + "; ".join(fails))
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
