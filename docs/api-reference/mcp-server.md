# MCP server API

UHCR's Python MCP server implements a small JSON-RPC 2.0 interface for discovering and invoking the tools registered by the runtime.

## Imports

~~~python
from uhcr.mcp import start_server
from uhcr.mcp.server import MCPServer
~~~

## Start the server

The module-level helper starts a blocking server loop:

~~~python
from uhcr.mcp import start_server

start_server(transport="stdio")
~~~

For local HTTP access:

~~~python
start_server(transport="http", host="127.0.0.1", port=3000)
~~~

The supported transports in the server implementation are `stdio` and `http`. The CLI parser contains an `sse` option, but the MCP server does not implement an SSE transport; do not rely on that choice.

## MCPServer constructor and methods

~~~python
server = MCPServer(transport="stdio", port=3000, host="127.0.0.1")
server.run()
~~~

The class exposes these methods:

| Method | Behavior |
| :--- | :--- |
| `run()` | Starts the selected transport |
| `run_stdio()` | Reads newline-delimited JSON-RPC requests from stdin and writes responses to stdout |
| `run_http()` | Starts the built-in HTTP server |

The class does **not** expose public `list_tools()` or `handle_request()` methods. The request dispatcher is a private module-level function named `_handle_request`. Discover tools using the protocol method `tools/list`, not through a non-existent Python convenience method.

## Protocol methods

The internal dispatcher handles:

- `initialize`
- `tools/list`
- `tools/call`
- `notifications/initialized`

The `initialize` response reports MCP protocol version `2024-11-05`. Tool calls return content blocks containing a JSON-serialized handler result.

## HTTP routes

| HTTP method | Path | Purpose |
| :--- | :--- | :--- |
| GET | `/` | Server status, version, transport and registered tool names |
| POST | `/mcp` | JSON-RPC 2.0 request body |

The HTTP implementation does not provide bearer-token authentication or TLS. The default host is `127.0.0.1`; do not bind to a public interface without a separately secured gateway. See [authentication and exposure](../mcp-integration/authentication.md).

## Tool registry

The nine tool schemas are defined in `uhcr/mcp/schema.py`; handler functions are registered in `uhcr/mcp/tools.py`. The current names are:

`detect_hardware`, `list_backends`, `list_plugins`, `load_plugin`, `compile_ir`, `run_benchmark`, `tensor_add`, `tensor_matmul`, and `get_performance_tips`.

There is no `get_runtime_telemetry` tool in the inspected 6.0.0 source.

## Where it lives and version context

- Server and JSON-RPC dispatch: `uhcr/mcp/server.py`.
- Tool handlers: `uhcr/mcp/tools.py`.
- Tool schemas: `uhcr/mcp/schema.py`.

This API describes the source labelled **6.0.0**. The documentation records actual exposed methods and does not claim support for methods that exist only in earlier design notes.
