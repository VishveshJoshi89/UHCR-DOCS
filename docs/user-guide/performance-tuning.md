# Performance tuning

UHCR is designed to explore native execution paths, but a JIT runtime adds its own costs. Good performance work starts by identifying which part of the workload is expensive, then verifying that the intended backend actually ran.

## 1. Choose a suitable workload

A good JIT candidate usually has a measurable amount of repeated computation and a stable set of input types. A function called millions of times with the same signature is a better candidate than a short helper used once.

Keep I/O, network calls, file operations, and dynamic application orchestration in ordinary Python unless a concrete supported path exists.

## 2. Account for tracing and compilation

The current JIT frontend uses a default lazy threshold of three calls. With `eager=True`, it attempts compilation on the first call. Neither mode guarantees that compilation succeeds for arbitrary Python.

Measure at least two numbers separately:

- **First-use latency:** includes tracing and possibly compilation.
- **Steady-state latency:** repeated calls after a successful compile and cache warm-up.

Also report end-to-end time if the real application includes data conversion, buffer allocation, or Python/native boundary costs.

## 3. Reuse stable signatures

The JIT wrapper caches compiled functions by argument signature. Avoid generating semantically identical functions repeatedly or varying argument types unnecessarily when the workload is stable.

The runtime has its own cache for compiled IR. The current public API does not provide a supported runtime telemetry object with cache-hit counters. Use verbose JIT output, source inspection, or dedicated test instrumentation when investigating compilation.

## 4. Batch numerical work

For tensor workloads, prefer a larger operation over many tiny Python operations where the current Tensor implementation supports it. Matrix multiplication uses a 2-D interface and can use NumPy/BLAS in auto mode for matrices meeting the current size threshold. The actual provider depends on NumPy's build and the host.

Tensor addition is implemented for Tensor operands with matching shapes; scalar addition is not complete in the current implementation. See [tensor operations](tensor-operations.md).

## 5. Check backend and host assumptions

Record the hardware profile with benchmark output. Do not assume a feature flag means the corresponding backend emits optimized code for every operation.

- `cpu_generic` is the baseline implementation.
- `cpu_avx2` uses the x86-64 code generator.
- `cpu_avx512` currently inherits the AVX2 compiler path.
- `cuda` supports a limited set of IR patterns.

See [backend selection](backend-selection.md) and [hardware detection](hardware-detection.md).

## 6. Benchmark scientifically

At minimum, include:

- Exact UHCR commit or package version.
- Python version, operating system, CPU and GPU details.
- Driver/runtime versions for accelerators.
- Input size, dtype, and workload definition.
- Warm-up and repetition counts.
- Median or other declared statistic.
- Compilation-included and steady-state measurements separately.
- A correctness comparison to the baseline.

Use the same algorithm and data representation for both baseline and candidate. Compare like with like: Python loops, NumPy/BLAS, and native UHCR kernels are different execution systems and should be labelled clearly.

## 7. Avoid unsupported performance claims

Historical benchmark tables in the runtime README and docs use different workloads and measurement contexts. They cannot be merged into a universal UHCR speedup. In particular, a microbenchmark of a tight numeric loop does not predict application-level throughput, and a matrix operation that reaches an external BLAS provider should be labelled accordingly.

See [benchmark methodology](../benchmarks/methodology.md), [results](../benchmarks/results.md), and [reproducing results](../benchmarks/reproducing.md).

## Where it lives and version context

JIT behavior is in `uhcr/frontend/decorator.py`; runtime caching and optimization are in `uhcr/runtime/runtime.py`; tensor operations are in `uhcr/api/tensor.py`. These details describe source version **6.0.0** and should be rechecked when upgrading.
