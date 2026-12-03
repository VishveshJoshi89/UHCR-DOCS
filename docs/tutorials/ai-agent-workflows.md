# Using UHCR with AI Agents via MCP

This tutorial shows how an AI agent (such as Claude Desktop or Cursor) interacts with UHCR 6.0 over MCP to inspect hardware, compile IR, and verify telemetry.

## 1. Start the MCP Server

```bash
uhcr mcp_start
```

## 2. Agent Workflow Example

A typical AI-assisted optimization loop calls three MCP tools in sequence:

1. **`detect_hardware`**: The agent discovers `"arch": "x86_64"` and `avx2` support.
2. **`compile_ir`**: The agent compiles a kernel and inspects `"backend_used"` and `"compile_time_ms"`.
3. **`get_runtime_telemetry`**: The agent verifies `"cache_hits"` and `"last_cache_hit"` after a second call.
4. **`get_performance_tips`**: The agent retrieves hardware-specific tuning advice.

## 3. Simulating the Workflow in Python

```python
import json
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

## Related Documentation

- [MCP Tools Reference](../mcp-integration/tools-reference.md)
- [AI Agent Integration](../mcp-integration/ai-agent-integration.md)
