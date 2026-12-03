# MCP Integration: Getting Started

UHCR has two distinct MCP servers. Choose the server that matches the work the agent needs to perform.

## A. Start the UHCR Docs MCP

Use this server when an AI agent needs to learn how to install UHCR, understand its APIs, read examples, or plan an implementation. It is a read-only documentation service.

From the UHCR-DOCS repository root:

```bash
npm ci
npm run docs:assets
npm run mcp:build
node mcp-ts/dist/server.js
```

The server uses stdio, so it is normally launched directly by the AI host rather than in a separate terminal. Configure the host with an entry like:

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

The Docs MCP offers `list_doc_pages`, `get_doc_page`, `get_section`, `search_docs`, and `get_uhcr_overview`. It does not call the UHCR runtime.

## B. Start the UHCR Runtime MCP

Use this server when an AI agent needs to interact with the installed UHCR runtime for hardware/backend discovery, telemetry, benchmarks, or other tools implemented by the package.

```bash
uhcr mcp_start
```

The runtime server is provided by the UHCR Python package, not by this documentation website. Its available transports, tool permissions, and configuration are defined by the installed UHCR release. See [Runtime MCP Tools Reference](tools-reference.md) and [Runtime MCP API Reference](../api-reference/mcp-server.md).

## C. Connect both servers to one AI agent

You can register both servers as separate MCP entries. This allows the agent to consult documentation first and then use the Runtime MCP when it needs to perform a supported runtime action.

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

The runtime entry assumes the UHCR CLI is installed and available on the MCP host's PATH. Keep each server's configuration and permissions independent.

## Verify the Docs MCP

Run its automated checks from the repository root:

```bash
npm run docs:assets
npm run mcp:test
```

For an MCP client, verify that the Docs MCP lists five documentation tools and that `search_docs` or `get_doc_page` returns Markdown content.

## Next steps

- [Docs MCP README](../../mcp-ts/README.md)
- [Runtime MCP Tools Reference](tools-reference.md)
- [AI Agent Integration](ai-agent-integration.md)
