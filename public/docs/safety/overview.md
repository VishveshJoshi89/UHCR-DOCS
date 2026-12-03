# Safety Guarantees Overview

UHCR 6.0 treats runtime safety as a first-class architectural requirement rather than an optional afterthought. Every JIT-compiled function and safety-checked operation passes through multiple defense-in-depth layers.

!!! note "UHCR 6.0 Feature"
    UHCR 6.0 introduces native ABI v6 integer safety, strict W^X executable memory, static CFG-based IR validation, and default-deny plugin permission policies.

## Defense-in-Depth Layers

| Layer | Mechanism | What It Protects Against |
| :--- | :--- | :--- |
| **1. Static IR Validation** | `validate_ir()` in `uhcr/compiler/validator.py` | Missing terminators, invalid branch targets, constant div-by-zero, unreachable blocks, unconditional infinite loops |
| **2. Native Integer Safety** | `libuhcr_safety.so` (ABI v6) | Signed 64-bit overflow/underflow (`add`, `sub`, `mul`), `INT64_MIN / -1`, division by zero |
| **3. W^X Executable Memory** | `ExecutableMemory` (`RW → RX`) | Self-modifying code exploits, RWX JIT spraying |
| **4. Plugin Trust Boundaries** | `PluginPermissionPolicy` | Untrusted plugin execution, unauthorized backend/kernel/network access |
| **5. Explicit Fallback** | `UHCR_REQUIRE_NATIVE=1` / `allow_python_fallback=False` | Silent degradation when native safety libraries are missing |

## Quick Safety Check

```python
from uhcr.security.runtime_safety import SafetyChecker

sc = SafetyChecker(strict_mode=True, allow_python_fallback=False)
print(f"Backend: {sc.backend_mode}")   # "native"
print(f"ABI:     {sc.abi_version}")    # 6
print(f"Version: {sc.native_version}") # "6.0.0"
```

Or via the CLI:

```bash
uhcr safety status
uhcr safety test
uhcr safety stats
```

## Related Documentation

- [W^X Memory Protection](memory-protection.md)
- [Integer Checks](integer-checks.md)
- [Static IR Validation](ir-validation.md)
- [Known Limitations](limitations.md)
