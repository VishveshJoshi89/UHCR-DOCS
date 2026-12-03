# Your First UHCR Program

This tutorial walks through a complete UHCR 6.0 program demonstrating hardware detection, `@uhcr.jit` compilation, native safety verification, and telemetry inspection.

## Complete Example

Create a file named `first_uhcr.py`:

```python
import uhcr
from uhcr.security.runtime_safety import SafetyChecker, SafetyViolation

# 1. Inspect detected hardware
hw = uhcr.detect()
print(f"Running on {hw.arch} | SIMD: {hw.cpu_features}")

# 2. Verify native safety library (ABI v6)
sc = SafetyChecker(strict_mode=True, allow_python_fallback=False)
print(f"Safety backend: {sc.backend_mode} (ABI v{sc.abi_version}, v{sc.native_version})")

# 3. Define a JIT-compiled function
@uhcr.jit(eager=True)
def scale_and_offset(x, scale, offset):
    return x * scale + offset

# Execute natively
output = scale_and_offset(12, 4, 7)
print(f"scale_and_offset(12, 4, 7) = {output}")  # 55
print(f"Selected backend: {scale_and_offset._uhcr_backend}")

# 4. Catch integer overflow with native safety checks
try:
    sc.safe_mul(2**30, 2**30)
except SafetyViolation as exc:
    print(f"Caught overflow safely: {exc}")

# 5. Inspect runtime telemetry
telemetry = uhcr.get_runtime().get_telemetry()
print(f"Telemetry: {telemetry}")
```

Run the script:

```bash
python3 first_uhcr.py
```

## What Happens Under the Hood?

1. **Hardware Probing**: `uhcr.detect()` queries CPUID / `/proc/cpuinfo` and GPU drivers once, caching a `HardwareProfile`.
2. **Safety Initialization**: `SafetyChecker` loads `libuhcr_safety.so` and verifies `uhcr_runtime_abi_version() == 6`.
3. **IR Lowering & Validation**: `@uhcr.jit(eager=True)` lowers the Python AST into UHCR IR, runs `validate_ir()` to ensure valid terminators and no unconditional infinite loops, and compiles to native machine code.
4. **W^X Memory Transition**: Machine code is written to `RW` memory and atomically transitioned to `RX` (`ExecutableMemory`) before execution.
5. **Telemetry Recording**: `UHCRRuntime` records exact `cache_hits`, `cache_misses`, and `last_backend` without timing heuristics.

## Next Steps

- [JIT Compilation](../user-guide/jit-compilation.md)
- [Tensor Operations](../user-guide/tensor-operations.md)
- [W^X Memory Protection](../safety/memory-protection.md)
