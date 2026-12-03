# Contributing to UHCR

We welcome contributions to the UHCR runtime, compiler passes, safety checkers, MCP tools, and documentation.

## Development Setup

```bash
git clone https://github.com/VishveshJoshi89/UHCR.git
cd UHCR
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

For documentation builds:

```bash
pip install -r requirements-docs.txt
mkdocs serve
```

## Pull Request Guidelines

1. **Preserve Safety Guarantees**: Never introduce `RWX` memory allocations, silent native-library fallbacks, or C++ signed-overflow undefined behavior.
2. **Keep Tests Passing**: Run `python3 -m unittest uhcr.tests.test_uhcr6 -v` before opening a PR.
3. **Document Changes**: Update `docs/` and `CHANGELOG.md` for any new APIs, CLI flags, or MCP tools.

## Related Documentation

- [Building from Source](building-from-source.md)
- [Testing](testing.md)
- [Release Process](release-process.md)
