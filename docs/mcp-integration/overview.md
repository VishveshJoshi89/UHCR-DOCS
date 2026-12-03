# MCP Integration Overview

UHCR has **two separate MCP servers** with different responsibilities. They can be connected to the same AI agent, but they are not the same process and should not be confused.

## 1. UHCR Docs MCP — documentation and implementation guidance

The TypeScript server in this repository (`UHCR-DOCS/mcp-ts`) is a **read-only documentation server**. It gives AI agents the knowledge they need to understand UHCR before writing code: installation, APIs, JIT usage, tensors, backends, architecture, safety rules, examples, and migration guidance.

It exposes documentation discovery, search, and retrieval tools. It does not inspect the host's hardware, access a running UHCR runtime, compile IR, execute workloads, benchmark, load plugins, or optimize live applications.

GitHub Pages hosts the static documentation and generated index. It does not execute the MCP process; the Docs MCP runs locally as a Node.js stdio process.

## 2. UHCR Runtime MCP — runtime monitoring and optimization

The separate MCP server inside the **UHCR Python package** gives AI agents access to the runtime capabilities implemented by UHCR, such as hardware/backend discovery, runtime telemetry, benchmarking, and supported compute or optimization operations.

This is the server to use when an agent must interact with an installed/running UHCR runtime. It is not hosted by this documentation site.

## Why keep them separate?

- **Docs MCP is the knowledge plane:** it teaches an agent how to use UHCR and what the documented APIs support.
- **Runtime MCP is the execution/operations plane:** it lets the agent inspect or invoke supported UHCR runtime functionality.
- Documentation lookup should remain read-only and safe; it should not implicitly gain machine-control privileges.
- An AI agent may connect to either server independently or to both, depending on whether it needs to learn, operate, or do both.

## Docs MCP tools

- `list_doc_pages` — enumerate documentation pages.
- `get_doc_page` — retrieve a Markdown page.
- `get_section` — retrieve an entire documentation section.
- `search_docs` — search the documentation corpus.
- `get_uhcr_overview` — retrieve the UHCR overview.

All documentation tools are read-only. The Docs MCP also exposes read-only resources and prompts.

## Runtime MCP documentation

The following pages describe the Runtime MCP shipped in the UHCR package:

- [Runtime MCP Getting Started](getting-started.md)
- [Runtime MCP Tools Reference](tools-reference.md)
- [Runtime MCP API Reference](../api-reference/mcp-server.md)
- [AI Agent Integration](ai-agent-integration.md)

## Next steps

- [Build and connect the Docs MCP](https://github.com/VishveshJoshi89/UHCR-DOCS/blob/uhcr_docs_v3/mcp-ts/README.md)
- [Runtime MCP Getting Started](getting-started.md)
- [AI Agent Integration](ai-agent-integration.md)
