# UHCR Documentation

**The official documentation website for the Universal Hardware-Aware Compute Runtime (UHCR).**

UHCR is a Python-facing compute runtime that explores a path from supported Python workloads to an intermediate representation (IR), compiler optimizations, hardware-aware backend selection and native execution. This repository contains the documentation corpus, a custom React/Vite site and machine-readable documentation feeds.

<p align="center">
  <a href="https://vishveshjoshi89.github.io/UHCR-DOCS/">Read the documentation</a> ·
  <a href="https://github.com/VishveshJoshi89/UHCR">Runtime source</a> ·
  <a href="https://github.com/VishveshJoshi89/UHCR-DOCS/issues">Report a docs issue</a>
</p>

> **Version context:** The inspected runtime branch and package metadata identify the current source series as **6.0.0**. This documentation distinguishes features present in that source from features whose first public release, release date or performance improvement is independently verified. See [Version history](docs/migration/version-history.md).

## Explore the documentation

| Area | What you will learn |
| --- | --- |
| Getting started | Requirements, installation, your first program and quick start |
| User guide | JIT behavior, tensors, hardware discovery, backend selection and tuning |
| Architecture | Runtime layers, compiler IR, backends, memory and safety utilities |
| API reference | Public Python API, JIT decorator, Tensor, runtime, IR builder, CLI and MCP |
| Safety | Executable memory, arithmetic checks, IR validation and limitations |
| Plugin development | Manifests, lifecycle, extension points and trust boundaries |
| MCP integration | Local AI-agent setup, JSON-RPC tools and network exposure |
| Tutorials | Practical examples and integration workflows |
| Benchmarks | Historical results, methodology and reproducibility |
| Reference | Platform support, FAQ and troubleshooting |
| Development | Contributing, source builds, tests and release guidance |

Each feature page aims to explain **why** a capability exists, **what** it does, **how** to use it, **where** it lives in the source, and **which version** contains it. Performance claims must name the machine, workload, baseline and measurement method.

## The documentation website

Live site: **https://vishveshjoshi89.github.io/UHCR-DOCS/**

The site is a custom React and Vite application, not a MkDocs-generated site. It includes responsive navigation, search, page-level contents, light/dark themes, syntax-highlighted code, Progressive Web App support and AI-readable feeds: `llms.txt`, `llms-full.txt` and `mcp-index.json`.

The `mkdocs.yml` file is retained as the navigation manifest consumed by `scripts/generate-ai-assets.ts`. Keep its navigation aligned with `src/utils/navigation.ts`.

## Run locally

### Prerequisites
- Node.js 22 or newer (the deployment workflow uses Node.js 24).
- npm and the repository's `package-lock.json`.

### Install

~~~bash
git clone https://github.com/VishveshJoshi89/UHCR-DOCS.git
cd UHCR-DOCS
npm ci
~~~

### Prepare documentation assets

The app loads Markdown from `public/docs` and its search index from `public/mcp-index.json`. Deployment prepares these automatically. To reproduce the layout locally:

~~~bash
npm run docs:assets
rm -rf public/docs
mkdir -p public/docs
cp -R docs/. public/docs/
cp docs/llms.txt docs/llms-full.txt docs/mcp-index.json public/
~~~

### Start the development server

~~~bash
npm run dev
~~~

Vite prints the local URL in the terminal.

## Validate changes

Run the repository checks before opening a pull request:

~~~bash
npm run docs:check
npm run build
npm run lint
~~~

- `docs:check` type-checks the feed generator and checks navigation targets and relative Markdown links.
- `build` runs the TypeScript project build and produces the Vite bundle.
- `lint` runs ESLint.

Use `npm run preview` to inspect the production bundle locally. Regenerate AI assets with `npm run docs:assets` when content or navigation changes.

## Repository layout

~~~text
UHCR-DOCS/
├── docs/                  # Authoritative Markdown documentation
│   ├── getting-started/
│   ├── user-guide/
│   ├── architecture/
│   ├── api-reference/
│   ├── safety/
│   ├── plugin-development/
│   ├── mcp-integration/
│   ├── tutorials/
│   ├── benchmarks/
│   ├── migration/
│   ├── reference/
│   └── development/
├── public/                # Static assets served by Vite
├── scripts/               # Documentation checks and AI-feed generation
├── src/                   # React application, routes and UI components
├── .github/workflows/     # Validation and GitHub Pages deployment
├── mkdocs.yml             # Navigation manifest for AI-feed generation
├── package.json
└── README.md
~~~

## Contribute documentation

1. Create a focused branch from the current default branch.
2. Edit the relevant Markdown file under `docs/`; verify examples against the current runtime source.
3. When adding or moving pages, update both `mkdocs.yml` and `src/utils/navigation.ts`. Add the section label in `src/pages/DocPage/DocPage.tsx` when needed.
4. Run `npm run docs:check`, `npm run build` and `npm run lint`.
5. Open a pull request against `uhcr_docs_v3` and wait for checks to pass.

A new feature page should cover:

- **Why:** the user need or problem.
- **What:** public behavior and supported scope.
- **How:** a minimal working example and expected result.
- **Where:** public API and source modules.
- **Version:** source version containing the implementation and, when confirmed, first released version.
- **Impact:** measured changes only when reproducible evidence exists.
- **Limits:** unsupported operations, fallbacks, platform caveats and security assumptions.

Keep *detected*, *registered*, *selected* and *executed* backends distinct. A hardware capability report alone is not evidence that a workload ran on that device.

## Publishing and deployment

The repository default branch is `uhcr_docs_v3`. The GitHub Pages workflow deploys on pushes to `uhcr_docs_v3` (and `main`). Pull requests run validation; merging a validated pull request into the default branch triggers deployment.

The deployment job installs dependencies, regenerates AI feeds, copies `docs/` into `public/docs/`, builds the Vite application and publishes the bundle to GitHub Pages. Keep feature work on a branch and merge only after checks pass. The workflow lives in `.github/workflows/deploy.yml`.

## Related repositories

- Runtime source: https://github.com/VishveshJoshi89/UHCR
- Runtime issues: https://github.com/VishveshJoshi89/UHCR/issues
- Documentation issues: https://github.com/VishveshJoshi89/UHCR-DOCS/issues
- Live docs: https://vishveshjoshi89.github.io/UHCR-DOCS/

## License

Apache License 2.0. See [LICENSE](LICENSE).
