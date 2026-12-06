# Installation

This guide installs the Python package and explains the difference between the Python runtime and optional native components.

## At a glance

| Item | UHCR 6.0.0 source metadata |
| :--- | :--- |
| Python | Python 3.10 or newer |
| Core package dependencies | No mandatory third-party runtime dependencies declared in the root pyproject.toml |
| Optional dependency groups | dev, network, enterprise, and all |
| Native safety library | Can be built from the included C++ source; do not assume a prebuilt library is installed |
| CUDA | Requires a compatible NVIDIA driver/device and a compatible execution path; no cuda extra is declared |
| MCP | The Python MCP module is part of the source package; no mcp extra is declared |

The project metadata targets Python 3.10+. Actual native execution remains dependent on operating system, processor architecture, compiler implementation, and the constructs used by a workload. Start with the generic Python path and run the verification steps below before attempting accelerator-specific work.

## 1. Create an environment

Use a virtual environment so the package and optional tools do not alter your system Python.

Linux and macOS:

~~~bash
python3 --version
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
~~~

Windows PowerShell:

~~~powershell
py -3 --version
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
~~~

Confirm that python --version reports Python 3.10 or newer.

## 2. Install UHCR

Install the package published under the name uhcr:

Package-index publishing and the source repository can move independently. After installation, print `uhcr.__version__` and compare it with the version you intend to deploy. The source branch documented here is `uhcr-v6`; a package-index installation may not match that branch until it is published.

~~~bash
python -m pip install uhcr
~~~

For a development checkout, clone the runtime repository and install it in editable mode:

~~~bash
git clone https://github.com/VishveshJoshi89/UHCR.git
cd UHCR
git checkout uhcr-v6
python -m pip install -e .
~~~

The branch name above identifies the source branch used for this documentation review. For reproducible builds, prefer a specific commit SHA rather than a moving branch name.

## 3. Install optional dependency groups

The root pyproject.toml currently defines these extras:

~~~bash
# Developer and test tooling
python -m pip install "uhcr[dev]"

# Network / service integrations
python -m pip install "uhcr[network]"

# Enterprise-oriented service dependencies
python -m pip install "uhcr[enterprise]"

# Combined optional groups declared by the project
python -m pip install "uhcr[all]"
~~~

The extras are not feature switches for CPU instruction sets. The project does **not** declare uhcr[cuda] or uhcr[mcp] extras in the inspected 6.0.0 metadata. Install CUDA drivers/toolkits separately where the CUDA backend needs them. Read [backend selection](../user-guide/backend-selection.md) before assuming a GPU will run a particular operation.

## 4. Verify the Python package

~~~bash
python -c "import uhcr; print(uhcr.__version__)"
~~~

Expected version for the documented source series:

~~~text
6.0.0
~~~

Inspect the host profile:

~~~bash
uhcr hw
~~~

For JSON output:

~~~bash
uhcr hw --json
~~~

The hardware command reports discovery information. It does not certify that every reported device or instruction set has a complete backend implementation.

## 5. Build the optional native safety library

UHCR includes C++ source and a CMake build helper for the native safety library. The library is not a reason to assume a precompiled binary ships for every platform.

Prerequisites:

- CMake 3.15 or newer (as specified by the native CMake project)
- A supported C++17 compiler
- A working Python development environment

From the cloned runtime repository:

~~~bash
python -m uhcr.native.build_native
~~~

The helper may report that CMake or a compiler is unavailable and skip the build. Inspect the output and confirm the resulting library is placed in the native directory before relying on the native implementation. The Python safety wrapper contains fallback behavior; see [safety overview](../safety/overview.md).

## 6. Troubleshooting

**The uhcr command is not found.** Confirm the virtual environment is active and that python -m pip show uhcr points to that environment.

**The hardware report shows no accelerator.** This is a discovery result, not an installation error by itself. Check the operating-system driver, permissions, device visibility, and the runtime's platform limitations.

**Native library build fails.** Review the first CMake/compiler error, verify C++17 support, and rerun from a clean checkout. The Python wrapper may still expose its fallback implementation, but do not treat a fallback as proof that the native library is active.

**A JIT function stays on Python.** The JIT intentionally falls back when tracing or compilation is not available for a signature. See [JIT compilation](../user-guide/jit-compilation.md).

## What changed in 6.0.0?

- The root package metadata reports version 6.0.0 and requires Python 3.10 or newer.
- Optional extras are explicitly declared in pyproject.toml; use only those names.
- Native safety code is included as source and can be built locally; this guide does not promise a prebuilt library for all platforms.

See [version history](../migration/version-history.md) for the wider release context.
