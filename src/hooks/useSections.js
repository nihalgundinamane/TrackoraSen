import { useState, useCallback, useEffect } from 'react';
import { readJSON, writeJSON } from '../utils/storage';
import { DEFAULT_SECTIONS, SECTION_ICONS, normalizeSections, mergeSections } from '../utils/sections';

export { DEFAULT_SECTIONS };

const STORAGE_KEY = 'trackorasen-sections-v3';
const V2_KEY      = 'trackorasen-sections-v2'; // read once, never written
const LEGACY_KEY  = 'trackorasen-sections-v1'; // read once, never written

const load = () => {
  const current = readJSON(STORAGE_KEY);
  if (Array.isArray(current)) return normalizeSections(current);
  const v2 = readJSON(V2_KEY);
  if (Array.isArray(v2)) return normalizeSections(v2);
  const legacy = readJSON(LEGACY_KEY);
  if (Array.isArray(legacy)) return normalizeSections(legacy);
  return DEFAULT_SECTIONS;
};

export const useSections = () => {
  const [sections, setSections] = useState(load);

  useEffect(() => { writeJSON(STORAGE_KEY, sections); }, [sections]);

  const addSection = useCallback((label, icon, airing = false) => {
    const key = 'custom_' + Date.now().toString(36);
    setSections(prev => [...prev, { key, label, icon: icon || '📺', isDefault: false, airing }]);
    return key;
  }, []);

  /** Turn airing days on or off for a section (its anime keep their saved days either way). */
  const setAiring = useCallback((key, on) => {
    setSections(prev => prev.map(s => s.key === key ? { ...s, airing: on } : s));
  }, []);

  const renameSection = useCallback((key, label) => {
    setSections(prev => prev.map(s => s.key === key ? { ...s, label } : s));
  }, []);

  const removeSection = useCallback((key) => {
    // Built-in sections cannot be removed
    setSections(prev => prev.filter(s => s.key !== key || s.isDefault));
  }, []);

  const reorderSection = useCallback((fromKey, toKey) => {
    setSections(prev => {
      const next = [...prev];
      const fromIdx = next.findIndex(s => s.key === fromKey);
      const toIdx   = next.findIndex(s => s.key === toKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }, []);

  const resetSections = useCallback(() => {
    setSections(DEFAULT_SECTIONS);
  }, []);

  /**
   * Bring in the sections from a backup.
   *   replace → your sections become the backup's (order, names, icons)
   *   merge   → only sections you don't have yet are added; yours stay as they are
   */
  const importSections = useCallback((incoming, mode) => {
    if (!Array.isArray(incoming) || incoming.length === 0) return;
    if (mode === 'replace') setSections(normalizeSections(incoming));
    else setSections(prev => mergeSections(prev, incoming));
  }, []);

  return {
    sections, addSection, setAiring, renameSection, removeSection, reorderSection, resetSections,
    importSections, SECTION_ICONS,
  };
};
