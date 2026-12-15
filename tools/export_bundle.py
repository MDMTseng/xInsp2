"""
export_bundle.py — build a self-contained xInsp2 deployment bundle.

Runs on a DEV box (needs the MSVC toolchain + a built backend). It compiles the
project's script + plugins to DLLs, then assembles a folder you can copy to a
TARGET PC and run with NO toolchain. The bundle's backend is always in production
mode, and opens only what `deploy.json` lists. See docs/guides/deploy.md.

    python tools/export_bundle.py <project_dir> <out_dir> [options]

    --fps=N               timer ticks of the line (0 = project.json, -1 = none)
    --port=P              port of the throwaway dev backend (default: a free one)
    --plugins-dir=DIR     extra plugin folder of the dev box (repeatable)
    --with-plugin=NAME    ship this plugin too, though no instance uses it (repeatable)
    --live=ws://...       also note the config generations of this running dev backend
    --asset-encoder=CMD   run `CMD <src> <dst>` on each asset a def names; the project must
    --encoding=NAME       provide xi.asset.decode. NAME is what the decoder is told
    --verify=TESTSET      then run the testset on the project and on the bundle and compare
                          (tools/verify_bundle.py has more options)

Bundle layout (docs/contracts/deploy.md):
    <out>/deploy.json xi.deploy/1: every file with its hash, what it was built from
    <out>/bin/        exes + runtime DLLs (OpenCV/accelerators) + VC++ redist
    <out>/plugins/    the shared plugins and packages it uses
    <out>/project/    project.json (script -> script.dll), instances/, plugins/ (prebuilt),
                      packages/, assets/, script.dll, dashboard*.json
    <out>/hmi/        static HMI artifact
    <out>/fe.json, run.bat, README.txt
"""
from __future__ import annotations
import datetime, hashlib, json, os, re, shlex, shutil, stat, subprocess, sys, tempfile, time
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
RELEASE = REPO / "backend" / "build" / "Release"
BACKEND = RELEASE / "xinsp-backend.exe"
HMI = REPO / "hmi"
SCHEMA = "xi.deploy/1"
# vcomp140.dll covers scripts compiled with project.json "openmp": true (/openmp).
# Harmless to bundle when unused; required when used.
VC_REDIST = ["msvcp140.dll", "vcruntime140.dll", "vcruntime140_1.dll", "concrt140.dll",
             "vcomp140.dll"]
EXES = ["xinsp-backend.exe", "xinsp-fe.exe"]
RUNTIME_DLL = re.compile(r"(?i)^(opencv_|ipp|turbojpeg|tbb|libiomp|mkl|onnx).*\.dll$")
DEBUG_DLL = re.compile(r"(?i)^opencv_.*\dd\.dll$")
# What only a compiler or a developer needs.
DEV_DIRS = {"src", "include", "build", "tests", "test", "example", "examples", "node_modules", "cmakefiles"}
DEV_EXT = {".cpp", ".cc", ".cxx", ".c", ".hpp", ".hxx", ".h", ".obj", ".o", ".pdb", ".ilk", ".exp", ".lib", ".log",
           ".cmake", ".py", ".pyc", ".tmp"}
BUILT = re.compile(r"(?i)^(.+)_v\d+\.dll$")       # what the backend compiles: <name>_v<N>.dll
# project.json keys that only a build reads; `plugins` is written anew.
BUILD_KEYS = ("plugin_dirs", "plugin_dirs_compile", "plugins", "toolchain", "include_dirs", "link_libs", "aot")


class ExportError(RuntimeError):
    pass


def log(m): print(f"[export] {m}", flush=True)


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        while b := f.read(1 << 20):
            h.update(b)
    return h.hexdigest()


def read_json(p: Path) -> dict:
    return json.loads(p.read_text(encoding="utf-8-sig"))


def write_json(p: Path, v) -> None:
    p.write_text(json.dumps(v, indent=2, ensure_ascii=False), encoding="utf-8")


def remove_tree(p: Path) -> None:
    def writable(fn, path, _):
        os.chmod(path, stat.S_IWRITE)   # asset blobs are read-only
        fn(path)
    if p.exists():
        shutil.rmtree(p, onerror=writable)


