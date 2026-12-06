# UHCR version history

This page distinguishes **features present in the current source** from features that can be confidently attributed to a particular historical release. The package metadata and `uhcr.__version__` on the reviewed runtime branch report **6.0.0**.

A release label is not evidence that every capability was introduced in that release. The current repositories do not provide complete, independently verifiable release-by-release changelog evidence for every subsystem, and a tagged GitHub release for 6.0.0 was not confirmed during this documentation audit. Historical claims are therefore kept conservative.

## Current source series: UHCR 6.0.0

The following capabilities are present in the source labelled 6.0.0:

| Area | What the 6.0.0 source contains | User-facing value | Measured improvement / release attribution |
| :--- | :--- | :--- | :--- |
| JIT frontend | `@uhcr.jit`, lazy compilation after three calls, eager attempt after one call, per-signature cache, Python fallback | Lets supported scalar/string functions attempt a native path without manually constructing IR | No comparable pre-6.0 baseline was verified for the JIT frontend; do not state a universal speedup |
| Compiler IR | Typed values, functions, basic blocks, instruction opcodes and an IR builder | Makes operations explicit before code generation | Structural capability; no direct performance percentage |
| Optimization pipeline | Constant folding, dead-code elimination, strength reduction and common-subexpression elimination | Simplifies eligible IR before backend compilation | Impact depends on the IR and workload; no release-wide percentage established |
| Hardware discovery | CPU, platform, GPU-interface and memory probes with a capability fingerprint | Helps explain which execution paths may be available on a host | Detection is not execution; no performance gain should be assigned to discovery |
| CPU backends | Generic CPU, AVX2 and AVX-512-labelled backends | Provides a baseline and x86-specific paths for supported IR | The current AVX-512 class inherits the AVX2 compiler path; do not claim independent AVX-512 code generation |
| CUDA backend | CUDA Driver API/PTX path for selected IR patterns | Enables experiments with supported NVIDIA workloads | Limited opcode coverage; no general CUDA acceleration claim |
| Tensor API | 64-byte-aligned buffers, Tensor addition path and 2-D matrix multiplication | Provides a higher-level API for supported numeric work | Matrix multiplication may use NumPy/BLAS in auto mode; label that provider accurately |
| Safety utilities | Standalone IR validator, Python safety wrapper and optional native C++ library | Gives developers explicit tools for IR and selected arithmetic/index checks | Validator is not automatically called by runtime.compile; native wrapper can fall back to Python |
| Plugin system | TOML manifest, Plugin base class, PluginManager, backend/kernel/pass registration | Provides in-process extension points | No general PluginPermissionPolicy or process sandbox exists |
| MCP server | JSON-RPC 2.0 over stdio and simple HTTP; nine registered tools | Makes selected runtime operations discoverable to local agents | No built-in HTTP bearer authentication; no telemetry tool |

## What can be said about performance?

The runtime repository README contains a historical benchmark table measured on an Intel Core i7-7600U system with AVX2 on Windows 10. It reports:

| Workload in README | CPython baseline | UHCR figure | Reported ratio |
| :--- | ---: | ---: | ---: |
| 1K loop | 75.9 μs | 500 ns | 152× |
| Array addition with AVX2 | 173 μs | 3.90 μs | 44× |
| 32×32 matrix multiplication | 7.36 ms | 217 μs | 34× |

These are **repository-reported historical measurements**, not results reproduced as part of this documentation rebuild. The README also reports a scalar-add case where the UHCR path is slower than direct Python. They must not be presented as a guaranteed or typical gain across machines, inputs, or versions.

The documentation's existing benchmark results file contains a different set of workloads and baselines. Those tables are not directly comparable. See [benchmark methodology](../benchmarks/methodology.md), [results](../benchmarks/results.md), and [reproducing results](../benchmarks/reproducing.md) before quoting a number.

## Earlier version labels

The docs and runtime history refer to earlier 1.x–5.3-era work, including an earlier JIT/IR direction, hardware detection, tensor abstractions and experimental tooling. However, the complete tagged source history was not available in this review to independently verify the exact first release for every feature.

For that reason, this page does **not** assign precise introduction versions to those subsystems unless a corresponding release tag, changelog entry and source diff substantiate it. Maintainers should add those entries using the actual release tags and merged commits rather than extrapolating from the current implementation.

## How release notes should be maintained

For each future release, record:

1. The released version and release date from the actual release/tag.
2. The feature and the reason it was added.
3. The user-visible change and a short working example.
4. The source modules and public API affected.
5. The previous behavior and compatibility implications.
6. Benchmarks on a named host, including baseline, repetitions, warm-up and whether compilation time is included.
7. Limitations and incomplete platform/backend coverage.

A number such as “30% faster” should only appear when the benchmark script, hardware, input, baseline and commit are linked and reproducible.

## Migration

- [Migrating from 5.3](from-5.3.md)
- [Breaking changes and compatibility](breaking-changes.md)
