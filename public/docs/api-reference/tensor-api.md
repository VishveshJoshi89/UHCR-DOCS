# `Tensor` API Reference

64-byte hardware-aligned N-dimensional array backed by `AlignedBuffer`.

## Class `uhcr.Tensor`

```python
Tensor(data, shape=None, dtype=Type.F32)
```

### Properties

| Property | Type | Description |
| :--- | :--- | :--- |
| `shape` | `tuple[int, ...]` | Dimensions of the tensor. |
| `dtype` | `Type` | Element data type (`Type.F32`, `Type.F64`, `Type.I64`). |
| `address` | `int` | 64-byte aligned virtual memory address of the underlying buffer. |
| `buffer` | `AlignedBuffer` | Underlying aligned memory allocation wrapper. |

### Methods

- **`matmul(other: Tensor) -> Tensor`**: Matrix multiplication dispatched to CUDA or SIMD (`AVX2` / `AVX-512` / `NEON`) kernels.
- **`__add__(other: Tensor) -> Tensor`**: Element-wise addition (`a + b`).
- **`to_numpy() -> numpy.ndarray`**: Zero-copy view of the tensor's aligned buffer as a NumPy array.

## Example

```python
import uhcr

a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
b = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]])
print((a + b).to_numpy())
print(a.matmul(b).to_numpy())
```
