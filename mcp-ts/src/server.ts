#!/usr/bin/env node
/**
 * UHCR Documentation MCP Server
 *
 * Read-only MCP server for AI agents that need to learn how to install,
 * configure, integrate, and develop against UHCR.
 *
 * This server does NOT access the host hardware, compile IR, run benchmarks,
 * load plugins, or control the UHCR runtime. Those capabilities belong to
 * the separate runtime MCP server shipped in the UHCR Python package.
 *
 * Transport: stdio only. GitHub Pages is static hosting and cannot run MCP.
 * Protocol: MCP 2026-07-28 (stateless per-request metadata), with a
 * separately negotiated legacy initialize path for older clients.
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
const LOCAL_PUBLIC_DIR = path.resolve(__dirname, "../../public");
const MCP_PROTOCOL_VERSION = "2026-07-28";
const LEGACY_PROTOCOL_VERSION = "2025-11-25";
const LEGACY_PROTOCOL_VERSIONS = new Set([
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
  "2024-10-07",
]);
const META_PROTOCOL_VERSION = "io.modelcontextprotocol/protocolVersion";
const META_CLIENT_CAPABILITIES = "io.modelcontextprotocol/clientCapabilities";
const META_SERVER_INFO = "io.modelcontextprotocol/serverInfo";
const SERVER_NAME = "uhcr-docs-mcp";
const SERVER_VERSION = "6.0.0";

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
  error?: { code: number; message: string; data?: unknown };
}

interface DocPage {
  section: string;
  title: string;
  url?: string;
  content: string;
}

interface McpIndexPayload {
  version: string;
  base_url: string;
  page_count: number;
  pages: Record<string, DocPage>;
}

let cachedIndex: McpIndexPayload | null = null;
let indexLoadPromise: Promise<McpIndexPayload> | null = null;
let legacySessionInitialized = false;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function baseUrl(): string {
  return DEFAULT_GITHUB_PAGES_URL.endsWith("/")
    ? DEFAULT_GITHUB_PAGES_URL
    : DEFAULT_GITHUB_PAGES_URL + "/";
}

/**
 * Accept only safe relative Markdown paths. Do not silently rewrite traversal
 * attempts such as ../../etc/passwd into a different page.
 */
function normalizePagePath(input: string): string {
  const raw = input.trim().replace(/\\/g, "/");

  if (!raw || raw.includes("\0") || raw.startsWith("/")) {
    throw new Error("Page must be a non-empty relative Markdown path.");
  }

  const segments = raw.split("/").filter((segment) => segment !== "" && segment !== ".");
  if (segments.some((segment) => segment === "..")) {
    throw new Error("Parent-directory traversal is not allowed.");
  }

  const normalized = segments.join("/");
  const page = normalized.endsWith(".md") ? normalized : normalized + ".md";

  if (!page || page.length > 240 || !page.endsWith(".md")) {
    throw new Error("Invalid documentation page path.");
  }

  return page;
}

/**
 * The public documentation site uses React Router's HashRouter. Use its real
 * route instead of returning directory URLs that resolve to the SPA shell.
 */
