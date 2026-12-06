# Changelog — UHCR Documentation

This file records changes to the **documentation website repository**, not the UHCR runtime. Runtime implementation notes are in [docs/CHANGELOG.md](docs/CHANGELOG.md), and source/release context is in [Version history](docs/migration/version-history.md).

## Unreleased — documentation refresh

### Added
- Added Reference pages for supported-platform boundaries, frequently asked questions and troubleshooting.
- Expanded the repository README with local development, validation, contribution and publishing instructions.
- Added source-accurate Tensor, CLI and MCP tool reference material.

### Changed
- Clarified that 6.0.0 is the version reported by inspected runtime source metadata; public release/tag status is not inferred from that metadata.
- Replaced unsupported claims about backward compatibility, runtime telemetry, plugin permission policies and MCP HTTP authentication.
- Reframed benchmark figures as historical measurements rather than guaranteed 6.0.0 improvements.
- Aligned the React route map and sidebar with the documentation navigation manifest.
- Clarified the deployment target as `uhcr_docs_v3`.

### Removed
- Removed root `DEPLOYMENT.md`. Repository development and publishing instructions now live in `README.md`.

## Documentation quality policy

A documentation change is complete when examples are checked against the runtime source, navigation and links validate, the production build succeeds, and limitations that materially affect usage are stated clearly.
