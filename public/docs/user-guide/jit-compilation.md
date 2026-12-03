# JIT Compilation

The `@uhcr.jit` decorator compiles Python functions into native machine code using UHCR's target-independent Intermediate Representation (IR).

## Basic Usage

```python
import uhcr

@uhcr.jit
def dot_step(a, b, acc):
    return acc + a * b

print(dot_step(3, 4, 10))  # 22
```

By default, `@uhcr.jit` compiles lazily on the first call. Use `eager=True` to compile immediately at decoration time.

!!! tip "Performance Tip"
    Use `@uhcr.jit(eager=True)` for hot functions to eliminate first-call compilation latency in request handlers or tight loops.

## Decorator Options

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `eager` | `bool` | `False` | Compile immediately at decoration time instead of first call. |
| `verbose` | `bool` | `False` | Print IR lowering, optimization passes, and backend selection logs. |
| `backend` | `str | None` | `None` | Force a specific backend (e.g., `"cpu_avx2"`, `"cpu_generic"`, `"cuda"`). |
| `validate` | `bool` | `True` | Run static IR validation before compilation. |

```python
@uhcr.jit(eager=True, verbose=True, backend="cpu_avx2")
def compute(x, y):
    return (x + y) * (x - y)
```

## Native Loop Execution (UHCR 6.0)

UHCR 6.0 fixes `Opcode.CMP` and `Opcode.LOOP` codegen on x86-64 so loops compile and execute natively in W^X memory without falling back to Python:

```python
@uhcr.jit
def sum_to_n(n):
    total = 0
    i = 1
    while i <= n:
        total = total + i
        i = i + 1
    return total

print(sum_to_n(100))  # 5050
print(sum_to_n._uhcr_backend)  # e.g., "cpu_avx2" or "cpu_generic"
```

## Compilation Caching & Telemetry

UHCR 6.0 caches compiled functions by **structural IR hash** and tracks exact cache hits and misses:

```python
from uhcr.runtime.runtime import UHCRRuntime

rt = UHCRRuntime()
fn1 = rt.compile(sum_to_n)
fn2 = rt.compile(sum_to_n)

telemetry = rt.get_telemetry()
print(f"Cache hits:     {telemetry['cache_hits']}")     # 1
print(f"Cache misses:   {telemetry['cache_misses']}")   # 1
print(f"Last cache hit: {telemetry['last_cache_hit']}") # True
print(f"Last backend:   {telemetry['last_backend']}")   # e.g. "cpu_avx2"
```

## Static IR Validation

Before emitting machine code, `UHCRRuntime.compile()` runs `validate_ir()` (`rt.validate_before_compile = True` by default). Invalid terminators, missing branch targets, constant division by zero, and unconditional infinite loops raise `IRValidationError`. See [IR Validation](../safety/ir-validation.md).

## Related Documentation

- [`@uhcr.jit` API Reference](../api-reference/jit-decorator.md)
- [Backend Selection](backend-selection.md)
- [W^X Memory Protection](../safety/memory-protection.md)
