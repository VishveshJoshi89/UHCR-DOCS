# Changelog

All notable changes to the Universal Hardware-Aware Compute Runtime (UHCR) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [6.0.0] - 2024-12-03

### Added

#### Security & Safety
- **W^X Executable Memory Protection**: Memory pages are now allocated as writable during code generation, then transitioned to read-execute only. Never simultaneously writable and executable.
- **Safety ABI v6.0**: Enhanced native safety library with improved integer overflow detection and boundary checking.
- **Plugin Security Framework**: MCP plugin loading now includes authorization controls and manifest validation.

#### Compiler & Runtime
- **Enhanced IR Validation**: Added comprehensive type safety and block validation before code generation.
- **Real Cache Telemetry**: Compilation cache now reports actual hit/miss events instead of time-based inference.
- **Multi-Backend Support**: Added CPU_AVX2, CPU_AVX512, and Vulkan backend options with runtime detection.
- **Hardware Detection**: Enhanced CPU, memory, and NUMA topology reporting.

#### Tensor Operations
- **Optimized Matrix Multiplication**: Improved dispatch logic for matrix operations with configurable backend delegation.
- **Backend Delegation**: Automatic delegation to NumPy/BLAS for large matrix operations (≥64x64) when available.
- **Native Fallback**: Robust fallback to UHCR-native implementations when optional dependencies unavailable.

#### Observability
- **Operation-Level Telemetry**: Backend selection now tracked per-operation, not just system-wide.
- **Dispatch Tracing**: Added visibility into which backend (native, NumPy/BLAS, Vulkan) executed each operation.
- **Performance Metrics**: Separated compilation time, cache lookup, and execution timing.

### Changed

- **MCP Server**: Enhanced JSON-RPC implementation with improved protocol compliance.
- **Build System**: Updated CMake configuration and native library build process.
- **Test Coverage**: Expanded test suite to 10 comprehensive tests covering JIT, safety, MCP, and tensor operations.
- **Documentation**: Complete rewrite of technical documentation and API reference.

### Fixed

- **Loop Benchmark**: Corrected benchmark iteration counting that previously capped at 10,000 iterations.
- **Backend Attribution**: Fixed telemetry to accurately report which backend executed specific operations.
- **Signed Overflow**: Addressed undefined behavior in C++ safety checker multiplication.
- **Cache Key Generation**: Improved cache keys to include all compilation-affecting properties.

### Dependencies

- **Build Requirements**: setuptools>=68, wheel, setuptools-scm>=8
- **Optional Dependencies**:
  - NumPy for optimized BLAS delegation (optional but recommended for large matrix operations)
  - Vulkan SDK for GPU backend support
  - pytest>=7.0 and related tools for development

### Platform Support

- **Tested Platforms**: Linux x86_64 with AVX2
- **Python Versions**: 3.10, 3.11, 3.12, 3.13, 3.14 (requires >=3.10)
- **Architectures**: x86_64 (primary), AArch64 and RISC-V support in development

### Security Notes

- MCP plugin loading now requires explicit authorization for filesystem paths.
- Executable memory never has write and execute permissions simultaneously.
- Native safety library provides overflow-safe arithmetic operations.

---

## [5.3.0] - 2024-11-XX

### Added

- Initial Python JIT decorator and frontend implementation
- IR-based compilation with x86-64 code generation
- Tensor operations with AlignedBuffer backing
- MCP server with stdio and HTTP transports
- Native C++ safety library with ctypes bindings
- Hardware detection and profile reporting
- Operation and compilation caching
- Multi-ISA project direction (x86-64, AArch64, RISC-V)

### Known Issues in 5.3

- Executable memory allocated with RWX permissions (not W^X)
- MCP plugin loading executes arbitrary Python code without restrictions
- Cache hit detection based on time threshold instead of actual events
- Backend selection inferred rather than directly tracked
- Broad exception handling can hide real errors in tensor operations
- C++ safety checker has undefined behavior in signed multiplication overflow

---

## Migration Guide: 5.3 → 6.0

### Breaking Changes

None. UHCR 6.0 maintains API compatibility with 5.3 for all public interfaces.

### Recommended Actions

1. **Review NumPy dependency**: If you rely on matrix operations, consider explicitly installing NumPy for optimal performance.
2. **Update plugin security**: Review and authorize any MCP plugins using the new security framework.
3. **Check backend selection**: Use new telemetry to verify which backends are being used for your workloads.
4. **Rebuild native libraries**: Recompile any custom native extensions against Safety ABI v6.0.

### Deprecations

None in this release.

---

## [Unreleased]

### Planned Features

- Full AArch64/NEON/SVE backend implementation
- RISC-V/RVV backend completion
- CUDA and ROCm GPU backend support
- Enhanced SIMD vectorization for small matrix operations
- Distributed computation support
- Advanced IR optimization passes

---

[6.0.0]: https://github.com/VishveshJoshi89/UHCR/compare/uhcr-v5.3...uhcr-v6.0
[5.3.0]: https://github.com/VishveshJoshi89/UHCR/releases/tag/uhcr-v5.3
