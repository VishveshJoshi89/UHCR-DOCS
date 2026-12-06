# Benchmark results

The figures here are historical results recorded in the UHCR runtime repository. They are a record of earlier experiments, not a reproducible 6.0.0 release benchmark suite and not guaranteed speedups.

## Historical figures reported in the runtime README

The runtime README attributes these measurements to an Intel Core i7-7600U system with AVX2 on Windows 10.

| Workload | CPython | UHCR result | Reported ratio |
| --- | ---: | ---: | ---: |
| 1K loop | 75.9 μs | 500 ns | 152× |
| Array addition (1K) with AVX2 plugin | 173 μs | 3.90 μs | 44× |
| 32×32 matrix multiplication | 7.36 ms | 217 μs | 34× |
| Scalar addition | 100 ns | 1.20 μs | UHCR slower |

These are source-repository figures, not measurements reproduced during this documentation review. The scalar-add result is an important counterexample: call-boundary overhead can cost more than a trivial operation.

## A separate historical workload table

A separate benchmark summary in the runtime repository reports the following results. These workloads and baselines are distinct from the README table and must not be combined.

| Workload | Python | UHCR + plugin | UHCR built-in | Reported built-in ratio |
| --- | ---: | ---: | ---: | ---: |
| Matrix multiplication (500×500) | 35.52 ms | 15.99 ms | 11.99 ms | 2.96× |
| String concatenation (5M) | 1993.50 ms | 1289.73 ms | 1316.12 ms | 1.51× |
| Loop sum (10M) | 197.46 ms | 199.15 ms | 189.72 ms | 1.04× |
| List comprehension (10M) | 1075.42 ms | 1166.35 ms | 1070.77 ms | 1.00× |

The supplied table does not provide enough run metadata to treat it as a controlled comparison against current 6.0.0 source. It does not establish the exact commit, complete machine configuration, warm-up policy or consistent treatment of allocation and conversions.

## What improved in version 6.0.0?

The current source includes engineering work in areas such as executable-memory permission transitions, IR diagnostics, compiler/runtime organization and MCP tooling. These are meaningful changes, but the historical tables above do not isolate their performance effect.

No numeric “6.0.0 is X% faster” claim is made here. A release-specific improvement needs a same-host, same-workload comparison against the previous released tag using [Benchmark methodology](methodology.md).

## Reproduce and extend

1. Follow [the reproduction checklist](reproducing.md).
2. Record the exact runtime commit and environment.
3. Validate numerical output before comparing timings.
4. Separate cold compilation from warm execution.
5. Identify whether the operation used UHCR, NumPy/BLAS, CUDA or another provider.

Related: [Why UHCR exists](why-uhcr-excels.md), [Methodology](methodology.md), [Performance tuning](../user-guide/performance-tuning.md).
