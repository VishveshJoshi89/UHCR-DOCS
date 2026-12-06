# Executable memory and W^X

The x86-64 `ExecutableMemory` helper uses a write-then-execute lifecycle: allocate memory with write permission, copy generated instructions into it, then change the page permissions to read/execute before obtaining a callable function pointer.

This is a useful hardening measure for that code path. It is not evidence that every executable allocation in every UHCR helper has been audited or that native execution is sandboxed.

## What is W^X?

W^X means that a memory page should not be writable and executable at the same time. A JIT compiler needs to write machine instructions and later execute them. The safer sequence is:

~~~text
allocate RW  ->  write machine code  ->  protect RX  ->  execute
~~~

Once the helper has transitioned the allocation to executable mode, its `write()` method rejects further writes.

## How the current helper works

The implementation is in `uhcr/compiler/x86_64/executable_memory.py`.

~~~python
import ctypes
from uhcr.compiler.x86_64.executable_memory import ExecutableMemory

with ExecutableMemory(16) as memory:
    # The helper starts with writable, non-executable memory.
    memory.write(b"\xb8\x2a\x00\x00\x00\xc3")  # x86-64: return 42

    # get_function() seals the memory RW -> RX, then builds a ctypes callable.
    function = memory.get_function(ctypes.CFUNCTYPE(ctypes.c_int32))
    print(function())  # 42
~~~

The example is architecture-specific machine code. Do not run it on a non-x86-64 host.

## Platform mechanism in the helper

| Host family | Initial protection | Transition |
| :--- | :--- | :--- |
| Windows | `VirtualAlloc(..., PAGE_READWRITE)` | `VirtualProtect(..., PAGE_EXECUTE_READ)` |
| POSIX systems supported by this implementation | `mmap(PROT_READ | PROT_WRITE)` | `mprotect(PROT_READ | PROT_EXEC)` |

The helper's `write()` method checks that the allocation is still writable and that the byte sequence fits inside the requested allocation. `get_function()` performs the transition if necessary. The context manager and destructor attempt to free the allocation.

## Important scope limitation

The W^X statement above applies to this `ExecutableMemory` implementation. A separate hardware helper in the repository uses an RWX allocation for its own purpose, so it would be inaccurate to claim that the entire UHCR repository contains no RWX allocation. Review native helpers individually before making a project-wide security claim.

W^X also does not validate the instructions being written, isolate the generated function from the process, enforce a memory-safe calling convention, or protect unrelated native buffers.

## Version context

The RW-to-RX helper is present in the current **6.0.0** source. The available release metadata does not establish the first version in which this helper appeared. The documentation describes the implementation found in the source, not a security certification.

## Related pages

- [Safety overview](overview.md)
- [Memory management architecture](../architecture/memory-management.md)
- [Known limitations](limitations.md)
