# JIT compilation

UHCR's just-in-time (JIT) frontend is the bridge between a Python function and the runtime's intermediate representation. It lets you write a function in Python, then asks whether the operations and argument types are supported by the current tracing and backend pipeline.

## What it does

The public API is `uhcr.jit`, exported from `uhcr/__init__.py`. The decorator wraps the original Python function in a `JitFunction`. On a call, the wrapper identifies the argument signature, checks its compiled-function cache, and decides whether to attempt tracing and compilation.

The current implementation supports a subset of scalar arithmetic, loops and selected string/list operations through its trace values and IR builder. This is not a general Python-to-machine-code compiler. Imports, dynamic object behavior, arbitrary library calls, complex control flow, and unsupported argument types may not be traceable.

## Lazy and eager compilation

~~~python
import uhcr

@uhcr.jit
def sum_pair(left, right):
    return left + right

@uhcr.jit(eager=True, verbose=True)
def weighted_sum(left, right):
    return (left + right) * 2

print(sum_pair(2, 3))
print(weighted_sum(10, 11))
~~~

| Option | Default | Current behavior |
| :--- | :--- | :--- |
| `eager` | `False` | Lazy mode attempts compilation after three calls; eager mode attempts on the first call |
| `verbose` | `False` | Prints a message after a successful compilation |

The threshold comes from `uhcr/frontend/decorator.py` in the v6 source. It is an implementation detail and may change in a later release. A successful compile is cached against the argument signature; later calls with the same signature can use the cached callable.

## What happens during a compile attempt?

1. The wrapper inspects the Python function and argument values.
2. It infers UHCR IR argument and return types for the supported path.
3. The frontend traces supported operations using `IRBuilder` and traced values.
4. The central runtime runs its configured optimization pipeline when optimization is enabled.
5. Backend selection chooses a registered implementation compatible with the IR and detected host.
6. The backend returns a callable which is cached by the frontend for that signature.

The runtime also maintains an IR compilation cache. These are distinct caches: the JIT wrapper caches by call signature, while `UHCRRuntime` caches compiled IR functions using a structural hash.

## Python fallback

The decorator retains the original Python function. If tracing or compilation cannot produce a callable, the frontend can execute that Python function instead. This makes the decorator easier to experiment with, but it means a correct return value alone does not prove native execution happened.

When you need to verify compilation:

- Enable `verbose=True` and look for the successful compilation message.
- Use a function and argument signature known to be supported.
- Inspect the implementation and test suite for the current backend.
- Benchmark after warm-up and include a correctness check.

There is no supported `get_telemetry()` method on the v6 `UHCRRuntime`, and the current wrapper does not promise a public `_uhcr_backend` attribute. Do not build instrumentation around those undocumented names.

## Where it lives

| File | Responsibility |
| :--- | :--- |
| `uhcr/frontend/decorator.py` | `JitFunction`, lazy/eager threshold, tracing entry point, fallback, per-signature cache |
| `uhcr/compiler/ir_builder.py` | Typed IR construction |
| `uhcr/compiler/ir.py` | IR types, values, instructions, blocks, functions |
| `uhcr/runtime/runtime.py` | Optimization, backend selection, IR compile cache |
| `uhcr/backends/` | Native and fallback backend implementations |

## Version context

The current package source is labelled **6.0.0**. The files above establish what the current v6 implementation does; they do not, by themselves, establish the first release in which each JIT capability appeared. See [version history](../migration/version-history.md) for release attribution and known gaps.

## When should I use JIT?

Use the JIT path when a function performs a relatively substantial supported computation, is called repeatedly, and spends enough time in compiled work to justify tracing and compilation overhead. Keep ordinary Python for I/O, orchestration, dynamic application logic, and short operations where compile overhead would dominate.

For a measured workflow, separate the first-call cost from steady-state timing. Read [performance tuning](performance-tuning.md) and [benchmark methodology](../benchmarks/methodology.md).
