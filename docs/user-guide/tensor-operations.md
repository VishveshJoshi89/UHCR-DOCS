# Tensor operations

UHCR's `Tensor` is a Python-facing wrapper around a hardware-aligned buffer and selected numerical operations. It is intentionally smaller than a complete array framework; use this page to understand what the current implementation provides and what it does not.

## Create a tensor

~~~python
import uhcr

matrix = uhcr.tensor([
    [1.0, 2.0],
    [3.0, 4.0],
])

print(matrix)
print(matrix.shape)
print(matrix.size)
print(matrix.address)
~~~

The public `uhcr.tensor(data, dtype=None)` helper creates a `Tensor`. When dtype is omitted, the helper selects `Type.F32`. The implementation stores tensor values in an aligned native buffer; the current allocator requests 64-byte alignment.

The `Tensor` constructor can infer dimensions from nested Python lists. It supports explicit shape when wrapping an existing aligned buffer. The current numeric path treats the default type as 32-bit float and the alternate numeric type as 64-bit float.

## Matrix multiplication

The public method currently implements two-dimensional matrix multiplication:

~~~python
import uhcr

left = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
right = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]])

product = left.matmul(right)
print(product)
~~~

The method checks that both operands are 2-D, that their inner dimensions match, and that their dtypes are the same. It accepts a `backend` argument:

| Value | Meaning in the current source |
| :--- | :--- |
| `"auto"` | For matrices with at least 32 rows and 32 columns on the output dimensions, attempts the NumPy path; otherwise uses UHCR's tensor operation path |
| `"blas"` | Explicitly requests the NumPy matrix multiplication path; raises an import error when NumPy is unavailable |
| `"native"` | Uses the UHCR native tensor operation path |

The NumPy route calls `numpy.matmul`; the actual BLAS provider depends on the installed NumPy build. Do not describe it as UHCR's own CUDA or SIMD kernel. When the NumPy path cannot be used in automatic mode, the method records a fallback reason internally and tries the UHCR operation path.

## Addition

Tensor-to-tensor addition is implemented for tensors with matching shapes. It first attempts a vectorized operation, then tries a cached compiled operation.

~~~python
a = uhcr.tensor([1.0, 2.0, 3.0])
b = uhcr.tensor([4.0, 5.0, 6.0])
c = a + b
print(c)
~~~

**Current limitation:** scalar addition is marked TODO in the inspected `Tensor.__add__` implementation. Do not assume `tensor + 1.0` computes a valid result in this version. Other Python operators should likewise be treated as unsupported until verified in source and tests.

## NumPy conversion

~~~python
array = product.to_numpy()
print(array)
~~~

This method imports NumPy at call time. Install NumPy separately when you need conversion to a NumPy array; it is not declared as a mandatory runtime dependency in the root package metadata. The conversion returns a copy reshaped to the tensor's shape.

## Memory and ownership notes

- Tensor data is backed by an `AlignedBuffer`.
- The current constructor allocates a 64-byte-aligned buffer for numeric values.
- Tensor addition uses an internal buffer pool and operation cache.
- A Tensor exposes its native buffer address through `.address`; passing raw addresses to native code requires careful lifetime and bounds management.
- Do not assume that every method returns an independent copy or that the buffer pool has a public ownership contract.

## Where it lives

| File | Responsibility |
| :--- | :--- |
| `uhcr/api/tensor.py` | `Tensor`, construction, matrix multiplication, tensor addition, NumPy conversion |
| `uhcr/runtime/memory_manager.py` | `AlignedBuffer` allocation |
| `uhcr/api/ops.py` | Native tensor-operation compilation and dispatch |
| `uhcr/api/vectorized_ops.py` | Vectorized operation lookup |

## Version context

The Tensor API is present in the current **6.0.0** source. The details above are implementation observations for this source series, not a claim that all operations or all dtypes are feature-complete. For backend behavior, see [backend selection](backend-selection.md); for an end-to-end example, see the [matrix multiplication tutorial](../tutorials/matrix-multiplication.md).
