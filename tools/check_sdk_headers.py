#!/usr/bin/env python3
"""Check sdk/headers.json, the audience of every header in backend/include/xi.

Fails when
  * a header is missing from the manifest, listed twice, or no longer exists;
  * a plugin-, script- or shared-facing header includes a header outside its
    audience (a core-only one above all);
  * an SDK template or example source includes a core-only or script-only header.
    Their tests/ folders are exempt: a test plays the host.
"""
import argparse
import json
from pathlib import Path
import re
import sys

REPO = Path(__file__).resolve().parents[1]
AUDIENCES = ("shared", "plugin", "script", "core")
MAY_INCLUDE = {
    "shared": {"shared"},
    "plugin": {"shared", "plugin"},
    "script": {"shared", "script"},
    "core": set(AUDIENCES),
}
INCLUDE = re.compile(r'^[ \t]*#[ \t]*include[ \t]*[<"](?:xi/)?(xi[\w.]*\.h(?:pp)?)[>"]', re.M)
SOURCES = {".cpp", ".cc", ".cxx", ".c", ".hpp", ".h"}


def includes(path):
    text = path.read_text(encoding="utf-8-sig")
    for match in INCLUDE.finditer(text):
        yield text.count("\n", 0, match.start()) + 1, match[1]


def check(repo):
    """Yield one message per problem."""
    manifest = json.loads((repo / "sdk" / "headers.json").read_text(encoding="utf-8"))
    folder = repo / "backend" / "include" / "xi"
    audience = {}
    for kind in AUDIENCES:
        for name in manifest[kind]:
            if name in audience:
                yield f"sdk/headers.json: {name} is listed twice ({audience[name]}, {kind})"
            audience[name] = kind
    present = {p.name for p in folder.iterdir() if p.suffix in SOURCES}
    for name in sorted(present - audience.keys()):
        yield f"sdk/headers.json: {name} has no audience; add it to one of {', '.join(AUDIENCES)}"
    for name in sorted(audience.keys() - present):
        yield f"sdk/headers.json: {name} does not exist in backend/include/xi"

    def offending(path, kind):
        for line, name in includes(path):
            if name in audience and audience[name] not in MAY_INCLUDE[kind]:
                yield (f"{path.relative_to(repo).as_posix()}:{line}: {kind}-facing code includes "
                       f"{audience[name]}-only {name}")

    for name in sorted(present & audience.keys()):
        yield from offending(folder / name, audience[name])
    for root in (repo / "sdk" / "templates", repo / "sdk" / "examples"):
        for path in sorted(root.rglob("*")):
            parts = path.relative_to(root).parts
            if path.is_file() and path.suffix in SOURCES and not {"tests", "build"} & set(parts):
                yield from offending(path, "plugin")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--repo", type=Path, default=REPO)
    problems = list(check(parser.parse_args().repo.resolve()))
    for problem in problems:
        print(problem)
    print(f"sdk headers: {len(problems)} problem(s)")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
