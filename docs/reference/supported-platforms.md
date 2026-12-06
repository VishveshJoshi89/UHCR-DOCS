# Supported platforms and backend status

UHCR discovers hardware capabilities and provides a set of runtime backends. Project metadata, hardware detection and working execution support are different levels of support.

This page describes the source currently labelled **UHCR 6.0.0**. Validate it on the exact machine, driver and workload you intend to use.

## Python and operating-system metadata

| Item | Current source metadata | What it means |
| --- | --- | --- |
| Python | `requires-python >=3.10`; classifiers list Python 3.10–3.14 | The metadata declares Python 3.10 or newer. Test the exact interpreter and native build path you deploy. |
| Operating systems | Windows, POSIX/Linux and macOS classifiers | These platforms are named in metadata; this is not a complete per-version test matrix. |
| Native build | CMake 3.15 or newer; C++17 | The optional native safety library has a CMake C++17 build. A prebuilt library is not guaranteed on every platform. |

The inspected package metadata declares no mandatory third-party runtime dependencies. Optional dependency groups include `dev`, `network`, `enterprise` and `all`. NumPy is not a core dependency; it is used by optional Tensor conversion and BLAS paths.

## Registered execution backends

The runtime's backend selector imports these implementations:

| Backend label | Requirement | Implementation boundary |
| --- | --- | --- |
| `cpu_generic` | Compatible baseline CPU profile | Generic CPU implementation for supported IR; not every Python function compiles. |
| `cpu_avx2` | CPU profile reports AVX2 | Uses the x86-64 compiler path for supported IR. |
| `cpu_avx512` | CPU profile reports AVX-512 | The current class inherits the compiler implementation from AVX2; do not describe it as independent AVX-512 code generation. |
| `cuda` | CUDA device and driver are available | Dynamically loads the CUDA Driver API and handles selected IR patterns; it is not a general Python-to-CUDA compiler. |

Backend selection depends on IR and the host profile. A CUDA-capable GPU is not selected for every scalar function.

## Detected APIs that are not registered JIT backends

Hardware discovery can report Vulkan, ROCm or Metal interfaces. In the inspected backend selector, these reports do not correspond to registered general-purpose JIT backends. A detected API is host information, not proof of UHCR execution support.

The repository contains compiler code for additional architectures, but the inspected runtime selector does not register equivalent general-purpose AArch64 or RISC-V backends. Treat those paths as incomplete or experimental unless the exact commit and tests demonstrate otherwise.

No NPU execution backend was confirmed in the inspected source.

## Operation-level notes

- The JIT decorator traces a limited subset of scalar and string operations; unsupported calls can fall back to Python.
- Tensor addition is implemented for tensor operands with matching shapes. Scalar tensor addition is unfinished.
- Tensor matrix multiplication is two-dimensional and may use NumPy for larger shapes when installed. The UHCR CPU matmul dispatch currently contains a Python loop implementation.
- The standalone IR validator does not run automatically inside `UHCRRuntime.compile()`.

## Verify your machine

~~~bash
python -c "import sys, uhcr; print(sys.version); print(uhcr.__version__)"
uhcr hw
uhcr hw --json
uhcr info --backends
~~~

Then test the actual workload and inspect provider information where available. Run correctness tests before benchmarking.

## Source locations

- Package metadata: `pyproject.toml`.
- Hardware discovery: `uhcr/hardware/`.
- Backend registration and selection: `uhcr/backends/backend_selector.py`.
- Runtime orchestration: `uhcr/runtime/runtime.py`.
- Tensor API: `uhcr/api/tensor.py`.

The source reviewed here identifies itself as **6.0.0**. That version label does not establish when each backend first appeared or provide a public release date. See [Version history](../migration/version-history.md).
