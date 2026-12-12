"""backends.py — spawn/connect helpers for driver scripts.

WHERE the executables are is `ports.py`'s job (`ports.backend_exe()` and
friends probe build-linux / build/Release / build/Debug / build, cross-platform)
— the 39 ported qa drivers already resolve through it, so there is exactly one
answer to "which exe" in this tree. This module adds the two steps every driver
then repeats: spawning the backend with an isolated temp dir, and polling until
it accepts a WS client.
"""
from __future__ import annotations
import atexit
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ports import backend_exe, runner_exe, fe_exe  # noqa: E402,F401 (re-exported)


def backend_built() -> bool:
    """True when this checkout has a built backend (drivers SKIP when it doesn't)."""
    override = os.environ.get("XINSP2_BACKEND_EXE")
    if override:
        return Path(override).exists()
    return backend_exe().exists()


# ---- private TEMP dirs --------------------------------------------------------
#
# Every driver points its backend's TEMP at a private `<TEMP>/<name>` dir. The
# backend then builds scripts in `<that>/xinsp2/<backend pid>/` — a ~210 MB .pch
# each — and on startup reaps the `<pid>` dirs of DEAD backends in the same base
# (xi::script::reap_stale_build_dirs). So:
#   * the dir name must be STABLE per driver (never per port / per pid), or that
#     reaper never sees the leftovers: `<tag>_iso_<port>` leaked ~230 MB per run;
#   * sharing one stable dir between two concurrent runs of the same driver is
#     safe — each backend owns only its own `<pid>` subdir and the reaper skips
#     live pids;
#   * iso_tempdir() additionally sweeps dead-pid dirs at driver exit, so a normal
#     run leaves ~nothing behind and a hard-killed one leaves at most one build
#     dir per name (reaped by the next run of that driver), and prunes
#     `crashdumps/` to the newest 10 files or the last 3 days;
#   * this sharing guarantee covers ONLY the iso dir. Drivers that rmtree+rebuild
#     a fixed-name project dir (qa_run_result `xi_rr_slow`, qa_dispatch_groups
#     `xi_dg_clampB`, ...) are still not safe to run twice concurrently.

_SWEEP_DIRS: set[Path] = set()


def _pid_alive(pid: int) -> bool:
    if os.name == "nt":
        import ctypes
        k32 = ctypes.windll.kernel32
        h = k32.OpenProcess(0x00100000, False, pid)          # SYNCHRONIZE
        if not h:
            return False
        try:
            return k32.WaitForSingleObject(h, 0) == 0x102     # WAIT_TIMEOUT
        finally:
            k32.CloseHandle(h)
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def sweep_build_dirs(iso: Path, settle: float = 2.0) -> None:
    """Delete `<iso>/xinsp2/<pid>` build dirs whose backend is gone.

    Same rule as the backend's own startup reaper, so it never touches a live
    backend (a concurrent run's). A just-killed backend can take a moment to
    exit and release its files, so retry for up to `settle` seconds — but only
    while some pid is still alive. A dead pid whose dir can't be removed (e.g.
    mspdbsrv still holds a .pdb) is left for the next run's reaper instead of
    spinning the whole settle window.
    """
    base = iso / "xinsp2"
    deadline = time.monotonic() + settle
    while True:
        pending = False
        try:
            entries = [e for e in base.iterdir() if e.is_dir() and e.name.isdigit()]
        except OSError:
            return
        for e in entries:
            if _pid_alive(int(e.name)):
                pending = True
                continue
            shutil.rmtree(e, ignore_errors=True)
        if not pending or time.monotonic() >= deadline:
            return
        time.sleep(0.2)


def prune_crashdumps(iso: Path, keep: int = 10, max_age_days: float = 3.0) -> None:
    """Bound `<iso>/xinsp2/crashdumps/`: now that iso dirs are stable per driver,
    fault-path drivers would otherwise pile dumps up there forever. A file is
    kept if it is among the newest `keep` OR younger than `max_age_days`."""
    d = iso / "xinsp2" / "crashdumps"
    try:
        files = sorted((f for f in d.iterdir() if f.is_file()),
                       key=lambda f: f.stat().st_mtime, reverse=True)
    except OSError:
        return
    cutoff = time.time() - max_age_days * 86400
    for f in files[keep:]:
        try:
            if f.stat().st_mtime < cutoff:
                f.unlink()
        except OSError:
            pass


def _sweep_all() -> None:
    for d in list(_SWEEP_DIRS):
        sweep_build_dirs(d)
        prune_crashdumps(d)


def iso_tempdir(name: str) -> Path:
    """Return the stable private TEMP dir `<TEMP>/<name>` (created), and sweep
    its dead backends' build dirs when this driver exits. Use a FIXED name per
    driver/role — never embed a port or pid (see the block comment above)."""
    iso = Path(tempfile.gettempdir()) / name
    iso.mkdir(parents=True, exist_ok=True)
    if not _SWEEP_DIRS:
        atexit.register(_sweep_all)
    _SWEEP_DIRS.add(iso)
    return iso


def spawn_backend(port: int, log_path: Path, tag: str = "xi") -> subprocess.Popen:
    """Spawn a backend on `port`, logging to `log_path`.

    Runs with a PRIVATE temp dir so a driver's JIT script build cannot collide
    with a parallel driver's (run_qa runs a pool). TMPDIR is the POSIX knob,
    TEMP/TMP the Windows one — set all three and let each platform read its own.
    """
    exe = Path(os.environ.get("XINSP2_BACKEND_EXE") or backend_exe())
    if not exe.exists():
        raise FileNotFoundError(f"no backend built at {exe} "
                                "(set XINSP2_BACKEND_EXE to override)")
    iso = iso_tempdir(f"{tag}_iso")
    env = dict(os.environ)
    env["TMPDIR"] = env["TEMP"] = env["TMP"] = str(iso)
    log = open(log_path, "w", encoding="utf-8")
    return subprocess.Popen([str(exe), f"--port={port}"], stdout=log,
                            stderr=subprocess.STDOUT, cwd=str(REPO), env=env)


def connect(port: int, attempts: int = 80, timeout: int = 60):
    """Poll until the backend accepts a WS client. Returns a Client or None."""
    sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
    from xinsp2 import Client  # noqa: E402  (path set above)
    import time
    for _ in range(attempts):
        try:
            c = Client(url=f"ws://127.0.0.1:{port}/", timeout=timeout)
            c.connect()
            c.ping()
            return c
        except Exception:
            time.sleep(0.5)
    return None
