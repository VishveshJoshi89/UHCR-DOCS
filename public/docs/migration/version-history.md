# UHCR Version History & Improvements

This page summarizes what each major UHCR release improved, from early architecture foundations through UHCR 6.0.

## UHCR 6.0 (Current)
- **Safety-First IR & Validation**: Added pre-execution IR validation, integer overflow/underflow checks, and memory bounds protection before native code generation.
- **Multi-ISA Hardware-Aware Runtime**: Unified backend selection and hardware detection across `x86-64`, `AArch64`, `RISC-V`, and `CUDA` accelerators.
- **TypeScript MCP Integration**: Replaced legacy Python MCP tooling with a fast TypeScript MCP server (`mcp-ts`) and generated AI-agent assets (`llms.txt`, `llms-full.txt`, `mcp-index.json`).
- **Plugin Architecture**: Formalized kernel plugins, backend plugins, and security policies for sandboxed extensibility.
- **IDE Deprecation**: Deprecated the UHCR-5 browser IDE as UHCR 6.0 shifts to a cleaner runtime and CLI/MCP workflow.

## UHCR 5.3
- **JIT Compilation Pipeline**: Introduced the `@jit` decorator and IR builder for compiling Python numerical kernels.
- **Initial Hardware Abstraction**: Added early CPU/GPU dispatch and basic runtime memory management.
- **Legacy Browser IDE**: Included the experimental in-browser Python IDE (now on hold/deprecated in 6.0).

## UHCR 1.0 – 4.x
- **Core Runtime Foundations**: Established tensor abstractions, initial C/Python bindings, and early benchmarking suites.
- **Container & Deployment Tooling**: Focused on standalone runtime execution and early documentation structure.

---

For upgrade instructions from 5.3 to 6.0, see [Migrating from 5.3](from-5.3.md) and [Breaking Changes](breaking-changes.md).
