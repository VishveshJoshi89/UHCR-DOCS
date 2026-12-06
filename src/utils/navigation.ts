import type { NavItem, DocRoute } from "../types";

const docsBase = `${import.meta.env.BASE_URL}docs/`;

// Route-to-markdown mapping (UHCR 6.0)
export const docRoutes: DocRoute[] = [
  {
    path: "/docs",
    markdownFile: `${docsBase}index.md`,
    title: "Home",
  },
  {
    path: "/docs/getting-started/installation",
    markdownFile: `${docsBase}getting-started/installation.md`,
    title: "Installation",
  },
  {
    path: "/docs/getting-started/quick-start",
    markdownFile: `${docsBase}getting-started/quick-start.md`,
    title: "Quick Start",
  },
  {
    path: "/docs/getting-started/first-program",
    markdownFile: `${docsBase}getting-started/first-program.md`,
    title: "First Program",
  },
  {
    path: "/docs/user-guide/jit-compilation",
    markdownFile: `${docsBase}user-guide/jit-compilation.md`,
    title: "JIT Compilation",
  },
  {
    path: "/docs/user-guide/tensor-operations",
    markdownFile: `${docsBase}user-guide/tensor-operations.md`,
    title: "Tensor Operations",
  },
  {
    path: "/docs/user-guide/hardware-detection",
    markdownFile: `${docsBase}user-guide/hardware-detection.md`,
    title: "Hardware Detection",
  },
  {
    path: "/docs/user-guide/backend-selection",
    markdownFile: `${docsBase}user-guide/backend-selection.md`,
    title: "Backend Selection",
  },
  {
    path: "/docs/user-guide/performance-tuning",
    markdownFile: `${docsBase}user-guide/performance-tuning.md`,
    title: "Performance Tuning",
  },
  {
    path: "/docs/safety/overview",
    markdownFile: `${docsBase}safety/overview.md`,
    title: "Overview",
  },
  {
    path: "/docs/safety/memory-protection",
    markdownFile: `${docsBase}safety/memory-protection.md`,
    title: "Memory Protection",
  },
  {
    path: "/docs/safety/integer-checks",
    markdownFile: `${docsBase}safety/integer-checks.md`,
    title: "Integer Checks",
  },
  {
    path: "/docs/safety/ir-validation",
    markdownFile: `${docsBase}safety/ir-validation.md`,
    title: "IR Validation",
  },
  {
    path: "/docs/safety/limitations",
    markdownFile: `${docsBase}safety/limitations.md`,
    title: "Limitations",
  },
  {
    path: "/docs/mcp-integration/overview",
    markdownFile: `${docsBase}mcp-integration/overview.md`,
    title: "Overview",
  },
  {
    path: "/docs/mcp-integration/getting-started",
    markdownFile: `${docsBase}mcp-integration/getting-started.md`,
    title: "Getting Started",
  },
  {
    path: "/docs/mcp-integration/tools-reference",
    markdownFile: `${docsBase}mcp-integration/tools-reference.md`,
    title: "Tools Reference",
  },
  {
    path: "/docs/mcp-integration/ai-agent-integration",
    markdownFile: `${docsBase}mcp-integration/ai-agent-integration.md`,
    title: "AI Agent Integration",
  },
  {
    path: "/docs/mcp-integration/authentication",
    markdownFile: `${docsBase}mcp-integration/authentication.md`,
    title: "Authentication",
  },
  {
    path: "/docs/plugin-development/overview",
    markdownFile: `${docsBase}plugin-development/overview.md`,
    title: "Overview",
  },
  {
    path: "/docs/plugin-development/creating-plugins",
    markdownFile: `${docsBase}plugin-development/creating-plugins.md`,
    title: "Creating Plugins",
  },
  {
    path: "/docs/plugin-development/security-policies",
    markdownFile: `${docsBase}plugin-development/security-policies.md`,
    title: "Security Policies",
  },
  {
    path: "/docs/plugin-development/backend-plugins",
    markdownFile: `${docsBase}plugin-development/backend-plugins.md`,
    title: "Backend Plugins",
  },
  {
    path: "/docs/plugin-development/kernel-plugins",
    markdownFile: `${docsBase}plugin-development/kernel-plugins.md`,
    title: "Kernel Plugins",
  },
  {
    path: "/docs/api-reference/uhcr-module",
    markdownFile: `${docsBase}api-reference/uhcr-module.md`,
    title: "uhcr Module",
  },
  {
    path: "/docs/api-reference/jit-decorator",
    markdownFile: `${docsBase}api-reference/jit-decorator.md`,
    title: "JIT Decorator",
  },
  {
    path: "/docs/api-reference/tensor-api",
    markdownFile: `${docsBase}api-reference/tensor-api.md`,
    title: "Tensor API",
  },
  {
    path: "/docs/api-reference/runtime-api",
    markdownFile: `${docsBase}api-reference/runtime-api.md`,
    title: "Runtime API",
  },
  {
    path: "/docs/api-reference/ir-builder",
    markdownFile: `${docsBase}api-reference/ir-builder.md`,
    title: "IR Builder",
  },
  {
    path: "/docs/api-reference/mcp-server",
    markdownFile: `${docsBase}api-reference/mcp-server.md`,
    title: "MCP Server",
  },
  {
    path: "/docs/api-reference/cli-commands",
    markdownFile: `${docsBase}api-reference/cli-commands.md`,
    title: "CLI Commands",
  },
  {
    path: "/docs/architecture/overview",
    markdownFile: `${docsBase}architecture/overview.md`,
    title: "Overview",
  },
  {
    path: "/docs/architecture/ir-compiler",
    markdownFile: `${docsBase}architecture/ir-compiler.md`,
    title: "IR Compiler",
  },
  {
    path: "/docs/architecture/backends",
    markdownFile: `${docsBase}architecture/backends.md`,
    title: "Backends",
  },
  {
    path: "/docs/architecture/memory-management",
    markdownFile: `${docsBase}architecture/memory-management.md`,
    title: "Memory Management",
  },
  {
    path: "/docs/architecture/safety-checkers",
    markdownFile: `${docsBase}architecture/safety-checkers.md`,
    title: "Safety Checkers",
  },
  {
    path: "/docs/migration/version-history",
    markdownFile: `${docsBase}migration/version-history.md`,
    title: "Version History",
  },
  {
    path: "/docs/migration/from-5.3",
    markdownFile: `${docsBase}migration/from-5.3.md`,
    title: "From UHCR 5.3",
  },
  {
    path: "/docs/migration/breaking-changes",
    markdownFile: `${docsBase}migration/breaking-changes.md`,
    title: "Breaking Changes",
  },
  {
    path: "/docs/tutorials/matrix-multiplication",
    markdownFile: `${docsBase}tutorials/matrix-multiplication.md`,
    title: "Matrix Multiplication",
  },
  {
    path: "/docs/tutorials/custom-kernels",
    markdownFile: `${docsBase}tutorials/custom-kernels.md`,
    title: "Custom Kernels",
  },
  {
    path: "/docs/tutorials/ai-agent-workflows",
    markdownFile: `${docsBase}tutorials/ai-agent-workflows.md`,
    title: "AI Agent Workflows",
  },
  {
    path: "/docs/benchmarks/why-uhcr-excels",
    markdownFile: `${docsBase}benchmarks/why-uhcr-excels.md`,
    title: "Why UHCR Excels",
  },
  {
    path: "/docs/benchmarks/methodology",
    markdownFile: `${docsBase}benchmarks/methodology.md`,
    title: "Methodology",
  },
  {
    path: "/docs/benchmarks/results",
    markdownFile: `${docsBase}benchmarks/results.md`,
    title: "Results",
  },
  {
    path: "/docs/benchmarks/reproducing",
    markdownFile: `${docsBase}benchmarks/reproducing.md`,
    title: "Reproducing",
  },
  {
    path: "/docs/reference/supported-platforms",
    markdownFile: `${docsBase}reference/supported-platforms.md`,
    title: "Supported Platforms",
  },
  {
    path: "/docs/reference/faq",
    markdownFile: `${docsBase}reference/faq.md`,
    title: "FAQ",
  },
  {
    path: "/docs/reference/troubleshooting",
    markdownFile: `${docsBase}reference/troubleshooting.md`,
    title: "Troubleshooting",
  },
  {
    path: "/docs/development/contributing",
    markdownFile: `${docsBase}development/contributing.md`,
    title: "Contributing",
  },
  {
    path: "/docs/development/building-from-source",
    markdownFile: `${docsBase}development/building-from-source.md`,
    title: "Building from Source",
  },
  {
    path: "/docs/development/testing",
    markdownFile: `${docsBase}development/testing.md`,
    title: "Testing",
  },
  {
    path: "/docs/development/release-process",
    markdownFile: `${docsBase}development/release-process.md`,
    title: "Release Process",
  },
];

