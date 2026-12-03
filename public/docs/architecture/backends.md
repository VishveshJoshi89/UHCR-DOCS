# Backends Architecture

UHCR decouples IR optimization from target-specific code generation through a pluggable backend registry.

## Built-in Backends

| Backend ID | Target | Notes |
| :--- | :--- | :--- |
| `cuda` | NVIDIA GPUs | Compiles tensor/math kernels to CUDA PTX |
| `cpu_avx512` | x86-64 | 512-bit ZMM SIMD vectorization |
| `cpu_avx2` | x86-64 | 256-bit YMM SIMD vectorization + FMA |
| `cpu_neon` | AArch64 | 128-bit NEON SIMD (full W^X parity planned for 6.1) |
| `cpu_rvv` | RISC-V | RVV 1.0 vector extension |
| `cpu_generic` | Portable | Baseline scalar/portable CPU backend |

## Runtime ISA Dispatch

Distribution binaries in UHCR 6.0 are compiled without `-march=native`. Instead, `uhcr.detect()` inspects CPUID / OS capabilities at runtime and `UHCRRuntime` dispatches to the highest-priority supported backend, recording the actual choice in `fn._uhcr_backend` and `get_telemetry()['last_backend']`.

## Related Documentation

- [Backend Selection](../user-guide/backend-selection.md)
- [Backend Plugins](../plugin-development/backend-plugins.md)
