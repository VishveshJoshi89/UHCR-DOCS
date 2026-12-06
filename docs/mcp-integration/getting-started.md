# Start the UHCR MCP server

This guide starts the MCP server locally and verifies it using the supported transports. The implementation provides stdio and a simple HTTP endpoint.

## Before you begin

Install UHCR in an active Python environment and verify the import:

~~~bash
python -c "import uhcr; print(uhcr.__version__)"
~~~

The documented source series reports version `6.0.0`.

## Option A: stdio (recommended for local clients)

Start the server:

~~~bash
uhcr mcp_start
~~~

The default transport is stdio. The server reads one JSON-RPC request per input line and writes responses to stdout; its ready message is written to stderr.

A desktop agent typically launches the process itself and communicates over stdin/stdout. Use the exact Python executable from the virtual environment in the client configuration so the same UHCR installation is used.

## Option B: HTTP on loopback

Start the HTTP transport:

~~~bash
uhcr mcp_start --transport http --host 127.0.0.1 --port 3000
~~~

The server exposes:
- `GET http://127.0.0.1:3000/` for server information and the tool-name list.
- `POST http://127.0.0.1:3000/mcp` for a JSON-RPC request.

Send a tool-discovery request:

~~~bash
curl -sS http://127.0.0.1:3000/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
~~~

Or inspect the server's status endpoint:

~~~bash
curl -sS http://127.0.0.1:3000/
~~~

## Start from Python

~~~python
from uhcr.mcp import start_server

# Blocks while the server handles stdio messages.
start_server(transport="stdio")

# For a separate local HTTP process:
# start_server(transport="http", host="127.0.0.1", port=3000)
~~~

The server is blocking; run it in a dedicated process or service rather than in the main thread of an interactive application.

## Important: no built-in HTTP bearer authentication

The current HTTP request handler does not inspect an Authorization header or the `UHCR_MCP_AUTH_TOKEN` environment variable. Do not copy older examples that suggest setting that variable protects the endpoint. Use stdio or put HTTP behind a gateway that implements authentication, TLS, request limits, and access controls.

## Next steps

- [Tools reference](tools-reference.md) lists all registered tools.
- [AI-agent integration](ai-agent-integration.md) explains client-side setup patterns.
- [Authentication and exposure](authentication.md) covers the current security boundary.
