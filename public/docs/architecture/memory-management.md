# Memory Management

UHCR separates **data memory** (64-byte aligned tensor buffers) from **code memory** (W^X-protected `ExecutableMemory`).

## Data Memory: `AlignedBuffer`

- `uhcr.tensor` allocates backing storage via `AlignedBuffer` aligned to **64 bytes** (matching CPU cache lines and AVX-512 vector widths).
- `Tensor.to_numpy()` creates a zero-copy NumPy view directly over `Tensor.address`.

## Code Memory: `ExecutableMemory` (W^X)

- `ExecutableMemory(size)` allocates OS pages with `PROT_READ | PROT_WRITE` (POSIX) or `PAGE_READWRITE` (Windows).
- Calling `mem.write(machine_bytes)` copies the compiled instructions and immediately transitions the pages to `PROT_READ | PROT_EXEC` (`PAGE_EXECUTE_READ`).
- Subsequent writes raise `RuntimeError`, and `mem.get_function(...)` verifies `is_executable` before returning a `ctypes` callable.

## Related Documentation

- [W^X Memory Protection](../safety/memory-protection.md)
- [Tensor API Reference](../api-reference/tensor-api.md)
