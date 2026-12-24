import { useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { readJSON, writeJSON } from '../utils/storage';
import { normalizeSettings } from '../utils/settings';

const KEY = 'trackorasen-settings-v3';

/** Colour theme, layout and airing-view preferences. Applied as data attributes on <html>. */
export const useSettings = () => {
  const [settings, setSettings] = useState(() => normalizeSettings(readJSON(KEY)));

  // Before paint, so a change of colour or layout never flashes the old one
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.layout = settings.layout;
  }, [settings.theme, settings.layout]);

  useEffect(() => { writeJSON(KEY, settings); }, [settings]);

  const update = useCallback((patch) => setSettings(prev => normalizeSettings({ ...prev, ...patch })), []);
  const replaceAll = useCallback((next) => setSettings(normalizeSettings(next)), []);

  return { settings, update, replaceAll };
};
