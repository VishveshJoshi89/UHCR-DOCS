# Creating Custom Plugins

A UHCR plugin consists of a `plugin.toml` manifest and a Python module exporting a `Plugin` subclass.

## 1. Create the Manifest (`plugin.toml`)

```toml
[plugin]
name = "my_custom_pass"
version = "1.0.0"
description = "Custom IR optimization pass"
entrypoint = "my_custom_pass:MyCustomPlugin"
permissions = ["pass"]
```

## 2. Implement the Plugin (`__init__.py`)

```python
from uhcr.plugins.base import UHCRPlugin

class MyCustomPlugin(UHCRPlugin):
    name = "my_custom_pass"
    version = "1.0.0"

    def register(self, runtime):
        runtime.register_pass(self.optimize_ir)

    def optimize_ir(self, ir_module):
        # Inspect or transform ir_module
        return ir_module
```

## 3. Load with `PluginManager`

Because UHCR 6.0 blocks untrusted plugins by default, place the plugin in a `trusted_dirs` path or explicitly allow it in `PluginPermissionPolicy`:

```python
from pathlib import Path
from uhcr.plugins.base import PluginManager, PluginPermissionPolicy

policy = PluginPermissionPolicy(
    allow_untrusted=False,
    allowed_plugins={"my_custom_pass"},
    allowed_permissions={"backend", "kernel", "pass"},
    trusted_dirs=[Path("./plugins")],
)

mgr = PluginManager(policy=policy)
mgr.load_single(Path("./plugins/my_custom_pass"))
```

## Related Documentation

- [Security Policies](security-policies.md)
- [Backend Plugins](backend-plugins.md)
- [Kernel Plugins](kernel-plugins.md)
