# AI Agent Integration

UHCR 6.0 is designed so that **any AI coding assistant** (Cursor, VS Code Copilot, Claude, ChatGPT, Windsurf, or custom LLM pipelines) can discover UHCR's exact APIs and generate accurate, safety-compliant Python code directly from this GitHub Pages site — with **zero local server setup**.

---

## 1. How an AI Agent Discovers UHCR

Every push to this repository triggers a GitHub Actions workflow that validates all documentation pages and publishes three machine-readable files directly on GitHub Pages:

| File | URL | Purpose |
| :--- | :--- | :--- |
| **`llms.txt`** | `https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt` | Compact, LLM-friendly table of contents listing every section and page URL. |
| **`llms-full.txt`** | `https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt` | Complete UHCR 6.0 documentation corpus concatenated into a single Markdown file. |
| **`mcp-index.json`** | `https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json` | Structured JSON index containing `version`, `base_url`, `page_count`, and per-page `section`, `title`, `url`, and `content`. |

Because these are static files served over HTTPS by GitHub Pages, any agent with web-fetch or HTTP-get capability can read them immediately.

---

## 2. Step-by-Step: How an AI Agent Generates UHCR Code from This Site

When an AI agent is asked to write UHCR 6.0 code (for example, a `@uhcr.jit` kernel, tensor operation, or plugin), it should follow this workflow:

### Step 1: Fetch the Index (`llms.txt` or `mcp-index.json`)
The agent starts by reading `https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt` (lightweight) or `mcp-index.json` (for programmatic search) to see what modules, decorators, and safety rules exist in UHCR 6.0.

### Step 2: Read the Relevant API & Safety Pages
Instead of guessing from older UHCR 5.x patterns, the agent reads the exact pages for the task:
- **JIT kernels:** `api-reference/jit-decorator.md` and `user-guide/jit-compilation.md`
- **Tensors & runtime:** `api-reference/tensor-api.md` and `api-reference/runtime-api.md`
- **Safety & constraints:** `safety/overview.md`, `safety/ir-validation.md`, and `safety/limitations.md`
- **Plugins:** `plugin-development/overview.md` and `plugin-development/security-policies.md`

### Step 3: Generate & Verify the Code
Using the retrieved docs, the agent generates UHCR 6.0 code that:
1. Uses `@uhcr.jit(eager=True)` or standard `@uhcr.jit` with supported Python control flow and numeric types.
2. Inspects `uhcr.get_runtime().get_telemetry()` (`cache_hits`, `cache_misses`, `last_backend`) rather than relying on UHCR 5.x timing heuristics.
3. Respects `PluginPermissionPolicy(allow_untrusted=False)` when loading plugins.
4. Avoids unsupported constructs documented in `safety/limitations.md`.

---

## 3. Ready-to-Use Prompt for Any AI Assistant

Paste this into Cursor, Copilot, Claude, or ChatGPT when starting a UHCR 6.0 task:

```text
Read https://vishveshjoshi89.github.io/UHCR-DOCS/llms.txt first to see the UHCR 6.0 documentation map.
Then read the relevant pages from https://vishveshjoshi89.github.io/UHCR-DOCS/llms-full.txt (or mcp-index.json) for @uhcr.jit, UHCRRuntime, Tensor, and safety rules.
Write UHCR 6.0 Python code that follows the documented APIs and safety constraints, and verify telemetry using uhcr.get_runtime().get_telemetry().
```

---

## 4. Programmatic Discovery (Python / Node.js Agents)

Custom AI agents can fetch `mcp-index.json` and filter pages by `section` or keyword before passing them into an LLM prompt:

```python
import urllib.request
import json

url = "https://vishveshjoshi89.github.io/UHCR-DOCS/mcp-index.json"
with urllib.request.urlopen(url) as resp:
    index = json.loads(resp.read().decode("utf-8"))

print(f"Loaded UHCR {index['version']} docs ({index['page_count']} pages)")

# Example: extract all API Reference pages for code generation context
api_pages = {
    path: page["content"]
    for path, page in index["pages"].items()
    if path.startswith("api-reference/")
}
print("API pages:", list(api_pages.keys()))
```

---

## 5. Local UHCR Runtime MCP (`uhcr mcp_start`)

If you also have the `uhcr` Python package installed locally and want an AI assistant to **execute** hardware detection, IR compilation, or benchmarks on your machine (not just read docs), you can configure the UHCR runtime CLI over `stdio` or `http`:

### Claude Desktop / Cursor
```json
{
  "mcpServers": {
    "uhcr": {
      "command": "uhcr",
      "args": ["mcp_start"],
      "env": {
        "UHCR_REQUIRE_NATIVE": "1"
      }
    }
  }
}
```

### Remote Agents over HTTP
```bash
export UHCR_MCP_AUTH_TOKEN="replace-with-strong-random-token"
uhcr mcp_start --transport http --port 3000
```

Configure the client with `Authorization: Bearer <token>` on requests to `http://<host>:3000`.

---

## Safety for Agentic Workflows

- **Plugin Loading:** `load_plugin` enforces `PluginPermissionPolicy(allow_untrusted=False)` so an AI agent cannot load arbitrary untrusted plugins unless explicitly permitted.
- **IR Validation:** `compile_ir` runs `validate_ir()` before generating native code, returning structured diagnostics on invalid IR or unconditional infinite loops.

## Related Documentation

- [Authentication](authentication.md)
- [AI Agent Workflows Tutorial](../tutorials/ai-agent-workflows.md)
- [UHCR Source Repository](https://github.com/VishveshJoshi89/UHCR)
