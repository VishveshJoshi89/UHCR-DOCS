# Backend architecture

UHCR separates IR construction and optimization from target-specific compilation through a backend interface and registry. A backend decides whether it supports the detected host profile and compiles an IR function into a callable.

## Registered built-in backends

The v6 source contains the following backend families:

| Backend ID | Intended target | Current implementation boundary |
| :--- | :--- | :--- |
| `cpu_generic` | Baseline CPU path | Generic fallback/portable execution path |
| `cpu_avx2` | x86-64 with AVX2 | Uses the x86-64 compiler path for a supported IR subset |
| `cpu_avx512` | x86-64 reporting AVX-512 | Currently subclasses the AVX2 backend and inherits its compiler implementation; do not claim independent ZMM code generation |
| `cuda` | NVIDIA CUDA device | Uses CUDA Driver API/PTX machinery for a limited set of IR patterns |

A backend name describes an implementation's target or selection condition; it does not prove comprehensive support for all operations on that target.

## Selection flow

1. Backend modules are imported and register their implementation classes.
2. Hardware discovery returns a profile for the current host.
3. The runtime asks the backend selector for a backend that reports support for that profile and function.
4. The selected backend compiles the IR.
5. The returned callable is cached by the runtime.

The JIT wrapper has a separate per-signature cache. Neither cache currently exposes the runtime telemetry API described in older docs.

## Detected versus executed

| State | Meaning |
| :--- | :--- |
| Detected | The hardware probe reports a feature or device interface |
| Registered | A corresponding backend implementation has been imported and registered |
| Selected | The selector chooses that backend for the function |
| Executed | The compiled callable successfully runs the requested workload |

A detected CUDA or AVX-512 capability does not prove that a particular function can compile on that backend. Check actual backend support and test on target hardware.

## CUDA

The CUDA backend interacts with the CUDA driver and generates PTX for supported instructions. A compatible NVIDIA driver/device is needed. The implementation is not a general Python-to-CUDA compiler, and the root Python package does not define a `uhcr[cuda]` extra.

## No current NEON/RVV backend claim

Do not infer that AArch64 NEON or RISC-V RVV execution backends exist simply because old planning documents or hardware discovery mention those architectures. The current source review did not find corresponding backend modules in the package's backend set.

## Extension points

Custom backends can implement the Backend contract and register through the backend registry. See [backend plugins](../plugin-development/backend-plugins.md). A custom backend must implement and test actual code generation, calling conventions, executable-memory management, and error handling.

## Version context

These built-in backend implementations are present in source version **6.0.0**. The table describes code found in that source, not a portability or performance certification.
