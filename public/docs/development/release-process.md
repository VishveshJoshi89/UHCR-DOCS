# Release Process

Checklist for cutting and publishing a UHCR 6.x release.

## Pre-Release Verification

1. **Run Test Suite**: Confirm `python3 -m unittest uhcr.tests.test_uhcr6 -v` passes (`10/10` tests).
2. **Verify Native ABI**: Confirm `uhcr_runtime_abi_version() == 6` and `uhcr_safety_version() == "6.0.0"`.
3. **Build Docs Strictly**: Run `mkdocs build --strict` with zero warnings or broken links.
4. **Update `CHANGELOG.md`**: Document all Added, Changed, Fixed, and Security items.

## Tagging & Publishing

```bash
git add CHANGELOG.md docs/ mkdocs.yml requirements-docs.txt
git commit -m "Prepare UHCR 6.0.0 release"
git tag -a v6.0.0 -m "UHCR 6.0.0 Release"
git push origin main
git push origin v6.0.0

# Build and publish package
python3 -m build
twine upload dist/*

# Deploy documentation to GitHub Pages
mkdocs gh-deploy
```
