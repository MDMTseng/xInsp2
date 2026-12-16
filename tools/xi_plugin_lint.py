#!/usr/bin/env python3
"""Advisory checks for packages and toolbox plugin conventions v1. No build or dependencies needed."""
import argparse
import difflib
import json
import os
from pathlib import Path
import re
import sys

SCHEMA_PATH = Path(__file__).resolve().parents[1] / "sdk" / "plugin.schema.json"
JSON_TYPES = {"object": dict, "array": list, "string": str, "boolean": bool}
SCHEMA_KEYWORDS = {
    "$schema", "$defs", "title", "description", "default", "$ref", "type",
    "oneOf", "anyOf", "enum", "const", "minimum", "minLength", "pattern",
    "required", "properties", "patternProperties", "additionalProperties", "items", "uniqueItems",
}
NATIVE = {".cpp", ".cc", ".cxx", ".h", ".hpp", ".c", ".hh", ".inl"}
WEB = {".js", ".mjs", ".ts", ".html", ".svelte", ".tsx", ".jsx"}
IGNORE = {"build", "vendor", "node_modules", "dist", "third_party", ".git"}
LEGACY = re.compile(r"\b(?:xi::Record\b|XI_PACK_TAG_IMAGE\b|in\s*\.\s*image\s*\()")


def validate(value, rule, definitions, path="$"):
    """Yield errors for the JSON Schema subset used by the SDK manifests."""
    if rule is False:
        yield path, "is not allowed"
        return
    if rule is True:
        return
    if unsupported := rule.keys() - SCHEMA_KEYWORDS:
        raise ValueError(f"unsupported schema keywords: {', '.join(sorted(unsupported))}")

    kind = rule.get("type")
    if kind == "integer":
        matches_type = type(value) is int or (type(value) is float and value.is_integer())
    else:
        matches_type = kind is None or type(value) is JSON_TYPES[kind]
    if not matches_type:
        yield path, f"must be of type {kind}"
        return

    if "$ref" in rule:
        # Draft 2020-12 applies sibling keywords as well as the referenced rule.
        name = rule["$ref"].removeprefix("#/$defs/")
        yield from validate(value, definitions[name], definitions, path)

    if "oneOf" in rule:
        matches = sum(next(validate(value, option, definitions), None) is None
                      for option in rule["oneOf"])
        if matches != 1:
            yield path, "must match exactly one schema alternative"
    if "anyOf" in rule and not any(
        next(validate(value, option, definitions), None) is None for option in rule["anyOf"]
    ):
        yield path, "must match at least one schema alternative"

    if "enum" in rule and value not in rule["enum"]:
        yield path, f"must be one of {rule['enum']}"
    if "const" in rule and value != rule["const"]:
        yield path, f"must be {rule['const']!r}"
    if type(value) in (int, float) and "minimum" in rule and value < rule["minimum"]:
        yield path, f"must be at least {rule['minimum']}"
    if isinstance(value, str):
        if "minLength" in rule and len(value) < rule["minLength"]:
            yield path, f"must have at least {rule['minLength']} character(s)"
        if "pattern" in rule and not re.search(rule["pattern"], value):
            yield path, f"must match {rule['pattern']!r}"

    if isinstance(value, dict):
        for key in rule.get("required", ()):
            if key not in value:
                yield f"{path}.{key}", "is required"
        properties = rule.get("properties", {})
        patterns = rule.get("patternProperties", {})
        for key, item in value.items():
            rules = [properties[key]] if key in properties else []
            rules += [sub for pattern, sub in patterns.items() if re.search(pattern, key)]
            for sub in rules:
                yield from validate(item, sub, definitions, f"{path}.{key}")
            if not rules and rule.get("additionalProperties") is False:
                near = difflib.get_close_matches(key, [k for k, v in properties.items() if v is not False], 1)
                yield f"{path}.{key}", "is not allowed" + (f" (did you mean '{near[0]}'?)" if near else "")
    if isinstance(value, list) and rule.get("uniqueItems"):
        seen = set()
        for index, item in enumerate(value):
            marker = json.dumps(item, sort_keys=True)
            if marker in seen:
                yield f"{path}[{index}]", "duplicates an earlier item"
            seen.add(marker)
    if isinstance(value, list) and "items" in rule:
        for index, item in enumerate(value):
            yield from validate(item, rule["items"], definitions, f"{path}[{index}]")


