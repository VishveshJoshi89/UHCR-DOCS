# Model Context Protocol (MCP) integration

UHCR includes a small Model Context Protocol (MCP) server that exposes selected runtime operations to compatible AI assistants and developer tools. An MCP client can discover tools and call them using JSON-RPC 2.0.

The server is implemented in `uhcr/mcp/server.py`; handlers and schemas live in `uhcr/mcp/tools.py` and `uhcr/mcp/schema.py`.

## Why connect UHCR to an agent?

A local agent can ask UHCR about the current machine, list registered backends, build and compile a constrained IR function, run a benchmark, or invoke supported tensor operations. This is useful when an agent is helping inspect a developer workstation or automate a controlled experiment.

MCP is an interface to selected tools—not a general-purpose remote Python execution service.

## Available transports

| Transport | How it works | Recommended use |
| :--- | :--- | :--- |
| `stdio` | Reads newline-delimited JSON-RPC requests from stdin and writes responses to stdout | Local IDE and desktop-agent integration |
| `http` | Serves a simple HTTP endpoint; POST requests to `/mcp` carry JSON-RPC | Local development or a separately secured service environment |

The server binds HTTP to `127.0.0.1` by default. The inspected HTTP handler does not implement bearer-token authentication, TLS, or user authorization. Do not expose it directly to an untrusted network.

## Tool groups

The v6 source registers nine tools:

- **Discover:** `detect_hardware`, `list_backends`
- **Inspect plugins:** `list_plugins`
- **Compile:** `compile_ir`
- **Benchmark:** `run_benchmark`
- **Tensor operations:** `tensor_add`, `tensor_matmul`
- **Recommendations:** `get_performance_tips`
- **Plugin loading:** `load_plugin` (disabled unless explicitly enabled and path-allowlisted)

There is no `get_runtime_telemetry` tool in the current registry.

## Protocol lifecycle

The server handles `initialize`, `tools/list`, `tools/call`, and the `notifications/initialized` notification. The protocol version returned by the implementation is `2024-11-05`.

## Security notes

- Prefer stdio for local clients.
- Keep HTTP bound to loopback unless you put a properly authenticated and encrypted gateway in front of it.
- The HTTP server itself has no bearer-token check.
- MCP plugin loading is disabled by default. Enabling it does not sandbox imported code.
- Plugins execute in the UHCR Python process; see [plugin security](../plugin-development/security-policies.md).

## Version and source

The MCP server and tool registry described here are present in the source labelled **6.0.0**. The actual entry points are `MCPServer` and `start_server()` in `uhcr/mcp/server.py`. See [getting started](getting-started.md), [tools reference](tools-reference.md), and [authentication and exposure](authentication.md).
