# Changelog

All notable changes to UHCR are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [6.0.0] - 2026-12-01

### Added
- **Native Safety Library (ABI v6)**: Compiled `libuhcr_safety.so` with `uhcr_check_add`, `uhcr_check_sub`, `uhcr_check_mul`, `uhcr_check_div`, `uhcr_runtime_abi_version()` (`6`), and `uhcr_safety_version()` (`"6.0.0"`).
- **W^X Executable Memory Protection**: Enforced Write XOR Execute (`RW -> RX`) transitions in `uhcr.compiler.x86_64.executable_memory.ExecutableMemory` using `mmap`/`mprotect` on POSIX and `VirtualAlloc`/`VirtualProtect` on Windows.
- **Static IR Validation**: Added `uhcr.compiler.validator.validate_ir()` and `IRValidationError` with block terminator checks, branch target verification, constant division-by-zero checks, unreachable block detection, and reverse-CFG infinite loop detection.
- **Native Loop Execution (x86-64)**: Materialized `Opcode.CMP` via `setcc` and fixed `Opcode.LOOP` conditional branch codegen (`sum_to_n(100) == 5050` verified in native execution).
- **Actual Compilation Telemetry**: Added `UHCRRuntime.get_telemetry()` (`cache_hits`, `cache_misses`, `last_cache_hit`, `last_backend`) and `_uhcr_backend` on compiled functions, replacing elapsed-time heuristics.
- **Plugin Security Policies**: Added `PluginPermissionPolicy` and `PluginPolicyError` in `uhcr.plugins.base` with `allow_untrusted=False` by default, allow/deny lists, trusted directory checks, and permission filtering (`backend`, `kernel`, `pass`, `network`).
- **Canonical MCP Server (`v6.0.0`)**: Unified `uhcr.mcp.server.MCPServer` supporting JSON-RPC 2.0 (`2024-11-05`) over `stdio` and `http` transports with optional `UHCR_MCP_AUTH_TOKEN` bearer authentication and `uhcr mcp_start` CLI command.
- **Environment Controls**: Added `UHCR_REQUIRE_NATIVE`, `UHCR_MCP_AUTH_TOKEN`, and `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS`.

### Changed
- Removed `-march=native` from distribution builds in favor of portable baseline flags (`-O3 -fPIC -fstack-protector-strong`).
- Replaced silent native-library fallback with explicit `RuntimeWarning` / `SafetyChecker` error when `allow_python_fallback=False` or `UHCR_REQUIRE_NATIVE=1`.
- Upgraded documentation to version-4 MkDocs Material format.

### Fixed
- Fixed C++ signed-overflow undefined behavior in `check_mul()` using `__builtin_mul_overflow`.
- Guarded `INT64_MIN / -1` overflow in `check_div()`.
- Fixed x86-64 `CMP` + `LOOP` codegen so loops execute natively without falling back to Python.

### Security
- Eliminated `RWX` executable memory allocations in favor of strict `W^X` (`RW -> RX`).
- Enforced default-deny untrusted plugin loading via `PluginPermissionPolicy`.
- Added HTTP bearer token authentication for remote MCP server deployments.
