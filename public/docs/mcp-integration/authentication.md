# MCP Authentication

When running the UHCR 6.0 MCP server over HTTP (`--transport http`), you can require bearer token authentication using the `UHCR_MCP_AUTH_TOKEN` environment variable.

## Enabling Bearer Token Authentication

```bash
export UHCR_MCP_AUTH_TOKEN="my_secret_token"
uhcr mcp_start --transport http --port 3000
```

Or in Python:

```python
import os
from uhcr.mcp import start_server

os.environ["UHCR_MCP_AUTH_TOKEN"] = "my_secret_token"
start_server(transport="http", port=3000)
```

## Making Authenticated Requests

Include the `Authorization: Bearer <token>` header in every HTTP request:

```bash
curl -X POST http://127.0.0.1:3000/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer my_secret_token" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "detect_hardware",
      "arguments": {}
    }
  }'
```

Requests missing a valid bearer token receive HTTP `401 Unauthorized`.

## Security Best Practices

1. **Always set `UHCR_MCP_AUTH_TOKEN`** when binding `--transport http` beyond `127.0.0.1` or in shared environments.
2. **Terminate TLS** behind a reverse proxy (Nginx, Caddy, Envoy) when exposing the HTTP MCP endpoint across a network.
3. **Keep `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS` unset** (default) so remote callers cannot load untrusted native plugins.

## Related Documentation

- [Getting Started with MCP](getting-started.md)
- [Plugin Security Policies](../plugin-development/security-policies.md)
