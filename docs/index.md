# UHCR 6.0 Documentation

**Universal Hardware-Aware Compute Runtime (UHCR 6.0)** — a high-performance, safety-first Python JIT compiler and hardware-aware compute runtime for `x86-64`, `AArch64`, `RISC-V`, and `CUDA` accelerators.

> **UHCR 6.0 Feature Release:** UHCR 6.0 is a production-ready evolution of UHCR 5.3 with **zero breaking changes**. It introduces strict **W^X** executable memory protection, **ABI v6** native integer safety checks, static IR validation, exact compilation telemetry, sandboxed plugin permission policies, and machine-readable AI documentation feeds (`llms.txt`, `llms-full.txt`, and `mcp-index.json`).

---

## Why UHCR 6.0?

Modern Python numerical workloads often force a tradeoff between developer ergonomics and low-level hardware performance. UHCR 6.0 bridges this gap by compiling Python functions and tensor operations into native machine code tailored to the host CPU or GPU, while enforcing strict memory and arithmetic safety guarantees before any native instruction executes.

### Core Pillars

1. **Native Safety Guarantees ([Safety Overview](safety/overview.md))**
   - Enforces **W^X (`RW → RX`)** executable memory transitions — allocated pages are never simultaneously writable and executable.
   - Ships with the **ABI v6** native C++ safety library (`libuhcr_safety.so`) for checked integer arithmetic (overflow, underflow, division-by-zero) and bounds-checked memory access.
   - Runs **static IR validation** (control-flow graph terminators, branch targets, division-by-zero hazards, and unconditional infinite loop detection) prior to code generation.

2. **Hardware-Aware JIT ([JIT Compilation](user-guide/jit-compilation.md))**
   - Automatically probes CPUID / ISA features (`AVX-512`, `AVX2`, `NEON`, `RVV`) and `CUDA` devices at runtime.
   - Lowers Python kernels into a target-independent Intermediate Representation (IR), optimizes for the selected backend, and reports **exact telemetry** (`cache_hits`, `cache_misses`, `last_backend`, `_uhcr_backend`).

3. **AI-Native Documentation & Code Generation ([AI Agent Integration](mcp-integration/ai-agent-integration.md))**
   - Every deploy of this site automatically publishes **`llms.txt`**, **`llms-full.txt`**, and **`mcp-index.json`** on GitHub Pages so any AI coding assistant can discover UHCR APIs and generate verified UHCR 6.0 code without guessing.

4. **Sandboxed Plugin System ([Plugin Development](plugin-development/overview.md))**
   - Extend UHCR with custom backends, kernels, and optimization passes governed by `PluginPermissionPolicy` trust boundaries (`allow_untrusted=False` by default).

---

## Quick Example

```python
import uhcr

# Compile with hardware-aware JIT
@uhcr.jit(eager=True)
def weighted_sum(a, b):
    return (a + b) * 2

result = weighted_sum(10, 20)
print(result)  # 60

# Inspect actual compilation telemetry (NEW in 6.0)
rt = uhcr.get_runtime()
telemetry = rt.get_telemetry()
print(f"Backend: {weighted_sum._uhcr_backend}")
print(f"Cache hits: {telemetry['cache_hits']}, misses: {telemetry['cache_misses']}")
```

---

## How AI Agents Use This Website to Generate UHCR Code

Because this documentation is hosted on GitHub Pages, AI agents (Claude, ChatGPT, Cursor, Copilot, Windsurf, or custom agents) can read the entire UHCR 6.0 specification directly over HTTPS without needing a separate local server:

1. **Discover the docs map:** Fetch `https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt` to get the structured table of contents and canonical URLs for all 49 pages.
2. **Load full context or structured JSON:**
   - Fetch `https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt` for the complete single-file Markdown corpus.
   - Fetch `https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json` for a machine-readable JSON index keyed by page path, section, title, URL, and full Markdown content.
3. **Generate verified UHCR 6.0 code:** Using the retrieved `api-reference/`, `user-guide/`, and `safety/` pages, the agent can write accurate `@uhcr.jit` kernels, `UHCRRuntime` telemetry checks, `Tensor` operations, and `PluginPermissionPolicy`-compliant plugins.

See the [AI Agent Integration Guide](mcp-integration/ai-agent-integration.md) for ready-to-use prompts and agent workflows.

---

## What's New in UHCR 6.0

| Capability | UHCR 5.3 | UHCR 6.0 |
| :--- | :--- | :--- |
| **Executable Memory** | RWX pages | Strict **W^X** (`RW → RX`, never RWX) |
| **Safety Library** | Python fallback allowed silently | **ABI v6** native C++ library (`libuhcr_safety.so`), explicit fallback |
| **IR Validation** | Minimal runtime checks | **Static CFG validator** (terminators, targets, div-by-zero, infinite loops) |
| **Telemetry** | Elapsed-time heuristics | Exact `cache_hits`, `cache_misses`, `last_backend`, `_uhcr_backend` |
| **Plugins** | Unrestricted loading | **`PluginPermissionPolicy`** (`allow_untrusted=False` default) |
| **AI Docs Feeds** | Manual / partial | Auto-generated **`llms.txt`**, **`llms-full.txt`**, **`mcp-index.json`** on GitHub Pages |
| **Browser IDE** | Experimental UHCR-5 IDE | **Deprecated / on hold** for UHCR 6.0 architecture |

---

## Next Steps

- **New to UHCR?** Follow [Installation](getting-started/installation.md), [Quick Start](getting-started/quick-start.md), and [Your First Program](getting-started/first-program.md).
- **Upgrading from 5.3?** Read [Version History](migration/version-history.md), [Migrating from 5.3](migration/from-5.3.md), and [Breaking Changes](migration/breaking-changes.md).
- **Using AI Agents?** Jump to [AI Agent Integration](mcp-integration/ai-agent-integration.md) and [AI Agent Workflows](tutorials/ai-agent-workflows.md).
- **Reviewing Security?** Explore [Safety Overview](safety/overview.md) and [Known Limitations](safety/limitations.md).
