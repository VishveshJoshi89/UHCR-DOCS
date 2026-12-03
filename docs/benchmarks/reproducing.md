# Reproducing Benchmarks

Run UHCR's built-in benchmark suite via the CLI or Python.

## Using the CLI

```bash
uhcr benchmarks
```

## Using the MCP `run_benchmark` Tool

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "run_benchmark",
    "arguments": {}
  }
}
```

## Native Loop & Telemetry Verification Script

```bash
python3 -c "
import uhcr
from uhcr.runtime.runtime import UHCRRuntime

@uhcr.jit
def sum_to_n(n):
    total = 0
    i = 1
    while i <= n:
        total = total + i
        i = i + 1
    return total

print('sum_to_n(100):', sum_to_n(100))
print('Telemetry:', uhcr.get_runtime().get_telemetry())
"
```

Expected output includes `sum_to_n(100): 5050` and exact `cache_hits` / `last_backend` values.
