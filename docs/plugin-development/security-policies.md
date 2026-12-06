# Plugin security and trust

A plugin is an extension mechanism, not a security boundary. UHCR's standard plugin loader imports Python modules and invokes their code inside the current Python process. Treat plugins as trusted programs.

## Standard PluginManager

The manager in uhcr/plugins/base.py:

1. Searches configured directories for child folders containing plugin.toml.
2. Parses the plugin manifest.
3. Imports the declared entry_point module.
4. Finds a concrete Plugin subclass or a create_plugin() factory.
5. Instantiates the plugin and calls initialize(runtime) when a runtime was supplied.
6. Calls shutdown() when the plugin is unloaded through the manager.

The current PluginManager constructor accepts runtime. It does not accept policy=, and the inspected source does not implement a general PluginPermissionPolicy. Manifest permission values are not enforced by this manager.

## MCP load_plugin is a separate path

The MCP load_plugin tool is disabled unless this opt-in is set:

~~~bash
export UHCR_ALLOW_MCP_PLUGINS=1
~~~

When enabled, the tool requires a Python file and checks whether its resolved path is inside an approved directory. The default approved directory is the repository's plugins folder. UHCR_PLUGIN_ALLOWLIST_DIRS can provide additional allowed roots using the platform path separator.

This is a path allowlist, not a sandbox. The imported module and plugin initialization still execute with the permissions of the UHCR process. Do not enable this tool for arbitrary users or untrusted paths.

## Safer operating practices

- Review plugin source and its imported dependencies before loading it.
- Pin plugin versions and source hashes for repeatable deployments.
- Test plugins in disposable virtual environments or isolated containers.
- Run UHCR with a least-privilege operating-system account.
- Keep plugin directories writable only by trusted maintainers.
- Do not expose MCP plugin loading to untrusted clients.
- Treat initialize() as arbitrary code execution in the host process.

## About previously documented policy APIs

Earlier documentation described PluginPermissionPolicy, allowed_permissions, trusted_dirs, allow_untrusted, and a default-deny plugin manager. Those APIs are not implemented by the PluginManager in the inspected 6.0.0 source. Do not copy examples that instantiate those names or rely on them for access control.

The MCP-specific environment guard and path allowlist are distinct, narrower checks; they do not create process isolation.

## Where it lives and version context

- Standard manifest parsing, Plugin base class, and PluginManager: uhcr/plugins/base.py.
- MCP-specific opt-in and path allowlist: uhcr/mcp/tools.py.
- Current source version: **6.0.0**.

The safest policy is to load only reviewed code. A future permission model should be documented only after it exists in the implementation and has dedicated security tests.
