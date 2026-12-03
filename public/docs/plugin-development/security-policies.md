# Plugin Security Policies

UHCR 6.0 enforces explicit trust and permission boundaries around all dynamically loaded plugins via `PluginPermissionPolicy`.

## Default Strict Policy

By default, `PluginPermissionPolicy` denies untrusted plugins (`allow_untrusted=False`) and raises `PluginPolicyError` on any violation:

```python
from pathlib import Path
from uhcr.plugins.base import PluginManager, PluginPermissionPolicy, PluginPolicyError

# Strict policy (default)
policy = PluginPermissionPolicy(
    allow_untrusted=False,
    allowed_permissions={"backend", "kernel", "pass"},
)

mgr = PluginManager(policy=policy)

try:
    mgr.load_single(Path("untrusted_plugin"))
except PluginPolicyError as e:
    print(f"Plugin blocked: {e}")
```

## `PluginPermissionPolicy` Options

| Field | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `allow_untrusted` | `bool` | `False` | Allow plugins outside `trusted_dirs` / `allowed_plugins`. |
| `allowed_plugins` | `set[str]` | `set()` | Explicit whitelist of permitted plugin names. |
| `denied_plugins` | `set[str]` | `set()` | Explicit blacklist (always takes precedence). |
| `allowed_permissions` | `set[str]` | `{"backend", "kernel", "pass"}` | Permitted capability scopes (`backend`, `kernel`, `pass`, `network`). |
| `trusted_dirs` | `list[Path]` | `[]` | Directories whose plugins are considered trusted. |

## Environment Override (Use with Caution)

!!! warning "Security Warning"
    Setting `allow_untrusted=True` or `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS=1` disables plugin trust checks. Only use this in isolated development environments.

```bash
export UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS=1
```

## Related Documentation

- [Safety Overview](../safety/overview.md)
- [Creating Plugins](creating-plugins.md)
