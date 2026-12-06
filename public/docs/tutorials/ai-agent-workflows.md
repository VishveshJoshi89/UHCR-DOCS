# AI Agent Workflows & Code Generation

This tutorial shows both ways AI agents work with UHCR 6.0:
1. **Docs-Driven Code Generation** — how an AI agent reads this GitHub Pages site (`llms.txt`, `llms-full.txt`, `mcp-index.json`) to learn UHCR 6.0 APIs and generate verified Python code.
2. **Runtime Tool Execution (`uhcr mcp_start`)** — how a local or remote agent invokes UHCR runtime tools (`detect_hardware`, `compile_ir`, `get_runtime_telemetry`) when `uhcr` is installed.

---

## 1. Docs-Driven Code Generation (No Local Server Needed)

Because GitHub Pages serves static files over HTTPS, any AI agent can discover UHCR 6.0 in three steps:

1. **Fetch `llms.txt`** (`https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt`) to see the full list of sections and canonical page URLs.
2. **Fetch targeted pages or `mcp-index.json`** (`https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json`) to pull exact signatures and constraints for `@uhcr.jit`, `uhcr.tensor`, `UHCRRuntime.get_telemetry()`, and `PluginPermissionPolicy`.
3. **Generate code + self-check against `safety/limitations.md`** so the generated kernel passes `validate_ir()` and W^X memory rules on the first run.

### Example: Fetching `mcp-index.json` in an Agent Script

```python
import json
import urllib.request

INDEX_URL = "https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json"

with urllib.request.urlopen(INDEX_URL) as response:
    docs_index = json.loads(response.read().decode("utf-8"))

# Collect context for JIT + Safety + Runtime API
needed = [
    "api-reference/jit-decorator.md",
    "api-reference/runtime-api.md",
    "safety/overview.md",
    "safety/limitations.md",
]
context = "\n\n".join(
    docs_index["pages"][p]["content"]
    for p in needed
    if p in docs_index["pages"]
)
print(f"Prepared {len(context)} characters of UHCR 6.0 context for codegen.")
```

---

## 2. Runtime Tool Execution (`uhcr mcp_start`)

When `uhcr` is installed locally, start the runtime MCP server so an AI assistant can probe hardware and test IR compilation live:

```bash
uhcr mcp_start
```

A typical AI-assisted optimization loop calls these tools in sequence:

1. **`detect_hardware`**: Discovers `"arch": "x86_64"` and SIMD features such as `avx2`.
2. **`compile_ir`**: Compiles a kernel and inspects `"backend_used"` and `"compile_time_ms"`.
3. **`get_runtime_telemetry`**: Verifies `"cache_hits"` and `"last_cache_hit"` after a second call.
4. **`get_performance_tips`**: Retrieves hardware-specific tuning advice.

### Simulating the Runtime Workflow in Python

```python
from uhcr.mcp.server import MCPServer

server = MCPServer()

# Step 1: Detect hardware
hw_resp = server.handle_request({
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {"name": "detect_hardware", "arguments": {}},
})
print(hw_resp["result"]["content"][0]["text"])

# Step 2: Compile IR
compile_resp = server.handle_request({
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
        "name": "compile_ir",
        "arguments": {
            "function_name": "add",
            "arg_types": ["i64", "i64"],
            "return_type": "i64",
            "operations": ["add"],
        },
    },
})
print(compile_resp["result"]["content"][0]["text"])
```

---

## Related Documentation

- [AI Agent Integration](../mcp-integration/ai-agent-integration.md)
- [MCP Tools Reference](../mcp-integration/tools-reference.md)
- [Safety Overview](../safety/overview.md)
