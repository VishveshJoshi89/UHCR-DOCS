#!/usr/bin/env node
/**
 * Validate MkDocs docs and generate AI-agent assets (llms.txt, llms-full.txt, mcp-index.json).
 */

import fs from "node:fs";
import path from "node:path";

const BASE_URL = "https://vishveshjoshi89.github.io/UHCR-DOCS/";
const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, "docs");
const MKDOCS_YML = path.join(ROOT, "mkdocs.yml");

interface NavEntry {
  section: string;
  title: string;
  relPath: string;
}

interface PageIndexEntry {
  section: string;
  title: string;
  url: string;
  content: string;
}

function parseNav(mkdocsText: string): NavEntry[] {
  const navSplit = mkdocsText.split("nav:");
  if (navSplit.length < 2) {
    throw new Error("Could not find 'nav:' section in mkdocs.yml");
  }
  const navSection = navSplit.slice(1).join("nav:");
  const entries: NavEntry[] = [];
  let currentSection = "Core";

  for (const rawLine of navSection.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const pageMatch = rawLine.match(/^\s*-\s+([^:]+):\s+([a-zA-Z0-9_./-]+\.md)\s*$/);
    if (pageMatch) {
      const title = pageMatch[1].trim();
      const relPath = pageMatch[2].trim();
      const section = rawLine.startsWith("    ") ? currentSection : "Core";
      entries.push({ section, title, relPath });
      continue;
    }

    const secMatch = rawLine.match(/^\s{2}-\s+([^:]+):\s*$/);
    if (secMatch) {
      currentSection = secMatch[1].trim();
    }
  }

  return entries;
}

function pageUrl(relPath: string): string {
  if (relPath === "index.md") {
    return BASE_URL;
  }
  const withoutExt = relPath.endsWith(".md") ? relPath.slice(0, -3) : relPath;
  return `${BASE_URL}${withoutExt}/`;
}

function extractTitle(mdText: string, fallback: string): string {
  for (const line of mdText.split(/\r?\n/)) {
    if (line.startsWith("# ")) {
      return line.slice(2).trim();
    }
  }
  return fallback;
}

function collectMarkdownFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function checkLinks(entries: NavEntry[]): string[] {
  const errors: string[] = [];

  for (const entry of entries) {
    const full = path.join(DOCS_DIR, entry.relPath);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
      errors.push(`Missing nav target: docs/${entry.relPath}`);
    }
  }

  const linkRegex = /\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)/g;
  for (const mdFile of collectMarkdownFiles(DOCS_DIR)) {
    const text = fs.readFileSync(mdFile, "utf-8");
    for (const match of text.matchAll(linkRegex)) {
      const target = match[1];
      if (target.startsWith("http")) {
        continue;
      }
      const resolved = path.resolve(path.dirname(mdFile), target);
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        errors.push(`Broken link in ${path.relative(ROOT, mdFile)}: ${target}`);
      }
    }
  }

  return errors;
}

function generateAssets(entries: NavEntry[]): void {
  const sections = new Map<string, Array<{ title: string; relPath: string }>>();
  const indexPages: Record<string, PageIndexEntry> = {};
  const fullChunks: string[] = [
    "# UHCR 6.0 Complete Documentation\n\n" +
      "> Universal Hardware-Aware Compute Runtime (UHCR 6.0) full documentation corpus.\n" +
      `> Canonical site: ${BASE_URL}\n`,
  ];

  for (const { section, title, relPath } of entries) {
    const list = sections.get(section) ?? [];
    list.push({ title, relPath });
    sections.set(section, list);

    const content = fs.readFileSync(path.join(DOCS_DIR, relPath), "utf-8").trim();
    const h1 = extractTitle(content, title);
    const url = pageUrl(relPath);

    indexPages[relPath] = {
      section,
      title: h1,
      url,
      content,
    };
    fullChunks.push(`\n---\n<!-- page: ${relPath} | url: ${url} -->\n\n${content}\n`);
  }

  const llmsLines: string[] = [
    "# UHCR 6.0 Documentation (llms.txt)",
    "",
    "> Universal Hardware-Aware Compute Runtime (UHCR 6.0) — a high-performance, " +
      "safety-first Python JIT compiler and hardware-aware compute runtime for x86-64, " +
      "AArch64, RISC-V, and CUDA accelerators.",
    "",
    `- Base URL: ${BASE_URL}`,
    "- Full Corpus: https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt",
    "- MCP JSON Index: https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json",
    "- Repository: https://github.com/VishveshJoshi89/UHCR",
  ];

  for (const [sec, items] of sections.entries()) {
    llmsLines.push("");
    llmsLines.push(`## ${sec}`);
    for (const item of items) {
      llmsLines.push(`- [${item.title}](${pageUrl(item.relPath)})`);
    }
  }

  fs.writeFileSync(path.join(DOCS_DIR, "llms.txt"), llmsLines.join("\n") + "\n", "utf-8");
  fs.writeFileSync(path.join(DOCS_DIR, "llms-full.txt"), fullChunks.join("\n"), "utf-8");
  fs.writeFileSync(
    path.join(DOCS_DIR, "mcp-index.json"),
    JSON.stringify(
      {
        version: "6.0.0",
        base_url: BASE_URL,
        page_count: Object.keys(indexPages).length,
        pages: indexPages,
      },
      null,
      2,
    ) + "\n",
    "utf-8",
  );
}

function main(): number {
  const checkOnly = process.argv.includes("--check");
  const mkdocsText = fs.readFileSync(MKDOCS_YML, "utf-8");
  const entries = parseNav(mkdocsText);
  const errors = checkLinks(entries);

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`ERROR: ${err}`);
    }
    return 1;
  }

  if (!checkOnly) {
    generateAssets(entries);
    console.log(`Generated llms.txt, llms-full.txt, and mcp-index.json for ${entries.length} pages.`);
  } else {
    console.log(`Docs check OK (${entries.length} pages, 0 errors).`);
  }

  return 0;
}

process.exitCode = main();