def lint_manifest(path, schema):
    source = path.read_text(encoding="utf-8-sig")
    try:
        doc = json.loads(source)
    except json.JSONDecodeError as exc:
        yield exc.lineno, exc.msg
        return
    for field, msg in validate(doc, schema, schema.get("$defs", {})):
        top_level = re.match(r"\$\.([^.\[]+)", field)
        key = top_level[1] if top_level else ""
        match = re.search(re.escape(json.dumps(key)) + r"\s*:", source)
        line = source.count("\n", 0, match.start()) + 1 if match else 1
        yield line, f"{field} {msg}"
    if path.name != "plugin.json":
        return
    # Plugin conventions "Switches": what turns a switch on by itself is the machine's.
    manifest = doc.get("manifest") if isinstance(doc, dict) else None
    output = isinstance(manifest, dict) and manifest.get("switch") == "output" or mentions(path.parent, r"\bauto_enable\b|\bOutputSwitch\b")
    source = mentions(path.parent, r"\bauto_start\b")
    for kind, key, used in (("an output", "auto_enable", output), ("a source", "auto_start", source)):
        if used and key not in (doc.get("machine_only") or []):
            yield 1, f"{kind} with {key} must declare it machine_only"
        if used and "switched_off" not in ((manifest if isinstance(manifest, dict) else {}).get("sticky") or []):
            yield 1, f"{kind} with {key} must name switched_off in manifest.sticky: else a reload switches it on again"


def mentions(folder, pattern):
    for path in [*folder.glob("*"), *folder.glob("src/*")]:
        if path.suffix in NATIVE and re.search(pattern, path.read_text(encoding="utf-8-sig", errors="replace")):
            return True
    return False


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


def inside(root, rel):
    """The path of `rel` in folder `root`, or None when it leads out of it."""
    if "\0" in rel or Path(rel).anchor:
        return None
    target = root / rel
    return target if target.resolve().is_relative_to(root.resolve()) else None


def lint_plet(folder):
    """One plet folder of a package: pluginlet.json and the files it names."""
    path = folder / "pluginlet.json"
    if not path.is_file():
        yield folder, 1, "missing pluginlet.json"
        return
    schema = json.loads(SCHEMA_PATH.with_name("pluginlet.schema.json").read_text(encoding="utf-8"))
    errors = list(lint_manifest(path, schema))
    for line, message in errors:
        yield path, line, message
    if errors:
        return
    doc = json.loads(path.read_text(encoding="utf-8-sig"))
    source = doc.get("build", {}).get("ui", {})
    for rel in [source["entry"], *source.get("widgets", [])] if source else []:
        target = inside(folder, rel)
        if target is None:
            yield path, 1, f"build.ui: path must stay inside the plet: {rel}"
        elif not target.is_file():
            yield path, 1, f"build.ui: missing file {rel}"
    artifact = doc.get("ui", {}).get("artifact")
    if artifact is None:
        if source or "ui" in doc.get("halves", {}):
            yield path, 1, "clients cannot load this UI: a plet in a package needs ui.artifact"
        return
    if "pletApi" not in doc:
        yield path, 1, 'ui.artifact needs pletApi (the xi.plet-host versions it runs on, e.g. "^1.0")'
    target = inside(folder, artifact)
    if target is None:
        yield path, 1, f"ui.artifact must stay inside the plet: {artifact}"
    elif not target.is_file():
        yield path, 1, f"ui.artifact {artifact} does not exist; build it with ui-components/scripts/build-plet.mjs"
    else:
        code = target.read_text(encoding="utf-8-sig")
        if not re.search(r"\bexport\b[^;]*\bmount\b", code):
            yield target, 1, "does not export mount(el, ctx)"
        if match := re.search(r"^\s*import\b[^;(]*[\"']([^\"']+)[\"']", code, re.M):
            yield target, code.count("\n", 0, match.start(1)) + 1, f"is not self-contained: it imports {match[1]}"


def lint_package(root):
    path = root / "package.json"
    schema = json.loads(SCHEMA_PATH.with_name("package.schema.json").read_text(encoding="utf-8"))
    try:
        errors = list(lint_manifest(path, schema))
        if errors:
            for line, message in errors:
                yield path, line, message
            return
        doc = json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, UnicodeError) as exc:
        yield path, 1, str(exc)
        return
    for key in ("plugins", "plets", "assets"):
        for rel in doc.get(key, []):
            target = inside(root, rel)
            if target is None:
                yield path, 1, f"{key}: path must stay inside the package: {rel}"
            elif not target.exists():
                yield path, 1, f"{key}: missing path {rel}"
            elif key == "plugins":
                if not (target / "plugin.json").is_file():
                    yield path, 1, f"missing {rel}/plugin.json"
                else:
                    yield from lint_plugins(target)
            elif key == "plets":
                yield from lint_plet(target)

    contracts = doc.get("contracts", {})
    for contract in sorted(set(contracts.get("produces", []) + contracts.get("consumes", []))):
        name = contract.split("/")[0].removeprefix("xi.")
        folders = (root / "contracts", SCHEMA_PATH.parents[1] / "docs" / "contracts")
        if not any((folder / f"{name}.md").is_file() for folder in folders):
            yield path, 1, f"missing contract docs for {contract} (contracts/{name}.md)"


def lint(root):
    if (root / "package.json").is_file():
        yield from lint_package(root)
    else:
        yield from lint_plugins(root)


def lint_plugins(root):
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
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
                try:
                    warnings = lint_manifest(path, schema) if name == "plugin.json" else lint_source(path)
                    for line, message in warnings:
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
