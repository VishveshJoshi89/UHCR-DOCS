# Writing Custom CUDA / AVX2 Kernels

You can extend UHCR with custom hardware-specific kernels using `IRBuilder` or a `kernel` plugin.

## Option 1: Direct IR Construction + Compilation

```python
from uhcr.compiler.ir import Type
from uhcr.compiler.ir_builder import IRBuilder
from uhcr.runtime.runtime import UHCRRuntime

builder = IRBuilder()
mod = builder.new_module()
fn = builder.new_function("affine_i64", [Type.I64, Type.I64, Type.I64], Type.I64)
entry = fn.create_block("entry")
builder.set_block(entry)

x, scale, bias = fn.args
prod = builder.mul(x, scale)
out = builder.add(prod, bias)
builder.ret(out)

rt = UHCRRuntime()
compiled = rt.compile(mod)
print(f"Backend: {compiled._uhcr_backend}")
print(f"Result:  {compiled(6, 7, 10)}")  # 52
```

## Option 2: Packaging as a Kernel Plugin

For reusable AVX2 or CUDA PTX kernels, wrap your implementation in a `UHCRPlugin` with `permissions = ["kernel"]` and load it via a `PluginPermissionPolicy`. See [Kernel Plugins](../plugin-development/kernel-plugins.md).
