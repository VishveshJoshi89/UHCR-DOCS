# Migration planning: UHCR 5.3 to the 6.0.0 source

This page helps users assess an existing 5.3-based application against the source currently labelled **UHCR 6.0.0**.

> **Compatibility warning:** Available repository evidence does not establish that every public 5.3 API is backward compatible with the current source. Do not treat this guide as a zero-breaking-change guarantee. Test against the exact 6.0.0 commit or distribution you intend to deploy.

## Before you migrate

Record the runtime and environment:

~~~bash
python -c "import sys, uhcr; print(sys.version); print(uhcr.__version__); print(uhcr.__file__)"
uhcr --version
uhcr hw --json
~~~

Also record the OS, CPU model and features, GPU driver, optional dependencies, plugins and MCP configuration. Pin the source commit or package artifact used for testing.

## Differences to check in the current source

| Area | Current source behavior | What to verify |
| --- | --- | --- |
| JIT decorator | `uhcr.jit` supports `eager` and `verbose`; lazy compilation is attempted after three calls | Verify decorated functions and actual argument signatures. Unsupported operations can fall back to Python. |
| Runtime compiler | `UHCRRuntime.compile()` accepts an IR `Function` | Use the JIT frontend for supported Python functions; do not pass an arbitrary Python callable to this method. |
| IR validation | `validate_ir()` is standalone | Call it explicitly before compiling hand-built IR when validation is required. |
| Backend selection | Registered backends are checked against detected profile and IR | Re-test assumptions about AVX-512, CUDA and other reported GPU APIs. |
| Tensor API | Tensor addition and 2-D matrix multiplication have shape/dtype requirements | Test the exact tensor operations you use. Scalar tensor addition is unfinished. |
| Safety checker | `SafetyChecker(strict_mode=True)` provides selected checks and may use Python fallback | Verify whether the native shared library is loaded if native checks are required. |
| Plugin manager | Manifest-based plugins are imported in-process; no general `PluginPermissionPolicy` is implemented | Review all plugin code and dependencies. |
| MCP server | Stdio and minimal HTTP transport are implemented; HTTP has no built-in bearer authentication | Reconfigure clients for the actual endpoint. Keep HTTP loopback-only unless a secure gateway is provided. |
| Runtime telemetry | No public `get_telemetry()` or `_uhcr_backend` API was found | Remove or replace integrations that depend on those previously documented members. |

These notes describe the current source, not a complete diff against an independently verified 5.3 release tag. Confirm each change against the version you currently run.

## A safe migration sequence

### 1. Create a clean test environment

~~~bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
~~~

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1`.

### 2. Install the exact source under test

~~~bash
git clone https://github.com/VishveshJoshi89/UHCR.git
cd UHCR
git checkout uhcr-v6
python -m pip install -e .
~~~

For reproducible builds, record the commit SHA and use that exact commit in later tests. Package-index publishing and the source branch can move independently; verify `uhcr.__version__` after installation.

### 3. Run smoke tests

~~~bash
python -c "import uhcr; print(uhcr.__version__)"
uhcr --help
uhcr hw
~~~

Test all application JIT functions, tensor shapes/dtypes, directly constructed IR, native safety loading, plugins and MCP client calls. Include container or service workflows if you use `docker`, `k8s` or `serve`.

### 4. Check security boundaries

Treat native code and plugins as code running with the current process privileges. Prefer MCP stdio for local agents. The HTTP endpoint has no built-in authentication; use a separately secured gateway before remote access.

### 5. Compare correctness before measuring speed

First compare results against a known-good reference. Only then compare cold compilation, warm execution and end-to-end application time. See [Benchmark methodology](../benchmarks/methodology.md).

## Related references

- [Breaking changes and compatibility](breaking-changes.md)
- [JIT decorator](../api-reference/jit-decorator.md)
- [Runtime API](../api-reference/runtime-api.md)
- [Tensor API](../api-reference/tensor-api.md)
- [Backend selection](../user-guide/backend-selection.md)
- [Safety overview](../safety/overview.md)
- [MCP authentication and exposure](../mcp-integration/authentication.md)
- [Plugin security and trust](../plugin-development/security-policies.md)
