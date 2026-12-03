# MCP Integration: Getting Started

UHCR provides two separate MCP servers. They serve different purposes and can be connected to the same AI agent.

## A. UHCR Docs MCP — learning and implementation guidance

Use the Docs MCP when an agent needs to understand UHCR before writing code: installation, APIs, examples, architecture, safety rules, backend behavior, or migration guidance.

From the UHCR-DOCS repository root:

```bash
npm ci
npm run docs:assets
npm run mcp:build
node mcp-ts/dist/server.js
```

Usually the MCP host launches the stdio process directly. Configure it with the absolute path:

```json
{
  "mcpServers": {
    "uhcr-docs": {
      "command": "node",
      "args": ["/absolute/path/to/UHCR-DOCS/mcp-ts/dist/server.js"]
    }
  }
}
```

The Docs MCP provides five read-only tools: `list_doc_pages`, `get_doc_page`, `get_section`, `search_docs`, and `get_uhcr_overview`. It does not inspect hardware or invoke the UHCR runtime.

## B. UHCR Runtime MCP — monitoring and optimization operations

Use the Runtime MCP when an agent needs to interact with an installed UHCR runtime, such as discovering available hardware/backends, reading runtime telemetry, running benchmarks, or invoking other operations supported by that package release.

```bash
uhcr mcp_start
```

This server is shipped inside the UHCR Python package. It is not hosted by this documentation website. Consult the runtime tool reference for the capabilities and security controls implemented by the installed release.

## C. Connect both servers

A compatible agent host can register the two servers independently:

```json
{
  "mcpServers": {
    "uhcr-docs": {
      "command": "node",
      "args": ["/absolute/path/to/UHCR-DOCS/mcp-ts/dist/server.js"]
    },
    "uhcr-runtime": {
      "command": "uhcr",
      "args": ["mcp_start"]
    }
  }
}
```

The runtime entry assumes the UHCR CLI is installed and available on the MCP host's PATH. Keep their permissions and configuration separate. A sensible workflow is to read the docs first, then use runtime tools only for supported actions that the user has authorized.

## Verify the Docs MCP

Run from the UHCR-DOCS repository root:

```bash
npm run docs:assets
npm run mcp:test
```

Then verify in your MCP client that it discovers the five documentation tools and can retrieve a Markdown page.

## Related documentation

- [MCP Integration Overview](overview.md)
- [MCP Tools Reference](tools-reference.md)
- [AI Agent Integration](ai-agent-integration.md)
