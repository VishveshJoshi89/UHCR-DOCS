import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MarkdownRenderer } from "../../components/MarkdownRenderer";
import { TableOfContents } from "../../components/TableOfContents";
import { useMarkdown } from "../../hooks/useMarkdown";
import { docRoutes, getMarkdownFile, getPageTitle } from "../../utils/navigation";
import type { Heading } from "../../types";
import "./DocPage.css";

const sections: Record<string,string> = {"getting-started":"Getting started","user-guide":"User guide",safety:"Safety","mcp-integration":"MCP integration","plugin-development":"Plugin development","api-reference":"API reference",architecture:"Architecture",migration:"Migration",tutorials:"Tutorials",benchmarks:"Benchmarks",development:"Development",reference:"Reference"};

export function DocPage() {
  const location = useLocation();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const markdownFile = getMarkdownFile(location.pathname);
  const { content, loading, error } = useMarkdown(markdownFile);
  const currentIndex = docRoutes.findIndex((route) => route.path === location.pathname);
  const previous = currentIndex > 1 ? docRoutes[currentIndex - 1] : null;
  const next = currentIndex >= 0 ? docRoutes[currentIndex + 1] ?? null : null;
  const section = useMemo(() => sections[location.pathname.replace(/^\/docs\/?/,'').split('/')[0]] ?? 'Documentation',[location.pathname]);

  useEffect(() => {
    window.scrollTo(0,0);
    if (!location.hash) return;
    const timer = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"smooth",block:"start"}),120);
    return () => window.clearTimeout(timer);
  },[location.pathname,location.hash]);

  useEffect(() => { document.title = `${getPageTitle(location.pathname)} · UHCR 6.0 Documentation`; },[location.pathname]);

  if (loading) return <div className="doc-page"><div className="doc-content"><div className="doc-meta"><span>UHCR DOCUMENTATION</span><span>v6.0.0</span></div><div className="loading-skeleton"><div className="skeleton-line skeleton-title"/><div className="skeleton-line skeleton-text"/><div className="skeleton-line skeleton-text"/><div className="skeleton-line skeleton-text short"/></div></div></div>;

  if (error || !content) return <div className="doc-page"><div className="doc-content error-message"><span className="section-eyebrow">404 / NOT FOUND</span><h1>We couldn't find that page.</h1><p>{error ?? "The requested document is not included in this build."}</p><Link to="/docs/getting-started/quick-start">Go to the quick start →</Link></div></div>;

  return <div className="doc-page">
    <article className="doc-content">
      <div className="doc-meta"><div className="doc-breadcrumbs"><Link to="/">UHCR</Link><span>/</span><span>{section}</span></div><span className="doc-version">v6.0.0</span></div>
      <MarkdownRenderer content={content} onHeadingsExtracted={setHeadings}/>
      <nav className="doc-navigation" aria-label="Previous and next documentation pages">
        {previous ? <Link className="doc-nav-card" to={previous.path}><span>← PREVIOUS</span><strong>{previous.title}</strong></Link> : <span/>}
        {next ? <Link className="doc-nav-card doc-nav-next" to={next.path}><span>NEXT →</span><strong>{next.title}</strong></Link> : <span/>}
      </nav>
    </article>
    <TableOfContents headings={headings}/>
  </div>;
}
