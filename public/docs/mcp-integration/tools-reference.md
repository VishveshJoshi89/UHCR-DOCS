# MCP Tools Reference

UHCR 6.0 registers 9 canonical tools on `MCPServer` over JSON-RPC 2.0 (`2024-11-05`).

## Registered Tools

| Tool Name | Description |
| :--- | :--- |
| `detect_hardware` | Returns `HardwareProfile` (architecture, CPUID/SIMD features, CUDA availability, core count). |
| `list_backends` | Lists available execution backends (`cuda`, `cpu_avx512`, `cpu_avx2`, `cpu_generic`, etc.). |
| `compile_ir` | Compiles an IR function specification, runs `validate_ir()`, and returns `backend_used`, `compile_time_ms`, and exact `cache_hit`. |
| `run_benchmark` | Executes a hardware-aware benchmark suite and returns timing results. |
| `load_plugin` | Loads a plugin directory subject to `PluginPermissionPolicy` (`allow_untrusted=False` by default). |
| `get_runtime_telemetry` | Returns actual `cache_hits`, `cache_misses`, `last_cache_hit`, and `last_backend`. |
| `tensor_add` | Performs element-wise tensor addition using 64-byte aligned `Tensor` buffers. |
| `tensor_matmul` | Performs hardware-accelerated matrix multiplication on two tensors. |
| `get_performance_tips` | Returns workload-specific optimization recommendations for the detected hardware. |

## Example JSON-RPC 2.0 Call (`compile_ir`)

Request:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "compile_ir",
    "arguments": {
      "function_name": "add",
      "arg_types": ["i64", "i64"],
      "return_type": "i64",
      "operations": ["add"]
    }
  }
}
```

Response:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\": true, \"backend_used\": \"cpu_avx2\", \"compile_time_ms\": 0.823, \"cache_hit\": false}"
      }
    ],
    "isError": false
  }
}
```

## Example: `get_runtime_telemetry`

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_runtime_telemetry",
    "arguments": {}
  }
}
```

## Related Documentation

- [AI Agent Integration](ai-agent-integration.md)
- [MCPServer API Reference](../api-reference/mcp-server.md)
