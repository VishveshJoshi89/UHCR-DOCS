# Migration Guide: UHCR 5.3 → 6.0

UHCR 6.0 is a **backward-compatible evolution** of UHCR 5.3. Existing `@uhcr.jit`, `uhcr.tensor`, and `uhcr.detect()` code continues to work without modification.

## What Changed in 6.0

1. **Native Safety Library (ABI v6)**: `libuhcr_safety.so` adds `uhcr_check_sub`, UB-free `__builtin_mul_overflow`, `INT64_MIN / -1` guards, and explicit ABI versioning (`uhcr_runtime_abi_version() == 6`).
2. **W^X Executable Memory**: `RWX` pages are replaced by strict `RW → RX` transitions in `ExecutableMemory`.
3. **Static IR Validation**: `UHCRRuntime.compile()` runs `validate_ir()` automatically (`validate_before_compile = True`).
4. **Actual Telemetry**: Elapsed-time cache-hit heuristics and hardcoded backend strings are replaced by `get_telemetry()` and `fn._uhcr_backend`.
5. **Plugin Permission Policies**: Untrusted plugins are blocked by default via `PluginPermissionPolicy(allow_untrusted=False)`.
6. **Canonical MCP Server**: Experimental MCP drafts are replaced by `uhcr.mcp.server.MCPServer` v6.0.0 (`uhcr mcp_start`).

## Code Modernization Examples

### Replacing Timing Heuristics with Actual Telemetry

=== "UHCR 5.3"

    ```python
    # Cache hits were estimated via elapsed time
    compiled = rt.compile(fn)
    # No reliable way to know whether it was a cache hit or which backend ran
    ```

=== "UHCR 6.0"

    ```python
    compiled = rt.compile(fn)
    telemetry = rt.get_telemetry()
    print(f"Cache hit: {telemetry['last_cache_hit']}")
    print(f"Backend:   {compiled._uhcr_backend}")
    ```

### Loading External Plugins

=== "UHCR 5.3"

    ```python
    mgr = PluginManager()
    mgr.load_single(Path("my_plugin"))
    ```

=== "UHCR 6.0"

    ```python
    from pathlib import Path
    from uhcr.plugins.base import PluginManager, PluginPermissionPolicy

    policy = PluginPermissionPolicy(
        allow_untrusted=False,
        allowed_plugins={"my_plugin"},
        trusted_dirs=[Path("./plugins")],
    )
    mgr = PluginManager(policy=policy)
    mgr.load_single(Path("./plugins/my_plugin"))
    ```

## Deprecation Summary

- Duplicate/draft MCP implementations → removed in favor of `uhcr.mcp.server.MCPServer` v6.0.0.
- `-march=native` distribution builds → replaced by portable baseline flags + runtime ISA dispatch.
- Silent native-library fallback → replaced by explicit `RuntimeWarning` / `UHCR_REQUIRE_NATIVE=1`.

## Related Documentation

- [Breaking Changes](breaking-changes.md)
- [Safety Overview](../safety/overview.md)
