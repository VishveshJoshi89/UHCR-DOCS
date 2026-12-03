# CLI Commands Reference

The `uhcr` command-line interface provides hardware inspection, MCP server management, safety diagnostics, and plugin administration.

## Global Options

```bash
uhcr [--version] [--help] [--config PATH] COMMAND [ARGS...]
```

---

## Hardware Detection (`uhcr hw`)

```bash
uhcr hw
uhcr hw --json
uhcr hw --fingerprint
```

| Flag | Description |
| :--- | :--- |
| `--json` | Emit `HardwareProfile` as machine-readable JSON. |
| `--fingerprint` | Print a stable hardware capability fingerprint hash. |

---

## MCP Server (`uhcr mcp_start`)

```bash
# stdio transport (default, for Claude Desktop / Cursor)
uhcr mcp_start

# HTTP transport
uhcr mcp_start --transport http --port 3000

# HTTP transport with bearer token auth
export UHCR_MCP_AUTH_TOKEN=my_secret_token
uhcr mcp_start --transport http --port 3000
```

---

## Safety Commands (`uhcr safety`)

```bash
uhcr safety status   # Show native library status, ABI version (6), and W^X state
uhcr safety enable   # Enable strict runtime safety checks
uhcr safety disable  # Disable non-critical runtime checks
uhcr safety test     # Run self-test on native overflow/div-by-zero checks
uhcr safety stats    # Display caught safety violation counters
```

---

## Plugin Management (`uhcr plugin`)

```bash
uhcr plugin list                     # List discovered plugins and trust status
uhcr plugin info avx2_optimizer      # Inspect plugin manifest and permissions
uhcr plugin enable avx2_optimizer    # Enable a trusted plugin
uhcr plugin disable avx2_optimizer   # Disable a plugin
```

---

## Environment Variables (UHCR 6.0)

| Variable | Effect |
| :--- | :--- |
| `UHCR_REQUIRE_NATIVE=1` | Forbid Python safety fallback; fail if `libuhcr_safety` is unavailable or ABI != 6. |
| `UHCR_MCP_AUTH_TOKEN=<token>` | Require `Authorization: Bearer <token>` on HTTP MCP requests. |
| `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS=1` | Allow untrusted plugins (**dangerous** — not recommended in production). |
