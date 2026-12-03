# Backend Selection

UHCR selects the highest-priority execution backend supported by your hardware, while allowing explicit overrides for testing, reproducibility, or workload tuning.

## Automatic Priority Order

When `backend=None` (default), UHCR evaluates detected capabilities in priority order:

1. **`cuda`** — NVIDIA GPU PTX execution (when CUDA is available and workload is GPU-eligible)
2. **`cpu_avx512`** — x86-64 AVX-512 512-bit SIMD
3. **`cpu_avx2`** — x86-64 AVX2 256-bit SIMD
4. **`cpu_neon`** — AArch64 NEON SIMD
5. **`cpu_rvv`** — RISC-V Vector Extension (RVV 1.0)
6. **`cpu_generic`** — Portable scalar/baseline CPU backend

## Forcing a Specific Backend

Pass `backend="..."` to `@uhcr.jit` or `UHCRRuntime.compile()`:

```python
import uhcr

@uhcr.jit(backend="cpu_generic")
def portable_add(a, b):
    return a + b

print(portable_add(5, 7))            # 12
print(portable_add._uhcr_backend)    # "cpu_generic"
```

## Verifying the Selected Backend (UHCR 6.0)

!!! note "UHCR 6.0 Feature"
    UHCR 6.0 records the actual backend used on every compiled function (`fn._uhcr_backend`) and in `UHCRRuntime.get_telemetry()['last_backend']`.

```python
from uhcr.runtime.runtime import UHCRRuntime

rt = UHCRRuntime()
compiled = rt.compile(portable_add)
print(compiled._uhcr_backend)                 # Actual backend selected
print(rt.get_telemetry()["last_backend"])     # Same actual backend
```

## Listing Available Backends

Programmatically or via MCP:

```python
import uhcr

rt = uhcr.get_runtime()
print(rt.list_backends())
```

Or via the MCP `list_backends` tool. See [MCP Tools Reference](../mcp-integration/tools-reference.md).

## Related Documentation

- [Hardware Detection](hardware-detection.md)
- [Backend Plugins](../plugin-development/backend-plugins.md)
- [Backends Architecture](../architecture/backends.md)
