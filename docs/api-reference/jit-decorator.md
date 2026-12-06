# JIT decorator API

The `uhcr.jit` decorator wraps a Python function in a `JitFunction`. On calls, the wrapper checks for a previously compiled callable for the observed argument signature. When its compilation threshold is reached, it attempts to trace supported operations into UHCR IR and compile that IR with the current runtime.

The JIT frontend supports a **subset** of Python. Unsupported signatures and operations fall back to the original Python function.

## Public signature

~~~python
uhcr.jit(func=None, *, eager: bool = False, verbose: bool = False)
~~~

These are the supported decorator options in the inspected 6.0 source. The decorator does **not** accept `backend=` or `validate=`.

## Parameters

| Parameter | Type | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `func` | callable or None | `None` | The function when using bare `@uhcr.jit`; otherwise the decorator returns a wrapper factory |
| `eager` | bool | `False` | Set the JIT call threshold to one call instead of the default three |
| `verbose` | bool | `False` | Print a success message when a signature compiles, or an error message when a compile attempt fails |

## Example

~~~python
import uhcr

@uhcr.jit
def add_values(a, b):
    return a + b

@uhcr.jit(eager=True, verbose=True)
def weighted_sum(a, b):
    return (a + b) * 2

print(add_values(2, 3))
print(weighted_sum(10, 11))
~~~

In lazy mode, the wrapper attempts compilation when its call count reaches three. In eager mode, it attempts on the first call. The call counter belongs to the wrapper, while successful compiled callables are cached by argument signature.

## What the frontend can trace

The current implementation infers basic argument types for integers, floats, strings, and objects exposing an address (such as a UHCR Tensor). It builds scalar/string IR for a subset of arithmetic and string operations. Pointer-based signatures currently return no compiled callable from the tracing path and therefore fall back to Python.

The traced value implements selected operations such as addition, subtraction, multiplication, division, string concatenation, string indexing/slicing and length. Several string methods (for example `upper()`, `lower()`, `strip()`, `split()`, `join()`, `find()`, and `replace()`) are placeholders that deliberately fall back.

Do not assume arbitrary control flow, imports, Python objects, list operations, NumPy code, keyword arguments, or third-party function calls are compiled. The decorator does not expose a full general-purpose tracing API.

## Python fallback and compiled state

The original Python function is retained. When compilation fails or no native callable is returned, the wrapper calls the original function. This makes the result usable, but it means that receiving the correct value is not proof of native execution.

The wrapper exposes these properties and method:

| Member | Behavior |
| :--- | :--- |
| `python_function` | Original wrapped callable |
| `is_compiled` | True when at least one signature has a compiled callable cached |
| `invalidate()` | Clears the wrapper's compiled-signature cache and resets its call counter |

Example:

~~~python
@uhcr.jit(eager=True, verbose=True)
def twice(n):
    return n * 2

print(twice(21))
print("Has compiled signature:", twice.is_compiled)
twice.invalidate()
~~~

The API does not set a documented `_uhcr_backend` attribute on the wrapper. The runtime also does not provide `get_telemetry()` in the current source.

## Where it lives

- Public export: `uhcr/__init__.py`
- Decorator and wrapper: `uhcr/frontend/decorator.py`
- IR construction: `uhcr/compiler/ir_builder.py`
- Runtime compilation and backend selection: `uhcr/runtime/runtime.py`

## Version context

This API description matches the source labelled **6.0.0**. The version label confirms the current package version; it does not prove the decorator or every supported operation originated in 6.0. See [version history](../migration/version-history.md) for the evidence and attribution limits.
