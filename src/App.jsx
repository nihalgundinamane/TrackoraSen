import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/Layout/AppShell';
import DialogHost from './components/Dialogs/DialogHost';
import ToastContainer from './components/Toast/ToastContainer';
import { useSettings } from './hooks/useSettings';
import { useAnimeStore } from './hooks/useAnimeStore';
import { useSections } from './hooks/useSections';
import { useActiveSection } from './hooks/useActiveSection';
import { showToast } from './hooks/useToast';
import { useUI } from './context/UIContext';
import { buildBackup, downloadBackup, restoreWatchLog } from './utils/backup';
import { setStorageFailureHandler, writeJSON } from './utils/storage';
import { SECTION } from './utils/constants';

const Home         = lazy(() => import('./pages/Home/Home'));
const WatchList    = lazy(() => import('./pages/WatchList/WatchList'));
const WatchPage    = lazy(() => import('./pages/Watch/WatchPage'));
const StatsPage    = lazy(() => import('./pages/Stats/StatsPage'));
const SettingsPage = lazy(() => import('./pages/Settings/SettingsPage'));

const Fallback = () => <div className="inset-box" style={{ height: 220, margin: '24px 0' }} aria-label="Loading" />;

/** Everything that needs the router and the dialogs: the shell, the pages and their data. */
const AppRoutes = ({ store, sectionsApi, settings, updateSettings }) => {
  const { jumpTo } = useUI();
  const sections = sectionsApi.sections;

  const { counts, orphans } = useMemo(() => {
    const known = new Set(sections.map(s => s.key));
    const c = {};
    for (const s of sections) c[s.key] = (store.bySection[s.key] || []).length;
    // Completed also displays the Watch Again titles
    c[SECTION.COMPLETED] = (c[SECTION.COMPLETED] || 0) + (store.bySection[SECTION.WATCH_AGAIN] || []).length;
    return { counts: c, orphans: store.list.filter(a => !known.has(a.section)) };
  }, [sections, store.bySection, store.list]);

  const activeSection = useActiveSection(sections, counts, orphans.length > 0);

  const startWatching = useCallback((a) => {
    store.moveSection(a.id, SECTION.WATCHING);
    showToast(`Started “${a.title}”`);
    jumpTo(a.id);
  }, [store, jumpTo]);

  return (
    <AppShell layout={settings.layout} animeList={store.list} sections={sections} counts={counts}
      recoveredCount={orphans.length} activeSection={activeSection}>
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route path="/" element={<Home animeList={store.list} sections={sections} />} />
          <Route path="/list" element={
            <WatchList list={store.list} bySection={store.bySection} sections={sections} counts={counts} orphans={orphans}
              activeSection={activeSection} settings={settings}
              onWatchedChange={store.setWatched} onSeasonWatched={store.setSeasonWatched} />
          } />
          <Route path="/watch" element={<WatchPage animeList={store.list} sections={sections} onStart={startWatching} />} />
          <Route path="/stats" element={<StatsPage animeList={store.list} sections={sections} />} />
          <Route path="/settings" element={<SettingsPage settings={settings} onUpdate={updateSettings} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
};

const App = () => {
  const { settings, update, replaceAll } = useSettings();
  const store = useAnimeStore();
  const sectionsApi = useSections();

  // Latest data for callbacks that must keep a stable identity (export button, storage warning)
  const latest = useRef({});
  latest.current = { list: store.list, sections: sectionsApi.sections, settings };

  const exportBackup = useCallback(() => {
    const { list, sections, settings: s } = latest.current;
    downloadBackup(buildBackup({ anime: list, sections, settings: s }));
    writeJSON('trackorasen-last-backup', new Date().toISOString());
    showToast('Backup downloaded');
  }, []);

  // Browser storage full / blocked → say so, loudly, and offer a backup
  useEffect(() => setStorageFailureHandler(({ full }) => {
    showToast(
      full ? "Browser storage is full — your latest changes aren't being saved."
           : 'Your browser is blocking storage — changes will be lost when you close this tab.',
      { danger: true, sticky: true, actionLabel: 'Back up now', onAction: exportBackup }
    );
  }), [exportBackup]);

  const handleImport = useCallback((entries, mode, meta = {}) => {
    // Sections first, so imported anime land in sections that exist
    if (meta.sections) sectionsApi.importSections(meta.sections, mode);
    if (mode === 'replace' && meta.settings) replaceAll(meta.settings);
    if (meta.watchLog) restoreWatchLog(meta.watchLog, mode);
    const { added, skippedDuplicates } = store.importAnime(entries, mode, {
      exact: meta.source === 'native', legacyRatings: Boolean(meta.legacyRatings),
    });
    const dupText = skippedDuplicates > 0 ? ` (${skippedDuplicates} duplicate${skippedDuplicates === 1 ? '' : 's'} skipped)` : '';
    showToast(`Imported ${added} anime${dupText}`);
  }, [store, sectionsApi, replaceAll]);

  return (
    <BrowserRouter>
      <DialogHost store={store} sectionsApi={sectionsApi} onImport={handleImport} exportBackup={exportBackup}>
        <AppRoutes store={store} sectionsApi={sectionsApi} settings={settings} updateSettings={update} />
      </DialogHost>
      <ToastContainer />
    </BrowserRouter>
  );
};

export default App;
