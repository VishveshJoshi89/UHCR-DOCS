import { Link } from 'react-router-dom';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <strong>UHCR</strong>
          <span>Universal Hardware-Aware Compute Runtime</span>
        </div>
        <nav className="site-footer-links" aria-label="Footer links">
          <Link to="/docs/getting-started/installation">Installation</Link>
          <Link to="/docs/architecture/overview">Architecture</Link>
          <Link to="/docs/migration/version-history">Release history</Link>
          <a href="https://github.com/VishveshJoshi89/UHCR" target="_blank" rel="noreferrer">Runtime GitHub ↗</a>
          <a href="https://github.com/VishveshJoshi89/UHCR-DOCS" target="_blank" rel="noreferrer">Docs source ↗</a>
        </nav>
      </div>
      <div className="site-footer-bottom"><span>UHCR 6.0.0 · Documentation</span><span>Open source · Apache License 2.0</span></div>
    </footer>
  );
}
