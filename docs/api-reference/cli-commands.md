# Command-line reference

The runtime installs the `uhcr` command through the package entry point. Use built-in help for the exact arguments supported by the installed commit.

~~~bash
uhcr --version
uhcr --help
uhcr COMMAND --help
~~~

The CLI source currently identifies itself as `v6.0.0`.

## Hardware inspection

~~~bash
uhcr hw
uhcr hw --json
uhcr hw --fingerprint
~~~

No option prints the human-readable hardware report; `--json` requests machine-readable profile information and `--fingerprint` prints the capability fingerprint. A detected feature is not proof that every workload can use it.

## JIT workload execution

~~~bash
uhcr run path/to/script.py --jit
uhcr run path/to/script.py --plugin example_plugin
uhcr run path/to/script.py --no-plugins
~~~

The parser supports repeated `--plugin` options and a `--backend` selector with choices `cpu`, `cuda`, `metal` and `rocm`. Availability and actual execution depend on the runtime path; a command-line choice is not a universal backend guarantee.

## Compile and optimize

~~~bash
uhcr compile path/to/script.py --target host --optimize 2
uhcr optimize path/to/script.py --level 2 --profile
~~~

The compile command accepts an output path, target and optimization level. The optimize command accepts an output path, level, profile flag and report path.

## Containers and services

~~~bash
uhcr docker path/to/script.py --image example/app:latest
uhcr k8s path/to/script.py --image example/app:latest --replicas 2
uhcr serve --host 127.0.0.1
uhcr stop --port 8000
~~~

Docker and Kubernetes commands generate deployment artifacts for a workload. The service command accepts host, gRPC/HTTP ports, worker count, grace period and configuration options. Consult command help for all options.

## Benchmarking and monitoring

~~~bash
uhcr benchmark --list
uhcr benchmark --suite scalar_add
uhcr monitor --interval 1 --duration 30
~~~

The benchmark command supports selecting a suite and writing output. The monitor command supports an interval, JSON output and an optional duration. See [Benchmark methodology](../benchmarks/methodology.md) before making a performance claim.

## Plugin management

~~~bash
uhcr plugin --help
uhcr plugin list
uhcr plugin info PLUGIN_NAME
uhcr plugin enable PLUGIN_NAME
uhcr plugin disable PLUGIN_NAME
~~~

Plugins are imported Python code. The standard plugin manager does not provide process isolation or the general permission policy described in some earlier draft documentation.

## Safety diagnostics

~~~bash
uhcr safety --help
uhcr safety status
uhcr safety enable
uhcr safety disable
uhcr safety test
uhcr safety stats
~~~

These commands report or control selected runtime safety checks. They do not make UHCR a sandbox.

## MCP server

~~~bash
uhcr mcp_start
uhcr mcp_start --transport http --host 127.0.0.1 --port 3000
~~~

Stdio is the default local-agent transport. The HTTP handler exposes `GET /` for server information and `POST /mcp` for JSON-RPC. It does not implement built-in bearer-token authentication or TLS; keep it on loopback unless protected by a separately secured gateway.

## Other commands

The CLI also includes job analytics and MCP shutdown. Run `uhcr analytics --help` and `uhcr mcp_stop --help` for command-specific options.

## Version context

These command groups are derived from `uhcr/cli/base.py` and `uhcr/mcp/server.py`. The package source identifies itself as **6.0.0**. Confirm command availability with `uhcr --help` when using another package build.
