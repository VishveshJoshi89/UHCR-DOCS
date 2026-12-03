# UHCR 6.0 Documentation

**Universal Hardware-Aware Compute Runtime** — a high-performance, safety-first Python JIT compiler and hardware-aware compute runtime for x86-64, AArch64, RISC-V, and CUDA accelerators.

!!! note "UHCR 6.0 Feature Release"
    UHCR 6.0 is a production-ready evolution of UHCR 5.3 with **zero breaking changes**. It introduces native safety guarantees (W^X memory, C++ ABI v6 integer checks), static IR validation, actual compilation telemetry, plugin permission policies, and a canonical Model Context Protocol (MCP) server for AI agents.

---

## Why UHCR 6.0?

UHCR compiles Python functions and tensor operations into native machine code tailored to the host CPU or GPU, while enforcing strict memory and arithmetic safety guarantees.

<div class="grid cards" markdown>

-   :material-shield-check:{ .lg .middle } **Native Safety Guarantees**

    ---

    Enforces **W^X (`RW → RX`)** executable memory protection, **ABI v6** C++ overflow/underflow/division-by-zero checks, and **static IR validation** with infinite loop detection before codegen.

    [:octicons-arrow-right-24: Safety Overview](safety/overview.md)

-   :material-robot:{ .lg .middle } **Canonical MCP Integration**

    ---

    Built-in **JSON-RPC 2.0 MCP server** (`stdio` and `http`) lets Claude Desktop, Cursor, VS Code Copilot, and custom AI agents probe hardware, compile IR, and run benchmarks safely.

    [:octicons-arrow-right-24: MCP Integration](mcp-integration/overview.md)

-   :material-cpu-64-bit:{ .lg .middle } **Hardware-Aware JIT**

    ---

    Automatically detects CPUID features (`AVX-512`, `AVX2`, `NEON`, `RVV`) and CUDA GPUs, compiles via a target-independent IR, and reports **actual telemetry** (`cache_hits`, `last_backend`).

    [:octicons-arrow-right-24: JIT Compilation](user-guide/jit-compilation.md)

-   :material-puzzle:{ .lg .middle } **Sandboxed Plugin System**

    ---

    Extend UHCR with custom backends, kernels, and optimization passes governed by `PluginPermissionPolicy` trust boundaries.

    [:octicons-arrow-right-24: Plugin Development](plugin-development/overview.md)

</div>

---

## Quick Example

```python
import uhcr

# Compile with hardware-aware JIT
@uhcr.jit(eager=True)
def weighted_sum(a, b):
    return (a + b) * 2

result = weighted_sum(10, 20)
print(result)  # 60

# Inspect actual compilation telemetry (NEW in 6.0)
rt = uhcr.get_runtime()
telemetry = rt.get_telemetry()
print(f"Backend: {weighted_sum._uhcr_backend}")
print(f"Cache hits: {telemetry['cache_hits']}, misses: {telemetry['cache_misses']}")
```

---

## What's New in UHCR 6.0

| Capability | UHCR 5.3 | UHCR 6.0 |
| :--- | :--- | :--- |
| **Executable Memory** | RWX pages | Strict **W^X** (`RW → RX`, never RWX) |
| **Safety Library** | Python fallback allowed silently | **ABI v6** native C++ library (`libuhcr_safety.so`), explicit fallback |
| **IR Validation** | Minimal runtime checks | **Static CFG validator** (terminators, targets, div-by-zero, infinite loops) |
| **Telemetry** | Elapsed-time heuristics | Exact `cache_hits`, `cache_misses`, `last_backend`, `_uhcr_backend` |
| **Plugins** | Unrestricted loading | **`PluginPermissionPolicy`** (`allow_untrusted=False` default) |
| **MCP Server** | Experimental / multiple drafts | **Canonical `MCPServer` v6.0.0** (`stdio` + `http` + bearer auth) |

---

## Next Steps

- **New to UHCR?** Follow the [Installation](getting-started/installation.md) and [Quick Start](getting-started/quick-start.md) guides.
- **Upgrading from 5.3?** Read the [Migration Guide](migration/from-5.3.md) — your existing 5.3 code continues to work out of the box.
- **Integrating AI Agents?** Jump to [MCP Getting Started](mcp-integration/getting-started.md).
- **Reviewing Security?** Explore [Safety Guarantees](safety/overview.md) and [Known Limitations](safety/limitations.md).
