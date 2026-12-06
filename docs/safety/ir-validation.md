# Static intermediate-representation validation

UHCR includes a standalone validator for an IR `Function`. It analyzes the structure of basic blocks and selected control-flow properties, then returns structured diagnostics. It is useful when you build or inspect IR directly.

**Important:** In the current 6.0.0 source, `UHCRRuntime.compile()` does not call this validator automatically. Treat it as an explicit validation tool, not as a gate that every JIT function passes before native compilation.

## What it checks

Call `validate_ir(function, strict=False)` from `uhcr.compiler.validator`.

The validator currently checks:

- Empty functions and empty basic blocks.
- Duplicate block labels.
- A terminator appearing before the final instruction in a block.
- A missing terminator at the end of a block.
- Missing branch/loop target labels and incorrect terminator argument counts.
- Return-value presence for void and non-void functions.
- Constant division by zero for the `DIV` opcode.
- Unreachable blocks (warning by default; error when `strict=True`).
- Obvious reachable control-flow cycles with no path to a return block.

The checks are structural and limited. They do not prove that arbitrary loops terminate, that pointer arithmetic is safe, that all types are sound, or that the generated native machine code is correct.

## Basic API

~~~python
from uhcr.compiler.validator import validate_ir
from uhcr.compiler.ir_builder import IRBuilder
from uhcr.compiler.ir import Type

builder = IRBuilder()
builder.new_module()
function = builder.new_function("add", [Type.I64, Type.I64], Type.I64)
entry = function.create_block("entry")
builder.set_block(entry)

result = builder.add(function.arguments[0], function.arguments[1])
builder.ret(result)

report = validate_ir(function)
print("Valid:", report.valid)
print(report.to_dict())
~~~

When `strict=True`, unreachable-block diagnostics are promoted from warnings to errors:

~~~python
report = validate_ir(function, strict=True)
if not report.valid:
    for diagnostic in report.errors:
        print(diagnostic)
~~~

For an API that raises an exception on invalid IR, inspect `IRValidationError` and `report.errors` and raise it explicitly in your own validation boundary.

## Diagnostic structure

Each `IRDiagnostic` contains a level, diagnostic code, message, and optional block label/instruction index. `IRValidationResult` includes:

- `valid`
- `errors` and `warnings`
- A control-flow graph map
- Unreachable block labels
- Loop-header labels

The `to_dict()` method returns a serializable summary of the result.

## Where it lives

The implementation is in `uhcr/compiler/validator.py`; IR types and blocks are defined in `uhcr/compiler/ir.py`; direct IR construction is supported by `uhcr/compiler/ir_builder.py`.

## Version context

The validator is present in source version **6.0.0**. Its existence is confirmed, but automatic integration into the runtime compile path is not. Do not copy examples from older docs that set `rt.validate_before_compile` or pass `validate=True` to the JIT decorator; those APIs are not present in the inspected v6 implementation.

## Further reading

- [IR builder API](../api-reference/ir-builder.md)
- [Compiler architecture](../architecture/ir-compiler.md)
- [Known limitations](limitations.md)
