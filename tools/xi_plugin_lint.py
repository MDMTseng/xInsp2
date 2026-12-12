#!/usr/bin/env python3
"""Advisory checks for toolbox plugin conventions v1. No SDK or build needed."""
import argparse
import json
import os
from pathlib import Path
import re
import sys

CONTRACT = re.compile(r"xi\.[a-z][a-z0-9_.-]*/[1-9][0-9]*")
NATIVE = {".cpp", ".cc", ".cxx", ".h", ".hpp", ".c", ".hh", ".inl"}
WEB = {".js", ".mjs", ".ts", ".html", ".svelte", ".tsx", ".jsx"}
IGNORE = {"build", "vendor", "node_modules", "dist", "third_party", ".git"}
LEGACY = re.compile(r"\b(?:xi::Record\b|XI_PACK_TAG_IMAGE\b|in\s*\.\s*image\s*\()")


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def schema(doc):
    if not isinstance(doc, dict):
        yield "", "expected a plugin object"
        return
    for key in ("name", "description", "dll", "factory"):
        if not nonempty(doc.get(key)):
            yield key, f"{key} must be a non-empty string"
    if not isinstance(doc.get("has_ui"), bool):
        yield "has_ui", "has_ui must be boolean"
    if "json_fallback" in doc:
        yield "json_fallback", "remove obsolete json_fallback"
    if "contributes" in doc and not isinstance(doc["contributes"], dict):
        yield "contributes", "contributes must be an object"
    manifest = doc.get("manifest")
    if not isinstance(manifest, dict):
        yield "manifest", "manifest must be an object with inputs and outputs"
    else:
        for key in ("inputs", "outputs"):
            items = manifest.get(key)
            if not isinstance(items, list):
                yield key, f"manifest.{key} must be an array"
                continue
            for i, item in enumerate(items):
                if not isinstance(item, dict) or not all(nonempty(item.get(k)) for k in ("key", "type")):
                    yield key, f"manifest.{key}[{i}] needs non-empty key and type strings"
    if "contracts" in doc:
        contracts = doc["contracts"]
        if not isinstance(contracts, dict) or set(contracts) != {"produces", "consumes"}:
            yield "contracts", "contracts needs produces and consumes arrays"
        else:
            for key, names in contracts.items():
                if not isinstance(names, list) or not all(
                    isinstance(n, str) and CONTRACT.fullmatch(n) for n in names
                ):
                    yield key, f"contracts.{key} must list xi.<name>/<major> strings"


def lint_manifest(path):
    source = path.read_text(encoding="utf-8-sig")
    try:
        doc = json.loads(source)
    except json.JSONDecodeError as exc:
        yield exc.lineno, exc.msg
        return
    for key, msg in schema(doc):
        match = re.search(r'"' + key + r'"\s*:', source)
        yield source.count("\n", 0, match.start()) + 1 if match else 1, msg


def lint_source(path):
    web = path.suffix in WEB
    if web and "ui" not in path.parts:
        return
    if not web and path.suffix not in NATIVE:
        return
    source = path.read_text(encoding="utf-8-sig")
    # Keep line numbers and quoted command names while stripping comments.
    source = re.sub(r'"(?:\\.|[^"\\])*"|//[^\n]*|/\*.*?\*/',
                    lambda m: m[0] if m[0].startswith('"') else "\n" * m[0].count("\n"),
                    source, flags=re.S)
    depth = 0
    preview = None
    for number, line in enumerate(source.splitlines(), 1):
        if web:
            if re.search(r"\bsetInterval\s*\(", line):
                yield number, "setInterval polling in ui/"
            continue
        for match in LEGACY.finditer(line):
            yield number, f"legacy pack API {match[0]}"
        # Track the handler's brace depth, including nested conditionals.
        for token in re.findall(r"\bget_preview\b|\bimencode\s*\(|[{};]", line):
            if token == "get_preview":
                preview = depth
            elif token == "{":
                depth += 1
            elif token == "}":
                depth -= 1
                if preview is not None and depth <= preview:
                    preview = None
            elif token == ";":
                if preview == depth:
                    preview = None
            elif preview is not None:
                yield number, "imencode inside get_preview"


def lint(root):
    manifests = sorted(root.glob("*/plugin.json"))
    if (root / "plugin.json").is_file():
        manifests = [root / "plugin.json"]
    if not manifests:
        yield root, 1, "no plugin.json found"
    for manifest in manifests:
        for folder, dirs, files in os.walk(manifest.parent):
            dirs[:] = sorted(set(dirs) - IGNORE)
            for name in sorted(files):
                path = Path(folder) / name
                check = lint_manifest if path == manifest else lint_source
                try:
                    for line, message in check(path):
                        yield path, line, message
                except (OSError, UnicodeError) as exc:
                    yield path, 1, str(exc)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", type=Path, default=Path(__file__).resolve().parents[1] / "toolbox")
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    count = 0
    for path, line, message in lint(args.root):
        print(f"{path}:{line}: warning: {message}")
        count += 1
    print(f"{count} warning(s)")
    return int(args.strict and count > 0)


if __name__ == "__main__":
    sys.exit(main())
