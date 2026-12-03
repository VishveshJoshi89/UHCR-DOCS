# `MCPServer` API Reference

Canonical Model Context Protocol server (`v6.0.0`, JSON-RPC 2.0, MCP protocol `2024-11-05`).

## Imports

```python
from uhcr.mcp import start_server
from uhcr.mcp.server import MCPServer
```

## `start_server(transport="stdio", host="127.0.0.1", port=3000)`

Starts the canonical MCP server using either `"stdio"` or `"http"` transport.

- **Environment variables**:
  - `UHCR_MCP_AUTH_TOKEN`: Enables HTTP `Authorization: Bearer <token>` enforcement.
  - `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS`: Must remain unset (`False`) in production.

## `MCPServer` Class

```python
server = MCPServer()
tools = server.list_tools()
response = server.handle_request({
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {"name": "get_runtime_telemetry", "arguments": {}},
})
```

### Methods

- **`list_tools() -> list[dict]`**: Returns JSON Schema definitions for all 9 registered tools.
- **`handle_request(payload: dict) -> dict`**: Dispatches a single JSON-RPC 2.0 request (`initialize`, `tools/list`, `tools/call`) and returns a JSON-RPC 2.0 response.
- **`run_stdio()`**: Runs the blocking stdin/stdout JSON-RPC loop.
- **`run_http(host="127.0.0.1", port=3000)`**: Starts the HTTP JSON-RPC endpoint.
