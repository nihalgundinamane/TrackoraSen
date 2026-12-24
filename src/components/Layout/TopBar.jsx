import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { BrandMark, PlusIcon } from '../Icons';
import { NAV_ITEMS } from './nav';
import SearchBox from './SearchBox';
import { RECOVERED_KEY, RECOVERED_TITLE } from '../../utils/constants';
import { useUI } from '../../context/UIContext';

const PAGE_NAMES = { '/': 'Home', '/list': 'My List', '/watch': 'What to Watch', '/stats': 'Stats', '/settings': 'Settings' };

/** variant "full": brand + navigation + search + Add (Top bar layout). variant "in": breadcrumb + search + Add (beside the sidebar). */
const TopBar = ({ variant, animeList, sections, activeSection }) => {
  const { openAdd } = useUI();
  const { pathname } = useLocation();
  const section = pathname === '/list'
    ? (activeSection === RECOVERED_KEY ? RECOVERED_TITLE : sections.find(s => s.key === activeSection)?.label)
    : null;

  if (variant === 'full') {
    return (
      <header className="topbar topbar-full glass">
        <Link to="/" className="brand"><BrandMark />TrackoraSen</Link>
        <nav className="topbar-nav" aria-label="Pages">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}>{label}</NavLink>
          ))}
        </nav>
        <div className="topbar-actions">
          <SearchBox className="search-w" animeList={animeList} sections={sections} placeholder="Search" />
          <button className="btn btn-primary" onClick={() => openAdd({ section: activeSection })}><PlusIcon />Add anime</button>
        </div>
      </header>
    );
  }

  return (
    <header className="topbar topbar-in glass" style={{ marginBottom: 22, position: 'sticky', top: 24 }}>
      <div className="topbar-crumb">
        <strong>{PAGE_NAMES[pathname] || 'TrackoraSen'}</strong>
        {section && <span className="muted">/ {section}</span>}
      </div>
      <div className="topbar-actions">
        <SearchBox className="search-w" animeList={animeList} sections={sections} />
        <button className="btn btn-primary" onClick={() => openAdd({ section: activeSection })}><PlusIcon />Add anime</button>
      </div>
    </header>
  );
};

export default React.memo(TopBar);
