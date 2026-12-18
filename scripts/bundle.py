#!/usr/bin/env python3
"""Build a single-file standalone copy of FERROUS.

Inlines every local stylesheet and classic script referenced by ferrous.html
into dist/ferrous.standalone.html, using only the Python standard library.
The result opens straight from the filesystem with no server and no assets.

Usage:
    python3 scripts/bundle.py [output.html]
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "dist" / "ferrous.standalone.html"

CSS_LINK = re.compile(r'<link rel="stylesheet" href="([^"]+)">')
SCRIPT_TAG = re.compile(r'<script defer src="([^"]+)"></script>')


def read_asset(relative_path: str) -> str:
    path = (ROOT / relative_path).resolve()
    if ROOT not in path.parents:
        raise ValueError(f"asset escapes the project root: {relative_path}")
    return path.read_text(encoding="utf-8")


def build_html() -> str:
    source = (ROOT / "ferrous.html").read_text(encoding="utf-8")

    def inline_css(match: re.Match) -> str:
        ref = match.group(1)
        css = read_asset(ref)
        if "</style" in css.lower():
            raise ValueError(f"{ref} contains a closing style tag")
        return f'<style data-source="{ref}">\n{css}\n</style>'

    def inline_js(match: re.Match) -> str:
        ref = match.group(1)
        script = read_asset(ref)
        if "</script" in script.lower():
            raise ValueError(f"{ref} contains a closing script tag")
        return f'<script data-source="{ref}">\n{script}\n</script>'

    html = CSS_LINK.sub(inline_css, source)
    html = SCRIPT_TAG.sub(inline_js, html)

    leftovers = re.findall(r'(?:href|src)="((?:css|js)/[^"]+)"', html)
    if leftovers:
        raise ValueError("unresolved local references: " + ", ".join(leftovers))
    return html


def main() -> int:
    output = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_OUT
    html = build_html()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")
    print(f"Built {output} ({len(html.encode('utf-8')):,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
