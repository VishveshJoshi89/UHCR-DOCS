# Architecture Overview

UHCR 6.0 is structured as a layered, hardware-aware compilation and execution pipeline:

```mermaid
flowchart TD
    A["Python (@uhcr.jit / Tensor / MCP)"] --> B["IR Lowering & IRBuilder"]
    B --> C["Static IR Validator (validate_ir)"]
    C --> D["Optimization Passes (Folding, DCE, Strength Reduction)"]
    D --> E["Hardware-Aware Backend Dispatch (CUDA / AVX-512 / AVX2 / NEON / RVV / Generic)"]
    E --> F["W^X ExecutableMemory (RW -> RX) + Native Safety Library (ABI v6)"]
```

## Core Subsystems

| Package | Responsibility |
| :--- | :--- |
| `uhcr.api` | `@uhcr.jit`, `uhcr.tensor`, `uhcr.detect()` |
| `uhcr.compiler` | `IRBuilder`, `validate_ir()`, optimization passes, x86-64/AArch64/RISC-V codegen, `ExecutableMemory` |
| `uhcr.runtime` | `UHCRRuntime`, structural hash cache, exact telemetry |
| `uhcr.security` | `SafetyChecker` ctypes bindings to `libuhcr_safety.so` (ABI v6) |
| `uhcr.plugins` | `PluginManager`, `PluginPermissionPolicy` |
| `uhcr.mcp` | Canonical `MCPServer` v6.0.0 (`stdio` & `http`) |

## Next Steps

- [IR Compiler](ir-compiler.md)
- [Backends](backends.md)
- [Memory Management](memory-management.md)
- [Safety Checkers](safety-checkers.md)
