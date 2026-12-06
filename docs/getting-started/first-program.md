# Your first UHCR program

This walkthrough builds a small program and explains what happens when the decorated function is called. The goal is not only to make the example run, but to understand which parts of the execution path are observable.

## Goal

Write a function that computes a small arithmetic expression, compare eager and lazy JIT behavior, and inspect the detected hardware profile.

## Step 1: Write the program

Create a file named first_uhcr_program.py:

~~~python
import uhcr

@uhcr.jit(eager=True, verbose=True)
def twice_plus_one(value):
    return value * 2 + 1

if __name__ == "__main__":
    print("UHCR version:", uhcr.__version__)
    print("Result:", twice_plus_one(20))

    profile = uhcr.detect()
    print("Hardware fingerprint:", profile.get_fingerprint())
~~~

Run it:

~~~bash
python first_uhcr_program.py
~~~

The expected arithmetic result is 41. The verbose flag asks the JIT wrapper to print a message when it successfully compiles a signature. If no compilation message appears, do not assume the result is incorrect: the frontend may have used its Python fallback.

## Step 2: Understand the decorator

The public decorator is exported as uhcr.jit and accepts eager and verbose keyword options.

| Mode | Current frontend behavior | When it is useful |
| :--- | :--- | :--- |
| @uhcr.jit | Lazy; attempts compilation after the default threshold of three calls | When the first calls are part of a longer-running workload |
| @uhcr.jit(eager=True) | Attempts compilation at the first call | When you want to attempt compilation immediately |
| verbose=True | Prints a message after successful compilation | When debugging whether a signature reached the compiled path |

Compilation is cached by argument signature in the JIT wrapper. The central runtime also caches compiled IR functions. These are different cache layers; this documentation does not expose a runtime-wide telemetry API.

## Step 3: Understand the fallback

The JIT frontend has a transparent Python fallback. This is useful for usability, but it can hide the fact that a particular function did not compile. Use verbose mode and inspect the implementation and tests when native execution is important.

A successful Python result alone is not evidence of native machine-code execution. For performance-critical code, prove the path with a reproducible benchmark and a workload-specific correctness test.

## Step 4: Inspect the hardware profile

~~~python
import uhcr

profile = uhcr.detect()
print(profile.os)
print(profile.architecture)
print(profile.cpu)
print(profile.gpu)
print(profile.memory)
print(profile.get_fingerprint())
~~~

The profile helps explain why different machines can select different paths. A CPU feature flag or a detected GPU interface is input to selection logic, not a guarantee of complete support for every IR instruction.

## Step 5: Find the implementation

| Concern | Source location | Responsibility |
| :--- | :--- | :--- |
| Public API | uhcr/__init__.py | Exports jit, detect, tensor, compile_ir, and get_runtime |
| JIT frontend | uhcr/frontend/decorator.py | Wraps Python functions, tracks calls, infers argument types, traces supported operations, and caches compiled signatures |
| IR builder | uhcr/compiler/ir_builder.py | Constructs typed instructions and basic blocks |
| Runtime | uhcr/runtime/runtime.py | Runs optimizations, selects backends, compiles, and caches IR functions |
| Backend registry | uhcr/backends/ | Registers implementation classes and selects a compatible backend |

## Version context

The JIT wrapper is part of the current 6.0.0 source series. The key behavior described here—lazy threshold, eager option, verbose output, and Python fallback—is taken from the checked-in frontend implementation. This page does not claim that the entire JIT feature first appeared in 6.0.0; consult the [version history](../migration/version-history.md) for what can be attributed specifically to this release.

## Next steps

- [JIT compilation](../user-guide/jit-compilation.md): tracing, caching, and the supported subset.
- [IR compiler](../architecture/ir-compiler.md): how the intermediate representation is structured.
- [IR builder API](../api-reference/ir-builder.md): construct IR directly.
- [Limitations](../safety/limitations.md): current boundaries to understand before relying on native execution.
