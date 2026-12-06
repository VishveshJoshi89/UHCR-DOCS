# UHCR architecture overview

UHCR is organized as a Python-facing runtime with separate frontend, compiler, hardware-discovery, backend, memory, plugin, and MCP components. The design tries to keep workload description independent of the machine-specific implementation chosen for supported operations.

## High-level execution path

~~~text
Application
  |
  +-- Python API (@uhcr.jit / Tensor / detect)
          |
          +-- JIT frontend traces supported Python operations
          |        |
          |        v
          |     Typed IR / IRBuilder
          |        |
          |        v
          |     Optimization pipeline (when enabled)
          |        |
          |        v
          |     Backend selection
          |        |
          |        v
          |     Backend compilation and callable
          |
          +-- Tensor API (aligned buffers and tensor operations)
          |
          +-- Hardware profile (discovery and fingerprint)

Optional adjacent interfaces:
  Plugin manager       -> backend / kernel / pass registries
  MCP server           -> selected tools over stdio or HTTP
  IR validator         -> standalone structural diagnostics
  SafetyChecker        -> selected arithmetic and index checks
~~~

This diagram intentionally shows the IR validator and safety checker as separate utilities. In the reviewed 6.0.0 source, `UHCRRuntime.compile()` does not automatically call `validate_ir()`, and the safety checker is not an automatic verifier for every generated instruction.

## Main subsystems

| Subsystem | Main source locations | Responsibility |
| :--- | :--- | :--- |
| Public API | `uhcr/__init__.py` | Exposes JIT, tensor creation, hardware detection, runtime access and IR compilation |
| JIT frontend | `uhcr/frontend/decorator.py` | Wraps Python functions, tracks calls, traces supported signatures, caches compiled callables, and falls back to Python when needed |
| IR and builder | `uhcr/compiler/ir.py`, `uhcr/compiler/ir_builder.py` | Defines types, functions, blocks, instructions and builder helpers |
| Optimizations | `uhcr/compiler/passes/` | Implements configured IR transformations such as constant folding, dead-code elimination, strength reduction and common-subexpression elimination |
| Runtime | `uhcr/runtime/runtime.py` | Runs optimization passes, selects a backend, compiles IR functions and caches compiled functions |
| Hardware discovery | `uhcr/hardware/` | Probes operating system, CPU features, GPU interfaces, memory and capability fingerprint |
| Backends | `uhcr/backends/` | Registers generic CPU, AVX2, AVX-512-labelled and CUDA implementations |
| Tensor and memory | `uhcr/api/tensor.py`, `uhcr/runtime/memory_manager.py` | Implements aligned buffers and selected tensor operations |
| Safety utilities | `uhcr/compiler/validator.py`, `uhcr/security/runtime_safety.py`, `uhcr/compiler/x86_64/executable_memory.py` | Provides separate IR, arithmetic/index and executable-memory helpers |
| Plugins | `uhcr/plugins/base.py` | Loads manifest-based plugins and exposes extension registries |
| MCP | `uhcr/mcp/` | Exposes selected runtime functions to compatible local tools |

## Important implementation boundaries

- The JIT frontend compiles a supported subset, not arbitrary Python.
- A JIT function can return a correct result through its original Python function when compilation fails.
- Runtime caching does not currently expose a public telemetry API.
- `validate_ir()` is standalone, not wired into the normal runtime compile path.
- The current AVX-512 backend inherits its compiler implementation from AVX2.
- CUDA covers selected IR patterns; device detection is not proof of workload support.
- The x86-64 executable-memory helper performs an RW-to-RX transition, but this is not a repository-wide guarantee for every native allocation.
- Plugins execute in-process and are not sandboxed.
- The built-in MCP HTTP handler does not implement bearer-token authentication.

## Version and release context

The subsystems above are present in the source labelled **6.0.0**. That statement identifies the current documented source series; it does not claim every subsystem was first released in 6.0. See [version history](../migration/version-history.md) for feature attribution and benchmark evidence.
