# Testing

UHCR 6.0 includes an automated verification suite (`uhcr.tests.test_uhcr6`) covering native safety, W^X memory, IR validation, native x86-64 loop execution, plugin policies, and the canonical MCP server.

## Running the Test Suite

```bash
python3 -m unittest uhcr.tests.test_uhcr6 -v
```

## Test Coverage Breakdown

| Test Class | Tests Covered |
| :--- | :--- |
| `TestNativeSafety` | `test_native_library_loads_without_fallback`, `test_missing_native_forbids_silent_fallback`, `test_integer_overflow_and_bounds` |
| `TestWXExecutableMemory` | `test_wx_transition_and_execution` (x86-64 `RW → RX`) |
| `TestIRValidationAndNativeExecution` | `test_invalid_ir_rejected`, `test_infinite_loop_detected`, `test_native_loop_and_telemetry` |
| `TestPluginPolicy` | `test_untrusted_plugin_blocked_by_default`, `test_disallowed_permission_blocked` |
| `TestMCPCanonicalServer` | `test_mcp_lifecycle_and_tools` |

## Testing Documentation Locally

```bash
pip install -r requirements-docs.txt
mkdocs build --strict
mkdocs serve
```
