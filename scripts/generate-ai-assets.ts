#!/usr/bin/env node
/**
 * Validate MkDocs documentation and generate AI-agent assets.
 *
 * The same assets are written to:
 *   docs/   - source corpus for documentation tooling
 *   public/ - files Vite copies to the deployed GitHub Pages root
 */
import fs from "node:fs";
import path from "node:path";

const BASE_URL = "https://vishveshjoshi89.github.io/UHCR-DOCS/";
const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, "docs");
const PUBLIC_DIR = path.join(ROOT, "public");
const MKDOCS_YML = path.join(ROOT, "mkdocs.yml");
const OUTPUT_DIRS = [DOCS_DIR, PUBLIC_DIR];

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
  const navStart = mkdocsText.indexOf("\nnav:");
  if (navStart < 0) throw new Error("Could not find 'nav:' section in mkdocs.yml");

  const navSection = mkdocsText.slice(navStart + 1);
  const entries: NavEntry[] = [];
  let currentSection = "Core";

  for (const rawLine of navSection.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const pageMatch = rawLine.match(/^\s*-\s+([^:]+):\s+([a-zA-Z0-9_./-]+\.md)\s*$/);
    if (pageMatch) {
      const title = pageMatch[1].trim();
      const relPath = pageMatch[2].trim().replace(/\\/g, "/");
      const section = rawLine.startsWith("    ") ? currentSection : "Core";
      entries.push({ section, title, relPath });
      continue;
    }

    const sectionMatch = rawLine.match(/^\s{2}-\s+([^:]+):\s*$/);
    if (sectionMatch) currentSection = sectionMatch[1].trim();
  }

  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.relPath)) {
      throw new Error("Duplicate documentation path in nav: " + entry.relPath);
    }
    seen.add(entry.relPath);
  }
  if (entries.length === 0) throw new Error("No Markdown pages found in mkdocs.yml nav");

  return entries;
}

function pageUrl(relPath: string): string {
  if (relPath === "index.md") return BASE_URL + "#/docs";
  const slug = relPath
    .replace(/\.md$/, "")
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return BASE_URL + "#/docs/" + slug;
}

function extractTitle(mdText: string, fallback: string): string {
  for (const line of mdText.split(/\r?\n/)) {
    if (line.startsWith("# ")) return line.slice(2).trim();
  }
  return fallback;
}

function collectMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectMarkdownFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith(".md")) results.push(fullPath);
  }
  return results.sort();
}

function checkLinks(entries: NavEntry[]): string[] {
  const errors: string[] = [];

  for (const entry of entries) {
    const fullPath = path.resolve(DOCS_DIR, entry.relPath);
    if (!fullPath.startsWith(DOCS_DIR + path.sep) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      errors.push("Missing or unsafe nav target: docs/" + entry.relPath);
    }
  }

  const linkRegex = /\[[^\]]+\]\(([^)#]+\.md)(?:#[^)]*)?\)/g;
  for (const mdFile of collectMarkdownFiles(DOCS_DIR)) {
    const source = fs.readFileSync(mdFile, "utf8");
    for (const match of source.matchAll(linkRegex)) {
      const target = match[1];
      if (/^https?:\/\//i.test(target)) continue;

      const resolved = path.resolve(path.dirname(mdFile), target);
      if (!resolved.startsWith(DOCS_DIR + path.sep) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        errors.push("Broken or unsafe link in " + path.relative(ROOT, mdFile) + ": " + target);
      }
    }
  }

  return errors;
}

function writeAssetCopies(name: string, content: string): void {
  for (const outputDir of OUTPUT_DIRS) {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, name), content, "utf8");
  }
}

function generateAssets(entries: NavEntry[]): void {
  const sections = new Map<string, Array<{ title: string; relPath: string }>>();
  const indexPages: Record<string, PageIndexEntry> = {};
  const fullChunks: string[] = [
    "# UHCR 6.0 Complete Documentation\n\n" +
    "> Universal Hardware-Aware Compute Runtime (UHCR 6.0) documentation corpus.\n" +
    "> Canonical site: " + BASE_URL + "\n",
  ];

  for (const { section, title, relPath } of entries) {
    const list = sections.get(section) ?? [];
    list.push({ title, relPath });
    sections.set(section, list);

    const content = fs.readFileSync(path.join(DOCS_DIR, relPath), "utf8").trim();
    const heading = extractTitle(content, title);
    const url = pageUrl(relPath);

    indexPages[relPath] = { section, title: heading, url, content };
    fullChunks.push("\n---\n<!-- page: " + relPath + " | url: " + url + " -->\n\n" + content + "\n");
  }

  const llmsLines: string[] = [
    "# UHCR 6.0 Documentation (llms.txt)",
    "",
    "> Universal Hardware-Aware Compute Runtime (UHCR 6.0): a safety-first Python JIT compiler and hardware-aware compute runtime.",
    "",
    "- Base URL: " + BASE_URL,
    "- Full Corpus: " + BASE_URL + "llms-full.txt",
    "- MCP JSON Index: " + BASE_URL + "mcp-index.json",
    "- Repository: https://github.com/VishveshJoshi89/UHCR-DOCS",
    "- Documentation MCP: local read-only stdio server in mcp-ts/",
    "- Runtime MCP: separate server shipped inside the UHCR Python package",
  ];

  for (const [section, items] of sections.entries()) {
    llmsLines.push("", "## " + section);
    for (const item of items) llmsLines.push("- [" + item.title + "](" + pageUrl(item.relPath) + ")");
  }

  const indexJson = JSON.stringify({
    version: "6.0.0",
    base_url: BASE_URL,
    page_count: Object.keys(indexPages).length,
    pages: indexPages,
  }, null, 2) + "\n";

  writeAssetCopies("llms.txt", llmsLines.join("\n") + "\n");
  writeAssetCopies("llms-full.txt", fullChunks.join("\n"));
  writeAssetCopies("mcp-index.json", indexJson);

  console.log(
    "Generated llms.txt, llms-full.txt, and mcp-index.json for " +
    Object.keys(indexPages).length + " pages in docs/ and public/.",
  );
}

function main(): number {
  const checkOnly = process.argv.includes("--check");
  const mkdocsText = fs.readFileSync(MKDOCS_YML, "utf8");
  const entries = parseNav(mkdocsText);
  const errors = checkLinks(entries);

  if (errors.length > 0) {
    for (const error of errors) console.error("ERROR: " + error);
    return 1;
  }

  if (!checkOnly) {
    generateAssets(entries);
  } else {
    console.log("Docs check OK (" + entries.length + " pages, 0 errors).");
  }
  return 0;
}

process.exitCode = main();
