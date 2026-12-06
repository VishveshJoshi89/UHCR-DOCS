# Breaking changes and compatibility

This page is a practical compatibility checklist for moving to the source labelled **UHCR 6.0.0**.

The available repository evidence is not sufficient to certify complete backward compatibility with every 5.3 API, nor to enumerate every historical breaking change. Treat the guidance below as a source-based audit of the current API—not as a claim that there are no breaking changes.

## Verify your current installation

Record the installed version and package path:

~~~bash
python -c "import uhcr; print(uhcr.__version__); print(uhcr.__file__)"
~~~

For repeatable deployments, pin the package version or exact source commit.

## Current public API details to check

| Area | Current 6.0 source behavior | Migration advice |
| :--- | :--- | :--- |
| JIT decorator | `uhcr.jit` accepts `func`, `eager`, and `verbose` | Do not pass `backend=` or `validate=` to the decorator; they are not accepted by the inspected implementation |
| JIT compilation | Lazy threshold is three calls; eager mode attempts compilation on the first call | Confirm the function is actually compiled; fallback can return correct Python results |
| Runtime compile | `UHCRRuntime.compile()` accepts an IR `Function` | Use `@uhcr.jit` for supported Python functions; do not pass an arbitrary Python callable to runtime.compile |
| IR validation | `validate_ir()` is a standalone validator | Call it explicitly before compiling hand-built IR; runtime.compile does not invoke it automatically |
| Plugin manager | Uses a `PluginManager(runtime=...)` lifecycle and manifest-based loading | Do not use `PluginPermissionPolicy`, `trusted_dirs`, or policy-based constructor examples from older docs |
| Safety checker | `SafetyChecker(strict_mode=True)`; native library can be unavailable and Python fallback is used | Do not depend on `allow_python_fallback` or `UHCR_REQUIRE_NATIVE` |
| MCP server | Supports stdio and HTTP in the server implementation | Use `POST /mcp` for HTTP JSON-RPC; the CLI's `sse` choice is not implemented by the server |
| MCP authentication | No built-in HTTP bearer-token check | Keep HTTP on loopback or provide a secured external gateway |
| Runtime telemetry | No public `get_telemetry()` method was found | Remove calls to telemetry APIs copied from older docs |

## Upgrade smoke test

Run a small set of checks in a clean virtual environment:

~~~bash
python -c "import uhcr; print(uhcr.__version__)"
uhcr --help
uhcr hw
~~~

Then run application-specific tests that cover:

- Every JIT-decorated function and the signatures used in production.
- Tensor shapes, dtypes, matrix multiplication, and addition operations you rely on.
- Any custom IR built directly through IRBuilder.
- Native safety library loading, if your deployment requires it.
- Plugins and their dependencies.
- MCP tool calls and the exact transport used by your integration.

For manually built IR, run `validate_ir(function)` explicitly and check its result before compiling.

## Compatibility policy for future releases

A version should be marked fully backward compatible only after comparing the public APIs and tests against the previous released tag. Publish a migration entry for each removed/renamed method, changed default, modified backend support rule, and changed plugin or transport behavior.

## Related pages

- [Version history](version-history.md)
- [Migrating from 5.3](from-5.3.md)
- [JIT API](../api-reference/jit-decorator.md)
- [Runtime API](../api-reference/runtime-api.md)
- [Plugin security](../plugin-development/security-policies.md)
