import { Link } from 'react-router-dom';
import { CodeBlock } from '../CodeBlock';
import logo from '../../assets/logo.png';
import './Hero.css';

const capabilities = [
  ['01 / DISCOVER', 'Understand the machine', 'Inspect CPU features, GPU availability, memory information, and a capability fingerprint before choosing an execution path.'],
  ['02 / COMPILE', 'Move supported work to native code', 'Use a Python-facing JIT API and an intermediate representation to build native functions for supported workloads.'],
  ['03 / DISPATCH', 'Keep execution hardware-aware', 'Select among registered CPU and CUDA backends when the workload and host capabilities make that path available.'],
  ['04 / EXTEND', 'Connect tools and plugins', 'Explore the plugin interfaces and expose selected runtime operations to local AI tools through the MCP server.'],
];

export function Hero() {
  const example = `import uhcr

@uhcr.jit(eager=True)
def weighted_sum(a, b):
    return (a + b) * 2

print(weighted_sum(10, 11))  # 42

profile = uhcr.detect()
print(profile.get_fingerprint())`;

  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="release-kicker"><span className="release-dot" />UHCR 6.0.0 source <span>·</span> Docs reviewed 06 December 2026</div>
            <div className="hero-brand"><img src={logo} alt="UHCR mark" className="hero-logo" /><span>UNIVERSAL HARDWARE-AWARE COMPUTE RUNTIME</span></div>
            <h1 className="hero-title">Let your Python code meet the <span>machine beneath it.</span></h1>
            <p className="hero-subtitle">UHCR is a hardware-aware compute runtime for Python. It brings together a JIT frontend, an intermediate representation, optimization passes, hardware discovery, native execution backends, and a local MCP server.</p>
            <div className="hero-actions">
              <Link to="/docs/getting-started/quick-start" className="btn btn-primary">Start building <span aria-hidden="true">→</span></Link>
              <Link to="/docs/architecture/overview" className="btn btn-secondary">Explore architecture</Link>
              <a className="hero-github-link" href="https://github.com/VishveshJoshi89/UHCR" target="_blank" rel="noreferrer">View source on GitHub ↗</a>
            </div>
            <div className="hero-proof">
              <div><strong>Python-facing</strong><span>Developer API</span></div>
              <div><strong>Native path</strong><span>IR to machine code</span></div>
              <div><strong>Extensible</strong><span>Backends and MCP tools</span></div>
            </div>
          </div>
          <div className="hero-code-panel">
            <div className="code-panel-top"><div className="window-dots"><i /><i /><i /></div><span>quickstart.py</span><span className="code-panel-tag">v6.0.0</span></div>
            <CodeBlock className="language-python">{example}</CodeBlock>
            <div className="code-panel-note"><span className="note-check">✓</span>A small example of the public API. Compilation support depends on function constructs and argument types.</div>
          </div>
        </div>
        <div className="hero-bottom-line"><span>PYTHON API</span><span className="line" /><span>INTERMEDIATE REPRESENTATION</span><span className="line" /><span>HARDWARE-AWARE EXECUTION</span></div>
      </section>

      <section className="home-section">
        <div className="section-heading"><span className="section-eyebrow">THE IDEA</span><h2>Why UHCR exists</h2><p>Hardware differs. Application code should not need to become a collection of unrelated vendor-specific implementations just to explore the machine it runs on.</p></div>
        <div className="why-grid">
          <article className="why-card"><span className="card-index">01</span><h3>One developer-facing entry point</h3><p>Start with familiar Python functions and tensors. UHCR provides compiler and runtime layers beneath supported operations.</p></article>
          <article className="why-card"><span className="card-index">02</span><h3>Make execution inspectable</h3><p>Hardware profiles, backend registries, source code, and benchmark methods help developers understand what actually ran.</p></article>
          <article className="why-card"><span className="card-index">03</span><h3>Build for extension</h3><p>Keep core runtime responsibilities distinct from optional plugins and connect selected capabilities to local AI tools.</p></article>
        </div>
      </section>

      <section className="home-section architecture-section">
        <div className="section-heading"><span className="section-eyebrow">THE PIPELINE</span><h2>From function to execution</h2><p>The architecture separates frontend concerns, compiler transformations, backend selection, and native execution.</p></div>
        <div className="pipeline">
          {['Python API|JIT · Tensor · Hardware','IR construction|Values · Blocks · Instructions','Optimization|Folding · DCE · CSE','Backend|CPU · CUDA when available','Execution|Native memory · Callable'].map((step, index) => <div className={`pipeline-step ${index === 4 ? 'pipeline-step-final' : ''}`} key={step}><span>0{index + 1}</span><strong>{step.split('|')[0]}</strong><small>{step.split('|')[1]}</small></div>)}
        </div>
        <p className="pipeline-footnote">This is the high-level design. Not every Python construct, target architecture, or detected accelerator is currently supported by every stage.</p>
      </section>

      <section className="home-section">
        <div className="section-heading"><span className="section-eyebrow">EXPLORE THE RUNTIME</span><h2>Four ways to get started</h2><p>Choose the layer closest to the problem you are trying to solve.</p></div>
        <div className="feature-grid">{capabilities.map(([eyebrow, title, description]) => <article className="feature-card" key={eyebrow}><span className="feature-eyebrow">{eyebrow}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className="home-section release-section">
        <div className="release-card"><div><span className="section-eyebrow">CURRENT SOURCE SERIES</span><h2>What is in the UHCR 6.0.0 source?</h2><p>The inspected 6.0.0 source includes an RW-to-RX executable-memory helper, a standalone IR validator, compiler and runtime APIs, and a local MCP server. Some features are partial utilities rather than end-to-end guarantees; the documentation identifies those boundaries and known limitations.</p><Link to="/docs/migration/version-history" className="text-link">Read the version history →</Link></div><div className="release-version"><span>SOURCE</span><strong>6.0.0</strong><small>VERSION METADATA</small></div></div>
      </section>

      <section className="home-section next-section">
        <div className="section-heading"><span className="section-eyebrow">YOUR NEXT STEP</span><h2>Build something with UHCR</h2><p>Start with a small supported workload, inspect the execution path, and measure it on your own machine.</p></div>
        <div className="next-grid">
          <Link to="/docs/getting-started/installation" className="next-card"><span>01</span><strong>Install UHCR</strong><small>Requirements and setup →</small></Link>
          <Link to="/docs/getting-started/quick-start" className="next-card"><span>02</span><strong>Run your first example</strong><small>JIT, tensors, and detection →</small></Link>
          <Link to="/docs/benchmarks/methodology" className="next-card"><span>03</span><strong>Understand the numbers</strong><small>Benchmark methodology →</small></Link>
          <Link to="/docs/mcp-integration/getting-started" className="next-card"><span>04</span><strong>Connect an AI agent</strong><small>Local MCP integration →</small></Link>
        </div>
      </section>
    </main>
  );
}
