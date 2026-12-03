# Quick Start

Get up and running with UHCR 6.0 in under 5 minutes.

## 1. JIT Compile a Function

Decorate any supported arithmetic or loop function with `@uhcr.jit`:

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

On x86-64 systems, UHCR lowers the loop to native machine instructions inside W^X-protected (`RW → RX`) memory.

## 2. Inspect Compilation Telemetry

UHCR 6.0 replaces elapsed-time heuristics with exact runtime telemetry:

```python
import uhcr

@uhcr.jit
def add(a, b):
    return a + b

print(add(10, 20))  # 30
print(add(30, 40))  # 70

rt = uhcr.get_runtime()
telemetry = rt.get_telemetry()
print(f"Backend:      {add._uhcr_backend}")
print(f"Cache hits:   {telemetry['cache_hits']}")
print(f"Cache misses: {telemetry['cache_misses']}")
print(f"Last hit:     {telemetry['last_cache_hit']}")
```

## 3. Run Hardware-Aligned Tensor Operations

```python
import uhcr

a = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
b = uhcr.tensor([[5.0, 6.0], [7.0, 8.0]])

c = a.matmul(b)
print(c.to_numpy())
# [[19. 22.]
#  [43. 50.]]
```

## 4. Probe Hardware Capabilities

=== "Python"

    ```python
    import uhcr

    hw = uhcr.detect()
    print(f"Architecture: {hw.arch}")
    print(f"Features:     {hw.cpu_features}")
    print(f"CUDA:         {hw.cuda_available}")
    ```

=== "CLI"

    ```bash
    uhcr hw --json
    ```

## 5. Start the MCP Server for AI Agents

Expose UHCR tools to Claude Desktop, Cursor, or any MCP-compatible client:

```bash
uhcr mcp_start
```

Or over HTTP with bearer token authentication:

```bash
export UHCR_MCP_AUTH_TOKEN=my_secret_token
uhcr mcp_start --transport http --port 3000
```

## Next Steps

- [First Program](first-program.md)
- [JIT Compilation Guide](../user-guide/jit-compilation.md)
- [Safety Overview](../safety/overview.md)
