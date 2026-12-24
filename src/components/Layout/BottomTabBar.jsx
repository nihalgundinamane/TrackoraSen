import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './nav';

/** Phone navigation. Hidden on wider screens by shell.css. */
const BottomTabBar = () => (
  <nav className="tabbar glass" aria-label="Pages">
    {NAV_ITEMS.map(({ to, short, Icon, end }) => (
      <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
        <Icon />
        <span>{short}</span>
      </NavLink>
    ))}
  </nav>
);

export default React.memo(BottomTabBar);