def clean_env() -> dict[str, str]:
    """This shell's environment without the deployment's settings, but the plugin folders."""
    return {k: v for k, v in os.environ.items()
            if not k.upper().startswith("XINSP") or k.upper() == "XINSP2_EXTRA_PLUGIN_DIRS"}


def free_port() -> int:
    import socket
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def build(project: Path, port: int, plugin_dirs: list[str]) -> dict:
    """Open the project (compiles plugins), compile the script, and ask what that is: the
    script DLL, the plugins with their folders, the config. Uses a throwaway dev backend with
    the toolchain, and with an empty machine directory: opening the project here must not
    apply this machine's overrides (auto_enable would arm the real equipment), and nothing of
    them can get into the bundle."""
    sys.path.insert(0, str(REPO / "tools" / "xinsp2_py"))
    from xinsp2 import Client
    iso = Path(tempfile.mkdtemp(prefix="xi_export_"))
    machine = iso / "machine"; machine.mkdir()
    env = clean_env(); env["TEMP"] = env["TMP"] = str(iso)
    logf = open(iso / "dev_be.log", "w", encoding="utf-8")
    be = subprocess.Popen([str(BACKEND), f"--port={port}", f"--machine-dir={machine}",
                           *(f"--plugins-dir={Path(d).resolve()}" for d in plugin_dirs)],
                          cwd=str(REPO), env=env, stdout=logf, stderr=subprocess.STDOUT)
    try:
        c = None
        for _ in range(120):
            if be.poll() is not None: break
            try: c = Client(url=f"ws://127.0.0.1:{port}/", timeout=60); c.connect(); c.ping(); break
            except Exception: c = None; time.sleep(0.5)
        if not c:
            logf.flush()
            raise ExportError("the dev backend did not come up: " + (iso / "dev_be.log").read_text(errors="replace")[-600:])
        log("opening project (compiles plugins)…")
        c.call("open_project", {"path": str(project)}, timeout=900)
        # The target has no asset history: what is not in the project folder is nowhere. And
        # an instance that does not load here will not there.
        health = c.call("get_health")["components"]
        bad = [x["name"] for x in health if x["kind"] == "instance" and x.get("reason_code") in ("asset_missing", "load_failed", "prepare_failed")]
        warnings = c.call("open_project_warnings")["warnings"]
        if bad:
            why = [f"{w['instance']}: {w['reason']}" for w in warnings if w["instance"] in bad]
            raise ExportError(f"instances that do not load: {'; '.join(why) or bad}")
        for w in warnings:
            log(f"WARNING: {w['instance']}: {w['reason']}")
        script = read_json(project / "project.json").get("script") or "inspect.cpp"
        log(f"compiling script {script} (Release /O2)…")
        r = c.call("compile_and_load", {"path": str(project / script), "optimize": True}, timeout=900)
        dll = r.get("dll")
        if not dll or not Path(dll).exists(): raise ExportError(f"no script DLL from compile_and_load: {r}")
        out = {"script": script, "version": c.version(), "plugins": {p["name"]: p for p in c.list_plugins()}}
        shutil.copy2(dll, iso / "script.dll")
        out["script_dll"] = iso / "script.dll"
        flows = c.call("list_workflows")["workflows"]
        out["config"] = c.call("get_config_gen", {"workflow": flows[0]["name"], "gen": flows[0]["wf_gen"]}) if flows else None
        out["iso"] = iso
        c.call("close_project"); c.close()
        return out
    except BaseException:
        logf.close()
        be.kill(); be.wait()
        remove_tree(iso)
        raise
    finally:
        be.terminate()
        try: be.wait(10)
        except Exception: be.kill(); be.wait(5)
        logf.close()
        remove_tree(machine)


def is_dev(p: Path) -> bool:
    return p.name.startswith(".") or (p.is_dir() and p.name.lower() in DEV_DIRS | {"__pycache__"}) \
        or (p.is_file() and (p.suffix.lower() in DEV_EXT or p.name.lower() == "cmakelists.txt"))


