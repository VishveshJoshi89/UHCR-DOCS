# UHCR Docs TypeScript MCP Server

A fast, zero-runtime-dependency TypeScript MCP server (`v6.0.0`) that lets AI agents query UHCR 6.0 documentation from local `docs/` or GitHub Pages (`https://vishveshjoshi89.github.io/UHCR-DOCS/`).

> **Note:** GitHub Pages hosts static files only and cannot execute Python (`mcp/server.py`). Use this TypeScript MCP server for documentation discovery, and use `uhcr mcp_start` locally when you want AI agents to run hardware detection, JIT compilation, or benchmarks.

## Build & Run

```bash
cd mcp-ts
npm install
npm run build
npm start
```

## Tools Exposed

- `list_doc_pages` — list all 48 UHCR 6.0 documentation pages and GitHub Pages URLs
- `get_doc_page` — retrieve any Markdown page (e.g. `safety/memory-protection.md`)
- `search_docs` — search across all documentation pages with snippets
- `get_uhcr_overview` — retrieve the UHCR 6.0 overview

## Claude Desktop / Cursor Configuration

```json
{
  "mcpServers": {
    "uhcr-docs": {
      "command": "node",
      "args": ["/path/to/UHCR-DOCS/mcp-ts/dist/server.js"]
    }
  }
}
```
