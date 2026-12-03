#!/usr/bin/env python3
"""Validate MkDocs docs and generate AI-agent assets (llms.txt, llms-full.txt, mcp-index.json)."""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

BASE_URL = "https://vishveshjoshi89.github.io/UHCR-DOCS/"
ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
MKDOCS_YML = ROOT / "mkdocs.yml"


def parse_nav(mkdocs_text: str) -> list[tuple[str, str, str]]:
    """Return list of (section, title, rel_path) from mkdocs.yml nav."""
    nav_section = mkdocs_text.split("nav:", 1)[1]
    entries: list[tuple[str, str, str]] = []
    current_section = "Core"
    for raw_line in nav_section.splitlines():
        if not raw_line.strip() or raw_line.lstrip().startswith("#"):
            continue
        m_page = re.match(r"^\s*-\s+([^:]+):\s+([a-zA-Z0-9_./-]+\.md)\s*$", raw_line)
        if m_page:
            title, path_str = m_page.group(1).strip(), m_page.group(2).strip()
            sec = current_section if raw_line.startswith("    ") else "Core"
            entries.append((sec, title, path_str))
            continue
        m_sec = re.match(r"^\s{2}-\s+([^:]+):\s*$", raw_line)
        if m_sec:
            current_section = m_sec.group(1).strip()
    return entries


def page_url(rel_path: str) -> str:
    if rel_path == "index.md":
        return BASE_URL
    return f"{BASE_URL}{rel_path.removesuffix('.md')}/"


def extract_title(md_text: str, fallback: str) -> str:
    for line in md_text.splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return fallback


def check_links(entries: list[tuple[str, str, str]]) -> list[str]:
    errors: list[str] = []
    for _, _, rel_path in entries:
        full = DOCS_DIR / rel_path
        if not full.is_file():
            errors.append(f"Missing nav target: docs/{rel_path}")
    for md in sorted(DOCS_DIR.rglob("*.md")):
        text = md.read_text(encoding="utf-8")
        for m in re.finditer(r"\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)", text):
            target = m.group(1)
            if target.startswith("http"):
                continue
            resolved = (md.parent / target).resolve()
            if not resolved.is_file():
                errors.append(f"Broken link in {md.relative_to(ROOT)}: {target}")
    return errors


def generate_assets(entries: list[tuple[str, str, str]]) -> None:
    sections: dict[str, list[tuple[str, str]]] = {}
    index_pages: dict[str, dict[str, str]] = {}
    full_chunks: list[str] = [
        "# UHCR 6.0 Complete Documentation\n\n"
        "> Universal Hardware-Aware Compute Runtime (UHCR 6.0) full documentation corpus.\n"
        f"> Canonical site: {BASE_URL}\n"
    ]

    for sec, title, rel_path in entries:
        sections.setdefault(sec, []).append((title, rel_path))
        content = (DOCS_DIR / rel_path).read_text(encoding="utf-8").strip()
        h1 = extract_title(content, title)
        url = page_url(rel_path)
        index_pages[rel_path] = {
            "section": sec,
            "title": h1,
            "url": url,
            "content": content,
        }
        full_chunks.append(f"\n---\n<!-- page: {rel_path} | url: {url} -->\n\n{content}\n")

    llms_lines = [
        "# UHCR 6.0 Documentation (llms.txt)",
        "",
        "> Universal Hardware-Aware Compute Runtime (UHCR 6.0) — a high-performance, "
        "safety-first Python JIT compiler and hardware-aware compute runtime for x86-64, "
        "AArch64, RISC-V, and CUDA accelerators.",
        "",
        f"- Base URL: {BASE_URL}",
        "- Full Corpus: https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt",
        "- MCP JSON Index: https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json",
        "- Repository: https://github.com/VishveshJoshi89/UHCR",
    ]
    for sec, items in sections.items():
        llms_lines.append("")
        llms_lines.append(f"## {sec}")
        for title, rel_path in items:
            llms_lines.append(f"- [{title}]({page_url(rel_path)})")

    (DOCS_DIR / "llms.txt").write_text("\n".join(llms_lines) + "\n", encoding="utf-8")
    (DOCS_DIR / "llms-full.txt").write_text("\n".join(full_chunks), encoding="utf-8")
    (DOCS_DIR / "mcp-index.json").write_text(
        json.dumps(
            {
                "version": "6.0.0",
                "base_url": BASE_URL,
                "page_count": len(index_pages),
                "pages": index_pages,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Only validate nav and links")
    args = parser.parse_args()

    entries = parse_nav(MKDOCS_YML.read_text(encoding="utf-8"))
    errors = check_links(entries)
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1

    if not args.check:
        generate_assets(entries)
        print(f"Generated llms.txt, llms-full.txt, and mcp-index.json for {len(entries)} pages.")
    else:
        print(f"Docs check OK ({len(entries)} pages, 0 errors).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
