# Breaking Changes

**None.** UHCR 6.0 maintains full backward compatibility with UHCR 5.3 public Python APIs (`@uhcr.jit`, `uhcr.tensor`, `uhcr.detect()`, `IRBuilder`).

## Behavioral Tightening to Be Aware Of

While no public API signatures were broken, UHCR 6.0 enforces stricter security defaults:

| Area | 5.3 Behavior | 6.0 Behavior | How to Configure |
| :--- | :--- | :--- | :--- |
| **Untrusted Plugins** | Allowed by default | Blocked (`PluginPolicyError`) | Configure `PluginPermissionPolicy` with `trusted_dirs` / `allowed_plugins` |
| **Invalid / Infinite-Loop IR** | Could reach codegen | Rejected (`IRValidationError`) | Fix IR or set `rt.validate_before_compile = False` |
| **Missing Native Safety Lib** | Silent Python fallback | Explicit `RuntimeWarning` | Set `UHCR_REQUIRE_NATIVE=1` in prod to fail hard |

## Deprecations for 7.0

There are no new API deprecations scheduled for 7.0 in this release.
