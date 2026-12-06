# Quick Start

Get up and running with **UHCR 6.0** in under 5 minutes. This guide walks through JIT compilation, runtime telemetry, hardware-aligned tensors, hardware probing, and AI-agent code generation.

---

## 1. JIT Compile a Function

Decorate any supported arithmetic or loop function with `@uhcr.jit`. On the first call (or immediately when `@uhcr.jit(eager=True)` is used), UHCR lowers the Python AST into its target-independent Intermediate Representation (IR), runs `validate_ir()` to check control flow and integer safety, and emits native machine code inside **W^X-protected (`RW → RX`)** memory.

```python
import uhcr

@uhcr.jit
def sum_to_n(n):
    total = 0
    i = 1
    while i <= n:
        total = total + i
        i = i + 1
    return total

print(sum_to_n(100))  # 5050
```

### Eager vs. Lazy Compilation
- **`@uhcr.jit`** (default): Compiles on the first invocation and caches the native function pointer for subsequent calls.
- **`@uhcr.jit(eager=True)`**: Compiles immediately at decoration time so any IR validation or backend selection happens up front.

---

## 2. Inspect Compilation Telemetry

UHCR 6.0 replaces elapsed-time heuristics with exact runtime telemetry exposed on both the decorated function and `UHCRRuntime`:

```python
import uhcr

@uhcr.jit
def add(a, b):
    return a + b

print(add(10, 20))  # 30 (cache miss -> compiles)
print(add(30, 40))  # 70 (cache hit  -> reuses native code)

rt = uhcr.get_runtime()
telemetry = rt.get_telemetry()
print(f"Backend:      {add._uhcr_backend}")
print(f"Cache hits:   {telemetry['cache_hits']}")
print(f"Cache misses: {telemetry['cache_misses']}")
print(f"Last hit:     {telemetry['last_cache_hit']}")
```

---

## 3. Run Hardware-Aligned Tensor Operations

UHCR provides hardware-aligned `uhcr.tensor` buffers that dispatch to SIMD/vectorized CPU backends (such as `AVX2`, `AVX-512`, `NEON`, or `RVV`) or `CUDA` when available:

```python
import uhcr

a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
b = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]])

c = a.matmul(b)
print(c.to_numpy())
# [[19. 22.]
#  [43. 50.]]
```

---

## 4. Probe Hardware Capabilities

Before tuning kernels or selecting backends, inspect what hardware features UHCR detects on the current host:

### Python
```python
import uhcr

hw = uhcr.detect()
print(f"Architecture: {hw.arch}")
print(f"Features:     {hw.cpu_features}")
print(f"CUDA:         {hw.cuda_available}")
```

### CLI
```bash
uhcr hw --json
```

---

## 5. Use AI Agents with UHCR Docs

Any AI coding assistant can read UHCR 6.0's live documentation feeds on GitHub Pages to generate accurate code:

- **Docs Map:** `https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt`
- **Full Corpus:** `https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt`
- **Structured JSON Index:** `https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json`

If you also run the local UHCR runtime CLI and want an agent to execute hardware probes or compile IR directly on your machine:

```bash
uhcr mcp_start
```

Or over HTTP with bearer token authentication:

```bash
export UHCR_MCP_AUTH_TOKEN=my_secret_token
uhcr mcp_start --transport http --port 3000
```

---

## Next Steps

- [Your First Program](first-program.md)
- [JIT Compilation Guide](../user-guide/jit-compilation.md)
- [Safety Overview](../safety/overview.md)
- [AI Agent Integration](../mcp-integration/ai-agent-integration.md)
