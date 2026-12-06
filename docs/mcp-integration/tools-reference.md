# MCP tools reference

The inspected UHCR 6.0.0 source registers nine tools in `uhcr/mcp/tools.py` and publishes input schemas through `uhcr/mcp/schema.py`. Use `tools/list` to discover the exact tools supported by the installed build.

## Available tools

| Tool | Required input | Purpose |
| --- | --- | --- |
| `detect_hardware` | None | Return CPU, GPU and capability-fingerprint information |
| `list_backends` | None | List registered backends and whether each supports the detected profile |
| `list_plugins` | None | List loaded plugins and registered kernels |
| `load_plugin` | `path` | Load a plugin file when MCP opt-in and path checks allow it |
| `compile_ir` | `function_name`, `arg_types`, `return_type` | Build and compile a simple arithmetic IR function |
| `run_benchmark` | `suite`; optional `size` and `iterations` | Compare selected UHCR, Python and optional NumPy workloads |
| `tensor_add` | `a`, `b` | Add two flat float32 arrays |
| `tensor_matmul` | `a`, `a_rows`, `a_cols`, `b`, `b_rows`, `b_cols` | Multiply row-major matrices |
| `get_performance_tips` | None | Return machine-specific performance suggestions |

## Example tool calls

### Detect hardware

~~~json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": { "name": "detect_hardware", "arguments": {} }
}
~~~

### Compile a simple IR function

~~~json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "compile_ir",
    "arguments": {
      "function_name": "add_pair",
      "arg_types": ["i64", "i64"],
      "return_type": "i64",
      "operations": ["add"]
    }
  }
}
~~~

The `compile_ir` response includes success, backend information, compile time, a cache-hit field and an error string. **The cache-hit field is estimated from elapsed time in the MCP tool implementation; it is not authoritative cache telemetry.**

### Add flat vectors

~~~json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "tensor_add",
    "arguments": { "a": [1, 2, 3], "b": [10, 20, 30] }
  }
}
~~~

Both inputs must be flat arrays of equal length. The tool creates float32 tensors and returns the result, provider label and elapsed microseconds.

### Multiply matrices

~~~json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "tensor_matmul",
    "arguments": {
      "a": [1, 2, 3, 4],
      "a_rows": 2,
      "a_cols": 2,
      "b": [5, 6, 7, 8],
      "b_rows": 2,
      "b_cols": 2
    }
  }
}
~~~

The left matrix's column count must equal the right matrix's row count. Inputs are flat row-major float32 values.

## Benchmark suites

`run_benchmark` accepts `scalar_add`, `vector_add`, `matmul`, `loop` or `all`. The default size is 1000 and default iteration count is 100. The tool warms the workload, collects repeated samples and reports a median in microseconds. Measurements are local to the machine and workload; see [Benchmark methodology](../benchmarks/methodology.md).

## Plugin loading boundary

The `load_plugin` tool returns without loading anything unless this opt-in is set:

~~~bash
export UHCR_ALLOW_MCP_PLUGINS=1
~~~

It then restricts the plugin file to approved directories. `UHCR_PLUGIN_ALLOWLIST_DIRS` can configure additional roots using the platform path separator. This is a path allowlist, not a sandbox: plugin code executes inside the server process. Load only reviewed code.

## Errors and protocol behavior

The server accepts JSON-RPC 2.0 requests. Tool exceptions are returned as tool results with `isError` set to true. Unknown tool names return a JSON-RPC method error. Clients should handle errors rather than assuming every call succeeds.

Related: [MCP overview](overview.md), [Getting started](getting-started.md), [Authentication and network exposure](authentication.md), [AI agent integration](ai-agent-integration.md).
