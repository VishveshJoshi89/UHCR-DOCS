# Kernel Plugins

Kernel plugins register optimized implementations for specific operations (such as custom matrix multiplication or fused reductions) without replacing the entire backend.

## Manifest (`plugin.toml`)

```toml
[plugin]
name = "avx2_fma_kernels"
version = "1.0.0"
entrypoint = "avx2_fma_kernels:Avx2FmaPlugin"
permissions = ["kernel"]
```

## Implementing a Kernel Plugin

```python
from uhcr.plugins.base import UHCRPlugin

class Avx2FmaPlugin(UHCRPlugin):
    name = "avx2_fma_kernels"
    version = "1.0.0"

    def register(self, runtime):
        runtime.register_kernel("matmul_f32", self.matmul_f32)

    def matmul_f32(self, a, b):
        # Execute specialized kernel on 64-byte aligned Tensor buffers
        return a.matmul(b)
```

## Performance Note

Custom kernel plugins incur a small lookup boundary compared to built-in compiler passes. Always benchmark plugin kernels against built-in backends (`uhcr.benchmarks` or MCP `run_benchmark`) to confirm a net speedup.

## Related Documentation

- [Custom Kernels Tutorial](../tutorials/custom-kernels.md)
- [Performance Tuning](../user-guide/performance-tuning.md)