def copy_clean(src: Path, dst: Path, skip=lambda p: False) -> None:
    """A folder without what only a developer needs."""
    dst.mkdir(parents=True, exist_ok=True)
    for p in src.iterdir():
        if is_dev(p) or skip(p):
            continue
        if p.is_dir(): copy_clean(p, dst / p.name, skip)
        else: shutil.copy2(p, dst / p.name)


def plugin_source(folder: Path) -> Path:
    """The folder with plugin.json: list_plugins names the one with the DLL, which may be its build/."""
    for p in (folder, *list(folder.parents)[:3]):
        if (p / "plugin.json").is_file():
            return p
    raise ExportError(f"no plugin.json at {folder}")


def plugin_dll(folder: Path, manifest: dict) -> Path:
    named = folder / str(manifest.get("dll") or "")
    if manifest.get("dll") and named.is_file():
        return named
    built = [p for p in folder.glob("*.dll") if BUILT.match(p.name)] or list(folder.glob("*.dll"))
    if not built:
        raise ExportError(f"plugin {manifest.get('name') or folder}: no DLL in {folder} (build it first)")
    return max(built, key=lambda p: p.stat().st_mtime)


def copy_plugin(p: dict | None, src: Path, dst: Path) -> None:
    """A plugin as it runs: its DLL beside plugin.json, marked prebuilt, with what lies beside it."""
    copy_clean(src, dst, skip=lambda x: x.parent == src and x.suffix.lower() == ".dll" and BUILT.match(x.name))
    manifest = read_json(src / "plugin.json")
    folder = Path(p["folder"]) if p else src
    dll = plugin_dll(folder, manifest)
    stem = BUILT.match(dll.name)
    # What the backend compiled is named after a source file, plugin_v3.dll like any other's.
    name = (manifest.get("dll") or f"{manifest['name']}.dll") if stem else dll.name
    shutil.copy2(dll, dst / name)
    if folder != src:   # DLLs it needs, from where it was built; not older builds of itself
        for d in folder.glob("*.dll"):
            if d != dll and not BUILT.match(d.name):
                shutil.copy2(d, dst / d.name)
    if manifest.get("dll") != name or manifest.get("build") or (stem and not manifest.get("prebuilt")):
        manifest.pop("build", None)
        manifest.update(dll=name, prebuilt=True)
        write_json(dst / "plugin.json", manifest)


def package_of(folder: Path) -> Path | None:
    return next((p for p in (folder, *list(folder.parents)[:4]) if (p / "package.json").is_file()
                 and "abi" in read_json(p / "package.json")), None)


def copy_package(src: Path, dst: Path, plugins: dict[str, dict]) -> None:
    listed = [(src / r).resolve() for r in read_json(src / "package.json").get("plugins") or []]
    copy_clean(src, dst, skip=lambda p: p.resolve() in listed)
    by_folder = {plugin_source(Path(p["folder"])).resolve(): p for p in plugins.values() if Path(p["folder"]).is_dir()}
    for f in listed:
        copy_plugin(by_folder.get(f), f, dst / f.relative_to(src.resolve()))


def is_machine_dir(p: Path) -> bool:
    """A machine directory that somebody keeps in the project folder: never part of a bundle."""
    return p.is_dir() and ((p / "auth.json").exists() or (p / "history" / "index.jsonl").exists() or (p / "overrides").is_dir()
                           or (p / "events.json").exists())


