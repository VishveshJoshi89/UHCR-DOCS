# `UHCRRuntime` API Reference

Central compilation, caching, backend dispatch, and telemetry coordinator.

## Import

```python
from uhcr.runtime.runtime import UHCRRuntime
```

Or use the global singleton via `uhcr.get_runtime()`.

## Attributes

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `validate_before_compile` | `bool` | `True` | Enforce static `validate_ir()` before code generation. |

## Methods

### `compile(func, backend=None) -> Callable`

Lowers, validates, optimizes, and compiles `func` (or an IR module), caching by structural IR hash. Sets `_uhcr_backend` on the returned callable.

### `get_telemetry() -> dict`

Returns exact compilation and cache telemetry (**NEW in 6.0**, replacing timing heuristics):

```python
{
    "cache_hits": int,
    "cache_misses": int,
    "last_cache_hit": bool,
    "last_backend": str | None,
}
```

### `list_backends() -> list[str]`

Returns the names of available execution backends on the current host.

## Example

```python
from uhcr.runtime.runtime import UHCRRuntime

rt = UHCRRuntime()
fn1 = rt.compile(my_function)
fn2 = rt.compile(my_function)

telemetry = rt.get_telemetry()
assert telemetry["cache_hits"] == 1
assert telemetry["cache_misses"] == 1
assert telemetry["last_cache_hit"] is True
```
