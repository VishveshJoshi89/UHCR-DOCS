# `IRBuilder` API Reference

Programmatic construction of target-independent UHCR Intermediate Representation (IR) modules.

## Import

```python
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder
```

## Core Methods

- **`new_module()`**: Initializes a new IR module.
- **`new_function(name: str, arg_types: list[Type], return_type: Type)`**: Declares an IR function.
- **`create_block(label: str)`** *(on function)*: Creates a basic block.
- **`set_block(block)`**: Sets the active insertion block.
- **`add(a, b)`**, **`sub(a, b)`**, **`mul(a, b)`**, **`div(a, b)`**: Arithmetic IR instructions.
- **`cmp(op, a, b)`**: Comparison instruction (`Opcode.CMP`, materialized via `setcc` on x86-64).
- **`br(cond, true_label, false_label)`**, **`jmp(label)`**, **`ret(val)`**: Control-flow terminators.

## Example

```python
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder
from uhcr.compiler.validator import validate_ir

builder = IRBuilder()
mod = builder.new_module()
fn = builder.new_function("add_i64", [Type.I64, Type.I64], Type.I64)
entry = fn.create_block("entry")
builder.set_block(entry)

a, b = fn.args
res = builder.add(a, b)
builder.ret(res)

validate_ir(mod)
```

## Related Documentation

- [Static IR Validation](../safety/ir-validation.md)
- [IR Compiler Architecture](../architecture/ir-compiler.md)
