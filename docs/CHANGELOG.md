# UHCR runtime source notes

This is a source-oriented summary of the implementation described by this site. It does not prove that every capability first appeared in the listed version or that a public package release was published on a particular date.

## Version identity

The inspected runtime branch is `uhcr-v6`. Its `pyproject.toml` metadata and `uhcr.__version__` report **6.0.0**. A matching public GitHub release/tag for UHCR 6.0.0 was not independently confirmed during this documentation review. This page records features **present in the 6.0.0 source**, not a release announcement.

## Capabilities present in the 6.0.0 source

### Python frontend and JIT

- The public package exports `uhcr.jit`.
- The decorator supports `eager` and `verbose`.
- Lazy compilation is attempted after three calls by default; eager mode attempts on the first call.
- Compiled callables are cached by argument signature.
- Unsupported tracing paths fall back to the original Python function.

**User impact:** supported scalar and string expressions can attempt a compiled path without manually building IR. A correct return value does not prove compilation succeeded; inspect `is_compiled` or enable verbose diagnostics.

**Source:** `uhcr/frontend/decorator.py`, `uhcr/__init__.py`.

### Compiler and runtime

- The compiler provides typed IR values, functions, basic blocks, instructions and an IR builder.
- The runtime runs its default optimization pass sequence when `optimize` is enabled.
- The runtime selects a compatible registered backend and caches compiled IR functions.
- `validate_ir()` is a standalone utility; the inspected `UHCRRuntime.compile()` path does not call it automatically.
- The runtime does not expose the previously documented `get_telemetry()` or per-call backend telemetry API.

**User impact:** IR provides a shared representation between frontend and backend. Users building IR directly should call the validator explicitly when its diagnostics are needed.

**Source:** `uhcr/compiler/`, `uhcr/runtime/runtime.py`.

### Hardware discovery and backends

- Hardware discovery reports platform, CPU capabilities, GPU-interface information, memory details and a capability fingerprint.
- The selector registers generic CPU, AVX2, AVX-512-labelled and CUDA implementations.
- The AVX-512-labelled class inherits its compiler implementation from the AVX2 backend.
- CUDA uses the driver API and has limited IR pattern coverage.
- Detection of Vulkan, ROCm or Metal is not proof of a registered, selected and working backend for an operation.

**User impact:** hardware detection helps explain the host; it does not promise that every workload uses an accelerator.

**Source:** `uhcr/hardware/`, `uhcr/backends/`, `uhcr/runtime/runtime.py`.

### Tensor and memory

- Tensor storage uses 64-byte-aligned buffers.
- Tensor addition supports tensor-to-tensor element-wise addition for matching shapes.
- Matrix multiplication supports two-dimensional tensors with compatible shapes and matching dtypes.
- The matrix multiplication `auto` path may delegate larger matrices to NumPy; the UHCR path remains available when NumPy is unavailable.
- Scalar tensor addition is marked unfinished in the current implementation.
- The x86-64 executable-memory helper allocates writable pages and transitions them to read/execute before invoking generated code.

**User impact:** the Tensor API provides convenient numeric building blocks, but operation coverage and the actual provider must be checked per workload.

**Source:** `uhcr/api/tensor.py`, `uhcr/api/ops.py`, `uhcr/runtime/memory_manager.py`, `uhcr/compiler/x86_64/executable_memory.py`.

### Safety utilities

- `SafetyChecker` provides selected array-index and integer arithmetic checks.
- A compiled native library is loaded when available; Python fallback behavior is used when it is not.
- `validate_ir()` reports structural IR diagnostics, including malformed blocks, invalid targets and selected static hazards.
- The validator is standalone, not an automatic proof of safety for arbitrary Python or generated code.

**User impact:** these utilities help diagnose specific classes of errors. They are not an operating-system sandbox, a memory-safe language guarantee or a substitute for isolation.

**Source:** `uhcr/security/runtime_safety.py`, `uhcr/compiler/validator.py`, `uhcr/native/`.

### Plugin system

- Plugins use a `plugin.toml` manifest and an entry point.
- The standard `PluginManager` supports discovery, load, unload and lifecycle callbacks.
- Plugins can register backends, kernels and optimization passes.
- Plugins are imported and executed inside the host Python process.
- MCP plugin loading has a separate opt-in and path allowlist; that is not process isolation.

**User impact:** plugins extend UHCR, but must be treated as trusted executable code.

**Source:** `uhcr/plugins/base.py`, `uhcr/mcp/tools.py`.

### Model Context Protocol (MCP)

- The MCP server implements JSON-RPC 2.0 tool discovery and tool calls.
- Available transports are stdio and a minimal HTTP endpoint.
- The current HTTP handler does not implement built-in bearer-token authentication or TLS.
- The server exposes nine tools in the inspected source.

**User impact:** local stdio is the recommended integration path for desktop agents. Keep HTTP on loopback unless a separately secured gateway is provided.

**Source:** `uhcr/mcp/server.py`, `uhcr/mcp/schema.py`, `uhcr/mcp/tools.py`.

## Performance and release attribution

No universal performance improvement is assigned to 6.0.0 here. The runtime repository contains historical benchmark results, but they are not a controlled before/after comparison of current source on a common set of machines. See [Benchmark results](benchmarks/results.md) and [Version history](migration/version-history.md).

For future product releases, record the exact released version and date from a tag or published artifact, prior behavior, source commit, user-visible example, compatibility implications and reproducible benchmarks. Do not infer a feature's first release from its presence in the latest source tree.
