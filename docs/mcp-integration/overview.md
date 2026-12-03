# MCP Integration Overview

UHCR 6.0 ships a single, canonical **Model Context Protocol (MCP)** server (`uhcr.mcp.server.MCPServer` v6.0.0) that lets AI agents inspect hardware, compile IR, run benchmarks, execute tensor operations, and read actual runtime telemetry over **JSON-RPC 2.0**.

!!! note "UHCR 6.0 Feature"
    UHCR 6.0 consolidates all earlier experimental MCP drafts into one canonical `MCPServer` implementing MCP protocol version `2024-11-05` with `stdio` and `http` transports.

## Capabilities Exposed to AI Agents

- **Hardware Discovery**: `detect_hardware`, `list_backends`
- **JIT Compilation & Telemetry**: `compile_ir`, `get_runtime_telemetry`
- **Tensor Compute**: `tensor_add`, `tensor_matmul`
- **Benchmarking & Tuning**: `run_benchmark`, `get_performance_tips`
- **Plugin Loading**: `load_plugin` (enforced by `PluginPermissionPolicy`)

## Supported Transports

| Transport | Use Case | Authentication |
| :--- | :--- | :--- |
| **`stdio`** | Local desktop IDEs & agents (Claude Desktop, Cursor, VS Code Copilot) | OS process isolation |
| **`http`** | Remote agents, CI services, containerized runners | Optional Bearer Token (`UHCR_MCP_AUTH_TOKEN`) |

## Next Steps

- [Getting Started with MCP](getting-started.md)
- [MCP Tools Reference](tools-reference.md)
- [AI Agent Integration](ai-agent-integration.md)
- [Authentication](authentication.md)
