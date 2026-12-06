# Runtime API: UHCRRuntime

`UHCRRuntime` coordinates hardware-profile discovery, IR optimization, backend selection, compilation, and a cache of compiled functions. The normal public entry point for application code is `uhcr.get_runtime()`.

## Import and obtain the runtime

~~~python
import uhcr
from uhcr.runtime.runtime import UHCRRuntime

runtime = uhcr.get_runtime()      # shared module-level runtime
local_runtime = UHCRRuntime()     # independent runtime instance
~~~

## Current public interface

| Member | Description |
| :--- | :--- |
| `profile` | HardwareProfile detected when this runtime instance is created |
| `optimize` | Boolean flag; defaults to `True` and controls whether the default IR optimization passes run before compilation |
| `get_profile()` | Returns the runtime's detected hardware profile |
| `compile(func)` | Compiles an IR `Function`, selects a compatible backend, and returns a callable |
| `clear_cache()` | Clears this runtime instance's compiled-function cache |

The current `compile()` accepts an IR `Function`, not an arbitrary Python callable or an IR module. Use the public `@uhcr.jit` decorator to trace supported Python functions into IR.

## Compile an IR function

~~~python
from uhcr.runtime.runtime import UHCRRuntime
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder

builder = IRBuilder()
builder.new_module()
function = builder.new_function("add", [Type.I64, Type.I64], Type.I64)
entry = function.create_block("entry")
builder.set_block(entry)
result = builder.add(function.arguments[0], function.arguments[1])
builder.ret(result)

runtime = UHCRuntime()
compiled_add = runtime.compile(function)
print(compiled_add(20, 22))
~~~

The exact ability to compile this function depends on the selected backend and host. A successful result should be checked against a Python reference.

## How caching works

The runtime builds a structural cache key from the function name, return type, argument types, and function hash. It checks the cache and then, for a cache miss, runs the default optimization pass sequence when `optimize` is enabled, selects a backend, compiles, and stores the callable.

~~~python
runtime.clear_cache()
runtime.optimize = False  # disable default IR passes for subsequent cache misses
~~~

The cache is protected by a thread lock. The JIT decorator also has its own per-signature cache; these are distinct layers.

## What is not part of this API?

The inspected 6.0.0 source does not define:

- `validate_before_compile`
- `get_telemetry()`
- `list_backends()` on `UHCRRuntime`
- A public `_uhcr_backend` attribute on compiled callables

The standalone `validate_ir()` function exists, but the current runtime compile path does not call it automatically. If you require static IR validation, call it explicitly before compilation. See [IR validation](../safety/ir-validation.md).

## Where it lives and version context

Implementation: `uhcr/runtime/runtime.py`. The package metadata and `uhcr.__version__` identify this source series as **6.0.0**. The current API behavior is described here; this does not claim each method was first introduced in that version.