def copy_project(project: Path, dst: Path, b: dict, shared: Path, extra: list[str]) -> dict[str, str]:
    """project/ of the bundle, and in `shared` the plugins from outside the project. Returns
    the instances: name -> plugin."""
    dst.mkdir(parents=True)
    for p in project.iterdir():
        if p.name in ("plugins", "packages", "snapshots", "project.json") or is_machine_dir(p) \
                or re.fullmatch(r"_results_.*\.json", p.name):
            continue
        if p.name in ("instances", "assets"):   # the project's data: all of it
            shutil.copytree(p, dst / p.name, ignore=shutil.ignore_patterns("instance.json.removed") if p.name == "instances" else None)
        elif not is_dev(p):
            copy_clean(p, dst / p.name) if p.is_dir() else shutil.copy2(p, dst / p.name)
    instances = {}
    for f in sorted((project / "instances").glob("*/instance.json")):
        instances[f.parent.name] = str(read_json(f).get("plugin") or "")
    for d in sorted((dst / "instances").glob("*")) if (dst / "instances").is_dir() else []:
        if d.name not in instances:
            shutil.rmtree(d)                    # a removed instance left its folder

    refs, done = {}, set()
    for src in sorted((project / "packages").glob("*")) if (project / "packages").is_dir() else []:
        if (src / "package.json").is_file():
            copy_package(src, dst / "packages" / src.name, b["plugins"])
        elif (src / "plugin.json").is_file():
            name = read_json(src / "plugin.json")["name"]
            copy_plugin(b["plugins"].get(name), src, dst / "packages" / src.name)
    used = {p for p in instances.values()} | set(extra)
    for name, p in sorted(b["plugins"].items()):
        src = plugin_source(Path(p["folder"])) if Path(p["folder"]).is_dir() else None
        # A capability provider that `--autoload-lib` may bring up is wanted without an instance.
        auto = src and read_json(src / "plugin.json").get("autoload") is True
        if not src or not (name in used or auto):
            continue
        pkg = package_of(src)
        if pkg and pkg.resolve().is_relative_to((project / "packages").resolve()):
            continue
        if src.resolve().is_relative_to(project.resolve()) or p.get("origin") == "project":
            copy_plugin(p, src, dst / "plugins" / src.name)
            refs[name] = {"path": src.name}
        elif pkg:
            if pkg not in done: copy_package(pkg, shared / pkg.name, b["plugins"])
            done.add(pkg)
        else:
            copy_plugin(p, src, shared / src.name)
    if missing := sorted(p for p in used if p not in b["plugins"]):
        raise ExportError(f"plugins not found: {', '.join(missing)}")
    # The plets those plugins name (docs/reference/plet-host.md).
    for m in [*shared.glob("**/plugin.json"), *(dst / "plugins").glob("**/plugin.json"), *(dst / "packages").glob("**/plugin.json")]:
        for plet in read_json(m).get("pluginlets") or []:
            src = REPO / "toolbox" / "pluginlets" / str(plet)
            if src.is_dir() and not (shared / "pluginlets" / str(plet)).exists():
                copy_clean(src, shared / "pluginlets" / str(plet))

    pj = {k: v for k, v in read_json(project / "project.json").items() if k not in BUILD_KEYS}
    pj["script"] = "script.dll"           # the backend loads the .dll directly
    if refs: pj["plugins"] = refs
    write_json(dst / "project.json", pj)
    shutil.copy2(b["script_dll"], dst / "script.dll")
    return instances


def encode_assets(project: Path, config: dict | None, encoder: str, encoding: str) -> dict:
    """Run the project's own encoder over each asset that a def names."""
    out = {}
    want = {a["sha256"] for a in (config or {}).get("assets") or []}
    argv = [x.strip('"') for x in shlex.split(encoder, posix=False)]
    for f in sorted(p for p in (project / "assets").rglob("*") if p.is_file()):
        plain = sha256(f)
        if plain not in want:
            continue
        tmp = f.with_name(f.name + ".enc")
        r = subprocess.run([*argv, str(f), str(tmp)], capture_output=True, text=True)
        if r.returncode or not tmp.is_file():
            raise ExportError(f"the asset encoder failed on {f.name}: {(r.stderr or r.stdout).strip()[-300:]}")
        size = f.stat().st_size
        os.chmod(f, stat.S_IWRITE)
        os.replace(tmp, f)
        if sha256(f) != plain:
            out["project/" + f.relative_to(project).as_posix()] = {"sha256": plain, "size": size, "encoding": encoding}
    return out


def live_generations(url: str, config: dict | None) -> dict:
    """What the running dev backend calls the config that was exported. Reads only."""
    from xinsp2 import Client
    c = Client(url=url, timeout=20); c.connect()
    try:
        flows = {w["name"]: {"wf_gen": w.get("wf_gen"), "script_generation": w.get("script_generation")}
                 for w in c.call("list_workflows")["workflows"]}
        differs = []
        for t in (config or {}).get("targets") or []:
            if t["name"].startswith(("$", "@")): continue
            try:
                if c.call("get_instance_def", {"name": t["name"]}) != t["def"]: differs.append(t["name"])
            except Exception: differs.append(t["name"])
        return {"boot_id": c.call("get_health").get("boot_id"), "workflows": flows, "differs": differs}
    finally:
        c.close()


