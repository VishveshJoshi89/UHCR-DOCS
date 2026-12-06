import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { docRoutes } from '../../utils/navigation';
import './SearchBar.css';

interface IndexedPage { title: string; section: string; url: string; content: string; }
interface SearchHit { title: string; path: string; section: string; snippet: string; score: number; }
interface SearchBarProps { onClose?: () => void; }

function toPlainText(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, ' ')
    .replace(/![[^]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function SearchBar({ onClose }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [pages, setPages] = useState<Record<string, IndexedPage>>({});
  const [indexLoaded, setIndexLoaded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}mcp-index.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
        return response.json() as Promise<{ pages?: Record<string, IndexedPage> }>;
      })
      .then((payload) => { setPages(payload.pages ?? {}); setIndexLoaded(true); })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setPages({});
          setIndexLoaded(true);
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((open) => !open);
      } else if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => setSelectedIndex(0), [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const results = useMemo<SearchHit[]>(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    const terms = normalized.split(/\s+/).filter(Boolean);
    return docRoutes.map((route) => {
      const relativeFile = route.markdownFile.replace(import.meta.env.BASE_URL, '').replace(/^docs\//, '');
      const page = pages[relativeFile];
      const body = toPlainText(page?.content ?? '');
      const title = page?.title ?? route.title;
      const section = page?.section ?? 'Documentation';
      const searchable = `${title} ${route.path} ${section} ${body}`.toLowerCase();
      if (!terms.every((term) => searchable.includes(term))) return null;
      const score = terms.reduce((total, term) => {
        if (title.toLowerCase().includes(term)) return total + 12;
        if (route.path.toLowerCase().includes(term)) return total + 6;
        if (section.toLowerCase().includes(term)) return total + 3;
        return total + 1;
      }, 0);
      const position = body.toLowerCase().indexOf(terms[0]);
      const start = Math.max(0, position - 65);
      return { title, path: route.path, section, snippet: body.slice(start, start + 170), score };
    }).filter((hit): hit is SearchHit => hit !== null).sort((a,b) => b.score-a.score).slice(0,10);
  }, [query, pages]);

  const closeSearch = () => { setIsOpen(false); setQuery(''); onClose?.(); };
  const openResult = (path: string) => { navigate(path); closeSearch(); };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault(); setSelectedIndex((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault(); setSelectedIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault(); openResult(results[selectedIndex].path);
    }
  };

  return <>
    <button className="search-trigger" type="button" onClick={() => setIsOpen(true)} aria-label="Search documentation">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
      <span className="search-placeholder">Search docs...</span><kbd className="search-shortcut">Ctrl K</kbd>
    </button>
    {isOpen && <div className="search-modal-backdrop">
      <div className="search-modal" ref={modalRef} role="dialog" aria-modal="true" aria-label="Search UHCR documentation">
        <div className="search-modal-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input ref={inputRef} type="search" className="search-modal-input" placeholder="Search concepts, APIs, and guides…" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={handleInputKeyDown} aria-label="Search documentation" aria-controls="search-results" />
          <button className="search-modal-close" type="button" onClick={closeSearch} aria-label="Close search">Esc</button>
        </div>
        <div className="search-modal-results">
          {!query.trim() ? <div className="search-empty-state"><strong>Search the UHCR documentation</strong><span>Search across guides, API references, safety notes, and tutorials.</span></div>
            : !indexLoaded ? <div className="search-empty-state">Loading the documentation index…</div>
            : results.length ? <ul className="search-results-list" id="search-results">{results.map((result,index) => <li key={result.path}>
              <button type="button" className={`search-result-item ${selectedIndex===index?'selected':''}`} onMouseEnter={() => setSelectedIndex(index)} onClick={() => openResult(result.path)}>
                <span className="result-title">{result.title}</span><span className="result-path">{result.section} · {result.path.replace('/docs/','')}</span>{result.snippet && <span className="result-snippet">{result.snippet}</span>}
              </button>
            </li>)}</ul>
            : <div className="search-no-results">No pages matched “{query}”. Try a broader term.</div>}
        </div>
        <div className="search-modal-footer"><span>↑ ↓ Navigate</span><span>Enter Open</span><span>Esc Close</span></div>
      </div>
    </div>}
  </>;
}
