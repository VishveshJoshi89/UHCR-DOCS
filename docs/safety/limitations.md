# Safety and implementation limitations

UHCR combines Python APIs with native code generation, native memory, optional C++ helpers, and dynamically loaded plugins. Understanding its boundaries is essential before using it for untrusted code or production workloads.

This page deliberately distinguishes **implemented mechanisms** from **guarantees that the current source does not provide**.

## What is implemented in the current 6.0.0 source?

- The x86-64 `ExecutableMemory` helper allocates writable memory and transitions it to read/execute before returning a callable.
- The runtime safety wrapper can use a native shared library for selected index and integer checks.
- A standalone IR validator checks several structural properties of IR functions.
- MCP plugin loading is disabled by default and, when enabled, checks file type and whether the resolved path is within an allowlisted directory.
- Standard plugins have a manifest-based loader and lifecycle hooks.

## What is not guaranteed?

### No complete process sandbox

Plugin code is imported and executed in the UHCR process. The standard `PluginManager` does not enforce a general `PluginPermissionPolicy`, and it does not isolate plugins in another process. MCP path allowlisting controls *where* the plugin file must live; it does not constrain what the imported Python code can do once it runs.

Run untrusted plugins in an independently isolated environment.

### No automatic IR validation boundary

`validate_ir()` is a standalone function. The current `UHCRRuntime.compile()` path does not invoke it. A user who requires IR diagnostics should call the validator explicitly before compilation.

### Native safety can fall back

`SafetyChecker` attempts to load a native shared library and catches load failures. The wrapper then uses Python fallbacks. It has no `allow_python_fallback=False` parameter and no verified `UHCR_REQUIRE_NATIVE` environment switch in the inspected version.

### W^X scope is not repository-wide

The x86-64 executable-memory helper follows an RW-to-RX lifecycle. A separate hardware helper in the repository uses an RWX allocation. The safer statement is that a particular JIT memory helper uses W^X—not that every executable allocation in UHCR has been proven W^X.

### Static loop analysis is necessarily limited

The validator can report obvious structural cycles with no path to a return. It cannot decide termination of arbitrary input-dependent programs. A CFG path to a return does not prove that the program will take that path for every runtime input.

### Hardware detection does not prove backend coverage

A machine can report AVX-512, CUDA, Vulkan, Metal, ROCm, or other interfaces without every corresponding UHCR backend being available or fully optimized. In particular, the current `cpu_avx512` class inherits the AVX2 compiler implementation, and CUDA covers limited IR patterns.

### JIT compilation is a supported subset

The decorator can fall back to executing the original Python function when tracing or compilation does not succeed. A correct return value does not, by itself, prove native execution.

### Tensor operators are not all complete

Tensor-to-tensor addition and matrix multiplication have implementation paths. Scalar tensor addition is marked TODO in the current source. Verify each operation and dtype before relying on it.

## Guidance for production use

1. Pin the runtime to a reviewed commit or release artifact.
2. Run tests on the exact OS, CPU, GPU, and driver combination you will deploy.
3. Keep HTTP MCP local unless you provide a secured transport boundary outside UHCR.
4. Do not load untrusted plugins in the host process.
5. Validate manually constructed IR with `validate_ir()` before using it.
6. Verify whether the native safety library loaded; do not assume a Python wrapper means a native component is active.
7. Measure and test each backend/workload combination.
8. Treat JIT output as native code executing with the process's privileges.

## Where to report issues

Use the runtime repository's issue tracker for implementation bugs and the documentation repository's issue tracker for inaccurate or missing guidance. Include the runtime commit, platform details, minimal reproducer, and whether the native or Python fallback path was active.

## Version context

These caveats describe the source labelled **6.0.0**. They should be revisited as implementation changes land; a later version may close a limitation, but the docs should only say so after the corresponding source and tests are verified.
