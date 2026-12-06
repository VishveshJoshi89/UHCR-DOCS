# Plugin development

UHCR's plugin system provides extension points for custom backends, named kernels, and registered optimization-pass functions. Plugins are Python modules described by a TOML manifest and loaded by the plugin manager.

A plugin is ordinary Python code running inside the UHCR process. Treat it as trusted code, not as an isolated or sandboxed extension.

## Why plugins?

Use a plugin when an extension must participate in the runtime:

- **Backend:** add a compilation or execution implementation.
- **Kernel:** register a named callable for reuse by an integration.
- **Pass:** register an IR transformation function.

## Package layout

~~~text
plugins/
└── example_plugin/
    ├── plugin.toml
    └── example_plugin/
        └── plugin.py
~~~

~~~toml
[plugin]
name = "example_plugin"
version = "0.1.0"
author = "Example Author"
description = "A small UHCR extension"
entry_point = "example_plugin.plugin"
min_uhcr_version = "6.0.0"
~~~

The entry point is imported as a Python module. The manifest parser reads identity, description, dependencies, entry point, and minimum-version fields.

## Lifecycle

The base class is `Plugin` in `uhcr/plugins/base.py`. It requires `name` and `version` properties and provides `initialize(runtime)`, `shutdown()`, `register_backend()`, `register_kernel()`, and `register_pass()`.

~~~python
from pathlib import Path
from uhcr import get_runtime
from uhcr.plugins.base import PluginManager

manager = PluginManager(runtime=get_runtime())
plugin = manager.load_single(Path("./plugins/example_plugin"))
if plugin is not None:
    print(plugin.name, plugin.version)

manager.shutdown_all()
~~~

The path passed to `load_single` is a plugin directory containing `plugin.toml`.

## Extension points

| Extension | Registration helper | Purpose |
| :--- | :--- | :--- |
| Backend | `register_backend(backend)` | Add an implementation of the backend interface |
| Kernel | `register_kernel(name, callable)` | Add a named operation implementation |
| Pass | `register_pass(name, callable)` | Register an IR transform function |

Registering a pass does not automatically add it to the default optimization pipeline. Your integration must explicitly invoke it.

## Trust boundary

The standard `PluginManager` dynamically imports modules and calls initialization code in-process. The inspected 6.0 source does not include a general `PluginPermissionPolicy` or process sandbox. Only load code you trust and review.

MCP's `load_plugin` tool has a separate opt-in and file-path allowlist. This limits which file may be selected; it does not sandbox imported code. See [security and trust](security-policies.md).

## Where it lives and version

- `uhcr/plugins/base.py`: manifest, plugin base, lifecycle, discovery and manager.
- `uhcr/backends/backend_base.py`: backend abstraction and registry.
- Plugin registries: `get_registered_kernels()` and `get_registered_passes()`.

These interfaces are present in source version **6.0.0**. This does not establish that every extension mechanism first appeared in 6.0.

## Next steps

- [Create a plugin](creating-plugins.md)
- [Backend plugins](backend-plugins.md)
- [Kernel plugins](kernel-plugins.md)
- [Security and trust](security-policies.md)
