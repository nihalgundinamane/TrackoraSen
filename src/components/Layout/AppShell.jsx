import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomTabBar from './BottomTabBar';
import { useIsPhone } from '../../hooks/useMediaQuery';

/** Wraps every page. Settings → Layout decides which of Sidebar / Top bar appear (phones always get the tab bar). */
const AppShell = ({ layout, animeList, sections, counts, recoveredCount, activeSection, children }) => {
  const phone = useIsPhone();
  const sidebar = !phone && (layout === 'side' || layout === 'both');
  const topFull = !phone && layout === 'top';
  const topIn = !phone && layout === 'both';
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {sidebar && (
        <Sidebar sections={sections} counts={counts} recoveredCount={recoveredCount}
          activeSection={activeSection} showAdd={layout === 'side'} />
      )}
      {topFull && <TopBar variant="full" animeList={animeList} sections={sections} activeSection={activeSection} />}
      <main id="main" className="main">
        {topIn && <TopBar variant="in" animeList={animeList} sections={sections} activeSection={activeSection} />}
        <div className="main-inner">{children}</div>
      </main>
      <BottomTabBar />
    </>
  );
};

export default AppShell;
