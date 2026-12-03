# Plugin Development Overview

UHCR supports extensible plugins for custom **backends**, **kernels**, and **IR optimization passes** loaded via TOML manifests.

!!! note "UHCR 6.0 Feature"
    UHCR 6.0 introduces `PluginPermissionPolicy` with `allow_untrusted=False` by default, preventing untrusted or over-privileged plugins from loading silently.

## Plugin Architecture

```text
my_plugin/
├── plugin.toml        # Manifest: name, version, entrypoint, permissions
└── __init__.py        # Plugin class implementing register(runtime)
```

Plugins can extend three core extension points:

1. **Backends** (`backend`): Register new hardware execution targets (e.g., custom accelerators or ISA variants).
2. **Kernels** (`kernel`): Register specialized kernels (e.g., fused AVX2 or CUDA operations).
3. **Optimization Passes** (`pass`): Register IR transformation passes that run before lowering.

## Managing Plugins via CLI

```bash
uhcr plugin list
uhcr plugin info avx2_optimizer
uhcr plugin enable avx2_optimizer
uhcr plugin disable avx2_optimizer
```

## Next Steps

- [Creating Plugins](creating-plugins.md)
- [Security Policies](security-policies.md)
- [Backend Plugins](backend-plugins.md)
- [Kernel Plugins](kernel-plugins.md)
