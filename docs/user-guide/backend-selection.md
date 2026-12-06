# Backend selection

A backend is an implementation that translates UHCR intermediate representation into an executable path. The runtime maintains a backend registry and selects a compatible backend using the detected hardware profile and workload requirements.

## Why backend selection exists

Different processors and accelerators expose different instruction sets and execution APIs. Keeping the choice behind a backend interface lets the frontend construct IR without hard-coding every hardware-specific detail.

## How selection works

At a high level:

1. Importing backend modules registers backend implementations.
2. The runtime detects the host hardware profile.
3. The runtime inspects the IR to determine workload requirements.
4. The selector considers backend support and priority.
5. The selected backend compiles the function and returns a callable.

The selection decision is driven by both the hardware profile and the IR. For example, a GPU being present does not mean a scalar arithmetic function will be sent to CUDA.

## Backend families in the v6 source

| Backend | Selection condition / role | Implementation note |
| :--- | :--- | :--- |
| `cpu_generic` | Baseline backend; reports support for all profiles | Uses native x86-64 scalar code generation for a subset of scalar functions when possible, otherwise has an interpreter fallback |
| `cpu_avx2` | Requires the CPU profile to report AVX2 | Uses the x86-64 code generator and executable-memory helper |
| `cpu_avx512` | Requires the CPU profile to report AVX-512 | Inherits compilation from the AVX2 backend in current source; treat the name as a selection label, not proof of AVX-512-specific instruction emission |
| `cuda` | Requires CUDA availability in the GPU profile | Uses the CUDA Driver API and PTX generation for a limited set of IR patterns |

Priorities and selection are source details and may evolve. Review `uhcr/backends/backend_selector.py` and each backend class in the exact commit you are running.

## Inspect registered backends

The CLI exposes a backend information option:

~~~bash
uhcr info --backends
~~~

The MCP server also has a `list_backends` tool. The exact result depends on which backend modules load successfully and which current device profile is detected.

## CUDA requirements

The CUDA backend loads the NVIDIA CUDA driver dynamically. To use it, the host needs a compatible NVIDIA GPU and a working driver exposing the expected CUDA driver API. The backend's current code generator targets selected operations; it is not a general Python-to-CUDA compiler.

The project metadata does not declare a `uhcr[cuda]` extra. A CUDA toolkit, driver, or vendor runtime must be installed separately as required by the target host.

## Important distinction: detected, registered, selected, executed

- **Detected:** the hardware probe sees a device or feature.
- **Registered:** a backend implementation has been imported into the registry.
- **Selected:** the runtime's selector chooses that backend for a particular IR function.
- **Executed:** the compiled callable actually runs successfully on that path.

For meaningful diagnostics, verify the entire chain. Hardware reports alone are not sufficient evidence.

## Where it lives

- `uhcr/backends/backend_base.py`: backend abstraction and registry.
- `uhcr/backends/backend_selector.py`: selection helper.
- `uhcr/backends/cpu_generic.py`, `cpu_avx2.py`, `cpu_avx512.py`: CPU implementations.
- `uhcr/backends/cuda_backend.py`: CUDA Driver API/PTX implementation.
- `uhcr/runtime/runtime.py`: runtime calls the selector before compilation.

## Version context

The backend implementations described here are present in the **6.0.0** source branch. The AVX-512 inheritance caveat and limited CUDA pattern coverage are important current limitations, not minor footnotes. See [known limitations](../safety/limitations.md) before relying on an accelerator-specific path.
