# Top-level Python API reference

Import UHCR:

~~~python
import uhcr
~~~

The top-level package exports the entry points below. Exact runtime behavior is described in the relevant guide and should be checked against the version installed in your environment.

## Public entry points

| Name | Purpose | Documentation |
| :--- | :--- | :--- |
| `uhcr.__version__` | Package version string; current source series reports `6.0.0` | [Version history](../migration/version-history.md) |
| `uhcr.jit` | Decorate a Python function and attempt compilation of the supported subset | [JIT decorator](jit-decorator.md) |
| `uhcr.tensor` | Construct a Tensor from Python data | [Tensor API](tensor-api.md) |
| `uhcr.detect` | Detect the current hardware profile | [Hardware detection](../user-guide/hardware-detection.md) |
| `uhcr.get_runtime` | Obtain the shared module-level runtime instance | [Runtime API](runtime-api.md) |
| `uhcr.compile_ir` | Compile an IR function/module through the runtime helper | [IR compiler](../architecture/ir-compiler.md) |

## Example

~~~python
import uhcr

print("UHCR", uhcr.__version__)

profile = uhcr.detect()
print(profile)
print("Fingerprint:", profile.get_fingerprint())

runtime = uhcr.get_runtime()
print("Runtime profile:", runtime.profile)

matrix = uhcr.tensor([[1.0, 2.0], [3.0, 4.0]])
print("Shape:", matrix.shape)
~~~

The example uses the hardware detector, global runtime, and Tensor constructor. To convert the tensor to a NumPy array, install NumPy separately and call `matrix.to_numpy()`.

## API boundaries worth knowing

- The JIT decorator accepts `eager` and `verbose`; it does not accept `backend` or `validate`.
- A JIT-decorated function can fall back to its original Python function.
- Hardware detection does not prove that a particular backend supports a workload.
- The runtime does not expose the previously documented `get_telemetry()` API.
- Tensor operator coverage is incomplete; scalar tensor addition is marked TODO in current source.

## Source and version

These exports are defined in `uhcr/__init__.py` in the source labelled **6.0.0**. Exact signatures and behavior should be checked against the version installed in your environment.
