# Integer Overflow, Underflow & Division Checks

UHCR 6.0 ships a hardened C++ native safety library (`libuhcr_safety.so`, **ABI v6**) that detects 64-bit signed integer overflow, underflow, and division errors without relying on undefined behavior.

## Native C API (ABI v6)

| Function | Signature / Purpose |
| :--- | :--- |
| `uhcr_check_add(a, b, result, error_msg, error_msg_size)` | Checked 64-bit signed addition |
| `uhcr_check_sub(a, b, result, error_msg, error_msg_size)` | Checked 64-bit signed subtraction (**NEW in 6.0**) |
| `uhcr_check_mul(a, b, result, error_msg, error_msg_size)` | Checked 64-bit signed multiplication using `__builtin_mul_overflow` |
| `uhcr_check_div(a, b, result, error_msg, error_msg_size)` | Checked division guarding `b == 0` and `INT64_MIN / -1` |
| `uhcr_runtime_abi_version()` | Returns `6` |
| `uhcr_safety_version()` | Returns `"6.0.0"` |

!!! note "C++ Signed-Overflow UB Fix"
    In UHCR 5.3, signed multiplication overflow was checked post-hoc, which is undefined behavior in C++. UHCR 6.0 uses compiler-intrinsic `__builtin_mul_overflow` (GCC/Clang) and explicitly guards `INT64_MIN / -1` in `check_div()`.

## Python `SafetyChecker` API

```python
from uhcr.security.runtime_safety import SafetyChecker, SafetyViolation

sc = SafetyChecker(strict_mode=True, allow_python_fallback=False)
print(f"Backend: {sc.backend_mode}")   # "native"
print(f"ABI:     {sc.abi_version}")    # 6
print(f"Version: {sc.native_version}") # "6.0.0"

# Safe arithmetic
print(sc.safe_add(10, 20))  # 30
print(sc.safe_sub(50, 8))   # 42

# Catch overflow
try:
    sc.safe_mul(2**30, 2**30)
except SafetyViolation as e:
    print(f"Overflow caught: {e}")

# Catch division by zero and INT64_MIN / -1
try:
    sc.safe_div(-(2**63), -1)
except SafetyViolation as e:
    print(f"Division overflow caught: {e}")
```

## Disabling Silent Fallback

By default in production environments, set `UHCR_REQUIRE_NATIVE=1` or pass `allow_python_fallback=False` so UHCR never silently falls back to Python if `libuhcr_safety.so` is missing or has an ABI mismatch.

## Related Documentation

- [Safety Overview](overview.md)
- [Safety Checkers Architecture](../architecture/safety-checkers.md)
- [Known Limitations](limitations.md)
