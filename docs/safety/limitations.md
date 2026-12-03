# Known Limitations & Edge Cases

While UHCR 6.0 provides strong memory, arithmetic, and structural IR safety guarantees, it is important to understand what is **and is not** guaranteed.

## What UHCR 6.0 Protects

- **W^X Memory**: Compiled code pages are never simultaneously writable and executable (`RW → RX`).
- **64-bit Signed Integer Arithmetic**: Overflow, underflow, `INT64_MIN / -1`, and division by zero are caught in `libuhcr_safety.so` (ABI v6).
- **Structural IR Soundness**: Missing terminators, dangling branch labels, constant division by zero, and unconditional infinite loops are rejected before codegen.
- **Plugin Isolation Policy**: Untrusted plugins are blocked by default via `PluginPermissionPolicy`.

## What UHCR 6.0 Cannot Guarantee

!!! danger "Safety Limitation"
    Static infinite loop detection cannot solve the **Halting Problem** for arbitrary conditional loops whose termination depends on runtime inputs.

- **Data-Dependent Non-Termination**: A loop such as `while x > 0:` where `x` is incremented or unchanged based on runtime input passes static CFG validation because a path to `RET` exists in the graph.
- **AArch64 / RISC-V W^X & Codegen Parity**: Full `ExecutableMemory` W^X and `CMP + LOOP` native parity is verified on **x86-64** in 6.0; AArch64 (`compiler/aarch64/apple_silicon.py`) and RISC-V parity are scheduled for **UHCR 6.1**.
- **Trusted Plugins with `allow_untrusted=True`**: Enabling `UHCR_MCP_ALLOW_UNTRUSTED_PLUGINS=1` or `allow_untrusted=True` bypasses plugin trust checks and executes third-party Python/native code in-process.
- **Validation Disabled**: Setting `rt.validate_before_compile = False` or `@uhcr.jit(validate=False)` skips static IR checks.

## Related Documentation

- [Safety Overview](overview.md)
- [Plugin Security Policies](../plugin-development/security-policies.md)
