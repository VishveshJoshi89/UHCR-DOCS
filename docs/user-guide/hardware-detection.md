# Hardware detection

A hardware-aware runtime needs a useful description of the machine on which it is running. UHCR exposes hardware discovery through `uhcr.detect()` and the `uhcr hw` command.

## Why detect hardware?

A runtime can only choose a meaningful execution path when it knows which capabilities may be available. UHCR's hardware layer gathers information about the operating system, machine architecture, CPU features, GPU/compute interfaces, and memory.

Hardware detection is a capability report. It is not a benchmark, a security validation, or a promise that every detected accelerator can execute every IR instruction.

## Use the Python API

~~~python
import uhcr

profile = uhcr.detect()
print(profile)
print(profile.get_fingerprint())
~~~

`uhcr.detect()` calls the platform detection layer and returns a `HardwareProfile`. The fingerprint is useful for recording the environment alongside benchmarks or diagnostic reports.

## Use the command line

~~~bash
uhcr hw
uhcr hw --fingerprint
uhcr hw --json
~~~

- `uhcr hw` displays the detected hardware profile.
- `--fingerprint` requests the compact capability fingerprint.
- `--json` requests JSON output for scripts and diagnostic collection.

## What can be discovered?

The hardware package contains separate modules for CPU, GPU, platform, and memory probing. Depending on the platform and available system interfaces, discovery can include:

- Processor vendor/model, physical core information, and supported instruction-set flags such as AVX2 or AVX-512.
- GPU identification and availability of compute interfaces such as CUDA, ROCm, Metal, OpenCL, or Vulkan.
- Operating system and machine architecture.
- Memory capacity and selected memory characteristics.
- A stable capability fingerprint assembled from the detected profile.

Some values depend on operating-system utilities or permissions. Missing data can be represented as unknown or unavailable rather than indicating that the machine has no such hardware.

## Detection versus execution

Keep these concepts separate:

| Observation | What it means | What it does not prove |
| :--- | :--- | :--- |
| CPU reports AVX2 | The processor reports AVX2 support | Every UHCR kernel is vectorized with AVX2 |
| CPU reports AVX-512 | The processor reports one or more AVX-512 flags | The current AVX-512-labelled backend has a fully independent AVX-512 code generator |
| GPU reports CUDA | A CUDA-capable driver/device appears available | Every UHCR operation has a CUDA implementation |
| GPU reports Vulkan | Vulkan is visible to the discovery layer | A Vulkan execution backend is registered for normal JIT compilation |
| Memory details are present | Platform probing returned memory information | UHCR can control all physical memory behavior |

For actual dispatch behavior, read [backend selection](backend-selection.md).

## Where it lives

The detection implementation is under `uhcr/hardware/`, including platform information, CPU probing, GPU detection, and memory detection. The public entry point is `detect()` in `uhcr/__init__.py`; the CLI interface is implemented in `uhcr/cli/base.py`.

## Version context

Hardware discovery is part of the current **6.0.0** source. The exact fields and supported operating-system probes are implementation-dependent. Record the output from the machine you are evaluating instead of relying on a generic platform support list.
