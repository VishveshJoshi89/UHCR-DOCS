# C++ Safety Checkers Architecture

UHCR's native safety layer lives in `uhcr/native/libuhcr_safety.so` (ABI v6), built with portable hardened flags:

```text
-O3 -fPIC -fstack-protector-strong
```

## Exported C ABI (v6)

```c
int uhcr_runtime_abi_version(void);  // returns 6
const char* uhcr_safety_version(void); // returns "6.0.0"

bool uhcr_check_add(int64_t a, int64_t b, int64_t* result, char* err, size_t err_len);
bool uhcr_check_sub(int64_t a, int64_t b, int64_t* result, char* err, size_t err_len);
bool uhcr_check_mul(int64_t a, int64_t b, int64_t* result, char* err, size_t err_len);
bool uhcr_check_div(int64_t a, int64_t b, int64_t* result, char* err, size_t err_len);
```

## UB-Free Implementation Details

- **Multiplication (`uhcr_check_mul`)**: Uses `__builtin_mul_overflow(a, b, result)` so signed overflow is never invoked as C++ undefined behavior.
- **Division (`uhcr_check_div`)**: Explicitly checks `b == 0` and `(a == INT64_MIN && b == -1)` before dividing.
- **ABI Verification**: Python's `SafetyChecker` verifies `uhcr_runtime_abi_version() == 6` on load; mismatches or missing libraries emit an explicit warning or raise an error when `allow_python_fallback=False` or `UHCR_REQUIRE_NATIVE=1`.

## Related Documentation

- [Integer Checks](../safety/integer-checks.md)
- [Building from Source](../development/building-from-source.md)
