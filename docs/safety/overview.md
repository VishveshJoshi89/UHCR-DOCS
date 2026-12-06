# Safety and correctness

UHCR includes several mechanisms intended to make native execution more predictable: an executable-memory helper, optional native arithmetic and index checks, and a static validator for intermediate representation (IR). These mechanisms address different classes of problems. None should be treated as a complete sandbox or a proof that arbitrary Python code is safe.

## What exists in the current source?

| Mechanism | Purpose | Current boundary |
| :--- | :--- | :--- |
| x86-64 executable-memory helper | Allocate writable memory, then transition it to read/execute before calling generated code | Applies to the `ExecutableMemory` helper; do not infer that every native helper in the repository has been audited to the same policy |
| Runtime safety checker | Check array indices and selected integer operations | Uses a native library when it can load it; otherwise Python fallback behavior is used |
| Static IR validator | Report malformed control flow and selected static hazards in an IR function | Standalone API; the current runtime compile path does not automatically call it |
| MCP plugin-loading guard | Require explicit opt-in and an approved path for the MCP `load_plugin` tool | A path guard only; imported Python code runs in-process and is not sandboxed |
| Standard plugin manager | Discover and load plugins from plugin manifests | No general permission policy or process isolation is enforced by this manager |

## Start with the right assumptions

- Treat generated native code and third-party plugins as code executing with the privileges of the current process.
- Keep the MCP HTTP transport bound to loopback unless you have placed it behind an independently secured network boundary.
- Do not expose the current HTTP MCP server directly to the public internet: the inspected server does not implement bearer-token authentication.
- Build and verify the native safety library explicitly when you intend to use it. The Python wrapper falls back when the library cannot be loaded.
- Run `validate_ir()` yourself when constructing or testing IR if static diagnostics are relevant to your workflow.
- Use OS-level process isolation, containers, restricted users, or a dedicated host for untrusted workloads; UHCR plugin loading is not a sandbox.

## Check the current safety wrapper

~~~python
from uhcr.security.runtime_safety import SafetyChecker, SafetyViolation

checker = SafetyChecker(strict_mode=True)

print(checker.get_statistics())
try:
    checker.safe_div(10, 0)
except SafetyViolation as error:
    print("Safety violation:", error)
~~~

The exact native/fallback implementation depends on whether the shared library is present and loadable. The constructor accepts `strict_mode`; it does not accept `allow_python_fallback`. There is no verified `UHCR_REQUIRE_NATIVE` environment control in the inspected v6 source.

## Where safety-related code lives

| Path | Responsibility |
| :--- | :--- |
| `uhcr/compiler/x86_64/executable_memory.py` | RW-to-RX executable memory helper used by x86-64 code-generation paths |
| `uhcr/security/runtime_safety.py` | Python wrapper and fallback for arithmetic/index checks |
| `uhcr/native/` | C++ source and build files for native safety components |
| `uhcr/compiler/validator.py` | Standalone IR validator |
| `uhcr/plugins/base.py` | Plugin manifest, lifecycle, discovery, and loading |
| `uhcr/mcp/tools.py` | Opt-in, allowlisted plugin loading for the MCP tool |

## Version context

These mechanisms are present in the UHCR source labelled **6.0.0**. The current repository does not establish that every mechanism was first introduced in 6.0.0, and some historical documentation overstates their integration. Read each page's implementation boundary before relying on it.

## Further reading

- [Memory protection](memory-protection.md)
- [Integer checks](integer-checks.md)
- [IR validation](ir-validation.md)
- [Known limitations](limitations.md)
- [Plugin security and trust](../plugin-development/security-policies.md)
- [MCP authentication and exposure](../mcp-integration/authentication.md)
