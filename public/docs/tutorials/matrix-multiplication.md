# Optimizing Matrix Multiplication

Matrix multiplication (`matmul`) is a compute-bound workload where UHCR's 64-byte aligned `Tensor` buffers and `AVX2`/`CUDA` backends deliver substantial speedups over pure Python.

## Example: 500×500 Matrix Multiplication

```python
import time
import uhcr
from uhcr.compiler.ir import Type

# Create 500x500 tensors with 64-byte aligned storage
size = 500
data_a = [[float((i + j) % 10) for j in range(size)] for i in range(size)]
data_b = [[float((i * j) % 10) for j in range(size)] for i in range(size)]

a = uhcr.tensor(data_a, dtype=Type.F32)
b = uhcr.tensor(data_b, dtype=Type.F32)

t0 = time.perf_counter()
c = a.matmul(b)
elapsed_ms = (time.perf_counter() - t0) * 1000

print(f"Result shape: {c.shape}")
print(f"Elapsed:      {elapsed_ms:.2f} ms")
```

## Why It's Fast

1. **64-byte Cache-Line Alignment**: `AlignedBuffer` ensures SIMD loads (`vmovaps` / `vmovapd`) never split cache lines.
2. **Hardware-Aware Dispatch**: On `cpu_avx2` (256-bit YMM registers), 8 `float32` values are processed per instruction; on `cuda`, work is offloaded to GPU PTX kernels.
3. **Zero-Copy Export**: `c.to_numpy()` exposes the result buffer without copying.

## Related Documentation

- [Tensor Operations](../user-guide/tensor-operations.md)
- [Benchmark Results](../benchmarks/results.md)
