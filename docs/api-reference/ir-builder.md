# IRBuilder API reference

`IRBuilder` constructs UHCR's typed intermediate representation (IR). Use it when you need to create a function explicitly rather than relying on the JIT frontend to trace a Python function.

## Import

~~~python
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder
~~~

## Construction flow

1. Create an `IRBuilder`.
2. Initialize a module.
3. Declare a function with argument and return types.
4. Create a basic block on the function and set it as the active block.
5. Emit instructions.
6. End the block with a terminator such as `ret()`.
7. Call the standalone validator explicitly when you need structural diagnostics.

## Build and compile an addition function

~~~python
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder
from uhcr.compiler.validator import validate_ir
from uhcr.runtime.runtime import UHCRRuntime

builder = IRBuilder()
module = builder.new_module()
function = builder.new_function("add_i64", [Type.I64, Type.I64], Type.I64)

entry = function.create_block("entry")
builder.set_block(entry)

left, right = function.arguments
result = builder.add(left, right)
builder.ret(result)

report = validate_ir(function)
if not report.valid:
    raise ValueError(report.to_dict())

compiled_add = UHCRRuntime().compile(function)
print(compiled_add(20, 22))
~~~

This example demonstrates the builder API. The actual compilation outcome depends on the selected backend and supported IR instructions on the host. Compare results with a known-correct implementation.

## Common builder operations

| Method | Purpose |
| :--- | :--- |
| `new_module()` | Create a new IR module |
| `new_function(name, arg_types, return_type)` | Declare a function |
| `set_block(block)` | Set the active basic block |
| `add(a, b)`, `sub(a, b)`, `mul(a, b)`, `div(a, b)` | Emit arithmetic instructions |
| `cmp(condition, a, b)` | Emit a comparison |
| `br(condition, true_block, false_block)` | Emit conditional branch |
| `jmp(block)` | Emit an unconditional jump |
| `ret(value=None)` | Emit a return |
| `load(ptr, offset, type_)`, `store(value, ptr, offset)` | Emit memory-access instructions |
| `vload(...)`, `vstore(...)`, `vadd(...)`, `vsub(...)`, `vmul(...)`, `vdiv(...)` | Emit vector operations |
| `loop(start, stop, step=1)` | Use the loop-building helper |
| `phi(values, blocks, result_type)` | Emit a phi node |

The builder also defines helpers for some matrix, ReLU, string, and list operations. A builder method only means the IR instruction can be constructed; it does not guarantee every backend can compile that opcode.

## Type and control-flow model

Types, values, functions, blocks, and instructions are defined in `uhcr/compiler/ir.py`. Branch destinations are block objects. A valid function needs properly formed blocks and terminators.

Do not assume that builder methods enforce every semantic property. For generated or externally supplied IR, call `validate_ir(function)` and inspect its result.

## Validation is explicit

The validator in `uhcr/compiler/validator.py` is a standalone API. The current `UHCRRuntime.compile()` implementation does not invoke it automatically. See [IR validation](../safety/ir-validation.md).

## Source and version

Implementation: `uhcr/compiler/ir_builder.py`. This page documents the builder present in the source labelled **6.0.0**; it does not claim every method or opcode is supported by every backend.
