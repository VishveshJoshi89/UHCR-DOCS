# Backend plugins

A backend plugin adds an implementation of the UHCR Backend abstraction to the global backend registry. Use this extension point when a target needs its own capability checks and compilation logic.

## Backend contract

The base abstraction is in uhcr/backends/backend_base.py. A backend implementation supplies:

- name: a unique backend identifier.
- priority: a numeric ordering hint used by the backend registry.
- supports(profile): determine whether the backend accepts the detected HardwareProfile.
- compile(function): compile a UHCR IR Function and return a callable.

A backend must reject unsupported IR clearly. Do not claim support only because a device or instruction-set flag is detected.

## Minimal class structure

This is an interface example, not a working compiler for a real architecture. Replace the placeholder compile method with target-specific code generation and executable-memory handling.

~~~python
from typing import Callable
from uhcr.backends.backend_base import Backend, register_backend
from uhcr.compiler.ir import Function
from uhcr.hardware.platform_info import HardwareProfile

class ExampleBackend(Backend):
    @property
    def name(self) -> str:
        return "example_backend"

    @property
    def priority(self) -> int:
        return 2

    def supports(self, profile: HardwareProfile) -> bool:
        return profile.architecture == "example-target"

    def compile(self, function: Function) -> Callable:
        raise NotImplementedError("Implement target-specific code generation")

register_backend(ExampleBackend())
~~~

Backend registration is separate from plugin loading. A plugin can call register_backend() during its initialize(runtime) method, but it must itself be loaded and its module imported before selection can see the registered backend.

## How selection works

The built-in selector imports cpu_generic, cpu_avx2, cpu_avx512, and cuda backend modules so they register. It then checks registered backends against the detected profile and selects the first backend whose supports(profile) returns true. Keep the supports method narrow and accurate.

## Backend test checklist

1. Test the support predicate against representative HardwareProfile values.
2. Test every IR opcode and type the backend claims to implement.
3. Verify calling conventions, register use, stack alignment, and error handling.
4. Compare output against a known-correct Python or NumPy implementation.
5. Test on the target hardware and operating-system combination.
6. Benchmark compilation separately from warmed execution.
7. Verify that native memory is transitioned and released correctly.

## Current built-in caveat

The current cpu_avx512 backend subclasses CPUAVX2Backend and inherits its compile implementation. Its name and support predicate should not be presented as an independently implemented AVX-512 code generator. CUDA is implemented for limited IR patterns rather than arbitrary Python functions.

## Where it lives and version context

Backend abstractions and registration are in uhcr/backends/backend_base.py. Selection is in uhcr/backends/backend_selector.py. Backend implementations are in uhcr/backends/. The extension interface is present in the source labelled **6.0.0**; the page does not claim that the API originated in this release.

See [backend selection](../user-guide/backend-selection.md) for the built-in backends and their support limits.
