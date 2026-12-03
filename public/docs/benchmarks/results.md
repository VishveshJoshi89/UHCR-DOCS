# Benchmark Results

> **Coming in Version 6.1:** Official UHCR 6.0 benchmark results across all backends (`x86-64`, `AArch64`, `RISC-V`, and `CUDA`) will be released in **UHCR 6.1**.

The representative measurements below are from earlier baseline testing on an **Intel Core i7-7600U CPU @ 2.80GHz** (`cpu_avx2` backend, 256-bit YMM vectorization, `aes`, `avx`, `avx2`, `bmi1`, `bmi2`, `fma`, `popcnt`, `sse4_2`).

## CPU Workload Comparison

Execution times in milliseconds (lower is better):

| Workload | Python (ms) | UHCR + Plugin (ms) | UHCR Built-in (ms) | Plugin Speedup | UHCR Speedup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Matrix Mul** (500×500) | 35.52 | 15.99 | 11.99 | **2.22x** | **2.96x** |
| **String Concat** (5M) | 1993.50 | 1289.73 | 1316.12 | **1.55x** | **1.51x** |
| **Loop Sum** (10M) | 197.46 | 199.15 | 189.72 | 0.99x | **1.04x** |
| **List Comp** (10M) | 1075.42 | 1166.35 | 1070.77 | 0.92x | 1.00x |

## Key Takeaways

- **Matrix Multiplication (500×500)**: Achieves **2.96x speedup** via 64-byte aligned buffers and AVX2 vectorized inner loops.
- **Memory-Bound Workloads**: List comprehensions are constrained by RAM bandwidth and run at **1.00x** parity with CPython.
- **Native Safety Overhead**: `W^X` page transitions (`<1 µs`) occur once at compile time and add zero runtime loop overhead.

## Related Documentation

- [Methodology](methodology.md)
- [Reproducing Benchmarks](reproducing.md)
- [Performance Tuning](../user-guide/performance-tuning.md)
