# Quick start

This guide takes you from an installed package to a first hardware-aware function. It deliberately starts small: confirm the environment, inspect the host, and then try a function that uses ordinary scalar arithmetic.

## 1. Confirm the installation

~~~bash
python -c "import uhcr; print(uhcr.__version__)"
~~~

The documented source series reports 6.0.0.

## 2. Inspect the machine

~~~bash
uhcr hw
uhcr hw --fingerprint
~~~

Or inspect it from Python:

~~~python
import uhcr

profile = uhcr.detect()
print(profile)
print(profile.get_fingerprint())
~~~

The returned profile describes detected operating system, architecture, CPU capabilities, GPU interfaces, and memory. Detection is not the same as an available compute implementation: a Vulkan flag in a profile does not imply that the runtime selects a Vulkan backend for JIT compilation.

## 3. Try a JIT-decorated function

~~~python
import uhcr

@uhcr.jit(eager=True)
def weighted_sum(a, b):
    return (a + b) * 2

print(weighted_sum(10, 11))  # 42
~~~

The example uses a small scalar expression. The decorator traces supported operations and attempts compilation when the function is first called in eager mode. A successful compiled callable is cached for the observed argument signature. If tracing or compilation cannot handle the function, the frontend can call the original Python function instead.

For lazy mode, omit eager=True:

~~~python
@uhcr.jit
def add_values(a, b):
    return a + b
~~~

In the inspected implementation, lazy compilation is attempted after the wrapper's third call by default. Eager mode uses a threshold of one call. This threshold describes the current frontend implementation; it is not a promise that any arbitrary Python function will compile.

## 4. Create a tensor and multiply matrices

~~~python
import uhcr

left = uhcr.tensor([
    [1.0, 2.0],
    [3.0, 4.0],
])
right = uhcr.tensor([
    [5.0, 6.0],
    [7.0, 8.0],
])

result = left.matmul(right)
print(result)
print(result.to_numpy())
~~~

The Tensor constructor uses 64-byte-aligned buffers in the current implementation. Matrix multiplication requires two 2-D tensors with matching inner dimensions and matching dtypes. The auto path may use NumPy/BLAS for sufficiently large matrices when NumPy is installed; otherwise it dispatches through the UHCR tensor operation path. See [tensor operations](../user-guide/tensor-operations.md) for the exact behavior.

> **Important:** Do not infer that every arithmetic overload is complete. The current source has a TODO in scalar tensor addition. Use documented, tested operations and verify numerical results in your own environment.

## 5. Explore the command line

~~~bash
uhcr --version
uhcr --help
uhcr info --backends
uhcr plugin list
uhcr benchmark --list
~~~

The available CLI surface is broader than this quick start. Some commands depend on optional services, plugins, or external tools.

## 6. Keep the first experiment reproducible

For each experiment, record:

1. UHCR package version and source commit.
2. Python version and operating system.
3. CPU model and feature flags.
4. GPU model, driver, and compute API when applicable.
5. Input sizes, dtype, and workload.
6. Whether compilation and warm-up are included in the measurement.
7. The baseline implementation and correctness check.

## Where to go next

- [Your first program](first-program.md) explains lazy/eager behavior and fallback.
- [JIT compilation](../user-guide/jit-compilation.md) explains what can be traced.
- [Hardware detection](../user-guide/hardware-detection.md) explains the profile.
- [Backend selection](../user-guide/backend-selection.md) explains what the profile does and does not guarantee.
- [Benchmark methodology](../benchmarks/methodology.md) explains fair measurement.
