# Integer and index checks

UHCR provides a Python-facing safety checker for selected integer operations and array-index validation. It can call a native C++ shared library when that library is present and loadable. If it cannot load the native library, the wrapper uses Python fallback behavior.

## What the checker exposes

The current `SafetyChecker` class in `uhcr/security/runtime_safety.py` accepts:

~~~python
from uhcr.security.runtime_safety import SafetyChecker

checker = SafetyChecker(strict_mode=True)
~~~

The `strict_mode` argument controls whether detected violations are raised as `SafetyViolation` exceptions or returned as non-safe results where the method supports that behavior.

The available wrapper methods include:

| Method | Purpose |
| :--- | :--- |
| `check_array_index(index, array_size)` | Check whether an index is within an array-size boundary |
| `safe_add(a, b)` | Checked addition |
| `safe_mul(a, b)` | Checked multiplication |
| `safe_div(a, b)` | Checked division |
| `get_statistics()` | Return statistics from the active native checker when available |

The Python interface inspected in the v6 source does not expose a `safe_sub()` method.

## Example: checked division

~~~python
from uhcr.security.runtime_safety import SafetyChecker, SafetyViolation

checker = SafetyChecker(strict_mode=True)

try:
    quotient = checker.safe_div(10, 0)
except SafetyViolation as error:
    print("Division check reported a violation:", error)
~~~

The checker uses the native function `uhcr_check_div` when its library is loaded. The source also binds `uhcr_check_add`, `uhcr_check_mul`, and `uhcr_check_array_index`.

## Native library availability and fallback

The wrapper searches for a platform-specific library named `libuhcr_safety.so`, `libuhcr_safety.dylib`, or `uhcr_safety.dll` in the package's native directory. When the file is found, it loads the library through `ctypes` and configures function signatures. When it is absent or loading fails, the wrapper sets its native-library reference to unavailable and uses Python fallback behavior.

This has two implications:

1. Creating a `SafetyChecker` does not prove that the native C++ library is active.
2. Do not assume an ABI version check has occurred; the inspected wrapper does not bind or call a runtime ABI-version function.

The constructor accepts `strict_mode` only. Earlier documentation referenced `allow_python_fallback`, `backend_mode`, `abi_version`, `native_version`, and `UHCR_REQUIRE_NATIVE`; these are not part of the inspected Python wrapper API.

## Building the optional native component

The runtime repository contains C++ source and a build helper. Follow the [installation guide](../getting-started/installation.md) and inspect the output of the build command. Verify the shared library file exists in the expected package location before concluding that native checks will be used.

## Where it lives

- Python interface: `uhcr/security/runtime_safety.py`
- Native source and build helper: `uhcr/native/`
- Exception types and violation labels: defined in the Python safety module and mirrored by the native implementation

## Version context and limitations

The wrapper described here is present in source version **6.0.0**. Do not interpret the version label as proof of complete coverage for all integer operations, all memory accesses, all compiled instructions, or every platform. These checks are helpers exposed to callers; they are not an automatic memory-safety layer around all JIT-generated code.

For the complete scope, read [safety overview](overview.md) and [known limitations](limitations.md).