def write_manifest(out: Path, project: Path, b: dict, instances: dict, encoded: dict, cut_from, created: str) -> dict:
    files = {p.relative_to(out).as_posix(): sha256(p) for p in sorted(out.rglob("*")) if p.is_file()}
    cfg = b["config"] or {}
    abi = int(re.search(r"#define\s+XI_ABI_VERSION\s+(\d+)", (REPO / "backend/include/xi/xi_abi.h").read_text(encoding="utf-8"))[1])
    provides = {n for p in [*out.glob("plugins/**/plugin.json"), *out.glob("project/**/plugin.json")]
                if (m := read_json(p)).get("name") in set(instances.values())
                for n in [*(x.split("@")[0] for x in m.get("provides") or []), *(c.get("name") for c in (m.get("manifest") or {}).get("capabilities") or [])]}
    m = {
        "schema": SCHEMA, "name": read_json(project / "project.json").get("name") or project.name, "created": created,
        "abi": abi,
        "backend": {"version": b["version"]["version"], "commit": b["version"]["commit"], "ws_protocol": b["version"]["abi"]},
        "script": {"dll": "project/script.dll", "main": b["script"], "source_hash": (cfg.get("script") or {}).get("source_hash")},
        "config": {"targets": [{k: t[k] for k in ("name", "plugin", "hash")} for t in cfg.get("targets") or []],
                   "assets": [{k: a[k] for k in ("name", "sha256", "size")} for a in cfg.get("assets") or []]},
        "cut_from": cut_from,
        "project": {k: v for k, v in read_json(out / "project" / "project.json").items() if k not in ("params", "instances", "schema")},
        "instances": instances,
        "hooks": {"license": "xi.license.check" in provides},
        "encoded": encoded,
        "files": files,
    }
    if encoded and "xi.asset.decode" not in provides:
        raise ExportError("--asset-encoder, but no instance of the project provides xi.asset.decode (plugin.json provides)")
    m["id"] = hashlib.sha256(json.dumps(m, sort_keys=True).encode()).hexdigest()[:32]
    write_json(out / "deploy.json", m)
    return m


