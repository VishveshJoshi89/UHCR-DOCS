# Hardware Detection

UHCR automatically probes CPU instruction set extensions, cache topology, and GPU accelerators so compilation targets the best available hardware.

## Using `uhcr.detect()`

```python
import uhcr

hw = uhcr.detect()
print(f"Architecture:   {hw.arch}")
print(f"CPU features:   {hw.cpu_features}")
print(f"CUDA available: {hw.cuda_available}")
print(f"Core count:     {hw.cores}")
```

`uhcr.detect()` caches the `HardwareProfile` after the first call so subsequent calls incur zero probing overhead.

## CLI Hardware Inspection

Use `uhcr hw` to inspect the detected hardware profile from the terminal:

=== "Human-Readable"

    ```bash
    uhcr hw
    ```

=== "JSON Output"

    ```bash
    uhcr hw --json
    ```

=== "Hardware Fingerprint"

    ```bash
    uhcr hw --fingerprint
    ```

## `HardwareProfile` Fields

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `arch` | `str` | Target architecture (`"x86_64"`, `"aarch64"`, `"riscv64"`). |
| `cpu_features` | `list[str]` | Detected ISA extensions (e.g., `["avx2", "fma", "sse4_2", "popcnt"]`). |
| `cuda_available` | `bool` | Whether a usable NVIDIA CUDA device was detected. |
| `cores` | `int` | Logical CPU core count. |

## Portable Distribution Builds (UHCR 6.0)

In UHCR 6.0, native libraries are compiled with portable baseline flags (`-O3 -fPIC -fstack-protector-strong`) rather than `-march=native`. ISA-specific dispatch happens at runtime based on `uhcr.detect()` rather than assuming build-machine instructions exist on every target host.

## Related Documentation

- [Backend Selection](backend-selection.md)
- [CLI Reference](../api-reference/cli-commands.md)
- [Backends Architecture](../architecture/backends.md)
