# IR Compiler

UHCR lowers Python functions and `IRBuilder` graphs into a target-independent SSA-style Intermediate Representation before generating native machine code.

## Compilation Pipeline

1. **Lowering**: Python AST or `IRBuilder` calls construct an `IRModule` containing functions and basic blocks.
2. **Static Validation**: `validate_ir()` checks terminators, branch targets, return arity, constant division by zero, unreachable blocks, and unconditional infinite loops.
3. **Optimization Passes**: Built-in and plugin passes perform constant folding, dead-code elimination, and strength reduction.
4. **Target Codegen**: The selected backend lowers IR opcodes (`ADD`, `SUB`, `MUL`, `DIV`, `CMP`, `BR`, `LOOP`, `RET`) into machine bytes.
5. **W^X Materialization**: `ExecutableMemory.write()` writes bytes to `RW` memory and transitions the page to `RX` before returning a callable function pointer.

## x86-64 `CMP + LOOP` Fix (UHCR 6.0)

In UHCR 6.0, `uhcr/compiler/x86_64/codegen.py` materializes `Opcode.CMP` as `0` or `1` in a scalar slot via `setcc` (avoiding `EFLAGS` clobbering across fused `BR` instructions) and emits proper conditional branches for `Opcode.LOOP`. This enables native loop execution such as `sum_to_n(100) == 5050` without falling back to Python.

## Related Documentation

- [Static IR Validation](../safety/ir-validation.md)
- [IR Builder API](../api-reference/ir-builder.md)
