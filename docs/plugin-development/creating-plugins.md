# Create a plugin

This guide creates a minimal plugin using the manifest and base class implemented in UHCR 6.0 source.

## 1. Create the package

~~~text
plugins/
└── example_plugin/
    ├── plugin.toml
    └── example_plugin/
        ├── __init__.py
        └── plugin.py
~~~

The example uses an importable module entry point. Ensure the module can be resolved from the plugin directory's parent when PluginManager loads it.

## 2. Create plugin.toml

~~~toml
[plugin]
name = "example_plugin"
version = "0.1.0"
author = "Your Name"
description = "A minimal UHCR extension"
entry_point = "example_plugin.plugin"
min_uhcr_version = "6.0.0"
dependencies = []
~~~

The parser reads manifest identity, description, entry point, dependency, and minimum-version fields. It does not enforce a permissions policy.

## 3. Implement the plugin

~~~python
from uhcr.plugins.base import Plugin

class ExamplePlugin(Plugin):
    @property
    def name(self) -> str:
        return "example_plugin"

    @property
    def version(self) -> str:
        return "0.1.0"

    def initialize(self, runtime) -> None:
        self.register_kernel("example_identity", self.identity)

    @staticmethod
    def identity(value):
        return value

    def shutdown(self) -> None:
        # Release resources opened by this plugin.
        pass
~~~

The Plugin base class requires name and version properties. initialize(runtime) is called when the manager loads the plugin with a runtime. Helper methods register backends, named kernels, and pass functions.

## 4. Load it

~~~python
from pathlib import Path
from uhcr import get_runtime
from uhcr.plugins.base import PluginManager, get_registered_kernels

manager = PluginManager(runtime=get_runtime())
plugin = manager.load_single(Path("./plugins/example_plugin"))

if plugin is None:
    raise RuntimeError("Plugin failed to load")

print(plugin.name, plugin.version)
print(sorted(get_registered_kernels()))
manager.unload("example_plugin")
~~~

The directory passed to load_single must contain plugin.toml. The manager imports the entry_point module, finds a concrete Plugin subclass (or a create_plugin() factory), initializes it, and stores it for later shutdown.

## 5. Verify and distribute responsibly

- Test loading and unloading in a clean virtual environment.
- Test the plugin with each runtime version it claims to support.
- Validate all input types and unsupported cases.
- Keep dependencies explicit and pinned for reproducible deployments.
- Review the source before loading it: plugin code executes in the current Python process.

## API and trust limitations

The current PluginManager constructor accepts runtime; it does not accept policy=. The v6 source does not implement PluginPermissionPolicy, trusted_dirs, or a general sandbox. A TOML permissions value does not create an enforced access-control boundary.

The separate MCP load_plugin tool is disabled unless UHCR_ALLOW_MCP_PLUGINS=1 and uses a path allowlist. That remains an in-process import, not a sandbox. Read [plugin security](security-policies.md) before enabling plugin loading from an agent.

## Where it lives and version context

The manifest parser, Plugin base class, and PluginManager are in uhcr/plugins/base.py. These APIs are present in the source labelled **6.0.0**. This guide documents the current shape; it does not claim the plugin system first appeared in 6.0.0.
