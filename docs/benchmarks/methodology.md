# Benchmark methodology

A benchmark is useful only when a reader can reproduce the workload and understand what was measured. UHCR performance depends on the Python/runtime boundary, supported IR, backend, hardware, optional dependencies and problem size.

## Measure these separately

| Measurement | What it includes | Why it matters |
| --- | --- | --- |
| Cold call | Tracing, IR construction, optimization, backend compilation and first execution | Shows the one-time cost paid for a new signature |
| Warm call | Execution after a compiled callable is cached | Shows whether repeated work amortizes compilation |
| End-to-end operation | Data preparation, conversions, allocation, dispatch, execution and result handling | Reflects application experience |
| Optional provider | NumPy/BLAS, CUDA or another identified provider | Avoids attributing third-party work to a UHCR backend |

The inspected 6.0.0 runtime does not expose the previously documented `UHCRRuntime.get_telemetry()` API. Record timings directly and identify the provider from available dispatch information or the code path. Do not invent cache-hit or backend telemetry.

## Repeatable procedure

1. Record the UHCR version and exact source commit.
2. Record Python version, OS, CPU, instruction-set features, memory, GPU and driver.
3. Use identical inputs, dtypes and correctness checks for each implementation.
4. Run warm-up iterations before collecting timed samples.
5. Collect enough samples to report a median and a spread, such as interquartile range.
6. Measure compilation separately from warm execution.
7. State whether allocation, conversions, input generation and result validation are included.
8. Repeat on the target machine; do not transfer a percentage from one host to another.

Use a monotonic high-resolution timer such as `time.perf_counter_ns()`. For short workloads, run enough repetitions that timer resolution and interpreter overhead do not dominate.

## Minimal timing helper

~~~python
import statistics
import time

def median_us(fn, warmup=5, repetitions=101):
    for _ in range(warmup):
        fn()

    samples = []
    for _ in range(repetitions):
        start = time.perf_counter_ns()
        fn()
        samples.append((time.perf_counter_ns() - start) / 1_000)

    return statistics.median(samples)
~~~

This is a timing helper, not a complete benchmark suite. Keep setup and correctness validation outside the timed section unless they are part of the scenario being measured.

## Interpret backend results carefully

- A CPU feature in a hardware profile is a detection result.
- A registered backend is an implementation available to the runtime.
- A selected backend is the implementation chosen for a specific IR function.
- An executed backend is the path that completed the operation.

These are different facts. Do not label a run “CUDA” or “AVX-512 accelerated” solely because the machine reports that capability.

## What a performance claim must include

State the workload and input size, baseline implementation/version, UHCR source version/commit, CPU/GPU and software environment, compilation and warm-up policy, repetitions and statistic, actual provider used, correctness result and limitations.

Use **repository-reported historical measurement** when the original script or environment cannot be rerun. Do not describe such a number as a verified 6.0.0 improvement.

Related: [Benchmark results](results.md), [Reproducing results](reproducing.md), [Performance tuning](../user-guide/performance-tuning.md), [Version history](../migration/version-history.md).
