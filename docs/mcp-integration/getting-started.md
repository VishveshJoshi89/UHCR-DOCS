# Getting Started with the MCP Server

Start the canonical UHCR 6.0 MCP server from either the CLI or Python.

## Starting via CLI

=== "stdio (Default)"

    ```bash
    uhcr mcp_start
    ```

    Recommended for local integrations such as Claude Desktop, Cursor, and VS Code Copilot.

=== "HTTP Transport"

    ```bash
    uhcr mcp_start --transport http --port 3000
    ```

=== "HTTP with Bearer Auth"

    ```bash
    export UHCR_MCP_AUTH_TOKEN=my_secret_token
    uhcr mcp_start --transport http --port 3000
    ```

## Starting via Python API

```python
import os
from uhcr.mcp import start_server

# stdio (default)
start_server(transport="stdio")

# HTTP with bearer token authentication
os.environ["UHCR_MCP_AUTH_TOKEN"] = "my_secret_token"
start_server(transport="http", port=3000)
```

## Verifying the Server

Send a JSON-RPC 2.0 `initialize` or `tools/list` request, or instantiate `MCPServer` directly in Python:

```python
from uhcr.mcp.server import MCPServer

server = MCPServer()
print(f"MCP Server ready with {len(server.list_tools())} tools")
```

## Next Steps

- [MCP Tools Reference](tools-reference.md)
- [AI Agent Integration](ai-agent-integration.md)
- [HTTP Bearer Token Authentication](authentication.md)
