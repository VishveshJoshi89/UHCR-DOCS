import { useEffect, useState } from "react";

interface UseMarkdownResult {
  content: string;
  loading: boolean;
  error: string | null;
}

/**
 * Resolves a local docs URL to its GitHub raw equivalent.
 *
 * Local paths look like:  `/docs/introduction.md`  or  `./docs/introduction.md`
 * GitHub raw URLs:        `https://raw.githubusercontent.com/<repo>/<branch>/public/docs/introduction.md`
 */
function toGitHubRawUrl(localPath: string): string | null {
  const repo = import.meta.env.VITE_GITHUB_REPO;
  const branch = import.meta.env.VITE_GITHUB_BRANCH || "main";
  if (!repo) return null;

  // Strip Vite base path (e.g. /UHCR-DOCS/) and leading ./ or /
  const base = import.meta.env.BASE_URL || "/";
  let cleaned = localPath.startsWith(base)
    ? localPath.slice(base.length)
    : localPath;
  cleaned = cleaned.replace(/^\.?\//, "");

  // The markdown files live under  public/docs/  in the repo
  // but local paths are relative to the Vite base (e.g.  /docs/foo.md)
  // Ensure the path starts with  public/  so the raw URL is correct.
  if (!cleaned.startsWith("public/")) {
    cleaned = `public/${cleaned}`;
  }

  return `https://raw.githubusercontent.com/${repo}/${branch}/${cleaned}`;
}

const useGitHub = import.meta.env.VITE_DOCS_SOURCE === "github";

export function useMarkdown(filePath: string | undefined): UseMarkdownResult {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(Boolean(filePath));
  const [error, setError] = useState<string | null>(
    filePath ? null : "No file path provided",
  );

  useEffect(() => {
    if (!filePath) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadMarkdown() {
      setLoading(true);
      setError(null);
      setContent("");

      try {
        if (!filePath) {
          return;
        }

        let text: string | null = null;

        // ── Try GitHub raw first (production) ──────────────────────
        if (useGitHub) {
          const rawUrl = toGitHubRawUrl(filePath);
          if (rawUrl) {
            try {
              const res = await fetch(rawUrl, {
                signal: controller.signal,
                cache: "no-cache",          // bypass browser cache for freshness
              });
              if (res.ok) {
                text = await res.text();
              }
            } catch {
              // GitHub fetch failed — fall through to local
            }
          }
        }

        // ── Fallback to local bundled docs ─────────────────────────
        if (text === null) {
          const response = await fetch(filePath, {
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`Failed to load ${filePath}: ${response.statusText}`);
          }

          text = await response.text();
        }

        if (active) {
          setContent(text);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to load markdown",
        );
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMarkdown();

    return () => {
      active = false;
      controller.abort();
    };
  }, [filePath]);

  if (!filePath) {
    return {
      content: "",
      loading: false,
      error: "No file path provided",
    };
  }

  return { content, loading, error };
}