def export(project: Path, out: Path, *, fps: int = 0, port: int = 0, plugin_dirs=(), with_plugins=(), live: str | None = None,
           encoder: str | None = None, encoding: str = "") -> dict:
    if out == project or out.is_relative_to(project) or project.is_relative_to(out):
        raise ExportError("the bundle must be outside the project folder")
    if out.exists() and any(out.iterdir()) and not (out / "deploy.json").exists() and not (out / "fe.json").exists():
        raise ExportError(f"{out} is not empty and not a bundle; nothing was deleted")
    # 1. Compile script + plugins on the dev box.
    b = build(project, port or free_port(), list(plugin_dirs))
    try:
        cut_from = live_generations(live, b["config"]) if live else None
        if cut_from and cut_from["differs"]:
            log(f"WARNING: the live backend runs another def (unsaved, or a machine override) of: {', '.join(cut_from['differs'])}")
        # 2. Assemble the bundle.
        remove_tree(out)
        (out / "bin").mkdir(parents=True)
        (out / "plugins").mkdir()
        for e in EXES: shutil.copy2(RELEASE / e, out / "bin" / e)
        for f in RELEASE.glob("*.dll"):
            if RUNTIME_DLL.match(f.name) and not DEBUG_DLL.match(f.name): shutil.copy2(f, out / "bin" / f.name)
        # VC++ redist (so the target needs nothing installed).
        sys32 = Path(os.environ.get("SystemRoot", r"C:\Windows")) / "System32"
        if missing := [d for d in VC_REDIST if not (sys32 / d).exists()]:
            log(f"WARNING: VC++ redist not found, target needs it installed: {missing}")
        for d in VC_REDIST:
            if d not in missing: shutil.copy2(sys32 / d, out / "bin" / d)

        instances = copy_project(project, out / "project", b, out / "plugins", list(with_plugins))
        encoded = encode_assets(out / "project", b["config"], encoder, encoding) if encoder else {}

        # hmi/: static artifact (the dashboard travels in the project; BE serves it).
        copy_clean(HMI, out / "hmi", skip=lambda p: p.parent == HMI and (p.name in ("demo", "serve.mjs") or p.suffix in (".json", ".md")))

        # fe.json + run.bat + README.
        write_json(out / "fe.json", {"project": "./project", "autostart_fps": fps, "be_log": "./be.log",
                                     "be_args": ["--mode=production"]})
        (out / "run.bat").write_text(
            "@echo off\r\n"
            "set HERE=%~dp0\r\n"
            'start "" "%HERE%bin\\xinsp-fe.exe" --project="%HERE%project" '
            f'--autostart-fps={fps} --be-arg=--mode=production --be-log="%HERE%be.log"\r\n'
            'echo xInsp2 started. Open the HMI in a browser:\r\n'
            '  echo   file:///%HERE%hmi/index.html?ws=ws://127.0.0.1:7823/\r\n',
            encoding="utf-8", newline="")
        (out / "README.txt").write_text(
            "xInsp2 deployment bundle (no toolchain needed on this machine).\r\n\r\n"
            "Run:  double-click run.bat  (starts FE -> backend -> comms).\r\n"
            "HMI:  open  hmi\\index.html?ws=ws://127.0.0.1:7823/  in Edge/Chrome\r\n"
            "      (kiosk: msedge --kiosk --app=file:///.../hmi/index.html?ws=ws://127.0.0.1:7823/).\r\n\r\n"
            "Every output is off until somebody enables it on this machine.\r\n"
            "Requires: Windows x64. VC++ runtime DLLs are bundled in bin\\.\r\n"
            "The backend checks every file against deploy.json when it starts. It refuses to run\r\n"
            "when one is missing or changed: copy the folder again. Values, defs and assets may be\r\n"
            "changed later through the HMI; the program only with a new bundle.\r\n",
            encoding="utf-8", newline="")
        created = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
        m = write_manifest(out, project, b, instances, encoded, cut_from, created)
    finally:
        remove_tree(b["iso"])
    log(f"bundle ready: {out}  ({len(m['files'])} files, id {m['id'][:12]})")
    return m


def main() -> int:
    argv = sys.argv[1:]
    args = [a for a in argv if not a.startswith("--")]
    opts: dict[str, list] = {}
    for a in argv:
        if a.startswith("--"):
            k, _, v = a.partition("=")
            opts.setdefault(k, []).append(v)
    known = {"--fps", "--port", "--plugins-dir", "--with-plugin", "--live", "--asset-encoder", "--encoding", "--verify"}
    one = lambda k, d="": opts.get(k, [d])[-1]
    if os.name != "nt":
        log("Windows-only (MSVC bundle)"); return 0
    if len(args) != 2 or set(opts) - known:
        print(__doc__)
        if set(opts) - known: log(f"unknown options: {', '.join(sorted(set(opts) - known))}")
        return 2
    if not BACKEND.exists():
        log(f"backend not built: {BACKEND}"); return 1
    project, out = Path(args[0]).resolve(), Path(args[1]).resolve()
    if not (project / "project.json").exists():
        log(f"no project.json in {project}"); return 1
    try:
        export(project, out, fps=int(one("--fps") or 0), port=int(one("--port") or 0), plugin_dirs=opts.get("--plugins-dir", []),
               with_plugins=opts.get("--with-plugin", []), live=one("--live") or None,
               encoder=one("--asset-encoder") or None, encoding=one("--encoding"))
    except ExportError as e:
        log(f"ERROR: {e}"); return 1
    if one("--verify"):
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import verify_bundle
        rc = verify_bundle.main([str(out), "--project", str(project), "--testset", one("--verify"),
                                 *(f"--plugins-dir={d}" for d in opts.get("--plugins-dir", []))])
        if rc: return rc
    log("copy the whole folder to the target PC and run run.bat.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
