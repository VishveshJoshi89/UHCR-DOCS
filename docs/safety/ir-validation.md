# Static IR Validation

UHCR 6.0 validates every Intermediate Representation (IR) function statically **before** native code generation runs.

## Validation Checks Performed

`uhcr.compiler.validator.validate_ir()` enforces the following invariants:

1. **Block Terminators**: Every basic block must end with a valid terminator (`RET`, `JMP`, `BR`, `LOOP`, `BREAK`, `CONTINUE`).
2. **Branch Target Integrity**: All branch and loop target labels must exist in the function's CFG.
3. **Return Arity**: `RET` instructions must match the function's declared return type.
4. **Constant Division by Zero**: Static `DIV` / `MOD` by a constant `0` is rejected before compilation.
5. **Unreachable Block Detection**: Forward CFG traversal flags dead/unreachable basic blocks.
6. **Unconditional Infinite Loop Detection**: Reverse CFG reachability from `RET` blocks rejects functions containing unconditional cycles with no exit path to `RET`.

## Usage & Exception Handling

Validation runs automatically inside `UHCRRuntime.compile()` (`rt.validate_before_compile = True` by default):

```python
from uhcr.compiler.validator import validate_ir, IRValidationError
from uhcr.runtime.runtime import UHCRRuntime

rt = UHCRRuntime()
rt.validate_before_compile = True  # Default in UHCR 6.0

try:
    compiled = rt.compile(invalid_function)
except IRValidationError as e:
    print(f"Validation failed: {e}")
    for diag in e.diagnostics:
        print(f"  {diag}")
```

You can also invoke `validate_ir(ir_module)` directly when building IR manually with `IRBuilder`.

## Related Documentation

- [IR Builder API](../api-reference/ir-builder.md)
- [Known Limitations](limitations.md)
- [IR Compiler Architecture](../architecture/ir-compiler.md)
