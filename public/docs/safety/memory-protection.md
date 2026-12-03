# W^X Executable Memory Protection

UHCR 6.0 enforces **Write XOR Execute (W^X)** memory protection for all compiled native code. Memory pages are never simultaneously writable and executable.

## What is W^X?

Traditional JIT compilers often allocate `RWX` (Read-Write-Execute) pages for convenience, which exposes processes to:

- **Self-modifying code exploits**
- **Return-oriented programming (ROP)** gadget injection
- **JIT spraying** attacks

UHCR 6.0 eliminates `RWX` allocations completely by enforcing a one-way `RW → RX` lifecycle.

```mermaid
stateDiagram-v2
    [*] --> RW: "ExecutableMemory(size) — mmap(PROT_READ|PROT_WRITE)"
    RW --> RX: "write(code) — mprotect(PROT_READ|PROT_EXEC)"
    RX --> RX: "get_function() — safe execution"
    RX --> Error: "write() — RuntimeError (W^X enforced)"
```

## How UHCR 6.0 Implements W^X

```python
import ctypes
from uhcr.compiler.x86_64.executable_memory import ExecutableMemory

with ExecutableMemory(1024) as mem:
    # 1. Allocated as Read-Write (never executable)
    assert mem.is_writable is True
    assert mem.is_executable is False

    # 2. Write machine code; write() transitions memory to Read-Execute
    mem.write(b"\xb8\x2a\x00\x00\x00\xc3")  # mov eax, 42; ret

    assert mem.is_writable is False
    assert mem.is_executable is True

    # 3. Attempting to write after RX transition raises RuntimeError
    try:
        mem.write(b"\xc3")
    except RuntimeError as e:
        print(f"W^X violation prevented: {e}")

    # 4. Safe to execute
    fn = mem.get_function(ctypes.CFUNCTYPE(ctypes.c_int32))
    print(fn())  # 42
```

## Platform Implementation

| Platform | Allocation (`RW`) | Transition (`RX`) |
| :--- | :--- | :--- |
| **Linux** | `mmap(PROT_READ \| PROT_WRITE)` | `mprotect(PROT_READ \| PROT_EXEC)` |
| **macOS** | `mmap(PROT_READ \| PROT_WRITE)` | `mprotect(PROT_READ \| PROT_EXEC)` |
| **Windows** | `VirtualAlloc(PAGE_READWRITE)` | `VirtualProtect(PAGE_EXECUTE_READ)` |

## Security Guarantees & Performance

- **Never RWX**: `PROT_READ | PROT_WRITE | PROT_EXEC` is never requested.
- **One-way transition**: `RW → RX` cannot transition back to writable.
- **Negligible overhead**: The `mprotect` / `VirtualProtect` transition is a one-time `<1 µs` cost at compile time with zero runtime overhead.

## Comparison with UHCR 5.3

| Version | Memory Model | Security Risk |
| :--- | :--- | :--- |
| 5.3 | `RWX` | High (writable + executable pages) |
| 6.0 | `W^X` (`RW → RX`) | Low (enforced OS page protection) |

## Related Documentation

- [Safety Overview](overview.md)
- [Integer Checks](integer-checks.md)
- [Safety Checkers Architecture](../architecture/safety-checkers.md)
