# Benchmark Methodology

UHCR 6.0 benchmarks measure **actual** compilation and execution times without heuristic cache-hit estimation.

## Principles

1. **Warmup vs Cold Runs**: Cold runs include JIT lowering, `validate_ir()`, codegen, and `W^X` (`RW → RX`) page transition. Warm runs measure cached execution (`cache_hit == True`).
2. **Exact Telemetry**: Every benchmark records `UHCRRuntime.get_telemetry()` (`cache_hits`, `cache_misses`, `last_backend`) alongside wall-clock `time.perf_counter()` timings.
3. **Amortization**: Compute-bound workloads (e.g., 500×500 matrix multiplication, 5M–10M element loops) are sized to amortize Python-to-C/JIT call boundary overhead.
4. **Baseline Isolation**: Python baselines use standard CPython execution on the same host hardware with identical inputs.

## Related Documentation

- [Benchmark Results](results.md)
- [Reproducing Benchmarks](reproducing.md)
