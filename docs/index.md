# UHCR 6.0 documentation

**Universal Hardware-Aware Compute Runtime (UHCR)** is a Python-facing compute runtime that explores a practical question: can a Python application describe a supported workload while a runtime discovers the host, builds an intermediate representation, and chooses an available native execution path?

UHCR brings together a JIT decorator, a compact compiler IR, optimization passes, hardware discovery, CPU/CUDA backend implementations, aligned tensor buffers, plugin interfaces, safety-checking utilities, and a local Model Context Protocol (MCP) server.

> **Version scope:** These pages describe the source currently labelled **6.0.0** in the UHCR package metadata and public module version. A package version is not a promise that every listed platform, instruction set, or optional native component is production-ready. Check the status notes on each feature page and validate it on your own hardware.

## Why UHCR?

Numerical and systems workloads often sit between two worlds. Python is productive for application logic, while hardware-specific code can be difficult to maintain across machines. UHCR attempts to provide a middle layer:

- **Describe supported work in Python.** The public API includes the JIT decorator, tensor constructor, and hardware detector.
- **Represent work explicitly.** The compiler uses functions, basic blocks, typed values, and instructions in an intermediate representation.
- **Transform before execution.** The default optimization pipeline includes constant folding, dead-code elimination, strength reduction, and common-subexpression elimination.
- **Inspect the host.** Hardware discovery reports CPU features, GPU interfaces, memory information, and a capability fingerprint.
- **Choose a registered implementation.** Backend selection considers the detected profile and backend registry. A detected device does not imply every operation can execute on it.
- **Extend the runtime.** Plugins can register backend implementations, kernels, and optimization passes. The MCP server exposes selected operations to compatible local tools.

## The execution model

~~~text
Python application
      |
      v
UHCR public API / JIT frontend
      |
      v
Typed intermediate representation
      |
      v
Optimization passes (when enabled)
      |
      v
Hardware profile + backend selection
      |
      v
Backend compilation / callable execution
~~~

This is a conceptual map, not a guarantee that every Python statement is compiled. The JIT frontend traces a supported subset of operations. Unsupported signatures or constructs can remain on the Python path. Backend support is workload-specific.

## Start here

| Your goal | Read this |
| :--- | :--- |
| Install the package and understand prerequisites | [Installation](getting-started/installation.md) |
| Run a small JIT example | [Quick start](getting-started/quick-start.md) |
| Understand the first call and compilation threshold | [Your first program](getting-started/first-program.md) |
| Learn what is traced and when Python fallback occurs | [JIT compilation](user-guide/jit-compilation.md) |
| Inspect CPU, GPU, and memory information | [Hardware detection](user-guide/hardware-detection.md) |
| Understand registered backends and limitations | [Backend selection](user-guide/backend-selection.md) |
| Review native memory and safety utilities | [Safety overview](safety/overview.md) |
| Connect an agent through MCP | [MCP integration](mcp-integration/overview.md) |
| Read the release-by-release feature history | [Version history](migration/version-history.md) |

## What is included in version 6.0.0?

The repository's 6.0.0 source includes these concrete areas:

| Area | What is present in 6.0.0 | Why it matters |
| :--- | :--- | :--- |
| JIT frontend | JIT decorator, lazy threshold, eager option, verbose output, compilation cache | Lets supported Python functions attempt a native path without manually constructing IR |
| Compiler IR | Typed values, basic blocks, scalar/vector/string/list opcodes, IR builder | Creates a shared representation between the frontend and backends |
| Optimization | Constant folding, dead-code elimination, strength reduction, common-subexpression elimination | Removes or simplifies work before backend compilation |
| Hardware profile | CPU feature, GPU interface, memory and platform discovery | Gives backend selection a description of the current host |
| CPU backends | Generic CPU, AVX2 and AVX-512-labelled backend registration | Offers a baseline and an ISA-aware path; see [backend caveats](user-guide/backend-selection.md) |
| CUDA | CUDA driver-based backend for a limited set of IR patterns | Makes selected NVIDIA workloads possible where compatible drivers and devices exist |
| Tensor API | Aligned Tensor, tensor-add path, 2-D matrix multiplication | Offers a higher-level numerical API over aligned buffers and compiled operations |
| Safety utilities | Python wrapper with optional native C++ safety library; standalone IR validator | Supplies explicit tools for checking arithmetic, indices, and IR structure |
| Plugins and MCP | Plugin lifecycle/registries and nine MCP tools | Provides extension points and a local interface for agent tooling |

The version history page distinguishes verified source features from older release claims that are not fully substantiated by the current repository.

## Performance: measure the workload, not the slogan

UHCR's purpose is to explore faster execution paths, but compilation is not automatically faster for every function. Startup, tracing, compilation, data movement, buffer allocation, Python/native boundaries, and the chosen backend all affect total time. Tiny scalar operations can be slower than direct CPython execution. Some historical benchmark tables in the repositories use different workloads and baselines; they must not be combined into one universal speedup claim.

Use the [benchmark methodology](benchmarks/methodology.md) and [reproduction guide](benchmarks/reproducing.md) before drawing conclusions. Record the exact UHCR commit, Python version, OS, CPU, GPU, driver, workload, warm-up policy, repetitions, and whether compilation time is included.

## Project links

- Runtime source: [github.com/VishveshJoshi89/UHCR](https://github.com/VishveshJoshi89/UHCR)
- Documentation source: [github.com/VishveshJoshi89/UHCR-DOCS](https://github.com/VishveshJoshi89/UHCR-DOCS)
- License: Apache License 2.0 (see the runtime repository's license file)

## Documentation convention

Every feature guide aims to answer **what** the feature does, **why** it exists, **how** to use it, **where** it lives in the project, **which version** includes it, and **what it does not guarantee**. Commands and examples should be copied and tested against the named release before production use.


## Reference and support

Before choosing a deployment target, review [supported platforms and backend status](reference/supported-platforms.md). For common questions, see the [FAQ](reference/faq.md); for setup or runtime problems, use the [troubleshooting guide](reference/troubleshooting.md).
