# Performance Tuning

UHCR 6.0 delivers its largest speedups on compute-bound kernels and matrix/tensor workloads while eliminating heuristic telemetry so you can measure real behavior.

## Key Optimization Strategies

### 1. Use `eager=True` for Hot Functions

Avoid first-call JIT compilation overhead in latency-sensitive paths:

```python
@uhcr.jit(eager=True)
def hot_kernel(x, y):
    return x * y + x
```

### 2. Maximize Cache Hits

UHCR caches compiled kernels by structural IR hash. Reuse compiled callables rather than dynamically reconstructing identical functions inside inner loops, and monitor `cache_hits` vs `cache_misses`:

```python
telemetry = uhcr.get_runtime().get_telemetry()
total = telemetry["cache_hits"] + telemetry["cache_misses"]
hit_rate = (telemetry["cache_hits"] / total * 100) if total else 0.0
print(f"Cache hit rate: {hit_rate:.1f}%")
```

Target a cache hit rate above **80%** for production workloads.

### 3. Batch Tensor Operations

Prefer vectorized `Tensor` operations (`matmul`, `+`, `*`) over element-by-element Python loops so UHCR dispatches to 64-byte aligned `AVX2`/`AVX-512` or `CUDA` kernels.

### 4. Profile Before Adding Plugins

Custom plugins add a small dispatch/lookup boundary. For micro-kernels, compare built-in backends against plugin backends using `run_benchmark`.

## Benchmark Snapshot

Measured on Intel Core i7-7600U (`cpu_avx2` backend):

| Workload | Python (ms) | UHCR (ms) | Speedup |
| :--- | :--- | :--- | :--- |
| **Matrix Mul** (500×500) | 35.52 | 11.99 | **2.96x** |
| **String Concat** (5M) | 1993.50 | 1316.12 | **1.51x** |
| **Loop Sum** (10M) | 197.46 | 189.72 | **1.04x** |
| **List Comp** (10M) | 1075.42 | 1070.77 | **1.00x** |

## Related Documentation

- [Benchmark Methodology](../benchmarks/methodology.md)
- [Benchmark Results](../benchmarks/results.md)
- [Matrix Multiplication Tutorial](../tutorials/matrix-multiplication.md)