function toGitHubPagesUrl(page: string): string {
  if (page === "index.md") {
    return baseUrl() + "#/docs";
  }

  const slug = page
    .replace(/\.md$/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return baseUrl() + "#/docs/" + slug;
}

function validateIndex(value: unknown): McpIndexPayload {
  if (!isRecord(value) || !isRecord(value.pages)) {
    throw new Error("The documentation index is malformed: expected a pages object.");
  }

  const pages: Record<string, DocPage> = {};

  for (const [untrustedPath, untrustedEntry] of Object.entries(value.pages)) {
    let pagePath: string;
    try {
      pagePath = normalizePagePath(untrustedPath);
    } catch {
      // Ignore unsafe or malformed index keys; never make them addressable.
      continue;
    }

    if (!isRecord(untrustedEntry)) {
      continue;
    }

    const section = typeof untrustedEntry.section === "string"
      ? untrustedEntry.section
      : "Other";
    const title = typeof untrustedEntry.title === "string"
      ? untrustedEntry.title
      : pagePath;
    const content = typeof untrustedEntry.content === "string"
      ? untrustedEntry.content
      : "";

    if (!content.trim()) {
      continue;
    }

    pages[pagePath] = {
      section,
      title,
      url: toGitHubPagesUrl(pagePath),
      content,
    };
  }

  if (Object.keys(pages).length === 0) {
    throw new Error("The documentation index contains no readable Markdown pages.");
  }

  return {
    version: typeof value.version === "string" ? value.version : "unknown",
    base_url: baseUrl(),
    page_count: Object.keys(pages).length,
    pages,
  };
}

function readLocalIndex(indexPath: string): McpIndexPayload | null {
  if (!fs.existsSync(indexPath)) {
    return null;
  }

  const raw = fs.readFileSync(indexPath, "utf8");
  return validateIndex(JSON.parse(raw) as unknown);
}

async function loadDocIndex(): Promise<McpIndexPayload> {
  if (cachedIndex) {
    return cachedIndex;
  }

  if (indexLoadPromise) {
    return indexLoadPromise;
  }

  indexLoadPromise = (async () => {
    // Prefer generated local files when running from a documentation checkout.
    const localCandidates = [
      path.join(LOCAL_DOCS_DIR, "mcp-index.json"),
      path.join(LOCAL_PUBLIC_DIR, "mcp-index.json"),
    ];

    const localErrors: string[] = [];
    for (const candidate of localCandidates) {
      try {
        const local = readLocalIndex(candidate);
        if (local) {
          return local;
        }
      } catch (error) {
        localErrors.push(candidate + ": " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // GitHub Pages is static hosting: retrieve the generated JSON index.
    // Do not fetch a page URL as a Markdown fallback; that returns the SPA HTML.
    const indexUrl = new URL("mcp-index.json", baseUrl()).toString();
    let response: Response;
    try {
      response = await fetch(indexUrl, {
        signal: AbortSignal.timeout(10_000),
        headers: { accept: "application/json" },
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(
        "Unable to reach the UHCR documentation index (" + indexUrl + "): " + detail +
        (localErrors.length ? " Local index errors: " + localErrors.join(" | ") : ""),
      );
    }

    if (!response.ok) {
      throw new Error(
        "Unable to load UHCR documentation index (" + indexUrl + "): HTTP " +
        response.status + ". Check that the documentation deployment published public/mcp-index.json." +
        (localErrors.length ? " Local index errors: " + localErrors.join(" | ") : ""),
      );
    }

    const data = await response.json() as unknown;
    return validateIndex(data);
  })();

  try {
    cachedIndex = await indexLoadPromise;
    return cachedIndex;
  } finally {
    indexLoadPromise = null;
  }
}

async function getDocPage(pageInput: string): Promise<{ page: string; entry: DocPage }> {
  const page = normalizePagePath(pageInput);
  const index = await loadDocIndex();
  const entry = index.pages[page];

  if (!entry) {
    throw new Error(
      "Documentation page '" + page + "' was not found. Use list_doc_pages to see valid page paths.",
    );
  }

  return { page, entry };
}

function textResult(text: string, isError = false) {
  return {
    content: [{ type: "text", text }],
    isError,
  };
}

const TOOLS = [
  {
    name: "list_doc_pages",
    description:
      "Read-only: list available UHCR documentation pages and their website URLs. " +
      "This tool does not inspect or control the local UHCR runtime.",
    annotations: {
      title: "List documentation pages",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          description: "Optional exact section filter, e.g. 'Safety', 'MCP Integration', or 'API Reference'.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_doc_page",
    description:
      "Read-only: retrieve the full Markdown content of one UHCR documentation page. " +
      "Use this to learn installation, APIs, examples, architecture, and integration steps.",
    annotations: {
      title: "Read documentation page",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        page: {
          type: "string",
          description: "Relative Markdown path, e.g. 'getting-started/quick-start.md' or 'api-reference/tensor-api.md'.",
        },
      },
      required: ["page"],
      additionalProperties: false,
    },
  },
  {
    name: "get_section",
    description:
      "Read-only: retrieve all Markdown pages in one UHCR documentation section.",
    annotations: {
      title: "Read documentation section",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          description: "Exact documentation section, e.g. 'MCP Integration', 'Safety', or 'User Guide'.",
        },
      },
      required: ["section"],
      additionalProperties: false,
    },
  },
  {
    name: "search_docs",
    description:
      "Read-only: search UHCR documentation for APIs, configuration options, examples, errors, or concepts.",
    annotations: {
      title: "Search UHCR documentation",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search term or phrase. Case-insensitive; 2–200 characters.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Maximum number of matching pages (default 8, maximum 20).",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_uhcr_overview",
    description:
      "Read-only: retrieve the UHCR 6.0 overview and feature summary to orient an AI agent before implementation.",
    annotations: {
      title: "Get UHCR overview",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
] as const;

const RESOURCES = [
  {
    uri: "uhcr://docs/index",
    name: "UHCR documentation overview",
    description: "UHCR 6.0 home and feature overview.",
    mimeType: "text/markdown",
  },
  {
    uri: "uhcr://docs/safety",
    name: "UHCR safety documentation",
    description: "UHCR memory protection, arithmetic checks, IR validation, and limitations.",
    mimeType: "text/markdown",
  },
  {
    uri: "uhcr://docs/mcp-integration",
    name: "UHCR MCP integration documentation",
    description: "Explains the separate documentation MCP and runtime MCP servers.",
    mimeType: "text/markdown",
  },
  {
    uri: "uhcr://docs/api-reference",
    name: "UHCR API reference",
    description: "Top-level UHCR Python API documentation.",
    mimeType: "text/markdown",
  },
] as const;

const RESOURCE_PAGES: Record<string, string> = {
  "uhcr://docs/index": "index.md",
  "uhcr://docs/safety": "safety/overview.md",
  "uhcr://docs/mcp-integration": "mcp-integration/overview.md",
  "uhcr://docs/api-reference": "api-reference/uhcr-module.md",
};

const PROMPTS = [
  {
    name: "explain-uhcr-6",
    description: "Explain UHCR 6.0 architecture, APIs, safety model, and runtime capabilities from the documentation.",
    arguments: [],
  },
  {
    name: "migrate-from-5.3",
    description: "Guide a developer through the documented UHCR 5.3 to 6.0 migration.",
    arguments: [],
  },
  {
    name: "setup-uhcr-mcp",
    description: "Explain the difference between UHCR Docs MCP and UHCR Runtime MCP, then show how to connect them.",
    arguments: [],
  },
] as const;

const PROMPT_PAGES: Record<string, { page: string; instruction: string }> = {
  "explain-uhcr-6": {
    page: "index.md",
    instruction:
      "Use the following UHCR documentation as the source of truth. Explain the documented architecture, APIs, safety model, supported backends, and limitations. Do not invent unsupported capabilities.",
  },
  "migrate-from-5.3": {
    page: "migration/from-5.3.md",
    instruction:
      "Use this UHCR migration guide as the source of truth. Identify required code changes and preserve the documented compatibility notes.",
  },
  "setup-uhcr-mcp": {
    page: "mcp-integration/overview.md",
    instruction:
      "Explain the two separate MCP servers. The Docs MCP is read-only documentation access. The Runtime MCP is part of the UHCR package and exposes runtime monitoring/compute tools. Do not describe Docs MCP as a hardware-control server.",
  },
};

async function handleToolCall(name: string, args: Record<string, unknown>) {
  const index = await loadDocIndex();

  switch (name) {
    case "list_doc_pages": {
      const section = typeof args.section === "string" ? args.section.trim().toLowerCase() : "";
      const entries = Object.entries(index.pages)
        .filter(([, entry]) => !section || entry.section.toLowerCase() === section)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([page, entry]) => ({
          page,
          section: entry.section,
          title: entry.title,
          url: toGitHubPagesUrl(page),
        }));

      return textResult(JSON.stringify({
        documentation_version: index.version,
        page_count: entries.length,
        pages: entries,
      }, null, 2));
    }

    case "get_doc_page": {
      if (typeof args.page !== "string") {
        return textResult("The 'page' argument must be a string.", true);
      }

      const { page, entry } = await getDocPage(args.page);
      return textResult(
        "# " + entry.title + "\n\n<!-- Source page: " + page + " -->\n" +
        "<!-- Website: " + toGitHubPagesUrl(page) + " -->\n\n" + entry.content,
      );
    }

    case "get_section": {
      if (typeof args.section !== "string" || !args.section.trim()) {
        return textResult("The 'section' argument must be a non-empty string.", true);
      }

      const section = args.section.trim().toLowerCase();
      const matching = Object.entries(index.pages)
        .filter(([, entry]) => entry.section.toLowerCase() === section)
        .sort(([left], [right]) => left.localeCompare(right));

      if (matching.length === 0) {
        const available = [...new Set(Object.values(index.pages).map((entry) => entry.section))].sort();
        return textResult(
          "No documentation section named '" + args.section + "' exists. Available sections: " +
          available.join(", "),
          true,
        );
      }

      const chunks = matching.map(([page, entry]) =>
        "<!-- " + page + " | " + toGitHubPagesUrl(page) + " -->\n# " +
        entry.title + "\n\n" + entry.content,
      );
      return textResult(chunks.join("\n\n---\n\n"));
    }

    case "search_docs": {
      if (typeof args.query !== "string") {
        return textResult("The 'query' argument must be a string.", true);
      }

      const query = args.query.trim().toLowerCase();
      if (query.length < 2 || query.length > 200) {
        return textResult("Search query must contain between 2 and 200 characters.", true);
      }

      const requestedLimit = typeof args.limit === "number" ? Math.floor(args.limit) : 8;
      const limit = Math.min(20, Math.max(1, requestedLimit));
      const matches: Array<{
        page: string;
        title: string;
        section: string;
        url: string;
        occurrences: number;
        snippet: string;
      }> = [];

      for (const [page, entry] of Object.entries(index.pages)) {
        const lower = entry.content.toLowerCase();
        const firstIndex = lower.indexOf(query);
        if (firstIndex < 0) continue;

        const occurrences = lower.split(query).length - 1;
        const start = Math.max(0, firstIndex - 100);
        const end = Math.min(entry.content.length, firstIndex + query.length + 180);
        const snippet = entry.content.slice(start, end).replace(/\s+/g, " ").trim();

        matches.push({
          page,
          title: entry.title,
          section: entry.section,
          url: toGitHubPagesUrl(page),
          occurrences,
          snippet,
        });
      }

      matches.sort((left, right) =>
        right.occurrences - left.occurrences || left.page.localeCompare(right.page),
      );

      return textResult(JSON.stringify({
        query: args.query,
        result_count: matches.length,
        results: matches.slice(0, limit),
      }, null, 2));
    }

    case "get_uhcr_overview": {
      const { entry } = await getDocPage("index.md");
      return textResult(entry.content);
    }

    default:
      return textResult("Unknown documentation tool '" + name + "'. Use tools/list to see available tools.", true);
  }
}

async function handleResourceRead(uri: string) {
  const page = RESOURCE_PAGES[uri];
  if (!page) {
    throw new Error("Unknown documentation resource URI: " + uri);
  }

  const { entry } = await getDocPage(page);
  return {
    contents: [{
      uri,
      mimeType: "text/markdown",
      text: entry.content,
    }],
  };
}

async function handlePromptGet(name: string) {
  const prompt = PROMPT_PAGES[name];
  if (!prompt) {
    throw new Error("Unknown prompt '" + name + "'. Use prompts/list to see available prompts.");
  }

  const { entry } = await getDocPage(prompt.page);
  return {
    description: prompt.instruction,
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: prompt.instruction + "\n\nDocumentation page: " + prompt.page + "\n\n" + entry.content,
      },
    }],
  };
}

function rpcError(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown,
): JsonRpcResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: data === undefined ? { code, message } : { code, message, data },
  };
}

function rpcResult(
  req: JsonRpcRequest,
  id: string | number | null,
  result: Record<string, unknown>,
): JsonRpcResponse {
  const params = req.params ?? {};
  const meta = isRecord(params._meta) ? params._meta : {};
  const protocolVersion = meta[META_PROTOCOL_VERSION];

  // Modern MCP responses identify the server in result._meta. Legacy
  // initialize-era clients continue to receive the original response shape.
  if (protocolVersion === MCP_PROTOCOL_VERSION) {
    // Every modern result carries a resultType. Tool calls use this same
    // envelope, so clients can distinguish complete results from streaming
    // or task-backed responses.
    if (typeof result.resultType !== "string") {
      result.resultType = "complete";
    }
    result._meta = {
      ...(isRecord(result._meta) ? result._meta : {}),
      [META_SERVER_INFO]: { name: SERVER_NAME, version: SERVER_VERSION },
    };
  }

  return { jsonrpc: "2.0", id, result };
}

function validateModernRequest(req: JsonRpcRequest, id: string | number | null): JsonRpcResponse | null {
  // initialize is exclusively the legacy lifecycle entry point.
  if (req.method === "initialize") return null;

  const params = req.params ?? {};
  const meta = isRecord(params._meta) ? params._meta : null;
  const hasProtocolVersion = meta !== null &&
    Object.prototype.hasOwnProperty.call(meta, META_PROTOCOL_VERSION);

  if (!meta) {
    // Legacy RPCs are accepted only after a successful initialize handshake.
    // Modern requests must carry the required version/capability envelope.
    if (req.method === "server/discover" || !legacySessionInitialized) {
      return rpcError(
        id,
        -32602,
        "Request requires modern MCP _meta, or a successful legacy initialize handshake.",
      );
    }
    return null;
  }

  if (!hasProtocolVersion) {
    return rpcError(id, -32602, "params._meta.io.modelcontextprotocol/protocolVersion is required.");
  }

  const requested = meta?.[META_PROTOCOL_VERSION];
  if (typeof requested !== "string") {
    return rpcError(id, -32602, "params._meta.io.modelcontextprotocol/protocolVersion must be a string.");
  }

  if (requested !== MCP_PROTOCOL_VERSION) {
    return rpcError(id, -32022, "Unsupported protocol version.", {
      supported: [MCP_PROTOCOL_VERSION, ...LEGACY_PROTOCOL_VERSIONS],
      requested,
    });
  }

  if (!isRecord(meta?.[META_CLIENT_CAPABILITIES])) {
    return rpcError(id, -32602, "Modern MCP requests require params._meta.io.modelcontextprotocol/clientCapabilities to be an object.");
  }

  return null;
}

export async function handleRequest(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const requestId = req.id ?? null;
  const isNotification = !Object.prototype.hasOwnProperty.call(req, "id");

  if (req.method === "notifications/initialized" || isNotification) {
    // MCP notifications are one-way. Never write a JSON-RPC response for them.
    return null;
  }

  const params = req.params ?? {};
  if (!isRecord(params)) {
    return rpcError(requestId, -32602, "Invalid params: params must be an object.");
  }

  const protocolError = validateModernRequest(req, requestId);
  if (protocolError) return protocolError;

  const requestMeta = isRecord(params._meta) ? params._meta : {};
  const requestProtocol = requestMeta[META_PROTOCOL_VERSION];
  if (req.method === "ping" && requestProtocol === MCP_PROTOCOL_VERSION) {
    return rpcError(requestId, -32601, "Method not found: 'ping' is not part of MCP 2026-07-28.");
  }

  try {
    switch (req.method) {
      case "server/discover":
        return rpcResult(req, requestId, {
          resultType: "complete",
          supportedVersions: [MCP_PROTOCOL_VERSION],
          capabilities: {
            tools: {},
            resources: {},
            prompts: {},
          },
          instructions:
            "Read-only UHCR documentation server. Use search_docs to locate implementation guidance, " +
            "get_doc_page to read API/tutorial details, and list_doc_pages to explore the corpus. " +
            "This server never monitors hardware, compiles IR, executes workloads, benchmarks, or loads plugins. " +
            "Those actions are exposed only by the separate UHCR Runtime MCP inside the UHCR package.",
          ttlMs: 3600000,
          cacheScope: "public",
        });

      case "ping":
        return rpcResult(req, requestId, {});

      case "initialize": {
        const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
        if (!LEGACY_PROTOCOL_VERSIONS.has(requested)) {
          return rpcError(requestId, -32022, "Unsupported protocol version", {
            supported: [...LEGACY_PROTOCOL_VERSIONS],
            requested,
          });
        }

        legacySessionInitialized = true;
        return {
          jsonrpc: "2.0",
          id: requestId,
          result: {
            protocolVersion: requested,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: {
              name: SERVER_NAME,
              version: SERVER_VERSION,
            },
            instructions:
              "This is the UHCR documentation-only MCP server. It provides read-only documentation " +
              "discovery, search, and retrieval. It does not monitor hardware, compile IR, run benchmarks, " +
              "load plugins, or execute workloads. Those actions belong to the separate UHCR Runtime MCP.",
          },
        };
      }

      case "tools/list":
        return rpcResult(req, requestId, {
          tools: TOOLS,
          ttlMs: 60000,
          cacheScope: "public",
        });

      case "tools/call": {
        const name = typeof params.name === "string" ? params.name : "";
        const args = isRecord(params.arguments) ? params.arguments : {};
        const result = await handleToolCall(name, args);
        return rpcResult(req, requestId, result);
      }

      case "resources/list":
        return rpcResult(req, requestId, {
          resources: RESOURCES,
          ttlMs: 60000,
          cacheScope: "public",
        });

      case "resources/read": {
        const uri = typeof params.uri === "string" ? params.uri : "";
        const result = await handleResourceRead(uri);
        return rpcResult(req, requestId, {
          ...result,
          ttlMs: 60000,
          cacheScope: "public",
        });
      }

      case "prompts/list":
        return rpcResult(req, requestId, {
          prompts: PROMPTS,
          ttlMs: 60000,
          cacheScope: "public",
        });

      case "prompts/get": {
        const name = typeof params.name === "string" ? params.name : "";
        const result = await handlePromptGet(name);
        return rpcResult(req, requestId, result);
      }

      default:
        return rpcError(requestId, -32601, "Method not found: '" + req.method + "'.");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (req.method === "tools/call") {
      return rpcResult(req, requestId, textResult(message, true));
    }

    return rpcError(requestId, -32603, message);
  }
}

async function processStdioLine(line: string): Promise<void> {
  const trimmed = line.trim();
  if (!trimmed) return;

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    process.stdout.write(
      JSON.stringify(rpcError(null, -32700, "Parse error: " + message)) + "\n",
    );
    return;
  }

  if (!isRecord(parsed) || parsed.jsonrpc !== "2.0" || typeof parsed.method !== "string") {
    const id = isRecord(parsed) &&
      (typeof parsed.id === "string" || typeof parsed.id === "number" || parsed.id === null)
      ? parsed.id
      : null;
    process.stdout.write(JSON.stringify(rpcError(id, -32600, "Invalid JSON-RPC request.")) + "\n");
    return;
  }

  const response = await handleRequest(parsed as unknown as JsonRpcRequest);
  if (response !== null) {
    process.stdout.write(JSON.stringify(response) + "\n");
  }
}

function startStdioServer(): void {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  // Serialize input lines so requests cannot interleave stdout writes or race
  // the initial documentation-index load.
  let requestQueue = Promise.resolve();
  rl.on("line", (line: string) => {
    requestQueue = requestQueue
      .then(() => processStdioLine(line))
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        process.stderr.write("[" + SERVER_NAME + "] " + message + "\n");
      });
  });
}

// Exported request handling is import-safe for tests and in-process clients.
// Start stdio only when this file is the executable entry point.
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startStdioServer();
}
