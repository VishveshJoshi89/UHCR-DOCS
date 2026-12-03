# Installation

UHCR 6.0 supports **Python 3.10+** on Linux, macOS, and Windows (x86-64, AArch64, and RISC-V).

## Standard Installation

Install the core UHCR package from PyPI:

```bash
pip install uhcr
```

This installs the Python runtime, target-independent IR compiler, MCP server (`uhcr mcp_start`), and the prebuilt native safety library (`libuhcr_safety.so` / `.dylib` / `.dll`) compiled with portable baseline flags (`-O3 -fPIC -fstack-protector-strong`).

### Optional Extras

=== "CUDA Support"

    ```bash
    pip install "uhcr[cuda]"
    ```

    Enables NVIDIA CUDA PTX code generation and GPU tensor dispatch. Requires CUDA Toolkit 12.0+ and a compatible NVIDIA driver.

=== "MCP HTTP Transport"

    ```bash
    pip install "uhcr[mcp]"
    ```

    Includes dependencies for running the canonical MCP server over HTTP with bearer token authentication.

=== "All Extras"

    ```bash
    pip install "uhcr[all]"
    ```

---

## Verifying Your Installation

Verify that the native safety library (ABI v6) and runtime load without falling back to Python:

```bash
python3 -c "
from uhcr.security.runtime_safety import SafetyChecker
sc = SafetyChecker()
print(f'ABI: {sc.abi_version}, Version: {sc.native_version}, Mode: {sc.backend_mode}')
"
```

Expected output:

```text
ABI: 6, Version: 6.0.0, Mode: native
```

You can also inspect your hardware profile via the CLI:

```bash
uhcr hw
```

---

## Strict Native Mode

!!! note "UHCR 6.0 Feature"
    In UHCR 6.0, native library fallback is never silent. Set `UHCR_REQUIRE_NATIVE=1` in production to fail immediately if `libuhcr_safety` cannot be loaded.

```bash
export UHCR_REQUIRE_NATIVE=1
```

If the native library is missing or fails ABI verification (`uhcr_runtime_abi_version() != 6`), UHCR raises a `RuntimeError` instead of falling back to Python safety checks.

---

## Installing from Source

To build the native C++ safety library locally (for custom platforms or development), see [Building from Source](../development/building-from-source.md).

## Next Steps

- [Quick Start](quick-start.md) — run your first JIT-compiled function and tensor operation in 5 minutes.
- [First Program](first-program.md) — step-by-step walkthrough of hardware detection, telemetry, and safety.
