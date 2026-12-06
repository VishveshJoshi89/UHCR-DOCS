# Tensor API reference

The public helper `uhcr.tensor()` creates a `Tensor` backed by a 64-byte-aligned `AlignedBuffer`. The current implementation provides selected tensor operations; it is not a complete NumPy replacement.

## Construct a tensor

~~~python
import uhcr
from uhcr.compiler.ir import Type

values = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
wide_values = uhcr.tensor([[1.0, 2.0]], dtype=Type.F64)

print(values.shape)   # (2, 2)
print(values.dtype)   # Type.F32
print(values.address) # aligned native address
~~~

Constructor signature:

~~~python
Tensor(data, shape=None, dtype=Type.F32)
~~~

The implementation reads values as floating-point data. The common numeric paths are `Type.F32` and `Type.F64`. Do not assume integer tensor storage or mixed-dtype operations merely because the compiler IR has integer types.

## Properties

| Member | Meaning |
| --- | --- |
| `shape` | Tuple describing tensor dimensions |
| `dtype` | Element type selected at construction |
| `size` | Number of elements |
| `address` | Address of the underlying aligned buffer |
| `buffer` | The `AlignedBuffer` instance holding elements |

The buffer address is allocated with 64-byte alignment. Callers must not free or mutate it while UHCR operations are using it.

## Tensor-to-tensor addition

The `+` operator supports element-wise addition for tensor operands with matching shapes.

~~~python
import uhcr

a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
b = uhcr.tensor([[10.0, 20.0], [30.0, 40.0]])

c = a + b
print(c)
~~~

The implementation attempts a vectorized operation and can fall back to a cached compiled vector-add path. Keep operands the same shape and dtype.

> **Current limitation:** scalar addition, such as `tensor + 1.0`, is marked unfinished in the source and currently returns a zero-filled tensor. Do not use that form in application code.

## Matrix multiplication

~~~python
import uhcr

a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
b = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]])

c = a.matmul(b, backend="auto")
print(c)
~~~

Public signature:

~~~python
Tensor.matmul(other, backend="auto")
~~~

Requirements:

- Both operands must be two-dimensional.
- The left input's column count must equal the right input's row count.
- Both operands must use the same dtype.
- `backend` must be `"auto"`, `"native"` or `"blas"`.

### Backend behavior

| Setting | Behavior |
| --- | --- |
| `auto` | For matrices with at least 32 rows and 32 columns, attempts the NumPy path. If NumPy is unavailable, falls back to the UHCR matmul path. |
| `blas` | Explicitly requests NumPy matmul and raises ImportError when NumPy is unavailable. |
| `native` | Uses the UHCR matmul dispatch path without requesting NumPy/BLAS. |

The current UHCR CPU matmul dispatch contains a Python loop implementation; CUDA is attempted only when its driver/device path initializes successfully. Do not assume `native` means a compiled CPU kernel ran for every call.

Dispatch information is recorded in `Tensor.last_dispatch_info` and the tensor's `_last_dispatch` field. These are implementation diagnostics, not a stable runtime-wide telemetry API.

## Convert to NumPy

~~~python
array = c.to_numpy()
~~~

`to_numpy()` requires NumPy and returns a copied NumPy array shaped like the tensor. It is not a zero-copy view.

~~~bash
python -m pip install numpy
~~~

## Where the implementation lives

- Public convenience constructor: `uhcr/__init__.py`.
- Tensor implementation: `uhcr/api/tensor.py`.
- Element-wise operations: `uhcr/api/ops.py` and `uhcr/api/vectorized_ops.py`.
- Aligned allocation: `uhcr/runtime/memory_manager.py`.

This page describes the source labelled **UHCR 6.0.0**. Version history distinguishes source presence from a verified first-public-release claim.
