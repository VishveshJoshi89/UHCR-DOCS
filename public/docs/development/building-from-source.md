# Building from Source

UHCR 6.0 builds its native C++ safety library (`libuhcr_safety.so`) with portable hardened compiler flags rather than `-march=native`.

## Prerequisites

- CMake 3.16+
- C++17 compiler (GCC 9+ or Clang 11+)
- Python 3.10+

## Building `libuhcr_safety.so`

```bash
cmake -S uhcr/native -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
```

The CMake build uses portable baseline flags:

```text
-O3 -fPIC -fstack-protector-strong
```

## Verifying the Built Library

```bash
python3 -c "
from uhcr.security.runtime_safety import SafetyChecker
sc = SafetyChecker(strict_mode=True, allow_python_fallback=False)
print(f'ABI: {sc.abi_version}, Version: {sc.native_version}, Mode: {sc.backend_mode}')
"
```

Expected output:

```text
ABI: 6, Version: 6.0.0, Mode: native
```
