#!/usr/bin/env python3
"""Find native DLL conflicts between plugin folders.

Plugins share one process, and Windows keeps one module per DLL base name there for
dependencies resolved by name. Two plugins that bring different builds of
onnxruntime.dll therefore both run on whichever loads first. This scans plugin
folders (and their build/) for bundled DLLs, adds plugin.json "native_deps", and
reports every base name with more than one version or content hash.

    python tools/native_dll_lint.py <plugins dir or plugin folder> ...

Exits 1 on a conflict, 2 when no plugin.json is found. Bundled DLLs that the plugin
does not declare are printed as notes and do not affect the exit code.
"""
import argparse
from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
import struct
import sys

IGNORE = {".git", "node_modules", "build", "vendor", "third_party"}
FIXED_INFO = struct.pack("<II", 0xFEEF04BD, 0x00010000)  # VS_FIXEDFILEINFO signature + struct version


@dataclass(frozen=True)
class Use:
    plugin: str
    base: str      # lower-case DLL file name
    version: str   # "" = unknown
    digest: str    # "" = declared only
    where: str


def pe_version(data):
    """File version from a DLL's version resource, "" when it has none.

    Finds the fixed-info record by its signature, so it needs no Windows API."""
    at = data.find(FIXED_INFO)
    if at < 0 or at + 16 > len(data):
        return ""
    high, low = struct.unpack_from("<II", data, at + 8)
    return f"{high >> 16}.{high & 0xFFFF}.{low >> 16}.{low & 0xFFFF}"


def base_name(name):
    name = name.lower()
    return name if name.endswith(".dll") else name + ".dll"


def plugin_stem(base):
    """foo_v12.dll -> foo: rebuilds of one source plugin, not a dependency."""
    return re.sub(r"_v\d+$", "", base.rsplit(".", 1)[0])


def version_matches(declared, actual):
    """Whole leading components: 1.17 accepts 1.17.1.0, not 1.170.0.0."""
    return not declared or (actual + ".").startswith(declared + ".")


def compatible(a, b):
    if a.digest and b.digest:
        return a.digest == b.digest
    return version_matches(a.version, b.version) or version_matches(b.version, a.version)


def find_plugins(root):
    """Plugin folders at or below root, including package and project layouts."""
    if (root / "plugin.json").is_file():
        yield root
    for child in sorted(p for p in root.iterdir() if p.is_dir() and p.name not in IGNORE):
        yield from find_plugins(child)


def scan_plugin(folder):
    """The DLLs one plugin brings or declares."""
    doc = json.loads((folder / "plugin.json").read_text(encoding="utf-8-sig"))
    name = doc.get("name") or folder.name
    own = {plugin_stem(base_name(doc.get("dll") or name)), plugin_stem(base_name(name))}
    uses = []
    # The host loads the plugin DLL from its folder or from build/, and Windows
    # looks for dependencies beside it.
    for place in (folder, folder / "build"):
        for path in sorted(place.iterdir()) if place.is_dir() else ():
            base = path.name.lower()
            if path.suffix.lower() != ".dll" or not path.is_file() or plugin_stem(base) in own:
                continue
            data = path.read_bytes()
            uses.append(Use(name, base, pe_version(data), hashlib.sha256(data).hexdigest(), str(path)))
    for dep in doc.get("native_deps", []):
        uses.append(Use(name, base_name(dep["name"]), dep.get("version", ""), "",
                        f"{folder / 'plugin.json'} native_deps"))
    return uses


def find_conflicts(uses):
    """{base name: uses} for every name whose uses do not all agree."""
    by_name = {}
    for use in uses:
        by_name.setdefault(use.base, []).append(use)
    return {base: group for base, group in sorted(by_name.items())
            if any(not compatible(a, b) for i, a in enumerate(group) for b in group[i + 1:])}


def undeclared(uses):
    declared = {(u.plugin, u.base) for u in uses if not u.digest}
    return [u for u in uses if u.digest and (u.plugin, u.base) not in declared]


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("roots", nargs="+", type=Path)
    args = parser.parse_args(argv)
    folders = {}
    for root in args.roots:
        if not root.is_dir():
            parser.error(f"not a folder: {root}")
        for folder in find_plugins(root):
            folders.setdefault(folder.resolve(), folder)
    if not folders:
        print("no plugin.json found")
        return 2
    uses, broken = [], 0
    for folder in folders.values():
        try:
            uses += scan_plugin(folder)
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
            print(f"{folder}: cannot read plugin: {exc!r}")
            broken += 1
    conflicts = find_conflicts(uses)
    for base, group in conflicts.items():
        print(f"CONFLICT {base}: one process loads only one of these")
        for use in group:
            digest = f" sha256 {use.digest[:12]}" if use.digest else ""
            print(f"  {use.plugin}: {use.version or '(no version)'}{digest}  {use.where}")
    for use in undeclared(uses):
        print(f"note: {use.plugin} bundles {use.base} {use.version or '(no version)'} "
              f"without a native_deps entry")
    print(f"{len(folders)} plugin(s), {len(conflicts)} conflict(s)")
    return int(bool(conflicts or broken))


if __name__ == "__main__":
    sys.exit(main())
