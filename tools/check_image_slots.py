"""Reject the xi.pack@1 image slots and the host compress_image field deleted at
ABI v13, including C++ samples in docs."""
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
FROZEN = {
    "backend/include/xi/xi_abi.h",
    "tools/check_image_slots.py",
    "backend/include/xi/xi_abi.hpp",
    "backend/include/xi/xi_pack_abi.hpp",
    "backend/tests/test_abi_freeze.cpp",
    "docs/reference/c-abi.md",  # frozen vtable listing
    "docs/guides/upgrade.md",   # v12 -> v13 before/after snippets
}
SOURCE = {".c", ".cc", ".cpp", ".cxx", ".h", ".hpp", ".hxx", ".inl", ".inc",
          ".mjs", ".cjs", ".js", ".ts", ".py", ".in", ".tmpl", ".ipp", ".tsx", ".jsx"}
BANNED = re.compile(
    r"\bbuilder_(?:add|adopt)_image\b|\bget_image\s*(?:<[^>]*>)?\s*\("
    r"|->\s*compress_image\b"
)
PLUGIN = re.compile(r"\b(?:in|out)\.image\s*\(|\.adopt_image\s*\(")


def main():
    files = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=ROOT).decode("utf-8").split("\0")
    errors = 0
    for name in files:
        path = ROOT / name
        if name in FROZEN:
            continue
        example = name == "README.md" or name.startswith(
            ("docs/guides/", "docs/reference/", "docs/internals/", "sdk/", "toolbox/"))
        if path.suffix not in SOURCE and not (example and path.suffix in {".md", ".html"}):
            continue
        if not path.is_file():
            continue
        data = path.read_bytes()
        if not any(t in data for t in (b"_image", b".image")):
            continue
        source = data.decode("utf-8", errors="replace")
        # Preserve the two public C++ script declarations, now implemented on @4.
        if name == "backend/include/xi/xi_use.hpp":
            source = re.sub(r"std::optional<ScriptPackImage> get_image\((?:const char\* key)?\) const \{", "", source)
        # The plugin lint's negative test embeds deliberately invalid C++.
        patterns = [BANNED] if name == "tools/test_xi_plugin_lint.py" else [BANNED, PLUGIN]
        for hit in (match for pattern in patterns for match in pattern.finditer(source)):
            line = source.count("\n", 0, hit.start()) + 1
            print(f"{name}:{line}: use xi.pack@4 blobs or xi.preview@1 ({hit.group()})")
            errors += 1
    return int(errors != 0)


if __name__ == "__main__":
    raise SystemExit(main())
