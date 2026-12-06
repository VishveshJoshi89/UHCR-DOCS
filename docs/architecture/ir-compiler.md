# Intermediate representation compiler

UHCR's compiler has two entry routes: the JIT frontend can trace supported Python functions into IR, and advanced users can construct IR directly with `IRBuilder`. The runtime then applies its configured optimization passes, selects a registered backend, and asks that backend to produce a callable.

## Compilation path

~~~text
Python JIT frontend or explicit IRBuilder
                |
                v
       Typed IR Function
                |
                v
       Optimization pipeline
                |
                v
       Backend selection
                |
                v
       Backend compile(function)
                |
                v
       Callable execution
~~~

**IR validation is separate.** The `validate_ir()` utility is implemented in `uhcr/compiler/validator.py`, but the current `UHCRRuntime.compile()` method does not call it automatically. Call it explicitly when you need validator diagnostics.

## IR structure

The IR model in `uhcr/compiler/ir.py` represents functions, typed values, instructions, and basic blocks. Control-flow instructions refer to blocks and allow the compiler to represent branches and loops. The builder in `uhcr/compiler/ir_builder.py` emits operations such as arithmetic, comparison, loads/stores, vector operations, branches, jumps, loops and returns.

The set of opcodes that can be represented is not necessarily identical to the set supported by each backend.

## Optimization passes

The default runtime pipeline includes these categories:

- **Constant folding:** evaluate operations whose operands are compile-time constants.
- **Dead-code elimination:** remove instructions whose results are not used and whose removal is safe.
- **Strength reduction:** replace selected expensive operations with simpler equivalents.
- **Common-subexpression elimination:** reuse results of equivalent expressions where the pass can prove they are equivalent.

Passes run when runtime optimization is enabled. Plugin pass registration creates an extension registry; it does not automatically append custom passes to the default pipeline.

## Backend compilation

The runtime selects a backend from the registry based on the hardware profile and function. The generic CPU, AVX2, AVX-512-labelled and CUDA implementations have different coverage. See [backend architecture](backends.md) for the specific caveats.

## Native executable memory

The x86-64 code-generation path uses an executable-memory helper that writes code into writable memory and changes its protection to read/execute. The helper is described in [memory protection](../safety/memory-protection.md). This is not a guarantee that every native allocation elsewhere in the repository follows the same policy.

## Source map

| Component | Source file |
| :--- | :--- |
| IR types, values, opcodes and blocks | `uhcr/compiler/ir.py` |
| IR construction | `uhcr/compiler/ir_builder.py` |
| Static validation | `uhcr/compiler/validator.py` |
| Default optimization pipeline | `uhcr/compiler/passes/` |
| Runtime compilation and cache | `uhcr/runtime/runtime.py` |
| Backend interfaces and implementations | `uhcr/backends/` |
| x86-64 codegen and executable memory | `uhcr/compiler/x86_64/` |

## Version context

These components are present in source version **6.0.0**. This page describes the current implementation; it does not assign a first-introduction release without a verified tag and source diff.
