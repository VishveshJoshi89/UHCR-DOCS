import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { NavItem } from '../../types';
import './Sidebar.css';

interface SidebarProps { navigation: NavItem[]; isOpen: boolean; onClose: () => void; }

export function Sidebar({ navigation, isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['getting-started', 'guides', 'user-guide', 'api-reference']));
  const toggleSection = (id: string) => setExpandedSections((previous) => {
    const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next;
  });

  const renderNavItem = (item: NavItem, depth = 0) => {
    const hasChildren = Boolean(item.children?.length);
    const isExpanded = expandedSections.has(item.id);
    const active = location.pathname === item.path;
    const childIsActive = Boolean(item.children?.some((child) => child.path === location.pathname || child.children?.some((nested) => nested.path === location.pathname)));

    return (
      <li key={item.id} className="nav-item" style={{ '--depth': depth } as React.CSSProperties}>
        <div className="nav-item-content">
          {hasChildren && <button className="expand-button" type="button" onClick={() => toggleSection(item.id)} aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label}`} aria-expanded={isExpanded}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" className={`expand-icon ${isExpanded ? 'expanded' : ''}`}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9l3 3 3-3" /></svg>
          </button>}
          <Link to={item.path} className={`nav-link ${active || childIsActive ? 'active' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClose}>{item.label}</Link>
        </div>
        {hasChildren && isExpanded && <ul className="nav-children">{item.children?.map((child) => renderNavItem(child, depth + 1))}</ul>}
      </li>
    );
  };

  return <>
    {isOpen && <button className="sidebar-overlay" type="button" onClick={onClose} aria-label="Close navigation" />}
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-heading"><span>DOCUMENTATION</span><span className="sidebar-version">v6.0.0</span></div>
      <nav className="sidebar-nav" aria-label="Documentation navigation"><ul className="nav-list">{navigation.map((item) => renderNavItem(item))}</ul></nav>
      <div className="sidebar-bottom"><Link to="/docs/migration/version-history" onClick={onClose}>What's new in v6.0.0 →</Link></div>
    </aside>
  </>;
}
