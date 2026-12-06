# Frequently asked questions

## Does UHCR compile every Python function?

No. The JIT frontend traces a supported subset of operations and argument types. If tracing or compilation fails, the wrapper can execute the original Python function instead. A correct return value is not proof that a compiled path ran.

Start with [JIT compilation](../user-guide/jit-compilation.md) and [the JIT API reference](../api-reference/jit-decorator.md).

## Does detecting a GPU mean UHCR will use it?

No. Detection, backend registration, selection and successful execution are separate events. The current selector registers generic CPU, AVX2, AVX-512-labelled and CUDA backends. CUDA support is limited to selected IR patterns.

See [Backend selection](../user-guide/backend-selection.md) and [Supported platforms](supported-platforms.md).

## Is AVX-512 a separate optimized code generator?

Not in the inspected 6.0.0 source. The AVX-512-labelled backend inherits its compiler implementation from AVX2. Do not infer AVX-512-specific instruction emission from the backend name alone.

## Is NumPy required?

No. NumPy is not a mandatory dependency in the package metadata. It is required for `Tensor.to_numpy()` and the explicit NumPy/BLAS matrix multiplication path. The `auto` path attempts NumPy for larger matrices and falls back when NumPy is unavailable.

## Why does tensor scalar addition return an unexpected result?

Scalar tensor addition is unfinished in the current source. Use tensor-to-tensor addition with matching shapes and verify the result. See [Tensor API](../api-reference/tensor-api.md).

## Is the native safety library always installed?

No. The Python wrapper attempts to load a platform-specific shared library from the package's native directory. If it is absent or cannot be loaded, the wrapper uses Python fallback behavior. Build and verify the native library explicitly when you require it.

## Does IR validation happen automatically before compilation?

Not in the inspected runtime compile path. `validate_ir()` is standalone. Call it explicitly when you construct IR and need its diagnostics.

## Are plugins sandboxed?

No. The standard plugin manager imports plugin code into the current Python process. Review plugin source and dependencies, and use OS-level isolation for untrusted code.

## Does the MCP HTTP server have authentication?

No built-in bearer-token authentication or TLS is implemented by the inspected HTTP handler. Prefer stdio for local agents. Keep HTTP bound to loopback unless an external gateway provides TLS, authentication, authorization and network restrictions.

## Is UHCR 6.0.0 a published package release?

The package source metadata and `uhcr.__version__` report 6.0.0. A matching public GitHub release/tag was not confirmed during this documentation review. When installing from a package index, print the installed version and compare it with the source commit you intend to use.

## Where should I start?

- New user: [Installation](../getting-started/installation.md) → [Quick start](../getting-started/quick-start.md).
- Application developer: [JIT compilation](../user-guide/jit-compilation.md) and [Tensor operations](../user-guide/tensor-operations.md).
- Backend investigation: [Supported platforms](supported-platforms.md) and [Backend selection](../user-guide/backend-selection.md).
- Contributor: [Contributing](../development/contributing.md) and [Building from source](../development/building-from-source.md).
