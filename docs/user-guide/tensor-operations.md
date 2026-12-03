# Tensor Operations

`uhcr.tensor` provides 64-byte hardware-aligned N-dimensional arrays designed for SIMD vectorization (`AVX2`, `AVX-512`, `NEON`) and GPU acceleration (`CUDA`).

## Creating Tensors

```python
import uhcr
from uhcr.compiler.ir import Type

# From nested Python lists (defaults to Type.F32)
a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])

# Explicit dtype
b = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]], dtype=Type.F64)

print(a.shape)    # (2, 2)
print(a.dtype)    # Type.F32
print(a.address)  # 64-byte aligned virtual address
```

## Element-Wise & Matrix Operations

```python
import uhcr

x = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
y = uhcr.tensor([[2.0, 0.0], [1.0, 2.0]])

# Element-wise addition
z = x + y
print(z.to_numpy())
# [[3. 2.]
#  [4. 6.]]

# Matrix multiplication
m = x.matmul(y)
print(m.to_numpy())
# [[ 4.  4.]
#  [10.  8.]]
```

## Zero-Copy NumPy Interoperability

`Tensor.to_numpy()` exposes the underlying 64-byte `AlignedBuffer` without copying memory:

```python
arr = m.to_numpy()
```

!!! note "Memory Alignment"
    All tensor buffers are allocated on 64-byte boundaries (`AlignedBuffer`) to match cache-line sizes and AVX-512 / AVX2 aligned load instructions (`vmovaps` / `vmovapd`).

## MCP Tensor Tools

When running UHCR as an MCP server, AI agents can invoke `tensor_add` and `tensor_matmul` directly over JSON-RPC 2.0. See [MCP Tools Reference](../mcp-integration/tools-reference.md).

## Related Documentation

- [Tensor API Reference](../api-reference/tensor-api.md)
- [Memory Management Architecture](../architecture/memory-management.md)
- [Matrix Multiplication Tutorial](../tutorials/matrix-multiplication.md)
