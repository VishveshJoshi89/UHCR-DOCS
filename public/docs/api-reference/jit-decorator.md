# `@uhcr.jit` Decorator Reference

Compiles Python functions into W^X-protected native machine code.

## Signature

```python
@uhcr.jit(
    func=None,
    *,
    eager: bool = False,
    verbose: bool = False,
    backend: str | None = None,
    validate: bool = True,
)
```

## Parameters

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `eager` | `bool` | `False` | Compile immediately at decoration time instead of on first invocation. |
| `verbose` | `bool` | `False` | Emit IR lowering and backend selection diagnostics. |
| `backend` | `str \| None` | `None` | Force a specific backend (`"cpu_avx512"`, `"cpu_avx2"`, `"cpu_generic"`, `"cuda"`). |
| `validate` | `bool` | `True` | Run `validate_ir()` before code generation. |

## Compiled Function Attributes (UHCR 6.0)

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `_uhcr_backend` | `str` | Actual backend selected for this compiled function (e.g., `"cpu_avx2"`). |

## Example

```python
import uhcr

@uhcr.jit(eager=True)
def fma(a, b, c):
    return a * b + c

print(fma(3, 4, 5))       # 17
print(fma._uhcr_backend)  # e.g., "cpu_avx2"
```
