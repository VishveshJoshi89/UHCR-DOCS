#!/usr/bin/env node
/**
 * UHCR 6.0 Documentation MCP Server (TypeScript)
 *
 * Provides AI agents with fast JSON-RPC 2.0 (MCP 2024-11-05) access to
 * UHCR 6.0 documentation from local `docs/` or GitHub Pages `mcp-index.json`.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_GITHUB_PAGES_URL =
  process.env.UHCR_DOCS_BASE_URL ?? "https://vishveshjoshi89.github.io/UHCR-DOCS/";
const LOCAL_DOCS_DIR = path.resolve(__dirname, "../../docs");

const DOC_PAGES: readonly string[] = [
  "index.md",
  "getting-started/installation.md",
  "getting-started/quick-start.md",
  "getting-started/first-program.md",
  "user-guide/jit-compilation.md",
  "user-guide/tensor-operations.md",
  "user-guide/hardware-detection.md",
  "user-guide/backend-selection.md",
  "user-guide/performance-tuning.md",
  "safety/overview.md",
  "safety/memory-protection.md",
  "safety/integer-checks.md",
  "safety/ir-validation.md",
  "safety/limitations.md",
  "mcp-integration/overview.md",
  "mcp-integration/getting-started.md",
  "mcp-integration/tools-reference.md",
  "mcp-integration/ai-agent-integration.md",
  "mcp-integration/authentication.md",
  "plugin-development/overview.md",
  "plugin-development/creating-plugins.md",
  "plugin-development/security-policies.md",
  "plugin-development/backend-plugins.md",
  "plugin-development/kernel-plugins.md",
  "api-reference/uhcr-module.md",
  "api-reference/jit-decorator.md",
  "api-reference/tensor-api.md",
  "api-reference/runtime-api.md",
  "api-reference/ir-builder.md",
  "api-reference/mcp-server.md",
  "api-reference/cli-commands.md",
  "architecture/overview.md",
  "architecture/ir-compiler.md",
  "architecture/backends.md",
  "architecture/memory-management.md",
  "architecture/safety-checkers.md",
  "migration/from-5.3.md",
  "migration/breaking-changes.md",
  "tutorials/matrix-multiplication.md",
  "tutorials/custom-kernels.md",
  "tutorials/ai-agent-workflows.md",
  "benchmarks/methodology.md",
  "benchmarks/results.md",
  "benchmarks/reproducing.md",
  "development/contributing.md",
  "development/building-from-source.md",
  "development/testing.md",
  "development/release-process.md",
];

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

interface McpIndexPayload {
  version: string;
  base_url: string;
  page_count: number;
  pages: Record<string, { section: string; title: string; url: string; content: string }>;
}

const pageCache = new Map<string, string>();
let remoteIndexLoaded = false;

function normalizePagePath(page: string): string {
  const cleaned = page.replace(/^\/+/, "").replace(/\.\./g, "");
  return cleaned.endsWith(".md") ? cleaned : `${cleaned}.md`;
}

function baseUrl(): string {
  return DEFAULT_GITHUB_PAGES_URL.endsWith("/")
    ? DEFAULT_GITHUB_PAGES_URL
    : `${DEFAULT_GITHUB_PAGES_URL}/`;
}

function toGitHubPagesUrl(page: string): string {
  if (page === "index.md") return baseUrl();
  return `${baseUrl()}${page.replace(/\.md$/, "/")}`;
}

async function ensureRemoteIndexLoaded(): Promise<void> {
  if (remoteIndexLoaded) return;
  remoteIndexLoaded = true;
  try {
    const resp = await fetch(`${baseUrl()}mcp-index.json`);
    if (!resp.ok) return;
    const data = (await resp.json()) as McpIndexPayload;
    for (const [pagePath, entry] of Object.entries(data.pages ?? {})) {
      if (entry?.content && !pageCache.has(pagePath)) {
        pageCache.set(pagePath, entry.content);
      }
    }
  } catch {
    // Offline or index unavailable; per-page fallback will handle errors
  }
}

async function loadDocPage(page: string): Promise<string> {
  const normalized = normalizePagePath(page);
  const cached = pageCache.get(normalized);
  if (cached !== undefined) return cached;

  const localPath = path.join(LOCAL_DOCS_DIR, normalized);
  if (fs.existsSync(localPath)) {
    const content = fs.readFileSync(localPath, "utf8");
    pageCache.set(normalized, content);
    return content;
  }

  await ensureRemoteIndexLoaded();
  const fromIndex = pageCache.get(normalized);
  if (fromIndex !== undefined) return fromIndex;

  const url = toGitHubPagesUrl(normalized);
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${resp.status}`);
  }
  const text = await resp.text();
  pageCache.set(normalized, text);
  return text;
}

const TOOLS = [
  {
    name: "list_doc_pages",
    description: "List all available UHCR 6.0 documentation pages and their GitHub Pages URLs.",
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          description: "Optional section prefix filter (e.g. 'safety', 'mcp-integration', 'api-reference').",
        },
      },
    },
  },
  {
    name: "get_doc_page",
    description: "Retrieve the full Markdown content of a UHCR 6.0 documentation page.",
    inputSchema: {
      type: "object",
      properties: {
        page: {
          type: "string",
          description: "Relative doc path such as 'safety/memory-protection.md' or 'index.md'.",
        },
      },
      required: ["page"],
    },
  },
  {
    name: "get_section",
    description: "Retrieve all documentation pages in a given section (e.g. 'safety', 'migration', 'mcp-integration').",
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          description: "Section folder name such as 'safety', 'getting-started', 'user-guide', 'api-reference'.",
        },
      },
      required: ["section"],
    },
  },
  {
    name: "search_docs",
    description: "Search across all UHCR 6.0 documentation pages for keywords or APIs.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search term or phrase (case-insensitive).",
        },
        limit: {
          type: "integer",
          description: "Maximum number of matching pages to return (default 8).",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_uhcr_overview",
    description: "Get a concise summary of UHCR 6.0 capabilities, safety guarantees, MCP tools, and APIs.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

const RESOURCES = [
  { uri: "uhcr://docs/index", name: "index", description: "UHCR 6.0 Home & Feature Overview", mimeType: "text/markdown" },
  { uri: "uhcr://docs/safety", name: "safety", description: "UHCR 6.0 Safety Guarantees Overview", mimeType: "text/markdown" },
  { uri: "uhcr://docs/mcp-integration", name: "mcp-integration", description: "UHCR 6.0 MCP Integration Overview", mimeType: "text/markdown" },
  { uri: "uhcr://docs/api-reference", name: "api-reference", description: "UHCR 6.0 Top-Level Module API", mimeType: "text/markdown" },
];

const PROMPTS = [
  {
    name: "explain-uhcr-6",
    description: "Summarize UHCR 6.0 architecture, W^X safety, ABI v6, and MCP capabilities.",
    arguments: [],
  },
  {
    name: "migrate-from-5.3",
    description: "Guide a user through upgrading UHCR 5.3 code to UHCR 6.0.",
    arguments: [],
  },
  {
    name: "setup-mcp-agent",
    description: "Configure Claude Desktop, Cursor, or VS Code to use UHCR MCP tools.",
    arguments: [],
  },
];

async function handleToolCall(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "list_doc_pages": {
      const section = typeof args.section === "string" ? args.section.replace(/\/+$/, "") : "";
      const filtered = section
        ? DOC_PAGES.filter((p) => p.startsWith(`${section}/`))
        : [...DOC_PAGES];
      const payload = filtered.map((p) => ({ page: p, url: toGitHubPagesUrl(p) }));
      return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }], isError: false };
    }

    case "get_doc_page": {
      const page = String(args.page ?? "index.md");
      const content = await loadDocPage(page);
      return { content: [{ type: "text", text: content }], isError: false };
    }

    case "get_section": {
      const section = String(args.section ?? "").replace(/^\/+|\/+$/g, "");
      const matching = DOC_PAGES.filter((p) => p.startsWith(`${section}/`));
      if (matching.length === 0) {
        return {
          content: [{ type: "text", text: `No documentation pages found for section '${section}'.` }],
          isError: true,
        };
      }
      const chunks: string[] = [];
      for (const page of matching) {
        const text = await loadDocPage(page);
        chunks.push(`<!-- ${page} (${toGitHubPagesUrl(page)}) -->\n${text}`);
      }
      return { content: [{ type: "text", text: chunks.join("\n\n---\n\n") }], isError: false };
    }

    case "search_docs": {
      const query = String(args.query ?? "").trim().toLowerCase();
      if (!query) {
        return { content: [{ type: "text", text: "Query must not be empty." }], isError: true };
      }
      const limit = typeof args.limit === "number" && args.limit > 0 ? args.limit : 8;
      const matches: Array<{ page: string; url: string; score: number; snippet: string }> = [];

      for (const page of DOC_PAGES) {
        try {
          const text = await loadDocPage(page);
          const lower = text.toLowerCase();
          const idx = lower.indexOf(query);
          if (idx !== -1) {
            const count = lower.split(query).length - 1;
            const start = Math.max(0, idx - 80);
            const end = Math.min(text.length, idx + 160);
            const snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
            matches.push({ page, url: toGitHubPagesUrl(page), score: count, snippet });
          }
        } catch {
          // Skip unavailable remote pages
        }
      }

      matches.sort((a, b) => b.score - a.score);
      return {
        content: [{ type: "text", text: JSON.stringify(matches.slice(0, limit), null, 2) }],
        isError: false,
      };
    }

    case "get_uhcr_overview": {
      const indexText = await loadDocPage("index.md");
      return { content: [{ type: "text", text: indexText }], isError: false };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleResourceRead(uri: string) {
  const map: Record<string, string> = {
    "uhcr://docs/index": "index.md",
    "uhcr://docs/safety": "safety/overview.md",
    "uhcr://docs/mcp-integration": "mcp-integration/overview.md",
    "uhcr://docs/api-reference": "api-reference/uhcr-module.md",
  };
  const page = map[uri];
  if (!page) {
    throw new Error(`Unknown resource URI: ${uri}`);
  }
  const text = await loadDocPage(page);
  return { contents: [{ uri, mimeType: "text/markdown", text }] };
}

async function handlePromptGet(name: string) {
  const promptPages: Record<string, { description: string; page: string; instruction: string }> = {
    "explain-uhcr-6": {
      description: "Explain UHCR 6.0 architecture and safety guarantees",
      page: "index.md",
      instruction: "Use the UHCR 6.0 documentation below to explain its architecture, W^X safety, ABI v6, and MCP tools.",
    },
    "migrate-from-5.3": {
      description: "Migrate from UHCR 5.3 to 6.0",
      page: "migration/from-5.3.md",
      instruction: "Use this migration guide to help the user modernize UHCR 5.3 code to 6.0.",
    },
    "setup-mcp-agent": {
      description: "Configure AI agents with UHCR MCP",
      page: "mcp-integration/ai-agent-integration.md",
      instruction: "Use this guide to configure Claude Desktop, Cursor, or VS Code with UHCR MCP.",
    },
  };
  const entry = promptPages[name];
  if (!entry) {
    throw new Error(`Unknown prompt: ${name}`);
  }
  const docText = await loadDocPage(entry.page);
  return {
    description: entry.description,
    messages: [
      {
        role: "user",
        content: { type: "text", text: `${entry.instruction}\n\n${docText}` },
      },
    ],
  };
}

export async function handleRequest(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const id = req.id ?? null;
  if (req.method === "notifications/initialized") {
    return null;
  }

  try {
    switch (req.method) {
      case "initialize":
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: { name: "uhcr-docs-mcp", version: "6.0.0" },
          },
        };
      case "tools/list":
        return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
      case "tools/call": {
        const params = req.params ?? {};
        const result = await handleToolCall(
          String(params.name ?? ""),
          (params.arguments as Record<string, unknown>) ?? {}
        );
        return { jsonrpc: "2.0", id, result };
      }
      case "resources/list":
        return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
      case "resources/read": {
        const params = req.params ?? {};
        const result = await handleResourceRead(String(params.uri ?? ""));
        return { jsonrpc: "2.0", id, result };
      }
      case "prompts/list":
        return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };
      case "prompts/get": {
        const params = req.params ?? {};
        const result = await handlePromptGet(String(params.name ?? ""));
        return { jsonrpc: "2.0", id, result };
      }
      default:
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${req.method}` } };
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { jsonrpc: "2.0", id, error: { code: -32603, message } };
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line: string) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed) as JsonRpcRequest;
    const res = await handleRequest(req);
    if (res !== null) {
      process.stdout.write(`${JSON.stringify(res)}\n`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid JSON";
    process.stdout.write(
      `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message } })}\n`
    );
  }
});
