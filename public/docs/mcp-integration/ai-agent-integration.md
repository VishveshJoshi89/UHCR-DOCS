# AI Agent Integration

Connect UHCR 6.0 to desktop AI assistants and coding agents using the canonical `stdio` or `http` MCP transport.

## Claude Desktop

Add UHCR to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "uhcr": {
      "command": "uhcr",
      "args": ["mcp_start"],
      "env": {
        "UHCR_REQUIRE_NATIVE": "1"
      }
    }
  }
}
```

Restart Claude Desktop. UHCR tools (`detect_hardware`, `compile_ir`, `tensor_matmul`, `get_runtime_telemetry`, etc.) will appear in the tool picker.

## Cursor & VS Code Copilot

=== "Cursor (`.cursor/mcp.json`)"

    ```json
    {
      "mcpServers": {
        "uhcr": {
          "command": "uhcr",
          "args": ["mcp_start"]
        }
      }
    }
    ```

=== "VS Code (`.vscode/mcp.json`)"

    ```json
    {
      "servers": {
        "uhcr": {
          "type": "stdio",
          "command": "uhcr",
          "args": ["mcp_start"]
        }
      }
    }
    ```

## Remote Agents over HTTP

For containerized or remote agents, run UHCR over HTTP with bearer authentication:

```bash
export UHCR_MCP_AUTH_TOKEN="replace-with-strong-random-token"
uhcr mcp_start --transport http --port 3000
```

Configure the client with `Authorization: Bearer <token>` on requests to `http://<host>:3000`.

## UHCR Docs TypeScript MCP Server (`mcp-ts`)

Because GitHub Pages serves static files only (it cannot run Python's `mcp/server.py`), this repository also includes a lightweight **TypeScript MCP server** in `mcp-ts/` that gives AI agents instant `stdio` access to all UHCR 6.0 documentation (`list_doc_pages`, `get_doc_page`, `search_docs`, `get_uhcr_overview`) from local `docs/` or GitHub Pages:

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

## Safety for Agentic Workflows

- **Plugin Loading**: `load_plugin` enforces `PluginPermissionPolicy(allow_untrusted=False)` so an AI agent cannot load arbitrary untrusted plugins unless explicitly permitted.
- **IR Validation**: `compile_ir` runs `validate_ir()` before generating native code, returning structured `isError: true` diagnostics on invalid IR or unconditional infinite loops.

## Next Steps

- [Authentication](authentication.md)
- [AI Agent Workflows Tutorial](../tutorials/ai-agent-workflows.md)
