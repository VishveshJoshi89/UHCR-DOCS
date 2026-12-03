# `uhcr` Module Reference

Top-level entry points exposed by `import uhcr`.

## Functions

### `uhcr.jit(func=None, *, eager=False, verbose=False, backend=None, validate=True)`

Decorator that compiles a Python function via UHCR IR into native machine code. See [JIT Decorator Reference](jit-decorator.md).

### `uhcr.tensor(data, dtype=None) -> Tensor`

Creates a 64-byte hardware-aligned `Tensor` from nested Python lists.

- `data` (`List[Any]`): Nested list of numeric values.
- `dtype` (`Type`, optional): Element type (`Type.F32` by default, or `Type.F64`, `Type.I64`).

### `uhcr.detect() -> HardwareProfile`

Probes CPUID / OS hardware capabilities and CUDA availability, returning a cached `HardwareProfile`.

### `uhcr.get_runtime() -> UHCRRuntime`

Returns the global singleton `UHCRRuntime` instance. See [Runtime API Reference](runtime-api.md).

### `uhcr.compile_ir(ir_module, backend=None) -> CompiledModule`

Validates (`validate_ir()`) and compiles an `IRBuilder` module directly through `UHCRRuntime`.

## Example

```python
import uhcr

hw = uhcr.detect()
rt = uhcr.get_runtime()
t = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
print(hw.arch, t.shape, rt.get_telemetry())
```
