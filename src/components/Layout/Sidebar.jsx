import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { BrandMark, PlusIcon } from '../Icons';
import { NAV_ITEMS } from './nav';
import { RECOVERED_KEY, RECOVERED_TITLE } from '../../utils/constants';
import { useUI } from '../../context/UIContext';

const Sidebar = ({ sections, counts, recoveredCount, activeSection, showAdd }) => {
  const { openAdd } = useUI();
  const { pathname } = useLocation();
  return (
    <aside className="sidebar glass" aria-label="Sidebar">
      <Link to="/" className="brand"><BrandMark />TrackoraSen</Link>
      <nav aria-label="Pages" style={{ display: 'contents' }}>
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}>
            <Icon />{label}
          </NavLink>
        ))}
      </nav>
      <p className="label sidebar-label">Sections</p>
      <nav aria-label="Sections" style={{ display: 'contents' }}>
        {sections.map(s => (
          <Link
            key={s.key} to={`/list?section=${s.key}`}
            className={`section-link${pathname === '/list' && activeSection === s.key ? ' active' : ''}`}
            aria-current={pathname === '/list' && activeSection === s.key ? 'page' : undefined}
          >
            <span>{s.label}</span><span className="mono">{counts[s.key] || 0}</span>
          </Link>
        ))}
        {recoveredCount > 0 && (
          <Link
            to={`/list?section=${RECOVERED_KEY}`}
            className={`section-link${pathname === '/list' && activeSection === RECOVERED_KEY ? ' active' : ''}`}
          >
            <span>{RECOVERED_TITLE}</span><span className="mono">{recoveredCount}</span>
          </Link>
        )}
      </nav>
      {showAdd
        ? <button className="btn btn-primary sidebar-add" onClick={() => openAdd({ section: activeSection })}><PlusIcon />Add anime</button>
        : <div className="sidebar-add-spacer" />}
    </aside>
  );
};

export default React.memo(Sidebar);