// Hierarchical navigation structure
export const navigation: NavItem[] = [
  {
    "id": "index",
    "label": "Home",
    "path": "/docs"
  },
  {
    "id": "getting-started",
    "label": "Getting Started",
    "path": "/docs/getting-started/installation",
    "children": [
      {
        "id": "getting-started-installation",
        "label": "Installation",
        "path": "/docs/getting-started/installation"
      },
      {
        "id": "getting-started-quick-start",
        "label": "Quick Start",
        "path": "/docs/getting-started/quick-start"
      },
      {
        "id": "getting-started-first-program",
        "label": "First Program",
        "path": "/docs/getting-started/first-program"
      }
    ]
  },
  {
    "id": "user-guide",
    "label": "User Guide",
    "path": "/docs/user-guide/jit-compilation",
    "children": [
      {
        "id": "user-guide-jit-compilation",
        "label": "JIT Compilation",
        "path": "/docs/user-guide/jit-compilation"
      },
      {
        "id": "user-guide-tensor-operations",
        "label": "Tensor Operations",
        "path": "/docs/user-guide/tensor-operations"
      },
      {
        "id": "user-guide-hardware-detection",
        "label": "Hardware Detection",
        "path": "/docs/user-guide/hardware-detection"
      },
      {
        "id": "user-guide-backend-selection",
        "label": "Backend Selection",
        "path": "/docs/user-guide/backend-selection"
      },
      {
        "id": "user-guide-performance-tuning",
        "label": "Performance Tuning",
        "path": "/docs/user-guide/performance-tuning"
      }
    ]
  },
  {
    "id": "safety",
    "label": "Safety",
    "path": "/docs/safety/overview",
    "children": [
      {
        "id": "safety-overview",
        "label": "Overview",
        "path": "/docs/safety/overview"
      },
      {
        "id": "safety-memory-protection",
        "label": "Memory Protection",
        "path": "/docs/safety/memory-protection"
      },
      {
        "id": "safety-integer-checks",
        "label": "Integer Checks",
        "path": "/docs/safety/integer-checks"
      },
      {
        "id": "safety-ir-validation",
        "label": "IR Validation",
        "path": "/docs/safety/ir-validation"
      },
      {
        "id": "safety-limitations",
        "label": "Limitations",
        "path": "/docs/safety/limitations"
      }
    ]
  },
  {
    "id": "mcp-integration",
    "label": "MCP Integration",
    "path": "/docs/mcp-integration/overview",
    "children": [
      {
        "id": "mcp-integration-overview",
        "label": "Overview",
        "path": "/docs/mcp-integration/overview"
      },
      {
        "id": "mcp-integration-getting-started",
        "label": "Getting Started",
        "path": "/docs/mcp-integration/getting-started"
      },
      {
        "id": "mcp-integration-tools-reference",
        "label": "Tools Reference",
        "path": "/docs/mcp-integration/tools-reference"
      },
      {
        "id": "mcp-integration-ai-agent-integration",
        "label": "AI Agent Integration",
        "path": "/docs/mcp-integration/ai-agent-integration"
      },
      {
        "id": "mcp-integration-authentication",
        "label": "Authentication",
        "path": "/docs/mcp-integration/authentication"
      }
    ]
  },
  {
    "id": "plugin-development",
    "label": "Plugin Development",
    "path": "/docs/plugin-development/overview",
    "children": [
      {
        "id": "plugin-development-overview",
        "label": "Overview",
        "path": "/docs/plugin-development/overview"
      },
      {
        "id": "plugin-development-creating-plugins",
        "label": "Creating Plugins",
        "path": "/docs/plugin-development/creating-plugins"
      },
      {
        "id": "plugin-development-security-policies",
        "label": "Security Policies",
        "path": "/docs/plugin-development/security-policies"
      },
      {
        "id": "plugin-development-backend-plugins",
        "label": "Backend Plugins",
        "path": "/docs/plugin-development/backend-plugins"
      },
      {
        "id": "plugin-development-kernel-plugins",
        "label": "Kernel Plugins",
        "path": "/docs/plugin-development/kernel-plugins"
      }
    ]
  },
  {
    "id": "api-reference",
    "label": "API Reference",
    "path": "/docs/api-reference/uhcr-module",
    "children": [
      {
        "id": "api-reference-uhcr-module",
        "label": "uhcr Module",
        "path": "/docs/api-reference/uhcr-module"
      },
      {
        "id": "api-reference-jit-decorator",
        "label": "JIT Decorator",
        "path": "/docs/api-reference/jit-decorator"
      },
      {
        "id": "api-reference-tensor-api",
        "label": "Tensor API",
        "path": "/docs/api-reference/tensor-api"
      },
      {
        "id": "api-reference-runtime-api",
        "label": "Runtime API",
        "path": "/docs/api-reference/runtime-api"
      },
      {
        "id": "api-reference-ir-builder",
        "label": "IR Builder",
        "path": "/docs/api-reference/ir-builder"
      },
      {
        "id": "api-reference-mcp-server",
        "label": "MCP Server",
        "path": "/docs/api-reference/mcp-server"
      },
      {
        "id": "api-reference-cli-commands",
        "label": "CLI Commands",
        "path": "/docs/api-reference/cli-commands"
      }
    ]
  },
  {
    "id": "architecture",
    "label": "Architecture",
    "path": "/docs/architecture/overview",
    "children": [
      {
        "id": "architecture-overview",
        "label": "Overview",
        "path": "/docs/architecture/overview"
      },
      {
        "id": "architecture-ir-compiler",
        "label": "IR Compiler",
        "path": "/docs/architecture/ir-compiler"
      },
      {
        "id": "architecture-backends",
        "label": "Backends",
        "path": "/docs/architecture/backends"
      },
      {
        "id": "architecture-memory-management",
        "label": "Memory Management",
        "path": "/docs/architecture/memory-management"
      },
      {
        "id": "architecture-safety-checkers",
        "label": "Safety Checkers",
        "path": "/docs/architecture/safety-checkers"
      }
    ]
  },
  {
    "id": "migration",
    "label": "Migration",
    "path": "/docs/migration/version-history",
    "children": [
      {
        "id": "migration-version-history",
        "label": "Version History",
        "path": "/docs/migration/version-history"
      },
      {
        "id": "migration-from-5.3",
        "label": "From UHCR 5.3",
        "path": "/docs/migration/from-5.3"
      },
      {
        "id": "migration-breaking-changes",
        "label": "Breaking Changes",
        "path": "/docs/migration/breaking-changes"
      }
    ]
  },
  {
    "id": "tutorials",
    "label": "Tutorials",
    "path": "/docs/tutorials/matrix-multiplication",
    "children": [
      {
        "id": "tutorials-matrix-multiplication",
        "label": "Matrix Multiplication",
        "path": "/docs/tutorials/matrix-multiplication"
      },
      {
        "id": "tutorials-custom-kernels",
        "label": "Custom Kernels",
        "path": "/docs/tutorials/custom-kernels"
      },
      {
        "id": "tutorials-ai-agent-workflows",
        "label": "AI Agent Workflows",
        "path": "/docs/tutorials/ai-agent-workflows"
      }
    ]
  },
  {
    "id": "benchmarks",
    "label": "Benchmarks",
    "path": "/docs/benchmarks/why-uhcr-excels",
    "children": [
      {
        "id": "benchmarks-why-uhcr-excels",
        "label": "Why UHCR Excels",
        "path": "/docs/benchmarks/why-uhcr-excels"
      },
      {
        "id": "benchmarks-methodology",
        "label": "Methodology",
        "path": "/docs/benchmarks/methodology"
      },
      {
        "id": "benchmarks-results",
        "label": "Results",
        "path": "/docs/benchmarks/results"
      },
      {
        "id": "benchmarks-reproducing",
        "label": "Reproducing",
        "path": "/docs/benchmarks/reproducing"
      }
    ]
  },
  {
    "id": "reference",
    "label": "Reference",
    "path": "/docs/reference/supported-platforms",
    "children": [
      { "id": "reference-supported-platforms", "label": "Supported Platforms", "path": "/docs/reference/supported-platforms" },
      { "id": "reference-faq", "label": "FAQ", "path": "/docs/reference/faq" },
      { "id": "reference-troubleshooting", "label": "Troubleshooting", "path": "/docs/reference/troubleshooting" }
    ]
  },
  {
    "id": "development",
    "label": "Development",
    "path": "/docs/development/contributing",
    "children": [
      {
        "id": "development-contributing",
        "label": "Contributing",
        "path": "/docs/development/contributing"
      },
      {
        "id": "development-building-from-source",
        "label": "Building from Source",
        "path": "/docs/development/building-from-source"
      },
      {
        "id": "development-testing",
        "label": "Testing",
        "path": "/docs/development/testing"
      },
      {
        "id": "development-release-process",
        "label": "Release Process",
        "path": "/docs/development/release-process"
      }
    ]
  }
];

// Helper function to get markdown file for a path
export function getMarkdownFile(path: string): string | undefined {
  const route = docRoutes.find((r) => r.path === path);
  return route?.markdownFile;
}

// Helper function to get page title for a path
export function getPageTitle(path: string): string {
  const route = docRoutes.find((r) => r.path === path);
  return route?.title || "UHCR Documentation";
}
