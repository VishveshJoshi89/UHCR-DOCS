# MCP tools reference

The MCP server registers **nine tools** in the current source. Tool schemas are provided through `tools/list`; calls are dispatched through `tools/call`.

## Registered tools

| Tool | Purpose | Notes |
| :--- | :--- | :--- |
| `detect_hardware` | Return the detected CPU, GPU, capability and fingerprint information | Discovery does not prove a matching execution backend is available |
| `list_backends` | List registered backends and whether each reports support for the current profile | Support predicates can be broader than a workload's actual opcode coverage |
| `list_plugins` | Return loaded plugin metadata and registered kernel names | This is the registered tool; there is no runtime telemetry tool |
| `load_plugin` | Attempt to load a Python plugin file | Disabled unless `UHCR_ALLOW_MCP_PLUGINS=1`; file path must be within approved directories |
| `compile_ir` | Build a constrained IR function from the supplied type and operation arguments, then ask the runtime to compile it | Does not establish that every IR operation or backend is supported |
| `run_benchmark` | Run a benchmark operation using the handler's accepted arguments | Record the host and method; do not treat a single run as a portable result |
| `tensor_add` | Invoke the tensor-add operation | Check shape and dtype assumptions |
| `tensor_matmul` | Invoke matrix multiplication | The Tensor API can use a NumPy/BLAS route depending on backend selection and dimensions |
| `get_performance_tips` | Return hardware-aware optimization suggestions | Advice is heuristic, not a guarantee of speedup |

The source does **not** register `get_runtime_telemetry`. The current `UHCRRuntime` also does not expose the `get_telemetry()` method described in older documentation.

## JSON-RPC tool discovery

~~~json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
~~~

## Call a tool

For example, request a hardware profile:

~~~json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "detect_hardware",
    "arguments": {}
  }
}
~~~

The server returns MCP tool content as text containing a JSON serialization of the handler result. Exact values depend on the host machine and loaded modules.

## Transport endpoints

For HTTP transport, send JSON-RPC POST requests to `/mcp`. A GET request to `/` returns server information and the current tool names. The stdio transport uses newline-delimited JSON-RPC messages.

## Security boundary

The `load_plugin` handler is disabled by default. When enabled, it restricts the plugin path to an approved directory, but imported Python code still runs inside the server process. Do not expose this tool to untrusted clients. The HTTP server does not implement bearer-token authentication.

## Version context

All nine names listed here are registered by the source labelled **6.0.0** in `uhcr/mcp/tools.py` and `uhcr/mcp/schema.py`. Re-check these registries when upgrading; they are the source of truth for the available tool names.
