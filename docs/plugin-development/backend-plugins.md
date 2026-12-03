# Backend Plugins

Backend plugins allow you to register custom hardware targets or specialized code generators with `UHCRRuntime`.

## Manifest (`plugin.toml`)

```toml
[plugin]
name = "custom_riscv_backend"
version = "1.0.0"
entrypoint = "custom_riscv_backend:RiscvBackendPlugin"
permissions = ["backend"]
```

## Implementing a Backend Plugin

```python
from uhcr.plugins.base import UHCRPlugin

class RiscvBackendPlugin(UHCRPlugin):
    name = "custom_riscv_backend"
    version = "1.0.0"

    def register(self, runtime):
        runtime.register_backend("custom_riscv", self.compile_module)

    def compile_module(self, ir_module):
        # Lower IR module to target executable
        ...
```

## Using the Registered Backend

Once loaded under an approved `PluginPermissionPolicy`, select the backend by name:

```python
import uhcr

@uhcr.jit(backend="custom_riscv")
def kernel(a, b):
    return a + b
```

Check `kernel._uhcr_backend` or `uhcr.get_runtime().get_telemetry()["last_backend"]` to verify dispatch.

## Related Documentation

- [Backend Selection](../user-guide/backend-selection.md)
- [Security Policies](security-policies.md)
