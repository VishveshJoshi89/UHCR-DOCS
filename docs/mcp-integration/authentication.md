# MCP authentication and network exposure

The current UHCR MCP server provides stdio and a minimal HTTP transport. Its HTTP handler does **not** implement bearer-token authentication, API keys, user identity, TLS, or per-tool authorization.

Earlier documentation described an `UHCR_MCP_AUTH_TOKEN` environment variable and HTTP 401 behavior. Those controls are not present in the inspected implementation.

## Recommended option: stdio

For a local IDE or desktop agent, prefer stdio. The client launches the UHCR process and exchanges JSON-RPC messages over its input/output streams. Use the intended virtual-environment interpreter and a trusted working directory.

Stdio avoids opening a network listener. The operating-system account running the process remains the security boundary.

## HTTP transport: loopback

The current server defaults to host `127.0.0.1` and port `3000`. Its routes are:

| Method | Path | Behavior |
| :--- | :--- | :--- |
| GET | `/` | Returns server information and registered tool names |
| POST | `/mcp` | Reads a JSON-RPC request and dispatches it |

Start the local server:

~~~bash
uhcr mcp_start --transport http --host 127.0.0.1 --port 3000
~~~

Do not bind the service to `0.0.0.0` or a public interface unless you provide a separately secured gateway. Setting `UHCR_MCP_AUTH_TOKEN` does not secure this server; the handler does not read that variable.

## When remote access is required

Place the service behind a separately configured reverse proxy or service gateway that provides:

1. TLS termination and certificate management.
2. Strong client authentication and authorization.
3. Network restrictions and rate limits.
4. Request-size and timeout limits.
5. Logging, monitoring, and a revocation process.

This gateway is an external deployment component; it is not supplied by UHCR's MCP server.

## Plugin loading

The MCP `load_plugin` tool is disabled unless `UHCR_ALLOW_MCP_PLUGINS=1`. When enabled, it applies a filesystem allowlist. This is not an isolation boundary; plugin code executes within the Python server process.

See [plugin security](../plugin-development/security-policies.md).

## Version and source

The HTTP/stdio server is implemented in `uhcr/mcp/server.py`; the MCP plugin opt-in and allowlist are implemented in `uhcr/mcp/tools.py`. These observations describe source version **6.0.0**. This page does not claim built-in HTTP authentication.
