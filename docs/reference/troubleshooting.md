# Troubleshooting

This guide focuses on issues users can diagnose from the installed environment and current UHCR 6.0.0 source. When reporting a problem, include the exact runtime version, source commit, Python version, operating system, CPU/GPU details and a minimal reproducer.

## Start with an environment check

~~~bash
python -c "import sys, uhcr; print(sys.executable); print(sys.version); print(uhcr.__version__); print(uhcr.__file__)"
uhcr --version
uhcr hw
~~~

Confirm that the shell uses the Python environment where UHCR was installed.

## `ModuleNotFoundError: No module named 'uhcr'`

The package is not installed into the active interpreter, or the wrong virtual environment is active.

~~~bash
python -m pip show uhcr
python -m pip install -e .
~~~

Run pip through the same `python` executable used by your application. For a development checkout, install from the runtime source repository after selecting the intended commit.

## `uhcr: command not found`

The console-script directory may not be on `PATH`, or the installed environment is not activated.

~~~bash
python -m pip show uhcr
python -m uhcr.cli --help
~~~

Activate the correct virtual environment and retry `uhcr --help`.

## A JIT-decorated function works but is not compiled

The frontend falls back to the original Python function when its signature or traced operations are unsupported. Check whether eager mode was enabled, whether lazy mode reached the three-call threshold, whether argument types are supported and whether the body uses traced operations rather than unsupported Python/library calls.

Use `verbose=True` for compile-attempt messages and inspect `function.is_compiled`. See [JIT compilation](../user-guide/jit-compilation.md).

## The hardware report shows a GPU, but the operation uses the CPU

The report describes detected capabilities. A backend must also be registered, support the IR function and be selected. CUDA supports selected patterns. Vulkan, ROCm and Metal detection does not prove a corresponding general-purpose JIT backend is registered.

~~~bash
uhcr hw --json
uhcr info --backends
~~~

Reduce the workload to a supported example and verify the operation-level provider where available.

## Tensor matrix multiplication fails

Check that both inputs are 2-D, the left input's column count equals the right input's row count, both tensors use the same dtype and the backend is `auto`, `native` or `blas`.

The explicit BLAS path requires NumPy. The auto path can fall back when NumPy is absent. See [Tensor API](../api-reference/tensor-api.md).

## Native safety library is not loaded

The safety checker looks for a shared library in the package's `native` directory. If it is missing or incompatible, the wrapper falls back to Python behavior.

Inspect build output, compiler and CMake version. The native project specifies C++17 and CMake 3.15 or newer. Do not assume a `SafetyChecker` object means the native library is active; its statistics method reports when Python fallback is used.

## MCP client cannot connect

For local desktop agents, start with stdio:

~~~bash
uhcr mcp_start
~~~

For HTTP, the built-in server listens on loopback by default:

~~~bash
uhcr mcp_start --transport http --host 127.0.0.1 --port 3000
~~~

Use `POST /mcp` for JSON-RPC. The built-in HTTP handler does not add bearer-token authentication or TLS. Do not expose it directly to the public internet.

## MCP load_plugin refuses to load a file

The MCP plugin tool is disabled unless `UHCR_ALLOW_MCP_PLUGINS=1` is set. When enabled, the file must be inside an approved plugin directory. `UHCR_PLUGIN_ALLOWLIST_DIRS` configures additional allowed roots using the platform path separator.

The path check is not a sandbox. Load only code you trust.

## A benchmark is slower than expected

Measure cold and warm calls separately. Include the baseline, input size, dtype, provider, warm-up and environment. Tiny operations may be dominated by Python and dispatch overhead. Attribute NumPy/BLAS results to NumPy, not to a UHCR-native kernel.

See [Benchmark methodology](../benchmarks/methodology.md).

## Report a useful bug

When opening an issue, include the UHCR version and source commit, Python version, OS and architecture, CPU/GPU and driver, the smallest reproducer, expected and actual results, whether JIT compiled or fell back, and the backend/provider and optional dependencies involved.

Use the [UHCR runtime issue tracker](https://github.com/VishveshJoshi89/UHCR/issues) for runtime defects and the [documentation issue tracker](https://github.com/VishveshJoshi89/UHCR-DOCS/issues) for incorrect or missing docs.
