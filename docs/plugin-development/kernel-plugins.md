# Kernel plugins

A kernel plugin registers a named callable for use by runtime integrations. The current plugin base class provides a small registry; registering a function does not automatically replace an existing Tensor operation or add an opcode to the JIT compiler.

## 1. Implement a plugin

~~~python
from uhcr.plugins.base import Plugin, get_registered_kernels

class ExampleKernelPlugin(Plugin):
    @property
    def name(self) -> str:
        return "example_kernel_plugin"

    @property
    def version(self) -> str:
        return "0.1.0"

    def initialize(self, runtime) -> None:
        self.register_kernel("example_identity", self.identity)

    @staticmethod
    def identity(value):
        return value
~~~

## 2. Retrieve the registered function

~~~python
kernels = get_registered_kernels()
identity = kernels["example_identity"]
print(identity(42))
~~~

The registry is maintained by uhcr/plugins/base.py. A plugin can register the callable during initialize(runtime). Package it with a plugin.toml file and load it using PluginManager; see [creating plugins](creating-plugins.md).

## 3. Define a useful kernel contract

Document the operation's:

- Input and output types, shapes, and dtypes.
- Required buffer alignment and memory ownership.
- Whether inputs are mutated.
- Supported host architectures and backend requirements.
- Error behavior for unsupported dimensions or values.
- Correctness tests and benchmark methodology.

Avoid reaching into private Tensor fields unless the plugin is pinned to a known compatible source revision. Passing raw addresses into native code creates buffer-lifetime and bounds responsibilities for the extension author.

## What kernel registration does not do

- It does not automatically insert the function into the JIT frontend.
- It does not automatically add a Tensor method or IR opcode.
- It does not automatically route a built-in operation through the kernel.
- It does not sandbox the plugin.

An integration must explicitly look up and call the registered function. Registered kernels are shared in-process Python callables.

## Where it lives and version context

The Plugin base class and global kernel registry are implemented in uhcr/plugins/base.py. The interface is present in the source labelled **6.0.0**. This states the current implementation; it does not claim that kernel plugins first appeared in this release.

Read [plugin security](security-policies.md) before loading extensions from other people.
