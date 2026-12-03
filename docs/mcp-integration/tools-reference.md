# MCP Tools Reference

This page covers the two MCP servers separately. The Docs MCP and Runtime MCP expose different tool sets.

## UHCR Docs MCP — read-only tools

The TypeScript server in `UHCR-DOCS/mcp-ts` provides five documentation-only tools:

| Tool | Description |
| --- | --- |
| `list_doc_pages` | Lists documentation pages, grouped by section, with titles and site URLs. |
| `get_doc_page` | Returns the full Markdown content of a specific documentation page. |
| `get_section` | Returns the Markdown pages belonging to one documentation section. |
| `search_docs` | Searches the documentation corpus and returns matching snippets. |
| `get_uhcr_overview` | Returns the UHCR documentation overview. |

These tools are read-only. They do not inspect host hardware or call the UHCR runtime.

## UHCR Runtime MCP — runtime tools

The separate server shipped inside the UHCR Python package exposes runtime-facing tools documented by the UHCR 6.0 package documentation:

| Tool | Description |
| --- | --- |
| `detect_hardware` | Reports the detected hardware profile. |
| `list_backends` | Lists available execution backends. |
| `compile_ir` | Compiles an IR function specification. |
| `run_benchmark` | Runs the runtime's benchmark suite. |
| `load_plugin` | Loads a plugin subject to the runtime plugin permission policy. |
| `get_runtime_telemetry` | Returns runtime cache and backend telemetry. |
| `tensor_add` | Runs tensor addition. |
| `tensor_matmul` | Runs tensor matrix multiplication. |
| `get_performance_tips` | Returns workload-specific tuning suggestions. |

These are Runtime MCP tools, not Docs MCP tools. Their availability and security behavior depend on the installed UHCR package version and its runtime configuration.

## Example: Discovering documentation tools

For the Docs MCP, connect through a compatible MCP client and call `tools/list`. The expected names are:

```text
list_doc_pages
get_doc_page
get_section
search_docs
get_uhcr_overview
```

## Example: Runtime telemetry

Runtime MCP calls should be sent to the UHCR package's server, not to the Docs MCP. See [Runtime MCP API Reference](../api-reference/mcp-server.md) for the package-side interface.

## Related documentation

- [MCP Integration Overview](overview.md)
- [MCP Integration: Getting Started](getting-started.md)
- [AI Agent Integration](ai-agent-integration.md)
